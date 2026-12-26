#!/usr/bin/env bash
# Usage: ./compose.sh <clipdir> [snail_open] [atolla] [snail_mid] [floor]
# Clip names default to the first seed of each prompt; pass file names inside <clipdir> to choose.
# Output: out/deep-v2.mp4 (48.3 s, 1920x1080, 30 fps). Without clips, renders the all-3D version.
set -euo pipefail
cd "$(dirname "$0")"
CLIPS=${1:-}
N=1449   # 48.3 s * 30
J=${JOBS:-3}
export CHROME_GL=${CHROME_GL-vulkan}   # Spark: vulkan = NVIDIA GB10 (egl falls back to SwiftShader); CHROME_GL= forces CPU
mkdir -p out
render(){ local dir=$1 layer=$2; rm -rf "$dir"; local step=$(( (N+J-1)/J ));
  for k in $(seq 0 $((J-1))); do a=$((k*step)); b=$(( (k+1)*step )); [ $b -gt $N ] && b=$N; node shoot.js "$dir" $a $b 30 1.5 $layer & done; wait; }
[ -d frames ] && [ "$(ls frames | wc -l)" -eq $N ] || render frames all
ffmpeg -loglevel error -y -framerate 30 -i frames/%05d.jpg -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p out/base.mp4
if [ -z "$CLIPS" ]; then ffmpeg -loglevel error -y -i out/base.mp4 -i mix.m4a -c:v copy -c:a aac -shortest -movflags +faststart out/deep-v2-3d.mp4; echo out/deep-v2-3d.mp4; exit 0; fi
[ -d hud ] && [ "$(ls hud | wc -l)" -eq $N ] || render hud hud
S1=${2:-$(ls "$CLIPS"/snail-s*.mp4 | head -1)}; A=${3:-$(ls "$CLIPS"/atolla-s*.mp4 | head -1)}
S2=${4:-$(ls "$CLIPS"/snail-s*.mp4 | tail -1)}; F=${5:-$(ls "$CLIPS"/floor-s*.mp4 | head -1)}
# slots (seconds): cold 0-4.8, atolla 30.5-35.1, snail 36.6-40.8, floor 44.5-48.3
slot(){ echo "[$1:v]fps=30,scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,eq=saturation=0.9:contrast=1.05,vignette=PI/5,trim=0:$3,setpts=PTS-STARTPTS+$2/TB[c$1]"; }
FC="$(slot 1 0 4.8);$(slot 2 30.5 4.6);$(slot 3 36.6 4.2);$(slot 4 44.5 3.8)"
FC="$FC;[0:v][c1]overlay=enable='between(t,0,4.8)':eof_action=pass[v1];[v1][c2]overlay=enable='between(t,30.5,35.1)':eof_action=pass[v2];[v2][c3]overlay=enable='between(t,36.6,40.8)':eof_action=pass[v3];[v3][c4]overlay=enable='between(t,44.5,48.3)':eof_action=pass[v4]"
FC="$FC;[5:v]format=rgba[h];[v4][h]overlay=enable='between(t,0,4.8)+between(t,30.5,35.1)+between(t,36.6,40.8)+between(t,44.5,48.3)'[v]"
ffmpeg -loglevel error -y -i out/base.mp4 -i "$S1" -i "$A" -i "$S2" -i "$F" -framerate 30 -i hud/%05d.png -i mix.m4a \
  -filter_complex "$FC" -map "[v]" -map 6:a -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -t 48.3 -movflags +faststart out/deep-v2.mp4
echo out/deep-v2.mp4
