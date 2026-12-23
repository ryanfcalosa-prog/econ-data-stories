"""Layout checks on the boxes measured by `node molikit/render.js ... --check`.

usage: python tools/check_layout.py layout_short.json
Problems: text outside the frame margins, text under the Shorts buttons / title bar (or the
player bar on 16:9), two text elements on top of each other, objects missing from the library.
"""
import json
import sys


def inter(a, b):
    x = max(0, min(a["x"] + a["w"], b["x"] + b["w"]) - max(a["x"], b["x"]))
    y = max(0, min(a["y"] + a["h"], b["y"] + b["h"]) - max(a["y"], b["y"]))
    return x * y


def check(rep):
    L = rep["layout"]
    probs = {}
    if rep.get("missing"):
        probs["missing"] = f"objects not in the library: {', '.join(rep['missing'])}"
    for smp in rep["samples"]:
        sc = smp["scene"] + 1
        bx = smp["boxes"]
        for b in bx:
            tag = f"scene {sc}: {b['k']} '{b['text'][:28]}'"
            m = L["text"]
            if b.get("pan") and (b["x"] < m["x0"] or b["x"] + b["w"] > m["x1"]):
                continue   # a panning camera carries this text across the frame; judge it when it is in view
            if b["x"] < m["x0"] - 2 or b["x"] + b["w"] > m["x1"] + 2 or b["y"] < m["y0"] - 2 or b["y"] + b["h"] > m["y1"] + 2:
                probs.setdefault(tag + " off", f"{tag} runs off the screen edge (x {b['x']:.0f}-{b['x'] + b['w']:.0f}, y {b['y']:.0f}-{b['y'] + b['h']:.0f})")
            for z in L["safe"]:
                a = inter(b, z)
                if a > 0.15 * b["w"] * b["h"] and b["k"] not in ("caption",):
                    probs.setdefault(tag + z["why"], f"{tag} sits under the {z['why']}")
        for i in range(len(bx)):
            for j in range(i + 1, len(bx)):
                a, b = bx[i], bx[j]
                if a["k"] == b["k"] and a["k"] in ("title", "caption"):
                    continue   # lines of the same block
                ov = inter(a, b)
                small = min(a["w"] * a["h"], b["w"] * b["h"])
                if small and ov > 0.2 * small:
                    key = f"scene {sc}: {a['k']}/{b['k']} '{a['text'][:18]}' x '{b['text'][:18]}'"
                    probs.setdefault(key, f"{key} overlap ({100 * ov / small:.0f}%) at {smp['t']} s")
    return list(probs.values())


if __name__ == "__main__":
    rep = json.load(open(sys.argv[1]))
    p = check(rep)
    for x in p:
        print("PROBLEM", x)
    print(f"layout {rep['format']}: {len(rep['samples'])} samples, {len(p)} problem(s)")
    sys.exit(1 if p else 0)
