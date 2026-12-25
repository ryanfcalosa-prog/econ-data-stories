"""Thumbnails v2 for live Median World videos (viewer review, 25 Dec 2026).

One idea per thumbnail: big country silhouette(s), ONE number that matches the title, <= 4 words,
and a different background colour per video. Run locally (needs Inter Black):
    python tools/retitle/make_thumbs.py tools/retitle/20261225.json tools/retitle/thumbs
"""
import json, math, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
GEO = json.loads((ROOT / "econpipe/data/world110m.json").read_text())
FONT = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
FONT_B = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
W, H, S = 1280, 720, 2  # draw at 2x, downsample
COL = {"green": (46, 204, 113), "red": (255, 92, 72), "gold": (255, 200, 60), "white": (250, 247, 240),
       "blue": (90, 170, 255)}


def font(path, size):
    return ImageFont.truetype(path, size * S)


def shape(iso, box):
    """Polygons of iso fitted into box (x0, y0, x1, y1), keeping aspect (equirectangular, cos lat)."""
    polys = GEO[iso]
    big = max(polys, key=len)
    lat0 = sum(p[1] for p in big) / len(big)
    k = math.cos(math.radians(lat0))
    pts = [(p[0] * k, -p[1]) for poly in polys for p in poly]
    # drop far-away islands: keep polygons whose centre is near the main one
    cx = sum(p[0] for p in big) / len(big) * k; cy = -lat0
    keep = [poly for poly in polys
            if abs(sum(p[0] for p in poly) / len(poly) * k - cx) < 25 and abs(-sum(p[1] for p in poly) / len(poly) - cy) < 20]
    pts = [(p[0] * k, -p[1]) for poly in keep for p in poly]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    sx, sy = (box[2] - box[0]) / (max(xs) - min(xs)), (box[3] - box[1]) / (max(ys) - min(ys))
    sc = min(sx, sy)
    ox = box[0] + ((box[2] - box[0]) - (max(xs) - min(xs)) * sc) / 2
    oy = box[1] + ((box[3] - box[1]) - (max(ys) - min(ys)) * sc) / 2
    return [[(ox + (p[0] * k - min(xs)) * sc, oy + (-p[1] - min(ys)) * sc) for p in poly] for poly in keep]


def text_fit(d, txt, path, size, maxw):
    while size > 20:
        f = font(path, size)
        if d.textlength(txt, font=f) <= maxw * S:
            return f
        size -= 4
    return font(path, size)


def make(spec, out):
    bg = tuple(spec["bg"])
    im = Image.new("RGB", (W * S, H * S), bg)
    d = ImageDraw.Draw(im)
    # headline (max 2 lines) top-left
    y = 60 * S
    for line in spec["headline"]:
        f = text_fit(d, line, FONT, 104, 560)
        d.text((60 * S, y), line, font=f, fill=COL["white"])
        y += int(f.size * 1.08)
    if spec.get("sub"):
        d.text((62 * S, y + 14 * S), spec["sub"], font=font(FONT_B, 34), fill=(*COL["white"][:3],))
    # countries on the right (1 or 2), each with its number
    cs = spec["countries"]
    n = len(cs)
    area = (640, 50, 1250, 470)
    cw = (area[2] - area[0]) / n
    for i, c in enumerate(cs):
        box = (int((area[0] + i * cw + 8) * S), area[1] * S, int((area[0] + (i + 1) * cw - 8) * S), area[3] * S)
        for poly in shape(c["iso"], box):
            if len(poly) > 2:
                d.polygon(poly, fill=COL[c["color"]])
        f = text_fit(d, c["value"], FONT, 120 if n == 1 else 92, cw - 20)
        tw = d.textlength(c["value"], font=f)
        cx = (area[0] + i * cw + cw / 2) * S
        d.text((cx - tw / 2, 478 * S), c["value"], font=f, fill=COL[c["color"]])
        if c.get("label"):
            fl = font(FONT_B, 30)
            lw = d.textlength(c["label"], font=fl)
            d.text((cx - lw / 2, 478 * S + f.size * 1.08), c["label"], font=fl, fill=COL["white"])
    # brand bottom-left (bottom-right stays clear for the duration badge)
    d.text((62 * S, 650 * S), "MEDIAN WORLD", font=font(FONT_B, 26), fill=tuple(int(v * 0.55 + 255 * 0.45) for v in bg))
    im.resize((W, H), Image.LANCZOS).save(out, quality=92)


if __name__ == "__main__":
    items = json.loads(Path(sys.argv[1]).read_text())["videos"]
    outdir = Path(sys.argv[2]); outdir.mkdir(parents=True, exist_ok=True)
    for it in items:
        if it.get("thumb"):
            make(it["thumb"], outdir / f"{it['id']}.jpg")
            print("made", it["id"])
