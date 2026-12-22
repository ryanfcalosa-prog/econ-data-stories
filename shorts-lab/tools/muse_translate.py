"""Translate a Short's subtitle lines, title and description with the local LLM (Muse on the Spark).

usage: python tools/muse_translate.py SUBS.json OUT.json [--url http://127.0.0.1:8885/v1]
       [--model qwen3.8-27b-sglang] [--langs es,pt,...]

SUBS.json: {"title", "description", "languages": [...], "units": [{"id", "text", ...}]}
OUT.json:  {"<lang>": {"title", "description", "lines": [...], "seconds", "attempts"}, "_meta": {...}}
One request per language; the reply must be JSON with exactly one line per unit.
"""
import argparse
import json
import re
import time
import urllib.request

NAMES = {"es": "Spanish", "pt": "Brazilian Portuguese", "hi": "Hindi", "de": "German",
         "id": "Indonesian", "fr": "French", "ja": "Japanese", "ar": "Arabic"}

PROMPT = """Translate this YouTube Short about science from English into {name}.
Rules:
- Natural, simple spoken {name} for a general audience; keep the friendly tone.
- Keep every number and year exactly (2002, 2025, 30 seconds, 40 times). Write "thirty" as a number if that is more natural.
- Keep scientific meaning exact: enzyme, sulfur compounds, acid, gas, nerves, tear glands, droplets.
- "lines" must have exactly {n} items, one per input line, same order. Do not merge or split lines.
- The title must stay under 90 characters.
Reply with JSON only: {{"title": "...", "description": "...", "lines": ["...", ...]}}

INPUT:
{payload}"""


def call(url, model, messages, max_tokens=16000):
    payload = {"model": model, "messages": messages, "temperature": 0.2, "max_tokens": max_tokens,
               "chat_template_kwargs": {"enable_thinking": False}}
    req = urllib.request.Request(url.rstrip("/") + "/chat/completions", data=json.dumps(payload).encode(),
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=1800) as r:
        data = json.load(r)
    msg = data["choices"][0]["message"]
    return msg.get("content") or "", data.get("usage")


def extract(text):
    text = re.sub(r"<think>.*?</think>", "", text, flags=re.S)
    m = re.search(r"\{.*\}", text, flags=re.S)
    return json.loads(m.group(0))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("subs"); ap.add_argument("out")
    ap.add_argument("--url", default="http://127.0.0.1:8885/v1")
    ap.add_argument("--model", default="qwen3.8-27b-sglang")
    ap.add_argument("--langs", default="")
    a = ap.parse_args()
    src = json.load(open(a.subs))
    langs = a.langs.split(",") if a.langs else src["languages"]
    lines = [u["text"] for u in src["units"]]
    payload = json.dumps({"title": src["title"], "description": src["description"], "lines": lines},
                         ensure_ascii=False, indent=1)
    out = {"_meta": {"model": a.model, "url": a.url, "started": time.strftime("%Y-%m-%d %H:%M:%S")}}
    t_all = time.time()
    for lang in langs:
        t0 = time.time(); log = []
        for attempt in range(1, 4):
            try:
                reply, usage = call(a.url, a.model, [{"role": "user", "content": PROMPT.format(
                    name=NAMES.get(lang, lang), n=len(lines), payload=payload)}])
                res = extract(reply)
                if len(res.get("lines", [])) != len(lines):
                    raise ValueError(f"got {len(res.get('lines', []))} lines, need {len(lines)}")
                res.update(seconds=round(time.time() - t0, 1), attempts=attempt, usage=usage)
                out[lang] = res
                break
            except Exception as e:  # keep going; record why
                log.append(f"attempt {attempt}: {e}")
        else:
            out[lang] = {"failed": True, "log": log, "seconds": round(time.time() - t0, 1)}
        print(lang, out[lang].get("seconds"), "s", "FAILED" if out[lang].get("failed") else "ok", flush=True)
        json.dump(out, open(a.out, "w"), ensure_ascii=False, indent=1)
    out["_meta"]["total_seconds"] = round(time.time() - t_all, 1)
    json.dump(out, open(a.out, "w"), ensure_ascii=False, indent=1)
    print("total", out["_meta"]["total_seconds"], "s")


if __name__ == "__main__":
    main()
