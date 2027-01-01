"""media: one audio or video player with a title and a caption."""

from .common import is_https, safe_text, safe_url

KINDS = ("audio", "video")
TITLE, CAPTION = 80, 120


def check_media(block: dict, path: str) -> list[tuple[str, str]]:
    """kind audio or video and an https url; title, caption and a video's poster are optional.

    {"kind": "audio", "url": "https://example.com/a.mp3"} → []
    {"kind": "clip", "url": "https://example.com/a.mp3"} → [("0", 'media needs kind "audio" or "video"')]
    {"kind": "audio", "url": "http://example.com/a.mp3"} → [("0", "media needs an https url")]
    """
    if block.get("kind") not in KINDS:
        return [(path, 'media needs kind "audio" or "video"')]
    if not is_https(block.get("url")):
        return [(path, "media needs an https url")]
    return []


def text_media(block: dict) -> str:
    """**Voice note** — [Play audio](https://example.com/a.mp3), then the caption on its own line."""
    url = safe_url(block.get("url"), https_only=True)
    if not url:
        return ""
    word = "video" if block.get("kind") == "video" else "audio"
    title = safe_text(block.get("title"), TITLE)
    play = f"[Play {word}]({url})"
    head = f"**{title}** — {play}" if title else play
    caption = safe_text(block.get("caption"), CAPTION)
    return f"{head}\n{caption}" if caption else head
