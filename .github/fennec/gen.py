import os
W = os.environ.get("W", "/tmp/fen")
"""TRELLIS image-to-3D from misha's sheet: one model from the front view, one from all views together."""
import os, traceback
os.environ.setdefault("SPCONV_ALGO", "native")
import imageio
from PIL import Image
from trellis.pipelines import TrellisImageTo3DPipeline
from trellis.utils import render_utils, postprocessing_utils

pipe = TrellisImageTo3DPipeline.from_pretrained("microsoft/TRELLIS-image-large")
pipe.cuda()

names = ["front", "front_right", "right", "back", "left", "front_left"]
views = [Image.open(f"{W}/in/{n}.png").convert("RGB") for n in names]


def save(out, tag):
    g, m = out["gaussian"][0], out["mesh"][0]
    video = render_utils.render_video(g, num_frames=90)["color"]
    imageio.mimsave(f"{W}/out/{tag}.mp4", video, fps=30)
    glb = postprocessing_utils.to_glb(g, m, simplify=0.95, texture_size=2048)
    glb.export(f"{W}/out/{tag}.glb")
    print("saved", tag, flush=True)


for tag, fn in [
    ("multi", lambda: pipe.run_multi_image(views, seed=7, mode="stochastic",
                                           sparse_structure_sampler_params={"steps": 25, "cfg_strength": 7.5},
                                           slat_sampler_params={"steps": 25, "cfg_strength": 3})),
    ("front", lambda: pipe.run(views[0], seed=7,
                               sparse_structure_sampler_params={"steps": 25, "cfg_strength": 7.5},
                               slat_sampler_params={"steps": 25, "cfg_strength": 3})),
]:
    try:
        save(fn(), tag)
    except Exception:
        traceback.print_exc()
