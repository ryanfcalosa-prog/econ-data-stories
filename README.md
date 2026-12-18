# Economic data stories: automated YouTube pipeline

Pipeline ini membuat 1 video panjang (8–12 menit, bahasa Inggris) + 3 Shorts dari data publik
(Bank Dunia, IMF, Our World in Data; OECD menyusul), lalu menjadwalkan upload ke YouTube.
Berjalan di GitHub Actions, biaya Rp0.

```
data publik ──► kandidat cerita ──► Gemini pilih topik ──► Gemini tulis naskah
                (fakta dihitung      (anti-repetisi)        (hanya boleh pakai fakta)
                 di kode)                                          │
                                                                   ▼
upload terjadwal ◄── render MoviePy+ffmpeg ◄── suara Kokoro ◄── 3 lapis cek
(private + publishAt)  (sumber selalu di layar)   (CPU)         (angka, kebijakan, Gemini reviewer)
        │
        └──► Telegram: notifikasi + /veto dalam 20 jam sebelum tayang
```

## Aturan konten yang dipaksakan kode

| Aturan | Di mana |
|---|---|
| Deskriptif, tanpa klaim sebab-akibat | prompt `writer.SYSTEM` + reviewer Gemini (`causal_claims`) |
| Tanpa nasihat investasi | regex `checks.ADVICE` + reviewer Gemini |
| Tanpa sikap politik | regex `checks.POLITICS` + reviewer Gemini |
| Setiap angka harus ada di data | `checks.numbers_check` (angka dan tahun dicocokkan dengan fakta hasil hitungan) |
| Sumber selalu tampil | footer setiap frame (`charts.Renderer._frame`) + deskripsi video |
| Bukan bar chart race | format yang ada: divergence, then_vs_now, country_profile, relationship |
| Anti-repetitif | cooldown indikator 28 hari, negara 14 hari, format tidak boleh sama berturut-turut, kemiripan judul, overlap frasa 8-kata, maks 3 video/minggu, palet warna dirotasi |
| Data sintetis tidak pernah ter-upload | `story.synthetic` memblokir upload |

Kalau naskah gagal cek 3 kali, run berhenti tanpa render dan Telegram memberi tahu.

## Setup (sekali saja)

1. **Repo**: buat repo **private** baru (jangan pakai nama Calosa), push isi folder ini.
2. **Gemini**: buat API key di Google AI Studio → secret `GEMINI_API_KEY`.
3. **YouTube**
   - Buat channel baru dengan akun Google terpisah (bukan akun Calosa).
   - Google Cloud Console → project baru → aktifkan *YouTube Data API v3* → OAuth consent screen
     (External) → **Publish app** → buat OAuth client *Desktop app* → unduh `client_secret.json`.
   - Di komputer sendiri: `pip install google-auth-oauthlib && python tools/get_refresh_token.py client_secret.json`
   - Simpan `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` sebagai secrets.
   - **Penting**: video yang di-upload lewat project API yang belum diaudit akan **terkunci private**.
     Ajukan audit lewat *YouTube API Services audit and quota extension form* sebelum mode `live`.
     Sambil menunggu, pakai mode `dry-run` dan upload manual dari artifact.
   - Verifikasi nomor HP channel agar thumbnail kustom bisa dipasang.
4. **Telegram (opsional)**: buat bot lewat @BotFather → `TELEGRAM_BOT_TOKEN`; kirim pesan ke bot lalu ambil
   chat id dari `https://api.telegram.org/bot<TOKEN>/getUpdates` → `TELEGRAM_CHAT_ID`.
5. Isi `channel.name` di `config/channel.yaml`.
6. Actions → *produce* → Run workflow → mode `dry-run`. Unduh artifact, tonton, cek.
7. Setelah audit lolos dan hasil dry-run memuaskan, ubah `upload.enabled` jadi `true` di `config/channel.yaml`. Sebelum itu, jadwal cron (Selasa/Kamis/Sabtu 09:00 WIB) hanya merender tanpa upload.

## Perintah Telegram

| Perintah | Efek |
|---|---|
| `/veto <video_id>` | video (dan Shorts turunannya) tetap private, batal tayang |
| `/veto all` | batalkan semua yang masih terjadwal |
| `/pause` / `/resume` | hentikan / lanjutkan produksi |
| `/status` | daftar video terjadwal |

Bot dicek tiap 3 jam; jendela veto 20 jam.

## Lokal

```
pip install -r requirements.txt && bash tools/fetch_models.sh
python -m econpipe run --offline     # data sintetis + LLM tiruan, tidak pernah upload
python -m econpipe run --dry-run     # data asli + Gemini, tanpa upload
python -m econpipe probe             # cek semua indikator di katalog masih bisa diambil
python -m pytest -q tests
```

## Biaya

- GitHub Actions repo private: 2.000 menit/bulan gratis. Satu video ±20–30 menit, veto-poll ±1 menit
  tiap 3 jam → ±600–650 menit/bulan.
- Gemini: ±6–10 panggilan per video.
- YouTube Data API: kuota harian default 10.000 unit; cek pemakaian di Cloud Console.
