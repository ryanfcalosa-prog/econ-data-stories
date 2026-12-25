"""Thumbnail for a stock video: one big number/phrase (max ~4 words), a small kicker, one emblem.

python tools/stock_thumb.py '<json spec>' out.png
spec: {"bg": "#14213d", "fg": "#f4efe6", "accent": "#e4572e", "big": "34 YEARS", "small": "JAPAN'S STOCK MARKET",
       "emblem": "flag_jp"}
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from PIL import Image, ImageDraw  # noqa: E402

from econpipe import motion as M  # noqa: E402


def hexc(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def make(spec: dict, out: Path):
    S = 2; W, H = 1280 * S, 720 * S
    bg, fg, ac = hexc(spec.get("bg", "#14213d")), hexc(spec.get("fg", "#f4efe6")), hexc(spec.get("accent", "#e4572e"))
    img = Image.new("RGB", (W, H), bg); d = ImageDraw.Draw(img)
    M.set_theme(sum(bg) < 300)
    cx, cy, r = int(W * 0.76), int(H * 0.5), int(H * 0.36)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=M.mixc(bg, fg, 0.10))
    if spec.get("emblem"): M.emblem(d, spec["emblem"], (cx, cy), int(r * 0.5))
    M.set_theme(False)
    d.text((70 * S, 150 * S), spec.get("small", ""), font=M.F("Inter-Bold", 40 * S), fill=fg, anchor="ls")
    words = spec["big"].split()
    lines = [" ".join(words[:2]), " ".join(words[2:])] if len(words) > 2 else [spec["big"]]
    size = 230 * S
    while max(d.textlength(l, font=M.F("InterDisplay-Black", size)) for l in lines) > W * 0.5 and size > 80: size -= 6 * S
    y = H * 0.52 - (len(lines) - 1) * size * 0.5
    for l in lines:
        d.text((64 * S, y), l, font=M.F("InterDisplay-Black", size), fill=ac, anchor="lm"); y += size * 0.98
    d.rectangle((0, H - 16 * S, W, H), fill=ac)
    img.resize((1280, 720), Image.LANCZOS).save(out)


if __name__ == "__main__":
    make(json.loads(sys.argv[1]), Path(sys.argv[2]))
