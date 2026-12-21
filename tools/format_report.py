"""Compare story formats on real YouTube numbers (no network, no API quota).

Joins the `stats-data` branch (videos.csv, video_history.csv: written by the stats workflow)
with state/state.json history (video_id -> story format). Shorts are matched to the long
video uploaded closest in time to them (the pipeline uploads a long video and its Shorts together).

Usage: git fetch origin stats-data && python tools/format_report.py [--since 2026-12-20]
Prints a Markdown table per format: videos, median views after 48 hours, median views per day,
average share of each long video watched, and the same for their Shorts.
Used by the weekly Claude session for the ranking-format trial (started 20 Dec 2026).
"""
from __future__ import annotations

import argparse
import csv
import io
import json
import statistics
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def _ts(s: str) -> datetime:
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def _csv(name: str, ref: str) -> list[dict]:
    try:
        txt = subprocess.run(["git", "show", f"{ref}:{name}"], cwd=ROOT, capture_output=True, text=True,
                             check=True).stdout
    except subprocess.CalledProcessError:
        sys.exit(f"cannot read {ref}:{name} (run: git fetch origin stats-data)")
    return list(csv.DictReader(io.StringIO(txt)))


def views_at(history: list[dict], vid: str, when: datetime) -> int | None:
    """Views in the last snapshot taken at or before `when` (None if no snapshot yet)."""
    best = None
    for row in history:
        if row["id"] == vid and _ts(row["at"]) <= when:
            best = int(row["views"] or 0)
    return best


def med(xs: list[float]) -> str:
    xs = [x for x in xs if x is not None]
    return f"{statistics.median(xs):,.0f}" if xs else "-"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--ref", default="origin/stats-data")
    ap.add_argument("--since", default="", help="only videos published on/after this date (YYYY-MM-DD)")
    a = ap.parse_args()
    videos = _csv("videos.csv", a.ref)
    history = _csv("video_history.csv", a.ref)
    state = json.loads((ROOT / "state" / "state.json").read_text())
    fmt_of = {h["video_id"]: h["format"] for h in state["history"] if h.get("video_id")}
    now = max((_ts(r["at"]) for r in history), default=datetime.now(timezone.utc))
    since = _ts(a.since + "T00:00:00Z") if a.since else None

    longs = sorted([v for v in videos if v["type"] == "long" and v["id"] in fmt_of], key=lambda v: v["published"])
    rows: dict[str, dict] = {}
    for v in videos:
        pub = _ts(v["published"])
        if since and pub < since:
            continue
        if v["type"] == "long":
            fmt = fmt_of.get(v["id"])
        else:  # a Short belongs to the long video uploaded closest to it (same run, within 30 minutes)
            near = sorted(longs, key=lambda lv: abs((pub - _ts(lv["published"])).total_seconds()))
            ok = near and abs((pub - _ts(near[0]["published"])).total_seconds()) <= 1800
            fmt = fmt_of.get(near[0]["id"]) if ok else None
        if not fmt:
            continue
        r = rows.setdefault(fmt, {"long": [], "short": []})
        age_days = max((now - pub).total_seconds() / 86400, 0.1)
        v48 = views_at(history, v["id"], pub + timedelta(hours=48)) if age_days >= 2 else None
        pct = float(v["avg_view_pct"]) if v.get("avg_view_pct") else None
        r[v["type"]].append({"v48": v48, "per_day": int(v["views"] or 0) / age_days, "pct": pct})

    print(f"Format comparison (stats snapshot {now:%Y-%m-%d %H:%M} UTC{', since ' + a.since if a.since else ''})\n")
    print("| Format | Long videos | Median views 48h | Median views/day | Avg % watched | Shorts | Median Short views 48h |")
    print("| --- | --- | --- | --- | --- | --- | --- |")
    for fmt, r in sorted(rows.items()):
        pcts = [x["pct"] for x in r["long"] if x["pct"] is not None]
        print(f"| {fmt} | {len(r['long'])} | {med([x['v48'] for x in r['long']])} | "
              f"{med([x['per_day'] for x in r['long']])} | {f'{sum(pcts) / len(pcts):.0f}%' if pcts else '-'} | "
              f"{len(r['short'])} | {med([x['v48'] for x in r['short']])} |")
    print("\n'-' = no video old enough yet (48h) or no analytics scope for % watched.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
