"""Motion-graphics renderer for the faster Median World style (trial, Dec 2026).

A story is a list of scenes. Each scene has a `type` (one of TEMPLATES below), its
`narration`, an optional `source` line and `chapter`, plus template parameters. Any
parameter ending in `_cue` (or an item's `cue`) is a phrase from the narration: the
element appears when the narrator reaches it, so visuals change every few seconds.

Rendering is plain PIL frames piped to ffmpeg (CPU only, ~1 min per 80 s of video on 4 cores).
"""
from __future__ import annotations

import hashlib
import json
import math
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from .config import ROOT

W, H, FPS = 1920, 1080, 30
BG = (244, 239, 230); NAVY = (20, 33, 61); RED = (228, 87, 46); GREY = (118, 118, 118)
LAND = (226, 218, 203); EDGE = (205, 196, 180); GREEN = (22, 155, 98); ORANGE = (255, 136, 62)
WHITE = (255, 255, 255); SOFT = (190, 200, 220)
COLORS = dict(navy=NAVY, red=RED, grey=(150, 150, 150), green=GREEN, orange=ORANGE)

DATA = Path(__file__).parent / "data"
INTER = Path("/usr/share/fonts/opentype/inter")
_fc: dict = {}


def F(name: str, size: int):
    key = (name, size)
    if key not in _fc:
        if name == "serif":
            path = DATA / "fonts" / "DMSerifDisplay-Regular.ttf"
        else:
            path = INTER / f"{name}.otf"
            if not path.exists():
                path = "DejaVuSans-Bold.ttf" if any(w in name for w in ("Bold", "Black", "Semi")) else "DejaVuSans.ttf"
        _fc[key] = ImageFont.truetype(str(path), size)
    return _fc[key]


# ---------- easing ----------
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def eo(x): x = clamp(x); return 1 - (1 - x) ** 3
def eio(x): x = clamp(x); return 3 * x * x - 2 * x * x * x
def back(x):
    x = clamp(x); c = 1.70158
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def lerp(a, b, t): return a + (b - a) * t
def mixc(c1, c2, t): t = clamp(t); return tuple(int(lerp(a, b, t)) for a, b in zip(c1, c2))


# ---------- drawing helpers ----------
def spaced(d, xy, s, font, fill, track=4, anchor="l"):
    x, y = xy
    total = sum(d.textlength(c, font=font) + track for c in s) - track
    if anchor == "m": x -= total / 2
    elif anchor == "r": x -= total
    for c in s:
        d.text((x, y), c, font=font, fill=fill, anchor="lm"); x += d.textlength(c, font=font) + track


def fade_text(d, xy, s, font, fill, anchor="la", a=1.0, base=None):
    if a > 0: d.text(xy, s, font=font, fill=mixc(BG if base is None else base, fill, a), anchor=anchor)


def wrap(d, s, font, width):
    words, lines, cur = s.split(), [], ""
    for w in words:
        t = f"{cur} {w}".strip()
        if d.textlength(t, font=font) > width and cur: lines.append(cur); cur = w
        else: cur = t
    return lines + ([cur] if cur else [])


def rrect(d, box, r, fill=None, outline=None, width=1):
    x0, y0, x1, y1 = box
    if x1 - x0 < 2 * r or y1 - y0 < 2 * r: r = max(0, int(min(x1 - x0, y1 - y0) / 2) - 1)
    if x1 <= x0 or y1 <= y0: return
    d.rounded_rectangle(box, r, fill=fill, outline=outline, width=width)


def paste_alpha(img, layer, pos, alpha=1.0):
    if alpha <= 0: return
    if alpha < 1:
        layer = layer.copy(); layer.putalpha(layer.getchannel("A").point(lambda v: int(v * alpha)))
    img.paste(layer, (int(pos[0]), int(pos[1])), layer)


def arc_point(p0, p1, u, lift=180):
    return lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) - math.sin(math.pi * u) * lift


# ---------- icons (centre c, half-size s) ----------
def icon(d, kind, c, s, col=None, bg=None):
    col = NAVY if col is None else col; bg = BG if bg is None else bg
    if s < 6: return
    x, y = c
    if kind in ("house", "bank", "people", "yen", "dollar", "island", "burger") or kind.startswith("flag_"):
        return emblem(d, kind, c, s)
    if kind == "box":
        d.rounded_rectangle((x - s, y - s, x + s, y + s), max(2, s // 5), fill=col)
        d.line((x - s, y - s * 0.3, x + s, y - s * 0.3), fill=bg, width=max(2, s // 8))
    elif kind == "coin":
        d.ellipse((x - s, y - s, x + s, y + s), fill=ORANGE if col == NAVY else col, outline=(200, 100, 40), width=max(2, s // 7))
        d.text((x, y + 1), "$", font=F("Inter-Bold", int(s * 1.2)), fill=WHITE, anchor="mm")
    elif kind == "doc":
        d.polygon([(x - s * .75, y - s), (x + s * .4, y - s), (x + s * .75, y - s * .65), (x + s * .75, y + s), (x - s * .75, y + s)], fill=col)
        for k in range(3):
            yy = y - s * .4 + k * s * .4; d.line((x - s * .45, yy, x + s * .45, yy), fill=bg, width=max(2, s // 9))
    elif kind == "plane":
        pts = [(1.0, 0), (0.25, 0.12), (-0.1, 0.75), (-0.28, 0.75), (-0.08, 0.12), (-0.7, 0.1), (-0.85, 0.35),
               (-0.98, 0.35), (-0.9, 0), (-0.98, -0.35), (-0.85, -0.35), (-0.7, -0.1), (-0.08, -0.12),
               (-0.28, -0.75), (-0.1, -0.75), (0.25, -0.12)]
        a = -0.35; ca, sa = math.cos(a), math.sin(a)
        d.polygon([(x + s * (px * ca - py * sa), y + s * (px * sa + py * ca)) for px, py in pts], fill=col)
    elif kind == "tower":
        for i, (dx, h) in enumerate(((-0.95, 1.3), (-0.25, 1.9), (0.45, 1.1))):
            x0 = x + dx * s; d.rectangle((x0, y + s - h * s, x0 + 0.55 * s, y + s), fill=col)
    elif kind == "magnifier":
        r = s * 0.62; d.ellipse((x - s, y - s, x - s + 2 * r, y - s + 2 * r), outline=col, width=max(4, s // 6))
        d.line((x - s + 1.7 * r, y - s + 1.7 * r, x + s, y + s), fill=col, width=max(6, s // 4))
    elif kind == "route":
        p = [(x - s, y + s * .5), (x - s * .3, y - s * .5), (x + s * .3, y + s * .5), (x + s, y - s * .5)]
        d.line(p, fill=col, width=max(4, s // 6), joint="curve")
        for q in (p[0], p[-1]): d.ellipse((q[0] - s * .18, q[1] - s * .18, q[0] + s * .18, q[1] + s * .18), fill=RED)
    elif kind == "chart_up":
        d.line((x - s, y + s, x + s, y + s), fill=col, width=max(3, s // 10))
        d.line([(x - s, y + s * .6), (x - s * .3, y + s * .2), (x + s * .1, y + s * .4), (x + s, y - s)], fill=RED, width=max(5, s // 6), joint="curve")
    elif kind == "ruler":
        d.rectangle((x - s, y - s * .3, x + s, y + s * .3), fill=col)
        for k in range(9):
            xx = x - s + (k + 0.5) * 2 * s / 9; d.line((xx, y - s * .3, xx, y - s * (.05 if k % 2 else -.1)), fill=bg, width=3)
    elif kind == "scale":
        d.line((x, y - s, x, y + s), fill=col, width=max(4, s // 7)); d.line((x - s, y - s * .6, x + s, y - s * .6), fill=col, width=max(4, s // 7))
        for sx in (-1, 1):
            d.pieslice((x + sx * s - s * .45, y - s * .3, x + sx * s + s * .45, y + s * .5), 0, 180, fill=col)
        d.rectangle((x - s * .5, y + s * .9, x + s * .5, y + s), fill=col)


def emblem(d, kind, c, s):
    """Large picture for the empty half of a big-number scene. Flags are simple geometric ones."""
    if s < 6: return
    x, y = c
    if kind == "flag_nr":
        w, h = s * 1.5, s
        d.rounded_rectangle((x - w, y - h, x + w, y + h), 18, fill=(0, 43, 127))
        d.rectangle((x - w, y - h * .08, x + w, y + h * .08), fill=(255, 196, 37))
        sx, sy, R = x - w * .55, y + h * .5, h * .28
        d.polygon([(sx + (R if k % 2 == 0 else R * .45) * math.cos(math.pi * k / 12 - math.pi / 2),
                    sy + (R if k % 2 == 0 else R * .45) * math.sin(math.pi * k / 12 - math.pi / 2)) for k in range(24)], fill=WHITE)
        return
    if kind == "flag_ch":
        d.rounded_rectangle((x - s, y - s, x + s, y + s), 18, fill=(213, 43, 30))
        a, b = s * .62, s * .2
        d.rectangle((x - b, y - a, x + b, y + a), fill=WHITE); d.rectangle((x - a, y - b, x + a, y + b), fill=WHITE)
        return
    if kind == "burger":
        bun, dark_bun = (226, 160, 74), (196, 128, 52)
        d.chord((x - s, y - s * .95, x + s, y + s * .45), 180, 360, fill=bun)            # top bun
        for k in range(5): sx = x - s * .55 + k * s * .27; d.ellipse((sx, y - s * .7, sx + s * .09, y - s * .62), fill=(250, 232, 190))
        d.rounded_rectangle((x - s * 1.05, y - s * .3, x + s * 1.05, y - s * .12), int(s * .09), fill=GREEN)   # lettuce
        d.rounded_rectangle((x - s * .95, y - s * .14, x + s * .95, y + s * .12), int(s * .12), fill=(242, 190, 50))  # cheese
        d.rounded_rectangle((x - s, y + s * .08, x + s, y + s * .36), int(s * .14), fill=(110, 62, 40))   # patty
        d.rounded_rectangle((x - s, y + s * .38, x + s, y + s * .7), int(s * .16), fill=dark_bun)          # bottom bun
        return
    if kind.startswith("flag_"):
        w, h = s * 1.5, s
        code = kind[5:]
        d.rounded_rectangle((x - w, y - h, x + w, y + h), 18, fill=WHITE, outline=EDGE, width=4)
        if code == "jp": d.ellipse((x - h * .6, y - h * .6, x + h * .6, y + h * .6), fill=(188, 0, 45))
        elif code == "sg":
            d.rounded_rectangle((x - w, y - h, x + w, y), 18, fill=(237, 41, 57)); d.rectangle((x - w, y - h * .5, x + w, y), fill=(237, 41, 57))
            cx, cy, R = x - w * .55, y - h * .5, h * .32
            d.ellipse((cx - R, cy - R, cx + R, cy + R), fill=WHITE)
            d.ellipse((cx - R * .55, cy - R * .9, cx + R * 1.25, cy + R * .9), fill=(237, 41, 57))
            for k in range(5):
                a = -math.pi / 2 + k * 2 * math.pi / 5; sx, sy = x - w * .25 + math.cos(a) * h * .2, cy + math.sin(a) * h * .2
                d.ellipse((sx - h * .05, sy - h * .05, sx + h * .05, sy + h * .05), fill=WHITE)
        elif code == "pl":
            d.rounded_rectangle((x - w, y, x + w, y + h), 18, fill=(220, 20, 60)); d.rectangle((x - w, y, x + w, y + h * .5), fill=(220, 20, 60))
        elif code == "us":
            for k in range(7): d.rectangle((x - w, y - h + k * 2 * h / 6.5, x + w, y - h + k * 2 * h / 6.5 + h / 6.5), fill=(178, 34, 52))
            d.rectangle((x - w, y - h, x, y), fill=(60, 59, 110))
        return
    if kind == "island":
        d.ellipse((x - s * 1.4, y + s * .35, x + s * 1.4, y + s * .75), fill=(120, 170, 220))
        d.polygon([(x - s * 1.1, y + s * .5), (x - s * .7, y - s * .1), (x - s * .2, y - s * .35), (x + s * .5, y - s * .3),
                   (x + s, y), (x + s * 1.15, y + s * .5)], fill=(214, 190, 140))
        d.polygon([(x - s * .6, y - s * .05), (x - s * .15, y - s * .3), (x + s * .45, y - s * .25), (x + s * .75, y + s * .05)], fill=(160, 150, 130))
        for px in (-0.95, 0.95):
            d.line((x + px * s, y + s * .45, x + px * s * .9, y - s * .25), fill=(110, 80, 50), width=max(3, s // 18))
            d.ellipse((x + px * s * .9 - s * .22, y - s * .4, x + px * s * .9 + s * .22, y - s * .15), fill=GREEN)
        return
    if kind == "yen":
        d.ellipse((x - s, y - s, x + s, y + s), fill=ORANGE, outline=(200, 100, 40), width=8)
        d.text((x, y + 4), "¥", font=F("InterDisplay-Black", int(s * 1.3)), fill=WHITE, anchor="mm"); return
    if kind == "dollar":
        d.ellipse((x - s, y - s, x + s, y + s), fill=GREEN)
        d.text((x, y + 4), "$", font=F("InterDisplay-Black", int(s * 1.3)), fill=WHITE, anchor="mm"); return
    if kind == "house":
        d.polygon([(x - s, y - s * .1), (x, y - s), (x + s, y - s * .1)], fill=NAVY)
        d.rectangle((x - s * .75, y - s * .1, x + s * .75, y + s * .9), fill=NAVY)
        d.rectangle((x - s * .2, y + s * .35, x + s * .2, y + s * .9), fill=BG); return
    if kind == "bank":
        d.polygon([(x - s, y - s * .45), (x, y - s), (x + s, y - s * .45)], fill=NAVY)
        for k in range(4): xx = x - s * .8 + k * s * .53; d.rectangle((xx, y - s * .35, xx + s * .22, y + s * .7), fill=NAVY)
        d.rectangle((x - s, y + s * .75, x + s, y + s * .95), fill=NAVY); return
    if kind == "people":
        for k, dx in enumerate((-0.8, 0, 0.8)):
            sz = s * (0.42 if k != 1 else 0.5); xx = x + dx * s
            d.ellipse((xx - sz * .55, y - sz * 1.6, xx + sz * .55, y - sz * .5), fill=NAVY)
            d.rounded_rectangle((xx - sz, y - sz * .35, xx + sz, y + sz * 1.6), int(sz * .6), fill=NAVY)
        return
    icon(d, kind, c, s, NAVY, BG)


def tower_block(d, x, base, w, h, color):
    d.rectangle((x, base - h, x + w, base), fill=color)
    for r in range(int(h // 34)):
        for c in range(int(w // 26)):
            wx = x + 10 + c * 26; wy = base - h + 14 + r * 34
            if wx + 12 < x + w - 4: d.rectangle((wx, wy, wx + 12, wy + 18), fill=(70, 86, 120))


# ---------- maps ----------
_geo = None
_map_cache: dict = {}


def geo():
    global _geo
    if _geo is None: _geo = json.loads((DATA / "world110m.json").read_text())
    return _geo


def make_map(bounds, size, highlight, others=True):
    key = (bounds, size, highlight, others)
    if key in _map_cache: return _map_cache[key]
    lon0, lon1, lat0, lat1 = bounds; w, h = size; S = 2
    img = Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    k = math.cos(math.radians((lat0 + lat1) / 2))
    sc = min(w * S / ((lon1 - lon0) * k), h * S / (lat1 - lat0))
    ox = (w * S - (lon1 - lon0) * k * sc) / 2; oy = (h * S - (lat1 - lat0) * sc) / 2
    P = lambda lon, lat: (ox + (lon - lon0) * k * sc, oy + (lat1 - lat) * sc)
    G = geo()
    if others:
        for iso, polys in G.items():
            if iso == highlight: continue
            for poly in polys: d.polygon([P(*p) for p in poly], fill=LAND, outline=EDGE, width=2)
    for poly in G[highlight]: d.polygon([P(*p) for p in poly], fill=GREEN)
    img = img.resize((w, h), Image.LANCZOS)
    pts = np.array(max(G[highlight], key=len))
    cx, cy = P(pts[:, 0].mean(), pts[:, 1].mean())
    _map_cache[key] = (img, (cx / S, cy / S))
    return _map_cache[key]


def region_map(iso, size=(980, 900)):
    pts = np.array([p for poly in geo()[iso] for p in poly])
    lon, lat = pts[:, 0].mean(), pts[:, 1].mean()
    k = max(1.0, max(np.ptp(pts[:, 0]), np.ptp(pts[:, 1])) / 6)
    bounds = (round(lon - 6 * k), round(lon + 30 * k), round(lat - 17 * k), round(lat + 9 * k))
    return make_map(bounds, size, iso)


def country_only(iso, size=(520, 560)):
    pts = np.array([p for poly in geo()[iso] for p in poly])
    pad = 0.4
    bounds = (pts[:, 0].min() - pad, pts[:, 0].max() + pad, pts[:, 1].min() - pad, pts[:, 1].max() + pad)
    return make_map(tuple(round(b, 2) for b in bounds), size, iso, others=False)[0]


MAP_POS = (880, 110)


# ---------- scene context ----------
class Ctx:
    def __init__(self, spec, start, dur, speech, lead, story):
        self.s, self.start, self.dur, self.speech, self.lead, self.story = spec, start, dur, speech, lead, story

    def cue(self, phrase, default=0.0):
        if not phrase: return default
        text = self.s["narration"]; i = text.find(phrase)
        if i < 0: raise ValueError(f"cue {phrase!r} not in narration: {text!r}")
        return self.lead + self.speech * i / len(text)

    def get(self, k, default=None): return self.s.get(k, default)


# ---------- templates ----------
def t_big_number(img, d, c, t):
    s = c.s
    if s.get("map"):
        m, (mx, my) = region_map(s["map"])
        u = eo(t / 0.9)
        paste_alpha(img, m, (MAP_POS[0] + (1 - u) * 300, MAP_POS[1]), u)
        p0 = (MAP_POS[0] + mx, MAP_POS[1] + my)
        for k in range(2):
            if t > 0.6:
                p = ((t - 0.6 - k * 0.7) % 1.6) / 1.6; r = 20 + 90 * p
                d.ellipse((p0[0] - r, p0[1] - r, p0[0] + r, p0[1] + r), outline=mixc(BG, GREEN, 1 - p), width=4)
    if not s.get("map") and s.get("emblem"):
        k = back((t - 0.1) / 0.7)
        if k > 0:
            cx, cy, r = 1430, 520, 300 * clamp(k, 0, 1.15)
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=mixc(BG, NAVY, 0.07))
            emblem(d, s["emblem"], (cx, cy + math.sin(t * 1.8) * 8), int(170 * clamp(k, 0, 1.15)))
    col = COLORS.get(s.get("color", "red"), RED)
    spaced(d, (100, 300), s.get("kicker", ""), F("Inter-Bold", 34), mixc(BG, NAVY, eo((t - 0.2) / 0.5)), track=6)
    t0 = min(c.cue(s.get("value_cue"), 0.3), 2.0)
    v = s["value"] * eo((t - t0) / 1.8)
    txt = f"{s.get('prefix', '')}{v:,.{s.get('decimals', 0)}f}{s.get('suffix', '')}"
    size = 270
    while d.textlength(txt, font=F("InterDisplay-Black", size)) > (760 if s.get("map") or s.get("emblem") else 1700) and size > 120: size -= 10
    d.text((90, 520), txt, font=F("InterDisplay-Black", size), fill=mixc(BG, col, eo((t - t0) / 0.3)), anchor="lm")
    fade_text(d, (100, 700), s.get("caption", ""), F("Inter-Medium", 52), NAVY, a=eo((t - max(1.4, c.cue(s.get("caption_cue"), 0))) / 0.5))
    if s.get("pill"):
        a3 = eo((t - c.cue(s.get("pill_cue"), 2.0)) / 0.35)
        if a3 > 0:
            f = F("Inter-Bold", 30); w = sum(d.textlength(ch, font=f) + 5 for ch in s["pill"]) + 80
            rrect(d, (100, 770, 100 + w * a3, 840), 35, fill=NAVY)
            if a3 > 0.7: spaced(d, (100 + w / 2, 805), s["pill"], f, BG, track=5, anchor="m")


def t_before_after(img, d, c, t):
    s = c.s; dec = s.get("decimals", 1); suf = s.get("suffix", "")
    # the first element never waits more than ~1 s: an empty screen reads as a glitch
    t1 = min(c.cue(s.get("before_cue"), 0.2), 1.0); t2 = c.cue(s.get("strike_cue"), 2); t3 = c.cue(s.get("after_cue"), 3)
    a = eo((t - t1 + 0.2) / 0.5); y = 300 + (1 - a) * 60
    if a > 0:
        rrect(d, (160, y, 820, y + 420), 28, fill=mixc(BG, WHITE, a), outline=mixc(BG, EDGE, a), width=3)
        spaced(d, (490, y + 70), s["before_label"], F("Inter-Bold", 30), mixc(BG, GREY, a), track=5, anchor="m")
        d.text((490, y + 230), f"{s['before_value']:,.{dec}f}{suf}", font=F("InterDisplay-Black", 190), fill=mixc(BG, NAVY, a), anchor="mm")
        fade_text(d, (490, y + 360), s.get("caption", ""), F("Inter-Medium", 32), GREY, "mm", a, WHITE)
        k = eo((t - t2) / 0.45)
        if k > 0 and s.get("strike", True): d.line((250, y + 240, 250 + 480 * k, y + 215), fill=RED, width=14)
    b = eo((t - t2 - 0.3) / 0.5)
    if b > 0:
        d.line((850, 510, 850 + 180 * b, 510), fill=RED, width=8)
        if b > 0.9: d.polygon([(1030, 488), (1065, 510), (1030, 532)], fill=RED)
    k = back((t - t3 + 0.3) / 0.6)
    if k > 0:
        cx, cy = 1450, 510; w2, h2 = 380 * k, 230 * k
        rrect(d, (cx - w2, cy - h2, cx + w2, cy + h2), 28, fill=NAVY)
        if k > 0.6:
            spaced(d, (cx, cy - 150), s["after_label"], F("Inter-Bold", 30), SOFT, track=5, anchor="m")
            v = lerp(s["before_value"], s["after_value"], eo((t - t3) / 1.4))
            d.text((cx, cy + 10), f"{s.get('after_prefix', '')}{v:,.{dec}f}{suf}", font=F("InterDisplay-Black", 190), fill=RED, anchor="mm")
            fade_text(d, (cx, cy + 150), s.get("after_note", ""), F("Inter-Medium", 34), (210, 216, 230), "mm",
                      eo((t - max(t3 + 0.8, c.cue(s.get("after_note_cue"), 0))) / 0.5), NAVY)
    if s.get("intro") and t < t1:
        a0 = eo(t / 0.4) * (1 - eo((t - t1 + 0.3) / 0.3))
        fade_text(d, (960, 520), s["intro"], F("serif", 150), NAVY, "mm", a0)


def t_bars(img, d, c, t):
    s = c.s; rows = s["rows"]; n = len(rows)
    d.text((100, 200), s["title"], font=F("serif", 84), fill=NAVY, anchor="ls")
    fade_text(d, (102, 255), s.get("subtitle", ""), F("Inter-Medium", 38), GREY)
    lf = F("Inter-Bold", 56)
    lw = max(d.textlength(r["label"], font=lf) for r in rows)
    x0 = 100 + lw + 40; span = 1560 - x0
    gap = min(190, 620 / max(n, 1)); top = 330 + gap / 2 + (620 - gap * n) / 2
    for i, r in enumerate(rows):
        y = top + i * gap; ts = c.cue(r.get("cue"), 0.05 + i * 0.25); ts = min(ts, 1.2) if i == 0 else ts; a = eo((t - ts) / 0.9)
        if a <= 0: continue
        col = COLORS.get(r.get("color", "navy"), NAVY)
        d.text((x0 - 40, y), r["label"], font=lf, fill=mixc(BG, NAVY, eo((t - ts) / 0.3)), anchor="rm")
        bh = min(52, gap * 0.3)
        w = max(10, span * r["value"] / s["max"] * a)
        rrect(d, (x0, y - bh, x0 + w, y + bh), 12, fill=col)
        d.text((x0 + w + 28, y), r.get("fmt", "{:.0f}").format(r["value"] * a), font=F("InterDisplay-Black", 64), fill=col, anchor="lm")
    if s.get("callout"):
        k = eo((t - c.cue(s.get("callout_cue"), 2) - 0.6) / 0.5)
        if k > 0:
            f = F("Inter-Bold", 40); w = d.textlength(s["callout"], font=f) + 70
            rrect(d, (1820 - w, 300 - 40 + (1 - k) * 20, 1820, 300 + 40 + (1 - k) * 20), 40, fill=mixc(BG, RED, k))
            d.text((1820 - w / 2, 300 + (1 - k) * 20), s["callout"], font=f, fill=mixc(RED, WHITE, k), anchor="mm")


def t_statement(img, d, c, t):
    s = c.s
    k = back(t / 0.6)
    if s.get("icon") and k > 0:
        bob = math.sin(t * 2.2) * 6
        icon(d, s["icon"], (960, 270 + bob), int(80 * clamp(k, 0, 1.2)), NAVY)
    t0 = min(c.cue(s.get("text_cue"), 0.2), 1.2); txt = s["text"]
    n = int(len(txt) * clamp((t - t0 + 0.3) / max(0.5, len(txt) * 0.045)))
    f = F("serif", 150)
    while d.textlength(txt, font=f) > 1700: f = F("serif", f.size - 10)
    d.text((960, 520), txt[:n], font=f, fill=NAVY, anchor="mm")
    if n and n < len(txt):
        x = 960 - d.textlength(txt, font=f) / 2 + d.textlength(txt[:n], font=f) + 8
        d.rectangle((x, 450, x + 6, 590), fill=RED)
    a = eo((t - c.cue(s.get("sub_cue"), 1.5)) / 0.5)
    if a > 0:
        f2 = F("Inter-SemiBold", 46); w = d.textlength(s.get("sub", ""), font=f2)
        d.line((960 - w / 2 * a, 680, 960 + w / 2 * a, 680), fill=RED, width=6)
        fade_text(d, (960, 750), s.get("sub", ""), f2, GREY, "mm", a)
    if s.get("stamp"):
        st = back((t - c.cue(s.get("stamp_cue"), 2)) / 0.45)
        if st > 0:
            lay = Image.new("RGBA", (760, 200), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
            rrect(ld, (10, 10, 750, 190), 20, outline=RED, width=12)
            ld.text((380, 100), s["stamp"], font=F("InterDisplay-Black", 100), fill=RED, anchor="mm")
            lay = lay.rotate(8, resample=Image.BICUBIC, expand=True)
            z = 2.2 - 1.2 * st; sz = (max(1, int(lay.width * z)), max(1, int(lay.height * z)))
            paste_alpha(img, lay.resize(sz, Image.BILINEAR), (960 - sz[0] / 2, 860 - sz[1] / 2), clamp(st))


def t_cards(img, d, c, t):
    s = c.s; items = s["items"]; n = len(items)
    fade_text(d, (960, 230), s.get("title", ""), F("serif", 80), NAVY, "mm", eo(t / 0.5))
    cw, gap = 480, 60; x0 = 960 - (n * cw + (n - 1) * gap) / 2
    for i, it in enumerate(items):
        ti = c.cue(it.get("cue"), 0.4 + i * 0.6); ti = min(ti, 1.2) if i == 0 else ti
        a = eo((t - ti) / 0.55)
        if a <= 0: continue
        x = x0 + i * (cw + gap); y = 360 + (1 - a) * 80
        rrect(d, (x, y, x + cw, y + 480), 28, fill=mixc(BG, WHITE, a), outline=mixc(BG, EDGE, a), width=3)
        d.ellipse((x + cw / 2 - 80, y + 50, x + cw / 2 + 80, y + 210), fill=mixc(BG, BG, a))
        icon(d, it["icon"], (x + cw / 2, y + 130), int(52 * back(a) if a < 1 else 52), NAVY, BG)
        d.text((x + cw / 2, y + 290), it["title"], font=F("serif", 56), fill=mixc(WHITE, NAVY, a), anchor="mm")
        for j, ln in enumerate(wrap(d, it.get("sub", ""), F("Inter-Medium", 34), cw - 50)):
            d.text((x + cw / 2, y + 360 + j * 44), ln, font=F("Inter-Medium", 34), fill=mixc(WHITE, GREY, a), anchor="mm")
        if i < n - 1 and a > 0.9:
            d.text((x + cw + gap / 2, 600), "›", font=F("Inter-Bold", 60), fill=EDGE, anchor="mm")


def t_quote(img, d, c, t):
    s = c.s; dark = s.get("dark", False)
    bg, fg = (NAVY, BG) if dark else (BG, NAVY)
    if dark: d.rectangle((0, 0, W, H), fill=NAVY)
    spaced(d, (960, 300), s.get("kicker", ""), F("Inter-Bold", 30), mixc(bg, SOFT if dark else GREY, eo(t / 0.5)), track=6, anchor="m")
    if not dark:
        d.text((180, 330), "“", font=F("serif", 360), fill=mixc(BG, RED, eo(t / 0.5)), anchor="lt")
    tq = c.cue(s.get("quote_cue"), 0.3); q = s["quote"]
    f = F("serif", s.get("size", 120))
    lines = wrap(d, q, f, 1500)
    total = len(q); shown = int(total * clamp((t - tq + 0.2) / max(0.8, total * 0.03)))
    y = 560 - (len(lines) - 1) * f.size * 0.6
    used = 0
    for ln in lines:
        part = ln[: max(0, shown - used)]; used += len(ln) + 1
        if part: d.text((960, y), part, font=f, fill=fg, anchor="mm")
        y += f.size * 1.2
    k = eo((t - tq - 1.0) / 0.5)
    if k > 0: d.line((960 - 400 * k, y - f.size * 0.4, 960 + 400 * k, y - f.size * 0.4), fill=GREEN if dark else RED, width=8)


def t_map_flow(img, d, c, t):
    s = c.s
    m, (mx, my) = region_map(s.get("map", "IRL"))
    paste_alpha(img, m, MAP_POS, eo(t / 0.4))
    dst = (MAP_POS[0] + mx, MAP_POS[1] + my)
    cards = s.get("cards", [])
    kind = s.get("flyer", "box")
    if s.get("origin") == "towers":
        spaced(d, (100, 210), s.get("origin_label", ""), F("Inter-Bold", 30), NAVY, track=5)
        for i, (x, h) in enumerate([(100, 300), (230, 380), (360, 250)]):
            tower_block(d, x, 640, 110, h * eo((t - 0.1 - i * 0.15) / 0.5), NAVY)
        srcs = [(155 + (i % 3) * 130, 640 - [300, 380, 250][i % 3]) for i in range(3)]
        card_y0 = 700
    else:
        srcs = [(860, 300)]; card_y0 = 230
    end = c.dur - 0.6
    i = 0
    while True:
        st = 0.8 + i * 0.5
        if st > end: break
        u = (t - st) / 1.5
        if 0 <= u <= 1:
            p = arc_point(srcs[i % len(srcs)], dst, eio(u), 220)
            if kind == "plane": icon(d, "plane", p, 44, RED)
            else: icon(d, kind, p, 24, NAVY if kind == "doc" else RED)
        i += 1
    g = clamp((t - 1.5) / 4)
    r = 32 + 30 * g + 4 * math.sin(t * 5)
    d.ellipse((dst[0] - r, dst[1] - r, dst[0] + r, dst[1] + r), outline=GREEN, width=5)
    for j, cd in enumerate(cards):
        a = eo((t - c.cue(cd.get("cue"), 0.1)) / 0.5)
        if a <= 0: continue
        y = card_y0 + j * 290 + (1 - a) * 40
        rrect(d, (90, y, 790, y + 250), 24, fill=mixc(BG, WHITE, a), outline=mixc(BG, EDGE, a), width=3)
        spaced(d, (130, y + 55), cd.get("kicker", ""), F("Inter-Bold", 28), mixc(BG, GREY, a), track=4)
        f = F("serif", 96)
        while d.textlength(cd["title"], font=f) > 620: f = F("serif", f.size - 6)
        d.text((130, y + 140), cd["title"], font=f, fill=mixc(BG, NAVY, a), anchor="lm")
        fade_text(d, (130, y + 208), cd.get("sub", ""), F("Inter-Medium", 30), GREY, a=a, base=WHITE)


def t_flow(img, d, c, t):
    s = c.s; cx, cy = 960, 480
    paste_alpha(img, country_only(s.get("map", "IRL")), (cx - 260, cy - 280), 1)
    fade_text(d, (420, 200), s.get("in_label", ""), F("Inter-Bold", 40), NAVY, "mm", eo((t - 0.2) / 0.5))
    tb = c.cue(s.get("out_cue"), 2)
    fade_text(d, (1500, 200), s.get("out_label", ""), F("Inter-Bold", 40), RED, "mm", eo((t - tb) / 0.5))
    for i in range(int(c.dur / 0.18)):
        st = 0.3 + i * 0.18; u = (t - st) / 2.2
        if not 0 <= u <= 1: continue
        y = cy - 140 + (i * 53) % 280
        if u < 0.5: x = lerp(80, cx, u * 2)
        elif st + 1.1 < tb or i % 5 == 0: continue
        else: x = lerp(cx, 1860, (u - 0.5) * 2)
        icon(d, "coin", (x, y), 20)
    tw = c.cue(s.get("card_cue"), 4); k = eo((t - tw) / 0.5)
    if k > 0:
        y = 820 + (1 - k) * 40
        rrect(d, (560, y, 1360, y + 130), 24, fill=NAVY)
        d.text((620, y + 65), s.get("card_label", ""), font=F("Inter-Bold", 48), fill=BG, anchor="lm")
        d.text((1000, y + 65), s.get("card_value", ""), font=F("InterDisplay-Black", 70), fill=(150, 160, 185), anchor="lm")
        st = eo((t - tw - 0.6) / 0.35)
        if st > 0: d.line((990, y + 70, 990 + 210 * st, y + 58), fill=RED, width=10)
        fade_text(d, (1230, y + 65), "no", F("InterDisplay-Black", 60), RED, "lm", st, NAVY)


def t_timeline(img, d, c, t):
    s = c.s; ev = s["events"]; n = len(ev)
    x0, x1, y = 200, 1720, 560
    u = eio(t / 1.0)
    d.line((x0, y, x0 + (x1 - x0) * u, y), fill=NAVY, width=6)
    for i, e in enumerate(ev):
        x = x0 + (x1 - x0) * (i + 0.5) / n
        te = c.cue(e.get("cue"), 0.5 + i * 0.6); te = min(te, 1.2) if i == 0 else te
        a = back((t - te) / 0.5)
        if a <= 0: continue
        col = RED if e.get("hot") else NAVY
        r = 22 * clamp(a, 0, 1.3)
        d.ellipse((x - r, y - r, x + r, y + r), fill=col, outline=BG, width=5)
        up = i % 2 == 0; aa = clamp(a)
        yy = y - 110 if up else y + 110
        d.line((x, y + (-r if up else r), x, yy + (40 if up else -40)), fill=mixc(BG, EDGE, aa), width=3)
        d.text((x, yy - (60 if up else -10)), e["year"], font=F("InterDisplay-Black", 72), fill=mixc(BG, col, aa), anchor="mm")
        lines = wrap(d, e["label"], F("Inter-Medium", 38), 360)
        by = yy + (10 if up else 70)
        if up: by = yy - 130 - 40 * (len(lines) - 1)
        for j, ln in enumerate(lines):
            d.text((x, by + j * 46), ln, font=F("Inter-Medium", 38), fill=mixc(BG, GREY if not e.get("hot") else RED, aa), anchor="mm")


def t_line(img, d, c, t):
    s = c.s
    if s.get("lines"):
        return t_multiline(img, d, c, t)
    ser = {int(k): v for k, v in c.story["series"][s["series_key"]].items()}; yrs = sorted(ser)
    d.text((100, 190), s["title"], font=F("serif", 80), fill=NAVY, anchor="ls")
    fade_text(d, (102, 245), s.get("subtitle", ""), F("Inter-Medium", 36), GREY)
    x0, x1, y0, y1 = 170, 1500, 930, 320
    vmax = max(ser.values()) * 1.08; step = 10 ** int(math.log10(vmax)) * (2 if vmax / 10 ** int(math.log10(vmax)) < 5 else 5) / 2
    X = lambda yr: x0 + (yr - yrs[0]) / (yrs[-1] - yrs[0]) * (x1 - x0)
    Y = lambda v: y0 - v / vmax * (y0 - y1)
    v = 0
    while v <= vmax:
        d.line((x0, Y(v), x1, Y(v)), fill=EDGE, width=1)
        d.text((x0 - 14, Y(v)), f"{v:,.0f}", font=F("Inter-Regular", 30), fill=GREY, anchor="rm"); v += step
    for yr in yrs[:: max(1, len(yrs) // 5)]:
        d.text((X(yr), y0 + 34), str(yr), font=F("Inter-Regular", 30), fill=GREY, anchor="mm")
    u = eio(t / 3.2); last = yrs[0] + u * (yrs[-1] - yrs[0])
    pts = [(X(yr), Y(ser[yr])) for yr in yrs if yr <= last]
    i = int(last)
    if i < yrs[-1]: pts.append((X(last), Y(lerp(ser[i], ser[i + 1], last - i))))
    if len(pts) > 1: d.line(pts, fill=NAVY, width=7, joint="curve")
    ex, ey = pts[-1]; d.ellipse((ex - 9, ey - 9, ex + 9, ey + 9), fill=NAVY)
    hl = s.get("highlight")
    if hl and last >= hl[1]:
        d.line([(X(hl[0]), Y(ser[hl[0]])), (X(hl[1]), Y(ser[hl[1]]))], fill=RED, width=10)
        fade_text(d, (X(hl[1]) - 10, Y(ser[hl[1]]) - 60), s.get("highlight_label", ""), F("Inter-Bold", 34), RED, "mm", 1)
    if last >= yrs[-1] and s.get("end_label"):
        fade_text(d, (X(yrs[-1]) - 16, Y(ser[yrs[-1]]) - 40), s["end_label"].format(ser[yrs[-1]]), F("Inter-Bold", 36), NAVY, "rm", eo((t - 3.3) / 0.4))
    if s.get("callout"):
        k = eo((t - c.cue(s.get("callout_cue"), 4)) / 0.5)
        if k > 0:
            x = 1560 + (1 - k) * 40
            rrect(d, (x, 420, x + 300, 600), 24, fill=NAVY)
            for j, ln in enumerate(wrap(d, s["callout"], F("Inter-Bold", 38), 250)):
                d.text((x + 150, 480 + j * 50), ln, font=F("Inter-Bold", 38), fill=BG, anchor="mm")


def t_multiline(img, d, c, t):
    """Several series on one chart, each labelled at its end; `lines`: [{key, label, color, cue}]."""
    s = c.s; L = s["lines"]
    sers = [{int(k): v for k, v in c.story["series"][ln["key"]].items()} for ln in L]
    yrs = sorted(set().union(*[set(x) for x in sers]))
    d.text((100, 190), s["title"], font=F("serif", 80), fill=NAVY, anchor="ls")
    fade_text(d, (102, 245), s.get("subtitle", ""), F("Inter-Medium", 36), GREY)
    x0, x1, y0, y1 = 190, 1560, 930, 400
    vmax = max(max(x.values()) for x in sers) * 1.08
    mag = 10 ** int(math.log10(vmax)); step = mag * (2 if vmax / mag < 5 else 5) / 2 if vmax / mag >= 2 else mag / 2
    X = lambda yr: x0 + (yr - yrs[0]) / (yrs[-1] - yrs[0]) * (x1 - x0)
    Y = lambda v: y0 - v / vmax * (y0 - y1)
    fmt = s.get("axis_fmt", "{:,.0f}")
    v = 0
    while v <= vmax:
        d.line((x0, Y(v), x1, Y(v)), fill=mixc(BG, EDGE, 0.8), width=1)
        d.text((x0 - 14, Y(v)), fmt.format(v), font=F("Inter-Regular", 28), fill=GREY, anchor="rm"); v += step
    for yr in yrs[:: max(1, len(yrs) // 6)]:
        d.text((X(yr), y0 + 34), str(yr), font=F("Inter-Regular", 30), fill=GREY, anchor="mm")
    for ln, ser in zip(L, sers):
        st = min(c.cue(ln.get("cue"), 0.2), 1.0)
        u = eio((t - st) / s.get("draw_secs", 3.5))
        if u <= 0: continue
        ys = sorted(ser); last = ys[0] + u * (ys[-1] - ys[0])
        pts = [(X(yr), Y(ser[yr])) for yr in ys if yr <= last]
        i = int(last)
        if i < ys[-1] and i in ser and i + 1 in ser: pts.append((X(last), Y(lerp(ser[i], ser[i + 1], last - i))))
        col = COLORS.get(ln.get("color", "navy"), NAVY)
        if len(pts) > 1: d.line(pts, fill=col, width=8, joint="curve")
        ex, ey = pts[-1]; d.ellipse((ex - 10, ey - 10, ex + 10, ey + 10), fill=col)
        lab = ln["label"] + (" " + ln["end_fmt"].format(ser[ys[-1]]) if u >= 1 and ln.get("end_fmt") else "")
        d.text((ex + 18, ey), lab, font=F("Inter-Bold", 36), fill=col, anchor="lm")
    for j, an in enumerate(s.get("marks", [])):  # vertical marker at a year, e.g. the peak
        k = eo((t - c.cue(an.get("cue"), 1)) / 0.5)
        if k > 0:
            x = X(an["year"]); top = y1 - 20 + j * 62
            d.line((x, top, x, y0), fill=mixc(BG, RED, k), width=4)
            w = 24 + d.textlength(an["label"], font=F("Inter-Bold", 32))
            bx = x - 4 if x + w < W - 40 else x - w + 4
            rrect(d, (bx, top - 56, bx + w, top - 4), 12, fill=mixc(BG, RED, k))
            d.text((bx + 12, top - 30), an["label"], font=F("Inter-Bold", 32), fill=mixc(RED, WHITE, k), anchor="lm")


def t_end(img, d, c, t):
    s = c.s; cx, base, w, h = 960, 470, 520, 260
    u = eio(t / 1.2)
    xs = np.linspace(-1, 1, 120)[: max(2, int(120 * u))]
    d.line([(cx + x * w / 2, base - h * math.exp(-(x * 2.2) ** 2)) for x in xs], fill=NAVY, width=12, joint="curve")
    m = eo((t - 1.0) / 0.4)
    if m > 0: d.line((cx, base - h - 20, cx, base - h - 20 + (h + 40) * m), fill=RED, width=10)
    fade_text(d, (960, 600), "Median World", F("serif", 110), NAVY, "mm", eo((t - 1.2) / 0.5))
    fade_text(d, (960, 760), s.get("line", ""), F("Inter-SemiBold", 46), RED, "mm", eo((t - 0.2) / 0.5))
    if s.get("ask"):  # invite comments: which country next?
        a = eo((t - c.cue(s.get("ask_cue"), 2)) / 0.5)
        fade_text(d, (960, 830), s["ask"], F("Inter-Medium", 38), NAVY, "mm", a)
    k = eo((t - c.cue(s.get("button_cue"), 3)) / 0.5)
    if k > 0:
        by = 900 if s.get("ask") else 840
        rrect(d, (960 - 260 * k, by, 960 + 260 * k, by + 80), 40, fill=NAVY)
        if k > 0.8: spaced(d, (960, by + 40), s.get("button", "FOLLOW FOR MORE"), F("Inter-Bold", 30), BG, track=5, anchor="m")


TEMPLATES = dict(big_number=t_big_number, before_after=t_before_after, bars=t_bars, statement=t_statement,
                 cards=t_cards, quote=t_quote, map_flow=t_map_flow, flow=t_flow, timeline=t_timeline,
                 line=t_line, end=t_end)


# ---------- timeline + rendering ----------
LEAD, TAIL, XF = 0.15, 0.45, 0.3


def build(story: dict, speech_secs: list[float]) -> list[Ctx]:
    out, t0 = [], 0.0
    for spec, sp in zip(story["scenes"], speech_secs):
        dur = sp + LEAD + TAIL + (1.8 if spec["type"] == "end" else 0)
        out.append(Ctx(spec, t0, dur, sp, LEAD, story)); t0 += dur
    return out


def chrome(d, c, gt, total, prev_chapter, dark_theme=False):
    dark = c.s.get("dark", False) or dark_theme; fg = CREAM0 if dark else NAVY0
    spaced(d, (80, 64), "MEDIAN WORLD", F("Inter-SemiBold", 22), fg, track=5)
    ch = c.s.get("chapter")
    if ch:
        lt = gt - c.start
        a = eo(lt / 0.6) if ch != prev_chapter else 1.0
        f = F("Inter-SemiBold", 22); label = ch.upper()
        wdt = sum(d.textlength(x, font=f) + 4 for x in label)
        x = 1840 - wdt * a
        d.ellipse((x - 26, 58, x - 14, 70), fill=RED)
        spaced(d, (x, 64), label, f, mixc(NAVY0 if dark else CREAM0, fg, a), track=4)
    if c.s.get("source"):
        d.text((80, 1020), c.s["source"], font=F("Inter-Regular", 24), fill=(170, 170, 170) if dark else GREY, anchor="lm")
    d.rectangle((0, H - 6, int(W * gt / total), H), fill=RED)


CREAM0, NAVY0 = BG, NAVY
DARK_OK = {"big_number", "statement", "timeline", "bars", "line", "end"}


def set_theme(dark: bool):
    """Dark scenes swap the two brand colours; 'navy' bars turn light blue so they stay visible."""
    global BG, NAVY
    BG, NAVY = (NAVY0, CREAM0) if dark else (CREAM0, NAVY0)
    COLORS["navy"] = (120, 160, 225) if dark else NAVY0
    for fn in TEMPLATES.values():
        fn.__globals__["BG"], fn.__globals__["NAVY"] = BG, NAVY


def frame(scenes, i, gt, total):
    c = scenes[i]
    dark = c.s.get("bg") == "dark" and c.s["type"] in DARK_OK
    set_theme(dark)
    try:
        img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
        TEMPLATES[c.s["type"]](img, d, c, gt - c.start)
        chrome(d, c, gt, total, scenes[i - 1].s.get("chapter") if i else None, dark)
    finally:
        set_theme(False)
    return img


def render_at(scenes, gt, total):
    i = 0
    while i < len(scenes) - 1 and gt >= scenes[i].start + scenes[i].dur: i += 1
    img = frame(scenes, i, gt, total)
    t = gt - scenes[i].start
    if i and t < XF:
        img = Image.blend(frame(scenes, i - 1, gt, total), img, eio(t / XF))
    return img


def narrate(story: dict, workdir: Path, cfg_voice: dict):
    """One wav per scene (cached by text); returns list of (samples, seconds)."""
    import soundfile as sf
    from .tts import Narrator
    workdir.mkdir(parents=True, exist_ok=True)
    nar = None; out = []
    for k, spec in enumerate(story["scenes"]):
        p = workdir / f"{k:02d}_{hashlib.sha1(spec['narration'].encode()).hexdigest()[:10]}.wav"
        if not p.exists():
            nar = nar or Narrator(cfg_voice)
            a = nar.say(spec["narration"])
            # Narrator appends a 0.18 s pause after each chunk; keep it, it reads naturally.
            sf.write(p, a, 24000)
        a, _ = sf.read(p, dtype="float32"); out.append((a, len(a) / 24000))
    return out


def _ts(t: float) -> str:
    h, r = divmod(t, 3600); m, sec = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{int(sec):02d},{int((sec % 1) * 1000):03d}"


def write_srt(scenes: list[Ctx], path: Path) -> Path:
    """Sentence-level captions spread over each scene's speech by character share."""
    import re
    out, n = [], 1
    for c in scenes:
        parts = [p for p in re.split(r"(?<=[.!?:])\s+", c.s["narration"]) if p]
        tot = sum(len(p) for p in parts) or 1; t = c.start + LEAD
        for p in parts:
            d = c.speech * len(p) / tot
            out.append(f"{n}\n{_ts(t)} --> {_ts(t + d - 0.05)}\n{p}\n"); n += 1; t += d
    path.write_text("\n".join(out), encoding="utf-8")
    return path


def chapter_lines(scenes: list[Ctx]) -> str:
    """YouTube chapters: first at 0:00, merged by `chapter`, each at least 10 s apart."""
    lines, prev, last_t = [], None, -99.0
    for c in scenes:
        name = "The takeaway" if c.s["type"] == "end" else c.s.get("chapter") or prev
        if name and name != prev and (not lines or c.start - last_t >= 10):
            m, sec = divmod(int(c.start) if lines else 0, 60)
            lines.append(f"{m}:{sec:02} {name}"); prev, last_t = name, c.start
    return "\n".join(lines)


def validate(story: dict) -> list[str]:
    """Problems that would break a render: unknown types, cues missing from the narration, missing series."""
    probs = []
    for i, s in enumerate(story.get("scenes", [])):
        if s.get("type") not in TEMPLATES: probs.append(f"scene {i}: unknown type {s.get('type')!r}"); continue
        if not s.get("narration"): probs.append(f"scene {i}: no narration")
        cues = [v for k, v in s.items() if k.endswith("_cue") and v]
        for lst in ("rows", "items", "events", "cards"):
            cues += [x.get("cue") for x in s.get(lst, []) if x.get("cue")]
        for cu in cues:
            if cu not in s.get("narration", ""): probs.append(f"scene {i}: cue {cu!r} not in narration")
        if s["type"] == "line" and s.get("lines"):
            miss = [ln["key"] for ln in s["lines"] if ln["key"] not in story.get("series", {})]
            if miss: probs.append(f"scene {i}: series {miss} missing")
            cues += [ln.get("cue") for ln in s["lines"] if ln.get("cue")] + [m.get("cue") for m in s.get("marks", []) if m.get("cue")]
            for cu in cues:
                if cu not in s.get("narration", ""): probs.append(f"scene {i}: cue {cu!r} not in narration")
        elif s["type"] == "line" and s.get("series_key") not in story.get("series", {}):
            probs.append(f"scene {i}: series {s.get('series_key')!r} missing")
    if not story.get("scenes") or story["scenes"][-1].get("type") != "end":
        probs.append("last scene must be type 'end'")
    return probs


def render(story: dict, out_mp4: Path, cfg_voice: dict, workdir: Path, stills: Path | None = None, seed: int = 7,
           log=print) -> dict:
    import soundfile as sf
    from . import music
    probs = validate(story)
    if probs: raise ValueError("motion story invalid: " + "; ".join(probs[:5]))
    speech = narrate(story, workdir, cfg_voice)
    scenes = build(story, [s for _, s in speech])
    total = scenes[-1].start + scenes[-1].dur
    log(f"[motion] {len(scenes)} scenes, {total / 60:.1f} min, music seed {seed}")
    if stills:
        stills.mkdir(parents=True, exist_ok=True)
        for i, c in enumerate(scenes):
            for f in (0.4, 0.95):
                render_at(scenes, c.start + c.dur * f, total).save(stills / f"{i:02d}_{c.s['type']}_{int(f * 100)}.jpg", quality=85)
        return {"duration": total}
    SR = 24000
    nar = np.zeros(int((total + 0.5) * SR), np.float32)
    for (a, _), c in zip(speech, scenes):
        o = int((c.start + LEAD) * SR); nar[o:o + len(a)] += a
    wav = workdir / "mix.wav"; sf.write(wav, music.mix(nar, seed=seed), SR)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-i", str(wav), "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                          "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart",
                          str(out_mp4)], stdin=subprocess.PIPE)
    for k in range(int(total * FPS)):
        p.stdin.write(render_at(scenes, k / FPS, total).tobytes())
    p.stdin.close()
    if p.wait() != 0: raise RuntimeError("ffmpeg failed")
    srt = write_srt(scenes, out_mp4.with_suffix(".en.srt"))
    return {"duration": total, "srt": str(srt), "chapters": chapter_lines(scenes)}


if __name__ == "__main__":
    import argparse
    from .config import settings
    ap = argparse.ArgumentParser()
    ap.add_argument("story"); ap.add_argument("out")
    ap.add_argument("--stills", default=None); ap.add_argument("--work", default="/tmp/motion-work")
    ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()
    cfg = settings()
    st = json.loads(Path(a.story).read_text())
    st = st.get("motion", st)  # a queue item or a bare story
    print(render(st, Path(a.out), cfg["voice"], Path(a.work), Path(a.stills) if a.stills else None, seed=a.seed))
