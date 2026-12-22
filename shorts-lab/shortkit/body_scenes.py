"""Scenes acted out by full-body Moli (shortkit.moli_rig).

Each scene draw is f(pen, p, t) like the other templates. Motions are keyed on
scene progress p, so they stretch with the narration length.
"""
import math

from .core import INK, WHITE, YELLOW, ORANGE, RED, SKY, PEACH, clamp, lerp, ease_out, ease_back, ease_in_out, seg
from . import actors as A
from . import moli_rig as R


def sm(p, a, b):
    return ease_in_out(seg(p, a, b))


def _burst(pen, cx, cy, u, k, t):
    for i in range(14):
        a = i * math.pi / 7 + t * 0.4
        r0, r1 = u * (1.25 + 0.2 * k), u * (1.45 + 0.8 * k)
        pen.line([(cx + math.cos(a) * r0, cy + math.sin(a) * r0),
                  (cx + math.cos(a) * r1, cy + math.sin(a) * r1)], (YELLOW, ORANGE)[i % 2], 16)


def _shadow(pen, x, ground, u, lift=0.0):
    k = 1 - clamp(lift / (1.6 * u)) * 0.6
    pen.ellipse((x - 0.8 * u * k, ground - 0.06 * u, x + 0.8 * u * k, ground + 0.12 * u),
                fill=(0, 0, 0, 0) if False else (225, 200, 190), outline=None)


def _hop(p, a, b, h):
    """vertical lift of a hop between progress a and b"""
    k = seg(p, a, b)
    return 4 * k * (1 - k) * h if 0 < k < 1 else 0.0


# ---------------------------------------------------------------- sip, then jump awake
def draw_body_drink(v):
    def f(pen, p, t):
        x, ground, u = 520, 1140, 205
        pose = R.stand(x, ground, u, t, "sleepy")
        hip_x, hip_y = pose.hip
        head = R.joints(pose, u)[2]
        chest = (hip_x + 0.55 * u, hip_y - 0.35 * u)
        mouth = (head[0] + 0.62 * u, head[1] + 0.42 * u)
        lift = sm(p, 0.06, 0.24)
        tilt = -32 * sm(p, 0.2, 0.3) + 32 * sm(p, 0.46, 0.52)
        mp = (lerp(chest[0], mouth[0], lift), lerp(chest[1], mouth[1], lift) - math.sin(math.pi * lift) * 0.2 * u)
        state = "sleepy"
        if p > 0.47:
            state = "surprised"
            hip_x += math.sin(t * 70) * 0.04 * u * (1 - sm(p, 0.47, 0.56))
        crouch = sm(p, 0.53, 0.6) * (1 - sm(p, 0.6, 0.62))
        air = seg(p, 0.61, 0.83)
        jump = 4 * air * (1 - air) * 1.0 * u if 0 < air < 1 else 0.0
        land = sm(p, 0.83, 0.87) * (1 - sm(p, 0.87, 0.95))
        hip_y += 0.25 * u * crouch + 0.2 * u * land - jump
        squash = 1 - 0.14 * crouch - 0.15 * land + (0.1 * math.sin(math.pi * min(1, air * 1.6)) if 0 < air < 1 else 0)
        pose.hip, pose.squash = (hip_x, hip_y), squash
        feet = list(pose.feet)
        if 0 < air < 1:
            tuck = math.sin(math.pi * air)
            feet = [(x - 0.35 * u, hip_y + (0.8 - 0.2 * tuck) * u), (x + 0.35 * u, hip_y + (0.8 - 0.2 * tuck) * u)]
            pose.head_lag = (0.0, 0.1 * (1 - 2 * air))
        pose.feet = tuple(feet)
        _, sh, head = R.joints(pose, u)
        hands = list(pose.hands)
        if p > 0.58:
            state = "wow"
            up = sm(p, 0.58, 0.66)
            hands[0] = (lerp(hands[0][0], sh[0][0] - 0.55 * u, up), lerp(sh[0][1] + 0.6 * u, sh[0][1] - 0.6 * u, up))
            cheer = (sh[1][0] + 0.75 * u, sh[1][1] - 0.45 * u)
            k_in = sm(p, 0.52, 0.64)
            mp = (lerp(mouth[0], cheer[0], k_in), lerp(mouth[1] + (hip_y - pose.hip[1]), cheer[1], k_in))
            tilt = 10 * math.sin(t * 9) * up
        drops = []
        ks = seg(p, 0.62, 0.86)
        if 0 < ks < 1:
            for i in range(5):
                a = -math.pi / 2 + (i - 2) * 0.45
                d = ks * u * (0.8 + 0.15 * i)
                drops.append((mp[0] + math.cos(a) * d, mp[1] - 0.3 * u + math.sin(a) * d + 2 * u * ks * ks))
        pose.mug = {"pos": mp, "tilt": tilt, "drops": drops}
        hands[1] = R.grip_point(mp, tilt, u)
        pose.hands = tuple(hands)
        pose.state = state
        pose.tail_sway = 0.15 * math.sin(t * 2) - (0.45 * (1 - 2 * air) if 0 < air < 1 else 0) + 0.3 * land
        _shadow(pen, x, ground, u, jump)
        if p > 0.5:
            _burst(pen, head[0], head[1], u, ease_out(seg(p, 0.5, 0.62)), t)
        R.draw(pen, pose, u, t)
        if 0.26 < p < 0.47:
            pen.text(head[0] - 1.45 * u, head[1] - 0.1 * u, "sip...", size=64, weight="Black",
                     color=A.COFFEE, stroke=5, stroke_color=WHITE)
        kk = ease_back(seg(p, 0.48, 0.56))
        if 0.48 < p < 0.8 and kk > 0.1:
            pen.text(head[0] - 1.15 * u, head[1] - 1.1 * u, "!", size=int(150 * kk), weight="Black",
                     color=RED, stroke=8, stroke_color=INK)
    return f


# ---------------------------------------------------------------- shrug next to a clock
def draw_body_shrug(v):
    prop = v.get("prop") or {"name": "clock"}
    fn, _ = A.get(prop.get("name"))

    def f(pen, p, t):
        x, ground, u = 400, 1140, 175
        look = sm(p, 0.05, 0.25) * (1 - sm(p, 0.4, 0.5))
        shrug = sm(p, 0.42, 0.55) * (1 - sm(p, 0.85, 0.97))
        pose = R.stand(x, ground, u, t, "happy" if p > 0.35 else "curious",
                       squash=1 + 0.06 * shrug, lean=0.12 * look)
        pose.head_lag = (0.08 * look, -0.05 * shrug)
        _, sh, head = R.joints(pose, u)
        if shrug > 0:
            # paws out to the sides, palms up: "no idea"
            hs = list(pose.hands)
            hs[0] = (lerp(hs[0][0], sh[0][0] - 0.62 * u, shrug), lerp(hs[0][1], sh[0][1] + 0.05 * u, shrug))
            hs[1] = (lerp(hs[1][0], sh[1][0] + 0.62 * u, shrug), lerp(hs[1][1], sh[1][1] + 0.05 * u, shrug))
            pose.hands = tuple(hs)
        _shadow(pen, x, ground, u)
        k = ease_back(seg(p, 0.0, 0.18))
        if k > 0.05:
            fn(pen, 830, 520, 115 * k, t, prop.get("state", ""), p)
        R.draw(pen, pose, u, t)
        if shrug > 0.6:
            pen.text(head[0] + 1.25 * u, head[1] - 0.9 * u, "?", size=110, weight="Black", color=INK,
                     stroke=6, stroke_color=WHITE)
    return f


# ---------------------------------------------------------------- adenosine piles on Moli
def draw_body_pile(v):
    act = v.get("actor") or {"name": "molecule", "state": "purple", "label": "adenosine"}
    fn, _ = A.get(act.get("name"))
    n = max(3, min(8, int(v.get("count", 6))))
    spots = [(-0.75, -0.75), (-0.2, -1.05), (0.45, -0.95), (-0.5, -1.4), (0.1, -1.55), (-0.95, -1.25),
             (0.65, -1.4), (-0.2, -1.95)]

    def f(pen, p, t):
        x, ground, u = 540, 1140, 165
        landed = [seg(p, 0.06 + i * 0.09, 0.17 + i * 0.09) for i in range(n)]
        load = sum(1 for k in landed if k >= 1) / n
        state = "curious" if load < 0.25 else ("thinking" if load < 0.75 else "sleepy")
        sway = math.sin(t * 1.6) * 0.06 * load
        pose = R.stand(x, ground, u, t, state, squash=1 - 0.2 * load, lean=sway)
        pose.head_lag = (sway * 0.5, 0.12 * load)
        # paws droop and hang wider as the weight grows
        _, sh, head = R.joints(pose, u)
        pose.hands = ((sh[0][0] - (0.12 + 0.2 * load) * u, sh[0][1] + 0.66 * u),
                      (sh[1][0] + (0.12 + 0.2 * load) * u, sh[1][1] + 0.66 * u))
        _shadow(pen, x, ground, u)
        R.draw(pen, pose, u, t)
        first = None
        for i in range(n):
            k = ease_out(landed[i])
            if k <= 0:
                continue
            dx, dy = spots[i]
            tx, ty = head[0] + dx * u, head[1] + dy * u
            fn(pen, tx, lerp(-150, ty, k), 0.38 * u, t, act.get("state", ""), p)
            if first is None:
                first = (tx, lerp(-150, ty, k))
        if first and act.get("label"):
            pen.label(first[0] - 0.9 * u, first[1] - 0.25 * u, str(act["label"])[:20], 38, fill=SKY,
                      t=seg(p, 0.1, 0.25))
    return f


# ---------------------------------------------------------------- corner Moli, full body
def body_corner(pen, p, t, state, x=150, ground=1175, u=58):
    """small full-body Moli in the lower-left; hops in, then acts its state"""
    k = ease_back(seg(p, 0.0, 0.18))
    if k <= 0.05:
        return
    lift = _hop(p, 0.0, 0.16, 0.6 * u)
    pose = R.stand(x, ground, u * k, t, state)
    pose.hip = (pose.hip[0], pose.hip[1] - lift)
    if lift:
        pose.feet = ((x - 0.3 * u, pose.hip[1] + 0.8 * u), (x + 0.3 * u, pose.hip[1] + 0.8 * u))
    _, sh, _ = R.joints(pose, u * k)
    if state == "sleepy":
        # big stretch-yawn: paws over the head
        y = sm(p, 0.3, 0.45) * (1 - sm(p, 0.65, 0.8))
        pose.hands = ((lerp(pose.hands[0][0], sh[0][0] - 0.2 * u, y), lerp(pose.hands[0][1], sh[0][1] - 0.7 * u, y)),
                      (lerp(pose.hands[1][0], sh[1][0] + 0.2 * u, y), lerp(pose.hands[1][1], sh[1][1] - 0.7 * u, y)))
        pose.squash += 0.08 * y
    elif state in ("happy", "wow"):
        w = math.sin(t * 8) * 0.25 * u
        pose.hands = (pose.hands[0], (sh[1][0] + 0.45 * u, sh[1][1] - 0.45 * u + w))
    R.draw(pen, pose, u * k, t)


def with_body(draw, state):
    if not state or state == "none":
        return draw

    def f(pen, p, t):
        draw(pen, p, t)
        body_corner(pen, p, t, state)
    return f
