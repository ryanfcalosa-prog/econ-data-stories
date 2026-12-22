"""Full-body Moli test, ~8.5 s: walks in sleepy, grabs the coffee, sips,
then jumps awake. Silent; for judging the rig and the motion only.

    python episodes/moli_body_demo.py OUT.mp4 [FRAMES_DIR]
"""
import math
import os
import subprocess
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from PIL import Image  # noqa: E402

from shortkit.core import (W, H, SS, FPS, INK, WHITE, YELLOW, ORANGE, Pen, clamp, lerp,  # noqa: E402
                           ease_in_out, ease_out, ease_back, seg)
from shortkit import moli_rig as R  # noqa: E402

BG = (255, 228, 210)
FLOOR = (245, 200, 170)
WOOD = (190, 130, 85)
U = 230                    # head radius (Moli ~830 px tall)
GROUND = 1330
REST_H = R.HIP_H * U       # hip height above ground when standing
X0, X1 = 250, 430          # already on screen in the first frame
T_END = 8.6

gait = R.Gait(X0, X1, 0.0, 2.6, U)
XS = gait.x1               # where the walk really ends (snapped to a stance)
TABLE_X = XS + 1.6 * U    # table clear of Moli's body
MUG_TABLE = (XS + 1.2 * U, GROUND - 0.98 * U - 0.35 * U)
TABLE_TOP = GROUND - 0.98 * U


def smooth(t, a, b):
    return ease_in_out(seg(t, a, b))


def pose_at(t):
    side = (-0.28 * U, 0.28 * U)
    hip_x = gait.hip_x(t)
    hip_y = GROUND - REST_H + gait.bob(t)
    squash, lean, head_lag = 1.0, 0.0, [0.0, 0.0]
    state = "sleepy"
    vel = (gait.hip_x(t + 0.02) - gait.hip_x(t - 0.02)) / 0.04 / U   # u per second

    # ---- feet
    if t < gait.t1:
        f0, _ = gait.foot(t, 0, GROUND, side[0])
        f1, _ = gait.foot(t, 1, GROUND, side[1])
    else:
        # the walk ends with the back foot planted under the hip and the front
        # foot mid-swing right above its rest spot: just set it down
        f0 = (XS + side[0], GROUND)
        k = smooth(t, gait.t1, gait.t1 + 0.22)
        lifted = gait.foot(gait.t1 - 1e-4, 1, GROUND, side[1])[0]
        f1 = (lerp(lifted[0], XS + side[1], k), lerp(lifted[1], GROUND, k))
    feet = [f0, f1]

    # ---- arms swing while walking
    c = gait.cycle(t)
    sh_y = hip_y - R.SHOULDER_Y * U
    swing = 0.22 * U * min(1.0, abs(vel) * 2.5)
    hands = [(hip_x - 0.42 * U + swing * math.sin(2 * math.pi * c), sh_y + 0.72 * U),
             (hip_x + 0.42 * U - swing * math.sin(2 * math.pi * c), sh_y + 0.72 * U)]
    lean = 0.08 * min(1.0, vel)     # leans into the walk

    mug = {"pos": MUG_TABLE, "tilt": 0.0}
    drops = []

    # ---- notices the mug, small anticipation, reaches
    if t >= 3.1:
        state = "curious"
        k_back = smooth(t, 3.35, 3.6) - smooth(t, 3.6, 3.8)
        lean += -0.08 * k_back
        reach = smooth(t, 3.6, 3.95)
        grip = (MUG_TABLE[0] - 0.36 * U, MUG_TABLE[1] + 0.08 * U)
        hands[1] = (lerp(hands[1][0], grip[0], reach), lerp(hands[1][1], grip[1], reach))
        lean += 0.12 * reach

    # ---- lifts the mug to the mouth and sips
    head_y = hip_y - (R.NECK_Y + R.HEAD_UP) * U
    mouth_mug = (hip_x + 0.62 * U, head_y + 0.42 * U)
    if t >= 3.95:
        lift = smooth(t, 3.95, 4.45)
        lean = lerp(lean, 0.0, lift)
        arc = math.sin(math.pi * lift) * 0.35 * U
        mp = (lerp(MUG_TABLE[0], mouth_mug[0], lift), lerp(MUG_TABLE[1], mouth_mug[1], lift) - arc)
        tilt = -32 * smooth(t, 4.35, 4.6) + 32 * smooth(t, 5.4, 5.6)
        mug = {"pos": mp, "tilt": tilt}
        if t >= 4.4:
            state = "sleepy" if t < 5.55 else "surprised"
            head_lag[0] = 0.06 * smooth(t, 4.4, 4.6) * (1 - smooth(t, 5.4, 5.6))

    # ---- surprise: freeze, shake, anticipation squash, jump, land, recover
    if t >= 5.55:
        shake = math.sin(t * 70) * 0.05 * U * (1 - smooth(t, 5.55, 5.85))
        hip_x += shake
    crouch = smooth(t, 5.85, 6.1) * (1 - smooth(t, 6.1, 6.16))
    air_k = seg(t, 6.12, 6.72)
    jump_h = 4 * air_k * (1 - air_k) * 1.25 * U if 0 < air_k < 1 else 0.0
    land = smooth(t, 6.72, 6.82) * (1 - smooth(t, 6.82, 7.15))
    settle = math.sin(seg(t, 7.15, 7.6) * math.pi * 2) * 0.04 * (1 - seg(t, 7.15, 7.6))
    hip_y += 0.28 * U * crouch + 0.22 * U * land - jump_h
    squash = 1 - 0.14 * crouch - 0.16 * land + settle
    if 0 < air_k < 1:
        squash = 1 + 0.12 * math.sin(math.pi * min(1, air_k * 1.6))
        state = "wow"
        tuck = math.sin(math.pi * air_k)
        feet = [(XS + side[0] - 0.05 * U, hip_y + (0.8 - 0.2 * tuck) * U),
                (XS + side[1] + 0.05 * U, hip_y + (0.8 - 0.2 * tuck) * U)]
        head_lag[1] = 0.12 * (1 - 2 * air_k)        # head lags behind the rise, then the fall
    if t >= 6.1:
        state = "wow" if t < 7.6 else "happy"
        up = smooth(t, 6.05, 6.25) * (1 - smooth(t, 7.0, 7.5))
        sh_y = hip_y - R.SHOULDER_Y * U * squash
        # back paw punches the air; the front paw keeps the mug, raised
        hands[0] = (lerp(hands[0][0], hip_x - 0.75 * U, up), lerp(sh_y + 0.7 * U, sh_y - 0.75 * U, up))
        cheer = (hip_x + 0.72 * U, lerp(sh_y + 0.35 * U, sh_y - 0.55 * U, up))
        rest_hold = (hip_x + 0.62 * U, sh_y + 0.45 * U)
        mp = (lerp(rest_hold[0], cheer[0], up) + 0.3 * U, lerp(rest_hold[1], cheer[1], up) - 0.05 * U)
        k_in = smooth(t, 5.6, 6.1)
        mp = (lerp(mouth_mug[0], mp[0], k_in), lerp(mouth_mug[1], mp[1], k_in))
        mug = {"pos": mp, "tilt": 8 * math.sin(t * 9) * up}
        # coffee splashes out at the top of the jump
        ks = seg(t, 6.2, 6.9)
        if 0 < ks < 1:
            for i in range(5):
                a = -math.pi / 2 + (i - 2) * 0.45
                d = ks * U * (0.9 + 0.15 * i)
                drops.append((mp[0] + math.cos(a) * d, mp[1] - 0.35 * U + math.sin(a) * d + 2.2 * U * ks * ks))
        mug["drops"] = drops
    elif t >= 5.55:
        state = "surprised"

    # the front paw always grips the mug once it has it
    if t >= 3.95:
        m = mug["pos"]
        g = R.rot([(m[0] - 0.36 * U, m[1] + 0.08 * U)], m, mug.get("tilt", 0.0))[0]
        hands[1] = g

    # tail: lags behind horizontal speed, flicks with vertical motion
    vy = 0.0
    if 0 < air_k < 1:
        vy = (1 - 2 * air_k)
    tail = 0.15 * math.sin(t * 2.2) - 0.35 * clamp(vel, 0, 1.2) - 0.45 * vy + 0.3 * land
    return R.Pose(hip=(hip_x, hip_y), feet=tuple(feet), hands=tuple(hands), state=state,
                  squash=squash, lean=lean, head_lag=tuple(head_lag), tail_sway=tail, mug=mug), jump_h


def frame(t):
    img = Image.new("RGB", (W * SS, H * SS), BG)
    pen = Pen(img)
    pen.rect((-20, GROUND + 0.1 * U, W + 20, H + 20), fill=FLOOR, outline=None)
    pen.line([(-20, GROUND + 0.1 * U), (W + 20, GROUND + 0.1 * U)], INK, 8)
    # side table
    tx = TABLE_X
    pen.rect((tx - 0.75 * U, TABLE_TOP, tx + 0.75 * U, TABLE_TOP + 0.16 * U), fill=WOOD, width=8, r=10)
    for sx in (-0.55, 0.55):
        pen.rect((tx + sx * U - 0.07 * U, TABLE_TOP + 0.16 * U, tx + sx * U + 0.07 * U, GROUND + 0.1 * U),
                 fill=WOOD, width=7)
    pose, jump_h = pose_at(t)
    # shadow shrinks while Moli is in the air
    k = 1 - clamp(jump_h / (1.6 * U)) * 0.6
    pen.ellipse((pose.hip[0] - 0.75 * U * k, GROUND + 0.02 * U, pose.hip[0] + 0.75 * U * k, GROUND + 0.2 * U),
                fill=(225, 175, 145), outline=None)
    # burst behind Moli at the surprise
    kb = ease_out(seg(t, 5.6, 6.0))
    if t >= 5.6:
        cx, cy = pose.hip[0], pose.hip[1] - 1.7 * U
        for i in range(14):
            a = i * math.pi / 7 + t * 0.4
            r0, r1 = U * (1.4 + 0.2 * kb), U * (1.6 + 0.9 * kb)
            pen.line([(cx + math.cos(a) * r0, cy + math.sin(a) * r0),
                      (cx + math.cos(a) * r1, cy + math.sin(a) * r1)], (YELLOW, ORANGE)[i % 2], 16)
    R.draw(pen, pose, U, t)
    if 4.5 < t < 5.5:
        pen.text(pose.hip[0] - 1.35 * U, pose.hip[1] - 2.25 * U, "sip...", size=64, weight="Black",
                 color=(111, 70, 45), stroke=5, stroke_color=WHITE)
    if 5.6 <= t < 7.2:
        kk = ease_back(seg(t, 5.6, 5.75))
        if kk > 0.1:
            pen.text(pose.hip[0] - 1.25 * U, pose.hip[1] - 3.05 * U, "!", size=int(150 * kk), weight="Black",
                     color=(226, 74, 74), stroke=8, stroke_color=INK)
    return img.resize((W, H), Image.LANCZOS)


def main(out, frames_dir=None):
    n = int(T_END * FPS)
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264",
                           "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", out],
                          stdin=subprocess.PIPE)
    for i in range(n):
        ff.stdin.write(frame(i / FPS).tobytes())
    ff.stdin.close()
    ff.wait()


if __name__ == "__main__":
    main(*sys.argv[1:])
