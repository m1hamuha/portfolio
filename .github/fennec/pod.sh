#!/bin/bash
# Runs inside the RunPod GPU pod. Makes misha's character in 3D from his view sheet (TRELLIS, MIT licence),
# then a few cute voice samples (VoxCPM2, Apache 2.0). Results and the log are served on port 8000 for the GitHub job.
mkdir -p /out /in
cd /out
nohup python3 -m http.server 8000 --directory /out >/dev/null 2>&1 &
exec > >(tee -a /out/log.txt) 2>&1
echo running > /out/status.txt
set -x
BR=https://raw.githubusercontent.com/m1hamuha/portfolio/claude/fennec-3d/.github/fennec
for v in front front_right right back_right back back_left left front_left; do curl -fsSL "$BR/in/$v.png" -o "/in/$v.png"; done
curl -fsSL "$BR/gen.py" -o /in/gen.py
curl -fsSL "$BR/voice.py" -o /in/voice.py
nvidia-smi || true

# find the TRELLIS code inside the image
if ! python3 -c "import trellis" 2>/dev/null; then
  D=$(dirname "$(find / -maxdepth 5 -type d -path '*trellis/pipelines' 2>/dev/null | head -1)")
  D=$(dirname "$D")
  echo "trellis found in $D"
  export PYTHONPATH="$D:$PYTHONPATH"
  cd "$D"
fi
export SPCONV_ALGO=native ATTN_BACKEND=${ATTN_BACKEND:-xformers}

if python3 /in/gen.py; then echo "3d ok"; else echo "3d failed"; echo failed-3d > /out/status3d.txt; fi

# voice samples in their own environment, so they cannot break the 3D one
cd /out
python3 -m venv /venv-voice && /venv-voice/bin/pip install -q voxcpm soundfile && /venv-voice/bin/python /in/voice.py || echo "voice failed"

ls -la /out > /out/files.txt
echo done > /out/status.txt
sleep 7200
