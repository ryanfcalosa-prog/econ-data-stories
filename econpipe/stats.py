"""Channel growth snapshot for the dashboard (read-only, stdlib only, ~3 API units per run).

Writes into an output folder (the `stats-data` branch in Actions):
  channel_history.csv  one row per run: subscribers, views, videos
  videos.csv           latest numbers for every upload (overwritten each run)
  video_history.csv    one row per video per run (for per-video growth curves)
  runs.csv             last 30 pipeline workflow runs (produce/candidates/localize)
  latest.json          everything above for the newest run, in one file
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


def _get(url: str, token: str | None = None, data: dict | None = None) -> dict:
    body = urllib.parse.urlencode(data).encode() if data else None
    req = urllib.request.Request(url, data=body)
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.load(resp)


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


def snapshot(want_channel: str | None) -> dict:
    tok = _access_token()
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
    out.mkdir(parents=True, exist_ok=True)
    snap = snapshot(want_channel)
    snap["runs"] = pipeline_runs()
    at, c = snap["at"], snap["channel"]
    _append(out / "channel_history.csv", ["at", "subscribers", "views", "videos"], [{"at": at, **c}])
    _append(out / "video_history.csv", ["at", "id", "views", "likes", "comments"],
            [{"at": at, **v} for v in snap["videos"]])
    _write(out / "videos.csv", ["id", "title", "published", "type", "duration_s", "privacy", "views", "likes", "comments"],
           snap["videos"])
    _write(out / "runs.csv", ["workflow", "started", "event", "status", "url"], snap["runs"])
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
