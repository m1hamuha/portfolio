"""GitHub job: rent one GPU pod on RunPod, let pod.sh make the 3D model and voice samples, copy the results, delete the pod.
The key comes from the repository secret RUNPOD_API_KEY and never leaves this job (the pod does not get it)."""
import json, os, sys, time, urllib.request, urllib.error

KEY = os.environ.get("RUNPOD_API_KEY", "").strip()
API = "https://api.runpod.io/v2"
OUT = os.path.join(os.path.dirname(__file__), "out")
IMAGE = os.environ.get("POD_IMAGE", "cassidybridges/trellis-box:latest")
GPUS = ["NVIDIA GeForce RTX 4090", "NVIDIA RTX A6000", "NVIDIA L40S", "NVIDIA RTX A5000", "NVIDIA A40",
        "NVIDIA GeForce RTX 3090", "NVIDIA L4", "NVIDIA RTX 6000 Ada Generation", "NVIDIA A100 80GB PCIe"]
POD_SH = "https://raw.githubusercontent.com/m1hamuha/portfolio/claude/fennec-3d/.github/fennec/pod.sh"
LIMIT_MIN = int(os.environ.get("LIMIT_MIN", "80"))
# start without needing curl in the image: python fetches pod.sh; the container keeps running if anything fails
BOOT = ("python3 -c \"import urllib.request as u;open('/tmp/pod.sh','wb').write(u.urlopen('%s').read())\" "
        "|| curl -fsSL %s -o /tmp/pod.sh; bash /tmp/pod.sh; echo pod.sh ended; sleep 3600") % (POD_SH, POD_SH)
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


BOOT_EXEC = ("setsid nohup bash -c \"python3 -c \\\"import urllib.request as u;open('/tmp/pod.sh','wb').write(u.urlopen('%s').read())\\\" "
             "|| curl -fsSL %s -o /tmp/pod.sh; bash /tmp/pod.sh\" >/tmp/boot.log 2>&1 &") % (POD_SH, POD_SH)


def sh(pod, cmd, timeout=20):
    code, res = call("POST", "/pods/%s/exec" % pod, {"command": ["bash", "-c", cmd], "timeoutSeconds": timeout})
    return code, res if isinstance(res, dict) else {}


def fetch(pod, path, chunk=600000):
    """Copy a file out of the pod through exec, in base64 pieces (stdout is capped at 1 MiB)."""
    import base64
    code, res = sh(pod, "stat -c %%s %s 2>/dev/null" % path)
    try:
        size = int(res.get("stdout", "").strip())
    except ValueError:
        return None
    data = b""
    for off in range(0, size, chunk):
        for _ in range(3):
            code, res = sh(pod, "dd if=%s bs=%d skip=%d count=1 iflag=skip_bytes 2>/dev/null | base64 -w0" % (path, chunk, off), 25)
            if code == 200 and not res.get("timedOut"):
                data += base64.b64decode(res.get("stdout", ""))
                break
        else:
            print("could not copy", path)
            return None
    return data


def main():
    os.makedirs(OUT, exist_ok=True)
    if not KEY:
        print("RUNPOD_API_KEY is not set: add it in Settings > Secrets and variables > Actions.")
        open(os.path.join(OUT, "status.txt"), "w").write("no key\n")
        return 0
    pod = None
    for attempt in range(8):  # no GPU free right now: try again for about 15 minutes (nothing is paid while waiting)
        if attempt:
            time.sleep(120)
        pod = make_pod()
        if pod:
            break
    if not pod:
        print("no GPU available")
        return 1
    return watch(pod)


def make_pod():
    pod = None
    for cloud in ("SECURE", "COMMUNITY"):
        for gpu in GPUS:
            code, res = call("POST", "/pods", {
                "name": "fennec-3d", "image": IMAGE, "gpu": {"id": gpu, "count": 1}, "cloud": cloud,
                "disk": 80, "ports": ["8000/http"],
                "entrypoint": ["bash", "-c"], "cmd": ["sleep 14400"],
            })
            print("create", cloud, gpu, code, (res.get("error") or res.get("id") or "")[:200], flush=True)
            if code in (200, 201) and res.get("id"):
                pod = res["id"]
                break
        if pod:
            break
    return pod


def watch(pod):
    open(os.path.join(OUT, "pod.txt"), "w").write(pod)
    base = "https://%s-8000.proxy.runpod.net" % pod
    seen, start, status, heard, started = 0, time.time(), "", time.time(), False
    try:
        while time.time() - start < LIMIT_MIN * 60:
            time.sleep(30)
            mins = (time.time() - start) / 60
            if not started:
                # the container idles (sleep); pod.sh is started through the exec API, so no entrypoint or proxy can block it
                code, res = sh(pod, BOOT_EXEC)
                print("%3d min start pod.sh:" % mins, code, str(res)[:300], flush=True)
                if code == 200:
                    started, heard = True, time.time()
                    heard_start = time.time()
                elif code == 403:
                    print("the key may not run commands in the pod (needs Terminal / pods:write)")
            else:
                code, res = sh(pod, "tail -c 3000 /tmp/boot.log 2>/dev/null; tail -c 200000 /tmp/fen/out/log.txt 2>/dev/null; echo; echo STATUS=$(cat /tmp/fen/out/status.txt 2>/dev/null)")
                out = res.get("stdout", "") if code == 200 else ""
                if code == 200:
                    heard = time.time()
                    log, _, st = out.rpartition("STATUS=")
                    status = st.strip()
                    if len(log) > seen:
                        sys.stdout.write(log[seen:]); sys.stdout.flush(); seen = len(log)
                    open(os.path.join(OUT, "log.txt"), "w").write(log)
                    if status == "done":
                        break
                    if not status and time.time() - heard_start > 8 * 60:
                        print("pod.sh did not start (no status after 8 min): stopping")
                        status = "boot failed"
                        break
                else:
                    print("%3d min exec" % mins, code, str(res)[:200], flush=True)
            if time.time() - heard > QUIET_MIN * 60:
                print("the pod did not answer for %d min: stopping it to save money" % QUIET_MIN)
                status = "silent"
                break
        if started:
            for name in ["front.mp4", "front_left.mp4", "front.glb", "front_left.glb", "files.txt"] + [
                    "voice-%s-%s.wav" % (s_, l) for s_ in "abc" for l in ("ru", "de", "en", "uk")]:
                data = fetch(pod, "/tmp/fen/out/" + name)
                if data:
                    open(os.path.join(OUT, name), "wb").write(data)
                    print("got", name, len(data), flush=True)
    finally:
        code, res = call("DELETE", "/pods/" + pod)
        print("pod deleted", code, flush=True)
    open(os.path.join(OUT, "status.txt"), "w").write((status or "timeout") + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
