"""Optional Telegram control: notifications plus /veto, /pause, /resume, /status.
Without TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID every call is a no-op."""
from __future__ import annotations

from pathlib import Path

import requests

from .config import secret


def enabled() -> bool:
    return bool(secret("TELEGRAM_BOT_TOKEN") and secret("TELEGRAM_CHAT_ID"))


def _api(method: str, **kw):
    token = secret("TELEGRAM_BOT_TOKEN")
    r = requests.post(f"https://api.telegram.org/bot{token}/{method}", timeout=60, **kw)
    r.raise_for_status()
    return r.json()


def send(text: str) -> None:
    if not enabled():
        print(f"[telegram disabled] {text}")
        return
    try:
        _api("sendMessage", data={"chat_id": secret("TELEGRAM_CHAT_ID"), "text": text[:4000],
                                  "disable_web_page_preview": "true"})
    except Exception as exc:  # notifications must never break a run
        print(f"[telegram] send failed: {exc}")


def send_photo(path: Path, caption: str) -> None:
    if not enabled():
        print(f"[telegram disabled] photo {path.name}: {caption}")
        return
    try:
        with open(path, "rb") as fh:
            _api("sendPhoto", data={"chat_id": secret("TELEGRAM_CHAT_ID"), "caption": caption[:1000]},
                 files={"photo": fh})
    except Exception as exc:
        print(f"[telegram] photo failed: {exc}")


def poll(offset: int) -> tuple[list[str], int]:
    """Returns commands from the owner's chat only, and the next offset."""
    if not enabled():
        return [], offset
    data = _api("getUpdates", data={"offset": offset, "timeout": 0})
    owner = str(secret("TELEGRAM_CHAT_ID"))
    cmds = []
    for upd in data.get("result", []):
        offset = max(offset, upd["update_id"] + 1)
        msg = upd.get("message") or {}
        if str(msg.get("chat", {}).get("id")) == owner and msg.get("text", "").startswith("/"):
            cmds.append(msg["text"].strip())
    return cmds, offset
