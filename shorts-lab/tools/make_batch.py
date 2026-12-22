"""Fill the upload queue: keep making Shorts (Muse picks new topics) until N of them pass every check.

usage: python tools/make_batch.py --count 2 [--max-runs 6] [--queue ~/shorts-lab/upload/queue] [--approve]
       [make_short options...]

Each passing video's package goes to QUEUE/ready/<YYYYMMDD-NN-slug>/ (format agreed with the uploader):
  <slug>.mp4, en-judul-deskripsi.txt, <lang>.json (8 languages), preview.jpg, spec.json, report.json,
  and approved.txt ONLY with --approve (the uploader skips folders without it). approved.txt lists the
  checks that passed. Without --approve a person approves by creating approved.txt after watching.
Held runs stay in build/batch-*/ with their report.json (why they were held) and are never queued.
The uploader takes the smallest folder name from ready/ and moves it to done/ after uploading.
Topics already made (published, history, queue) are passed to Muse as "do not use".
"""
import argparse
import glob
import json
import os
import shutil
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.dirname(HERE)


def known_titles(queue):
    titles = []
    for f in glob.glob(os.path.join(LAB, "episodes", "published", "*.json")) + glob.glob(os.path.join(LAB, "build", "history", "*.json")) \
            + glob.glob(os.path.join(queue, "*", "*", "spec.json")):
        try:
            t = json.load(open(f)).get("title")
            if t and t not in titles:
                titles.append(t)
        except Exception:  # noqa: BLE001
            pass
    return titles


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--count", type=int, default=2)
    ap.add_argument("--max-runs", type=int, default=6)
    ap.add_argument("--queue", default=os.path.expanduser("~/shorts-lab/upload/queue"))
    ap.add_argument("--approve", action="store_true", help="write approved.txt when every automatic check passed")
    a, rest = ap.parse_known_args()
    ready = os.path.join(a.queue, "ready")
    os.makedirs(ready, exist_ok=True)
    made, log = 0, []
    for run in range(1, a.max_runs + 1):
        if made >= a.count:
            break
        out = os.path.join(LAB, "build", f"batch-{time.strftime('%Y%m%d-%H%M%S')}")
        avoid = "; ".join(known_titles(a.queue)[-60:])
        t0 = time.time()
        rc = subprocess.run([sys.executable, os.path.join(HERE, "make_short.py"), out, "--avoid", avoid] + rest).returncode
        rep = json.load(open(os.path.join(out, "report.json"))) if os.path.exists(os.path.join(out, "report.json")) else {}
        entry = {"run": run, "out": out, "ok": rc == 0 and rep.get("ok"), "seconds": round(time.time() - t0),
                 "held_because": rep.get("held_because"), "problems": rep.get("problems", [])}
        if entry["ok"]:
            spec = json.load(open(os.path.join(out, "spec.json")))
            slug = os.path.splitext(os.path.basename(glob.glob(os.path.join(out, "package", "*.mp4"))[0]))[0]
            day = time.strftime("%Y%m%d")
            nn = 1 + len([d for d in glob.glob(os.path.join(a.queue, "*", day + "-*"))])
            dst = os.path.join(ready, f"{day}-{nn:02d}-{slug}")
            tmp = dst + ".part"   # the uploader never sees a half-copied folder
            shutil.copytree(os.path.join(out, "package"), tmp)
            for f in ("preview.jpg", "spec.json", "report.json"):
                shutil.copy(os.path.join(out, f), tmp)
            if a.approve and rep.get("needs_human_check"):
                print("  not auto-approved: the fact review could not run")
            elif a.approve and rep.get("unverified_sources"):
                print(f"  not auto-approved: sources a script could not open: {rep['unverified_sources']}")
            elif a.approve:
                open(os.path.join(tmp, "approved.txt"), "w").write(
                    f"auto-approved {time.strftime('%Y-%m-%d %H:%M')} by make_batch --approve\n"
                    "passed: script check, repetition check, source links exist, layout check, duration, loudness, motion\n"
                    f"stages (s): {json.dumps(rep.get('stages'))}\n")
            os.rename(tmp, dst)
            entry["queued"] = dst
            entry["title"] = spec.get("title")
            made += 1
        log.append(entry)
        print(json.dumps(entry, ensure_ascii=False), flush=True)
    json.dump(log, open(os.path.join(a.queue, f"batch-{time.strftime('%Y%m%d-%H%M%S')}.json"), "w"), indent=1)
    print(f"{made}/{a.count} videos queued in {ready}")
    return 0 if made >= a.count else 1


if __name__ == "__main__":
    sys.exit(main())
