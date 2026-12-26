# Uji render Moli 3D di DGX Spark
Tujuan: mengukur detik per gambar. Belum pernah diuji di Spark.

Untuk Claude di Spark:
1. Cek `uname -m`, `nvidia-smi`, ruang disk, dan apakah Blender ARM64 sudah ada.
2. Jika belum, cari build Linux ARM64 dengan CUDA/OptiX (mulai dari
   https://forum.blender.org/t/linux-arm64-preview-build-feedback/46461). Adegan dibuat dengan Blender 5.3.1.
   Jelaskan sumbernya dan minta izin pemilik sebelum mengunduh atau memasang. Taruh di folder sendiri.
3. Jalankan `./uji-spark.sh /lokasi/blender`. Jangan ubah driver atau pengaturan sistem.
4. Gambar pertama tiap mode lebih lambat karena pemanasan; hitung rata-rata gambar 2-6.
5. Laporkan isi `hasil-uji/ringkasan.txt` dan tampilkan gambarnya. Jika gagal, laporkan log apa adanya.
