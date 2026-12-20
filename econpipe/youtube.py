"""YouTube Data API v3: scheduled upload (private + publishAt), captions, thumbnail, cancel."""
from __future__ import annotations

from pathlib import Path

from .config import secret

SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.force-ssl"]


def client():
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    creds = Credentials(
        None,
        refresh_token=secret("YT_REFRESH_TOKEN", required=True),
        token_uri="https://oauth2.googleapis.com/token",
        client_id=secret("YT_CLIENT_ID", required=True),
        client_secret=secret("YT_CLIENT_SECRET", required=True),
        scopes=SCOPES,
    )
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    _guard_channel(yt)
    return yt


def _guard_channel(yt) -> None:
    """Refuse to work if the token belongs to a different channel than the configured one."""
    from .config import settings
    want = settings()["channel"].get("youtube_channel_id")
    if not want:
        return
    items = yt.channels().list(part="id", mine=True).execute().get("items", [])
    got = [it["id"] for it in items]
    if want not in got:
        raise RuntimeError(f"YouTube token is for channel {got or 'none'}, expected {want}. "
                           "Redo the OAuth step and pick the right channel.")


def upload(yt, path: Path, title: str, description: str, tags: list[str], publish_at_iso: str, cfg: dict,
           category: str = "27", privacy: str = "private") -> str:
    from googleapiclient.http import MediaFileUpload
    body = {
        "snippet": {"title": title[:100], "description": description[:4900], "tags": tags[:15],
                    "categoryId": category, "defaultLanguage": "en", "defaultAudioLanguage": "en"},
        "status": {"privacyStatus": privacy, **({"publishAt": publish_at_iso} if publish_at_iso else {}),
                   "selfDeclaredMadeForKids": cfg["made_for_kids"],
                   "containsSyntheticMedia": cfg["contains_synthetic_media"]},
    }
    req = yt.videos().insert(part="snippet,status", body=body,
                             media_body=MediaFileUpload(str(path), chunksize=8 * 1024 * 1024, resumable=True))
    resp = None
    while resp is None:
        _, resp = req.next_chunk()
    return resp["id"]


def add_captions(yt, video_id: str, srt: Path, language: str = "en", name: str = "English") -> None:
    from googleapiclient.http import MediaFileUpload
    yt.captions().insert(part="snippet", body={"snippet": {"videoId": video_id, "language": language, "name": name,
                                                           "isDraft": False}},
                         media_body=MediaFileUpload(str(srt), mimetype="application/octet-stream")).execute()


def set_thumbnail(yt, video_id: str, png: Path) -> None:
    from googleapiclient.http import MediaFileUpload
    yt.thumbnails().set(videoId=video_id, media_body=MediaFileUpload(str(png), mimetype="image/png")).execute()


def cancel_schedule(yt, video_id: str, made_for_kids: bool = False) -> None:
    """Veto: keep the video private and drop publishAt, so it never goes live."""
    yt.videos().update(part="status", body={"id": video_id, "status": {"privacyStatus": "private",
                                                                       "selfDeclaredMadeForKids": made_for_kids}}).execute()


def set_localizations(yt, video_id: str, title: str, description: str, tags: list[str], category: str,
                      loc: dict[str, dict]) -> None:
    """Translated title + description per language (shown to viewers whose YouTube language matches)."""
    yt.videos().update(part="snippet,localizations", body={
        "id": video_id,
        "snippet": {"title": title[:100], "description": description[:4900], "tags": tags[:15], "categoryId": category,
                    "defaultLanguage": "en", "defaultAudioLanguage": "en"},
        "localizations": {k: {"title": v["title"][:100], "description": v["description"][:4900]} for k, v in loc.items()},
    }).execute()


def add_comment(yt, video_id: str, text: str) -> None:
    yt.commentThreads().insert(part="snippet", body={"snippet": {
        "videoId": video_id, "topLevelComment": {"snippet": {"textOriginal": text[:500]}}}}).execute()


def replace_captions(yt, video_id: str, srt: Path, language: str, name: str) -> None:
    """Replace the content of an existing track in this language, or upload a new one."""
    from googleapiclient.http import MediaFileUpload
    items = yt.captions().list(part="snippet", videoId=video_id).execute().get("items", [])
    for it in items:
        sn = it["snippet"]
        if sn["language"] == language and sn.get("trackKind") != "asr":
            yt.captions().update(part="snippet", body={"id": it["id"], "snippet": {"isDraft": False}},
                                 media_body=MediaFileUpload(str(srt), mimetype="application/octet-stream")).execute()
            return
    add_captions(yt, video_id, srt, language, name)


def get_snippet(yt, video_id: str) -> dict:
    items = yt.videos().list(part="snippet,localizations", id=video_id).execute().get("items", [])
    return items[0] if items else {}
