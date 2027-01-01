"""map: pins on a map and an optional route through them, in order."""

from .common import first_list, has_text, is_number, safe_text, short_text

MAX_POINTS = 12
TITLE, LABEL, NOTE, CAPTION = 80, 40, 80, 120


def _point(item: object) -> dict | None:
    """One usable pin, or None: a short label, a lat in -90..90 and a lng in -180..180, optional short note.

    {"label": "Дом", "lat": 43.219, "lng": 27.9313} → the same pin;  {"label": "x", "lat": 120, "lng": 0} → None
    """
    if not isinstance(item, dict):
        return None
    label, lat, lng = item.get("label"), item.get("lat"), item.get("lng")
    if not (has_text(label) and short_text(label, LABEL)):
        return None
    if not (is_number(lat) and -90 <= lat <= 90 and is_number(lng) and -180 <= lng <= 180):
        return None
    point = {"label": label, "lat": lat, "lng": lng}
    note = item.get("note")
    if has_text(note) and short_text(note, NOTE):
        point["note"] = note
    return point


def _points(block: dict) -> list[dict]:
    """The usable pins in order, at most 12; bad pins are dropped quietly."""
    return [p for p in (_point(i) for i in first_list(block, "points")) if p][:MAX_POINTS]


def check_map(block: dict, path: str) -> list[tuple[str, str]]:
    """At least one usable pin (then at most 12 are drawn); bad pins are dropped, so only a map with none left fails.

    points = [{"label": "Дом", "lat": 43.219, "lng": 27.9313}] → []
    points = [{"label": "x", "lat": "north", "lng": 0}] →
        [("0", "map needs at least one point with label, lat and lng")]
    """
    if _points(block):
        return []
    return [(path, "map needs at least one point with label, lat and lng")]


def _coord(value: object) -> str:
    """A coordinate as written in text and the map link: 43.2190 → "43.219"; 27.9313 → "27.9313"."""
    return f"{float(value):g}" if is_number(value) else ""


def text_map(block: dict) -> str:
    """**Store visits**, a line per pin "- Дом · 09:00 (43.219, 27.9313)", "Route: Дом → A1" when routed, the caption
    and an OpenStreetMap link to the first pin.
    """
    points = _points(block)
    if not points:
        return ""
    lines = []
    for p in points:
        label = safe_text(p["label"], LABEL)
        if not label:
            continue
        note = safe_text(p.get("note"), NOTE)
        coords = f"({_coord(p['lat'])}, {_coord(p['lng'])})"
        lines.append(f"- {label}" + (f" · {note}" if note else "") + f" {coords}")
    if not lines:
        return ""
    title = safe_text(block.get("title"), TITLE)
    out = [f"**{title}**"] if title else []
    out += lines
    route = block.get("route")
    routed = route if isinstance(route, bool) else len(points) >= 2
    if routed and len(points) >= 2:
        out.append("Route: " + " → ".join(safe_text(p["label"], LABEL) for p in points))
    caption = safe_text(block.get("caption"), CAPTION)
    if caption:
        out.append(caption)
    lat, lng = _coord(points[0]["lat"]), _coord(points[0]["lng"])
    out.append(f"Open map: https://www.openstreetmap.org/?mlat={lat}&mlon={lng}#map=14/{lat}/{lng}")
    return "\n".join(out)
