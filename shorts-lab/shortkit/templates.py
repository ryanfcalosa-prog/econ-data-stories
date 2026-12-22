"""Generic scene templates driven by a JSON spec (no topic-specific code).

visual types:
  clip      {"prompt": "..."}                         AI clip background (LTX)
  number    {"value": "30", "unit": "seconds", "label": "..."}
  steps     {"items": ["A", "B", "C"]}                 2-4 boxes joined by arrows
  compare   {"left": {"title","value"}, "right": {"title","value"}}
  list      {"items": ["...", "..."]}                  2-4 ticked bullet points
  question  {"text": "..."}                            closing comment prompt
"""
import math

from .core import (Scene, W, INK, WHITE, YELLOW, ORANGE, RED, GREEN, TEAL, BLUE,
                   PURPLE, PINK, GREY, CREAM, SKY, MINT, PEACH, LILAC,
                   ease_out, ease_back, seg, lerp, wrap)

BGS = [PEACH, MINT, SKY, LILAC]
ACCENTS = [YELLOW, ORANGE, RED, GREEN, TEAL, BLUE, PURPLE, PINK]
BOX = [YELLOW, ORANGE, TEAL, GREEN]


def _fit_lines(pen, text, size, max_w, max_lines, weight="Black"):
    lines = wrap(pen, text, size, max_w, weight)
    while len(lines) > max_lines and size > 30:
        size -= 4
        lines = wrap(pen, text, size, max_w, weight)
    return lines, size


def _card(pen, cx, cy, w, h, fill, text, k, size=46, sub=None):
    if k <= 0:
        return
    kk = ease_back(k)
    w2, h2 = w * kk / 2, h * kk / 2
    pen.rect((cx - w2, cy - h2, cx + w2, cy + h2), fill=fill, r=36)
    if kk > 0.75:
        lines, s = _fit_lines(pen, text, size, w - 50, 2)
        y0 = cy - (len(lines) - 1) * (s + 6) / 2 - (16 if sub else 0)
        for i, ln in enumerate(lines):
            pen.text(cx, y0 + i * (s + 6), ln, size=s, weight="Black")
        if sub:
            pen.text(cx, cy + h / 2 - 34, sub, size=28, weight="SemiBold")


def draw_number(v):
    def f(pen, p, t):
        k = ease_out(seg(p, 0.0, 0.35))
        raw = str(v.get("value", ""))
        num = None
        try:
            num = float(raw.replace(",", ""))
        except ValueError:
            pass
        if num is not None and k < 1:
            shown = num * k
            txt = f"{shown:,.0f}" if abs(num) >= 10 or num == int(num) else f"{shown:.1f}"
        else:
            txt = raw
        pen.circle(540, 640, 330 * ease_back(seg(p, 0, 0.3)) + 1, fill=WHITE, width=12)
        lines, s = _fit_lines(pen, txt, 190, 560, 1)
        pen.text(540, 610, lines[0], size=s, weight="Black", color=INK)
        if v.get("unit"):
            pen.text(540, 770, v["unit"], size=56, weight="Bold", color=GREY)
        if v.get("label"):
            pen.label(540, 1080, v["label"], 42, fill=YELLOW, t=seg(p, 0.3, 0.5))
        # orbiting dots for motion
        for i in range(8):
            a = t * 0.8 + i * math.pi / 4
            pen.circle(540 + 400 * math.cos(a), 640 + 400 * math.sin(a), 14,
                       fill=ACCENTS[i % len(ACCENTS)], width=4)
    return f


def draw_steps(v):
    items = list(v.get("items", []))[:4] or ["?"]
    n = len(items)

    def f(pen, p, t):
        top, bottom = 300, 1120
        gap = (bottom - top) / n
        for i, it in enumerate(items):
            cy = top + gap * (i + 0.5)
            a, b = i / n * 0.8, i / n * 0.8 + 0.25
            _card(pen, 540, cy, 720, min(170, gap - 70), BOX[i % 4], it, seg(p, a, b))
            if i < n - 1:
                pen.arrow(540, cy + min(170, gap - 70) / 2 + 8, 540,
                          cy + gap - min(170, gap - 70) / 2 - 30,
                          t=ease_out(seg(p, b - 0.05, b + 0.15)), width=10, head=24)
    return f


def draw_compare(v):
    L, R = v.get("left", {}), v.get("right", {})

    def f(pen, p, t):
        pen.line([(540, 280), (540, 1120)], GREY, 6)
        for side, d, col, a in ((270, L, RED, 0.0), (810, R, GREEN, 0.3)):
            k = ease_back(seg(p, a, a + 0.3))
            if k <= 0:
                continue
            lines, s = _fit_lines(pen, str(d.get("title", "")).upper(), 58, 440, 2)
            for i, ln in enumerate(lines):
                pen.text(side, 340 + i * (s + 6), ln, size=s, weight="Black", color=col)
            pen.circle(side, 720, 190 * k + 1, fill=WHITE, width=12)
            vl, vs = _fit_lines(pen, str(d.get("value", "")), 90, 330, 2)
            if k > 0.7:
                for i, ln in enumerate(vl):
                    pen.text(side, 720 - (len(vl) - 1) * (vs + 4) / 2 + i * (vs + 4), ln,
                             size=vs, weight="Black")
        pen.circle(540, 720, 62 * ease_back(seg(p, 0.5, 0.7)) + 1, fill=YELLOW, width=8)
        if p > 0.6:
            pen.text(540, 720, "VS", size=48, weight="Black")
    return f


def draw_list(v):
    items = list(v.get("items", []))[:4]

    def f(pen, p, t):
        for i, it in enumerate(items):
            y = 360 + i * 200
            k = seg(p, i * 0.18, i * 0.18 + 0.25)
            if k <= 0:
                continue
            x = lerp(-300, 0, ease_out(k))
            pen.circle(170 + x, y, 54, fill=GREEN, width=8)
            pen.line([(146 + x, y), (166 + x, y + 22), (198 + x, y - 22)], WHITE, 12)
            lines, s = _fit_lines(pen, it, 52, 700, 2, weight="Bold")
            for j, ln in enumerate(lines):
                pen.text(260 + x, y - (len(lines) - 1) * (s + 4) / 2 + j * (s + 4), ln,
                         size=s, weight="Bold", anchor="lm")
    return f


def draw_question(v):
    text = v.get("text", "What do you think?")

    def f(pen, p, t):
        k = ease_back(seg(p, 0.05, 0.35))
        w, h = 820 * k, 520 * k
        cx, cy = 540, 680
        if k > 0:
            pen.poly([(cx - w * 0.25, cy + h / 2 - 6), (cx - w * 0.36, cy + h / 2 + 80),
                      (cx - w * 0.06, cy + h / 2 - 6)], fill=WHITE)
            pen.rect((cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), fill=WHITE, r=60)
        if k > 0.8:
            lines, s = _fit_lines(pen, text, 70, 700, 4)
            y0 = cy - (len(lines) - 1) * (s + 8) / 2
            for i, ln in enumerate(lines):
                pen.text(cx, y0 + i * (s + 8), ln, size=s, weight="Black",
                         color=RED if i == len(lines) - 1 else INK)
        for i in range(3):
            ph = (t * 1.5 + i * 0.33) % 1
            pen.circle(300 + i * 60, 1060 - ph * 40, 16, fill=ACCENTS[i], width=4)
    return f


def draw_none(pen, p, t):
    return None


DRAWERS = {"number": draw_number, "steps": draw_steps, "compare": draw_compare,
           "list": draw_list, "question": draw_question}


def scenes_from_spec(spec, clips_dir=None):
    import os
    out = []
    for i, s in enumerate(spec["scenes"], 1):
        v = s.get("visual", {}) or {}
        typ = v.get("type", "list")
        clip = None
        if typ == "clip":
            f = os.path.join(clips_dir or "", f"scene{i:02d}.mp4")
            clip = f if clips_dir and os.path.exists(f) else None
            draw = draw_none if clip else draw_list({"items": [s.get("big", "")]})
        else:
            draw = DRAWERS.get(typ, draw_list)(v)
        out.append(Scene(narration=s["narration"], small=s.get("small", ""),
                         big=s.get("big", ""), draw=draw,
                         bg=BGS[(i - 1) % len(BGS)],
                         color=ACCENTS[(i * 3) % len(ACCENTS)],
                         source=s.get("source_line", ""), clip=clip))
    return out
