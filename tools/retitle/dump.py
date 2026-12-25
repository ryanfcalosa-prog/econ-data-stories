"""Dump snippets (title, description) of the listed video ids to tools/retitle/dump.json (read only, 1 unit/50 ids)."""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from econpipe import youtube  # noqa: E402
ids = Path(ROOT / "tools/retitle/dump.req").read_text().split()
yt = youtube.client()
out = {}
for i in range(0, len(ids), 50):
    for it in yt.videos().list(part="snippet,status,localizations", id=",".join(ids[i:i + 50])).execute().get("items", []):
        out[it["id"]] = {"title": it["snippet"]["title"], "description": it["snippet"]["description"],
                         "privacy": it["status"]["privacyStatus"], "publishAt": it["status"].get("publishAt"),
                         "loc": sorted((it.get("localizations") or {}).keys())}
(ROOT / "tools/retitle/dump.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(len(out), "dumped")
