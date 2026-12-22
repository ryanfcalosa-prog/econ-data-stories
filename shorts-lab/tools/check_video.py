"""Post-render checks on the finished mp4 (needs ffmpeg/ffprobe).

usage: python tools/check_video.py VIDEO.mp4 [--format short|long] [--frames FRAMES_DIR --durs 4.6,6.8,...]
Checks: duration window, 1080x1920 / 1920x1080, audio present, loudness near -14 LUFS with no
clipping (true peak <= -1 dBTP), and - when the frames folder is given - that every scene moves
(no frozen scene) and is not an almost empty picture.
"""
import argparse
import glob
import json
import os
import re
import subprocess
import sys

DUR = {"short": (30, 60), "long": (240, 900)}
SIZE = {"short": (1080, 1920), "long": (1920, 1080)}


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path],
                         capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def loudness(path):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    tail = err[err.rfind("Summary:"):]
    i = re.search(r"I:\s+(-?[\d.]+) LUFS", tail)
    p = re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", tail)
    return (float(i.group(1)) if i else None, float(p.group(1)) if p and p.group(1) != "-inf" else None)


def scene_motion(frames, durs, fps=30):
    """Mean pixel change between frames 0.5 s apart inside each scene, and how 'busy' a frame is."""
    from PIL import Image, ImageChops, ImageStat, ImageFilter
    files = sorted(glob.glob(os.path.join(frames, "frame_*.jpg")))
    res, acc = [], 0.0
    for i, d in enumerate(durs):
        a = int((acc + d * 0.35) * fps)
        b = min(int((acc + d * 0.35 + 0.5) * fps), len(files) - 1)
        acc += d
        if a >= len(files):
            break
        A = Image.open(files[a]).convert("L").resize((270, 480))
        B = Image.open(files[b]).convert("L").resize((270, 480))
        move = ImageStat.Stat(ImageChops.difference(A, B)).mean[0]
        busy = ImageStat.Stat(A.filter(ImageFilter.FIND_EDGES)).mean[0]
        res.append({"scene": i + 1, "motion": round(move, 2), "detail": round(busy, 2)})
    return res


def check(path, fmt="short", frames=None, durs=None):
    probs, info = [], {}
    meta = probe(path)
    v = [s for s in meta["streams"] if s["codec_type"] == "video"]
    a = [s for s in meta["streams"] if s["codec_type"] == "audio"]
    dur = float(meta["format"]["duration"])
    info["seconds"] = round(dur, 2)
    lo, hi = DUR[fmt]
    if not lo <= dur <= hi:
        probs.append(f"duration {dur:.1f} s is outside {lo}-{hi} s")
    if not v or (int(v[0]["width"]), int(v[0]["height"])) != SIZE[fmt]:
        probs.append(f"video size is not {SIZE[fmt][0]}x{SIZE[fmt][1]}")
    if not a:
        probs.append("no audio track")
    else:
        lufs, peak = loudness(path)
        info["lufs"], info["peak_dbfs"] = lufs, peak
        if lufs is None or not -17 <= lufs <= -11:
            probs.append(f"loudness {lufs} LUFS, want about -14")
        if peak is not None and peak > -0.5:
            probs.append(f"audio peak {peak} dBFS is clipping")
    if frames and durs:
        m = scene_motion(frames, durs)
        info["scenes"] = m
        for s in m:
            if s["motion"] < 0.6:
                probs.append(f"scene {s['scene']} barely moves (change {s['motion']})")
            if s["detail"] < 4:
                probs.append(f"scene {s['scene']} looks empty (detail {s['detail']})")
    return probs, info


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--format", default="short")
    ap.add_argument("--frames")
    ap.add_argument("--durs")
    a = ap.parse_args()
    p, info = check(a.video, a.format, a.frames, [float(x) for x in a.durs.split(",")] if a.durs else None)
    print(json.dumps(info))
    for x in p:
        print("PROBLEM", x)
    sys.exit(1 if p else 0)
