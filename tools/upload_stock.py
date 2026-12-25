"""Upload finished stock videos (stock/upload/<YYYY-MM-DD>-<slug>/) as private + publishAt.

Each folder holds long.mp4, long.en.srt, thumb.png and meta.json
({title, description, tags, publish_at, comment?, format?, countries?, indicators?,
shorts?: [{file, title, description, tags, publish_at}]}). Each Short's description gets a link to the long video.
After an upload the folder gets uploaded.json, and queue/scheduled/<date>.json is written so the
daily pipeline makes nothing that day (see run()). Folders that already have uploaded.json are skipped,
except that extras listed in its "pending" (captions/thumbnail that failed, e.g. on a quota error) are retried.
"""
import json
import sys
from pathlib import Path

from econpipe.config import settings
from econpipe.youtube import add_captions, client, set_thumbnail, upload


def extras(yt, vid: str, d: Path, steps: list) -> list:
    """Add captions/thumbnail; returns the steps that failed so a later run can retry them."""
    fns = {"captions": lambda: add_captions(yt, vid, d / "long.en.srt"),
           "thumbnail": lambda: set_thumbnail(yt, vid, d / "thumb.png")}
    left = []
    for step in steps:
        try:
            fns[step](); print(f"  {d.name} {step} ok")
        except Exception as exc:  # keep the upload even if an extra fails
            print(f"  {d.name} {step} failed:", exc); left.append(step)
    return left


def main(root: str = "stock/upload") -> int:
    cfg = settings(); yt = None; done = []
    for d in sorted(Path(root).glob("*/")):
        if (d / "uploaded.json").exists():
            rec = json.loads((d / "uploaded.json").read_text())
            if rec.get("pending"):
                yt = yt or client()
                rec["pending"] = extras(yt, rec["video_id"], d, rec["pending"])
                (d / "uploaded.json").write_text(json.dumps(rec, indent=1))
            continue
        if not (d / "meta.json").exists() or not (d / "long.mp4").exists():
            continue
        meta = json.loads((d / "meta.json").read_text())
        yt = yt or client()
        vid = upload(yt, d / "long.mp4", meta["title"], meta["description"], meta["tags"], meta["publish_at"],
                     cfg["upload"], cfg["channel"]["default_category_id"], privacy="private")
        print(f"{d.name}: uploaded https://youtu.be/{vid} scheduled {meta['publish_at']}")
        rec = {"video_id": vid, "title": meta["title"], "publish_at": meta["publish_at"],
               "format": meta.get("format", "motion"), "countries": meta.get("countries", []),
               "indicators": meta.get("indicators", []), "comment": meta.get("comment", "")}
        (d / "uploaded.json").write_text(json.dumps(rec, indent=1))
        sched = Path("queue/scheduled") / f"{meta['publish_at'][:10]}.json"
        sched.parent.mkdir(parents=True, exist_ok=True)
        sched.write_text(json.dumps(rec, indent=1))
        rec["pending"] = extras(yt, vid, d, ["captions", "thumbnail"])
        rec["shorts"] = []
        for shm in meta.get("shorts", []):
            try:
                desc = shm["description"] + f"\n\nFull video: https://youtu.be/{vid}"
                sid = upload(yt, d / shm["file"], shm["title"], desc, shm.get("tags", meta["tags"]), shm["publish_at"],
                             cfg["upload"], cfg["channel"]["default_category_id"], privacy="private")
                rec["shorts"].append({"video_id": sid, "title": shm["title"], "publish_at": shm["publish_at"]})
                print(f"  short {shm['file']}: https://youtu.be/{sid} scheduled {shm['publish_at']}")
            except Exception as exc:
                print(f"  short {shm.get('file')} failed:", exc)
        (d / "uploaded.json").write_text(json.dumps(rec, indent=1))
        done.append(sched.name)
    print("scheduled:", done)
    return 0


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:]))
