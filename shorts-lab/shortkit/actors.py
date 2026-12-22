"""Animated prop library ("actors"). Every actor idles on its own (steam, blink,
bob, pulse) and some take a state. Muse picks actors by name from CATALOG.

draw(pen, x, y, s, t, state, p): centre (x, y), size s (~radius in px),
t seconds into the scene, p scene progress 0..1.
"""
import math

from .core import (INK, WHITE, YELLOW, ORANGE, RED, GREEN, TEAL, BLUE, PURPLE,
                   PINK, GREY, CREAM, SKY, ease_out, ease_back, seg, lerp, mix,
                   clamp)
from . import props as P

FUR = (167, 119, 74)
FUR_DARK = (59, 45, 38)
FUR_ORANGE = (232, 137, 47)
MUZZLE = (255, 250, 242)
EAR_PINK = (244, 169, 160)
CHEEK = (233, 115, 123)
COFFEE = (111, 70, 45)
COFFEE_LIGHT = (176, 122, 80)
CUP = (255, 255, 255)
BRAIN = (255, 170, 185)
BRAIN_DARK = (220, 120, 140)
NIGHT = (40, 50, 100)
SKIN = (255, 214, 180)


def bob(t, amp=8, speed=2.2, phase=0.0):
    return amp * math.sin(t * speed + phase)


# ---------------------------------------------------------------- mascot
def moli(pen, x, y, s, t, state="curious", p=0.0, tail=True, still=False):
    """Moli the calico cat: head + question-mark tail. states: curious,
    surprised, sleepy, happy, thinking, wow. tail=False/still=True is used by
    the full-body rig (shortkit.moli_rig), which owns the tail and motion."""
    if not still:
        y += bob(t, 6, 2.4)
    if tail:
        _moli_tail(pen, x, y, s, t)
    _moli_head(pen, x, y, s, t, state)


def _moli_tail(pen, x, y, s, t):
    # tail as a waving question mark behind the head (as in the channel logo)
    sw = math.sin(t * 2.0) * 0.15
    hx, hy, hr = x + s * 0.78, y - s * 1.45, s * 0.42
    pts = [(hx + hr * math.cos(a), hy + hr * math.sin(a))
           for a in [math.pi + sw + k * (1.5 * math.pi) / 20 for k in range(21)]]
    pts.append((hx + s * 0.02, y - s * 0.6))
    pen.line(pts, INK, s * 0.34)
    pen.line(pts, FUR, s * 0.22)
    for k in (5, 10, 15):
        pen.circle(pts[k][0], pts[k][1], s * 0.07, fill=FUR_DARK, outline=None)
    pen.circle(pts[0][0], pts[0][1], s * 0.14, fill=FUR_DARK, width=s * 0.05)


def _moli_head(pen, x, y, s, t, state):
    # ears
    for sx in (-1, 1):
        ex = x + sx * s * 0.62
        pen.poly([(ex - s * 0.22, y - s * 0.55), (ex + sx * s * 0.05, y - s * 1.08),
                  (ex + s * 0.22, y - s * 0.55)], fill=FUR if sx < 0 else FUR_ORANGE, width=s * 0.07)
        pen.poly([(ex - s * 0.1, y - s * 0.62), (ex + sx * s * 0.04, y - s * 0.92),
                  (ex + s * 0.1, y - s * 0.62)], fill=EAR_PINK, outline=None)
    # head
    pen.circle(x, y, s, fill=FUR, width=s * 0.08)
    pen.d.chord([(x - s * 0.95) * 2, (y - s * 0.95) * 2, (x + s * 0.95) * 2, (y + s * 0.95) * 2],
                -70, 30, fill=FUR_ORANGE)
    pen.ellipse((x - s * 0.55, y - s * 0.05, x + s * 0.55, y + s * 0.95), fill=MUZZLE, outline=None)
    pen.circle(x, y, s, fill=None, width=s * 0.08)
    for k in (-0.12, 0, 0.12):
        pen.line([(x + k * s, y - s * 0.95), (x + k * s * 1.2, y - s * 0.65)], FUR_DARK, s * 0.06)
    # eyes
    blink = (t % 3.2) < 0.12 and state not in ("surprised", "wow")
    er = s * 0.2
    for sx in (-1, 1):
        ex, ey = x + sx * s * 0.36, y - s * 0.05
        if state == "sleepy" or blink:
            pen.arc((ex - er, ey - er, ex + er, ey + er), 20, 160, INK, s * 0.06)
        elif state == "happy":
            pen.arc((ex - er, ey - er * 0.4, ex + er, ey + er * 1.2), 200, 340, INK, s * 0.07)
        else:
            big = 1.25 if state in ("surprised", "wow") else 1.0
            pen.circle(ex, ey, er * big, fill=WHITE, width=s * 0.06)
            look = s * 0.04 * math.sin(t * 1.3)
            pen.circle(ex + look, ey + s * 0.02, er * 0.5 * big, fill=INK, outline=None)
            pen.circle(ex + look + er * 0.2, ey - er * 0.2, er * 0.15, fill=WHITE, outline=None)
        # brows
        lift = s * (0.12 if state in ("surprised", "wow", "curious") else 0.0)
        tilt = sx * (s * 0.06 if state == "thinking" else 0)
        pen.line([(ex - er, ey - er * 1.5 - lift + tilt), (ex + er, ey - er * 1.7 - lift - tilt)],
                 INK, s * 0.06)
    pen.circle(x - s * 0.5, y + s * 0.3, s * 0.1, fill=CHEEK, outline=None)
    pen.circle(x + s * 0.5, y + s * 0.3, s * 0.1, fill=CHEEK, outline=None)
    pen.poly([(x - s * 0.08, y + s * 0.2), (x + s * 0.08, y + s * 0.2), (x, y + s * 0.3)],
             fill=EAR_PINK, width=s * 0.03)
    if state in ("surprised", "wow"):
        pen.ellipse((x - s * 0.1, y + s * 0.38, x + s * 0.1, y + s * 0.6), fill=INK, outline=None)
    elif state == "happy":
        pen.arc((x - s * 0.18, y + s * 0.25, x + s * 0.18, y + s * 0.55), 20, 160, INK, s * 0.05)
    else:
        pen.line([(x - s * 0.15, y + s * 0.45), (x - s * 0.05, y + s * 0.4), (x + s * 0.05, y + s * 0.47),
                  (x + s * 0.15, y + s * 0.42)], INK, s * 0.045)
    for sx in (-1, 1):
        for k in (-0.06, 0.08):
            pen.line([(x + sx * s * 0.45, y + s * (0.28 + k)), (x + sx * s * 0.95, y + s * (0.22 + k * 2))],
                     (80, 80, 90), s * 0.025)
    if state == "sleepy":
        zzz(pen, x + s * 0.9, y - s * 0.9, s * 0.5, t)
    if state == "thinking":
        for i in range(3):
            pen.circle(x + s * (1.0 + i * 0.3), y - s * (0.8 + i * 0.35), s * (0.06 + i * 0.04),
                       fill=WHITE, width=s * 0.03)
    if state == "wow":
        for i in range(6):
            a = t * 2 + i * math.pi / 3
            pen.line([(x + math.cos(a) * s * 1.25, y + math.sin(a) * s * 1.25),
                      (x + math.cos(a) * s * 1.45, y + math.sin(a) * s * 1.45)], YELLOW, s * 0.07)


# ---------------------------------------------------------------- people & body
def person(pen, x, y, s, t, state="neutral", p=0.0):
    """head + shoulders. states: sleepy, awake, happy, sad, crying, yawning, neutral"""
    y += bob(t, 4, 1.8)
    pen.ellipse((x - s * 0.95, y + s * 0.7, x + s * 0.95, y + s * 1.9), fill=TEAL, width=s * 0.07)
    pen.circle(x, y, s * 0.8, fill=SKIN, width=s * 0.07)
    pen.d.chord([(x - s * 0.82) * 2, (y - s * 0.85) * 2, (x + s * 0.82) * 2, (y + s * 0.3) * 2],
                180, 360, fill=(90, 60, 45))
    pen.arc((x - s * 0.8, y - s * 0.8, x + s * 0.8, y + s * 0.8), 180, 360, INK, s * 0.07)
    for sx in (-1, 1):
        ex, ey = x + sx * s * 0.3, y + s * 0.1
        if state in ("sleepy", "yawning"):
            pen.line([(ex - s * 0.13, ey), (ex + s * 0.13, ey)], INK, s * 0.06)
            pen.arc((ex - s * 0.15, ey - s * 0.18, ex + s * 0.15, ey + s * 0.02), 200, 340, INK, s * 0.04)
        else:
            big = 1.35 if state == "awake" else 1.0
            pen.circle(ex, ey, s * 0.11 * big, fill=WHITE, width=s * 0.04)
            pen.circle(ex, ey, s * 0.05 * big, fill=INK, outline=None)
        if state == "crying":
            ph = (t * 1.2 + (0.5 if sx > 0 else 0)) % 1
            pen.ellipse((ex - s * 0.05, ey + s * (0.15 + ph * 0.5), ex + s * 0.05, ey + s * (0.27 + ph * 0.5)),
                        fill=(120, 190, 255), width=s * 0.025)
    my = y + s * 0.45
    if state == "yawning":
        o = 0.12 + 0.1 * abs(math.sin(t * 1.5))
        pen.ellipse((x - s * 0.13, my - s * o, x + s * 0.13, my + s * o), fill=(120, 40, 50), width=s * 0.04)
    elif state in ("happy", "awake"):
        pen.d.chord([(x - s * 0.22) * 2, (my - s * 0.18) * 2, (x + s * 0.22) * 2, (my + s * 0.18) * 2],
                    0, 180, fill=WHITE, outline=INK, width=int(s * 0.08))
    elif state in ("sad", "crying"):
        pen.arc((x - s * 0.2, my, x + s * 0.2, my + s * 0.3), 200, 340, INK, s * 0.05)
    else:
        pen.line([(x - s * 0.15, my), (x + s * 0.15, my)], INK, s * 0.05)
    if state == "sleepy":
        zzz(pen, x + s * 0.8, y - s * 0.9, s * 0.45, t)
    if state == "awake":
        for i in range(5):
            a = -math.pi / 2 + (i - 2) * 0.45
            r0 = s * (1.0 + 0.06 * math.sin(t * 10))
            pen.line([(x + math.cos(a) * r0, y + math.sin(a) * r0),
                      (x + math.cos(a) * r0 * 1.25, y + math.sin(a) * r0 * 1.25)], YELLOW, s * 0.07)


def brain(pen, x, y, s, t, state="normal", p=0.0):
    """states: normal, active (sparks), sleepy (dim + zzz)"""
    pulse = 1 + 0.03 * math.sin(t * 4)
    s *= pulse
    col = BRAIN if state != "sleepy" else mix(BRAIN, GREY, 0.4)
    pen.ellipse((x - s, y - s * 0.75, x + s, y + s * 0.75), fill=col, width=s * 0.07)
    pen.line([(x, y - s * 0.72), (x, y + s * 0.7)], BRAIN_DARK, s * 0.05)
    for sx in (-1, 1):
        for k in range(3):
            cx = x + sx * s * (0.3 + 0.2 * k)
            pen.arc((cx - s * 0.25, y - s * (0.55 - 0.3 * k), cx + s * 0.25, y + s * (0.05 + 0.2 * k)),
                    200 if sx < 0 else -20, 340 if sx < 0 else 120, BRAIN_DARK, s * 0.05)
    pen.ellipse((x - s * 0.25, y + s * 0.6, x + s * 0.15, y + s * 1.0), fill=col, width=s * 0.06)
    if state == "active":
        for i in range(6):
            a = t * 3 + i * math.pi / 3
            r = s * (1.1 + 0.1 * math.sin(t * 9 + i))
            pen.line([(x + math.cos(a) * r, y + math.sin(a) * r * 0.8),
                      (x + math.cos(a) * r * 1.2, y + math.sin(a) * r * 0.95)], YELLOW, s * 0.07)
    if state == "sleepy":
        zzz(pen, x + s * 0.9, y - s * 0.9, s * 0.4, t)


def eye(pen, x, y, s, t, state="open", p=0.0):
    """states: open, sleepy, opening (sleepy -> wide across the scene), closing"""
    if state == "opening":
        o = 0.15 + 0.85 * ease_out(seg(p, 0.2, 0.6))
    elif state == "closing":
        o = 1.0 - 0.85 * ease_out(seg(p, 0.2, 0.7))
    elif state == "sleepy":
        o = 0.3 + 0.08 * math.sin(t * 2)
    else:
        o = 1.0 if (t % 3.0) > 0.12 else 0.1
    P.eye(pen, x, y, s * 2, open_=o)
    if state in ("opening",) and o > 0.8:
        for i in range(4):
            a = -math.pi / 2 + (i - 1.5) * 0.5
            pen.line([(x + math.cos(a) * s * 1.15, y + math.sin(a) * s * 0.9),
                      (x + math.cos(a) * s * 1.4, y + math.sin(a) * s * 1.1)], YELLOW, s * 0.08)


def heart(pen, x, y, s, t, state="", p=0.0):
    k = 1 + 0.12 * max(0, math.sin(t * 7))
    r = s * 0.5 * k
    pen.circle(x - r * 0.95, y - r * 0.3, r, fill=RED, outline=None)
    pen.circle(x + r * 0.95, y - r * 0.3, r, fill=RED, outline=None)
    pen.poly([(x - r * 1.9, y - r * 0.05), (x + r * 1.9, y - r * 0.05), (x, y + r * 1.9)], fill=RED, outline=None)
    pen.arc((x - r * 1.95, y - r * 1.3, x + r * 0.05, y + r * 0.7), 140, 330, INK, s * 0.07)
    pen.arc((x - r * 0.05, y - r * 1.3, x + r * 1.95, y + r * 0.7), 210, 40, INK, s * 0.07)
    pen.line([(x - r * 1.85, y + r * 0.1), (x, y + r * 1.9), (x + r * 1.85, y + r * 0.1)], INK, s * 0.07)


# ---------------------------------------------------------------- food & drink
def coffee_cup(pen, x, y, s, t, state="hot", p=0.0):
    """mug with animated steam. states: hot, empty"""
    w, h = s * 1.3, s * 1.2
    pen.arc((x + w * 0.3, y - h * 0.22, x + w * 0.8, y + h * 0.3), 270, 90, INK, s * 0.2)
    pen.arc((x + w * 0.3, y - h * 0.22, x + w * 0.8, y + h * 0.3), 270, 90, CUP, s * 0.09)
    pen.poly([(x - w / 2, y - h / 2), (x + w / 2, y - h / 2), (x + w * 0.42, y + h / 2),
              (x - w * 0.42, y + h / 2)], fill=CUP, width=s * 0.08)
    if state != "empty":
        pen.ellipse((x - w * 0.47, y - h * 0.58, x + w * 0.47, y - h * 0.38), fill=COFFEE, width=s * 0.06)
    else:
        pen.ellipse((x - w * 0.47, y - h * 0.58, x + w * 0.47, y - h * 0.38), fill=(235, 235, 235), width=s * 0.06)
    pen.rect((x - w * 0.44, y - h * 0.1, x + w * 0.44, y + h * 0.05), fill=RED, outline=None)
    pen.ellipse((x - w * 0.55, y + h * 0.45, x + w * 0.55, y + h * 0.65), fill=(230, 230, 236), width=s * 0.06)
    if state != "empty":
        for i in range(3):
            ph = (t * 0.6 + i / 3) % 1
            sx = x + (i - 1) * w * 0.28
            pts = [(sx + math.sin(ph * 6 + k * 0.8) * s * 0.12, y - h * 0.65 - ph * s * 0.9 - k * s * 0.12)
                   for k in range(5)]
            col = mix((185, 185, 200), (225, 225, 235), ph)
            pen.line(pts, col, s * 0.09 * (1 - ph) + 1)


def coffee_bean(pen, x, y, s, t, state="", p=0.0):
    a = math.sin(t * 2) * 0.3
    ca, sa = math.cos(a), math.sin(a)
    pts = []
    for i in range(24):
        th = i / 24 * 2 * math.pi
        px, py = math.cos(th) * s * 0.6, math.sin(th) * s * 0.85
        pts.append((x + px * ca - py * sa, y + px * sa + py * ca))
    pen.poly(pts, fill=COFFEE, width=s * 0.07)
    crease = []
    for i in range(8):
        v = -0.7 + 1.4 * i / 7
        px, py = math.sin(v * 3) * s * 0.12, v * s
        crease.append((x + px * ca - py * sa, y + px * sa + py * ca))
    pen.line(crease, COFFEE_LIGHT, s * 0.08)


def molecule(pen, x, y, s, t, state="purple", p=0.0):
    """generic chemical: state = colour name (purple, brown, blue, green, red, yellow)"""
    col = {"purple": PURPLE, "brown": COFFEE_LIGHT, "blue": BLUE, "green": GREEN,
           "red": RED, "yellow": YELLOW, "teal": TEAL}.get(state, PURPLE)
    y += bob(t, 6, 3)
    r = math.sin(t * 1.5) * 0.3
    pts = [(x + math.cos(r + k * 2.1) * s * 0.6, y + math.sin(r + k * 2.1) * s * 0.6) for k in range(3)]
    for q in pts:
        pen.line([(x, y), q], INK, s * 0.1)
    pen.circle(x, y, s * 0.38, fill=col, width=s * 0.07)
    for i, q in enumerate(pts):
        pen.circle(q[0], q[1], s * 0.24, fill=(WHITE, YELLOW, mix(col, WHITE, 0.4))[i], width=s * 0.06)
    pen.circle(x, y, s * 0.38, fill=col, width=s * 0.07)  # face on top of the bonds
    blink = (t + s) % 2.7 < 0.12
    for sx in (-1, 1):
        if blink:
            pen.line([(x + sx * s * 0.13 - s * 0.05, y - s * 0.06), (x + sx * s * 0.13 + s * 0.05, y - s * 0.06)],
                     INK, s * 0.04)
        else:
            pen.circle(x + sx * s * 0.13, y - s * 0.06, s * 0.065, fill=WHITE, width=s * 0.025)
            pen.circle(x + sx * s * 0.13, y - s * 0.05, s * 0.03, fill=INK, outline=None)
    pen.arc((x - s * 0.12, y - s * 0.02, x + s * 0.12, y + s * 0.18), 20, 160, INK, s * 0.035)


def onion(pen, x, y, s, t, state="", p=0.0):
    P.onion(pen, x, y + bob(t, 4), s * 0.8, cut=1.0 if state == "cut" else 0.0)


def water_drop(pen, x, y, s, t, state="", p=0.0):
    y += bob(t, 6, 3)
    pen.poly([(x, y - s), (x - s * 0.6, y + s * 0.1), (x + s * 0.6, y + s * 0.1)], fill=(120, 190, 255), outline=None)
    pen.circle(x, y + s * 0.2, s * 0.62, fill=(120, 190, 255), width=s * 0.07)
    pen.line([(x - s * 0.6, y + s * 0.1), (x, y - s), (x + s * 0.6, y + s * 0.1)], INK, s * 0.07)
    pen.circle(x - s * 0.2, y + s * 0.1, s * 0.12, fill=WHITE, outline=None)


# ---------------------------------------------------------------- time & energy
def clock(pen, x, y, s, t, state="", p=0.0):
    pen.circle(x, y, s, fill=WHITE, width=s * 0.09)
    for k in range(12):
        a = k * math.pi / 6
        pen.line([(x + math.cos(a) * s * 0.78, y + math.sin(a) * s * 0.78),
                  (x + math.cos(a) * s * 0.88, y + math.sin(a) * s * 0.88)], INK, s * 0.05)
    am = t * 2.5 - math.pi / 2
    ah = t * 0.21 - math.pi / 2
    pen.line([(x, y), (x + math.cos(ah) * s * 0.45, y + math.sin(ah) * s * 0.45)], INK, s * 0.1)
    pen.line([(x, y), (x + math.cos(am) * s * 0.7, y + math.sin(am) * s * 0.7)], RED, s * 0.06)
    pen.circle(x, y, s * 0.08, fill=INK, outline=None)


def sun(pen, x, y, s, t, state="", p=0.0):
    for i in range(10):
        a = t * 0.6 + i * math.pi / 5
        pen.line([(x + math.cos(a) * s * 0.75, y + math.sin(a) * s * 0.75),
                  (x + math.cos(a) * s * 1.05, y + math.sin(a) * s * 1.05)], ORANGE, s * 0.12)
    pen.circle(x, y, s * 0.6, fill=YELLOW, width=s * 0.07)


def moon(pen, x, y, s, t, state="", p=0.0):
    y += bob(t, 5, 1.5)
    pen.circle(x, y, s * 0.7, fill=(255, 236, 160), width=s * 0.07)
    for dx, dy, r in ((-0.25, -0.2, 0.14), (0.2, 0.15, 0.1), (-0.05, 0.35, 0.08)):
        pen.circle(x + dx * s, y + dy * s, r * s, fill=(235, 210, 130), outline=None)
    for i, (dx, dy) in enumerate([(-1.0, -0.8), (0.9, 0.6), (1.0, -0.9)]):
        tw = 0.6 + 0.4 * math.sin(t * 4 + i)
        pen.circle(x + dx * s, y + dy * s, s * 0.08 * tw + 1, fill=YELLOW, outline=None)


def zzz(pen, x, y, s, t, state="", p=0.0):
    for i in range(3):
        ph = (t * 0.5 + i / 3) % 1
        pen.text(x + ph * s * 0.6, y - ph * s * 1.2, "z", size=int(s * (0.5 + ph * 0.5)) + 4,
                 weight="Black", color=BLUE, stroke=3, stroke_color=WHITE)


def battery(pen, x, y, s, t, state="charging", p=0.0):
    """states: charging (fills up), draining (empties), full, low"""
    level = {"charging": seg(p, 0.1, 0.8), "draining": 1 - seg(p, 0.1, 0.8),
             "full": 1.0, "low": 0.15}.get(state, 0.6)
    w, h = s * 0.9, s * 1.6
    pen.rect((x - w * 0.22, y - h / 2 - s * 0.15, x + w * 0.22, y - h / 2 + s * 0.02), fill=INK, outline=None)
    pen.rect((x - w / 2, y - h / 2, x + w / 2, y + h / 2), fill=WHITE, width=s * 0.08, r=int(s * 0.15))
    col = GREEN if level > 0.5 else (YELLOW if level > 0.2 else RED)
    top = y + h / 2 - s * 0.1 - (h - s * 0.2) * level
    if level > 0.02:
        pen.rect((x - w / 2 + s * 0.1, top, x + w / 2 - s * 0.1, y + h / 2 - s * 0.1), fill=col, outline=None, r=6)
    if state == "charging":
        lightning(pen, x, y, s * 0.45, t)


def lightning(pen, x, y, s, t, state="", p=0.0):
    k = 1 + 0.1 * math.sin(t * 12)
    pts = [(x + dx * s * k, y + dy * s * k) for dx, dy in
           [(0.15, -1), (-0.5, 0.1), (-0.05, 0.1), (-0.25, 1), (0.5, -0.15), (0.05, -0.15)]]
    pen.poly(pts, fill=YELLOW, width=s * 0.09)


def bed(pen, x, y, s, t, state="", p=0.0):
    pen.rect((x - s * 1.3, y - s * 0.2, x + s * 1.3, y + s * 0.4), fill=BLUE, width=s * 0.07, r=int(s * 0.1))
    pen.rect((x - s * 1.4, y - s * 0.8, x - s * 1.2, y + s * 0.8), fill=(150, 100, 70), width=s * 0.06)
    pen.ellipse((x - s * 1.15, y - s * 0.55, x - s * 0.5, y - s * 0.15), fill=WHITE, width=s * 0.06)
    pen.rect((x - s * 0.5, y - s * 0.45, x + s * 1.3, y - s * 0.15), fill=PINK, width=s * 0.06, r=int(s * 0.12))
    zzz(pen, x + s * 0.3, y - s * 0.8, s * 0.5, t)


def phone(pen, x, y, s, t, state="", p=0.0):
    a = math.sin(t * 30) * 0.03 if state == "ringing" else 0
    pen.rect((x - s * 0.5 + a * s, y - s, x + s * 0.5 + a * s, y + s), fill=INK, r=int(s * 0.18), width=s * 0.05)
    pen.rect((x - s * 0.4, y - s * 0.82, x + s * 0.4, y + s * 0.72), fill=SKY, outline=None, r=int(s * 0.08))
    pen.circle(x, y + s * 0.86, s * 0.06, fill=GREY, outline=None)
    for i in range(3):
        w = (t * 1.5 + i * 0.3) % 1
        pen.rect((x - s * 0.3, y - s * 0.6 + i * s * 0.35, x - s * 0.3 + s * 0.6 * (0.4 + 0.6 * w),
                  y - s * 0.45 + i * s * 0.35), fill=WHITE, outline=None, r=4)


def flame(pen, x, y, s, t, state="", p=0.0):
    f = 1 + 0.08 * math.sin(t * 11)
    for col, k in ((RED, 1.0), (ORANGE, 0.7), (YELLOW, 0.42)):
        pts = [(x - s * 0.55 * k, y + s * 0.4 * k), (x - s * 0.35 * k, y - s * 0.3 * k * f),
               (x + math.sin(t * 7) * s * 0.1, y - s * 1.1 * k * f), (x + s * 0.4 * k, y - s * 0.2 * k * f),
               (x + s * 0.55 * k, y + s * 0.4 * k)]
        pen.poly(pts, fill=col, outline=INK if k == 1.0 else None, width=s * 0.07)
        pen.circle(x, y + s * 0.35 * k, s * 0.55 * k, fill=col, outline=None)


def snowflake(pen, x, y, s, t, state="", p=0.0):
    a0 = t * 0.5
    for k in range(3):
        a = a0 + k * math.pi / 3
        pen.line([(x - s * math.cos(a), y - s * math.sin(a)), (x + s * math.cos(a), y + s * math.sin(a))],
                 BLUE, s * 0.14)


def cloud(pen, x, y, s, t, state="", p=0.0):
    x += bob(t, 10, 0.8)
    col = WHITE if state != "storm" else (150, 155, 175)
    for dx, dy, r in ((-0.6, 0.1, 0.45), (0, -0.2, 0.6), (0.6, 0.1, 0.45)):
        pen.circle(x + dx * s, y + dy * s, r * s, fill=col, width=s * 0.07)
    pen.rect((x - s * 0.6, y + s * 0.05, x + s * 0.6, y + s * 0.55), fill=col, outline=None)
    pen.line([(x - s * 1.0, y + s * 0.55), (x + s * 1.0, y + s * 0.55)], INK, s * 0.07)
    if state in ("rain", "storm"):
        for i in range(5):
            ph = (t * 1.6 + i * 0.37) % 1
            rx = x - s * 0.8 + i * s * 0.4
            pen.line([(rx, y + s * (0.7 + ph)), (rx - s * 0.05, y + s * (0.85 + ph))], BLUE, s * 0.07)


def plant(pen, x, y, s, t, state="", p=0.0):
    g = ease_out(seg(p, 0, 0.6)) if state == "growing" else 1.0
    pen.poly([(x - s * 0.5, y + s * 0.3), (x + s * 0.5, y + s * 0.3), (x + s * 0.38, y + s),
              (x - s * 0.38, y + s)], fill=ORANGE, width=s * 0.07)
    top = y + s * 0.3 - s * 1.1 * g
    sw = math.sin(t * 1.8) * s * 0.06
    pen.line([(x, y + s * 0.3), (x + sw, top)], GREEN, s * 0.1)
    for sx in (-1, 1):
        lx = x + sw + sx * s * 0.35 * g
        pen.ellipse((lx - s * 0.3 * g, top + s * 0.25 * g, lx + s * 0.3 * g, top + s * 0.55 * g), fill=GREEN,
                    width=s * 0.06)


def lightbulb(pen, x, y, s, t, state="on", p=0.0):
    on = state != "off"
    if on:
        for i in range(8):
            a = i * math.pi / 4 + t * 0.4
            pen.line([(x + math.cos(a) * s * 0.95, y - s * 0.2 + math.sin(a) * s * 0.95),
                      (x + math.cos(a) * s * 1.2, y - s * 0.2 + math.sin(a) * s * 1.2)], YELLOW, s * 0.08)
    pen.circle(x, y - s * 0.2, s * 0.7, fill=YELLOW if on else (235, 235, 235), width=s * 0.08)
    pen.rect((x - s * 0.3, y + s * 0.45, x + s * 0.3, y + s * 0.85), fill=GREY, width=s * 0.07, r=6)


def thermometer(pen, x, y, s, t, state="rising", p=0.0):
    lvl = {"rising": 0.2 + 0.7 * seg(p, 0.1, 0.8), "falling": 0.9 - 0.7 * seg(p, 0.1, 0.8),
           "hot": 0.9, "cold": 0.15}.get(state, 0.5)
    pen.rect((x - s * 0.18, y - s, x + s * 0.18, y + s * 0.6), fill=WHITE, width=s * 0.07, r=int(s * 0.18))
    col = RED if lvl > 0.5 else BLUE
    pen.rect((x - s * 0.08, y + s * 0.6 - s * 1.5 * lvl, x + s * 0.08, y + s * 0.7), fill=col, outline=None)
    pen.circle(x, y + s * 0.75, s * 0.32, fill=col, width=s * 0.07)


def mystery(pen, x, y, s, t, state="", p=0.0, label=""):
    """fallback for objects that are not in the library yet"""
    y += bob(t, 6)
    pen.rect((x - s, y - s * 0.8, x + s, y + s * 0.8), fill=(255, 236, 160), width=s * 0.08, r=int(s * 0.25))
    pen.text(x, y - s * 0.1, "?", size=int(s * 0.9), weight="Black", color=ORANGE, stroke=4, stroke_color=INK)
    if label:
        pen.label(x, y + s * 1.1, label, 34, fill=WHITE)


def knife(pen, x, y, s, t, state="", p=0.0):
    k = abs(math.sin(t * 3))
    P.knife(pen, x + s * 0.6, y - k * s * 0.3, angle=-0.2, scale=s / 160)


CATALOG = {
    "moli": (moli, "the channel's calico cat mascot", ["curious", "surprised", "sleepy", "happy", "thinking", "wow"]),
    "person": (person, "a person's head and shoulders", ["neutral", "sleepy", "awake", "happy", "sad", "crying", "yawning"]),
    "brain": (brain, "a human brain", ["normal", "active", "sleepy"]),
    "eye": (eye, "a big eye", ["open", "sleepy", "opening", "closing"]),
    "heart": (heart, "a beating heart", []),
    "coffee_cup": (coffee_cup, "a steaming mug of coffee", ["hot", "empty"]),
    "coffee_bean": (coffee_bean, "a coffee bean", []),
    "molecule": (molecule, "a generic chemical molecule (state = colour)", ["purple", "brown", "blue", "green", "red", "yellow", "teal"]),
    "onion": (onion, "an onion", ["whole", "cut"]),
    "water_drop": (water_drop, "a drop of water", []),
    "clock": (clock, "a ticking clock", []),
    "sun": (sun, "the sun / daytime", []),
    "moon": (moon, "the moon / night-time", []),
    "zzz": (zzz, "floating sleep z's", []),
    "battery": (battery, "a battery / energy level", ["charging", "draining", "full", "low"]),
    "lightning": (lightning, "a lightning bolt / energy / signal", []),
    "bed": (bed, "a bed with sleep z's", []),
    "phone": (phone, "a smartphone", ["normal", "ringing"]),
    "flame": (flame, "fire / heat", []),
    "snowflake": (snowflake, "cold / ice", []),
    "cloud": (cloud, "a cloud / weather", ["normal", "rain", "storm"]),
    "plant": (plant, "a potted plant", ["normal", "growing"]),
    "lightbulb": (lightbulb, "an idea / light", ["on", "off"]),
    "thermometer": (thermometer, "temperature", ["rising", "falling", "hot", "cold"]),
    "knife": (knife, "a kitchen knife", []),
}

ALIASES = {"cup": "coffee_cup", "mug": "coffee_cup", "coffee": "coffee_cup", "bean": "coffee_bean",
           "cat": "moli", "human": "person", "face": "person", "man": "person", "woman": "person",
           "chemical": "molecule", "caffeine": "molecule", "adenosine": "molecule", "gas": "molecule",
           "hormone": "molecule", "time": "clock", "night": "moon", "day": "sun", "sleep": "bed",
           "energy": "battery", "fire": "flame", "heat": "flame", "cold": "snowflake", "ice": "snowflake",
           "rain": "cloud", "weather": "cloud", "idea": "lightbulb", "temperature": "thermometer",
           "drop": "water_drop", "water": "water_drop", "tears": "water_drop", "signal": "lightning",
           "nerve": "lightning", "eyes": "eye"}

MISSING = []  # names requested by the script but not in the library (logged by the renderer)


def get(name):
    """return a draw function; unknown names fall back to a labelled mystery box."""
    key = (name or "").strip().lower().replace(" ", "_").replace("-", "_")
    key = ALIASES.get(key, key)
    if key in CATALOG:
        return CATALOG[key][0], key
    MISSING.append(name)

    def f(pen, x, y, s, t, state="", p=0.0):
        mystery(pen, x, y, s, t)
    return f, None


def catalog_text():
    lines = []
    for k, (_, desc, states) in CATALOG.items():
        st = f" states: {', '.join(states)}" if states else ""
        lines.append(f"- {k}: {desc}.{st}")
    return "\n".join(lines)
