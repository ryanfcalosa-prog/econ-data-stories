import json
from pathlib import Path

from econpipe import motion

STORY = json.loads((Path(__file__).parent.parent / "tools/style_sample/ireland_full.json").read_text())


def test_sample_story_validates():
    assert motion.validate(STORY) == []


def test_bad_cue_is_reported():
    bad = json.loads(json.dumps(STORY))
    bad["scenes"][0]["pill_cue"] = "words that are not there"
    assert any("cue" in p for p in motion.validate(bad))


def test_frames_and_chapters_without_audio():
    scenes = motion.build(STORY, [len(s["narration"].split()) / 2.5 for s in STORY["scenes"]])
    total = scenes[-1].start + scenes[-1].dur
    for c in scenes:  # every template draws at the start, middle and end of its scene
        for f in (0.05, 0.5, 0.99):
            img = motion.render_at(scenes, c.start + c.dur * f, total)
            assert img.size == (motion.W, motion.H)
    ch = motion.chapter_lines(scenes).splitlines()
    assert ch[0].startswith("0:00 ") and len(ch) >= 3
