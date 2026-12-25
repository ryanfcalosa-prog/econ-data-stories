"""Upload one hand-made video from extra/<dir>/ as private + publishAt (scheduled), with captions and thumbnail.

Used for extras outside the daily pipeline (first: the 27 Dec 2026 motion-style trial). Writes
extra/<dir>/uploaded.json so a second run refuses to upload again.
"""
import json
import sys
from pathlib import Path

from econpipe.config import settings
from econpipe.youtube import add_captions, client, set_thumbnail, upload


def main(folder: str) -> int:
    d = Path(folder)
    if (d / "uploaded.json").exists():
        print("already uploaded:", (d / "uploaded.json").read_text()); return 0
    meta = json.loads((d / "meta.json").read_text())
    cfg = settings()
    yt = client()
    vid = upload(yt, d / "long.mp4", meta["title"], meta["description"], meta["tags"], meta["publish_at"],
                 cfg["upload"], cfg["channel"]["default_category_id"], privacy="private")
    print(f"uploaded https://youtu.be/{vid} scheduled {meta['publish_at']}")
    (d / "uploaded.json").write_text(json.dumps({"video_id": vid, "publish_at": meta["publish_at"]}))
    for step, fn in (("captions", lambda: add_captions(yt, vid, d / "long.en.srt")),
                     ("thumbnail", lambda: set_thumbnail(yt, vid, d / "thumb.png"))):
        try:
            fn(); print(step, "ok")
        except Exception as exc:  # keep the upload even if an extra fails
            print(step, "failed:", exc)
    st = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]
    print("status:", json.dumps(st))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
