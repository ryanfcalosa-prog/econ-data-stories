"""Moli's look, matched to the real cat: brown tabby head with a dark "M",
an orange streak on the forehead, a white blaze from between the eyes down to
the chin, orange around the eye and cheek on the viewer's left, golden eyes,
pink nose, long white whiskers; white chest, belly and paws; calico patches
(black, orange, tabby) on the back and sides; one front leg orange; a huge
fluffy tabby tail with a dark tip; pink collar with a magenta bell and a
"MOLI" tag.

draw_standing(pen, x, ground, u, style, t, state) draws a front-facing,
standing Moli whose feet touch `ground`. u = head radius.
style: "flat" (simple shapes), "plush" (scalloped fluffy outline, more
patches), "fur" (plush + fur strands and soft shading).
"""
import math
import random

from .core import INK, WHITE

TABBY = (157, 126, 94)
TABBY_LIGHT = (196, 168, 132)
TABBY_DARK = (58, 44, 36)
ORANGE = (228, 138, 58)
ORANGE_LIGHT = (243, 182, 112)
CREAM = (253, 249, 243)
CREAM_SHADE = (232, 224, 214)
EYE = (226, 172, 44)
NOSE = (242, 158, 168)
EAR_IN = (240, 176, 170)
COLLAR = (236, 120, 168)
BELL = (196, 28, 132)
TAG = (244, 196, 160)
OUTLINE = (52, 40, 36)


def fluffy(cx, cy, rx, ry, bumps=18, amp=0.06, phase=0.0, start=0.0, end=2 * math.pi):
    """polygon points of an ellipse with soft fur scallops on its edge"""
    pts = []
    n = bumps * 8
    for i in range(n + 1):
        a = start + (end - start) * i / n
        k = 1 + amp * abs(math.sin(bumps * (a + phase) / 2))
        pts.append((cx + rx * k * math.cos(a), cy + ry * k * math.sin(a)))
    return pts


def ellipse_pts(cx, cy, rx, ry, n=72):
    return [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]


def blob(pen, pts, fill, style, width):
    pen.poly(pts, fill=fill, outline=OUTLINE if width else None, width=width)


def clip_patch(pen, shape_pts, patch_pts, fill):
    """paint a patch only inside a shape (simple mask via PIL)"""
    from PIL import Image, ImageDraw
    SS = 2
    w, h = pen.img.size
    xs = [p[0] for p in shape_pts]
    ys = [p[1] for p in shape_pts]
    x0, y0 = int(min(xs) * SS) - 4, int(min(ys) * SS) - 4
    x1, y1 = int(max(xs) * SS) + 4, int(max(ys) * SS) + 4
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(w, x1), min(h, y1)
    if x1 <= x0 or y1 <= y0:
        return
    mask = Image.new("L", (x1 - x0, y1 - y0), 0)
    d = ImageDraw.Draw(mask)
    d.polygon([(px * SS - x0, py * SS - y0) for px, py in shape_pts], fill=255)
    pm = Image.new("L", mask.size, 0)
    ImageDraw.Draw(pm).polygon([(px * SS - x0, py * SS - y0) for px, py in patch_pts], fill=255)
    from PIL import ImageChops
    m = ImageChops.multiply(mask, pm)
    col = Image.new("RGB", mask.size, fill)
    region = pen.img.crop((x0, y0, x1, y1))
    region.paste(col, (0, 0), m)
    pen.img.paste(region, (x0, y0))


def inside(poly, x, y):
    """even-odd point-in-polygon test"""
    c = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi:
            c = not c
        j = i
    return c


def fur_strokes(pen, shape_pts, color, n, length, seed, width=2.0, direction=math.pi / 2):
    """short fur strands scattered inside a shape (style 'fur')"""
    rnd = random.Random(seed)
    xs = [p[0] for p in shape_pts]
    ys = [p[1] for p in shape_pts]
    done = 0
    tries = 0
    while done < n and tries < n * 6:
        tries += 1
        x = rnd.uniform(min(xs), max(xs))
        y = rnd.uniform(min(ys), max(ys))
        if not inside(shape_pts, x, y):
            continue
        a = direction + rnd.uniform(-0.5, 0.5)
        l = length * rnd.uniform(0.6, 1.2)
        bend = rnd.uniform(-0.3, 0.3)
        pen.line([(x, y), (x + math.cos(a + bend) * l * 0.5, y + math.sin(a + bend) * l * 0.5),
                  (x + math.cos(a) * l, y + math.sin(a) * l)], color, width)
        done += 1


# ------------------------------------------------------------------ head
def head(pen, x, y, u, style="plush", t=0.0, state="curious"):
    ow = u * (0.06 if style == "flat" else 0.05)
    amp = 0.0 if style == "flat" else 0.07
    # ears (tabby outside, pink inside, white tufts for fluffy styles)
    for sx in (-1, 1):
        ex = x + sx * u * 0.62
        outer = [(ex - u * 0.3, y - u * 0.5), (ex + sx * u * 0.08, y - u * 1.12), (ex + u * 0.3, y - u * 0.5)]
        pen.poly(outer, fill=TABBY, outline=OUTLINE, width=ow)
        inner = [(ex - u * 0.15, y - u * 0.58), (ex + sx * u * 0.06, y - u * 0.95), (ex + u * 0.15, y - u * 0.58)]
        pen.poly(inner, fill=EAR_IN, outline=None)
        if style != "flat":
            for k in (-0.06, 0.0, 0.06):
                pen.line([(ex + k * u, y - u * 0.62), (ex + sx * u * 0.03 + k * u * 0.5, y - u * 0.86)], CREAM, u * 0.025)
    # face shape: wide, with cheek ruff
    face = ellipse_pts(x, y, u * 1.05, u * 0.92)
    if style != "flat":   # long-haired cheek ruff: tufts on the lower sides of the face
        ruff = []
        for i in range(73):
            a = 2 * math.pi * i / 72
            k = 1.0
            s_ = math.sin(a)
            if s_ > -0.1 and abs(math.cos(a)) > 0.35:
                k += 0.1 * abs(math.sin(9 * a))
            ruff.append((x + u * 1.05 * k * math.cos(a), y + u * 0.92 * k * math.sin(a)))
        face = ruff
    pen.poly(face, fill=TABBY, outline=None)
    # orange around the viewer-left eye and cheek
    clip_patch(pen, face, ellipse_pts(x - u * 0.55, y + u * 0.18, u * 0.55, u * 0.5), ORANGE)
    # orange streak on the forehead
    clip_patch(pen, face, [(x + u * 0.05, y - u * 0.95), (x + u * 0.28, y - u * 0.92), (x + u * 0.16, y - u * 0.45), (x + u * 0.04, y - u * 0.5)], ORANGE_LIGHT)
    # white blaze from between the eyes, widening over muzzle, chin and cheeks
    blaze = [(x - u * 0.07, y - u * 0.42), (x + u * 0.07, y - u * 0.42), (x + u * 0.2, y - u * 0.05),
             (x + u * 0.62, y + u * 0.42), (x + u * 0.5, y + u * 0.86), (x, y + u * 0.96),
             (x - u * 0.5, y + u * 0.86), (x - u * 0.6, y + u * 0.45), (x - u * 0.2, y - u * 0.05)]
    clip_patch(pen, face, blaze, CREAM)
    # tabby "M" and stripes on the forehead and cheeks
    sw = u * (0.07 if style == "flat" else 0.06)
    for k in (-0.22, 0.0, 0.22):
        pen.line([(x + k * u, y - u * 0.9), (x + k * u * 0.8, y - u * 0.55)], TABBY_DARK, sw)
    for sx in (-1, 1):
        pen.line([(x + sx * u * 0.12, y - u * 0.5), (x + sx * u * 0.32, y - u * 0.62), (x + sx * u * 0.55, y - u * 0.5)],
                 TABBY_DARK, sw * 0.8)
        for k in (0.0, 0.14):
            pen.line([(x + sx * u * 0.78, y + u * (0.0 + k)), (x + sx * u * 1.0, y + u * (-0.05 + k))], TABBY_DARK, sw * 0.7)
    if style == "fur":
        fur_strokes(pen, [p for p in face if p[1] < y - u * 0.3] or face, TABBY_LIGHT, 18, u * 0.1, 3, width=u * 0.014, direction=-math.pi / 2)
    pen.poly(face, fill=None, outline=OUTLINE, width=ow)
    # eyes: big golden, dark rim, round pupils with a highlight
    blink = (t % 3.4) < 0.12 and state not in ("surprised", "wow")
    er = u * 0.2
    for sx in (-1, 1):
        ex, ey = x + sx * u * 0.38, y - u * 0.08
        if state in ("sleepy",) or blink:
            pen.arc((ex - er, ey - er, ex + er, ey + er), 20, 160, OUTLINE, u * 0.055)
        elif state == "happy":
            pen.arc((ex - er, ey - er * 0.4, ex + er, ey + er * 1.2), 200, 340, OUTLINE, u * 0.06)
        else:
            big = 1.22 if state in ("surprised", "wow") else 1.0
            pen.circle(ex, ey, er * big, fill=EYE, outline=OUTLINE, width=u * 0.045)
            pen.circle(ex, ey + u * 0.01, er * 0.55 * big, fill=TABBY_DARK, outline=None)
            pen.circle(ex + er * 0.3, ey - er * 0.3, er * 0.2, fill=WHITE, outline=None)
            if style == "fur":
                pen.circle(ex - er * 0.25, ey + er * 0.3, er * 0.08, fill=WHITE, outline=None)
    # nose + mouth
    pen.poly([(x - u * 0.1, y + u * 0.22), (x + u * 0.1, y + u * 0.22), (x, y + u * 0.34)], fill=NOSE, outline=OUTLINE,
             width=u * 0.03)
    if state in ("surprised", "wow"):
        pen.ellipse((x - u * 0.09, y + u * 0.42, x + u * 0.09, y + u * 0.6), fill=(120, 50, 60), outline=OUTLINE, width=u * 0.03)
    else:
        pen.line([(x - u * 0.16, y + u * 0.44), (x - u * 0.06, y + u * 0.48), (x, y + u * 0.4)], OUTLINE, u * 0.035)
        pen.line([(x, y + u * 0.4), (x + u * 0.06, y + u * 0.48), (x + u * 0.16, y + u * 0.44)], OUTLINE, u * 0.035)
    pen.circle(x - u * 0.52, y + u * 0.3, u * 0.09, fill=(236, 128, 132), outline=None)
    pen.circle(x + u * 0.52, y + u * 0.3, u * 0.09, fill=(236, 150, 150), outline=None)
    # long white whiskers (thin grey edge so they read on light backgrounds)
    for sx in (-1, 1):
        for k in (-0.07, 0.03, 0.13):
            pts = [(x + sx * u * 0.32, y + u * (0.32 + k)), (x + sx * u * 0.85, y + u * (0.24 + k * 2.2)),
                   (x + sx * u * 1.35, y + u * (0.3 + k * 3.2))]
            pen.line(pts, (150, 140, 135), u * 0.03)
            pen.line(pts, WHITE, u * 0.016)


def collar(pen, x, y, u):
    """pink collar, magenta bell, peach MOLI tag: (x, y) = centre of the band"""
    pen.arc((x - u * 0.55, y - u * 0.35, x + u * 0.55, y + u * 0.12), 20, 160, OUTLINE, u * 0.13)
    pen.arc((x - u * 0.55, y - u * 0.35, x + u * 0.55, y + u * 0.12), 20, 160, COLLAR, u * 0.08)
    pen.circle(x, y + u * 0.1, u * 0.12, fill=BELL, outline=OUTLINE, width=u * 0.03)
    pen.rect((x - u * 0.27, y + u * 0.2, x + u * 0.27, y + u * 0.38), fill=TAG, outline=OUTLINE, width=u * 0.03, r=u * 0.05)
    pen.text(x, y + u * 0.29, "MOLI", size=max(6, int(u * 0.13)), weight="Black", color=OUTLINE)
    pen.line([(x, y + u * 0.13), (x, y + u * 0.2)], OUTLINE, u * 0.025)
    pen.circle(x - u * 0.04, y + u * 0.06, u * 0.03, fill=(255, 140, 210), outline=None)


# ------------------------------------------------------------------ body
def tail_points(x, hip_y, u, t):
    """S-shaped plume from the back of the hips, out to the left and up"""
    sway = 0.15 * math.sin(t * 2.0)
    pts = []
    for i in range(40):
        k = i / 39
        px = x - u * (0.6 + 0.85 * math.sin(k * math.pi * 0.7)) - sway * u * k * k
        py = hip_y - u * (0.0 + 1.45 * k) + u * 0.2 * math.sin(k * math.pi * 1.4)
        pts.append((px, py))
    return pts


def tail(pen, x, hip_y, u, style, t):
    pts = tail_points(x, hip_y, u, t)
    n = len(pts)
    fluffy_tail = style != "flat"

    def width(k, i=0, side=1):
        w = u * (0.3 + 0.32 * math.sin(math.pi * min(1.0, 0.15 + k * 0.95)))
        if fluffy_tail:
            w *= 1.15 + 0.12 * abs(math.sin(i * 1.3 + side))
        return w

    def color(k):
        if k < 0.5:
            m = k / 0.5
            return tuple(int(TABBY_LIGHT[c] + (TABBY[c] - TABBY_LIGHT[c]) * m) for c in range(3))
        m = (k - 0.5) / 0.5
        return tuple(int(TABBY[c] + (TABBY_DARK[c] - TABBY[c]) * m) for c in range(3))

    left, right = [], []
    for i in range(n):
        p = pts[i]
        q = pts[min(n - 1, i + 1)] if i < n - 1 else pts[i]
        o = pts[max(0, i - 1)]
        a = math.atan2(q[1] - o[1], q[0] - o[0]) + math.pi / 2
        k = i / (n - 1)
        taper = 1.0 if i < n - 4 else (n - 1 - i) / 4 * 0.8 + 0.2
        wl, wr = width(k, i, 0) / 2 * taper, width(k, i, 1) / 2 * taper
        left.append((p[0] + math.cos(a) * wl, p[1] + math.sin(a) * wl))
        right.append((p[0] - math.cos(a) * wr, p[1] - math.sin(a) * wr))
    outline = left + right[::-1]
    pen.poly(outline, fill=TABBY, outline=OUTLINE, width=u * 0.05)
    for i in range(n - 1):   # colour strips: light at the base, dark at the tip
        j = min(n - 1, i + 3)   # overlap neighbours so no seams show
        quad = [left[i], left[j], right[j], right[i]]
        pen.poly(quad, fill=color(i / (n - 1)), outline=None)
    for i in range(6, n - 6, 7):   # soft tabby bands
        pen.line([left[i], pts[i], right[i]], TABBY_DARK, u * 0.04)
    if style == "fur":
        rnd = random.Random(5)
        for i in range(0, n - 2, 2):
            for side in (left, right):
                e = side[i]
                p = pts[i]
                pen.line([(lerp_(p[0], e[0], 0.55), lerp_(p[1], e[1], 0.55)), e], (110, 88, 70) if i > n / 2 else TABBY_LIGHT,
                         u * 0.014)
    pen.poly(outline, fill=None, outline=OUTLINE, width=u * 0.05)


def lerp_(a, b, k):
    return a + (b - a) * k


def capsule(pen, a, b, w, fill, u, patch=None):
    pen.line([a, b], OUTLINE, w + u * 0.1)
    pen.line([a, b], fill, w)
    if patch:  # colour the upper part of the limb
        m = (a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55)
        pen.line([a, m], patch, w)


def paw(pen, x, y, rx, ry, u):
    pen.ellipse((x - rx, y - ry, x + rx, y + ry), fill=CREAM, outline=OUTLINE, width=u * 0.05)
    for k in (-0.35, 0.35):
        pen.line([(x + k * rx, y + ry * 0.2), (x + k * rx, y + ry * 0.9)], OUTLINE, u * 0.025)


def draw_standing(pen, x, ground, u, style="plush", t=0.0, state="curious"):
    hip_y = ground - 0.62 * u
    bc = (x, hip_y - 0.42 * u)
    bw, bh = 0.86 * u, 0.74 * u
    tail(pen, x, hip_y, u, style, t)
    # legs: short and chubby; one white with an orange patch, one white
    for sx, patch in ((-1, ORANGE), (1, None)):
        top = (x + sx * 0.4 * u, hip_y - 0.1 * u)
        foot = (x + sx * 0.44 * u, ground - 0.14 * u)
        capsule(pen, top, foot, 0.44 * u, CREAM, u, patch)
        paw(pen, foot[0] + sx * 0.04 * u, ground - 0.08 * u, 0.27 * u, 0.13 * u, u)
    # body
    amp = 0.0 if style == "flat" else 0.035
    body = fluffy(bc[0], bc[1], bw, bh, bumps=34, amp=amp, phase=0.6) if amp else ellipse_pts(*bc, bw, bh)
    pen.poly(body, fill=CREAM, outline=None)
    clip_patch(pen, body, ellipse_pts(bc[0] - bw * 0.88, bc[1] - bh * 0.1, bw * 0.45, bh * 0.8), TABBY_DARK)
    clip_patch(pen, body, ellipse_pts(bc[0] - bw * 0.8, bc[1] + bh * 0.55, bw * 0.35, bh * 0.35), TABBY)
    clip_patch(pen, body, ellipse_pts(bc[0] + bw * 0.9, bc[1] - bh * 0.05, bw * 0.42, bh * 0.75), ORANGE)
    if style != "flat":
        clip_patch(pen, body, ellipse_pts(bc[0] + bw * 0.72, bc[1] + bh * 0.68, bw * 0.25, bh * 0.22), TABBY_DARK)
        clip_patch(pen, body, ellipse_pts(bc[0] - bw * 0.55, bc[1] - bh * 0.78, bw * 0.3, bh * 0.22), ORANGE)
    if style == "fur":
        fur_strokes(pen, body, CREAM_SHADE, 45, u * 0.12, 7, width=u * 0.016)
    pen.poly(body, fill=None, outline=OUTLINE, width=u * 0.05)
    if style != "flat":   # chest ruff
        ruff = fluffy(x, hip_y - 1.02 * u, 0.5 * u, 0.32 * u, bumps=12, amp=0.22, start=0.1, end=math.pi - 0.1)
        pen.poly(ruff, fill=CREAM, outline=None)
    # arms: viewer-left white, viewer-right orange; both end in white paws
    for sx, fill in ((-1, CREAM), (1, ORANGE)):
        sh = (x + sx * 0.6 * u, hip_y - 0.85 * u)
        hand = (x + sx * 0.8 * u, hip_y - 0.18 * u)
        capsule(pen, sh, hand, 0.3 * u, fill, u)
        pen.circle(hand[0], hand[1] + 0.04 * u, 0.19 * u, fill=CREAM, outline=OUTLINE, width=u * 0.05)
    hx, hy = x, hip_y - 1.82 * u
    head(pen, hx, hy, u, style, t, state)
    collar(pen, x, hy + 0.86 * u, u)
