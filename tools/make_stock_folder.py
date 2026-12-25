"""Build stock/upload/<date>-<slug>/ from a rendered motion story.

python tools/make_stock_folder.py STORY.json RENDER.mp4 THUMB.png WORKDIR YYYY-MM-DD slug ISO3[,ISO3...] [HH:MM UTC] [SHORTS_DIR]
Shorts (short_1.mp4, short_2.mp4 from econpipe.motion_short) are scheduled 12 h and 30 h after the long video
(so a day never has two Shorts at the same time); SHORT_HOURS=6,30 overrides.
Copies the mp4, its .en.srt and the thumbnail, and writes meta.json with the description
(story text + chapters + sources + channel disclaimer) and publish_at.
"""
import json
import os
from datetime import datetime, timedelta
import shutil
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from econpipe import motion  # noqa: E402


def chapters(story: dict, work: Path, voice: dict) -> list[str]:
    """Rebuild the scene timing from the cached narration (no new TTS) and list chapters."""
    speech = motion.narrate(story, work, voice)
    return motion.chapter_lines(motion.build(story, [s for _, s in speech])).splitlines()


def main():
    story_p, mp4, thumb, work, date, slug, isos = sys.argv[1:8]
    hhmm = sys.argv[8] if len(sys.argv) > 8 else "01:30"
    story = json.loads(Path(story_p).read_text()); story = story.get("motion", story)
    cfg = yaml.safe_load(Path("config/channel.yaml").read_text())
    disclaimer = " ".join(str(cfg["channel"]["disclaimer"]).split())
    mp4 = Path(mp4); out = Path("stock/upload") / f"{date}-{slug}"; out.mkdir(parents=True, exist_ok=True)
    shutil.copy(mp4, out / "long.mp4"); shutil.copy(mp4.with_suffix(".en.srt"), out / "long.en.srt")
    shutil.copy(thumb, out / "thumb.png")
    m = story["meta"]
    from econpipe.config import settings
    chap = chapters(story, Path(work), settings()["voice"])
    desc = m["description"].strip()
    if chap: desc += "\n\nChapters\n" + "\n".join(chap)
    desc += "\n\n" + disclaimer
    desc += "\n\nSources\n" + "\n".join("• " + s for s in story.get("sources", []))
    meta = {"title": m["title"], "description": desc[:4900], "tags": m.get("tags", []),
            "publish_at": f"{date}T{hhmm}:00Z", "comment": m.get("comment", ""), "format": "motion",
            "countries": isos.split(","), "indicators": []}
    sdir = Path(sys.argv[9]) if len(sys.argv) > 9 else None
    if sdir:
        t0 = datetime.fromisoformat(f"{date}T{hhmm}:00")
        meta["shorts"] = []
        offs = [int(x) for x in os.environ.get("SHORT_HOURS", "12,30").split(",")]
        for k, sh in enumerate(story.get("shorts", [])):
            f = sdir / f"short_{k + 1}.mp4"
            if not f.exists(): continue
            shutil.copy(f, out / f.name)
            when = (t0 + timedelta(hours=offs[k])).strftime("%Y-%m-%dT%H:%M:00Z")
            meta["shorts"].append({"file": f.name, "title": sh["title"], "description": sh.get("description", ""),
                                   "tags": m.get("tags", [])[:8] + ["shorts"], "publish_at": when})
    (out / "meta.json").write_text(json.dumps(meta, indent=1, ensure_ascii=False))
    print(out, len(desc), "chars", len(chap), "chapters")


if __name__ == "__main__":
    main()
