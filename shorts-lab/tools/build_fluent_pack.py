"""Build the molikit object pack from Microsoft Fluent Emoji (MIT license, free for commercial use).

usage: python tools/build_fluent_pack.py [--src DIR] [--out molikit/assets]

Without --src it downloads the pinned commit from GitHub (codeload, ~40 MB, only the Color SVGs
are kept). Output:
  molikit/assets/fluent_pack.json   name -> {vb, body, group, keywords, face}   (~10 MB, not in git)
  molikit/assets/fluent_index.json  name -> {group, keywords, face}            (small, in git;
                                    used by the spec checker and the Muse prompt)
Gradient/filter ids inside each SVG are prefixed so hundreds of emoji can live in one page.
"face": the emoji already has its own face (animals, sun with face...) so molikit adds none.
"""
import argparse
import io
import json
import os
import re
import tarfile
import urllib.request

COMMIT = "1ffb34c752ecf5d402f04cfb4b392c77f57c54bc"   # microsoft/fluentui-emoji main, 2026-12
URL = f"https://codeload.github.com/microsoft/fluentui-emoji/tar.gz/{COMMIT}"

KEEP_GROUPS = {"Food & Drink", "Animals & Nature", "Objects", "Travel & Places", "Activities", "Symbols"}
# from "People & Body" only body parts (default skin tone) are useful as story objects
BODY = {"ear", "nose", "eye", "eyes", "tongue", "mouth", "brain", "anatomical heart", "lungs", "tooth",
        "bone", "foot", "leg", "flexed biceps", "raised hand", "waving hand", "thumbs up",
        "index pointing up", "oncoming fist", "open hands", "palms up together", "footprints",
        "baby", "person", "man", "woman", "biting lip"}
SMILEYS = {"red heart", "broken heart", "fire", "collision", "dizzy", "sweat droplets", "dashing away",
           "zzz", "hundred points", "speech balloon", "thought balloon", "anger symbol", "hole",
           "pile of poo", "robot", "ghost", "alien", "skull", "exploding head", "sneezing face",
           "hot face", "cold face", "nauseated face", "yawning face", "sleeping face", "thinking face",
           "face with open mouth", "astonished face", "loudly crying face", "smiling face with sunglasses"}
SKIP_GROUPS_WORDS = ("flag", "keycap", "family", "couple", "kiss")
NO_FACE = {"microbe", "dna", "bubbles", "honeybee", "lady beetle", "snail", "lizard", "spider web"}
PLANT = ("flower", "plant", "tree", "leaf", "leaves", "herb", "cactus", "blossom", "rose", "tulip",
         "hibiscus", "sunflower", "bouquet", "shamrock", "clover", "seedling", "lotus", "coral",
         "rice", "maple", "wood", "rock", "nest", "feather")


def slug(name):
    return re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")


def prefix_ids(svg, p):
    ids = set(re.findall(r'id="([^"]+)"', svg))
    for i in sorted(ids, key=len, reverse=True):
        svg = svg.replace(f'id="{i}"', f'id="{p}{i}"').replace(f"url(#{i})", f"url(#{p}{i})") \
                 .replace(f'href="#{i}"', f'href="#{p}{i}"')
    return svg


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", help="extracted fluentui-emoji/assets folder (skip download)")
    ap.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "..", "molikit", "assets"))
    a = ap.parse_args()
    files = {}   # folder -> {name: text}
    if a.src:
        for root, _, fs in os.walk(a.src):
            for f in fs:
                if f.endswith(".svg") or f == "metadata.json":
                    rel = os.path.relpath(os.path.join(root, f), a.src)
                    files[rel] = open(os.path.join(root, f), encoding="utf-8").read()
    else:
        print("downloading", URL)
        data = urllib.request.urlopen(URL, timeout=300).read()
        with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as tf:
            for m in tf.getmembers():
                n = m.name.split("/assets/", 1)
                if len(n) == 2 and m.isfile() and ("/Color/" in n[1] or n[1].endswith("metadata.json")):
                    files[n[1]] = tf.extractfile(m).read().decode("utf-8")
    folders = sorted({k.split("/")[0] for k in files})
    pack, index = {}, {}
    for i, fo in enumerate(folders):
        meta = json.loads(files.get(f"{fo}/metadata.json", "{}") or "{}")
        name = (meta.get("cldr") or fo).lower()
        group = meta.get("group", "")
        if any(w in name for w in SKIP_GROUPS_WORDS):
            continue
        if not (group in KEEP_GROUPS or (group == "People & Body" and name in BODY)
                or (group == "Smileys & Emotion" and name in SMILEYS)):
            continue
        svgs = [k for k in files if k.startswith(fo + "/") and "/Color/" in k and k.endswith(".svg")]
        if not svgs:
            continue
        svgs.sort(key=lambda k: (0 if "/Default/" in k else 1, k))   # default skin tone first
        svg = files[svgs[0]]
        m = re.search(r'viewBox="([^"]+)"', svg)
        body = re.sub(r"^.*?<svg[^>]*>|</svg>\s*$", "", svg.strip(), flags=re.S)
        sl = slug(name)
        root = re.search(r"<svg([^>]*)>", svg).group(1)
        fill = re.search(r'\sfill="([^"]+)"', root)
        # the root's fill="none" must be kept, or unfilled helper shapes render black
        body = f'<g fill="{fill.group(1) if fill else "black"}">' + prefix_ids(body, f"e{i}_") + "</g>"
        kw = sorted({k.lower() for k in meta.get("keywords", [])} - {name})
        has_face = ((group == "Smileys & Emotion" and "face" in name)
                    or name in {"robot", "ghost", "alien", "skull", "baby", "person", "man", "woman", "eye", "eyes",
                                "mouth", "biting lip", "footprints"}
                    or (group == "Animals & Nature" and not any(w in name for w in PLANT))
                    or "with face" in name) and name not in NO_FACE
        pack[sl] = {"vb": m.group(1) if m else "0 0 32 32", "body": body, "group": group,
                    "keywords": kw, "face": has_face}
        index[sl] = {"group": group, "keywords": kw, "face": has_face}
    os.makedirs(a.out, exist_ok=True)
    json.dump(pack, open(os.path.join(a.out, "fluent_pack.json"), "w"), separators=(",", ":"))
    json.dump({"source": "Microsoft Fluent Emoji (MIT)", "commit": COMMIT, "items": index},
              open(os.path.join(a.out, "fluent_index.json"), "w"), indent=0, sort_keys=True)
    print(f"{len(pack)} objects -> {a.out}")


if __name__ == "__main__":
    main()
