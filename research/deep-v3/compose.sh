#!/usr/bin/env bash
# Deep-sea sample v3 (31.25 s). Usage: ./compose.sh  -> out/deep-v3.mp4
set -euo pipefail
cd "$(dirname "$0")"
export CHROME_GL=${CHROME_GL-vulkan}
N=938; J=${JOBS:-3}; mkdir -p out
render(){ local dir=$1 layer=$2; rm -rf "$dir"; local step=$(( (N+J-1)/J ));
  for k in $(seq 0 $((J-1))); do a=$((k*step)); b=$(( (k+1)*step )); [ $b -gt $N ] && b=$N; node shoot.js "$dir" $a $b 30 1.5 $layer & done; wait; }
[ -d frames ] && [ "$(ls frames | wc -l)" -eq $N ] || render frames all
[ -d hud ] && [ "$(ls hud | wc -l)" -eq $N ] || render hud hud
# NOAA Ocean Exploration footage (public domain; credit "NOAA Ocean Exploration, Seascape Alaska")
[ -f snail_noaa.mp4 ] || curl -sSL -o snail_noaa.mp4 https://oceanexplorer.noaa.gov/wp-content/uploads/2026/01/Seascape-Alaska-Snailfish-1920x1080_1.mp4
ffmpeg -loglevel error -y -ss 27.6 -t 6.8 -i snail_noaa.mp4 -an -vf "fps=30,crop=1670:939:250:0,scale=1920:1080,eq=brightness=-0.05:contrast=1.06:saturation=0.82:gamma=0.92,colorbalance=rs=-0.06:gs=0.02:bs=0.06:rm=-0.04:bm=0.03,vignette=angle=PI/3.2,format=yuva420p,fade=t=in:st=0:d=0.7:alpha=1,fade=t=out:st=6.2:d=0.6:alpha=1" -c:v qtrle -pix_fmt argb out/noaa_slot.mov
ffmpeg -loglevel error -y -framerate 30 -i frames/%05d.jpg -itsoffset 12.2 -i out/noaa_slot.mov -framerate 30 -i hud/%05d.png -i mix.m4a \
  -filter_complex "[1:v]format=argb[c];[0:v][c]overlay=eof_action=pass:format=auto[v1];[2:v]format=rgba[h];[v1][h]overlay=enable='between(t,12.2,19.0)'[v2];[v2]noise=alls=7:allf=t,format=yuv420p[v]" \
  -map "[v]" -map 3:a -c:v libx264 -preset slow -crf 19 -c:a aac -b:a 192k -t 31.25 -movflags +faststart out/deep-v3.mp4
echo out/deep-v3.mp4
