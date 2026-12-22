"""Ask the local LLM (Muse Glimmer via an OpenAI-compatible endpoint) for a Short spec.

usage: python tools/muse_script.py OUT.json [--topic "..."] [--avoid "onion tears, ..."]
       [--url http://127.0.0.1:8885/v1] [--model qwen3.8-27b-sglang]

Writes the spec the renderer reads (shortkit/templates.py). Validates the shape
and word count, retrying up to 3 times. Facts are NOT verified here.
"""
import argparse
import json
import re
import sys
import time
import urllib.request

SYSTEM = """You write scripts for 45-60 second vertical explainer videos (YouTube Shorts)
about surprising everyday science and curious facts, for an English-speaking audience.
Style: a hook question that everyone has wondered about, then a fast, concrete answer,
one short sentence per scene, plain words, ending with a question that invites comments.
You must only state facts you are confident are well established, and you must name a
real, checkable source (publication or institution and year) for every factual claim.
Never invent numbers. If unsure of a number, leave it out.
Answer with ONE JSON object and nothing else."""

SCHEMA = """JSON shape:
{
 "title": "Why ...?  (max 60 chars)",
 "topic": "short topic name",
 "scenes": [
   {"narration": "one spoken sentence, max 22 words",
    "small": "small on-screen line, max 5 words",
    "big": "BIG KEYWORD LINE, MAX 4 WORDS",
    "visual": <one of the visual objects below>,
    "source_line": "Source: <publication, year>  (only on scenes that state a fact, else empty)"}
 ],
 "claims": [{"claim": "exact factual claim used", "scene": 3, "source": "publication/institution, year"}],
 "description": "2-3 sentence YouTube description, then a 'Sources:' list"
}
visual objects (pick what explains the sentence best):
 {"type": "clip", "prompt": "flat vector illustration, clean 2D cartoon, solid pastel colors, thick dark outlines, no text: <concrete scene with people/objects/motion>"}
 {"type": "number", "value": "30", "unit": "seconds", "label": "short label"}
 {"type": "steps", "items": ["2-4 short steps", "..."]}
 {"type": "compare", "left": {"title": "...", "value": "..."}, "right": {"title": "...", "value": "..."}}
 {"type": "list", "items": ["2-4 short points"]}
 {"type": "question", "text": "closing question"}
Rules: 8-10 scenes; total narration 120-160 words; scene 1 is a hook question with a "clip";
use "clip" in exactly 2 or 3 scenes (for emotional/visual moments, never for numbers or labels);
the last scene uses "question". Clip prompts must never ask for text, letters, logos or numbers."""


def call(url, model, messages, temperature):
    body = json.dumps({"model": model, "messages": messages, "temperature": temperature,
                       "max_tokens": 6000}).encode()
    req = urllib.request.Request(url.rstrip("/") + "/chat/completions", data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=600) as r:
        return json.load(r)["choices"][0]["message"]["content"]


def extract_json(text):
    text = re.sub(r"<think>.*?</think>", "", text, flags=re.S)
    m = re.search(r"\{.*\}", text, flags=re.S)
    if not m:
        raise ValueError("no JSON object in reply")
    return json.loads(m.group(0))


def validate(spec):
    errs = []
    sc = spec.get("scenes", [])
    if not 8 <= len(sc) <= 10:
        errs.append(f"need 8-10 scenes, got {len(sc)}")
    words = sum(len(s.get("narration", "").split()) for s in sc)
    if not 110 <= words <= 175:
        errs.append(f"narration has {words} words, need 120-160")
    clips = [s for s in sc if (s.get("visual") or {}).get("type") == "clip"]
    if not 2 <= len(clips) <= 3:
        errs.append(f"need 2-3 clip scenes, got {len(clips)}")
    if sc and (sc[0].get("visual") or {}).get("type") != "clip":
        errs.append("scene 1 must be a clip")
    if sc and (sc[-1].get("visual") or {}).get("type") != "question":
        errs.append("last scene must be a question")
    for i, s in enumerate(sc, 1):
        for k in ("narration", "small", "big", "visual"):
            if not s.get(k):
                errs.append(f"scene {i} missing {k}")
    if not spec.get("claims"):
        errs.append("claims list is empty")
    return errs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--topic", default="")
    ap.add_argument("--avoid", default="why onions make you cry")
    ap.add_argument("--url", default="http://127.0.0.1:8885/v1")
    ap.add_argument("--model", default="qwen3.8-27b-sglang")
    a = ap.parse_args()

    ask = (f"Write a Short about: {a.topic}." if a.topic else
           "Choose ONE everyday curious-science topic yourself (something people notice "
           "in daily life, e.g. food, body, home, weather, animals).")
    ask += f" Do not use these topics: {a.avoid}.\n\n{SCHEMA}"
    messages = [{"role": "system", "content": SYSTEM}, {"role": "user", "content": ask}]
    log = []
    for attempt in range(1, 4):
        t0 = time.time()
        reply = call(a.url, a.model, messages, 0.8 if attempt == 1 else 0.5)
        dt = time.time() - t0
        try:
            spec = extract_json(reply)
            errs = validate(spec)
        except Exception as e:  # noqa: BLE001
            spec, errs = None, [f"parse error: {e}"]
        log.append({"attempt": attempt, "seconds": round(dt, 1), "errors": errs})
        print(f"attempt {attempt}: {dt:.1f}s, errors: {errs or 'none'}")
        if spec is not None and not errs:
            spec["_generator"] = {"model": a.model, "url": a.url, "attempts": log}
            json.dump(spec, open(a.out, "w"), indent=1, ensure_ascii=False)
            print(f"wrote {a.out}: {spec.get('title')}")
            return 0
        messages += [{"role": "assistant", "content": reply},
                     {"role": "user", "content": "Fix these problems and answer with the full "
                      "corrected JSON only: " + "; ".join(errs)}]
    json.dump({"failed": True, "attempts": log, "last_reply": reply},
              open(a.out + ".failed.json", "w"), indent=1)
    return 1


if __name__ == "__main__":
    sys.exit(main())
