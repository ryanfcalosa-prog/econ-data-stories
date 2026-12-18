#!/usr/bin/env bash
# Downloads the Kokoro v1.0 ONNX voice model (int8, ~90 MB) and voice pack (~28 MB).
set -euo pipefail
mkdir -p models
base="https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
[ -f models/kokoro-v1.0.int8.onnx ] || curl -fsSL -o models/kokoro-v1.0.int8.onnx "$base/kokoro-v1.0.int8.onnx"
[ -f models/voices-v1.0.bin ] || curl -fsSL -o models/voices-v1.0.bin "$base/voices-v1.0.bin"
ls -la models
