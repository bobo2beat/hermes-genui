"""carousel: up to 8 swipeable cards, each with a title or a photo."""

from .common import first_list, has_text, is_https, md_link, safe_text, safe_url

MAX_ITEMS = 8
TITLE, ITEM_TITLE, CAPTION, NOTE = 80, 80, 160, 60


def _item(item: object) -> dict | None:
    """One usable card: a short title or an https image (at least one), optional caption and note."""
    if not isinstance(item, dict):
        return None
    title = item.get("title")
    keep_title = has_text(title) and len(title) <= ITEM_TITLE
    image = item.get("image") if is_https(item.get("image")) else ""
    if not (keep_title or image):
        return None
    kept = {}
    if keep_title:
        kept["title"] = title
    if image:
        kept["image"] = image
    for key, limit in (("caption", CAPTION), ("note", NOTE)):
        value = item.get(key)
        if has_text(value) and len(value) <= limit:
            kept[key] = value
    return kept


def _items(block: dict) -> list[dict]:
    """The usable cards in order, at most 8; bad cards are dropped quietly."""
    return [i for i in (_item(it) for it in first_list(block, "items")) if i][:MAX_ITEMS]


def check_carousel(block: dict, path: str) -> list[tuple[str, str]]:
    """At least one usable card (up to 8 are drawn): a title or an https image on each; bad cards are dropped.

    items = [{"title": "Wooden toy set"}] → []
    items = [{"caption": "no title and no photo"}] →
        [("0", "carousel needs 1-8 items, each with a title or an https image")]
    """
    if _items(block):
        return []
    return [(path, "carousel needs 1-8 items, each with a title or an https image")]


def text_carousel(block: dict) -> str:
    """**Gift ideas**, then "- Wooden toy set: Classic toddler gift (120 лв)" per card; a photo-only card links
    its image.
    """
    items = _items(block)
    lines = []
    for item in items:
        name = safe_text(item.get("title"), ITEM_TITLE)
        if not name:
            name = md_link("image", safe_url(item.get("image"), https_only=True))
        if not name:
            continue
        caption = safe_text(item.get("caption"), CAPTION)
        note = safe_text(item.get("note"), NOTE)
        lines.append(f"- {name}" + (f": {caption}" if caption else "") + (f" ({note})" if note else ""))
    if not lines:
        return ""
    title = safe_text(block.get("title"), TITLE)
    return "\n".join(([f"**{title}**"] if title else []) + lines)
