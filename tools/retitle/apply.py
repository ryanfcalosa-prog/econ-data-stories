"""Apply new titles (+ localized titles) and thumbnails to live videos, keeping a backup of the old ones.

    python tools/retitle/apply.py tools/retitle/20261225.json
Backup: tools/retitle/backup/<id>.json (snippet + localizations as they were). Marker: <spec>.done
Restore: python tools/retitle/apply.py --restore <id>
Quota: about 101 units per video (list 1, update 50, thumbnail 50).
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from econpipe import youtube  # noqa: E402

BACKUP = ROOT / "tools/retitle/backup"


def update(yt, vid, snippet, locs):
    body = {"id": vid, "snippet": {k: snippet[k] for k in ("title", "description", "tags", "categoryId",
                                                          "defaultLanguage", "defaultAudioLanguage") if k in snippet}}
    parts = "snippet"
    if locs:
        body["localizations"] = locs
        parts = "snippet,localizations"
    yt.videos().update(part=parts, body=body).execute()


def main(spec_path):
    spec = Path(spec_path)
    done = spec.with_suffix(".done")
    if done.exists():
        print("already applied:", done); return
    yt = youtube.client()
    BACKUP.mkdir(parents=True, exist_ok=True)
    thumbs = spec.parent / "thumbs"
    ok = []
    for it in json.loads(spec.read_text())["videos"]:
        vid = it["id"]
        cur = youtube.get_snippet(yt, vid)
        if not cur:
            print("not found", vid); continue
        bk = BACKUP / f"{vid}.json"
        if not bk.exists():
            bk.write_text(json.dumps(cur, ensure_ascii=False, indent=1))
        sn = dict(cur["snippet"])
        sn["title"] = it["title"]
        locs = cur.get("localizations") or {}
        dl = sn.get("defaultLanguage", "en")
        if dl in locs:  # the default-language localization must carry the new title too
            locs[dl] = {**locs[dl], "title": it["title"]}
        for lang, t in (it.get("loc_titles") or {}).items():
            if lang in locs:
                locs[lang] = {**locs[lang], "title": t}
        update(yt, vid, sn, locs)
        print("title", vid, "->", it["title"], f"({len(locs)} localized)")
        jpg = thumbs / f"{vid}.jpg"
        if it.get("thumb") and jpg.exists():
            from googleapiclient.http import MediaFileUpload
            yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(str(jpg), mimetype="image/jpeg")).execute()
            print("thumb", vid)
        ok.append(vid)
    done.write_text("\n".join(ok) + "\n")


def restore(vid):
    yt = youtube.client()
    cur = json.loads((BACKUP / f"{vid}.json").read_text())
    update(yt, vid, cur["snippet"], cur.get("localizations") or {})
    print("restored title", vid, "(old thumbnail: re-upload from the backup thumbnails url if needed)")


if __name__ == "__main__":
    if sys.argv[1] == "--restore":
        restore(sys.argv[2])
    else:
        main(sys.argv[1])
