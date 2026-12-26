# Black hole long video: first ~2 minutes (sample)

- `naskah-asli-duet.md`: full Duet script (59 scenes). `naskah-2menit.md`: edited first part + list of changes.
- `lines.py` narration → `python3 audio.py` → `mix.m4a` + `timeline.js` (shot start times). Needs kokoro-onnx, /tmp/tts/kokoro.onnx + voices.bin.
- `body.js` all shots on one timeline; `bh.js` reusable black hole shader (new `tint` uniform).
- Look changes: LOOK block at the top of body.js, or `QS='?exposure=0.9&diskGain=1.2&tint=1,0.9,0.8&starGain=2' ./compose.sh`.
- `./compose.sh` (Spark: CHROME_GL=vulkan default, 3 jobs) → `out/blackhole-2min.mp4` + `out/sheet.jpg`.
- `node still.js /tmp/f_%.jpg 2 15 44` renders single checking frames.
