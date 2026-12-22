"""Test Short 01: Why do onions make you cry?  (facts checked 22 Dec 2026)

usage: python -m episodes.onion OUT.mp4 [timings.json] [--clips DIR]
timings.json comes from tts_kokoro.py (one entry per scene).
--clips DIR: use DIR/scene01.mp4, DIR/scene07.mp4 (LTX) as backgrounds
where present; otherwise the pure-code drawing is used.
"""
import math
import os
import sys

from shortkit.core import (Scene, render, W, INK, WHITE, YELLOW, ORANGE, RED,
                           GREEN, TEAL, BLUE, PURPLE, PINK, GREY, CREAM, SKY,
                           MINT, PEACH, LILAC, ease_out, ease_back, ease_in_out,
                           seg, lerp, clamp)
from shortkit import props as P

SRC_CHEM = "Source: Imai et al., Nature (2002)"
SRC_SCIAM = "Source: Scientific American"
SRC_BLADE = "Source: arXiv preprint (2025), via Smithsonian"


def s01_cutting(pen, p, t):
    P.board(pen, 120, 620, 960, 1120)
    k = (t * 1.6) % 1
    P.onion(pen, 470, 860, 170, cut=ease_out(seg(p, 0.35, 0.7)))
    ky = 560 + 180 * abs(math.sin(k * math.pi))
    P.knife(pen, 820, ky - 30, angle=-0.15, scale=0.9)
    P.face(pen, 830, 380, 120, teary=t if p > 0.6 else 0)


def s02_made(pen, p, t):
    # left: intact cell, nothing; right: cut cell, gas puff appears
    P.cell(pen, 110, 420, 500, 960)
    pen.text(305, 1020, "INTACT", size=40, weight="Black")
    pen.text(305, 690, "no gas", size=44, color=GREY)
    P.cell(pen, 580, 420, 970, 960, broken=ease_out(seg(p, 0.2, 0.45)))
    pen.text(775, 1020, "CUT", size=40, weight="Black", color=RED)
    k = ease_out(seg(p, 0.4, 1))
    for i in range(4):
        P.gas_molecule(pen, 690 + i * 60, 690 - k * (120 + 70 * i), s=0.8 * k + 0.01)


def s03_apart(pen, p, t):
    P.cell(pen, 110, 330, 970, 1060)
    pen.line([(540, 370), (540, 1020)], INK, 10)
    a = ease_back(seg(p, 0.05, 0.4))
    b = ease_back(seg(p, 0.3, 0.65))
    for i, (x, y) in enumerate([(230, 520), (380, 620), (260, 780), (400, 900), (320, 450)]):
        if a > 0:
            P.sulfur_dot(pen, x, y + 6 * math.sin(t * 3 + i), 30 * a)
    for i, (x, y) in enumerate([(700, 560), (840, 760), (720, 920)]):
        if b > 0:
            P.enzyme(pen, x, y, 46 * b, mouth=0.5 + 0.4 * math.sin(t * 6 + i))
    pen.label(325, 260, "sulfur compounds", 38, fill=YELLOW, t=seg(p, 0.1, 0.35))
    pen.label(760, 260, "enzyme", 38, fill=GREEN, t=seg(p, 0.35, 0.6))


def s04_mix(pen, p, t):
    br = ease_out(seg(p, 0.0, 0.3))
    P.cell(pen, 110, 330, 970, 1060, broken=br)
    wall = 1 - br
    if wall > 0.05:
        pen.line([(540, 370), (540, 370 + 650 * wall)], INK, 10)
    m = ease_in_out(seg(p, 0.25, 0.9))
    S0 = [(230, 520), (380, 620), (260, 780), (400, 900), (320, 450)]
    S1 = [(600, 500), (500, 700), (700, 840), (420, 860), (780, 600)]
    E0 = [(700, 560), (840, 760), (720, 920)]
    E1 = [(380, 560), (640, 700), (560, 940)]
    for (x0, y0), (x1, y1) in zip(S0, S1):
        P.sulfur_dot(pen, lerp(x0, x1, m), lerp(y0, y1, m), 30)
    for i, ((x0, y0), (x1, y1)) in enumerate(zip(E0, E1)):
        P.enzyme(pen, lerp(x0, x1, m), lerp(y0, y1, m), 46, mouth=0.5 + 0.4 * math.sin(t * 8 + i))
    P.knife(pen, 980, 300 - 60 * (1 - br), angle=-0.6, scale=0.7)


def reaction_box(pen, x, y, title, color, t, sub=None):
    if t <= 0:
        return
    k = ease_back(t)
    w, h = 370 * k, 170 * k
    pen.rect((x - w / 2, y - h / 2, x + w / 2, y + h / 2), fill=color, r=40)
    if k > 0.7:
        pen.text(x, y - (14 if sub else 0), title, size=40, weight="Black")
        if sub:
            pen.text(x, y + 36, sub, size=28, weight="SemiBold")


def s05_step1(pen, p, t):
    reaction_box(pen, 300, 420, "Sulfur", YELLOW, seg(p, 0.0, 0.25), "compound")
    pen.arrow(300, 520, 300, 820, t=ease_out(seg(p, 0.2, 0.55)), width=12)
    if p > 0.3:
        P.enzyme(pen, 430, 670, 52, mouth=0.5 + 0.4 * math.sin(t * 8))
        pen.label(640, 670, "ALLIINASE", 44, fill=GREEN, t=seg(p, 0.3, 0.5))
    reaction_box(pen, 300, 920, "Sulfenic", ORANGE, seg(p, 0.5, 0.75), "acid")


def s06_step2(pen, p, t):
    reaction_box(pen, 300, 330, "Sulfenic", ORANGE, 1.0, "acid")
    pen.arrow(300, 430, 300, 690, t=ease_out(seg(p, 0.05, 0.4)), width=12)
    if p > 0.1:
        P.enzyme(pen, 430, 560, 52, color=TEAL, mouth=0.5 + 0.4 * math.sin(t * 8))
        pen.label(700, 560, "2nd enzyme (2002)", 40, fill=TEAL, t=seg(p, 0.1, 0.3))
    k = ease_out(seg(p, 0.35, 1))
    for i in range(5):
        x = 230 + i * 70 + 25 * math.sin(t * 2 + i)
        y = 880 - k * (40 + 30 * i)
        P.gas_molecule(pen, x, y, s=0.9 * min(1, k * 2) + 0.01)
    pen.label(560, 1060, "syn-propanethial-S-oxide", 42, fill=LILAC, t=seg(p, 0.45, 0.7))


def s07_rise(pen, p, t):
    P.board(pen, 120, 860, 960, 1140)
    P.onion(pen, 380, 1000, 120, cut=1.0)
    P.face(pen, 700, 380, 150, teary=0, squint=0)
    for i in range(6):
        ph = (t * 0.45 + i / 6) % 1
        x = 420 + ph * 220 + 30 * math.sin(ph * 9 + i)
        y = 940 - ph * 460
        P.gas_molecule(pen, x, y, s=0.6)
    # 0 -> 30 s timer
    sec = int(30 * ease_in_out(seg(p, 0.0, 0.8)))
    pen.circle(220, 330, 110, fill=WHITE, width=10)
    a = sec / 30 * 360
    pen.d.pieslice([(220 - 90) * 2, (330 - 90) * 2, (220 + 90) * 2, (330 + 90) * 2],
                   -90, -90 + a, fill=PURPLE)
    pen.text(220, 330, f"{sec}s", size=54, weight="Black", stroke=6, stroke_color=WHITE)


def s08_nerves(pen, p, t):
    open_ = 1.0 - 0.6 * ease_out(seg(p, 0.15, 0.4))
    P.eye(pen, 540, 560, 640, open_=open_)
    flash = 0.5 + 0.5 * math.sin(t * 14)
    if p > 0.15:
        for k in range(6):
            a = math.pi + k * math.pi / 5
            r0, r1 = 340, 420 + 30 * flash
            col = YELLOW if flash > 0.5 else ORANGE
            pen.line([(540 + r0 * math.cos(a) * 1.0, 560 + r0 * 0.6 * math.sin(a)),
                      (540 + r1 * math.cos(a), 560 + r1 * 0.6 * math.sin(a))], col, 12)
    pen.label(540, 260, "cornea nerves", 40, fill=YELLOW, t=seg(p, 0.15, 0.35))
    if p > 0.5:
        for k in range(4):
            ph = ((t - 0.5) * 0.8 + k / 4) % 1
            pen.d.ellipse([(420 + k * 70) * 2, (760 + ph * 300) * 2,
                           (450 + k * 70) * 2, (810 + ph * 300) * 2],
                          fill=(120, 190, 255), outline=INK, width=8)
        pen.label(540, 1130, "tear glands", 40, fill=SKY, t=seg(p, 0.5, 0.7))


def s09_knives(pen, p, t):
    pen.text(290, 300, "DULL", size=60, weight="Black", color=RED)
    pen.text(790, 300, "SHARP", size=60, weight="Black", color=GREEN)
    pen.line([(540, 260), (540, 1120)], GREY, 6)
    k = (t * 1.2) % 1
    P.onion(pen, 290, 900, 120, cut=1.0)
    P.onion(pen, 790, 900, 120, cut=1.0)
    P.knife(pen, 430, 480 + 200 * abs(math.sin(k * math.pi)), -0.1, 0.6, dull=True)
    P.knife(pen, 930, 480 + 200 * abs(math.sin(k * math.pi)), -0.1, 0.6)
    P.droplets(pen, 290, 790, 40, 520, k, seed=3)
    P.droplets(pen, 790, 790, 4, 260, k, seed=5)
    n = int(round(40 * ease_out(seg(p, 0.25, 0.55))))
    if p > 0.3:
        pen.label(290, 1080, f"{max(1, n)}x drops", 44, fill=PINK)
        pen.label(790, 1080, "1x", 44, fill=MINT)


def s10_question(pen, p, t):
    # fridge onion with a "didn't help" stamp, then comment bubble
    pen.rect((150, 300, 520, 900), fill=WHITE, r=40)
    pen.line([(150, 500), (520, 500)], INK, 8)
    pen.line([(470, 380), (470, 440)], INK, 10)
    pen.line([(470, 560), (470, 660)], INK, 10)
    P.onion(pen, 335, 760, 90)
    P.snowflake(pen, 270, 400, 40)
    s = ease_back(seg(p, 0.15, 0.35))
    if s > 0:
        pen.rect((140 - 20 * s, 860, 560 + 20 * s, 960), fill=RED, r=20)
        pen.text(350, 910, "DIDN'T HELP", size=int(52 * s) + 1, color=WHITE, weight="Black")
    b = ease_back(seg(p, 0.45, 0.7))
    if b > 0:
        P.speech_bubble(pen, 790, 560, 380 * b, 260 * b)
        if b > 0.8:
            pen.text(790, 540, "your", size=50, weight="Black")
            pen.text(790, 600, "trick?", size=50, weight="Black", color=RED)


SCENES = [
    Scene("You cut an onion, and seconds later you're crying. Why?",
          "You cut an onion...", "WHY THE TEARS?", s01_cutting, bg=PEACH, color=YELLOW),
    Scene("An onion doesn't store tear gas. It makes it the moment you cut.",
          "Not stored inside", "MADE ON THE SPOT", s02_made, bg=MINT, color=ORANGE),
    Scene("Inside each cell, sulfur compounds and an enzyme are kept apart.",
          "Two things, kept apart", "SULFUR + ENZYME", s03_apart, bg=SKY, color=YELLOW),
    Scene("Your knife breaks the cells, and they mix.",
          "The knife breaks cells", "THEY MIX", s04_mix, bg=SKY, color=RED),
    Scene("The enzyme alliinase turns the sulfur compound into a sulfenic acid.",
          "Step 1", "ALLIINASE", s05_step1, bg=LILAC, color=GREEN, source=SRC_CHEM),
    Scene("Then a second enzyme, found in 2002, turns that acid into a gas: syn-propanethial-S-oxide.",
          "Step 2 (found in 2002)", "THE TEAR GAS", s06_step2, bg=LILAC, color=PURPLE, source=SRC_CHEM),
    Scene("The gas peaks about thirty seconds after you cut, and drifts up to your eyes.",
          "Peaks in ~30 seconds", "UP TO YOUR EYES", s07_rise, bg=PEACH, color=PURPLE, source=SRC_SCIAM),
    Scene("Nerves in your cornea feel the burn, and your tear glands wash it away.",
          "Nerves fire", "TEARS WASH IT OUT", s08_nerves, bg=SKY, color=BLUE, source=SRC_SCIAM),
    Scene("The fix? A thin, sharp knife. In a 2025 test, dull blades sprayed up to 40 times more droplets.",
          "Sharp beats dull", "40x MORE SPRAY", s09_knives, bg=MINT, color=RED, source=SRC_BLADE),
    Scene("And chilling the onion? That same test found it didn't help. What's your trick?",
          "Your turn", "WHAT'S YOUR TRICK?", s10_question, bg=PEACH, color=ORANGE, source=SRC_BLADE),
]


def main():
    out = sys.argv[1]
    timings = None
    clips = None
    args = sys.argv[2:]
    if "--clips" in args:
        i = args.index("--clips")
        clips = args[i + 1]
        args = args[:i] + args[i + 2:]
    if args:
        timings = args[0]
    if clips:
        for idx, sc in enumerate(SCENES, 1):
            f = os.path.join(clips, f"scene{idx:02d}.mp4")
            if os.path.exists(f):
                sc.clip = f
                sc.draw = lambda pen, p, t: None  # AI clip replaces the drawing
    total = render(SCENES, out, timings)
    print(f"rendered {out}: {total:.1f}s")


if __name__ == "__main__":
    main()
