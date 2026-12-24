"""Run the pipeline's code checks on queue/ready/*.json (no network, no LLM).

Usage: python tools/validate_queue.py            # all ready items
       python tools/validate_queue.py FILE.json  # one item
Exit code 1 if any item fails. The weekly Claude session runs this before committing.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from econpipe import checks, state  # noqa: E402
from econpipe.config import settings  # noqa: E402
from econpipe.pipeline import full_text  # noqa: E402


def validate(p: Path, cfg: dict, history: list[dict]) -> list[str]:
    item = json.loads(p.read_text(encoding="utf-8"))
    story, script = item["story"], item["script"]
    probs = []
    ok, why = checks.story_allowed(story, history, cfg["anti_repetition"])
    if not ok:
        probs.append(f"story not allowed now: {why}")
    ids = {s["id"] for s in story["scenes"]}
    got = {s.get("id") for s in script.get("scenes", [])}
    if ids - got:
        probs.append(f"missing scenes {sorted(ids - got)}")
    text = full_text(script)
    words = len(text.split())
    lo, hi = checks.word_range(cfg["video"])
    if not (lo <= words <= hi):
        probs.append(f"length {words} words, need {lo}-{hi}")
    bad = checks.numbers_check(text, story["facts"])
    if bad:
        probs.append(f"numbers not in facts: {bad[:12]}")
    ov = checks.script_overlap(text, history, cfg["anti_repetition"])
    if ov > cfg["anti_repetition"]["script_overlap_max"]:
        probs.append(f"script reuses {ov:.1%} of recent phrasing (max {cfg['anti_repetition']['script_overlap_max']:.0%})")
    pol = checks.policy_check(text + " " + script.get("title", ""))
    if pol:
        probs.append(f"policy: {pol}")
    if len(script.get("title", "")) > 70:
        probs.append("title over 70 characters")
    sim = checks.title_too_similar(script.get("title", ""), history, cfg["anti_repetition"])
    if sim:
        probs.append(f"title too similar to '{sim}'")
    if not checks.claude_review_ok(item):
        probs.append('claude_review missing: fact-check every sentence against the facts, then add '
                     '"claude_review": {"verdict": "pass", "checked_at": "<ISO time>", "sentences_checked": N, "notes": "..."}')
    meta = item.get("meta", {})
    for k in ("description", "tags", "thumbnail_text", "comment"):
        if not meta.get(k):
            probs.append(f"meta.{k} missing")
    if checks.policy_check(meta.get("description", "") + " " + meta.get("comment", "")):
        probs.append("policy hit in meta")
    for sh in item.get("shorts", []):
        if sh.get("scene_id") not in ids:
            probs.append(f"short scene_id {sh.get('scene_id')} not in story")
        t = sh.get("narration", "")
        if checks.numbers_check(t, story["facts"]) or checks.policy_check(t) or len(t.split()) > 125:
            probs.append(f"short {sh.get('scene_id')} fails checks (numbers/policy/over 125 words)")
    return probs


def main() -> int:
    cfg = settings()
    cfg["anti_repetition"] = {**cfg["anti_repetition"], "max_long_videos_per_week": 99}  # runs spread over the week
    history = state.load()["history"]
    files = [Path(a) for a in sys.argv[1:]] or sorted(Path("queue/ready").glob("*.json"))
    failed = 0
    for p in files:
        probs = validate(p, cfg, history)
        # later items are checked as if the earlier ones were already published (cooldowns, format alternation)
        st = json.loads(p.read_text(encoding="utf-8"))["story"]
        history = history + [{"created_at": checks.utcnow().isoformat(), "title": json.loads(p.read_text())["script"].get("title", ""),
                              "format": st["format"], "indicators": st["indicators"], "countries": st["countries"]}]
        print(f"{'OK  ' if not probs else 'FAIL'} {p}")
        for x in probs:
            print("     -", x)
        failed += bool(probs)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
