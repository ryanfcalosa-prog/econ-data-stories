#!/usr/bin/env bash
# Two 10.5 s test clips of the snailfish encounter. ./compose.sh -> out/clip-A-animasi.mp4, out/clip-B-kamera.mp4
set -euo pipefail
cd "$(dirname "$0")"
export CHROME_GL=${CHROME_GL-vulkan}
N=315; J=${JOBS:-3}; mkdir -p out
render(){ local dir=$1 layer=$2 mode=$3; rm -rf "$dir"; local step=$(( (N+J-1)/J ));
  for k in $(seq 0 $((J-1))); do a=$((k*step)); b=$(( (k+1)*step )); [ $b -gt $N ] && b=$N; MODE=$mode node shoot.js "$dir" $a $b 30 1.5 $layer & done; wait; }
render fA all A
ffmpeg -loglevel error -y -framerate 30 -i fA/%05d.jpg -i mix_A.m4a -vf "noise=alls=5:allf=t,format=yuv420p" -c:v libx264 -preset slow -crf 21 -c:a aac -b:a 192k -t 10.5 -movflags +faststart out/clip-A-animasi.mp4
render fB all B; render hB hud B
[ -f snail_noaa.mp4 ] || curl -sSL -o snail_noaa.mp4 https://oceanexplorer.noaa.gov/wp-content/uploads/2026/01/Seascape-Alaska-Snailfish-1920x1080_1.mp4
# NOAA footage (public domain, credit "NOAA Ocean Exploration, Seascape Alaska") inside the monitor inset (80,45)-(1200,675) at 1.5x
ffmpeg -loglevel error -y -framerate 30 -i fB/%05d.jpg -ss 27.6 -t 7.5 -i snail_noaa.mp4 -framerate 30 -i hB/%05d.png -i mix_B.m4a -filter_complex \
 "[1:v]fps=30,crop=1670:939:250:0,scale=1680:945,eq=saturation=0.92:contrast=1.04,setpts=PTS-STARTPTS+3.0/TB[c];[0:v][c]overlay=120:67:enable='gte(t,3.0)':eof_action=pass[v1];[2:v]format=rgba[h];[v1][h]overlay[v2];[v2]noise=alls=5:allf=t,format=yuv420p[v]" \
 -map "[v]" -map 3:a -c:v libx264 -preset slow -crf 21 -c:a aac -b:a 192k -t 10.5 -movflags +faststart out/clip-B-kamera.mp4
ls -la out/*.mp4
