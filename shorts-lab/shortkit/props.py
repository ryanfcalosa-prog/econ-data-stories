"""Reusable flat-vector props. All take a Pen and 1x coordinates."""
import math
import random

from .core import (INK, WHITE, YELLOW, ORANGE, RED, GREEN, TEAL, BLUE, PURPLE,
                   PINK, GREY, CREAM, ease_out, ease_back, seg, lerp, mix, clamp)

ONION = (232, 170, 110)
ONION_DARK = (196, 128, 74)
ONION_FLESH = (250, 236, 200)
WOOD = (214, 160, 105)
WOOD_DARK = (170, 118, 72)
SKIN = (255, 214, 180)
STEEL = (210, 216, 228)


def onion(pen, cx, cy, r, cut=0.0):
    """whole onion; cut>0 slides the right half away showing rings."""
    if cut <= 0:
        pen.poly([(cx, cy - r * 1.45), (cx - r * 0.25, cy - r * 0.85),
                  (cx + r * 0.25, cy - r * 0.85)], fill=ONION_DARK)
        pen.circle(cx, cy, r, fill=ONION)
        for k in (-0.5, 0, 0.5):
            pen.arc((cx - r * (0.35 + abs(k) * 0.6) + k * r * 0.4, cy - r * 0.95,
                     cx + r * (0.35 + abs(k) * 0.6) + k * r * 0.4, cy + r * 0.95),
                    250 if k < 0 else 280, 110 if k <= 0 else 70, ONION_DARK, 5)
        return
    off = cut * r * 0.5
    pen.d.pieslice([(cx - r - off) * 2, (cy - r) * 2, (cx + r - off) * 2, (cy + r) * 2],
                   90, 270, fill=ONION)
    pen.arc((cx - r - off, cy - r, cx + r - off, cy + r), 90, 270, INK, 8)
    # cut face (right half)
    x0 = cx + off
    pen.ellipse((x0 - r * 0.35, cy - r, x0 + r * 0.35, cy + r), fill=ONION_FLESH)
    for k in range(1, 4):
        pen.ellipse((x0 - r * 0.35 * k / 4, cy - r * k / 4,
                     x0 + r * 0.35 * k / 4, cy + r * k / 4), fill=None,
                    outline=ONION_DARK, width=4)
    pen.line([(cx - off, cy - r), (cx - off, cy + r)], INK, 8)


def board(pen, x0, y0, x1, y1):
    pen.rect((x0, y0, x1, y1), fill=WOOD, r=30)
    for k in range(3):
        y = y0 + (y1 - y0) * (0.3 + 0.2 * k)
        pen.line([(x0 + 60, y), (x1 - 160 + 40 * k, y)], WOOD_DARK, 5)
    pen.circle(x1 - 60, y0 + 50, 16, fill=CREAM, width=5)


def knife(pen, x, y, angle=0.0, scale=1.0, dull=False):
    """knife with blade pointing left; (x,y) = blade/handle joint."""
    ca, sa = math.cos(angle), math.sin(angle)

    def tr(px, py):
        return (x + (px * ca - py * sa) * scale, y + (px * sa + py * ca) * scale)

    thick = 60 if dull else 34
    blade = [tr(0, -thick), tr(-360, -thick * 0.6), tr(-420, 10), tr(0, 18)]
    pen.poly(blade, fill=STEEL if not dull else (175, 178, 188))
    if not dull:
        pen.line([tr(-20, 8), tr(-380, 6)], WHITE, 5)
    handle = [tr(0, -36), tr(220, -30), tr(230, 22), tr(0, 22)]
    pen.poly(handle, fill=(60, 64, 90))
    for k in (60, 140):
        pen.circle(*tr(k, -5), 9 * scale, fill=STEEL, width=4)


def cell(pen, x0, y0, x1, y1, broken=0.0, fill=(255, 246, 222)):
    """rounded onion cell; broken 0..1 opens a jagged gap in the wall."""
    if broken <= 0:
        pen.rect((x0, y0, x1, y1), fill=fill, r=60, width=10)
        return
    g = broken * 70
    xm = (x0 + x1) / 2
    pen.rect((x0, y0, x1, y1), fill=fill, outline=None, r=60)
    pen.rect((x0, y0, x1, y1), fill=None, r=60, width=10)
    # jagged crack across the top wall
    pts = [(xm - g, y0 - 30), (xm - g * 0.3, y0 + 20), (xm + g * 0.2, y0 - 10),
           (xm + g, y0 + 30)]
    pen.poly([(xm - g - 20, y0 - 30), (xm + g + 20, y0 - 30), (xm + g + 20, y0 + 30),
              (xm - g - 20, y0 + 30)], fill=fill, outline=None)
    pen.line(pts, RED, 8)


def sulfur_dot(pen, x, y, r=20):
    pen.circle(x, y, r, fill=YELLOW, width=5)
    pen.text(x, y + 1, "S", size=int(r * 1.1), weight="Black")


def enzyme(pen, x, y, r=30, color=GREEN, mouth=0.5):
    """pac-man style enzyme"""
    a = 30 * mouth
    pen.d.pieslice([(x - r) * 2, (y - r) * 2, (x + r) * 2, (y + r) * 2], a, 360 - a,
                   fill=color, outline=INK, width=10)
    pen.circle(x + r * 0.15, y - r * 0.45, r * 0.13, fill=INK, outline=None)


def gas_molecule(pen, x, y, s=1.0, color=PURPLE):
    pen.line([(x - 34 * s, y + 10 * s), (x, y - 12 * s), (x + 38 * s, y + 14 * s)], INK, 7)
    pen.circle(x - 34 * s, y + 10 * s, 18 * s, fill=YELLOW, width=5)
    pen.circle(x, y - 12 * s, 22 * s, fill=color, width=5)
    pen.circle(x + 38 * s, y + 14 * s, 15 * s, fill=RED, width=5)


def face(pen, cx, cy, r, teary=0.0, squint=0.0):
    pen.circle(cx, cy, r, fill=SKIN)
    pen.arc((cx - r * 0.95, cy - r * 1.05, cx + r * 0.95, cy - r * 0.1), 200, 340, (120, 80, 60), 30)
    for sx in (-1, 1):
        ex, ey = cx + sx * r * 0.36, cy - r * 0.05
        if squint > 0.5:
            pen.line([(ex - 26, ey - 10 * sx * 0), (ex + 26, ey)], INK, 8)
        else:
            pen.circle(ex, ey, r * 0.12, fill=WHITE, width=6)
            pen.circle(ex, ey, r * 0.06, fill=INK, outline=None)
        if teary > 0:
            for k in range(3):
                ph = (teary * 3 + k / 3) % 1
                pen.d.ellipse([(ex - 10) * 2, (ey + 30 + ph * 140) * 2,
                               (ex + 10) * 2, (ey + 58 + ph * 140) * 2],
                              fill=(120, 190, 255), outline=INK, width=6)
    pen.arc((cx - r * 0.3, cy + r * 0.25, cx + r * 0.3, cy + r * 0.65), 200, 340, INK, 8)


def eye(pen, cx, cy, w, open_=1.0):
    h = w * 0.45 * open_
    pen.ellipse((cx - w / 2, cy - h, cx + w / 2, cy + h), fill=WHITE, width=10)
    if open_ > 0.3:
        pen.circle(cx, cy, min(h, w * 0.2), fill=(110, 160, 120), width=8)
        pen.circle(cx, cy, min(h, w * 0.2) * 0.45, fill=INK, outline=None)
        pen.circle(cx + w * 0.05, cy - w * 0.06, w * 0.03, fill=WHITE, outline=None)


def droplets(pen, cx, cy, n, spread, t, seed=1, color=(150, 205, 255)):
    rnd = random.Random(seed)
    for _ in range(n):
        ang = rnd.uniform(-2.6, -0.5)
        sp = rnd.uniform(0.4, 1.0) * spread
        x = cx + math.cos(ang) * sp * t
        y = cy + math.sin(ang) * sp * t + 260 * t * t
        pen.circle(x, y, rnd.uniform(5, 11), fill=color, width=3)


def snowflake(pen, cx, cy, r, color=BLUE):
    for k in range(3):
        a = k * math.pi / 3
        pen.line([(cx - r * math.cos(a), cy - r * math.sin(a)),
                  (cx + r * math.cos(a), cy + r * math.sin(a))], color, 10)


def speech_bubble(pen, cx, cy, w, h, fill=WHITE):
    pen.poly([(cx - w * 0.25, cy + h / 2 - 6), (cx - w * 0.36, cy + h / 2 + 60),
              (cx - w * 0.08, cy + h / 2 - 6)], fill=fill)
    pen.rect((cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), fill=fill, r=50)
    pen.rect((cx - w * 0.3, cy + h / 2 - 20, cx - w * 0.06, cy + h / 2 + 4), fill=fill, outline=None)
