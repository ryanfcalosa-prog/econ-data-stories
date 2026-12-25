"""Script queue written by the weekly Claude session, and records of published videos.

queue/candidates/latest.json  stories with code-computed facts (made by `econpipe candidates` on Actions)
queue/ready/*.json            {"story", "script", "meta", "shorts"[, "motion"]} written by Claude; used oldest first
queue/reserve/*.json          older scripts kept as fallback; used only when ready/ has nothing usable
queue/used/, queue/failed/    where ready items go after a run
published/<video_id>/         title, description, tags and English subtitles of each upload, so Claude can
                              translate them; loc/<lang>.srt + loc/<lang>.json are uploaded by `econpipe localize`
"""
from __future__ import annotations

import json
import shutil
from datetime import datetime, timezone
from pathlib import Path

from . import checks
from .config import ROOT

QUEUE = ROOT / "queue"
PUBLISHED = ROOT / "published"


def next_ready(history: list[dict], cfg: dict) -> dict | None:
    """First usable item: queue/ready/ in file order, then queue/reserve/ only if nothing in ready fits.

    Items with a "motion" key (new style, hand-picked and Claude-reviewed, order checked by
    tools/validate_queue.py) skip the cooldown/format rules; the weekly cap is checked in run().
    queue/reserve/ holds the older 27 Dec 2026-7 Jan 2027 scripts, set aside by Ryan on 25 Dec 2026
    for new topics; they only fill a day when no new item is ready.
    """
    for folder in ("ready", "reserve"):
        for p in sorted((QUEUE / folder).glob("*.json")):
            try:
                item = json.loads(p.read_text(encoding="utf-8"))
                if item.get("motion"):
                    ok, why = True, "motion item"
                else:
                    ok, why = checks.story_allowed(item["story"], history, cfg["anti_repetition"])
            except Exception as exc:
                print(f"[queue] {p.name} unreadable: {exc}")
                continue
            if ok:
                item["_path"], item["_folder"] = p, folder
                if folder == "reserve":
                    print(f"[queue] nothing new in ready/; using reserve item {p.name}")
                return item
            print(f"[queue] {folder}/{p.name} skipped for now: {why}")
    return None


def mark_used(item: dict, failed: bool = False) -> None:
    p: Path = item["_path"]
    dest = QUEUE / ("failed" if failed else "used")
    dest.mkdir(parents=True, exist_ok=True)
    shutil.move(str(p), dest / p.name)


def record_published(video_id: str, title: str, description: str, tags: list[str], srt: Path) -> None:
    d = PUBLISHED / video_id
    (d / "loc").mkdir(parents=True, exist_ok=True)
    (d / "meta.json").write_text(json.dumps({"title": title, "description": description, "tags": tags,
                                             "published_at": datetime.now(timezone.utc).isoformat()},
                                            indent=1, ensure_ascii=False), encoding="utf-8")
    if srt.exists():
        shutil.copy(srt, d / "long.en.srt")


def write_candidates(stories, path: Path | None = None) -> Path:
    path = path or QUEUE / "candidates" / "latest.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps([s.to_dict() for s in stories], indent=1, default=str), encoding="utf-8")
    return path
