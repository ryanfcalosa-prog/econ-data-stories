# Deep-sea sample v2 (research, not for upload)

48.3 s, 16:9. Three.js 3D (submersible always on screen) + 2D diagram + optional LTX clips in four slots
(cold open 0–4.8 s snailfish, 30.5–35.1 atolla, 36.6–40.8 snailfish, 44.5–48.3 seafloor). Narration af_heart (mix.m4a).

## Spark setup (inside ~/shorts-lab only)
    cd ~/shorts-lab/research/deep-v2 && npm install   # three 0.170.0 + fonts, pinned
    # Playwright is resolved from molikit's install (NODE_PATH=~/shorts-lab/mk/node_modules if needed)

## Render
    ./compose.sh                       # all-3D version -> out/deep-v2-3d.mp4
    ./compose.sh ~/shorts-lab/share/night/ltx-deep [snail_open] [atolla] [snail_mid] [floor]
GPU: compose.sh uses CHROME_GL=vulkan by default (Spark 26 Dec: 25 ms/frame with 3 jobs = 0.75 min per video minute; egl fell back to SwiftShader; CPU 3 jobs 35 ms).

## Manim test
    python3 -m venv ~/shorts-lab/.venv-manim && ~/shorts-lab/.venv-manim/bin/pip install manim==0.22.1
    ~/shorts-lab/.venv-manim/bin/manim -qh --fps 30 --disable_caching manim_pressure.py Pressure
manimpango has no Linux wheel, so pip builds it and needs `libpango1.0-dev pkg-config` (and libcairo2-dev).
If missing, Ryan runs: `sudo apt install libpango1.0-dev libcairo2-dev pkg-config`. No LaTeX needed (Text only).
