"""diagram: Mermaid source, drawn as a diagram."""

from .common import CONTROL, safe_text

MAX_CODE = 4000
TITLE, CAPTION = 80, 120


def _code(block: dict) -> str:
    """The Mermaid source without control characters, trimmed; "" when it isn't 1-4000 characters of text."""
    raw = block.get("code")
    if not isinstance(raw, str):
        return ""
    code = CONTROL.sub("", raw).strip()
    return code if 0 < len(code) <= MAX_CODE else ""


def _fence(text: str) -> str:
    """A fence longer than any backtick run in the code, so the code can't close it early."""
    longest = run = 0
    for ch in text:
        run = run + 1 if ch == "`" else 0
        longest = max(longest, run)
    return "`" * max(3, longest + 1)


def check_diagram(block: dict, path: str) -> list[tuple[str, str]]:
    """Mermaid source as code (1-4000 characters); title and caption are optional.

    {"code": "flowchart LR\\n  A --> B"} → []
    {"code": "  "} → [("0", "diagram needs code (Mermaid source, 1-4000 characters)")]
    """
    if not _code(block):
        return [(path, "diagram needs code (Mermaid source, 1-4000 characters)")]
    return []


def text_diagram(block: dict) -> str:
    """The title, then the source in a ```mermaid fence, then the caption."""
    code = _code(block)
    if not code:
        return ""
    fence = _fence(code)
    lines = []
    title = safe_text(block.get("title"), TITLE)
    if title:
        lines.append(f"**{title}**")
    lines += [f"{fence}mermaid", code, fence]
    caption = safe_text(block.get("caption"), CAPTION)
    if caption:
        lines.append(caption)
    return "\n".join(lines)
