# Molipedia uploader (Spark)

Uploads a finished Short straight from the Spark to the Molipedia channel with the YouTube Data API.
No GitHub Actions, no extra Python packages (standard library only). Median World is not touched:
its token, pipeline and schedule stay in GitHub, and this tool refuses any token that is not Molipedia
(`UCls6dUkechpPbErlhXTpAxA`).

## One-time sign-in (from the phone)

    python upload/yt_setup.py            # prints a Tailscale-only link, valid 30 minutes

The page asks for the Desktop-app OAuth client JSON, sends Ryan to Google to pick the Molipedia channel,
and takes the 127.0.0.1 address the browser lands on. The refresh token goes to
`~/shorts-lab/.secrets/youtube-molipedia.json` (600) only if it belongs to Molipedia.
Never copy that file into the repo, the chat or the project files.

## Per video

    python upload/molipedia_upload.py check  PACKAGE
    python upload/molipedia_upload.py upload PACKAGE --privacy public --dry-run
    python upload/molipedia_upload.py upload PACKAGE --privacy public --approved
    python upload/molipedia_upload.py resume          # subtitles that waited for quota
    python upload/molipedia_upload.py status

PACKAGE folder: one `.mp4`, `upload.json` or `en-judul-deskripsi.txt` (TITLE / DESCRIPTION / TAGS),
`en.srt` + `<lang>.srt`, and `<lang>.json` with `{"title", "description"}` for each translated language.
Languages: es pt hi de id fr ja ar (same as Median World).

## Quota (checked 22 Dec 2026, developers.google.com/youtube/v3/determine_quota_cost)

- `videos.insert`: 1 unit in its own bucket (100 uploads/day). Translated titles ride in the same call.
- `captions.insert`: 400 units of the shared 10,000/day. 9 tracks = 3,600.
- One Short with English + 8 languages = about 3,601 units.
- This tool keeps its own ledger and stops at `MOLIPEDIA_YT_BUDGET` (default 4,000) per quota day
  (resets 15:00 WIB). quotaExceeded stops the run; `resume` finishes the rest the next day.

Synthetic/altered flag is ON by default (AI-written script, synthetic voice). For animation YouTube shows
it only in the expanded description. `--no-synthetic` turns it off.
