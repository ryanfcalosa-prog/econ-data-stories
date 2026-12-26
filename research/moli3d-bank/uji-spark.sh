#!/bin/bash
# Pakai: ./uji-spark.sh /lokasi/blender
# Mengukur 6 gambar per mode; semua hasil hanya di folder hasil-uji/
BL="${1:?tulis lokasi program blender}"; D="$(cd "$(dirname "$0")" && pwd)"; O="$D/hasil-uji"; mkdir -p "$O"
"$BL" --version | head -1 | tee "$O/ringkasan.txt"
uji(){ n=$1; shift; mkdir -p "$O/$n"; echo "== $n" | tee -a "$O/ringkasan.txt"
  env "$@" OUT="$O/$n" F=20,66,92,120,165,203 "$BL" -b --python-exit-code 1 -P "$D/adegan.py" > "$O/$n.log" 2>&1 || echo "GAGAL, lihat $n.log" | tee -a "$O/ringkasan.txt"
  grep -E "^(GPU|MESIN|FRAME)|Error" "$O/$n.log" | tee -a "$O/ringkasan.txt"; }
uji cycles-setengah DEV=GPU PCT=50 SPP=14
uji cycles-penuh DEV=GPU PCT=100 SPP=24
uji eevee-penuh ENGINE=EEVEE PCT=100 SPP=32
