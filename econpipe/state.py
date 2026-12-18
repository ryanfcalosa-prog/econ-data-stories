"""Small JSON state committed back to the repo by the workflow."""
from __future__ import annotations

import json

from .config import STATE_DIR

PATH = STATE_DIR / "state.json"
DEFAULT = {"history": [], "pending": [], "paused": False, "tg_offset": 0, "runs": 0}


def load() -> dict:
    if PATH.exists():
        data = json.loads(PATH.read_text(encoding="utf-8"))
        return {**DEFAULT, **data}
    return json.loads(json.dumps(DEFAULT))


def save(state: dict) -> None:
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    state["history"] = state["history"][-200:]
    PATH.write_text(json.dumps(state, indent=1, ensure_ascii=False), encoding="utf-8")
