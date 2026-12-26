"""One command: topic -> Muse script -> checks -> voice -> frames -> mp4 -> upload package (title, description, 8 languages).

usage (on the Spark, inside ~/shorts-lab):
  python tools/make_short.py --topic "Why do cats purr?" OUT_DIR
  python tools/make_short.py --spec episodes/onion_molikit.json OUT_DIR     (skip Muse)
options: --format short|long  --url http://127.0.0.1:8885/v1  --model <id>  --voice af_heart
         --kokoro-model DIR (kokoro-onnx files; default: the kokoro python package)  --tries 4
         --no-sources (skip the online source check)  --force (render even if a check fails)

Every stage writes into OUT_DIR, so a failed run can be inspected; report.json lists what
happened, how long each stage took, and every problem found. Nothing is uploaded anywhere.
"""
import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import time

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import check_spec      # noqa: E402
import check_layout    # noqa: E402
import check_similarity  # noqa: E402
import check_video     # noqa: E402
import muse_prompt     # noqa: E402

SR = 24000
GAP = 0.45         # pause after each scene's narration
TAIL = 2.8         # end card after the last word (subscribe + bell)
REPORT = {"stages": {}, "problems": [], "fixes": []}


def stage(name):
    class S:
        def __enter__(self):
            self.t = time.time()
            print(f"== {name}", flush=True)

        def __exit__(self, *a):
            REPORT["stages"][name] = round(time.time() - self.t, 1)
    return S()


# ------------------------------------------------------------------ script
def avoid_list(extra=""):
    """Topics already made: published + history + every spec in build/, plus whatever was passed."""
    seen = [x.strip() for x in (extra or "").replace(";", ",").split(",") if x.strip()]
    for pat in ("episodes/published/*.json", "build/history/*.json", "build/*/spec.json"):
        for f in glob.glob(os.path.join(LAB, pat)):
            try:
                t = json.load(open(f)).get("title", "").strip()
            except Exception:
                continue
            if t and t.lower() not in [x.lower() for x in seen]:
                seen.append(t)
    return "; ".join(seen[-60:])


def next_topic(bank):
    """First question in the bank that no earlier video (or running night job) has used."""
    import difflib
    made = [x.lower() for x in avoid_list().split("; ") if x]
    taken = set()
    for f in glob.glob(os.path.join(LAB, "build", "*", "topic.txt")):
        taken.add(open(f).read().strip().lower())
    for line in open(bank):
        q = line.strip()
        if not q or q.startswith("#") or q.lower() in taken:
            continue
        qw = set(re.findall(r"[a-z]{4,}", q.lower())) - {"why", "does", "do", "we", "our", "always", "look", "come", "after", "before", "turn"}
        def overlap(m):
            mw = set(re.findall(r"[a-z]{4,}", m)) - {"does", "always", "look", "come", "after", "before", "turn"}
            return len(qw & mw) / max(1, min(len(qw), len(mw)))
        if any(difflib.SequenceMatcher(None, q.lower(), m).ratio() > 0.75 or overlap(m) >= 0.67 for m in made):
            continue   # same topic in other words ("thunder after lightning" = "lightning before thunder")
        return q
    return ""


def write_script(a, out):
    from muse_script import call, extract_json
    messages = muse_prompt.messages(a.topic, a.format, avoid_list(a.avoid))
    log = []
    for attempt in range(1, a.tries + 1):
        t0 = time.time()
        reply, info = call(a.url, a.model, messages, 0.7 if attempt == 1 else 0.4, a.think, 40000 if a.think else 32000)
        if not re.search(r"\{.*\}", re.sub(r"<think>.*?</think>", "", reply, flags=re.S), flags=re.S):
            # Muse thought past its budget (finish_reason length) and gave no JSON: retry at once, not counted as a try
            print(f"   no JSON (finish={info.get('finish_reason')}, content={len(reply)}, reasoning={info.get('reasoning_chars')}); retrying with thinking on", flush=True)
            info = {**info, "first_try_no_json": True}
            reply, info2 = call(a.url, a.model, messages, 0.5, True, 48000)
            info.update(info2)
        try:
            spec = extract_json(reply)
            errs, fixes, missing, meta = check_spec.check(spec, a.format)
        except Exception as e:  # noqa: BLE001
            spec, errs, fixes, missing, meta = None, [f"reply was not valid JSON: {e}"], [], [], {}
        if spec is not None and not errs:
            errs += check_similarity.check(spec)
        if spec is not None and not errs and not a.no_sources:
            errs += source_problems(spec)
        if spec is not None and not errs and not a.no_fact_review:
            errs += fact_review(spec, a)
        log.append({"attempt": attempt, "seconds": round(time.time() - t0, 1), "problems": errs, "fixes": fixes, **(info or {})})
        print(f"attempt {attempt}: {time.time() - t0:.0f}s, {len(errs)} problem(s), {len(fixes)} fix(es)", flush=True)
        for e in errs:
            print("   -", e)
        json.dump(log, open(os.path.join(out, "muse_attempts.json"), "w"), indent=1)
        if spec is not None and not errs:
            REPORT["fixes"] += fixes
            spec["_generator"] = {"model": a.model, "attempts": log}
            return spec
        messages += [{"role": "assistant", "content": reply},
                     {"role": "user", "content": "Fix these problems and answer with the full corrected JSON only:\n- " + "\n- ".join(errs)}]
    REPORT["problems"] += log[-1]["problems"]
    return None


REVIEW_PROMPT = """You are a strict science fact-checker for a kids-friendly science Short. Read the script below.
List every sentence or on-screen text that is false, misleading, uses a scientific word wrongly (e.g. molecules "split" light
instead of "scatter" it), states a number the claims do not support, or is a fact that does not help answer the video's question. Each claim has "source_says": the real title and start of
the cited page. source_says holds the sentences of the cited page that best match the claim (an excerpt, not the whole page).
Flag a claim as "error" only when source_says CONTRADICTS it or is clearly about something else (wrong paper, wrong year,
wrong institution or authors). If the excerpt simply does not mention a detail, do not flag it.
Also flag a scene that only repeats what an earlier scene already said, a question that is never answered (kind "error"),
and any contested or debated idea stated as settled fact (kind "error"). Popular but outdated figures (e.g. "sneezes travel
at 160 km/h"; measured is about 16 km/h) are errors even if a web page repeats them. Flag misspelled on-screen words (kind "error").
Check the youtube title and description too (scene 0). Flag grammar mistakes in on-screen titles (missing words), and a
picture that shows what the narration calls a myth (e.g. drawing "bubbles" while saying micelles do the work).
Flag a story told out of order (an effect shown before its cause) and any health, safety or food-safety advice
("still safe to eat") as "error".
Do NOT flag the outro's closing question to the viewer (e.g. "What makes you sneeze most?"): it is meant to stay open.
Ignore style. Be precise; do not invent problems. Answer with JSON only:
{"issues": [{"scene": <number>, "kind": "error|repeat|off_topic", "text": "<exact words>", "why": "<short reason>", "better": "<corrected wording>"}]}
kind: "error" = false, misleading, wrong word, wrong date/number, or not supported by its source; "repeat" = says again what an
earlier scene said; "off_topic" = true but does not help answer the question.
Return {"issues": []} if everything is correct.

SCRIPT:
"""


def fact_review(spec, a):
    """Second pass: Muse re-reads the script as a fact-checker in a fresh conversation."""
    from muse_script import call, extract_json
    plain = {"title": spec.get("title"), "scenes": [{k: v for k, v in sc.items() if k in ("title", "narration", "groups", "steps", "items", "left", "right", "note", "myth", "fact", "timer", "value", "label")}
                                                   for sc in spec.get("scenes", [])], "claims": [{**{k: c.get(k) for k in ("claim", "source", "url")},
                         "source_says": ((c.get("_check") or {}).get("title", "") + " :: " + ((c.get("_check") or {}).get("evidence") or (c.get("_check") or {}).get("snippet", "")))[:2600]}
                        for c in spec.get("claims", [])],
             "youtube": {k: (spec.get("youtube") or {}).get(k) for k in ("title", "description")}}
    t0 = time.time()
    msg = [{"role": "user", "content": REVIEW_PROMPT + json.dumps(plain, ensure_ascii=False, indent=1)}]
    issues = None
    # Muse can loop in its reasoning on this prompt (finish_reason length, empty content) whatever the budget, so:
    # short tries, a "/no_think" switch, smaller evidence on the second try; if it still fails, the video is made
    # but marked "not reviewed" and is never auto-approved (a person must check it).
    for think, budget, short in ((a.think, 20000, False), (False, 12000, True)):
        reply, info = "", {}
        m = msg if not short else [{"role": "user", "content": REVIEW_PROMPT + json.dumps(
            {**plain, "claims": [{**c, "source_says": c["source_says"][:500]} for c in plain["claims"]]}, ensure_ascii=False)}]
        m = [{**m[0], "content": m[0]["content"] + "\n\nAnswer with the JSON now. /no_think"}]
        try:
            reply, info = call(a.url, a.model, m, 0.2, think, budget)
            issues = (extract_json(reply) or {}).get("issues") or []
            break
        except Exception as e:  # noqa: BLE001
            print(f"   fact review failed ({e}); think={think} budget={budget} content_chars={len(reply)} info={info}")
    if issues is None:
        REPORT.setdefault("fact_review", []).append({"seconds": round(time.time() - t0, 1), "failed": True})
        REPORT["needs_human_check"] = True
        return []
    REPORT.setdefault("fact_review", []).append({"seconds": round(time.time() - t0, 1), "issues": issues})
    REPORT["needs_human_check"] = False
    print(f"   fact review: {len(issues)} issue(s) in {time.time() - t0:.0f}s", flush=True)
    # errors and repeats send the script back; true-but-off-topic lines are only noted (they cost rewrites for little gain)
    return [f"fact check ({i.get('kind', 'error')}), scene {i.get('scene')}: '{i.get('text')}' - {i.get('why')}. Better: {i.get('better')}"
            for i in issues if isinstance(i, dict) and i.get("kind", "error") != "off_topic"]


def source_problems(spec):
    from check_sources import check as check_one
    probs = []
    for c in spec.get("claims", []):
        r = check_one(c)
        c["_check"] = r
        if r.get("review"):
            u = r.get("doi") or r.get("url")
            if u not in REPORT.setdefault("unverified_sources", []):
                REPORT["unverified_sources"].append(u)   # site blocks robots: a human must open it before queueing
        if r["ok"] and r.get("relevance") is not None and r["relevance"] < 0.25:
            probs.append(f"source {r.get('doi') or r.get('url')} is about \"{r.get('title', '')[:90]}\", which does not support "
                         f"'{c.get('claim', '')[:60]}'; cite a source that actually says this, or drop the claim")
        if r.get("numbers_missing"):
            probs.append(f"source {r.get('url') or r.get('doi')} never states {', '.join(f'{n:g}' for n in r['numbers_missing'])} "
                         f"(claim: '{c.get('claim', '')[:60]}'); cite the page that gives this number, or drop the number")
        if r.get("note", "").startswith("Wikipedia disambiguation"):
            probs.append(f"{r.get('url')} is a Wikipedia disambiguation page; link the actual article that states the claim")
            continue
        if not r["ok"] and not r.get("review"):
            probs.append(f"source for '{c.get('claim', '')[:50]}' does not exist ({r.get('doi') or r.get('url')} -> HTTP {r.get('http')}); "
                         "give a real, checkable source or drop the claim and its number"
                         + (f". Real Wikipedia pages with similar names: {', '.join(r['suggest'])}" if r.get("suggest") else ""))
    return probs


# ------------------------------------------------------------------ voice
def tts(spec, out, a):
    texts = [s["narration"] for s in spec["scenes"]]
    words = []
    wavs = []
    if a.kokoro_model:
        from kokoro_onnx import Kokoro
        k = Kokoro(os.path.join(a.kokoro_model, "kokoro-v1.0.onnx"), os.path.join(a.kokoro_model, "voices-v1.0.bin"))
        for tx in texts:
            w, sr = k.create(tx, voice=a.voice, speed=a.speed, lang="en-us")
            wavs.append((trim(np.asarray(w, dtype=np.float32)), None))
    else:
        from kokoro import KPipeline
        pipe = KPipeline(lang_code="a")
        for tx in texts:
            chunks, toks, off = [], [], 0.0
            for r in pipe(tx, voice=a.voice, speed=a.speed):
                au = r.audio if hasattr(r, "audio") else r[2]
                au = np.asarray(au.detach().cpu().numpy() if hasattr(au, "detach") else au, dtype=np.float32)
                for tk in (getattr(r, "tokens", None) or []):
                    if getattr(tk, "start_ts", None) is not None and tk.text.strip() and re.search(r"\w", tk.text):
                        toks.append((tk.text, off + tk.start_ts))
                chunks.append(au)
                off += len(au) / SR
            wavs.append((np.concatenate(chunks), toks or None))
    durs = []
    for i, ((w, toks), tx) in enumerate(zip(wavs, texts)):
        lead = 0.0
        if toks is None:
            w = trim(w)
        elif i == 0:   # first line: cut the TTS lead-in silence so the voice starts right away
            idx = np.where(np.abs(w) > 0.01)[0]
            cut = max(0, int(idx[0]) - int(0.03 * SR)) if len(idx) else 0
            if cut:
                w = w[cut:]
                toks = [(x, max(0.0, ts - cut / SR)) for x, ts in toks]
        sf.write(os.path.join(out, f"scene{i + 1:02d}.wav"), w, SR)
        d = len(w) / SR
        words.append(match_words(tx, toks, d) if toks else spread_words(tx, d))
        durs.append(round(d + GAP + (TAIL if i == len(texts) - 1 else 0), 3))
    return durs, words


def trim(w, thresh=0.01, keep=0.04):
    idx = np.where(np.abs(w) > thresh)[0]
    if len(idx) == 0:
        return w
    k = int(keep * SR)
    return w[max(0, idx[0] - k): min(len(w), idx[-1] + k)]


def spread_words(text, d):
    """word start times spread by length (syllable proxy) when the TTS gives no timestamps"""
    ws = text.split()
    wt = [max(2, len(re.sub(r"\W", "", x))) + (3 if re.search(r"[,.;:?!]$", x) else 0) for x in ws]
    tot, acc, res = sum(wt), 0.0, []
    for x, k in zip(ws, wt):
        res.append([x, round(acc / tot * (d - 0.1), 3)])
        acc += k
    return res


def match_words(text, toks, d):
    ws, res, j = text.split(), [], 0
    for x in ws:
        core = re.sub(r"\W", "", x).lower()
        t = None
        while j < len(toks):
            tk, ts = toks[j]
            j += 1
            if re.sub(r"\W", "", tk).lower() and (core.startswith(re.sub(r"\W", "", tk).lower()) or re.sub(r"\W", "", tk).lower().startswith(core[:3])):
                t = ts
                break
        res.append([x, round(t if t is not None else (res[-1][1] + 0.25 if res else 0), 3)])
    return res


# ------------------------------------------------------------------ assembly
def audio_track(out, durs, n, bell_at, music_seed=None, music_style="pluck"):
    total = int(sum(durs) * SR) + SR
    mix = np.zeros(total, dtype=np.float32)
    acc = 0.0
    for i in range(n):
        w, _ = sf.read(os.path.join(out, f"scene{i + 1:02d}.wav"), dtype="float32")
        if w.ndim > 1:
            w = w.mean(1)
        s = int((acc + 0.05) * SR)
        mix[s:s + len(w)] += w[: total - s]
        acc += durs[i]
    import sfx
    wh, acc2 = sfx.whoosh(), 0.0
    for d in durs[:-1]:                    # a soft whoosh on every iris transition
        acc2 += d
        s = int((acc2 - 0.15) * SR)
        mix[s:s + len(wh)] += wh[: total - s] * 0.5
    if music_seed is not None:             # quiet plucked bed under the voice, different per video
        m = sfx.music_style(music_style or "pluck", sum(durs), music_seed)
        mix[:len(m)] += m * 0.13
    bell = os.path.join(out, "bell.wav")
    subprocess.run([sys.executable, os.path.join(HERE, "bell_sfx.py"), bell, str(SR)], check=True)
    b, _ = sf.read(bell, dtype="float32")
    b = b.mean(1) * 0.55
    s = int(bell_at * SR)
    mix[s:s + len(b)] += b[: total - s]
    path = os.path.join(out, "voice_mix.wav")
    sf.write(path, mix[: int(sum(durs) * SR)], SR)
    return path


def srt(words, durs, path):
    def ts(x):
        h, r = divmod(x, 3600)
        m, s = divmod(r, 60)
        return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
    units, acc = [], 0.0
    for wl, d in zip(words, durs):
        cur = []
        for k, (w, t) in enumerate(wl):
            cur.append((w, acc + 0.05 + t))
            if re.search(r"[.?!]$", w) or (re.search(r"[,;:]$", w) and len(cur) > 6) or len(cur) >= 12:
                units.append(cur)
                cur = []
        if cur:
            units.append(cur)
        acc += d
    lines = []
    for i, u in enumerate(units):
        end = units[i + 1][0][1] - 0.05 if i + 1 < len(units) else u[-1][1] + 0.8
        end = min(end, u[-1][1] + 1.2)
        lines.append(f"{i + 1}\n{ts(u[0][1])} --> {ts(end)}\n{' '.join(w for w, _ in u)}\n")
    open(path, "w").write("\n".join(lines))


def preview(frames, durs, fps, fmt, path):
    """one frame per scene (at 70 %) on one sheet, to judge the video from a phone"""
    from PIL import Image
    tw, th = (270, 480) if fmt == "short" else (480, 270)
    cols = 5 if fmt == "short" else 3
    pics, acc = [], 0.0
    for d in durs:
        f = os.path.join(frames, f"frame_{int((acc + d * 0.7) * fps) + 1:05d}.jpg")
        if os.path.exists(f):
            pics.append(Image.open(f).resize((tw, th)))
        acc += d
    rows = (len(pics) + cols - 1) // cols
    sheet = Image.new("RGB", (tw * cols, th * rows), "white")
    for i, im in enumerate(pics):
        sheet.paste(im, ((i % cols) * tw, (i // cols) * th))
    sheet.save(path, quality=85)


LANGS = ["es", "pt", "hi", "de", "id", "fr", "ja", "ar"]


def description_tail(spec):
    """Sources + credits + hashtags: kept identical in every language"""
    yt = spec.get("youtube", {})
    src = []
    for c in spec.get("claims", []):
        line = f"\u2022 {c.get('source', '')}" + (f": {c['url']}" if c.get("url") else "")
        if line not in src:
            src.append(line)
    return (("Sources:\n" + "\n".join(src) + "\n\n" if src else "")
            + "Illustrations include Microsoft Fluent Emoji (MIT License).\n\n" + " ".join(yt.get("hashtags", [])))


def clean_title(t):
    return re.sub(r"[<>]", "", t).strip()[:100]


def package(spec, out, mp4, a, durs, words):
    """Folder read by upload/molipedia_upload.py: one mp4, en-judul-deskripsi.txt (TITLE / DESCRIPTION /
    TAGS), <lang>.json {title, description} for 8 languages, en.srt only with --srt."""
    pk = os.path.join(out, "package")
    shutil.rmtree(pk, ignore_errors=True)
    os.makedirs(pk)
    yt = spec.get("youtube", {})
    slug = re.sub(r"[^a-z0-9]+", "-", (spec.get("title") or "short").lower()).strip("-")[:50] or "short"
    shutil.copy(mp4, os.path.join(pk, slug + ".mp4"))
    title = clean_title(yt.get("title") or spec.get("title", ""))
    tail = description_tail(spec)
    tags = yt.get("tags") or [h.lstrip("#") for h in yt.get("hashtags", []) if h.lower() != "#shorts"]
    open(os.path.join(pk, "en-judul-deskripsi.txt"), "w").write(
        f"TITLE\n{title}\n\nDESCRIPTION\n{yt.get('description', '').strip()}\n\n{tail}\n\nTAGS\n{', '.join(tags)}\n")
    if a.srt:
        srt(words, durs, os.path.join(pk, "en.srt"))
    if a.no_translate:
        return pk
    from muse_script import call, extract_json
    for lang in LANGS:
        name = {"es": "Spanish", "pt": "Brazilian Portuguese", "hi": "Hindi", "de": "German", "id": "Indonesian",
                "fr": "French", "ja": "Japanese", "ar": "Arabic"}[lang]
        msg = [{"role": "user", "content": f"Translate this YouTube Short title and description from English into natural, simple {name}. "
                "Keep numbers and years exactly, keep the meaning exact, title under 90 characters, no < or >. "
                'Reply with JSON only: {"title": "...", "description": "..."}\n\n'
                + json.dumps({"title": title, "description": yt.get("description", "")}, ensure_ascii=False)}]
        for _ in range(2):
            try:
                r, _ = call(a.url, a.model, msg, 0.2, False, 8000)
                j = extract_json(r)
                if j.get("title") and j.get("description"):
                    json.dump({"title": clean_title(j["title"]), "description": j["description"].strip() + "\n\n" + tail},
                              open(os.path.join(pk, f"{lang}.json"), "w"), ensure_ascii=False, indent=1)
                    break
            except Exception as e:  # noqa: BLE001
                REPORT["problems"].append(f"translation {lang}: {e}")
    return pk


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--topic", default="")
    ap.add_argument("--spec")
    ap.add_argument("--format", default="short", choices=["short", "long"])
    ap.add_argument("--avoid", default="onions and tears, coffee and sleep")
    ap.add_argument("--no-fact-review", action="store_true", help="skip Muse's second pass as fact-checker")
    ap.add_argument("--topic-bank", default="", help="file with one question per line; use the first one not made yet")
    ap.add_argument("--url", default="http://127.0.0.1:8885/v1")
    ap.add_argument("--model", default="qwen3.8-27b-sglang")
    ap.add_argument("--voice", default="af_heart")
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--kokoro-model")
    ap.add_argument("--tries", type=int, default=4)
    ap.add_argument("--think", action="store_true", help="let Muse reason before writing (slower, maybe better)")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--no-music", action="store_true", help="no music bed (whoosh + bell stay)")
    ap.add_argument("--no-sources", action="store_true")
    ap.add_argument("--no-translate", action="store_true", help="skip the 8 translated titles/descriptions")
    ap.add_argument("--srt", action="store_true", help="also write en.srt (off: Shorts carry their own captions)")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--script-only", action="store_true", help="stop after the checked script (spec.json)")
    ap.add_argument("--allow-similar", action="store_true", help="skip the repetition check (re-rendering an old spec)")
    a = ap.parse_args()
    if a.topic_bank and not a.topic and not a.spec:
        a.topic = next_topic(a.topic_bank)
        print("topic from bank:", a.topic)
    out = os.path.abspath(a.out)
    os.makedirs(out, exist_ok=True)
    t_all = time.time()

    def finish(ok, why=""):
        REPORT.update({"ok": ok, "held_because": why, "total_seconds": round(time.time() - t_all, 1)})
        json.dump(REPORT, open(os.path.join(out, "report.json"), "w"), indent=1)
        print(("DONE " if ok else "HELD ") + (why or out))
        return 0 if ok else 1

    if a.topic:
        open(os.path.join(out, "topic.txt"), "w").write(a.topic)
    # 1 script
    with stage("script"):
        if a.spec:
            spec = json.load(open(a.spec))
            errs, fixes, missing, meta = check_spec.check(spec, a.format)
            if not a.allow_similar:
                errs += check_similarity.check(spec)
            REPORT["fixes"] += fixes
            if errs and not a.force:
                REPORT["problems"] += errs
                return finish(False, "the script has problems (see report.json)")
        else:
            spec = write_script(a, out)
            if spec is None:
                return finish(False, f"Muse could not write a valid script in {a.tries} tries")
    spec["format"] = a.format
    json.dump(spec, open(os.path.join(out, "spec.json"), "w"), indent=1, ensure_ascii=False)
    if a.script_only:
        return finish(True, "script only")
    # 2 voice
    with stage("voice"):
        durs, words = tts(spec, out, a)
    tl = {"durs": durs, "words": words, "tail": TAIL}
    json.dump(tl, open(os.path.join(out, "timeline.json"), "w"))
    total = sum(durs)
    lo, hi = check_video.DUR[a.format]
    base_speed = a.speed
    for _ in range(3):
        if total <= hi - 0.8 or a.force:   # the encoded video runs a little longer than the voice track
            break
        # a little too long: speak up to 20% faster instead of throwing the script away (Kokoro's speed is not
        # exactly linear, so measure again and repeat)
        fixed = GAP * len(durs) + TAIL
        need = a.speed * (total - fixed) / (hi - 3.0 - fixed)
        if need > base_speed * 1.2 + 1e-6:
            break
        REPORT["fixes"].append(f"voice was {total:.1f} s; re-voiced at speed {need:.3f}")
        a.speed = round(need, 3)
        with stage("voice_refit"):
            durs, words = tts(spec, out, a)
        tl = {"durs": durs, "words": words, "tail": TAIL}
        json.dump(tl, open(os.path.join(out, "timeline.json"), "w"))
        total = sum(durs)
    if not lo <= total <= hi and not a.force and not spec.get("sample"):
        REPORT["problems"].append(f"voice is {total:.1f} s, outside {lo}-{hi} s")
        return finish(False, "the narration is too long or too short")
    # 3 layout check (text boxes measured in the real page)
    with stage("layout_check"):
        node = shutil.which("node")
        subprocess.run([node, os.path.join(LAB, "molikit", "render.js"), os.path.join(out, "spec.json"), os.path.join(out, "timeline.json"),
                        out, "--format", a.format, "--check"], check=True)
        lp = check_layout.check(json.load(open(os.path.join(out, f"layout_{a.format}.json"))))
    if lp:
        REPORT["problems"] += lp
        if not a.force:
            return finish(False, "layout problems (see report.json)")
    # 4 frames + mp4
    frames = os.path.join(out, "frames")
    with stage("render"):
        shutil.rmtree(frames, ignore_errors=True)
        subprocess.run([node, os.path.join(LAB, "molikit", "render.js"), os.path.join(out, "spec.json"), os.path.join(out, "timeline.json"),
                        frames, "--format", a.format, "--fps", str(a.fps)], check=True)
    with stage("encode"):
        bell_at = sum(durs[:-1]) + durs[-1] - TAIL + 1.4
        import zlib
        seed = None if a.no_music else zlib.crc32((spec.get("title") or "").encode()) % 100000
        mix = audio_track(out, durs, len(durs), bell_at, seed, spec.get("music") or "pluck")
        mp4 = os.path.join(out, "video.mp4")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(a.fps), "-i", os.path.join(frames, "frame_%05d.jpg"),
                        "-i", mix, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", mp4], check=True)
    # 5 checks on the finished file
    with stage("video_check"):
        vp, info = check_video.check(mp4, a.format, frames, durs)
        REPORT["video"] = info
        REPORT["problems"] += vp
    preview(frames, durs, a.fps, a.format, os.path.join(out, "preview.jpg"))
    with stage("package"):
        REPORT["package"] = package(spec, out, mp4, a, durs, words)
    hist = os.path.join(LAB, "build", "history")
    os.makedirs(hist, exist_ok=True)
    shutil.copy(os.path.join(out, "spec.json"), os.path.join(hist, f"{time.strftime('%Y%m%d-%H%M%S')}-{os.path.basename(out)}.json"))
    shutil.rmtree(frames, ignore_errors=True)
    return finish(not vp, "; ".join(vp))


if __name__ == "__main__":
    sys.exit(main())
