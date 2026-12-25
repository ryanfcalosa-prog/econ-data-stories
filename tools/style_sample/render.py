"""Median World style sample: 'Leprechaun economics' (~70 s, 16:9). Throwaway renderer."""
import json, math, subprocess, sys
import numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, "/home/user/econ-data-stories")
from econpipe import music

W, H, FPS = 1920, 1080, 30
BG = (244, 239, 230); NAVY = (20, 33, 61); RED = (228, 87, 46); GREY = (118, 118, 118)
LAND = (226, 218, 203); EDGE = (205, 196, 180); GREEN = (22, 155, 98); ORANGE = (255, 136, 62)
WHITE = (255, 255, 255); CREAM = BG

FD = "/usr/share/fonts/opentype/inter/"
_fc = {}
def F(name, size):
    key = (name, size)
    if key not in _fc:
        path = "/tmp/mw/fonts/DMSerifDisplay-Regular.ttf" if name == "serif" else FD + name + ".otf"
        _fc[key] = ImageFont.truetype(path, size)
    return _fc[key]

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def eo(x): x = clamp(x); return 1 - (1 - x) ** 3
def eio(x): x = clamp(x); return 3 * x * x - 2 * x * x * x
def back(x):
    x = clamp(x); c = 1.70158
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def lerp(a, b, t): return a + (b - a) * t
def mixc(c1, c2, t): return tuple(int(lerp(a, b, t)) for a, b in zip(c1, c2))

SCRIPT = json.load(open("/tmp/mw/scripts/script.json"))
DUR = json.load(open("/tmp/mw/audio/dur.json"))
LEAD, TAIL = 0.15, 0.45
scenes = []
t0 = 0.0
for s in SCRIPT:
    d = DUR[s["id"]] + LEAD + TAIL
    if s["id"] == "end": d += 1.8
    scenes.append(dict(id=s["id"], text=s["text"], start=t0, dur=d))
    t0 += d
TOTAL = t0

def at(sc, phrase):
    """Approximate time (scene-local) at which the narrator reaches `phrase`."""
    i = sc["text"].find(phrase); assert i >= 0, phrase
    return LEAD + DUR[sc["id"]] * i / len(sc["text"])

# ---------- map ----------
GEO = json.load(open("/home/user/econ-data-stories/econpipe/data/world110m.json"))

def make_map(bounds, size, highlight="IRL", hl_color=GREEN, others=True):
    lon0, lon1, lat0, lat1 = bounds
    w, h = size; S = 2
    img = Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    k = math.cos(math.radians((lat0 + lat1) / 2))
    sx = w * S / ((lon1 - lon0) * k); sy = h * S / (lat1 - lat0); sc = min(sx, sy)
    ox = (w * S - (lon1 - lon0) * k * sc) / 2; oy = (h * S - (lat1 - lat0) * sc) / 2
    def P(lon, lat): return (ox + (lon - lon0) * k * sc, oy + (lat1 - lat) * sc)
    for iso, polys in GEO.items():
        if iso == highlight or not others: continue
        for poly in polys:
            d.polygon([P(*p) for p in poly], fill=LAND, outline=EDGE, width=2)
    for poly in GEO[highlight]:
        d.polygon([P(*p) for p in poly], fill=hl_color)
    img = img.resize((w, h), Image.LANCZOS)
    # centroid of highlight
    pts = np.array(GEO[highlight][0]); cx, cy = P(pts[:, 0].mean(), pts[:, 1].mean())
    return img, (cx / S, cy / S)

EUROPE = (-14, 22, 36, 62)
MAP_R, IRL_R = make_map(EUROPE, (980, 900))          # right-side Europe map
MAP_R_POS = (880, 110)
IRL_PT = (MAP_R_POS[0] + IRL_R[0], MAP_R_POS[1] + IRL_R[1])
IRL_ONLY, _ = make_map((-10.8, -5.6, 51.2, 55.6), (520, 560), others=False)

# ---------- drawing helpers ----------
def text(d, xy, s, font, fill, anchor="la", alpha=1.0, base=None):
    if alpha <= 0: return
    if alpha < 1 and base is not None: fill = mixc(base, fill, alpha)
    d.text(xy, s, font=font, fill=fill, anchor=anchor)

def spaced(d, xy, s, font, fill, track=4, anchor="l"):
    x, y = xy
    total = sum(d.textlength(c, font=font) + track for c in s) - track
    if anchor == "m": x -= total / 2
    for c in s:
        d.text((x, y), c, font=font, fill=fill, anchor="lm"); x += d.textlength(c, font=font) + track

def rrect(d, box, r, fill=None, outline=None, width=1):
    d.rounded_rectangle(box, r, fill=fill, outline=outline, width=width)

def chrome(img, d, sc, gt, source=None, dark=False):
    fg = CREAM if dark else NAVY
    spaced(d, (80, 64), "MEDIAN WORLD", F("Inter-SemiBold", 22), fg, track=5)
    if source:
        d.text((80, 1022), source, font=F("Inter-Regular", 21), fill=(170, 170, 170) if dark else GREY, anchor="lm")
    d.rectangle((0, H - 6, int(W * gt / TOTAL), H), fill=RED)

def paste_alpha(img, layer, pos, alpha=1.0):
    if alpha <= 0: return
    if alpha < 1:
        a = layer.getchannel("A").point(lambda v: int(v * alpha)); layer = layer.copy(); layer.putalpha(a)
    img.paste(layer, (int(pos[0]), int(pos[1])), layer)

def arc_point(p0, p1, u, lift=180):
    x = lerp(p0[0], p1[0], u); y = lerp(p0[1], p1[1], u) - math.sin(math.pi * u) * lift
    return x, y

def box_icon(d, c, s, color, label=None):
    x, y = c
    d.rounded_rectangle((x - s, y - s, x + s, y + s), 6, fill=color)
    d.line((x - s, y - s * 0.25, x + s, y - s * 0.25), fill=WHITE, width=3)
    if label: d.text((x, y + s * 0.25), label, font=F("Inter-Bold", int(s * 0.8)), fill=WHITE, anchor="mm")

def plane(d, c, s, color, ang=-0.25):
    pts = [(1.0, 0), (0.25, 0.12), (-0.1, 0.75), (-0.28, 0.75), (-0.08, 0.12), (-0.7, 0.1), (-0.85, 0.35),
           (-0.98, 0.35), (-0.9, 0), (-0.98, -0.35), (-0.85, -0.35), (-0.7, -0.1), (-0.08, -0.12),
           (-0.28, -0.75), (-0.1, -0.75), (0.25, -0.12)]
    ca, sa = math.cos(ang), math.sin(ang)
    d.polygon([(c[0] + s * (x * ca - y * sa), c[1] + s * (x * sa + y * ca)) for x, y in pts], fill=color)

def tower(d, x, base, w, h, color):
    d.rectangle((x, base - h, x + w, base), fill=color)
    for r in range(int(h // 34)):
        for cidx in range(int(w // 26)):
            wx = x + 10 + cidx * 26; wy = base - h + 14 + r * 34
            if wx + 12 < x + w - 4: d.rectangle((wx, wy, wx + 12, wy + 18), fill=(70, 86, 120))

# ---------- scenes ----------
SRC_CSO = "Source: Central Statistics Office (CSO) Ireland, National Income and Expenditure 2015, July 2016"

def s_hook(img, d, sc, t):
    # map slides in from right with a slow push
    u = eo(t / 0.9)
    z = 1.0 + 0.06 * t / sc["dur"]
    m = MAP_R.resize((int(980 * z), int(900 * z)), Image.BILINEAR) if z > 1.001 else MAP_R
    paste_alpha(img, m, (MAP_R_POS[0] + (1 - u) * 300 - (m.width - 980) / 2, MAP_R_POS[1] - (m.height - 900) / 2), u)
    # pulse ring on Ireland
    for k in range(2):
        p = ((t - 0.6 - k * 0.7) % 1.6) / 1.6
        if t > 0.6:
            r = 20 + 90 * p
            d.ellipse((IRL_PT[0] - r, IRL_PT[1] - r, IRL_PT[0] + r, IRL_PT[1] + r), outline=mixc(BG, GREEN, 1 - p), width=4)
    a = eo((t - 0.2) / 0.5)
    spaced(d, (100, 300), "IRELAND · 2015", F("Inter-Bold", 34), mixc(BG, NAVY, a), track=6)
    v = 26 * eo((t - 0.3) / 1.8)
    d.text((90, 520), f"+{v:.0f}%", font=F("InterDisplay-Black", 270), fill=mixc(BG, RED, eo((t - 0.3) / 0.3)), anchor="lm")
    a2 = eo((t - 1.6) / 0.5)
    text(d, (100, 700), "economic growth (GDP)", F("Inter-Medium", 44), NAVY, alpha=a2, base=BG)
    tt = at(sc, "In a single")
    a3 = eo((t - tt) / 0.35)
    if a3 > 0:
        w = 420 * a3
        rrect(d, (100, 770, 100 + w, 840), 35, fill=NAVY)
        if a3 > 0.7: spaced(d, (100 + 210, 805), "IN ONE YEAR", F("Inter-Bold", 30), CREAM, track=5, anchor="m")

def s_revise(img, d, sc, t):
    t1 = at(sc, "The first"); t2 = at(sc, "Then,"); t3 = at(sc, "revised")
    # left card
    a = eo((t - t1 + 0.2) / 0.5); y = 300 + (1 - a) * 60
    if a > 0:
        rrect(d, (160, y, 820, y + 420), 28, fill=mixc(BG, WHITE, a), outline=mixc(BG, EDGE, a), width=3)
        spaced(d, (490, y + 70), "FIRST ESTIMATE", F("Inter-Bold", 30), mixc(BG, GREY, a), track=5, anchor="m")
        d.text((490, y + 230), "7.8%", font=F("InterDisplay-Black", 190), fill=mixc(BG, NAVY, a), anchor="mm")
        text(d, (490, y + 360), "GDP growth, 2015", F("Inter-Medium", 32), GREY, "mm", alpha=a, base=WHITE)
        s = eo((t - t2) / 0.45)
        if s > 0: d.line((250, y + 240, 250 + 480 * s, y + 215), fill=RED, width=14)
    # arrow + right card
    b = eo((t - t2 - 0.4) / 0.5)
    if b > 0:
        x0 = 850; d.line((x0, 510, x0 + 180 * b, 510), fill=RED, width=8)
        if b > 0.9: d.polygon([(x0 + 180, 488), (x0 + 215, 510), (x0 + 180, 532)], fill=RED)
    c = back((t - t3 + 0.3) / 0.6)
    if c > 0:
        cx, cy = 1450, 510; w2, h2 = 380 * c, 230 * c
        rrect(d, (cx - w2, cy - h2, cx + w2, cy + h2), 28, fill=NAVY)
        if c > 0.6:
            spaced(d, (cx, cy - 150), "REVISED · JULY 2016", F("Inter-Bold", 30), (190, 200, 220), track=5, anchor="m")
            v = lerp(7.8, 26.3, eo((t - t3) / 1.4))
            d.text((cx, cy + 10), f"{v:.1f}%", font=F("InterDisplay-Black", 200), fill=RED, anchor="mm")
            text(d, (cx, cy + 150), "Central Statistics Office", F("Inter-Medium", 32), (200, 208, 225), "mm",
                 alpha=eo((t - t3 - 0.8) / 0.5), base=NAVY)
    if t < t1:
        a0 = eo(t / 0.4)
        text(d, (960, 520), "Not a typo.", F("serif", 150), NAVY, "mm", alpha=a0 * (1 - eo((t - t1 + 0.3) / 0.3)), base=BG)

def s_compare(img, d, sc, t):
    d.text((100, 200), "GDP growth in 2015", font=F("serif", 84), fill=NAVY, anchor="ls")
    text(d, (102, 250), "percent, one year", F("Inter-Medium", 32), GREY, alpha=1, base=BG)
    rows = [("Ireland", 26.3, GREEN, 0.05), ("China", 7.0, NAVY, at(sc, "China") - 0.1), ("Euro area", 2.0, GREY, at(sc, "The euro") + 0.1)]
    for i, (lab, v, col, ts) in enumerate(rows):
        y = 400 + i * 190; a = eo((t - ts) / 0.9)
        if a <= 0: continue
        d.text((380, y), lab, font=F("Inter-Bold", 54), fill=mixc(BG, NAVY, eo((t - ts) / 0.3)), anchor="rm")
        w = 1180 * v / 26.3 * a
        rrect(d, (430, y - 52, 430 + max(w, 10), y + 52), 12, fill=col)
        lbl = f"{v * a:.1f}%" if i == 0 else f"~{v * a:.0f}%"
        d.text((430 + max(w, 10) + 30, y), lbl, font=F("InterDisplay-Black", 70), fill=col, anchor="lm")
    # "x4" callout
    k = eo((t - at(sc, "The euro") - 1.0) / 0.5)
    if k > 0:
        text(d, (1600, 260), "≈ 4× China", F("Inter-Bold", 44), RED, "mm", alpha=k, base=BG)

def s_question(img, d, sc, t):
    q = "A quarter richer?"; n = int(len(q) * clamp(t / 1.2))
    d.text((960, 430), q[:n], font=F("serif", 170), fill=NAVY, anchor="mm")
    # 4 people icons, one "extra" ghost appears = quarter richer
    for i in range(5):
        x = 960 - 2 * 130 + i * 130; y = 630
        col = NAVY if i < 4 else mixc(BG, ORANGE, eo((t - 0.8) / 0.5))
        if i < 4 or t > 0.8:
            d.ellipse((x - 22, y - 70, x + 22, y - 26), fill=col); rrect(d, (x - 40, y - 18, x + 40, y + 60), 22, fill=col)
    tn = at(sc, "Not really")
    s = back((t - tn) / 0.45)
    if s > 0:
        lay = Image.new("RGBA", (760, 200), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
        rrect(ld, (10, 10, 750, 190), 20, outline=RED, width=12)
        ld.text((380, 100), "NOT REALLY", font=F("InterDisplay-Black", 110), fill=RED, anchor="mm")
        lay = lay.rotate(8, resample=Image.BICUBIC, expand=True)
        sz = max(1, int(lay.width * (2.2 - 1.2 * s))), max(1, int(lay.height * (2.2 - 1.2 * s)))
        lay = lay.resize(sz, Image.BILINEAR)
        paste_alpha(img, lay, (960 - sz[0] / 2, 860 - sz[1] / 2), clamp(s))

def flyers(d, t, start, every, n, src, dst, draw_fn, dur=1.5, lift=200):
    for i in range(n):
        u = (t - start - i * every) / dur
        if 0 <= u <= 1:
            draw_fn(arc_point(src(i), dst, eio(u), lift), u)

def s_move(img, d, sc, t):
    paste_alpha(img, MAP_R, MAP_R_POS, 1)
    spaced(d, (100, 210), "MULTINATIONALS", F("Inter-Bold", 30), NAVY, track=5)
    for i, (x, h) in enumerate([(100, 300), (230, 380), (360, 250)]):
        a = eo((t - 0.1 - i * 0.15) / 0.5)
        tower(d, x, 640, 110, h * a, NAVY)
    colors = [RED, ORANGE, NAVY]
    flyers(d, t, 0.8, 0.55, 14, lambda i: (155 + (i % 3) * 130, 640 - [300, 380, 250][i % 3]), IRL_PT,
           lambda p, u: box_icon(d, p, 22, colors[int(p[0]) % 3 if False else 0] if False else RED, "€"), dur=1.6, lift=260)
    # glow on Ireland grows as assets arrive
    g = clamp((t - 2.0) / 6)
    r = 30 + 40 * g
    d.ellipse((IRL_PT[0] - r, IRL_PT[1] - r, IRL_PT[0] + r, IRL_PT[1] + r), outline=GREEN, width=5)
    tc = at(sc, "The statistics")
    a = eo((t - tc) / 0.6)
    if a > 0:
        y = 700 + (1 - a) * 40
        rrect(d, (90, y, 860, y + 285), 24, fill=NAVY)
        spaced(d, (130, y + 52), "CAPITAL STOCK IN IRELAND, 2015", F("Inter-Bold", 26), (190, 200, 220), track=3)
        v = 300 * eo((t - tc - 0.2) / 2.2)
        d.text((130, y + 160), f"+€{v:.0f} billion", font=F("InterDisplay-Black", 92), fill=RED, anchor="lm")
        text(d, (130, y + 238), "added in a single year", F("Inter-Medium", 28), (200, 208, 225), alpha=1, base=NAVY)

def s_apple(img, d, sc, t):
    paste_alpha(img, MAP_R, MAP_R_POS, 1)
    tb = at(sc, "Aircraft")
    # beat A: IP documents
    a = eo((t - 0.1) / 0.5)
    if a > 0:
        rrect(d, (90, 230, 760, 470), 24, fill=mixc(BG, WHITE, a), outline=mixc(BG, EDGE, a), width=3)
        spaced(d, (130, 285), "INTELLECTUAL PROPERTY", F("Inter-Bold", 28), mixc(BG, GREY, a), track=4)
        d.text((130, 370), "Apple", font=F("serif", 96), fill=mixc(BG, NAVY, a), anchor="lm")
        text(d, (130, 435), "patents & rights moved to an Irish subsidiary", F("Inter-Medium", 27), GREY, alpha=a, base=WHITE)
    def doc(p, u):
        x, y = p; d.polygon([(x - 26, y - 34), (x + 14, y - 34), (x + 26, y - 22), (x + 26, y + 34), (x - 26, y + 34)], fill=NAVY)
        for k in range(3): d.line((x - 16, y - 14 + k * 14, x + 16, y - 14 + k * 14), fill=WHITE, width=3)
    flyers(d, t, 0.6, 0.45, int(max(0, tb - 1.4) / 0.45) + 1, lambda i: (700, 350), IRL_PT, doc, dur=1.4, lift=160)
    # beat B: planes
    b = eo((t - tb + 0.1) / 0.5)
    if b > 0:
        rrect(d, (90, 560, 760, 760), 24, fill=mixc(BG, WHITE, b), outline=mixc(BG, EDGE, b), width=3)
        spaced(d, (130, 615), "PLUS", F("Inter-Bold", 28), mixc(BG, GREY, b), track=4)
        d.text((130, 695), "Aircraft leasing", font=F("serif", 80), fill=mixc(BG, NAVY, b), anchor="lm")
    for i in range(4):
        u = (t - tb - i * 0.5) / 1.8
        if 0 <= u <= 1:
            p = arc_point((760, 700), IRL_PT, eio(u), 120)
            plane(d, p, 46, RED, ang=-0.35 + 0.5 * u)
    pu = clamp((t - 1.8) / 0.3) * (0.5 + 0.5 * math.sin(t * 6))
    r = 34 + 8 * pu
    d.ellipse((IRL_PT[0] - r, IRL_PT[1] - r, IRL_PT[0] + r, IRL_PT[1] + r), outline=GREEN, width=5)

def s_flow(img, d, sc, t):
    cx, cy = 960, 480
    paste_alpha(img, IRL_ONLY, (cx - 260, cy - 280), 1)
    a = eo((t - 0.2) / 0.5)
    text(d, (420, 200), "Profits counted here", F("Inter-Bold", 40), NAVY, "mm", alpha=a, base=BG)
    tb = at(sc, "but most")
    b = eo((t - tb) / 0.5)
    text(d, (1500, 200), "…then flowed back out", F("Inter-Bold", 40), RED, "mm", alpha=b, base=BG)
    # coins: in from left, out to right after tb
    for i in range(40):
        st = 0.3 + i * 0.18; u = (t - st) / 2.2
        if not 0 <= u <= 1: continue
        y = cy - 140 + (i * 53) % 280
        x = lerp(80, cx, u * 2) if u < 0.5 else (cx if st + 1.1 < tb or i % 5 == 0 else lerp(cx, 1860, (u - 0.5) * 2))
        if u >= 0.5 and i % 5 == 0: continue  # one in five stays
        if u >= 0.5 and st + 1.1 < tb: continue
        col = ORANGE
        d.ellipse((x - 20, y - 20, x + 20, y + 20), fill=col, outline=(200, 100, 40), width=3)
        d.text((x, y + 1), "€", font=F("Inter-Bold", 24), fill=WHITE, anchor="mm")
    tw = at(sc, "Irish wages")
    c = eo((t - tw) / 0.5)
    if c > 0:
        y = 820 + (1 - c) * 40
        rrect(d, (560, y, 1360, y + 130), 24, fill=NAVY)
        d.text((620, y + 65), "Irish wages", font=F("Inter-Bold", 48), fill=CREAM, anchor="lm")
        d.text((1000, y + 65), "+26%", font=F("InterDisplay-Black", 70), fill=(150, 160, 185), anchor="lm")
        s = eo((t - tw - 0.6) / 0.35)
        if s > 0: d.line((990, y + 70, 990 + 210 * s, y + 58), fill=RED, width=10)
        text(d, (1230, y + 65), "no", F("InterDisplay-Black", 60), RED, "lm", alpha=s, base=NAVY)

def s_krugman(img, d, sc, t):
    d.rectangle((0, 0, W, H), fill=NAVY)
    a = eo(t / 0.5)
    spaced(d, (960, 330), "ECONOMIST PAUL KRUGMAN · JULY 2016", F("Inter-Bold", 30), mixc(NAVY, (180, 190, 210), a), track=6, anchor="m")
    tq = at(sc, "leprechaun")
    q = "“Leprechaun economics”"; n = int(len(q) * clamp((t - tq + 0.2) / 1.0))
    d.text((960, 540), q[:n], font=F("serif", 150), fill=CREAM, anchor="mm")
    s = eo((t - tq - 1.0) / 0.5)
    if s > 0: d.line((960 - 500 * s, 650, 960 + 500 * s, 650), fill=GREEN, width=8)

GDP = {}
for line in open("/tmp/mw/gdp.csv"):
    p = line.strip().split(",")
    if p[0] == "Ireland" and 2008 <= int(p[2]) <= 2024: GDP[int(p[2])] = float(p[3]) / 1e9
YRS = sorted(GDP)

def s_gni(img, d, sc, t):
    d.text((100, 190), "Ireland's GDP", font=F("serif", 80), fill=NAVY, anchor="ls")
    text(d, (102, 240), "billion US dollars, current prices", F("Inter-Medium", 30), GREY, alpha=1, base=BG)
    x0, x1, y0, y1 = 170, 1150, 930, 320; vmax = 650
    X = lambda yr: x0 + (yr - YRS[0]) / (YRS[-1] - YRS[0]) * (x1 - x0)
    Y = lambda v: y0 - v / vmax * (y0 - y1)
    for v in (0, 200, 400, 600):
        d.line((x0, Y(v), x1, Y(v)), fill=EDGE, width=1)
        d.text((x0 - 14, Y(v)), f"{v}", font=F("Inter-Regular", 24), fill=GREY, anchor="rm")
    for yr in (2008, 2012, 2016, 2020, 2024):
        d.text((X(yr), y0 + 30), str(yr), font=F("Inter-Regular", 24), fill=GREY, anchor="mm")
    u = eio(t / 3.2); last = YRS[0] + u * (YRS[-1] - YRS[0])
    pts = [(X(yr), Y(GDP[yr])) for yr in YRS if yr <= last]
    if len(pts) >= 1:
        i = int(last); fr = last - i
        if i < YRS[-1]: pts.append((X(last), Y(lerp(GDP[i], GDP[i + 1], fr))))
        if len(pts) > 1: d.line(pts, fill=NAVY, width=7, joint="curve")
        ex, ey = pts[-1]; d.ellipse((ex - 9, ey - 9, ex + 9, ey + 9), fill=NAVY)
    if last >= 2015:
        k = eo((t - 1.4) / 0.4)
        d.line([(X(2014), Y(GDP[2014])), (X(2015), Y(GDP[2015]))], fill=RED, width=9)
        text(d, (X(2015) - 10, Y(GDP[2015]) - 70), "2015", F("Inter-Bold", 34), RED, "mm", alpha=k, base=BG)
    if last >= 2024:
        k = eo((t - 3.3) / 0.4)
        text(d, (X(2024) - 10, Y(GDP[2024]) - 45), f"${GDP[2024]:.0f} bn", F("Inter-Bold", 34), NAVY, "rm", alpha=k, base=BG)
    tm = at(sc, "modified")
    c = eo((t - tm) / 0.6)
    if c > 0:
        x = 1260 + (1 - c) * 60
        rrect(d, (x, 330, x + 580, 860), 26, fill=NAVY)
        spaced(d, (x + 40, 390), "IRELAND'S OWN MEASURE", F("Inter-Bold", 24), (190, 200, 220), track=3)
        d.text((x + 40, 480), "Modified GNI", font=F("serif", 74), fill=CREAM, anchor="lm")
        lines = ["published since 2017", "removes IP and aircraft", "leasing effects"]
        for j, ln in enumerate(lines):
            text(d, (x + 40, 570 + j * 46), ln, F("Inter-Medium", 32), (210, 216, 230), alpha=eo((t - tm - 0.3 - j * 0.15) / 0.4), base=NAVY)
        ts = at(sc, "It shows")
        s = eo((t - ts) / 0.5)
        if s > 0:
            rrect(d, (x + 40, 740, x + 40 + 500 * s, 810), 35, fill=RED)
            if s > 0.8: d.text((x + 290, 775), "a much smaller economy", font=F("Inter-Bold", 30), fill=WHITE, anchor="mm")

LOGO = None
def s_end(img, d, sc, t):
    # bell curve draws, median line drops, wordmark
    cx, base, w, h = 960, 470, 520, 260
    u = eio(t / 1.2)
    xs = np.linspace(-1, 1, 120)[: max(2, int(120 * u))]
    pts = [(cx + x * w / 2, base - h * math.exp(-(x * 2.2) ** 2)) for x in xs]
    d.line(pts, fill=NAVY, width=12, joint="curve")
    m = eo((t - 1.0) / 0.4)
    if m > 0: d.line((cx, base - h - 20, cx, base - h - 20 + (h + 40) * m), fill=RED, width=10)
    a = eo((t - 1.2) / 0.5)
    text(d, (960, 600), "Median World", F("serif", 110), NAVY, "mm", alpha=a, base=BG)
    tq = at(sc, "So when")
    b = eo((t - 0.2) / 0.5)
    text(d, (960, 760), "Ask where the money actually lives.", F("Inter-SemiBold", 46), RED, "mm", alpha=b, base=BG)
    tf = at(sc, "Follow")
    c = eo((t - tf) / 0.5)
    if c > 0:
        rrect(d, (960 - 260 * c, 840, 960 + 260 * c, 920), 40, fill=NAVY)
        if c > 0.8: spaced(d, (960, 880), "FOLLOW FOR MORE", F("Inter-Bold", 30), CREAM, track=5, anchor="m")

SCENES = dict(hook=(s_hook, SRC_CSO), revise=(s_revise, SRC_CSO),
              compare=(s_compare, "Sources: CSO Ireland (2016 release); World Bank, GDP growth (annual %)"),
              question=(s_question, None), move=(s_move, "Source: CSO Ireland, National Income and Expenditure 2015"),
              apple=(s_apple, "Sources: CSO Ireland; analyses of Apple's 2015 restructuring published 2017–2018"),
              flow=(s_flow, "Source: CSO Ireland"), krugman=(s_krugman, "Paul Krugman on Twitter, 12 July 2016"),
              gni=(s_gni, "Data: World Bank, GDP (current US$); CSO Ireland, modified GNI (GNI*)"), end=(s_end, None))

def frame(sc, t, gt):
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    fn, src = SCENES[sc["id"]]
    fn(img, d, sc, t)
    chrome(img, d, sc, gt, src, dark=sc["id"] == "krugman")
    return img

XF = 0.3
def render_at(gt):
    for i, sc in enumerate(scenes):
        if sc["start"] <= gt < sc["start"] + sc["dur"] or i == len(scenes) - 1:
            break
    t = gt - sc["start"]; img = frame(sc, t, gt)
    if i > 0 and t < XF:
        prev = scenes[i - 1]; pimg = frame(prev, gt - prev["start"], gt)
        img = Image.blend(pimg, img, eio(t / XF))
    return img

if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "stills":
        for i, sc in enumerate(scenes):
            for f in (0.35, 0.92):
                render_at(sc["start"] + sc["dur"] * f).save(f"/tmp/mw/stills/{i:02d}_{sc['id']}_{int(f*100)}.jpg", quality=85)
        print("total", TOTAL)
    else:
        # audio
        SR = 24000
        nar = np.zeros(int((TOTAL + 0.5) * SR), np.float32)
        for sc in scenes:
            a, sr = sf.read(f"/tmp/mw/audio/{sc['id']}.wav", dtype="float32")
            o = int((sc["start"] + LEAD) * SR); nar[o:o + len(a)] += a
        sf.write("/tmp/mw/audio/full.wav", music.mix(nar, seed=7), SR)
        n = int(TOTAL * FPS)
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                              "-i", "-", "-i", "/tmp/mw/audio/full.wav", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                              "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", sys.argv[2]],
                             stdin=subprocess.PIPE)
        for k in range(n):
            p.stdin.write(render_at(k / FPS).tobytes())
            if k % 300 == 0: print(k, n, flush=True)
        p.stdin.close(); p.wait(); print("done", TOTAL)
