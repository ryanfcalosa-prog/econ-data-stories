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
    python upload/molipedia_upload.py upload PACKAGE --privacy public --approved [--subtitles none|en|all]
    python upload/molipedia_upload.py resume          # subtitles that waited for quota
    python upload/molipedia_upload.py status

PACKAGE folder: one `.mp4`, `upload.json` or `en-judul-deskripsi.txt` (TITLE / DESCRIPTION / TAGS),
`en.srt` + `<lang>.srt`, and `<lang>.json` with `{"title", "description"}` for each translated language.
Languages: es pt hi de id fr ja ar (same as Median World).

## Quota (checked 22 Dec 2026, developers.google.com/youtube/v3/determine_quota_cost)

- `videos.insert`: 1 unit in its own bucket (100 uploads/day). Translated titles ride in the same call.
- Subtitle files are OFF by default (`--subtitles none`): the English text is burned into the video and
  Median World showed ~1.7% CC use. `--subtitles en` or `all` uploads them at 400 units per track.
- One Short with translated titles and no subtitle files = about 2 units.
- This tool keeps its own ledger and stops at `MOLIPEDIA_YT_BUDGET` (default 4,000) per quota day
  (resets 15:00 WIB). quotaExceeded stops the run; `resume` finishes the rest the next day.

Synthetic/altered flag is ON by default (AI-written script, synthetic voice). For animation YouTube shows
it only in the expanded description. `--no-synthetic` turns it off.

## Schedule (1 long + 2 Shorts per day, times for a US audience)

    sh upload/schedule.sh on | off | pause | resume | status

- 05:00 WIB long video (5 pm New York / 2 pm Los Angeles): `publish-next --kind long`
- 08:00 WIB Short (8 pm New York) and 23:00 WIB Short (11 am New York): `publish-next --kind short`

Each slot takes the oldest folder of its kind (horizontal = long, vertical = Short, or `"kind"` in
upload.json) in `upload/queue/ready/` that has `approved.txt`, runs `check`, uploads it Public
(no subtitle files), moves it to `queue/done/`. A package that fails `check` goes to `queue/failed/`.
An empty queue uploads nothing. `pause` keeps the timers but makes every slot a no-op.
Log: `upload/publish.log`. Timers live in `~/.config/systemd/user/`, installed only by `schedule.sh on`.

Long videos need `thumb.jpg`/`thumb.png` (sent with thumbnails.set, 50 units; custom thumbnails need a
phone-verified channel, a failure is logged and retried by `resume`, the video stays up).

Shorts → long video: write `{LONG_URL}` in a Short's description (and translations). It becomes the
link to the long video named in the package's `long.txt` (its folder name), else the newest public long
video. Lines with `{LONG_URL}` are dropped while no long video exists. When a link exists the Short also
gets the comment "Watch the full video 👉 <link>" (50 units). The Studio "Related video" field and
pinning a comment are not in the Data API, so those stay manual.
