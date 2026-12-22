"""Check that every source URL / DOI in a spec actually exists (run on a machine with internet).

usage: python tools/check_sources.py SPEC.json
exit code 1 when any source is dead or made up; results in SPEC.sources.json.
This only proves the source exists, not that it supports the claim.
"""
import json
import re
import sys
import urllib.error
import urllib.request

UA = {"User-Agent": "shorts-lab-source-check/1.0"}


def status(url):
    req = urllib.request.Request(url, headers=UA, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception:  # noqa: BLE001
        return 0


def check(claim):
    url = (claim.get("url") or "").strip()
    m = re.search(r"10\.\d{4,9}/\S+", url)
    if m:
        doi = m.group(0).rstrip(".)")
        code = status("https://api.crossref.org/works/" + doi)
        return {"doi": doi, "ok": code == 200, "http": code}
    if url.startswith("http"):
        code = status(url)
        # 403 often means a bot wall on a real page: flag for a human, not as fake
        return {"url": url, "ok": 200 <= code < 400, "http": code, "review": code == 403}
    return {"ok": False, "http": None, "note": "no url given"}


def main():
    path = sys.argv[1]
    spec = json.load(open(path))
    out, bad = [], 0
    for c in spec.get("claims", []):
        r = {"scene": c.get("scene"), "source": c.get("source"), **check(c)}
        bad += not r["ok"] and not r.get("review")
        out.append(r)
        print(("OK  " if r["ok"] else "BAD ") + json.dumps(r))
    json.dump(out, open(path.replace(".json", ".sources.json"), "w"), indent=1)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
