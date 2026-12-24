"""Gatekeepers that run before anything is rendered or uploaded.
1. numbers_check: every number spoken must exist in the computed facts.
2. policy_check: regex screen for advice / politics / clickbait (a cheap first line before the LLM review).
3. repetition checks against history."""
from __future__ import annotations

import difflib
import hashlib
import re
from datetime import datetime, timedelta, timezone

NUM_RE = re.compile(r"(?<![\w.])[-+−]?\$?\d[\d,]*(?:\.\d+)?")

ADVICE = [r"\b(you|viewers?) should (buy|sell|invest|consider investing|put your money)",
          r"\b(buy|sell|short|long) (the |this )?(stock|stocks|currency|bonds?|etf|crypto|gold)\b",
          r"\binvest(ing|ment)? opportunit", r"\bprice target\b", r"\bportfolio\b", r"\bnot too late to\b",
          r"\bfinancial advice\b(?! is not)", r"\bguaranteed returns?\b", r"\bwill (crash|skyrocket|moon)\b"]
POLITICS = [r"\b(democrats?|republicans?|labou?r party|tory|tories|conservative party|liberal party|communist party)\b",
            r"\b(left|right)-wing\b", r"\bregime\b", r"\bdictator", r"\b(corrupt|incompetent) (government|leaders?)\b",
            r"\bthanks to (the )?(government|president|prime minister)\b", r"\b(president|prime minister) [A-Z][a-z]+",
            r"\b(failed|disastrous|brilliant) polic(y|ies)\b", r"\bpropaganda\b"]
CLICKBAIT = [r"smash (that|the) like", r"you won'?t believe", r"\bshocking\b", r"\bin today'?s video\b",
             r"let'?s dive in", r"buckle up"]


def _to_float(tok: str) -> float:
    return float(tok.replace("$", "").replace(",", "").replace("−", "-").replace("+", ""))


def extract_numbers(text: str) -> list[tuple[str, float]]:
    out = []
    for m in NUM_RE.finditer(text):
        tok = m.group(0).rstrip(",")
        try:
            out.append((tok, _to_float(tok)))
        except ValueError:
            continue
    return out


def allowed_numbers(facts: list[dict]) -> tuple[set[float], set[int]]:
    nums: set[float] = set()
    years: set[int] = set()
    for f in facts:
        nums.update(f.get("numbers", []))
        years.update(f.get("years", []))
        for _, v in extract_numbers(f["text"]):
            nums.add(v)
            if float(v).is_integer() and 1900 <= v <= 2035:
                years.add(int(v))
    return nums, years


def _matches(v: float, allowed: set[float]) -> bool:
    for a in allowed:
        if abs(v - a) <= max(0.015 * abs(a), 0.051):
            return True
        if float(v).is_integer() and round(a) == v:  # "about 72" for 72.4
            return True
        if abs(a) >= 1000 and abs(v - a) <= 0.03 * abs(a) and v % 100 == 0:  # "about $4,600" for 4,567
            return True
    return False


def numbers_check(text: str, facts: list[dict]) -> list[str]:
    nums, years = allowed_numbers(facts)
    bad = []
    for tok, v in extract_numbers(text):
        if float(v).is_integer() and 1900 <= v <= 2035:
            if int(v) not in years and v not in nums:  # years must match exactly
                bad.append(f"year {tok}")
            continue
        if float(v).is_integer() and 0 <= v <= 10:
            continue  # small counts ("two countries", "3 regions")
        if not _matches(abs(v), {abs(a) for a in nums}):
            bad.append(tok)
    return bad


def policy_check(text: str) -> list[str]:
    hits = []
    for label, pats in (("advice", ADVICE), ("politics", POLITICS), ("clickbait", CLICKBAIT)):
        for p in pats:
            m = re.search(p, text, flags=re.I if label != "politics" or "[A-Z]" not in p else 0)
            if m:
                hits.append(f"{label}: '{m.group(0)}'")
    return hits


# ------------------------------------------------------------------ repetition
def _days_ago(iso_ts: str) -> float:
    ts = datetime.fromisoformat(iso_ts)
    if ts.tzinfo is None:
        ts = ts.replace(tzinfo=timezone.utc)
    return (datetime.now(timezone.utc) - ts).total_seconds() / 86400


def story_allowed(story: dict, history: list[dict], cfg: dict, now: datetime | None = None) -> tuple[bool, str]:
    """now: check as of a future publish time (tools/validate_queue.py plans one queue item per day)."""
    shift = ((now - datetime.now(timezone.utc)).total_seconds() / 86400) if now else 0.0
    for h in history:
        age = _days_ago(h["created_at"]) + shift
        # Compare main topics only: a country profile lists 8 indicators, and blocking all of them for
        # weeks starved the daily candidate pool (24 Dec 2026).
        if age < cfg["indicator_cooldown_days"] and set(h.get("indicators", [])[:1]) & set(story["indicators"][:1]):
            return False, f"indicator used {age:.0f}d ago"
        # A ranking is about the whole table; its two named countries are incidental, so rankings
        # neither block nor get blocked by country cooldowns (24 Dec 2026).
        ranking = "ranking" in (story.get("format"), h.get("format"))
        if not ranking and age < cfg["country_cooldown_days"] and set(h.get("countries", [])) & set(story["countries"]):
            return False, f"country used {age:.0f}d ago"
    last = [h["format"] for h in history[-cfg["format_no_repeat_last"]:]] if cfg["format_no_repeat_last"] else []
    if story["format"] in last:
        return False, "same format as last video"
    week = [h for h in history if 0 <= _days_ago(h["created_at"]) + shift < 7]
    if len(week) >= cfg["max_long_videos_per_week"]:
        return False, "weekly cap reached"
    return True, "ok"


def claude_review_ok(item: dict) -> bool:
    """A queued item carries the weekly Claude session's fact check (see docs/WEEKLY_CLAUDE.md)."""
    r = item.get("claude_review") or {}
    return r.get("verdict") == "pass" and bool(r.get("checked_at")) and int(r.get("sentences_checked", 0)) > 0


def word_range(cfg_video: dict) -> tuple[int, int]:
    """Accepted script length in words (queued and Gemini scripts alike)."""
    t = cfg_video["target_words"]
    return int(cfg_video.get("min_words", 0.85 * t)), int(cfg_video.get("max_words", 1.12 * t))


def title_too_similar(title: str, history: list[dict], cfg: dict) -> str | None:
    t = title.lower()
    for h in history[-80:]:
        r = difflib.SequenceMatcher(None, t, h["title"].lower()).ratio()
        if r > cfg["title_similarity_max"]:
            return h["title"]
    return None


def gram_hashes(text: str, n: int) -> set[str]:
    """Hashed word n-grams: compact enough to keep in git for the last scripts."""
    words = re.findall(r"[a-z']+", text.lower())
    return {hashlib.md5(" ".join(words[i:i + n]).encode()).hexdigest()[:10] for i in range(len(words) - n + 1)}


def script_overlap(text: str, history: list[dict], cfg: dict) -> float:
    mine = gram_hashes(text, cfg["script_ngram"])
    if not mine:
        return 0.0
    seen: set = set()
    for h in history[-12:]:
        seen |= set(h.get("ngram_hashes", []))
    return len(mine & seen) / len(mine)


def too_many_weekly(history: list[dict], cfg: dict) -> bool:
    return len([h for h in history if _days_ago(h["created_at"]) < 7]) >= cfg["max_long_videos_per_week"]


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def next_publish_time(veto_hours: int, hour_utc: int) -> datetime:
    earliest = utcnow() + timedelta(hours=veto_hours)
    slot = earliest.replace(hour=hour_utc, minute=0, second=0, microsecond=0)
    if slot < earliest:
        slot += timedelta(days=1)
    return slot
