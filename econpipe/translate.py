"""Translated subtitles, titles and descriptions for viewers outside English."""
from __future__ import annotations

import json
import re
from pathlib import Path

def log(msg: str) -> None:
    print(msg, flush=True)

LANG_NAMES = {"es": "Spanish", "pt": "Portuguese (Brazil)", "hi": "Hindi", "de": "German", "id": "Indonesian",
              "fr": "French", "ja": "Japanese", "ar": "Arabic"}

_CUE = re.compile(r"(\d+)\s*\n(\d\d:\d\d:\d\d,\d\d\d --> \d\d:\d\d:\d\d,\d\d\d)\s*\n(.*?)(?:\n\s*\n|\Z)", re.S)


def parse_srt(text: str) -> list[tuple[str, str]]:
    return [(m.group(2), m.group(3).strip()) for m in _CUE.finditer(text.replace("\r\n", "\n").strip() + "\n\n")]


def write_srt(cues: list[tuple[str, str]], lines: list[str], path: Path) -> None:
    path.write_text("".join(f"{i}\n{t}\n{l.strip()}\n\n" for i, ((t, _), l) in enumerate(zip(cues, lines), 1)),
                    encoding="utf-8")


def _prompt(lang: str, title: str, description: str, lines: list[str]) -> str:
    payload = {"title": title, "description": description, "lines": lines}
    return ("TASK: translate\n"
            f"Translate this YouTube video's title, description and subtitle lines from English into {LANG_NAMES[lang]}. "
            "Translate faithfully: do not add, drop or change any fact, number or year (use the target language's "
            "normal number formatting). Keep country names in their usual form in that language. In the description "
            "keep timestamps (like 0:34), URLs, dataset codes and hashtags exactly as they are. Return exactly one "
            "translated line for each input line, in the same order, so the count matches "
            f"({len(lines)} lines). Title max 100 characters. Reply as "
            "{\"title\":str,\"description\":str,\"lines\":[str]}.\n"
            f"INPUT_JSON:{json.dumps(payload, ensure_ascii=False)}")


def translate_all(llm, langs: list[str], title: str, description: str, srt_path: Path, out_dir: Path) -> dict:
    """Returns {lang: {"title", "description", "srt": Path}} for every language that translated cleanly."""
    cues = parse_srt(srt_path.read_text(encoding="utf-8"))
    lines = [c[1] for c in cues]
    done = {}
    for lang in langs:
        if lang not in LANG_NAMES:
            continue
        try:
            res = llm.json(_prompt(lang, title, description, lines),
                           "You are a careful professional subtitle translator. Return valid JSON only.",
                           temperature=0.2)
            got = [str(x) for x in res.get("lines", [])]
            if len(got) != len(lines) or not res.get("title") or not res.get("description"):
                log(f"[translate] {lang} skipped: {len(got)} lines for {len(lines)} cues")
                continue
            p = out_dir / f"long.{lang}.srt"
            write_srt(cues, got, p)
            done[lang] = {"title": res["title"][:100], "description": res["description"][:4900], "srt": p}
            log(f"[translate] {lang} ok")
        except Exception as exc:  # a missing language never blocks the upload
            log(f"[translate] {lang} failed: {exc}")
    return done
