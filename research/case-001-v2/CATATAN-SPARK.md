# Render Case 001 di DGX Spark
Video 60 detik, 1080x1920, 24 fps, 1.442 gambar, mode EEVEE 32 sampel (standar yang sudah diputuskan).

## Untuk AI di Spark
1. Ekstrak ZIP ke folder baru. Jangan ubah susunan foldernya.
2. Pakai Blender yang sama dengan uji sebelumnya. Adegan dibuat dengan Blender 5.3.1. Pastikan `ffmpeg` ada.
   Kalau ada yang perlu dipasang, minta izin pemilik dulu.
3. Hentikan dulu Muse (minta izin pemilik), supaya memori dan GPU tidak berebut.
4. Uji satu gambar per adegan:
       ./render-spark.sh /lokasi/blender uji
   Tampilkan 16 gambar di `hasil/uji/` kepada pemilik dan laporkan detik per gambar. Tunggu persetujuan.
5. Render penuh:
       ./render-spark.sh /lokasi/blender penuh
   Bisa dihentikan dan dijalankan lagi; gambar yang sudah ada dilewati. Kalau proses mati mendadak,
   hapus dulu gambar terakhir di `hasil/penuh/` karena bisa rusak. Hanya hapus berkas di folder itu.
6. Hasilnya `hasil/case-001.mp4`, lengkap dengan suara dan teks.
7. Pantau suhu dengan `nvidia-smi`. Jangan ubah clock, driver, atau pengaturan sistem tanpa izin.
8. Kalau gagal, laporkan isi `hasil/*/log-*.txt` apa adanya. Jangan mengubah naskah, tokoh, atau fakta.

## Versi 2 (perbaikan lengan)
Lengan perwira di adegan 5 dan tangan Putri Fatima diperbaiki. Penghalusan lengan berlaku untuk semua tokoh,
jadi SEMUA adegan perlu dirender ulang. Ekstrak ke folder baru; jangan campur dengan gambar versi 1.

## Perkiraan waktu
Uji lama: 1,1 detik per gambar, jadi sekitar 26 menit. Adegan ini belum pernah diukur di Spark.
Kalau gambar terlihat berbintik: `SPP=64 ./render-spark.sh /lokasi/blender penuh` (lebih lambat).
Kalau sampel atau resolusi diganti setelah ada hasil, pindahkan dulu folder `hasil/penuh` lama.

## Yang perlu diperiksa pemilik
- Mulut pas dengan suara; langkah kaki dan hormat terlihat wajar
- Teks terbaca dan tidak menutupi wajah
- Efek suara tidak terlalu keras
