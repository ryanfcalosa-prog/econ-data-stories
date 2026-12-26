#!/bin/bash
# Pakai: ./render-spark.sh /lokasi/blender uji    -> 1 gambar per adegan (cek dulu)
#        ./render-spark.sh /lokasi/blender penuh  -> semua gambar + video jadi. Bisa diulang; gambar yang sudah ada dilewati.
BL="${1:?tulis lokasi program blender}"; M="${2:-uji}"; D="$(cd "$(dirname "$0")" && pwd)"; O="$D/hasil/$M"; mkdir -p "$O"
command -v ffmpeg >/dev/null || { echo "ffmpeg belum ada"; exit 1; }
"$BL" --version | head -1; T=$(date +%s); GAGAL=0
for s in 01a 01b 02 03 04 05 06 07 08 09 10 11 12 13 14 15; do
  X=(); [ "$M" = uji ] && X=(F=20)
  env SC=$s ANIM=1 ENGINE=EEVEE PCT=${PCT:-100} SPP=${SPP:-32} OUT="$O" "${X[@]}" "$BL" -b --python-exit-code 1 -P "$D/case001/adegan.py" > "$O/log-$s.txt" 2>&1 || { echo "GAGAL adegan $s, lihat $O/log-$s.txt"; GAGAL=1; }
  echo "adegan $s: $(grep -c ^GAMBAR "$O/log-$s.txt") gambar baru, total $(( $(date +%s)-T )) detik"
done
if [ "$M" = penuh ] && [ $GAGAL = 0 ]; then
  N=$(ls "$O"/f*.png | wc -l); [ "$N" = 1442 ] || { echo "Jumlah gambar $N, seharusnya 1442"; exit 1; }
  "$BL" -b --python-exit-code 1 -P "$D/case001/gabung.py" -- "$O" "$D/hasil/case-001.mp4" > "$O/log-gabung.txt" 2>&1 && echo "JADI: $D/hasil/case-001.mp4" || echo "GAGAL menggabung"
fi
