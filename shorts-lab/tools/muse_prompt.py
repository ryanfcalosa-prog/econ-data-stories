"""Builds the Muse prompt from the guide, the live catalog (templates, backgrounds, objects) and the
onion example, so the model only ever sees what the renderer can draw."""
import json
import os

LAB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MK = os.path.join(LAB, "molikit")


def library_text():
    cat = json.load(open(os.path.join(MK, "catalog.json")))
    idx_p = os.path.join(MK, "assets", "fluent_index.json")
    fluent = json.load(open(idx_p))["items"] if os.path.exists(idx_p) else {}
    out = ["SCENE TEMPLATES (field: type):"]
    for k, v in cat["templates"].items():
        if v.get("custom"):      # topic-pack scenes are drawn for one topic; Muse does not use them
            continue
        f = ", ".join(f"{n}: {t}" for n, t in v["fields"].items())
        out.append(f'- "{k}": {v["desc"]}\n    fields: {f}')
    out.append("FIELD TYPES: " + "; ".join(f"{k} = {v}" for k, v in cat["field_types"].items()))
    out.append("Every scene also has: narration (spoken text), chapter (numbered templates), source (short, when it states a number).")
    out.append("BACKGROUNDS: " + "; ".join(f"{k} ({v})" for k, v in cat["backgrounds"].items()))
    out.append("MOODS: " + ", ".join(cat["moods"]) + ".  MOVES: " + ", ".join(cat["moves"]) + ".  REACTIONS: " + ", ".join(cat["reactions"]))
    out.append("OBJECTS drawn specially: " + "; ".join(f"{k} ({v})" for k, v in cat["native_objects"].items()))
    groups = {}
    for k, v in sorted(fluent.items()):
        groups.setdefault(v["group"], []).append(k)
    out.append("OBJECTS from the picture library (use the exact name):")
    for g, names in groups.items():
        out.append(f"  {g}: " + ", ".join(names))
    return "\n".join(out)


def messages(topic, fmt="short", avoid=""):
    guide = open(os.path.join(MK, "GUIDE_MUSE.md")).read()
    example = json.load(open(os.path.join(LAB, "episodes", "onion_molikit.json")))
    system = guide + "\n\n" + library_text() + "\n\nEXAMPLE (a finished, approved Short):\n" + json.dumps(example, ensure_ascii=False)
    if fmt == "long":
        system += ("\n\nLONG VIDEO MODE (16:9, 8-10 minutes): one big theme answered through 5-8 everyday questions. "
                   "Each question is a part: a hook-like opening scene (template question), its own numbered chapters, "
                   "and a one-line wrap. 1,200-1,500 words, 25-80 scenes, one outro at the very end.")
    ask = (f"Write the {'Short' if fmt == 'short' else 'long video'} about: {topic}." if topic else
           "Choose ONE everyday curious question yourself (food, body, home, weather, animals, gadgets).")
    if avoid:
        ask += f" Do not use these topics: {avoid}."
    if fmt == "short":
        # a different suggested shape every run, so scripts do not copy the example's scene order
        import random
        mid = ["inside", "action", "process", "journey", "reaction", "compare", "number", "myth", "scale", "question"]   # timeline only when the history IS the answer
        random.shuffle(mid)
        shape = ["hook"] + mid[:random.randint(5, 7)] + ["outro"]
        ask += (" Suggested scene order for THIS video (change it only if the story needs it, and do NOT copy the example's order): "
                + " -> ".join(shape) + ".")
    ask += f' Use "format": "{fmt}". Answer with the JSON object only.'
    return [{"role": "system", "content": system}, {"role": "user", "content": ask}]


if __name__ == "__main__":
    m = messages("Why do cats purr?")
    print(m[0]["content"][:3000])
    print(f"... system prompt {len(m[0]['content'])} chars")
