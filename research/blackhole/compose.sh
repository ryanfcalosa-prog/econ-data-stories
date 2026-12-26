#!/usr/bin/env bash
# Black hole look test (20.5 s). ./compose.sh -> out/blackhole-test.mp4 ; prints render time.
# bh.js is the reusable part: makeBlackHole() returns a full-screen quad whose shader traces
# Schwarzschild light paths (units r_s = 1) through a thin disk with Doppler + gravitational shift.
set -euo pipefail
cd "$(dirname "$0")"
export CHROME_GL=${CHROME_GL-vulkan}
N=615; J=${JOBS:-3}; mkdir -p out; T0=$(date +%s)
rm -rf frames; step=$(( (N+J-1)/J ))
for k in $(seq 0 $((J-1))); do a=$((k*step)); b=$(( (k+1)*step )); [ $b -gt $N ] && b=$N; node shoot.js frames $a $b 30 1.5 all & done; wait
T1=$(date +%s)
ffmpeg -loglevel error -y -framerate 30 -i frames/%05d.jpg -i mix.m4a -vf "noise=alls=4:allf=t,format=yuv420p" -c:v libx264 -preset slow -crf 20 -c:a aac -b:a 192k -t 20.5 -movflags +faststart out/blackhole-test.mp4
echo "frames: $((T1-T0)) s, total: $(( $(date +%s)-T0 )) s"; ls -la out/blackhole-test.mp4
