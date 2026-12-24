import argparse
import json
import sys

from .pipeline import Abort, run, veto_poll
from . import telegram


def main() -> int:
    ap = argparse.ArgumentParser(prog="econpipe")
    sub = ap.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("run", help="produce (and schedule) one long video + Shorts")
    r.add_argument("--offline", action="store_true", help="synthetic data + mock LLM; never uploads")
    r.add_argument("--dry-run", action="store_true", help="real data and Gemini, render only, no upload")
    r.add_argument("--seed", type=int)
    sub.add_parser("veto-poll", help="read Telegram commands (/veto, /pause, /resume, /status)")
    p = sub.add_parser("probe", help="check every catalog indicator still returns data")
    p.add_argument("--source")
    sub.add_parser("yt-check", help="verify YouTube credentials (read-only)")
    c = sub.add_parser("candidates", help="real data -> stories with facts in queue/candidates (for Claude)")
    c.add_argument("--n", type=int, default=24)
    c.add_argument("--scale", type=int, default=3, help="per-format quota multiplier")
    sub.add_parser("localize", help="upload translations found in published/<id>/loc/")
    t = sub.add_parser("yt-test-upload", help="upload one file as Public to test API visibility")
    t.add_argument("file")
    t.add_argument("--title", required=True)
    t.add_argument("--description", default="")
    t.add_argument("--tags", default="")
    a = ap.parse_args()

    if a.cmd == "run":
        try:
            print(json.dumps(run(offline=a.offline, dry_run=a.dry_run, seed=a.seed), indent=1))
        except Abort as exc:
            print(f"ABORT: {exc}")
            telegram.send(f"Pipeline stopped safely: {exc}")
            return 2
    elif a.cmd == "veto-poll":
        print(json.dumps(veto_poll()))
    elif a.cmd == "probe":
        from .sources import probe
        print("\n".join(probe(a.source)))
    elif a.cmd == "yt-check":
        import os
        cid, sec, tok = (os.environ.get(k, "") for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"))
        print("shape check (no secrets shown):")
        print(" client_id ends .apps.googleusercontent.com:", cid.strip().endswith(".apps.googleusercontent.com"),
              "| prefix is digits:", cid.strip()[:6].isdigit(), "| has whitespace:", cid != cid.strip() or " " in cid)
        print(" client_secret starts GOCSPX-:", sec.strip().startswith("GOCSPX-"), "| len", len(sec), "| whitespace:", sec != sec.strip() or " " in sec)
        print(" refresh_token starts 1//:", tok.strip().startswith("1//"), "| len", len(tok), "| whitespace:", tok != tok.strip() or " " in tok or "\n" in tok)
        from .youtube import client
        r = client().channels().list(part="snippet,status", mine=True).execute()
        for it in r.get("items", []):
            print(f"OK channel: {it['snippet']['title']} ({it['id']})")
        if not r.get("items"):
            print("No channel found for these credentials")
            return 1
    elif a.cmd == "candidates":
        from .pipeline import make_candidates
        print(make_candidates(a.n, a.scale))
    elif a.cmd == "localize":
        from .pipeline import localize
        print("\n".join(localize()))
    elif a.cmd == "yt-test-upload":
        import time
        from pathlib import Path
        from .config import settings
        from .youtube import client, upload
        cfg = settings()
        yt = client()
        vid = upload(yt, Path(a.file), a.title, a.description, [x.strip() for x in a.tags.split(",") if x.strip()],
                     "", cfg["upload"], cfg["channel"]["default_category_id"], privacy="public")
        print(f"uploaded https://youtu.be/{vid}")
        for _ in range(6):
            time.sleep(20)
            st = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]
            print("status:", json.dumps(st))
        return 0 if st.get("privacyStatus") == "public" else 3
    return 0


if __name__ == "__main__":
    sys.exit(main())
