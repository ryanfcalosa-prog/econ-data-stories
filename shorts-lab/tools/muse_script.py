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
 "title": "Why ...?  (max 60 chars, natural English)",
 "topic": "short topic name",
 "scenes": [
   {"narration": "one spoken sentence, max 20 words",
    "small": "small on-screen line, max 5 words, must NOT repeat the big line",
    "big": "BIG KEYWORD LINE, MAX 4 WORDS",
    "visual": <one visual object below>,
    "moli": "how Moli the cat mascot reacts: curious | surprised | sleepy | happy | thinking | wow",
    "source_line": "Source: <publication, year>  (only on scenes that state a fact, else empty)"}
 ],
 "claims": [{"claim": "exact factual claim used", "scene": 3, "source": "publication/institution, year",
             "url": "best known URL for the source, or empty"}],
 "surprise": {"scene": 4, "fact": "the one surprising fact with a number"},
 "description": "2-3 sentence YouTube description, then a 'Sources:' list"
}
ANIMATED OBJECT LIBRARY (actors). Use these names exactly; each one moves on its own:
""" + "{CATALOG}" + """
Every actor is {"name": "<library name>", "state": "<optional state>", "label": "<optional 1-3 word label>"}.
visual objects:
 {"type": "actors", "actors": [1-3 actors], "link": "arrow | plus | vs | equals | none"}   <- default choice
 {"type": "seats", "blocker": actor, "blocked": actor, "place_label": "..."}   (X takes the place of Y)
 {"type": "steps", "items": [{"text": "short step", "actor": actor}, ... 2-4 items]}
 {"type": "compare", "left": {"title": "...", "value": "...", "actor": actor}, "right": {...}}
 {"type": "number", "value": "5", "unit": "hours", "label": "short label", "actor": actor}
 {"type": "moli", "from": "<moli state>", "to": "<moli state>", "prop": actor, "action": "drink | look | think | none"}
     (Moli the cat acts out a moment: starts in "from", does the action with the prop, then flips to "to")
 {"type": "question", "text": "closing question"}
Rules:
- 6-7 scenes; total narration 90-130 words. Every scene must show the THING being talked about
  with actors from the library; plain text lists are not allowed.
- Scene 1 is a hook and uses "moli": Moli reacts to the topic in a funny way (e.g. sleepy -> wow after
  a sip of coffee). Start with the most surprising or funny moment, not "Ever wonder".
- Include exactly one surprising, checkable fact with a number ("surprise").
- Give every molecule/chemical actor a "label" with its name. For "X blocks/replaces Y" use "seats".
- Never repeat an idea from an earlier scene. small and big must say different things.
- Use "moli" in 1-2 scenes for emotional moments. Do not use "clip".
- If you need an object that is not in the library, still use it by a simple name: it will be
  drawn as a placeholder and added to the library later. Prefer library objects.
- The last scene uses "question"."""


def call(url, model, messages, temperature, think, max_tokens):
    payload = {"model": model, "messages": messages, "temperature": temperature,
               "max_tokens": max_tokens}
    if not think:
        # reasoning models (Muse Glimmer, Qwen3) spend the token budget thinking;
        # templates that do not know this flag simply ignore it
        payload["chat_template_kwargs"] = {"enable_thinking": False}
    req = urllib.request.Request(url.rstrip("/") + "/chat/completions",
                                 data=json.dumps(payload).encode(),
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=1800) as r:
        data = json.load(r)
    ch = data["choices"][0]
    msg = ch["message"]
    info = {"finish_reason": ch.get("finish_reason"),
            "usage": data.get("usage"),
            "reasoning_chars": len(msg.get("reasoning_content") or msg.get("reasoning") or "")}
    return msg.get("content") or "", info


def extract_json(text):
    text = re.sub(r"<think>.*?</think>", "", text, flags=re.S)
    m = re.search(r"\{.*\}", text, flags=re.S)
    if not m:
        raise ValueError("no JSON object in reply")
    return json.loads(m.group(0))


def validate(spec):
    errs = []
    sc = spec.get("scenes", [])
    if not 6 <= len(sc) <= 7:
        errs.append(f"need 6-7 scenes, got {len(sc)}")
    words = sum(len(s.get("narration", "").split()) for s in sc)
    if not 85 <= words <= 140:
        errs.append(f"narration has {words} words, need 90-130")
    clips = [s for s in sc if (s.get("visual") or {}).get("type") == "clip"]
    if clips:
        errs.append("do not use clip scenes; use a moli scene instead")
    for i, s in enumerate(sc, 1):
        if s.get("small", "").strip().lower() == s.get("big", "").strip().lower():
            errs.append(f"scene {i}: small repeats big")
        if (s.get("visual") or {}).get("type") == "list":
            errs.append(f"scene {i}: plain text lists are not allowed, use actors")
    if not (spec.get("surprise") or {}).get("fact"):
        errs.append("missing the surprising fact")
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
    ap.add_argument("--think", action="store_true",
                    help="let the model reason first (slower, needs a big token budget)")
    ap.add_argument("--max-tokens", type=int, default=0)
    a = ap.parse_args()

    ask = (f"Write a Short about: {a.topic}." if a.topic else
           "Choose ONE everyday curious-science topic yourself (something people notice "
           "in daily life, e.g. food, body, home, weather, animals).")
    sys.path.insert(0, __import__("os").path.dirname(__import__("os").path.dirname(
        __import__("os").path.abspath(__file__))))
    from shortkit.actors import catalog_text
    ask += f" Do not use these topics: {a.avoid}.\n\n" + SCHEMA.replace("{CATALOG}", catalog_text())
    messages = [{"role": "system", "content": SYSTEM}, {"role": "user", "content": ask}]
    log = []
    for attempt in range(1, 4):
        t0 = time.time()
        think = a.think
        max_tok = a.max_tokens or 16000  # Muse keeps thinking even when asked not to (~5-7k tokens)
        reply, info = call(a.url, a.model, messages, 0.8 if attempt == 1 else 0.5,
                           think, max_tok)
        dt = time.time() - t0
        if not reply.strip() and not think:
            # thinking could not be switched off: retry this attempt with a big budget
            print("empty content with thinking off; retrying with thinking on")
            reply, info = call(a.url, a.model, messages, 0.6, True, 20000)
            dt = time.time() - t0
        try:
            spec = extract_json(reply)
            errs = validate(spec)
        except Exception as e:  # noqa: BLE001
            spec, errs = None, [f"parse error: {e}"]
        log.append({"attempt": attempt, "seconds": round(dt, 1), "errors": errs, **info})
        print(f"attempt {attempt}: {dt:.1f}s, {info}, errors: {errs or 'none'}")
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
