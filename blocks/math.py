"""math: a LaTeX formula, set out and readable."""

from .common import CONTROL, safe_text

MAX_LATEX = 600
CAPTION = 120


def _latex(block: dict) -> str:
    """The LaTeX source without control characters, trimmed; "" when it isn't 1-600 characters of text."""
    raw = block.get("latex")
    if not isinstance(raw, str):
        return ""
    latex = CONTROL.sub("", raw).strip()
    return latex if 0 < len(latex) <= MAX_LATEX else ""


def _fence(text: str) -> str:
    """A fence longer than any backtick run in the formula, so it can't close the block early."""
    longest = run = 0
    for ch in text:
        run = run + 1 if ch == "`" else 0
        longest = max(longest, run)
    return "`" * max(3, longest + 1)


def check_math(block: dict, path: str) -> list[tuple[str, str]]:
    """LaTeX source 1-600 characters; display and caption are optional.

    {"latex": "E = mc^2"} → []
    {"latex": " "} → [("0", "math needs latex (1-600 characters)")]
    """
    if not _latex(block):
        return [(path, "math needs latex (1-600 characters)")]
    return []


def text_math(block: dict) -> str:
    """The formula as $$ … $$ in a fenced code block, then the caption."""
    latex = _latex(block)
    if not latex:
        return ""
    fence = _fence(latex)
    lines = [fence, f"$$ {latex} $$", fence]
    caption = safe_text(block.get("caption"), CAPTION)
    if caption:
        lines.append(caption)
    return "\n".join(lines)
