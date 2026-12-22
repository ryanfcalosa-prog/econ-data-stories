"""Full-body Moli: a jointed 2D rig (hips, spine, head, two-bone arms and legs,
question-mark tail) drawn with the same flat style as the head-only mascot.

Units: `u` is the head radius in px. The head is ~half of Moli's height
(head 2u, body + legs ~2.1u). Every limb is solved with two-bone IK from a
target point, so feet can stay planted and paws can really hold things.

A Pose is plain data. Motions (walk, reach, drink, jump, ...) are functions
of time that return a Pose, so new moves can be added without touching the
drawing code, and a script writer can pick moves by name later.
"""
import math
from dataclasses import dataclass, field
from typing import Optional, Tuple

from .core import INK, WHITE, YELLOW, ORANGE, clamp, lerp, ease_in_out, ease_out
from . import actors as A

FUR, FUR_DARK, FUR_ORANGE, MUZZLE = A.FUR, A.FUR_DARK, A.FUR_ORANGE, A.MUZZLE
PAD = (244, 169, 160)
COFFEE = A.COFFEE

Pt = Tuple[float, float]

# proportions (in u = head radius): short chubby legs, round body, big head
HIP_H = 0.84        # hip height above the ground when standing
THIGH, SHIN = 0.38, 0.36
UPPER, FORE = 0.36, 0.34
SHOULDER_Y = 0.78   # shoulders above the hip
SHOULDER_X = 0.5
NECK_Y = 1.0
HEAD_UP = 0.8       # head centre above the neck


@dataclass
class Pose:
    hip: Pt                      # hip centre (world px)
    feet: Tuple[Pt, Pt]          # foot targets: (back, front)
    hands: Tuple[Pt, Pt]         # paw targets: (back, front)
    state: str = "curious"       # face: curious, sleepy, happy, surprised, wow, thinking
    squash: float = 1.0          # body height scale (<1 squash, >1 stretch)
    lean: float = 0.0            # spine lean in u (positive = towards +x)
    head_lag: Pt = (0.0, 0.0)    # head offset in u (follow-through)
    tail_sway: float = 0.0       # radians
    mug: Optional[dict] = None   # {"pos": (x, y), "tilt": deg, "hand": "front"|None}


# ------------------------------------------------------------------ helpers
def ik2(root: Pt, target: Pt, l1: float, l2: float, bend: float = 1.0) -> Tuple[Pt, Pt]:
    """two-bone IK: returns (joint, end). bend=+1/-1 picks the elbow side."""
    dx, dy = target[0] - root[0], target[1] - root[1]
    d = math.hypot(dx, dy)
    d = clamp(d, abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3)
    a = math.atan2(dy, dx)
    cos_b = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
    b = math.acos(clamp(cos_b, -1.0, 1.0))
    j = (root[0] + l1 * math.cos(a + bend * b), root[1] + l1 * math.sin(a + bend * b))
    e = (root[0] + d * math.cos(a), root[1] + d * math.sin(a))
    return j, e


def rot(pts, c: Pt, deg: float):
    r = math.radians(deg)
    cs, sn = math.cos(r), math.sin(r)
    return [(c[0] + (x - c[0]) * cs - (y - c[1]) * sn, c[1] + (x - c[0]) * sn + (y - c[1]) * cs) for x, y in pts]


def limb(pen, pts, u, color=FUR, thick=1.0):
    pen.line(pts, INK, u * 0.40 * thick)
    pen.line(pts, color, u * 0.28 * thick)


def mug(pen, x, y, u, tilt=0.0, t=0.0, steam=True):
    """coffee mug centred at (x, y), handle on the right, tilted by `tilt` degrees"""
    w, h = u * 0.62, u * 0.7
    body = [(x - w / 2, y - h / 2), (x + w / 2, y - h / 2), (x + w * 0.42, y + h / 2), (x - w * 0.42, y + h / 2)]
    band = [(x - w * 0.47, y - h * 0.05), (x + w * 0.47, y - h * 0.05), (x + w * 0.46, y + h * 0.12), (x - w * 0.46, y + h * 0.12)]
    handle = [(x + w * 0.45 + u * 0.18 * math.cos(a), y + u * 0.18 * math.sin(a))
              for a in [-math.pi / 2 + k * math.pi / 10 for k in range(11)]]
    pen.line(rot(handle, (x, y), tilt), INK, u * 0.11)
    pen.poly(rot(body, (x, y), tilt), fill=WHITE, width=u * 0.06)
    pen.poly(rot(band, (x, y), tilt), fill=(226, 74, 74), outline=None)
    rim = rot([(x - w / 2, y - h / 2), (x + w / 2, y - h / 2)], (x, y), tilt)
    pen.line(rim, COFFEE, u * 0.07)
    if steam:
        for i in (-1, 1):
            ph = (t * 0.8 + (0.5 if i > 0 else 0)) % 1
            sx, sy = x + i * w * 0.2, y - h / 2 - u * (0.15 + ph * 0.35)
            pen.line([(sx, sy + u * 0.18), (sx + u * 0.06 * math.sin(t * 5 + i), sy), (sx, sy - u * 0.15)],
                     (200, 200, 205), u * 0.04 * (1 - ph) + 1)


# ------------------------------------------------------------------ drawing
def draw(pen, pose: Pose, u: float, t: float):
    hx, hy = pose.hip
    sq = pose.squash
    lean = pose.lean * u
    neck, shoulders, head = joints(pose, u)
    hips = ((hx - 0.3 * u, hy), (hx + 0.3 * u, hy))

    # tail: from behind the hips, rising into a question mark that sways and lags
    base = (hx - 0.45 * u, hy - 0.15 * u)
    sw = pose.tail_sway
    cx, cy, r = base[0] - 0.62 * u + sw * 0.4 * u, base[1] - 1.0 * u, 0.36 * u
    stem = [(base[0] - 0.3 * u * k + sw * 0.2 * u * k * k, base[1] - 0.15 * u * k - 0.4 * u * k * k)
            for k in (0, 0.33, 0.66, 1.0)]
    curl = [(cx + r * math.cos(a), cy + r * math.sin(a))
            for a in [math.pi * 0.25 + sw - k * (1.5 * math.pi) / 16 for k in range(17)]]
    tail = stem + curl
    pen.line(tail, INK, u * 0.46)
    pen.line(tail, FUR, u * 0.33)
    for k in (3, 8, 13):
        pen.circle(tail[k][0], tail[k][1], u * 0.075, fill=FUR_DARK, outline=None)
    pen.circle(tail[-1][0], tail[-1][1], u * 0.15, fill=FUR_DARK, width=u * 0.05)

    # back leg + back arm (behind the body)
    _leg(pen, hips[0], pose.feet[0], u, back=True)
    _arm(pen, shoulders[0], pose.hands[0], u, bend=1, back=True)

    # body: pear shape with calico patches and a cream belly
    bw, bh = 0.86 * u, 0.66 * u * sq
    bc = (hx + lean * 0.45, hy - 0.42 * u * sq)
    # fluffy fur tufts poking out of the sides
    for sx in (-1, 1):
        for k in (-0.2,):
            tx, ty = bc[0] + sx * bw * 0.97, bc[1] + k * bh
            pen.poly([(tx - sx * 0.04 * u, ty - 0.11 * u), (tx + sx * 0.1 * u, ty - 0.01 * u),
                      (tx - sx * 0.04 * u, ty + 0.09 * u)], fill=FUR if sx < 0 else FUR_ORANGE, width=u * 0.05)
    pen.ellipse((bc[0] - bw, bc[1] - bh, bc[0] + bw, bc[1] + bh * 1.05), fill=FUR, width=u * 0.07)
    # calico: big orange patch on one side, dark spots, white chest and belly
    pen.d.chord([(bc[0] - bw * 0.95) * 2, (bc[1] - bh * 0.95) * 2, (bc[0] + bw * 0.95) * 2, (bc[1] + bh) * 2],
                -90, 55, fill=FUR_ORANGE)
    pen.ellipse((bc[0] - bw * 0.58, bc[1] - bh * 0.7, bc[0] + bw * 0.58, bc[1] + bh * 1.0), fill=MUZZLE, outline=None)
    pen.circle(bc[0] - bw * 0.7, bc[1] - bh * 0.05, u * 0.13, fill=FUR_DARK, outline=None)
    pen.circle(bc[0] - bw * 0.55, bc[1] + bh * 0.55, u * 0.08, fill=FUR_DARK, outline=None)
    pen.circle(bc[0] + bw * 0.72, bc[1] + bh * 0.35, u * 0.09, fill=FUR_DARK, outline=None)
    pen.ellipse((bc[0] - bw, bc[1] - bh, bc[0] + bw, bc[1] + bh * 1.05), fill=None, width=u * 0.07)

    # front leg
    _leg(pen, hips[1], pose.feet[1], u, back=False)

    # head (no tail: the rig owns it), then anything held, then the front arm on top
    A.moli(pen, head[0], head[1], u, t, pose.state, tail=False, still=True)
    if pose.mug:
        m = pose.mug
        mug(pen, m["pos"][0], m["pos"][1], u, m.get("tilt", 0.0), t, steam=m.get("steam", True))
        for d in m.get("drops", []):
            pen.circle(d[0], d[1], u * 0.06, fill=COFFEE, outline=None)
    _arm(pen, shoulders[1], pose.hands[1], u, bend=-1, back=False)


def _leg(pen, hip, foot, u, back):
    knee, end = ik2(hip, (foot[0], foot[1] - 0.14 * u), THIGH * u, SHIN * u, bend=-1)
    col = FUR if not back else (150, 105, 64)
    limb(pen, [hip, knee, end], u, col, thick=1.15)
    fx, fy = end
    pen.ellipse((fx - 0.3 * u + 0.06 * u, fy - 0.06 * u, fx + 0.3 * u + 0.06 * u, fy + 0.2 * u),
                fill=MUZZLE, width=u * 0.06)
    for k in (-0.1, 0.06):   # toe lines
        pen.line([(fx + (k + 0.06) * u, fy + 0.06 * u), (fx + (k + 0.06) * u, fy + 0.18 * u)], INK, u * 0.03)


def _arm(pen, sh, hand, u, bend, back):
    elbow, end = ik2(sh, hand, UPPER * u, FORE * u, bend=bend)
    col = FUR if not back else (150, 105, 64)
    limb(pen, [sh, elbow, end], u, col)
    pen.circle(end[0], end[1], 0.17 * u, fill=MUZZLE, width=u * 0.06)


def joints(pose: Pose, u):
    """neck, (back shoulder, front shoulder), head centre for a pose"""
    hx, hy = pose.hip
    sq, lean = pose.squash, pose.lean * u
    neck = (hx + lean, hy - NECK_Y * u * sq)
    sy = hy - SHOULDER_Y * u * sq
    shoulders = ((hx + lean * 0.8 - SHOULDER_X * u, sy), (hx + lean * 0.8 + SHOULDER_X * u, sy))
    head = (neck[0] + pose.head_lag[0] * u, neck[1] - HEAD_UP * u + pose.head_lag[1] * u)
    return neck, shoulders, head


def stand(x, ground, u, t, state="curious", squash=1.0, lean=0.0, breathe=True):
    """a standing pose: feet planted, paws hanging, gentle breathing and tail sway"""
    b = 0.025 * math.sin(t * 2.4) if breathe else 0.0
    sq = squash + b
    hip_y = ground - HIP_H * u * (0.6 + 0.4 * sq)
    pose = Pose(hip=(x, hip_y), feet=((x - 0.3 * u, ground), (x + 0.3 * u, ground)), hands=((0, 0), (0, 0)),
                state=state, squash=sq, lean=lean, tail_sway=0.15 * math.sin(t * 2.0))
    _, sh, _ = joints(pose, u)
    pose.hands = ((sh[0][0] - 0.12 * u, sh[0][1] + 0.62 * u), (sh[1][0] + 0.12 * u, sh[1][1] + 0.62 * u))
    return pose


def grip_point(mug_pos, tilt, u):
    """where the front paw holds a mug (its left side, rotated with the mug)"""
    return rot([(mug_pos[0] - 0.36 * u, mug_pos[1] + 0.08 * u)], mug_pos, tilt)[0]


# ------------------------------------------------------------------ motions
@dataclass
class Gait:
    """walk from x0 to x1 between t0 and t1, feet planted while in stance.
    Distance is snapped so the walk ends with one foot under the hip."""
    x0: float
    x1: float
    t0: float
    t1: float
    u: float
    stride: float = field(default=0.0)

    def __post_init__(self):
        if not self.stride:
            self.stride = 0.85 * self.u
        n = round((self.x1 - self.x0) / self.stride - 0.25)
        self.x1 = self.x0 + (n + 0.25) * self.stride

    def hip_x(self, t):
        k = ease_in_out(clamp((t - self.t0) / (self.t1 - self.t0)))
        return lerp(self.x0, self.x1, k)

    def cycle(self, t):
        return (self.hip_x(t) - self.x0) / self.stride

    def foot(self, t, i, ground, side):
        """foot i (0 back, 1 front): planted during stance, arcs forward in swing."""
        c = self.cycle(t) + 0.5 * i
        n, f = math.floor(c), c - math.floor(c)
        plant = lambda k: self.x0 + (k + 0.25 - 0.5 * i) * self.stride + side  # noqa: E731
        if f < 0.5:
            return (plant(n), ground), 0.0
        s = ease_in_out((f - 0.5) / 0.5)
        lift = math.sin(math.pi * s) * 0.25 * self.u
        return (lerp(plant(n), plant(n + 1), s), ground - lift), lift

    def bob(self, t):
        if not (self.t0 < t < self.t1):
            return 0.0
        return 0.06 * self.u * math.cos(4 * math.pi * self.cycle(t))
