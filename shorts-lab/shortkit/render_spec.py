"""Render a Short from a JSON spec.

usage: python -m shortkit.render_spec SPEC.json OUT.mp4 [TIMINGS.json] [--clips DIR]
"""
import json
import sys

from .core import render
from .templates import scenes_from_spec


def main():
    args = sys.argv[1:]
    clips = None
    if "--clips" in args:
        i = args.index("--clips")
        clips = args[i + 1]
        args = args[:i] + args[i + 2:]
    spec = json.load(open(args[0]))
    out = args[1]
    timings = args[2] if len(args) > 2 else None
    total = render(scenes_from_spec(spec, clips), out, timings)
    print(f"rendered {out}: {total:.1f}s")
    from . import actors
    if actors.MISSING:
        miss = sorted(set(actors.MISSING))
        json.dump(miss, open(out + ".missing_actors.json", "w"))
        print("objects not in the library (drawn as placeholders):", miss)


if __name__ == "__main__":
    main()
