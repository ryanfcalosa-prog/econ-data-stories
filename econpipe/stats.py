"""Channel growth snapshot for the dashboard (read-only, stdlib only, ~3 API units per run).

Writes into an output folder (the `stats-data` branch in Actions):
  channel_history.csv  one row per run: subscribers, views, videos
  videos.csv           latest numbers for every upload (overwritten each run)
  video_history.csv    one row per video per run (for per-video growth curves)
  runs.csv             last 30 pipeline workflow runs (produce/candidates/localize)
  daily.csv            YouTube Analytics per day since SINCE (needs the yt-analytics scope)
  latest.json          everything above for the newest run, in one file

With the drive.file scope it also mirrors mw-*.json files to the token owner's Google Drive,
shared "anyone with the link can view", which the dashboard reads through the Drive connector.
Both extra scopes are optional: without them those parts are skipped and the rest still runs.
"""
from __future__ import annotations

import csv
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

API = "https://www.googleapis.com/youtube/v3/"
SHORT_MAX_S = 180  # YouTube counts vertical videos up to 3 minutes as Shorts
SINCE = "2026-12-18"  # Median World started here; older uploads are from the channel's previous life


def _get(url: str, token: str | None = None, data: dict | None = None, *, method: str | None = None,
         raw: bytes | None = None, ctype: str | None = None) -> dict:
    body = raw if raw is not None else (urllib.parse.urlencode(data).encode() if data else None)
    req = urllib.request.Request(url, data=body, method=method)
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    if ctype:
        req.add_header("Content-Type", ctype)
    with urllib.request.urlopen(req, timeout=60) as resp:
        txt = resp.read()
    return json.loads(txt) if txt else {}


def _access_token() -> str:
    env = {k: os.environ.get(k, "").strip() for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN")}
    missing = [k for k, v in env.items() if not v]
    if missing:
        raise SystemExit(f"Missing {', '.join(missing)}")
    return _get("https://oauth2.googleapis.com/token", data={
        "client_id": env["YT_CLIENT_ID"], "client_secret": env["YT_CLIENT_SECRET"],
        "refresh_token": env["YT_REFRESH_TOKEN"], "grant_type": "refresh_token"})["access_token"]


def _yt(path: str, token: str, **params) -> dict:
    return _get(API + path + "?" + urllib.parse.urlencode(params), token)


def _seconds(iso: str) -> int:
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso or "")
    if not m:
        return 0
    d, h, mi, s = (int(x or 0) for x in m.groups())
    return ((d * 24 + h) * 60 + mi) * 60 + s


def snapshot(want_channel: str | None, tok: str) -> dict:
    ch = _yt("channels", tok, part="snippet,statistics,contentDetails", mine="true")["items"]
    ch = next((c for c in ch if not want_channel or c["id"] == want_channel), None)
    if not ch:
        raise SystemExit(f"Token has no access to channel {want_channel}")
    uploads = ch["contentDetails"]["relatedPlaylists"]["uploads"]
    ids, page = [], None
    while True:
        p = {"part": "contentDetails", "playlistId": uploads, "maxResults": 50}
        if page:
            p["pageToken"] = page
        r = _yt("playlistItems", tok, **p)
        ids += [it["contentDetails"]["videoId"] for it in r.get("items", [])]
        page = r.get("nextPageToken")
        if not page:
            break
    videos = []
    for i in range(0, len(ids), 50):
        r = _yt("videos", tok, part="snippet,statistics,contentDetails,status", id=",".join(ids[i:i + 50]))
        for v in r.get("items", []):
            if v["snippet"]["publishedAt"] < SINCE:
                continue
            st, sec = v.get("statistics", {}), _seconds(v["contentDetails"].get("duration", ""))
            videos.append({
                "id": v["id"], "title": v["snippet"]["title"],
                "published": v["snippet"]["publishedAt"],
                "type": "short" if 0 < sec <= SHORT_MAX_S else "long",
                "duration_s": sec, "privacy": v["status"].get("privacyStatus", ""),
                "views": int(st.get("viewCount", 0)), "likes": int(st.get("likeCount", 0)),
                "comments": int(st.get("commentCount", 0)),
            })
    videos.sort(key=lambda v: v["published"], reverse=True)
    s = ch["statistics"]
    return {
        "at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "channel": {"id": ch["id"], "title": ch["snippet"]["title"],
                    "subscribers": int(s.get("subscriberCount", 0)),
                    "subscribers_hidden": bool(s.get("hiddenSubscriberCount")),
                    "views": int(s.get("viewCount", 0)), "videos": int(s.get("videoCount", 0))},
        "videos": videos,
    }


def pipeline_runs() -> list[dict]:
    """Recent workflow runs, via the Actions token (optional: skipped outside Actions)."""
    repo, token = os.environ.get("GITHUB_REPOSITORY"), os.environ.get("GITHUB_TOKEN")
    if not (repo and token):
        return []
    req = urllib.request.Request(f"https://api.github.com/repos/{repo}/actions/runs?per_page=60",
                                 headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        runs = json.load(resp)["workflow_runs"]
    keep = {"produce", "candidates", "localize"}
    out = [{"workflow": r["name"], "started": r["run_started_at"], "event": r["event"],
            "status": r["conclusion"] or r["status"], "url": r["html_url"]}
           for r in runs if r["name"] in keep]
    return out[:30]


def analytics(tok: str) -> tuple[list[dict], dict[str, dict]]:
    """Daily channel totals and per-video watch time. Raises HTTPError 403 without the scope."""
    end = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    base = "https://youtubeanalytics.googleapis.com/v2/reports?"

    def rows(**p):
        r = _get(base + urllib.parse.urlencode({"ids": "channel==MINE", "startDate": SINCE, "endDate": end, **p}), tok)
        cols = [h["name"] for h in r.get("columnHeaders", [])]
        return [dict(zip(cols, row)) for row in r.get("rows", []) or []]

    daily = rows(dimensions="day", sort="day",
                 metrics="views,estimatedMinutesWatched,averageViewDuration,subscribersGained,subscribersLost")
    per = rows(dimensions="video", sort="-views", maxResults=200,
               metrics="views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage")
    return daily, {r["video"]: r for r in per}


def mirror_to_drive(tok: str, files: dict[str, object]) -> dict[str, str]:
    """Create or overwrite mw-*.json in the token owner's Drive; return {name: fileId}."""
    ids = {}
    for name, obj in files.items():
        body = json.dumps(obj, ensure_ascii=False).encode()
        q = urllib.parse.urlencode({"q": f"name='{name}' and trashed=false", "fields": "files(id)", "spaces": "drive"})
        found = _get("https://www.googleapis.com/drive/v3/files?" + q, tok).get("files", [])
        if found:
            fid = found[0]["id"]
            _get(f"https://www.googleapis.com/upload/drive/v3/files/{fid}?uploadType=media", tok,
                 method="PATCH", raw=body, ctype="application/json")
        else:
            boundary = "mwstats"
            meta = json.dumps({"name": name, "mimeType": "application/json"}).encode()
            multi = (f"--{boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n".encode() + meta +
                     f"\r\n--{boundary}\r\nContent-Type: application/json\r\n\r\n".encode() + body +
                     f"\r\n--{boundary}--".encode())
            fid = _get("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id", tok,
                       raw=multi, ctype=f"multipart/related; boundary={boundary}")["id"]
            _get(f"https://www.googleapis.com/drive/v3/files/{fid}/permissions", tok,
                 raw=json.dumps({"role": "reader", "type": "anyone"}).encode(), ctype="application/json")
        ids[name] = fid
    return ids


def _read_csv(path: Path) -> list[dict]:
    if not path.exists():
        return []
    with open(path, newline="", encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def _append(path: Path, fields: list[str], rows: list[dict]) -> None:
    new = not path.exists()
    with open(path, "a", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
        if new:
            w.writeheader()
        w.writerows(rows)


def _write(path: Path, fields: list[str], rows: list[dict]) -> None:
    with open(path, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)


def write(out: Path, want_channel: str | None) -> dict:
    import urllib.error
    out.mkdir(parents=True, exist_ok=True)
    tok = _access_token()
    snap = snapshot(want_channel, tok)
    snap["runs"] = pipeline_runs()
    snap["daily"], snap["notes"] = [], []
    try:
        daily, per = analytics(tok)
        snap["daily"] = daily
        for v in snap["videos"]:
            a = per.get(v["id"], {})
            v["watch_hours"] = round(a.get("estimatedMinutesWatched", 0) / 60, 2)
            v["avg_view_s"] = a.get("averageViewDuration", "")
            v["avg_view_pct"] = round(a["averageViewPercentage"], 1) if "averageViewPercentage" in a else ""
    except urllib.error.HTTPError as exc:
        snap["notes"].append(f"analytics skipped: HTTP {exc.code} (token lacks yt-analytics.readonly?)")
    at, c = snap["at"], snap["channel"]
    _append(out / "channel_history.csv", ["at", "subscribers", "views", "videos"], [{"at": at, **c}])
    _append(out / "video_history.csv", ["at", "id", "views", "likes", "comments"],
            [{"at": at, **v} for v in snap["videos"]])
    vfields = ["id", "title", "published", "type", "duration_s", "privacy", "views", "likes", "comments",
               "watch_hours", "avg_view_s", "avg_view_pct"]
    _write(out / "videos.csv", vfields, snap["videos"])
    _write(out / "runs.csv", ["workflow", "started", "event", "status", "url"], snap["runs"])
    dfields = ["day", "views", "estimatedMinutesWatched", "averageViewDuration", "subscribersGained", "subscribersLost"]
    if snap["daily"]:
        _write(out / "daily.csv", dfields, snap["daily"])
    try:
        snap["drive"] = mirror_to_drive(tok, {
            "mw-history.json": _read_csv(out / "channel_history.csv"),
            "mw-videos.json": [{k: v.get(k, "") for k in vfields} for v in snap["videos"]],
            "mw-runs.json": snap["runs"],
            "mw-daily.json": _read_csv(out / "daily.csv"),
        })
    except urllib.error.HTTPError as exc:
        snap["notes"].append(f"drive skipped: HTTP {exc.code} (token lacks drive.file?)")
    (out / "latest.json").write_text(json.dumps(snap, indent=1, ensure_ascii=False), encoding="utf-8")
    return snap


if __name__ == "__main__":
    want = None
    try:
        from .config import settings
        want = settings()["channel"].get("youtube_channel_id")
    except Exception:  # config needs pyyaml; the channel guard is optional here
        want = os.environ.get("YT_CHANNEL_ID")
    s = write(Path(sys.argv[1] if len(sys.argv) > 1 else "stats-out"), want)
    c = s["channel"]
    print(f"{s['at']} {c['title']}: {c['subscribers']} subs, {c['views']} views, {len(s['videos'])} videos")
    print(f"analytics days: {len(s['daily'])} | drive files: {s.get('drive', {})}")
    for n in s["notes"]:
        print("NOTE:", n)
