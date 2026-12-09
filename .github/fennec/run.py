"""GitHub job: rent one GPU pod on RunPod, let pod.sh make the 3D model and voice samples, copy the results, delete the pod.
The key comes from the repository secret RUNPOD_API_KEY and never leaves this job (the pod does not get it)."""
import json, os, sys, time, urllib.request, urllib.error

KEY = os.environ.get("RUNPOD_API_KEY", "").strip()
API = "https://api.runpod.io/v2"
OUT = os.path.join(os.path.dirname(__file__), "out")
IMAGE = os.environ.get("POD_IMAGE", "cassidybridges/trellis-box:latest")
GPUS = ["NVIDIA GeForce RTX 4090", "NVIDIA RTX A6000", "NVIDIA L40S", "NVIDIA RTX A5000", "NVIDIA A40"]
POD_SH = "https://raw.githubusercontent.com/m1hamuha/portfolio/claude/fennec-3d/.github/fennec/pod.sh"
LIMIT_MIN = int(os.environ.get("LIMIT_MIN", "80"))
# start without needing curl in the image: python fetches pod.sh; the container keeps running if anything fails
BOOT = ("python3 -c \"import urllib.request as u;open('/pod.sh','wb').write(u.urlopen('%s').read())\" "
        "|| curl -fsSL %s -o /pod.sh; bash /pod.sh; echo pod.sh ended; sleep 3600") % (POD_SH, POD_SH)
QUIET_MIN = int(os.environ.get("QUIET_MIN", "20"))  # give up (and stop paying) if the pod says nothing this long


def call(method, path, body=None):
    req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Authorization": "Bearer " + KEY, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read().decode() or "{}"
            return r.status, json.loads(raw)
    except urllib.error.HTTPError as e:
        return e.code, {"error": e.read().decode()[:500]}


def get(url, binary=False):
    try:
        with urllib.request.urlopen(url, timeout=60) as r:
            data = r.read()
            return data if binary else data.decode(errors="replace")
    except Exception:
        return None


def pod_logs(pod, since):
    """Container and system log lines from the RunPod API (SSE), read for a few seconds."""
    url = API + "/pods/%s/logs?%s" % (pod, ("since=" + since) if since else "tail=200")
    req = urllib.request.Request(url, headers={"Authorization": "Bearer " + KEY, "Accept": "text/event-stream"})
    lines, last = [], since
    try:
        with urllib.request.urlopen(req, timeout=8) as r:
            t0 = time.time()
            while time.time() - t0 < 6:
                raw = r.readline()
                if not raw:
                    break
                raw = raw.decode(errors="replace").strip()
                if raw.startswith("data:"):
                    try:
                        d = json.loads(raw[5:])
                        lines.append("[%s %s] %s" % (d.get("source", ""), d.get("ts", ""), d.get("line", "")))
                        last = d.get("ts") or last
                    except ValueError:
                        pass
    except Exception as e:
        if not lines:
            lines.append("(logs api: %s)" % str(e)[:120])
    return lines, last


def main():
    os.makedirs(OUT, exist_ok=True)
    if not KEY:
        print("RUNPOD_API_KEY is not set: add it in Settings > Secrets and variables > Actions.")
        open(os.path.join(OUT, "status.txt"), "w").write("no key\n")
        return 0
    pod = None
    for cloud in ("SECURE", "COMMUNITY"):
        for gpu in GPUS:
            code, res = call("POST", "/pods", {
                "name": "fennec-3d", "image": IMAGE, "gpu": {"id": gpu, "count": 1}, "cloud": cloud,
                "disk": 80, "ports": ["8000/http"],
                "entrypoint": ["bash", "-c"], "cmd": [BOOT],
            })
            print("create", cloud, gpu, code, (res.get("error") or res.get("id") or "")[:200], flush=True)
            if code in (200, 201) and res.get("id"):
                pod = res["id"]
                break
        if pod:
            break
    if not pod:
        print("no GPU available")
        return 1
    open(os.path.join(OUT, "pod.txt"), "w").write(pod)
    base = "https://%s-8000.proxy.runpod.net" % pod
    seen, start, status, since, heard = 0, time.time(), "", None, time.time()
    try:
        while time.time() - start < LIMIT_MIN * 60:
            time.sleep(30)
            log = get(base + "/log.txt")
            if log:
                sys.stdout.write(log[seen:]); sys.stdout.flush(); seen = len(log)
                open(os.path.join(OUT, "log.txt"), "w").write(log)
            status = (get(base + "/status.txt") or "").strip()
            if status == "done":
                break
            if not log:
                code, res = call("GET", "/pods/" + pod)
                st = {k: res.get(k) for k in ("status", "lastStatusChange", "uptimeSeconds", "costPerHr") if isinstance(res, dict)}
                lines, since = pod_logs(pod, since)
                new = [l for l in lines if not l.startswith("(logs api")]
                if new:
                    heard = time.time()
                    open(os.path.join(OUT, "podlog.txt"), "a").write("\n".join(new) + "\n")
                print("%3d min" % ((time.time() - start) / 60), code, st, flush=True)
                for l in lines[-40:]:
                    print("   ", l[:300], flush=True)
                if time.time() - heard > QUIET_MIN * 60:
                    print("the pod said nothing for %d min: stopping it to save money" % QUIET_MIN)
                    status = "silent"
                    break
            else:
                heard = time.time()
        for name in ["multi.glb", "multi.mp4", "front.glb", "front.mp4", "files.txt"] + [
                "voice-%s-%s.wav" % (s, l) for s in "abc" for l in ("ru", "de", "en", "uk")]:
            data = get(base + "/" + name, binary=True)
            if data:
                open(os.path.join(OUT, name), "wb").write(data)
                print("got", name, len(data))
    finally:
        code, res = call("DELETE", "/pods/" + pod)
        print("pod deleted", code, flush=True)
    open(os.path.join(OUT, "status.txt"), "w").write((status or "timeout") + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
