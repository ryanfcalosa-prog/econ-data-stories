from __future__ import annotations

import os
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
CONFIG_DIR = ROOT / "config"
STATE_DIR = ROOT / "state"
CACHE_DIR = ROOT / ".cache"
OUT_DIR = ROOT / "out"


def load_yaml(name: str) -> dict:
    with open(CONFIG_DIR / name, encoding="utf-8") as fh:
        return yaml.safe_load(fh)


def settings() -> dict:
    return load_yaml("channel.yaml")


def catalog() -> dict:
    return load_yaml("indicators.yaml")


def secret(name: str, required: bool = False) -> str | None:
    value = os.environ.get(name, "").strip() or None
    if required and not value:
        raise SystemExit(f"Missing secret/env var {name}. Add it under GitHub > Settings > Secrets.")
    return value
