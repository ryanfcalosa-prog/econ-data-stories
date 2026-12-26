"""Pre-render checks for a molikit spec (the JSON Muse writes). Fixes what is safe to fix, reports the rest.

usage: python tools/check_spec.py SPEC.json [--format short|long] [--write FIXED.json]
exit 0 = ready to render, 1 = problems (printed and returned as a list for the Muse retry loop).

Checks: templates and fields, every object/background exists (unknown names are matched to a
catalog object by keyword when the match is unambiguous; otherwise the spec is held and the
missing names go to *.missing_objects.json - no picture is ever invented), text lengths that fit
on screen, narration length per scene and in total, opening/closing scenes, chapters, and that
every number spoken in the narration is backed by a claim with a source.
"""
import argparse
import json
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "molikit")
WORDS_PER_SEC = 2.8           # Kokoro af_heart at speed 1.0: onion Short, 149 words in 52.9 s of speech
LIMITS = {"short": {"secs": (40, 59), "scenes": (6, 10)}, "long": {"secs": (300, 720), "scenes": (20, 90)}}
TITLE_CHARS, CHAPTER_CHARS, LABEL_CHARS = 16, 22, 18
NUM_WORDS = {"zero": 0, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8,
             "nine": 9, "ten": 10, "eleven": 11, "twelve": 12, "fifteen": 15, "twenty": 20, "thirty": 30,
             "forty": 40, "fifty": 50, "sixty": 60, "seventy": 70, "eighty": 80, "ninety": 90,
             "hundred": 100, "thousand": 1000, "million": 1e6, "billion": 1e9, "half": 0.5}


def load_catalog():
    cat = json.load(open(os.path.join(ROOT, "catalog.json")))
    idx_path = os.path.join(ROOT, "assets", "fluent_index.json")
    fluent = json.load(open(idx_path))["items"] if os.path.exists(idx_path) else {}
    objects = set(cat["native_objects"]) | set(fluent)
    global ALIASES
    ALIASES = json.load(open(os.path.join(ROOT, "aliases.json")))
    return cat, fluent, objects


ALIASES = {}


def suggest(name, fluent, objects, n=5):
    """Catalog names that share a word or keyword with name (for the Muse retry message)."""
    words = set(re.sub(r"[^a-z0-9]+", " ", str(name).lower()).split())
    hits = [k for k in objects if words & set(k.split("_"))]
    hits += [k for k, v in fluent.items() if words & set(" ".join(v["keywords"]).split())]
    seen = []
    for h in sorted(hits, key=len):
        if h not in seen:
            seen.append(h)
    return seen[:n]


def resolve(name, fluent, objects):
    """Exact name, else a unique keyword / word match in the catalog. Returns (name or None, how)."""
    if not isinstance(name, str):
        return None, "not a name"
    n = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")
    if n in objects:
        return n, "exact" if n == name else "normalised"
    if n in ALIASES:
        return ALIASES[n], "alias"
    if n.rstrip("s") in ALIASES:
        return ALIASES[n.rstrip("s")], "alias"
    words = set(n.split("_"))
    exact_kw = [k for k, v in fluent.items() if n.replace("_", " ") in v["keywords"]]
    if len(exact_kw) == 1:
        return exact_kw[0], "keyword"
    by_word = [k for k in objects if words and words <= set(k.split("_"))]
    if len(by_word) == 1:
        return by_word[0], "word"
    return None, "unknown"   # ambiguous or unknown: never guess, ask Muse to choose


def numbers_in(text):
    out = set()
    for m in re.finditer(r"\d+(?:[.,]\d+)?", text):
        out.add(float(m.group(0).replace(",", "")))
    for w in re.findall(r"[a-z]+", text.lower()):
        if w in NUM_WORDS and w not in ("one", "half"):
            out.add(float(NUM_WORDS[w]))
    for m in re.finditer(r"\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[- ](one|two|three|four|five|six|seven|eight|nine)\b", text.lower()):
        out.add(float(NUM_WORDS[m.group(1)] + NUM_WORDS[m.group(2)]))
    return out


# First second of a Short (26 Dec 2026: Molipedia Shorts kept only 24% of viewers past the swipe).
# The feed decides in 1-2 s, so the opening line must land the surprise at once, without filler,
# and the screen text must add something the voice does not say.
HOOK_FILLER = ("here's why", "here's the", "here's what", "here's how", "ever wonder", "ever wondered",
               "let's", "in this video", "did you know", "today we")
HOOK_MAX_FIRST = 16   # words in the first spoken sentence
HOOK_MAX_SCENE = 22   # words in the whole hook scene


def first_second(s):
    errs = []
    nar = s.get("narration", "")
    first = re.split(r"(?<=[.?!])\s+", nar.strip())[0] if nar.strip() else ""
    nf, ns = len(first.split()), len(nar.split())
    if nf > HOOK_MAX_FIRST:
        errs.append(f"scene 1: first sentence has {nf} words, max {HOOK_MAX_FIRST}; say the surprise first")
    if ns > HOOK_MAX_SCENE:
        errs.append(f"scene 1: hook has {ns} words, max {HOOK_MAX_SCENE}; move the rest to scene 2")
    low = nar.lower().replace("\u2019", "'")
    for f in HOOK_FILLER:
        if f in low:
            errs.append(f"scene 1: drop the filler '{f}'; the next scene already explains")
    tw = [w for w in re.findall(r"[a-z0-9']+", " ".join(s.get("title", [])).lower()) if len(w) > 2]
    nw = set(re.findall(r"[a-z0-9']+", first.lower()))
    tw = [w for w in tw if not w[0].isdigit()]
    if len(tw) >= 2 and all(w in nw for w in tw):
        errs.append("scene 1: the title repeats the spoken line; show different words (a number, a contrast)")
    return errs


def check(spec, fmt="short"):
    cat, fluent, objects = load_catalog()
    T, FT = cat["templates"], cat["field_types"]
    errs, fixes, missing = [], [], []
    ALL_OBJ = []
    sc = spec.get("scenes") or []
    lim = LIMITS[fmt]

    def obj_field(where, holder, key):
        v = holder.get(key)
        if v in (None, ""):
            return
        r, how = resolve(v, fluent, objects)
        if r is None:
            missing.append(v)
            sg = suggest(v, fluent, objects)
            errs.append(f"{where}: object '{v}' is not in the library; use a library name"
                        + (f" such as {', '.join(sg)}" if sg else " (or a blob_<colour> with a label)"))
        elif r != v:
            holder[key] = r
            fixes.append(f"{where}: '{v}' -> '{r}' ({how})")

    def text_field(where, v, n):
        if isinstance(v, str) and len(v) > n:
            errs.append(f"{where}: '{v}' is {len(v)} characters, max {n}")

    sample = bool(spec.get("sample"))   # a style sample: a cut of a video, not a whole upload (length/hook/outro rules off)
    if not sample and not lim["scenes"][0] <= len(sc) <= lim["scenes"][1]:
        errs.append(f"need {lim['scenes'][0]}-{lim['scenes'][1]} scenes, got {len(sc)}")
    if not sample and sc and sc[0].get("template") != "hook":
        errs.append("scene 1 must use the hook template")
    if not sample and sc and sc[-1].get("template") != "outro":
        errs.append("the last scene must use the outro template")
    if fmt == "short" and not sample and sc:
        errs += first_second(sc[0])
    total_words = 0
    for i, s in enumerate(sc, 1):
        w = f"scene {i}"
        tp = s.get("template")
        if tp not in T:
            errs.append(f"{w}: unknown template '{tp}' (use one of {', '.join(T)})")
            continue
        nar = s.get("narration", "")
        nw = len(nar.split())
        total_words += nw
        if not nar:
            errs.append(f"{w}: narration is empty")
        if nw > 34:
            errs.append(f"{w}: narration has {nw} words, max 34 per scene (split the scene)")
        fields = T[tp]["fields"]
        for k in s:
            if k not in fields and k not in ("template", "narration", "source", "chapter", "notes", "shots", "pan", "panscale"):
                errs.append(f"{w}: field '{k}' is not used by template {tp}")
        for k, typ in fields.items():
            v = s.get(k)
            if typ == "object":
                obj_field(f"{w}.{k}", s, k)
            elif typ == "bg" and v and v not in cat["backgrounds"]:
                errs.append(f"{w}: background '{v}' unknown (use one of {', '.join(cat['backgrounds'])})")
            elif typ == "lines":
                if not v or not isinstance(v, list) or len(v) > 2:
                    errs.append(f"{w}: {k} must be 1-2 short lines")
                else:
                    for ln in v:
                        text_field(f"{w}.{k}", ln, TITLE_CHARS)
            elif typ == "moods" and v:
                for m in (v if isinstance(v, list) else [v]):
                    if m not in cat["moods"]:
                        errs.append(f"{w}: mood '{m}' unknown (use {', '.join(cat['moods'])})")
            elif typ == "move" and v and v not in cat["moves"]:
                errs.append(f"{w}: move '{v}' unknown (use {', '.join(cat['moves'])})")
            elif typ == "reaction" and v and v not in cat["reactions"]:
                errs.append(f"{w}: reaction '{v}' unknown (use {', '.join(cat['reactions'])})")
            elif typ in ("groups", "items") and v:
                for j, g in enumerate(v):
                    obj_field(f"{w}.{k}[{j}]", g, "object")
                    text_field(f"{w}.{k}[{j}].label", g.get("label"), LABEL_CHARS)
            elif typ in ("side", "note") and v:
                obj_field(f"{w}.{k}", v, "object")
                obj_field(f"{w}.{k}.particle", v, "particle")
                text_field(f"{w}.{k}.label", v.get("label"), 12)
                text_field(f"{w}.{k}.text", v.get("text"), 20)
                text_field(f"{w}.{k}.sub", v.get("sub"), 30)
            elif typ == "text" and v:
                text_field(f"{w}.{k}", v, LABEL_CHARS + 4)
        # a picture must not contradict its own label ("blue light" drawn as a yellow blob)
        COLS = ("red", "orange", "yellow", "green", "blue", "purple", "pink", "white", "brown", "teal", "violet", "black")
        def walk(x):
            if isinstance(x, dict):
                o, lab = str(x.get("object") or ""), str(x.get("label") or "").lower()
                said = [c for c in COLS if re.search(rf"\b{c}\b", lab)]
                have = [c for c in COLS if re.search(rf"(^|_){c}(_|$)", o)]
                if said and have and not set(said) & set(have):
                    errs.append(f"{w}: '{o}' is {have[0]} but its label says '{lab}'; pick blob_{said[0]} or a {said[0]} object")
                for v in x.values():
                    walk(v)
            elif isinstance(x, list):
                for v in x:
                    walk(v)
        walk(s)
        def objs(x):
            if isinstance(x, dict):
                for k, v in x.items():
                    if k in ("object", "hero", "part", "tool", "from", "to", "traveler", "incoming", "particle") and isinstance(v, str):
                        ALL_OBJ.append(v)
                    else:
                        objs(v)
            elif isinstance(x, list):
                for v in x:
                    objs(v)
        objs(s)
        needs = [k for k, typ in fields.items() if typ in ("object", "lines") and k not in ("to",)]
        for k in needs:
            if not s.get(k):
                errs.append(f"{w}: template {tp} needs '{k}'")
        if tp not in ("hook", "question", "outro"):
            if not s.get("chapter"):
                errs.append(f"{w}: add a chapter name (max {CHAPTER_CHARS} chars, UPPERCASE)")
            text_field(f"{w}.chapter", s.get("chapter"), CHAPTER_CHARS)
        if tp == "process" and not 2 <= len(s.get("steps") or []) <= 3:
            errs.append(f"{w}: process needs 2-3 steps")
        if tp in ("scale", "timeline") and not 2 <= len(s.get("items") or []) <= (3 if tp == "scale" else 4):
            errs.append(f"{w}: {tp} needs 2-{3 if tp == 'scale' else 4} items")
        if tp == "myth":
            text_field(f"{w}.myth", s.get("myth"), 26)
            text_field(f"{w}.fact", s.get("fact"), 26)
        if tp == "inside" and not 1 <= len(s.get("groups") or []) <= 2:
            errs.append(f"{w}: inside needs 1-2 groups")
    secs = total_words / WORDS_PER_SEC + 3.5
    if not sample and not lim["secs"][0] <= secs <= lim["secs"][1]:
        errs.append(f"narration is {total_words} words (~{secs:.0f} s); aim for {int((lim['secs'][0] - 3.5) * WORDS_PER_SEC)}-{int((lim['secs'][1] - 3.5) * WORDS_PER_SEC)} words")
    # every number that is said must come from a claim with a source
    claims = spec.get("claims") or []
    claim_nums = set()
    for c in claims:
        claim_nums |= numbers_in(c.get("claim", ""))
        if not c.get("source"):
            errs.append(f"claim '{c.get('claim', '')[:40]}' has no source")
        if not (c.get("url") or "").startswith("http") and not re.search(r"10\.\d{4,9}/", c.get("url") or ""):
            errs.append(f"claim '{c.get('claim', '')[:40]}' needs a url or DOI of the source")
    for i, s in enumerate(sc, 1):
        shown = [s.get("value")] + [it.get("value") for it in (s.get("items") or []) if s.get("template") == "scale"] + [ (s.get("counter") or {}).get("to"), (s.get("timer") or {}).get("to"),
                 (s.get("left") or {}).get("value"), (s.get("right") or {}).get("value")]
        if s.get("template") == "timeline":
            shown += [it.get("value") for it in (s.get("items") or [])]   # 'from' is only animation
        screen = " ".join(s.get("title") or []) + " " + json.dumps({k: v for k, v in s.items() if k in ("groups", "steps", "helpers", "note", "left", "right", "myth", "fact")})
        screen = re.sub(r'"(object|count|good|from|value|unit)": [^,}]+', "", screen)   # names and animation values are not claims
        said = numbers_in(s.get("narration", "")) | numbers_in(screen) | set().union(*[numbers_in(str(v)) for v in shown if v not in (None, "")])
        scene_nums = set().union(*[numbers_in(c.get("claim", "")) for c in claims if c.get("scene") == i]) if claims else set()
        said -= {float(n) for n in range(0, 11)} - scene_nums   # small counting words ("two pans") are fine unless this scene's claim uses them
        def backed(n):
            # a rounded figure is fine ("19 g" for 19.35 g, "1.3" for 1.29), within 5% of a claimed number
            if any(abs(abs(x - y) - n) < 1e-9 for x in claim_nums for y in claim_nums if x != y):
                return True   # a simple difference of two claimed figures ("60 degrees above boiling")
            return n in claim_nums or any(c and abs(n - c) <= 0.05 * abs(c) and len(f"{n:g}".replace(".", "")) <= len(f"{c:g}".replace(".", "")) for c in claim_nums)
        unbacked = sorted(n for n in said if not backed(n))
        if unbacked:
            errs.append(f"scene {i}: number(s) {', '.join(f'{n:g}' for n in unbacked)} not in any claim; add the claim with its source or drop the number")
        if said and not s.get("source") and s.get("template") not in ("hook", "outro", "question"):
            errs.append(f"scene {i}: states a number, so it needs a short on-screen 'source' (e.g. 'Nature, 2002')")
    if spec.get("music"):
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import sfx
        if spec["music"] not in sfx.STYLES:
            errs.append(f"music '{spec['music']}' unknown; use one of {', '.join(sfx.STYLES)}")
    yt = spec.get("youtube") or {}
    if not yt.get("title") or len(yt.get("title", "")) > 90:
        errs.append("youtube.title missing or over 90 characters")
    if not yt.get("description") and not sample:
        errs.append("youtube.description missing")
    # fake numbers: placeholder units or 0/1 values only there to fill a widget
    for i, s in enumerate(sc, 1):
        vals = []
        for side in ("left", "right"):
            if isinstance(s.get(side), dict):
                vals.append((s[side].get("value"), s[side].get("unit")))
        for it in (s.get("items") or []) if s.get("template") == "scale" else []:
            if isinstance(it, dict):
                vals.append((it.get("value"), it.get("unit")))
        tm = s.get("timer") or s.get("counter") or {}
        if isinstance(tm, dict) and tm.get("to") is not None:
            vals.append((tm.get("to"), tm.get("unit")))
        if s.get("template") == "number":
            vals.append((s.get("value"), s.get("unit")))
        for v, u in vals:
            if str(u or "").strip().lower() in ("stage", "stages", "step", "steps", "level", "levels", "points", "score", "molecules", "molecule", "particles", "atoms", "signals"):
                errs.append(f"scene {i}: unit '{u}' is a made-up measure; show a real measured number with its source, or use a template without numbers")
        nums = [v for v, _ in vals if isinstance(v, (int, float))]
        if nums and all(v in (0, 1) for v in nums) and len(nums) >= 2:
            errs.append(f"scene {i}: values {nums} are placeholders, not facts; use a template without numbers (e.g. process, reaction, myth)")
    for i, s in enumerate(sc, 1):
        tm = s.get("timer") or {}
        if isinstance(tm, dict) and tm.get("type", "count") == "count" and isinstance(tm.get("to"), (int, float)) \
                and tm["to"] <= 10 and float(tm["to"]) not in claim_nums and str(tm.get("unit", "")).strip().lower() not in ("s", "sec", "min", "%", "°c", "km", "m"):
            errs.append(f"scene {i}: the counter shows {tm['to']} {tm.get('unit', '')} with no source; counting made-up items is filler, drop the timer or use a sourced number")
        if isinstance(tm, dict) and tm.get("from") is not None and tm.get("from") == tm.get("to"):
            errs.append(f"scene {i}: the timer counts from {tm.get('from')} to the same value; a counter must show a real change, or drop it")
        if isinstance(tm, dict) and tm.get("type") == "stopwatch" and str(tm.get("unit", "sec")).strip().lower() not in ("s", "sec", "secs", "second", "seconds", "min", "mins", "minute", "minutes"):
            errs.append(f"scene {i}: a stopwatch can only count time, not '{tm.get('unit')}'; use type 'count' for other units")
    for i, s in enumerate(sc, 1):
        if s.get("template") == "scale":
            v = [abs(float(it.get("value"))) for it in (s.get("items") or []) if isinstance(it, dict) and isinstance(it.get("value"), (int, float)) and it.get("value")]
            if len(v) >= 2 and max(v) / min(v) > 50:
                errs.append(f"scene {i}: scale values differ more than 50x ({min(v):g} vs {max(v):g}), the small ones become invisible; use number or compare instead")
    # sensitive comparisons: no ranking of ethnic groups, nationalities or sexes
    ETH = r"\b(asian|african|european|caucasian|black people|white people|hispanic|latino|arab|indian people|chinese people|ethnic|ancestry)\b"
    # "race" alone is often a contest ("the race", "race to boil"); only flag it next to words about people
    RACE = r"\braces?\b(?=.*\b(people|human|skin|genetic|population|ancestr))|\b(people|human|skin|genetic|population|ancestr)\w*\b.*\braces?\b"
    for i, s in enumerate(sc, 1):
        blob = json.dumps(s).lower()
        # organization names ("European Commission", "European Aluminium Foil Association") are not about people
        blob = re.sub(r"\beuropean (commission|union|aluminium|aluminum|space|central|parliament|food|chemicals|medicines|environment)", "eu-org", blob)
        if re.search(ETH, blob) or re.search(RACE, blob):
            errs.append(f"scene {i}: compares ethnic groups or ancestry; Molipedia does not do that, explain the mechanism instead")
        L, R = s.get("left") or {}, s.get("right") or {}
        people = {"man", "woman", "person", "boy", "girl", "baby", "older_person", "older_man", "older_woman"}
        if s.get("template") == "compare" and L.get("object") in people and R.get("object") in people and (L.get("good") or R.get("good")):
            errs.append(f"scene {i}: do not mark one group of people as good and another as bad; set good to false on both or compare things instead")
    for c in claims:
        if re.search(ETH, (c.get("claim") or "").lower()) or re.search(RACE, (c.get("claim") or "").lower()):
            errs.append(f"claim '{c.get('claim', '')[:40]}' compares ethnic groups; drop it")
    # variety: one picture should not be the main character of almost every scene
    from collections import Counter
    lead = next((x.get("hero") for x in sc if x.get("template") == "hook"), None)
    common = Counter(o for o in ALL_OBJ if o != lead).most_common(1)   # the topic's own hero may appear often
    if common and common[0][1] >= max(6, 0.45 * len(ALL_OBJ)) and not common[0][0].startswith("blob_"):
        errs.append(f"'{common[0][0]}' appears {common[0][1]} times; show other things too (tools, places, causes, comparisons)")
    blobs = [o for o in ALL_OBJ if o.startswith("blob_")]
    if len(blobs) > 4 and len(blobs) > 0.4 * len(ALL_OBJ):
        errs.append(f"{len(blobs)} of {len(ALL_OBJ)} pictures are plain blobs; draw real things from the library "
                    "(the actual food, body part, animal, tool) and keep blobs for invisible stuff like molecules or light")
    return errs, fixes, sorted(set(missing)), {"words": total_words, "est_seconds": round(secs, 1)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("--format", default=None)
    ap.add_argument("--write")
    a = ap.parse_args()
    spec = json.load(open(a.spec))
    errs, fixes, missing, info = check(spec, a.format or spec.get("format", "short"))
    for f in fixes:
        print("FIXED ", f)
    for e in errs:
        print("PROBLEM", e)
    if missing:
        json.dump(missing, open(a.spec.replace(".json", ".missing_objects.json"), "w"), indent=1)
    print(f"{info['words']} words, about {info['est_seconds']} s; {len(errs)} problem(s), {len(fixes)} auto-fix(es)")
    if a.write:
        json.dump(spec, open(a.write, "w"), indent=1, ensure_ascii=False)
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
