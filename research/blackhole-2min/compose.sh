#!/usr/bin/env bash
# Black hole long video, first ~1:49 (sample for review). ./compose.sh -> out/blackhole-2min.mp4 ; prints render time.
# Look changes: LOOK block at the top of body.js, or QS env, e.g.  QS='?exposure=0.9&diskGain=1.2' ./compose.sh
# Narration/timing: edit lines.py, then run audio.py (needs kokoro-onnx + model files) -> mix.m4a + timeline.js.
set -euo pipefail
cd "$(dirname "$0")"
export CHROME_GL=${CHROME_GL-vulkan}
[ -d node_modules ] || npm i --no-audit --no-fund
T=$(python3 -c "import re;print(re.search(r'\"T\": ([0-9.]+)',open('timeline.js').read()).group(1))")
N=$(python3 -c "import math;print(math.ceil($T*30))"); J=${JOBS:-3}; mkdir -p out; T0=$(date +%s)
rm -rf frames; step=$(( (N+J-1)/J ))
for k in $(seq 0 $((J-1))); do a=$((k*step)); b=$(( (k+1)*step )); [ $b -gt $N ] && b=$N; node shoot.js frames $a $b 30 1.5 all & done; wait
T1=$(date +%s)
ffmpeg -loglevel error -y -framerate 30 -i frames/%05d.jpg -i mix.m4a -vf "scale=1920:1080:flags=lanczos,eq=gamma=1.08,noise=alls=4:allf=t,format=yuv420p" \
  -c:v libx264 -preset slow -crf 19 -c:a aac -b:a 192k -t $T -movflags +faststart out/blackhole-2min.mp4
# one contact sheet (every 6 s) for checking
ffmpeg -loglevel error -y -i out/blackhole-2min.mp4 -vf "fps=1/6,scale=426:-1,tile=4x5" -frames:v 1 out/sheet.jpg
echo "frames: $N in $((T1-T0)) s, total: $(( $(date +%s)-T0 )) s"; ls -la out/
