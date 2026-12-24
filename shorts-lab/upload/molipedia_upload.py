"""Upload one Molipedia Short (video + title/description/tags + translated titles + subtitles) with the
YouTube Data API, straight from the Spark. Standard library only.

    python upload/molipedia_upload.py check   PACKAGE            # offline: validate files, show quota plan
    python upload/molipedia_upload.py whoami                     # 1 unit: which channel the token is for
    python upload/molipedia_upload.py upload  PACKAGE --privacy public --approved   # real upload
    python upload/molipedia_upload.py upload  PACKAGE --privacy public --dry-run    # no network at all
    python upload/molipedia_upload.py resume                     # retry subtitles that hit the quota
    python upload/molipedia_upload.py status

PACKAGE is a folder with:
    exactly one .mp4                     the Short (vertical, max 3 min)
    upload.json  OR  en-judul-deskripsi.txt
        upload.json: {"title", "description", "tags": [...], "category": "27"}
        en-judul-deskripsi.txt: sections TITLE / DESCRIPTION / TAGS (tags comma separated)
    en.srt, es.srt, ...                  one subtitle track per language (en is uploaded first)
    es.json, ...                         {"title", "description"} translated title + description

Safety:
- The token must belong to Molipedia (UCls6dUkechpPbErlhXTpAxA). Anything else, Median World included,
  is refused before a single byte is uploaded.
- `upload` needs --approved (Ryan said yes to this video) or --dry-run, and an explicit --privacy.
- A package that is already uploaded is never uploaded twice (state/<package>.json keeps the video id).
- Credentials live in ~/shorts-lab/.secrets/youtube-molipedia.json (chmod 600), written by yt_setup.py.

Quota: videos.insert has its own bucket (100/day, 1 unit). The translated titles ride along in the same
insert. Each subtitle track costs 400 units of the 10,000/day shared with Median World, so tracks are
uploaded only while this script's own daily budget allows (default 4,000) and the rest waits for
`resume` on the next quota day. A quotaExceeded answer stops the run and keeps the rest pending.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

MOLIPEDIA_ID = "UCls6dUkechpPbErlhXTpAxA"
MEDIAN_WORLD_IDS = {"UCn5Wew6f29YgNB_2Vt7Pxzw", "UCIqQLcBMVUyG5voqMZGAT-A"}

HERE = Path(__file__).resolve().parent
LAB = HERE.parent
SECRETS = Path(os.environ.get("MOLIPEDIA_YT_SECRETS", LAB / ".secrets" / "youtube-molipedia.json"))
STATE = Path(os.environ.get("MOLIPEDIA_YT_STATE", HERE / "state"))
API = os.environ.get("MOLIPEDIA_YT_API", "https://www.googleapis.com")
TOKEN_URL = os.environ.get("MOLIPEDIA_YT_TOKEN_URL", "https://oauth2.googleapis.com/token")
DAILY_BUDGET = int(os.environ.get("MOLIPEDIA_YT_BUDGET", "4000"))

COST = {"channels.list": 1, "videos.insert": 0, "captions.insert": 400, "thumbnails.set": 50,
        "commentThreads.insert": 50}  # insert = separate upload bucket
LANG_NAMES = {"en": "English", "es": "Español", "pt": "Português", "hi": "हिन्दी", "de": "Deutsch",
              "id": "Bahasa Indonesia", "fr": "Français", "ja": "日本語", "ar": "العربية"}
EXIT_QUOTA = 75


class QuotaExceeded(RuntimeError):
    pass


class GuardError(RuntimeError):
    pass


# ----------------------------------------------------------------- package

def load_package(pkg: Path) -> dict:
    pkg = pkg.resolve()
    mp4s = sorted(pkg.glob("*.mp4"))
    if len(mp4s) != 1:
        raise SystemExit(f"{pkg}: need exactly one .mp4, found {len(mp4s)}")
    if (pkg / "upload.json").exists():
        meta = json.loads((pkg / "upload.json").read_text(encoding="utf-8"))
    elif (pkg / "en-judul-deskripsi.txt").exists():
        meta = parse_txt((pkg / "en-judul-deskripsi.txt").read_text(encoding="utf-8"))
    else:
        raise SystemExit(f"{pkg}: missing upload.json or en-judul-deskripsi.txt")
    srts = {p.stem: p for p in sorted(pkg.glob("*.srt"))}
    locs = {}
    for p in sorted(pkg.glob("*.json")):
        if p.stem not in LANG_NAMES:   # spec.json, report.json, notes: not translations
            continue
        d = json.loads(p.read_text(encoding="utf-8"))
        if "title" in d and "description" in d:
            locs[p.stem] = {"title": d["title"], "description": d["description"]}
    langs = sorted(srts, key=lambda k: (k != "en", k))
    thumbs = [pkg / n for n in ("thumb.jpg", "thumb.png", "thumbnail.jpg", "thumbnail.png") if (pkg / n).exists()]
    kind = meta.get("kind") or package_kind(mp4s[0])
    return {"dir": pkg, "name": pkg.name, "video": mp4s[0], "kind": kind, "thumb": thumbs[0] if thumbs else None,
            "long_ref": (pkg / "long.txt").read_text().strip() if (pkg / "long.txt").exists() else "",
            "title": meta["title"].strip(),
            "description": meta["description"].strip(), "tags": [t.strip() for t in meta.get("tags", []) if t.strip()],
            "category": str(meta.get("category", "27")), "captions": {k: srts[k] for k in langs},
            "localizations": {k: v for k, v in locs.items() if k != "en"}}


def package_kind(video: Path) -> str:
    """short = vertical (Shorts), long = horizontal 16:9. Unknown (no ffprobe) counts as short."""
    info = probe(video)
    return "long" if info and info["w"] and info["h"] and info["w"] > info["h"] else "short"


LONG_PLACEHOLDER = "{LONG_URL}"


def resolve_long_url(p: dict) -> str:
    """URL of the long video a Short points to: the package named in long.txt, else the newest uploaded long."""
    best = None
    for f in sorted(STATE.glob("*.json")) if STATE.exists() else []:
        if f.name == "quota.json":
            continue
        st = json.loads(f.read_text())
        if st.get("kind") != "long" or not st.get("video_id") or st.get("privacy") != "public":  # incl. scheduled
            continue
        if p["long_ref"]:
            if f.stem == p["long_ref"]:
                return f"https://youtu.be/{st['video_id']}"
            continue
        if best is None or st["uploaded_at"] > best["uploaded_at"]:
            best = st
    return f"https://youtu.be/{best['video_id']}" if best else ""


def fill_links(p: dict) -> dict:
    """Replace {LONG_URL} in the descriptions; drop the lines that hold it when there is no long video yet."""
    url = resolve_long_url(p) if p["kind"] == "short" else ""
    def fix(text: str) -> str:
        if LONG_PLACEHOLDER not in text:
            return text
        if url:
            return text.replace(LONG_PLACEHOLDER, url)
        return "\n".join(l for l in text.splitlines() if LONG_PLACEHOLDER not in l).strip()
    p["long_url"] = url
    p["description"] = fix(p["description"])
    p["localizations"] = {k: {**v, "description": fix(v["description"])} for k, v in p["localizations"].items()}
    return p


def parse_txt(text: str) -> dict:
    parts, cur = {}, None
    for line in text.splitlines():
        if line.strip() in ("TITLE", "DESCRIPTION", "TAGS"):
            cur = line.strip(); parts[cur] = []
        elif cur:
            parts[cur].append(line)
    get = lambda k: "\n".join(parts.get(k, [])).strip()
    return {"title": get("TITLE"), "description": get("DESCRIPTION"),
            "tags": [t for t in re.split(r"[,\n]", get("TAGS")) if t.strip()]}


def srt_end_seconds(path: Path) -> float:
    ends = re.findall(r"-->\s*(\d+):(\d+):(\d+)[,.](\d+)", path.read_text(encoding="utf-8-sig"))
    if not ends:
        raise ValueError("no cues")
    h, m, s, ms = ends[-1]
    return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000


def probe(video: Path) -> dict | None:
    if not shutil.which("ffprobe"):
        return None
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height:format=duration", "-of", "json", str(video)],
                         capture_output=True, text=True)
    if out.returncode:
        return None
    d = json.loads(out.stdout)
    st = d.get("streams", [{}])[0]
    return {"w": st.get("width"), "h": st.get("height"), "dur": float(d.get("format", {}).get("duration", 0))}


def validate(p: dict) -> list[str]:
    """Problems that would make YouTube reject the upload or show a broken Short."""
    errs = []
    for label, t in [("title", p["title"])] + [(f"{k} title", v["title"]) for k, v in p["localizations"].items()]:
        if not t:
            errs.append(f"{label} is empty")
        if len(t) > 100:
            errs.append(f"{label} is {len(t)} chars (max 100)")
        if "<" in t or ">" in t:
            errs.append(f"{label} contains < or > (YouTube rejects them)")
    for label, d in [("description", p["description"])] + [(f"{k} description", v["description"])
                                                         for k, v in p["localizations"].items()]:
        if len(d.encode("utf-8")) > 5000:
            errs.append(f"{label} is {len(d.encode())} bytes (max 5000)")
        if "<" in d or ">" in d:
            errs.append(f"{label} contains < or > (YouTube rejects them)")
    if sum(len(t) + (2 if " " in t else 0) for t in p["tags"]) + max(len(p["tags"]) - 1, 0) > 500:
        errs.append("tags are over 500 characters together")
    for lang in p["captions"]:
        if lang not in LANG_NAMES:
            errs.append(f"{lang}.srt: unknown language code")
        if lang != "en" and lang not in p["localizations"]:
            errs.append(f"{lang}.json (translated title + description) is missing")
    if p["thumb"] and p["thumb"].stat().st_size > 50 * 1024 * 1024:
        errs.append("thumbnail is over 50 MB")
    if p["kind"] == "long" and not p["thumb"] and not p.get("no_thumb"):
        errs.append("long video needs thumb.jpg or thumb.png")
    info = probe(p["video"])
    if info:
        if p["kind"] == "short":
            if info["h"] and info["w"] and info["h"] <= info["w"]:
                errs.append(f"video is {info['w']}x{info['h']}, not vertical")
            if info["dur"] > 180:
                errs.append(f"video is {info['dur']:.0f} s (Shorts max 180)")
        elif info["dur"] < 60:
            errs.append(f"long video is only {info['dur']:.0f} s")
        for lang, srt in p["captions"].items():
            try:
                end = srt_end_seconds(srt)
            except ValueError:
                errs.append(f"{lang}.srt has no cues"); continue
            if end > info["dur"] + 0.5:
                errs.append(f"{lang}.srt ends at {end:.1f} s, after the video ({info['dur']:.1f} s)")
    return errs


# ----------------------------------------------------------------- quota ledger (Pacific day)

def quota_day() -> str:
    # YouTube resets at midnight Pacific; 08:00 UTC in winter (PST), close enough all year for a budget
    return (dt.datetime.now(dt.timezone.utc) - dt.timedelta(hours=8)).strftime("%Y-%m-%d")


def ledger_path() -> Path:
    return STATE / "quota.json"


def spent_today() -> int:
    try:
        d = json.loads(ledger_path().read_text())
    except (FileNotFoundError, ValueError):
        return 0
    return d.get(quota_day(), 0)


def spend(units: int) -> None:
    STATE.mkdir(parents=True, exist_ok=True)
    try:
        d = json.loads(ledger_path().read_text())
    except (FileNotFoundError, ValueError):
        d = {}
    day = quota_day()
    d = {k: v for k, v in d.items() if k >= (dt.date.fromisoformat(day) - dt.timedelta(days=14)).isoformat()}
    d[day] = d.get(day, 0) + units
    ledger_path().write_text(json.dumps(d, indent=1))


# ----------------------------------------------------------------- HTTP client

class YouTube:
    def __init__(self, creds: dict):
        self.creds = creds
        self.token = None

    def _refresh(self):
        body = urllib.parse.urlencode({"client_id": self.creds["client_id"], "client_secret": self.creds["client_secret"],
                                       "refresh_token": self.creds["refresh_token"], "grant_type": "refresh_token"}).encode()
        with urllib.request.urlopen(urllib.request.Request(TOKEN_URL, data=body), timeout=60) as r:
            self.token = json.load(r)["access_token"]

    def call(self, method: str, url: str, cost_key: str, data: bytes | None = None, headers: dict | None = None,
             raw: bool = False):
        if self.token is None:
            self._refresh()
        h = {"Authorization": f"Bearer {self.token}", **(headers or {})}
        req = urllib.request.Request(url, data=data, method=method, headers=h)
        try:
            spend(COST.get(cost_key, 0))  # failed requests are charged too
            r = urllib.request.urlopen(req, timeout=600)
        except urllib.error.HTTPError as e:
            text = e.read().decode("utf-8", "replace")
            if e.code == 403 and re.search(r"quotaExceeded|uploadLimitExceeded|dailyLimitExceeded", text):
                raise QuotaExceeded(text[:300]) from None
            raise RuntimeError(f"{cost_key}: HTTP {e.code}: {text[:500]}") from None
        with r:
            return r if raw else json.loads(r.read() or b"{}")

    def my_channels(self) -> list[dict]:
        d = self.call("GET", f"{API}/youtube/v3/channels?part=id,snippet&mine=true", "channels.list")
        return [{"id": it["id"], "title": it["snippet"]["title"]} for it in d.get("items", [])]

    def insert_video(self, path: Path, body: dict) -> str:
        parts = ",".join(k for k in ("snippet", "status", "localizations") if k in body)
        size = path.stat().st_size
        url = f"{API}/upload/youtube/v3/videos?uploadType=resumable&part={parts}"
        if self.token is None:
            self._refresh()
        req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST", headers={
            "Authorization": f"Bearer {self.token}", "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)})
        try:
            spend(COST["videos.insert"])
            with urllib.request.urlopen(req, timeout=120) as r:
                session = r.headers["Location"]
        except urllib.error.HTTPError as e:
            text = e.read().decode("utf-8", "replace")
            if e.code == 403 and re.search(r"quotaExceeded|uploadLimitExceeded", text):
                raise QuotaExceeded(text[:300]) from None
            raise RuntimeError(f"videos.insert: HTTP {e.code}: {text[:500]}") from None
        chunk, pos, tries = 8 * 1024 * 1024, 0, 0
        with open(path, "rb") as f:
            while True:
                f.seek(pos)
                buf = f.read(chunk)
                end = pos + len(buf) - 1
                req = urllib.request.Request(session, data=buf, method="PUT", headers={
                    "Authorization": f"Bearer {self.token}", "Content-Length": str(len(buf)),
                    "Content-Range": f"bytes {pos}-{end}/{size}"})
                try:
                    with urllib.request.urlopen(req, timeout=600) as r:
                        return json.load(r)["id"]           # 200/201: done
                except urllib.error.HTTPError as e:
                    if e.code == 308:                       # resume incomplete: continue after Range
                        rng = e.headers.get("Range")
                        pos = int(rng.split("-")[1]) + 1 if rng else 0
                        tries = 0
                        continue
                    if e.code in (500, 502, 503, 504) and tries < 5:
                        tries += 1; time.sleep(2 ** tries); continue
                    raise RuntimeError(f"upload chunk: HTTP {e.code}: {e.read()[:300]!r}") from None

    def insert_caption(self, video_id: str, lang: str, srt: Path) -> str:
        boundary = uuid.uuid4().hex
        meta = json.dumps({"snippet": {"videoId": video_id, "language": lang,
                                       "name": LANG_NAMES.get(lang, lang), "isDraft": False}})
        body = (f"--{boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{meta}\r\n"
                f"--{boundary}\r\nContent-Type: application/octet-stream\r\n\r\n").encode() \
            + srt.read_bytes() + f"\r\n--{boundary}--\r\n".encode()
        d = self.call("POST", f"{API}/upload/youtube/v3/captions?uploadType=multipart&part=snippet",
                      "captions.insert", data=body,
                      headers={"Content-Type": f"multipart/related; boundary={boundary}"})
        return d.get("id", "")


def _yt_thumb(self, video_id: str, img: Path) -> None:
    ctype = "image/png" if img.suffix.lower() == ".png" else "image/jpeg"
    self.call("POST", f"{API}/upload/youtube/v3/thumbnails/set?videoId={video_id}&uploadType=media",
              "thumbnails.set", data=img.read_bytes(), headers={"Content-Type": ctype})


def _yt_comment(self, video_id: str, text: str) -> None:
    body = {"snippet": {"videoId": video_id, "topLevelComment": {"snippet": {"textOriginal": text[:500]}}}}
    self.call("POST", f"{API}/youtube/v3/commentThreads?part=snippet", "commentThreads.insert",
              data=json.dumps(body).encode(), headers={"Content-Type": "application/json; charset=UTF-8"})


YouTube.set_thumbnail = _yt_thumb
YouTube.add_comment = _yt_comment


class DryRun:
    """Prints what would be sent; never touches the network or the quota ledger."""
    def my_channels(self):
        print("  [dry-run] channels.list mine=true -> pretend Molipedia")
        return [{"id": MOLIPEDIA_ID, "title": "Molipedia (dry-run)"}]

    def insert_video(self, path, body):
        print(f"  [dry-run] videos.insert {path.name} ({path.stat().st_size / 1e6:.1f} MB)")
        print("  " + json.dumps(body, ensure_ascii=False, indent=1)[:3000].replace("\n", "\n  "))
        return "DRYRUN00000"

    def insert_caption(self, video_id, lang, srt):
        print(f"  [dry-run] captions.insert {lang} ({srt.name}, {srt.stat().st_size} bytes)")
        return f"dry-{lang}"

    def set_thumbnail(self, video_id, img):
        print(f"  [dry-run] thumbnails.set {img.name} ({img.stat().st_size / 1e3:.0f} KB)")

    def add_comment(self, video_id, text):
        print(f"  [dry-run] commentThreads.insert: {text}")


def load_creds() -> dict:
    if not SECRETS.exists():
        raise SystemExit(f"No credentials at {SECRETS}. Run upload/yt_setup.py first.")
    if SECRETS.stat().st_mode & 0o077:
        os.chmod(SECRETS, 0o600)
    return json.loads(SECRETS.read_text())


def guard(yt) -> dict:
    chans = yt.my_channels()
    ids = [c["id"] for c in chans]
    if any(i in MEDIAN_WORLD_IDS for i in ids):
        raise GuardError(f"Token is for Median World ({ids}). Refusing: this uploader is Molipedia only.")
    if ids != [MOLIPEDIA_ID]:
        raise GuardError(f"Token is for channel {ids or 'none'}, expected Molipedia {MOLIPEDIA_ID}. "
                         "Run yt_setup.py again and pick the Molipedia channel.")
    return chans[0]


# ----------------------------------------------------------------- state

def state_file(name: str) -> Path:
    return STATE / f"{name}.json"


def read_state(name: str) -> dict:
    try:
        return json.loads(state_file(name).read_text())
    except FileNotFoundError:
        return {}


def write_state(name: str, st: dict) -> None:
    STATE.mkdir(parents=True, exist_ok=True)
    tmp = state_file(name).with_suffix(".tmp")
    tmp.write_text(json.dumps(st, indent=1, ensure_ascii=False))
    tmp.replace(state_file(name))


def video_body(p: dict, privacy: str, synthetic: bool, publish_at: str = "") -> dict:
    body = {"snippet": {"title": p["title"], "description": p["description"], "tags": p["tags"],
                        "categoryId": p["category"], "defaultLanguage": "en", "defaultAudioLanguage": "en"},
            "status": {"privacyStatus": "private" if publish_at else privacy, **({"publishAt": publish_at} if publish_at else {}),
                       "selfDeclaredMadeForKids": False,
                       "containsSyntheticMedia": synthetic, "embeddable": True}}
    if p["localizations"]:
        body["localizations"] = p["localizations"]
    return body


def wanted_captions(p: dict, mode: str) -> list[str]:
    return {"none": [], "en": [l for l in p["captions"] if l == "en"], "all": list(p["captions"])}[mode]


def push_extras(yt, p: dict, st: dict, dry: bool) -> None:
    """Thumbnail for long videos and a 'full video' comment on Shorts. Failures are recorded, never fatal;
    `resume` retries them (except quota)."""
    save = (lambda: None) if dry else (lambda: write_state(p["name"], st))
    if p["kind"] == "long" and p["thumb"] and st.get("thumb") != "ok" and "HTTP 403" not in st.get("thumb", ""):
        try:
            yt.set_thumbnail(st["video_id"], p["thumb"]); st["thumb"] = "ok"; print("  thumbnail ok")
        except QuotaExceeded:
            raise
        except Exception as e:
            st["thumb"] = f"failed: {str(e)[:200]}"
            print(f"  thumbnail FAILED (video stays up; `resume` retries): {str(e)[:200]}")
        save()
    if p["kind"] == "short" and p.get("long_url") and st.get("comment") != "ok":
        st["comment_text"] = f"Watch the full video 👉 {p['long_url']}"
        if st.get("publish_at") and st["publish_at"] > dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"):
            st["comment"] = "pending"; save()
            print("  comment waits until the Short is public (`resume` posts it)")
            return
        try:
            yt.add_comment(st["video_id"], st["comment_text"])
            st["comment"] = "ok"; print("  comment with the full-video link ok")
        except QuotaExceeded:
            raise
        except Exception as e:
            st["comment"] = f"failed: {str(e)[:200]}"
            print(f"  comment FAILED: {str(e)[:200]}")
        save()


def push_captions(yt, p: dict, st: dict, dry: bool) -> list[str]:
    """Upload pending tracks while the daily budget allows. Returns the languages still pending."""
    want = st.get("subtitles_wanted", list(p["captions"]))
    pending = [l for l in want if l not in st.get("captions", {})]
    for lang in list(pending):
        if not dry and spent_today() + COST["captions.insert"] > DAILY_BUDGET:
            print(f"  budget: {spent_today()}/{DAILY_BUDGET} units used today, {lang} and later wait for `resume`")
            break
        cid = yt.insert_caption(st["video_id"], lang, p["captions"][lang])
        st.setdefault("captions", {})[lang] = cid
        pending.remove(lang)
        if not dry:
            write_state(p["name"], st)
        print(f"  subtitle {lang} ok")
    return pending


# ----------------------------------------------------------------- commands

def cmd_check(a) -> int:
    p = fill_links(load_package(Path(a.package)))
    errs = validate(p)
    print(f"{p['name']}: {p['video'].name} ({p['kind']}, thumbnail: {p['thumb'].name if p['thumb'] else 'none'})")
    if p["kind"] == "short":
        print(f"  full-video link: {p['long_url'] or 'none yet'}")
    print(f"  title: {p['title']}")
    print(f"  tags: {len(p['tags'])}, translated titles: {sorted(p['localizations']) or 'none'}")
    print(f"  subtitles: {list(p['captions'])}")
    print("  quota: video 1 of 100 uploads/day + 1 unit (channel check); translated titles are free. "
          f"Subtitle files (only with --subtitles en/all): 400 units each, {len(p['captions'])} here")
    for e in errs:
        print(f"  PROBLEM: {e}")
    print("  OK" if not errs else f"  {len(errs)} problem(s)")
    return 1 if errs else 0


def cmd_whoami(a) -> int:
    ch = guard(YouTube(load_creds()))
    print(f"OK: token is for {ch['title']} ({ch['id']})")
    return 0


def parse_publish_at(text: str) -> str:
    """'2026-12-24 05:00' is read as WIB (UTC+7); returns RFC 3339 UTC. Must be at least 15 minutes ahead."""
    if not text:
        return ""
    t = dt.datetime.fromisoformat(text.replace("Z", "+00:00"))
    if t.tzinfo is None:
        t = t.replace(tzinfo=dt.timezone(dt.timedelta(hours=7)))
    t = t.astimezone(dt.timezone.utc)
    if t < dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=15):
        raise SystemExit(f"--publish-at {text} is in the past or too soon")
    return t.strftime("%Y-%m-%dT%H:%M:%SZ")


def cmd_upload(a) -> int:
    publish_at = parse_publish_at(getattr(a, "publish_at", ""))
    p = load_package(Path(a.package))
    p["no_thumb"] = getattr(a, "no_thumb", False)
    if p["no_thumb"]:
        p["thumb"] = None
    p = fill_links(p)
    errs = validate(p)
    if errs:
        print("Refusing, the package has problems:\n  " + "\n  ".join(errs))
        return 1
    if not (a.approved or a.dry_run):
        print("Refusing: add --approved once Ryan has said yes to this video (or --dry-run to test).")
        return 2
    st = {} if a.dry_run else read_state(p["name"])
    if st.get("video_id"):
        print(f"Already uploaded as https://youtu.be/{st['video_id']}; only pending subtitles are retried.")
        extra = [l for l in wanted_captions(p, a.subtitles) if l not in st.get("subtitles_wanted", [])]
        st["subtitles_wanted"] = st.get("subtitles_wanted", []) + extra
    yt = DryRun() if a.dry_run else YouTube(load_creds())
    ch = guard(yt)
    print(f"Channel: {ch['title']} ({ch['id']})")
    try:
        if not st.get("video_id"):
            vid = yt.insert_video(p["video"], video_body(p, a.privacy, a.synthetic, publish_at))
            st = {"video_id": vid, "privacy": a.privacy, "kind": p["kind"], "publish_at": publish_at, "uploaded_at": dt.datetime.now(dt.timezone.utc).isoformat(),
                  "package": str(p["dir"]), "captions": {},
                  "subtitles_wanted": wanted_captions(p, a.subtitles)}
            if not a.dry_run:
                write_state(p["name"], st)
            print(f"  video ok: https://youtu.be/{vid} ({a.privacy}, {p['kind']}"
                  + (f", goes public at {publish_at} UTC)" if publish_at else ")"))
        push_extras(yt, p, st, a.dry_run)
        pending = push_captions(yt, p, st, a.dry_run)
    except QuotaExceeded as e:
        print(f"  YouTube quota used up for today: {e}\n  Pending parts continue with `resume` after 15:00 WIB.")
        return EXIT_QUOTA
    print(f"Done. Pending subtitles: {pending or 'none'}")
    return 0


def cmd_resume(a) -> int:
    if not STATE.exists():
        print("Nothing uploaded yet."); return 0
    yt, rc = None, 0
    for f in sorted(STATE.glob("*.json")):
        if f.name == "quota.json":
            continue
        st = json.loads(f.read_text())
        p = load_package(Path(st["package"]))
        due = st.get("comment") == "pending" and st.get("publish_at", "") <= dt.datetime.now(
            dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        p["long_url"] = st.get("comment_text", "").split("👉 ")[-1] if due else ""
        if due:
            st["comment"] = ""
        need_thumb = p["kind"] == "long" and p["thumb"] and st.get("thumb") != "ok" and "HTTP 403" not in st.get("thumb", "")
        if not need_thumb and not due and all(l in st.get("captions", {}) for l in st.get("subtitles_wanted", p["captions"])):
            continue
        if yt is None:
            yt = YouTube(load_creds()); guard(yt)
        print(f"{p['name']} (https://youtu.be/{st['video_id']})")
        try:
            push_extras(yt, p, st, False)
            if push_captions(yt, p, st, False):
                rc = EXIT_QUOTA
        except QuotaExceeded:
            print("  quota used up, try again after 15:00 WIB"); return EXIT_QUOTA
    return rc


QUEUE = Path(os.environ.get("MOLIPEDIA_YT_QUEUE", HERE / "queue"))
PAUSE = HERE / "PAUSE"


def kind_of(d: Path) -> str:
    try:
        meta = json.loads((d / "upload.json").read_text()) if (d / "upload.json").exists() else {}
    except ValueError:
        meta = {}
    return meta.get("kind") or package_kind(sorted(d.glob("*.mp4"))[0])


def paused() -> bool:
    """upload/PAUSE stops every slot. If its first line is a time (e.g. 2026-12-24T23:30+07:00) the pause ends
    by itself then, which survives reboots (unlike a one-shot timer)."""
    if not PAUSE.exists():
        return False
    first = (PAUSE.read_text().strip().splitlines() or [""])[0].strip()
    if first:
        try:
            until = dt.datetime.fromisoformat(first)
            if until.tzinfo is None:
                until = until.replace(tzinfo=dt.timezone(dt.timedelta(hours=7)))
            if dt.datetime.now(dt.timezone.utc) >= until:
                PAUSE.unlink()
                print(f"Pause ended at {first}; removed {PAUSE}.")
                return False
        except ValueError:
            pass
    return True


def post_due_comments() -> None:
    """Post 'full video' comments of scheduled Shorts that have gone public since. Cheap no-op otherwise."""
    if not STATE.exists():
        return
    now = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    yt = None
    for f in sorted(STATE.glob("*.json")):
        if f.name == "quota.json":
            continue
        st = json.loads(f.read_text())
        if st.get("comment") != "pending" or st.get("publish_at", "") > now:
            continue
        try:
            if yt is None:
                yt = YouTube(load_creds()); guard(yt)
            yt.add_comment(st["video_id"], st["comment_text"])
            st["comment"] = "ok"
            print(f"  comment posted on {f.stem}")
        except Exception as e:
            print(f"  comment on {f.stem} failed: {str(e)[:200]}")
            if isinstance(e, QuotaExceeded):
                return
        write_state(f.stem, st)


def cmd_publish_next(a) -> int:
    """Scheduled slot: upload the oldest approved package in queue/ready as Public, then move it to queue/done.
    Uploads nothing when paused, when the queue is empty, or when the package fails `check`.
    Every slot also posts due 'full video' comments of scheduled Shorts."""
    if not a.dry_run:
        post_due_comments()
    if paused():
        print(f"Paused ({PAUSE} exists). Nothing uploaded."); return 0
    ready = sorted(d for d in (QUEUE / "ready").glob("*") if d.is_dir()) if (QUEUE / "ready").exists() else []
    ready = [d for d in ready if not d.name.endswith(".part") and (d / "approved.txt").exists()]
    if a.kind != "any":
        ready = [d for d in ready if list(d.glob("*.mp4")) and kind_of(d) == a.kind]
    if not ready:
        print(f"Queue empty (no approved {a.kind} package in queue/ready). Nothing uploaded."); return 0
    pkg = ready[0]
    done = QUEUE / "done" / pkg.name
    if done.exists() or read_state(pkg.name).get("video_id"):
        print(f"{pkg.name} was already uploaded; moving it out of ready without uploading.")
        (QUEUE / "done").mkdir(parents=True, exist_ok=True)
        if not done.exists():
            pkg.rename(done)
        return 0
    print(f"Slot {dt.datetime.now().strftime('%Y-%m-%d %H:%M')}: {pkg.name}")
    a2 = argparse.Namespace(package=str(pkg), privacy="public", approved=True, dry_run=a.dry_run,
                            subtitles="none", synthetic=True)
    rc = cmd_upload(a2)
    if rc == 0 and not a.dry_run:
        (QUEUE / "done").mkdir(parents=True, exist_ok=True)
        st = read_state(pkg.name)
        st["package"] = str(done)
        pkg.rename(done)
        write_state(pkg.name, st)
    elif rc not in (0, EXIT_QUOTA):
        bad = QUEUE / "failed" / pkg.name
        bad.parent.mkdir(parents=True, exist_ok=True)
        if not read_state(pkg.name).get("video_id"):
            pkg.rename(bad)
            print(f"Moved to {bad} so the next slot does not retry it.")
    return rc


def cmd_status(a) -> int:
    if PAUSE.exists():
        print(f"SCHEDULE PAUSED (upload/PAUSE: {PAUSE.read_text().strip() or 'until removed'})")
    if (QUEUE / "ready").exists():
        r = sorted(d.name for d in (QUEUE / "ready").glob("*") if d.is_dir())
        print(f"Queue ready: {len(r)} ({sum((QUEUE / 'ready' / x / 'approved.txt').exists() for x in r)} approved)")
    print(f"Units used today (quota day {quota_day()}): {spent_today()} / budget {DAILY_BUDGET}")
    for f in sorted(STATE.glob("*.json")) if STATE.exists() else []:
        if f.name == "quota.json":
            continue
        st = json.loads(f.read_text())
        print(f"  {f.stem}: https://youtu.be/{st['video_id']} {st['privacy']}, subtitles {sorted(st.get('captions', {}))}")
    return 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("check"); c.add_argument("package"); c.set_defaults(fn=cmd_check)
    sub.add_parser("whoami").set_defaults(fn=cmd_whoami)
    u = sub.add_parser("upload"); u.add_argument("package")
    u.add_argument("--privacy", required=True, choices=["public", "unlisted", "private"])
    u.add_argument("--approved", action="store_true", help="Ryan approved this video")
    u.add_argument("--dry-run", action="store_true")
    u.add_argument("--subtitles", choices=["none", "en", "all"], default="none",
                   help="subtitle files to upload (default none: English text is burned into the video and "
                        "Median World data showed almost no CC use; translated titles are always sent)")
    u.add_argument("--publish-at", default="", help="schedule: 'YYYY-MM-DD HH:MM' in WIB (uploads private + publishAt)")
    u.add_argument("--no-thumb", action="store_true", help="long video without thumbnail (set it by hand in Studio)")
    u.add_argument("--no-synthetic", dest="synthetic", action="store_false",
                   help="leave YouTube's altered/synthetic flag off. On by default: AI script + synthetic voice; for "
                        "animation YouTube shows it only in the expanded description, not as an overlay")
    u.set_defaults(fn=cmd_upload)
    sub.add_parser("resume").set_defaults(fn=cmd_resume)
    n = sub.add_parser("publish-next", help="scheduled slot: upload the oldest approved queued package")
    n.add_argument("--kind", choices=["short", "long", "any"], default="any")
    n.add_argument("--dry-run", action="store_true"); n.set_defaults(fn=cmd_publish_next)
    sub.add_parser("status").set_defaults(fn=cmd_status)
    a = ap.parse_args(argv)
    try:
        return a.fn(a)
    except GuardError as e:
        print(f"STOP: {e}")
        return 3


if __name__ == "__main__":
    sys.exit(main())
