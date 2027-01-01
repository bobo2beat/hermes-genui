"""kanban: 2-5 columns of small cards."""

from .common import first_list, has_text, safe_text

MIN_COLUMNS, MAX_COLUMNS, MAX_ITEMS = 2, 5, 12
COLUMN_TITLE, ITEM_TITLE, NOTE, BADGE = 40, 80, 120, 20


def _item(item: object) -> dict | None:
    """One usable card: a title, optional short note and badge; anything else is dropped quietly."""
    if not isinstance(item, dict) or not has_text(item.get("title")):
        return None
    kept = {"title": item["title"]}
    for key, limit in (("note", NOTE), ("badge", BADGE)):
        value = item.get(key)
        if has_text(value) and len(value) <= limit:
            kept[key] = value
    return kept


def _columns(block: dict) -> list[dict]:
    """The usable columns (each a short titled dict with at most 12 cards), at most 5, in order."""
    columns = []
    for column in first_list(block, "columns"):
        if not (isinstance(column, dict) and has_text(column.get("title")) and len(column["title"]) <= COLUMN_TITLE):
            continue
        raw = column.get("items") if isinstance(column.get("items"), list) else []
        items = [i for i in (_item(it) for it in raw) if i][:MAX_ITEMS]
        columns.append({"title": column["title"], "items": items})
    return columns[:MAX_COLUMNS]


def check_kanban(block: dict, path: str) -> list[tuple[str, str]]:
    """At least 2 usable columns (up to 5 are drawn); bad columns and cards are dropped, and only too few columns left
    is refused.

    columns = [{"title": "To do", "items": [{"title": "Call"}]}, {"title": "Doing"}] → []
    columns = [{"items": [{"title": "No title on the column"}]}] → [("0", "kanban needs 2-5 columns with a title")]
    """
    if len(_columns(block)) >= MIN_COLUMNS:
        return []
    return [(path, "kanban needs 2-5 columns with a title")]


def text_kanban(block: dict) -> str:
    """**A1 tasks**, then "**To do**" per column and "- Call supplier — before 12:00 (today)" per card."""
    columns = _columns(block)
    lines = []
    for column in columns:
        title = safe_text(column["title"], COLUMN_TITLE)
        if not title:
            continue
        rows = []
        for item in column["items"]:
            name = safe_text(item["title"], ITEM_TITLE)
            if not name:
                continue
            note = safe_text(item.get("note"), NOTE)
            badge = safe_text(item.get("badge"), BADGE)
            line = f"- {name}" + (f" — {note}" if note else "") + (f" ({badge})" if badge else "")
            rows.append(line)
        lines.append(f"**{title}**")
        lines += rows
    if not lines:
        return ""
    head = safe_text(block.get("title"))
    return "\n".join(([f"**{head}**"] if head else []) + lines)
