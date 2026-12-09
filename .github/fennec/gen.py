"""TRELLIS image-to-3D from misha's sheet. The image ships a modified TRELLIS in /app, so this tries a few
precision setups until one works, and makes one model per chosen view (the fork has no multi-image mode)."""
import os, sys, traceback, glob
W = os.environ.get("W", "/tmp/fen")
os.environ.setdefault("SPCONV_ALGO", "native")
import torch, imageio
from PIL import Image
from trellis.pipelines import TrellisImageTo3DPipeline
from trellis.utils import render_utils, postprocessing_utils

# show how the image's own app calls the pipeline (precision tricks), to learn from it if this fails
for f in glob.glob("/app/*.py")[:6]:
    for i, line in enumerate(open(f, errors="replace")):
        if any(k in line for k in ("half", "fp16", "float16", "autocast", "run_multi", ".run(")):
            print("APP %s:%d %s" % (os.path.basename(f), i + 1, line.rstrip()[:160]))

pipe = TrellisImageTo3DPipeline.from_pretrained("microsoft/TRELLIS-image-large")
pipe.cuda()
print("models:", {k: str(next(m.parameters()).dtype) for k, m in pipe.models.items()}, flush=True)


def all_fp32():
    for m in pipe.models.values():
        if hasattr(m, "convert_to_fp32"):
            m.convert_to_fp32()
        m.float()
        if hasattr(m, "use_fp16"):
            m.use_fp16 = False
        if hasattr(m, "dtype"):
            try:
                m.dtype = torch.float32
            except Exception:
                pass


def all_fp16():
    for m in pipe.models.values():
        m.half()


def _ac(f):
    with torch.autocast("cuda", dtype=torch.float16):
        return f()


ARGS = dict(seed=7, sparse_structure_sampler_params={"steps": 25, "cfg_strength": 7.5},
            slat_sampler_params={"steps": 25, "cfg_strength": 3})
MODES = [
    ("plain", lambda f: f()),
    ("autocast16", lambda f: _ac(f)),
    ("fp32", lambda f: (all_fp32(), f())[1]),
    ("fp16", lambda f: (all_fp16(), _ac(f))[1]),
]


def save(out, tag):
    g, m = out["gaussian"][0], out["mesh"][0]
    video = render_utils.render_video(g, num_frames=120)["color"]
    imageio.mimsave(f"{W}/out/{tag}.mp4", video, fps=30)
    print("video", tag, flush=True)
    try:
        glb = postprocessing_utils.to_glb(g, m, simplify=0.95, texture_size=2048)
    except Exception:
        traceback.print_exc()
        with torch.autocast("cuda", enabled=False):
            glb = postprocessing_utils.to_glb(g, m, simplify=0.95, texture_size=1024)
    glb.export(f"{W}/out/{tag}.glb")
    print("saved", tag, flush=True)


mode = None
for tag in ["front", "front_left"]:
    img = Image.open(f"{W}/in/{tag}.png")
    run = lambda: pipe.run(img, **ARGS)
    for name, how in [m for m in MODES if mode is None or m[0] == mode]:
        try:
            print("trying", tag, name, flush=True)
            save(how(run), tag)
            mode = name
            break
        except Exception:
            traceback.print_exc()
            torch.cuda.empty_cache()
if not mode:
    sys.exit(1)
