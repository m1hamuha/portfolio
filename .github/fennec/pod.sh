#!/bin/bash
# Runs inside the RunPod GPU pod. Makes misha's character in 3D from his view sheet (TRELLIS, MIT licence),
# then a few cute voice samples (VoxCPM2, Apache 2.0). Results and the log are served on port 8000 for the GitHub job.
W=/tmp/fen; export W HF_HOME=/tmp/fen/hf HOME=/tmp/fen/home
mkdir -p $W/out $W/in $HF_HOME $HOME
cd $W/out
nohup python3 -m http.server 8000 --directory $W/out >/dev/null 2>&1 &
exec > >(tee -a $W/out/log.txt) 2>&1
echo running > $W/out/status.txt
set -x
id; df -h /tmp | tail -1; which python3 curl
dl() { python3 -c "import sys,urllib.request as u;open(sys.argv[2],'wb').write(u.urlopen(sys.argv[1]).read())" "$1" "$2" || curl -fsSL "$1" -o "$2"; }
BR=https://raw.githubusercontent.com/m1hamuha/portfolio/claude/fennec-3d/.github/fennec
for v in front front_right right back_right back back_left left front_left; do dl "$BR/in/$v.png" "$W/in/$v.png"; done
dl "$BR/gen.py" $W/in/gen.py
dl "$BR/voice.py" $W/in/voice.py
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

if python3 $W/in/gen.py; then echo "3d ok"; else echo "3d failed"; echo failed-3d > $W/out/status3d.txt; fi

# voice samples in their own environment, so they cannot break the 3D one
cd $W/out
python3 -m venv $W/venv-voice && $W/venv-voice/bin/pip install -q voxcpm soundfile && $W/venv-voice/bin/python $W/in/voice.py || echo "voice failed"

ls -la $W/out > $W/out/files.txt
echo done > $W/out/status.txt
sleep 7200
