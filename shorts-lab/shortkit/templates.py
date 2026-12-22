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
        s = 190
        while s > 60 and pen.text_width(txt, s, "Black") > 500:
            s -= 8
        grow = ease_back(seg(p, 0, 0.3))  # text grows with its circle
        pen.text(540, 610, txt, size=int(s * grow), weight="Black", color=INK)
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
        k = ease_back(seg(p, 0.0, 0.15))
        w, h = 820 * k, 520 * k
        cx, cy = 540, 680
        if k > 0:
            pen.poly([(cx - w * 0.25, cy + h / 2 - 6), (cx - w * 0.36, cy + h / 2 + 80),
                      (cx - w * 0.06, cy + h / 2 - 6)], fill=WHITE)
            pen.rect((cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), fill=WHITE, r=60)
        if k > 0.55:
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
            if clip:
                draw = draw_none
            else:  # no AI clip: Moli acts the moment out instead
                v = clip_to_moli(s)
                typ = "moli"
                draw = draw_moli_scene(v)
        else:
            draw = DRAWERS.get(typ, draw_list)(v)
        if typ not in ("question", "moli", "pile", "bed") and not clip and not v.get("launcher"):
            draw = with_moli(draw, s.get("moli", ""))
        out.append(Scene(narration=s["narration"], small=s.get("small", ""),
                         big=s.get("big", ""), draw=draw,
                         bg=BGS[(i - 1) % len(BGS)],
                         color=ACCENTS[(i * 3) % len(ACCENTS)],
                         source=s.get("source_line", ""), clip=clip))
    return out


# ======================================================================
# actor-driven scenes (animated props from shortkit.actors)
# ======================================================================
from . import actors as A  # noqa: E402

MOLI_POS = (135, 1060, 88)


def _actor(pen, spec, x, y, s, t, p, appear=0.0):
    """draw one actor dict {"name","state","label"} popping in at progress `appear`."""
    if not spec:
        return
    k = ease_back(seg(p, appear, appear + 0.18))
    if k <= 0.02:
        return
    fn, _ = A.get(spec.get("name", ""))
    fn(pen, x, y, s * k, t, spec.get("state", "") or "", p)
    if spec.get("label") and k > 0.8:
        pen.label(x, y + s * 1.35, str(spec["label"])[:22], 38, fill=WHITE, t=seg(p, appear + 0.1, appear + 0.3))


def draw_actors(v):
    acts = [a for a in (v.get("actors") or []) if a][:3]
    link = v.get("link", "arrow")
    n = len(acts) or 1

    def f(pen, p, t):
        if n == 1:
            _actor(pen, acts[0], 580, 600, 300, t, p, 0.0)
            return
        if n == 2:
            pos, s = [(255, 600), (825, 600)], 200
        else:
            pos, s = [(255, 430), (825, 430), (600, 860)], 175
        for i, a in enumerate(acts):
            _actor(pen, a, pos[i][0], pos[i][1], s, t, p, i * 0.1)
        if n >= 2 and link != "none":
            mid_x, mid_y = (pos[0][0] + pos[1][0]) / 2, pos[0][1]
            k = seg(p, 0.2, 0.4)
            if link == "arrow":
                pen.arrow(mid_x - 60, mid_y, mid_x + 60, mid_y, t=ease_out(k), width=12, head=26)
            elif k > 0:
                sym = {"plus": "+", "vs": "VS", "equals": "="}.get(link, "+")
                pen.circle(mid_x, mid_y, 46 * ease_back(k) + 1, fill=YELLOW, width=8)
                if k > 0.6:
                    pen.text(mid_x, mid_y, sym, size=48, weight="Black")
            if n == 3 and link == "arrow":
                pen.arrow(560, 560, 590, 650, t=ease_out(seg(p, 0.45, 0.65)), width=12, head=26)
    return f


def draw_seats(v):
    """X takes the place of Y: blocked actors sit first, then blockers push them out."""
    blocker = v.get("blocker") or {"name": "molecule", "state": "brown", "label": "blocker"}
    blocked = v.get("blocked") or {"name": "molecule", "state": "blue", "label": "blocked"}
    fb, _ = A.get(blocker.get("name"))
    fd, _ = A.get(blocked.get("name"))

    launcher = v.get("launcher") == "moli"
    moli_state = v.get("moli_state", "happy")

    def f(pen, p, t):
        base = 880
        if launcher:  # Moli is the one who brings the blocker in
            mx, my, ms = 200, 500, 135
            A.moli(pen, mx, my, ms, t, moli_state if p > 0.35 else "curious", p)
            cup_tilt = ease_out(seg(p, 0.3, 0.4))
            A.coffee_cup(pen, mx + 160, my + 50 - cup_tilt * 30, 70, t, "hot", p)
        # bar and seats sit right of the corner Moli (x<260) and left of the Shorts buttons
        pen.rect((300, base, 930, base + 90), fill=(255, 220, 200), width=8, r=30)
        if v.get("place_label"):
            pen.text(615, base + 45, str(v["place_label"]).upper()[:24], size=34, weight="Black", color=INK)
        xs = [375, 535, 695, 855]
        tag_d = tag_b = None
        for i, x in enumerate(xs):
            pen.line([(x - 62, base - 90), (x - 62, base), (x + 62, base), (x + 62, base - 90)], INK, 14)
            # blocked actor comes in, then gets kicked out by the blocker
            a_in = ease_out(seg(p, 0.05 + i * 0.05, 0.25 + i * 0.05))
            kick = ease_out(seg(p, 0.45 + i * 0.07, 0.6 + i * 0.07))
            bx = x + kick * (180 if (i % 2 or launcher) else -180)
            by = lerp(200, base - 70, a_in) - kick * 420
            if a_in > 0 and kick < 1:
                fd(pen, bx, by, 72, t, blocked.get("state", ""), p)
                if i == 0:
                    tag_d = (bx, by)
            b_in = ease_out(seg(p, 0.4 + i * 0.07, 0.6 + i * 0.07))
            if b_in > 0:
                if launcher:  # arc out of Moli's cup into the seat
                    sx, sy = 360, 500
                    bxx = lerp(sx, x, b_in)
                    by2 = lerp(sy, base - 70, b_in) - math.sin(math.pi * b_in) * 260
                else:
                    bxx, by2 = x, lerp(160, base - 70, b_in)
                fb(pen, bxx, by2, 72, t, blocker.get("state", ""), p)
                by2 = by2 if b_in < 1 else base - 70
                if i == 0:
                    tag_b = (bxx, by2)
        # name tags ride on the molecules themselves, not a legend at the top
        if tag_d:
            pen.label(tag_d[0] + 20, tag_d[1] - 105, str(blocked.get("label", ""))[:20], 38, fill=SKY, t=seg(p, 0.05, 0.2))
        if tag_b:
            pen.label(tag_b[0] + 30, tag_b[1] - 105, str(blocker.get("label", ""))[:20], 38, fill=PEACH, t=seg(p, 0.4, 0.55))
    return f


def _with_actor_icons(fn, v):
    """decorate steps/compare/number with actor icons when the spec names them"""
    base = fn(v)
    icon = v.get("actor")

    def f(pen, p, t):
        base(pen, p, t)
        if icon and v.get("type") == "number":
            _actor(pen, icon, 830, 330, 110, t, p, 0.1)
    return f


def draw_steps_icons(v):
    items = list(v.get("items", []))[:4] or ["?"]
    texts = [i["text"] if isinstance(i, dict) else str(i) for i in items]
    icons = [i.get("actor") if isinstance(i, dict) else None for i in items]
    n = len(items)

    def f(pen, p, t):
        top, bottom = 220, 960
        gap = (bottom - top) / n
        h = min(170, gap - 70)
        for i in range(n):
            cy = top + gap * (i + 0.5)
            a, b = i / n * 0.8, i / n * 0.8 + 0.25
            has = icons[i] is not None
            _card(pen, 600 if has else 540, cy, 640 if has else 720, h, BOX[i % 4], texts[i], seg(p, a, b))
            if has:
                _actor(pen, icons[i], 175, cy, h * 0.42, t, p, a)
            if i < n - 1:
                pen.arrow(600 if has else 540, cy + h / 2 + 8, 600 if has else 540,
                          cy + gap - h / 2 - 30, t=ease_out(seg(p, b - 0.05, b + 0.15)), width=10, head=24)
    return f


def draw_compare_icons(v):
    L, R = v.get("left", {}), v.get("right", {})
    if not (L.get("actor") or R.get("actor")):
        return draw_compare(v)

    def f(pen, p, t):
        pen.line([(540, 280), (540, 1120)], GREY, 6)
        for side, d, col, a in ((270, L, RED, 0.0), (810, R, GREEN, 0.3)):
            if seg(p, a, a + 0.2) <= 0:
                continue
            lines, s = _fit_lines(pen, str(d.get("title", "")).upper(), 54, 440, 2)
            for i, ln in enumerate(lines):
                pen.text(side, 320 + i * (s + 6), ln, size=s, weight="Black", color=col)
            _actor(pen, d.get("actor"), side, 640, 150, t, p, a)
            if d.get("value"):
                pen.label(side, 900, str(d["value"])[:22], 40, fill=WHITE, t=seg(p, a + 0.15, a + 0.35))
        pen.circle(540, 640, 58 * ease_back(seg(p, 0.5, 0.7)) + 1, fill=YELLOW, width=8)
        if p > 0.6:
            pen.text(540, 640, "VS", size=44, weight="Black")
    return f


def draw_question_moli(v):
    base = draw_question(v)

    def f(pen, p, t):
        base(pen, p, t)
        # under the bubble, right of its tail; stays left of the Shorts buttons (x>930)
        A.moli(pen, 770, 1125, 90, t, "curious" if p < 0.5 else "happy", p)
    return f


DRAWERS.update({"actors": draw_actors, "seats": draw_seats, "steps": draw_steps_icons,
                "compare": draw_compare_icons, "number": lambda v: _with_actor_icons(draw_number, v),
                "question": draw_question_moli})


def with_moli(draw, state):
    """small Moli in the lower-left of the picture area, reacting to the scene."""
    if not state or state == "none":
        return draw

    def f(pen, p, t):
        draw(pen, p, t)
        x, y, s = MOLI_POS
        k = ease_back(seg(p, 0.0, 0.2))
        hop = abs(math.sin(min(t, 0.6) * 5.2)) * 22 * (1 - min(t, 0.6) / 0.6)
        if k > 0.05:
            A.moli(pen, x, y - hop, s * k, t, state, p)
    return f


# ======================================================================
# Moli hero scenes (replace AI clips): Moli reacts big, with a prop
# ======================================================================
def draw_moli_scene(v):
    """{"type": "moli", "from": "sleepy", "to": "wow", "prop": actor, "action": "drink|look|think|none"}
    Moli starts in `from`, the action happens, then a burst flips Moli to `to`."""
    st_from = v.get("from", "curious")
    st_to = v.get("to", "wow")
    prop = v.get("prop")
    action = v.get("action") or ("drink" if prop and "cup" in str(prop.get("name", "")) else "look")
    flip = 0.55 if action != "none" else 0.35

    def f(pen, p, t):
        cx, cy, s = 540, 680, 220
        k_flip = seg(p, flip, flip + 0.12)
        state = st_from if p < flip else st_to
        # sway while sleepy, shake + pop at the flip
        dx = math.sin(t * 1.6) * 14 if state == "sleepy" else 0
        if 0 < k_flip < 1:
            dx += math.sin(t * 60) * 18 * (1 - k_flip)
        pop = 1 + 0.18 * math.sin(math.pi * k_flip) if 0 < k_flip < 1 else 1
        # burst behind Moli at the flip
        if p >= flip and v.get("burst", True):
            kb = ease_out(seg(p, flip, flip + 0.25))
            for i in range(14):
                a = i * math.pi / 7 + t * 0.4
                r0, r1 = s * (1.1 + 0.2 * kb), s * (1.3 + 0.9 * kb)
                pen.line([(cx + math.cos(a) * r0, cy + math.sin(a) * r0),
                          (cx + math.cos(a) * r1, cy + math.sin(a) * r1)],
                         (YELLOW, ORANGE)[i % 2], 16)
        A.moli(pen, cx + dx, cy, s * pop, t, state, p)
        if prop:
            fn, _ = A.get(prop.get("name"))
            px, py, ps = 830, 900, 110
            if action == "drink":
                k = ease_in_out(seg(p, 0.12, 0.35)) - ease_in_out(seg(p, flip + 0.05, flip + 0.25))
                px, py = lerp(830, cx + s * 0.75, k), lerp(900, cy + s * 0.55, k)
                if 0.35 < p < flip:  # sip
                    pen.text(cx - s * 1.45, cy - s * 0.1, "sip...", size=64, weight="Black", color=COFFEE_TXT,
                             stroke=5, stroke_color=WHITE)
            fn(pen, px, py, ps, t, prop.get("state", ""), p)
        if action == "think" and p < flip:
            for i in range(3):
                pen.circle(cx + s * (0.9 + i * 0.25), cy - s * (1.0 + i * 0.3), 14 + i * 10,
                           fill=WHITE, width=5)
        if p >= flip and st_to in ("wow", "surprised") and v.get("burst", True):
            kk = ease_back(seg(p, flip, flip + 0.15))
            if kk > 0.1:
                pen.text(cx - s * 1.05, cy - s * 1.15, "!", size=int(150 * kk), weight="Black",
                         color=RED, stroke=8, stroke_color=INK)
    return f


COFFEE_TXT = (111, 70, 45)
from .core import ease_in_out  # noqa: E402
DRAWERS["moli"] = draw_moli_scene


def clip_to_moli(scene):
    """turn an AI-clip scene into a Moli scene using words in its prompt."""
    v = scene.get("visual") or {}
    prompt = (v.get("prompt", "") + " " + scene.get("narration", "")).lower()
    words = [w.strip(".,:;!?") for w in prompt.replace("-", " ").split()]
    prop = None
    for i, w in enumerate(words):
        cand = [f"{w}_{words[i + 1]}"] if i + 1 < len(words) else []
        for c in cand + [w]:
            key = A.ALIASES.get(c, c)
            if key in A.CATALOG and key not in ("moli", "person", "zzz"):
                prop = {"name": key}
                break
        if prop:
            break
    sleepy = any(x in prompt for x in ("sleep", "yawn", "tired", "drows"))
    return {"type": "moli", "from": "sleepy" if sleepy else "curious",
            "to": scene.get("moli") if scene.get("moli") in ("wow", "surprised", "happy") else "wow",
            "prop": prop}


# ======================================================================
# Moli as the actor, not the audience
# ======================================================================
def draw_pile(v):
    """{"type":"pile","actor":{...,"label"},"count":6}: molecules drop onto Moli's head
    one by one and Moli gets heavier-eyed with every one."""
    act = v.get("actor") or {"name": "molecule", "state": "purple", "label": "adenosine"}
    fn, _ = A.get(act.get("name"))
    n = max(3, min(8, int(v.get("count", 6))))

    def f(pen, p, t):
        cx, cy, s = 540, 760, 210
        landed = sum(1 for i in range(n) if seg(p, 0.08 + i * 0.09, 0.2 + i * 0.09) >= 1)
        state = "curious" if landed < 2 else ("thinking" if landed < n - 1 else "sleepy")
        sink = landed * 6  # head droops under the load
        A.moli(pen, cx, cy + sink, s, t, state, p)
        spots = [(-150, -250), (-40, -300), (75, -270), (-100, -360), (20, -390), (-170, -330), (110, -360), (-60, -440)]
        first = None
        for i in range(n):
            k = ease_out(seg(p, 0.08 + i * 0.09, 0.2 + i * 0.09))
            if k <= 0:
                continue
            dx, dy = spots[i]
            x, y = cx + dx, lerp(-120, cy + sink + dy, k)
            fn(pen, x, y, 62, t, act.get("state", ""), p)
            if first is None:
                first = (x, y)
        if first and act.get("label"):
            pen.label(first[0] - 120, first[1] - 40, str(act["label"])[:20], 38, fill=SKY, t=seg(p, 0.12, 0.25))
        if state == "sleepy":
            A.zzz(pen, cx + s * 1.1, cy - s * 0.4, 90, t)
    return f


def draw_bed(v):
    """{"type":"bed","time":"11 PM","tag":"-1 HOUR SLEEP","label":"caffeine"}: Moli in bed,
    eyes wide open, while caffeine is still sitting in its seats."""
    blk = v.get("blocker") or {"name": "molecule", "state": "brown", "label": "caffeine"}
    fb, _ = A.get(blk.get("name"))

    def f(pen, p, t):
        # night sky strip + moon + clock
        A.moon(pen, 860, 250, 90, t)
        A.clock(pen, 200, 250, 80, t)
        if v.get("time"):
            pen.label(200, 370, str(v["time"])[:10], 40, fill=WHITE, t=seg(p, 0.05, 0.2))
        # caffeine still in its seats (small rack above the bed)
        base = 470
        pen.rect((330, base, 750, base + 60), fill=(255, 220, 200), width=7, r=22)
        for i, x in enumerate([385, 485, 585, 685]):
            pen.line([(x - 42, base - 60), (x - 42, base), (x + 42, base), (x + 42, base - 60)], INK, 10)
            k = ease_back(seg(p, 0.05 + i * 0.05, 0.2 + i * 0.05))
            if k > 0.05:
                fb(pen, x, base - 45, 48 * k, t, blk.get("state", ""), p)
        if blk.get("label"):
            pen.label(540, base - 150, (str(blk["label"]) + " still here")[:26], 36, fill=PEACH, t=seg(p, 0.2, 0.35))
        # bed, Moli tucked in with wide eyes
        bx, by = 540, 930
        pen.rect((bx - 360, by - 40, bx + 360, by + 90), fill=BLUE, width=9, r=20)
        pen.rect((bx - 390, by - 170, bx - 350, by + 150), fill=(150, 100, 70), width=8)
        A.moli(pen, bx - 200, by - 120, 115, t, "surprised" if p < 0.55 else "wow", p)
        pen.rect((bx - 90, by - 90, bx + 360, by - 10), fill=PINK, width=8, r=24)
        # the twist: sleep lost
        if v.get("tag"):
            kk = ease_back(seg(p, 0.5, 0.65))
            if kk > 0.05:
                pen.label(bx + 150, by - 200, str(v["tag"])[:18], int(56 * min(1, kk)), fill=YELLOW, t=1.0)
    return f


DRAWERS.update({"pile": draw_pile, "bed": draw_bed})
