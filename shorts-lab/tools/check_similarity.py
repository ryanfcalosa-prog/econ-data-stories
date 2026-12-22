"""Reject a script that is too close to an earlier Molipedia video (YouTube's "mass-produced /
repetitive content" rule: templates are fine only when every video is really different).

usage: python tools/check_similarity.py SPEC.json [--history DIR ...]
Compares against every *.json spec in episodes/published/ and build/history/ (default) on:
  - topic: same hero object or a very similar title
  - storyline: the sequence of scene templates (order matters)
  - look: the sequence of backgrounds
  - words: shared 3-word phrases in the narration
"""
import argparse
import difflib
import glob
import json
import os
import re
import sys

LAB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_DIRS = [os.path.join(LAB, "episodes", "published"), os.path.join(LAB, "build", "history")]
MAX_TEMPLATE_SEQ = 0.80   # difflib ratio of template sequences
MAX_BG_SEQ = 0.85
MAX_PHRASES = 0.12        # Jaccard of narration 3-grams
MAX_TITLE = 0.75


def tri(text):
    w = re.findall(r"[a-z']+", text.lower())
    return {" ".join(w[i:i + 3]) for i in range(len(w) - 2)}


def hero(spec):
    s = spec.get("scenes") or [{}]
    return s[0].get("hero")


def compare(a, b):
    ta = [s.get("template") for s in a.get("scenes", [])]
    tb = [s.get("template") for s in b.get("scenes", [])]
    ba = [s.get("bg") or "" for s in a.get("scenes", [])]
    bb = [s.get("bg") or "" for s in b.get("scenes", [])]
    na = tri(" ".join(s.get("narration", "") for s in a.get("scenes", [])))
    nb = tri(" ".join(s.get("narration", "") for s in b.get("scenes", [])))
    return {
        "templates": difflib.SequenceMatcher(None, ta, tb).ratio(),
        "backgrounds": difflib.SequenceMatcher(None, ba, bb).ratio(),
        "phrases": len(na & nb) / max(1, len(na | nb)),
        "title": difflib.SequenceMatcher(None, (a.get("title") or "").lower(), (b.get("title") or "").lower()).ratio(),
        "same_hero": bool(hero(a)) and hero(a) == hero(b),
        "main_source": main_source(a, b),
    }


def _url(c):
    u = (c.get("url") or "").lower().split("#")[0].rstrip("/")
    return u.replace("http://", "https://").replace("en.m.wikipedia", "en.wikipedia")


def main_source(a, b):
    """The page most of A's claims rely on, if B relied on it too: same topic told again in other words
    (both browning videos built on 'Enzymatic browning', both thunder videos on 'Thunder')."""
    ua = [_url(c) for c in a.get("claims", []) if _url(c)]
    ub = {_url(c) for c in b.get("claims", []) if _url(c)}
    if not ua or not ub:
        return ""
    top = max(set(ua), key=ua.count)
    return top if ua.count(top) >= max(2, len(ua) / 2) and top in ub else ""


def check(spec, dirs=None):
    probs = []
    for d in dirs or DEFAULT_DIRS:
        for f in sorted(glob.glob(os.path.join(d, "*.json"))):
            try:
                old = json.load(open(f))
            except Exception:  # noqa: BLE001
                continue
            if not old.get("scenes"):
                continue
            name = old.get("title") or os.path.basename(f)
            c = compare(spec, old)
            if c["same_hero"]:
                probs.append(f"the hero '{hero(spec)}' was already the hero of '{name}'; use a different hero object (a cause, tool or place from this topic), keep the topic")
            if c["main_source"]:
                probs.append(f"this is the same topic as '{name}' (both rest on {c['main_source']}); choose a different question")
            if c["title"] > MAX_TITLE:
                probs.append(f"the title is too close to '{name}'")
            if c["templates"] > MAX_TEMPLATE_SEQ:
                seq = " > ".join(s.get("template") for s in old["scenes"])
                probs.append(f"the scene order is {100 * c['templates']:.0f}% the same as '{name}' ({seq}); "
                             "build a different storyline: change the order, use other templates, drop or add steps")
            if c["backgrounds"] > MAX_BG_SEQ and len(spec.get("scenes", [])) > 3:
                probs.append(f"the backgrounds repeat '{name}'; use other sets that fit this topic")
            if c["phrases"] > MAX_PHRASES:
                probs.append(f"the narration reuses many phrases from '{name}'; write it fresh")
    return probs


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("--history", nargs="*")
    a = ap.parse_args()
    p = check(json.load(open(a.spec)), a.history)
    for x in p:
        print("PROBLEM", x)
    print(f"{len(p)} similarity problem(s)")
    sys.exit(1 if p else 0)
