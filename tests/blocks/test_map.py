"""map: pins on a map and an optional route through them, in order."""

import importlib

from conftest import load_plugin_package

load_plugin_package()
check_blocks = importlib.import_module("hermes_genui.core.check").check_blocks
map_block = importlib.import_module("hermes_genui.blocks.map")

BLOCK = {"type": "map", "title": "Store visits", "points": [
    {"label": "Дом", "lat": 43.219, "lng": 27.9313},
    {"label": "A1", "lat": 43.2095, "lng": 27.913, "note": "09:12"}], "route": True, "caption": "2 stops"}


def test_a_good_map_passes():
    assert check_blocks([BLOCK]) == []
    assert check_blocks([{"type": "map", "points": [{"label": "Home", "lat": 0, "lng": 0}]}]) == []


def test_bad_pins_are_dropped_and_a_map_with_none_left_is_refused():
    points = [{"label": "Ok", "lat": 43.2, "lng": 27.9}, {"label": "Out", "lat": 120, "lng": 0},
              {"label": "No coords"}, {"label": "x" * 41, "lat": 1, "lng": 1}, "pin"]
    assert check_blocks([{"type": "map", "points": points}]) == []
    assert check_blocks([{"type": "map", "points": points[1:]}]) == [
        "0: map needs at least one point with label, lat and lng"]


def test_at_most_twelve_pins_are_kept():
    points = [{"label": f"P{i}", "lat": 43, "lng": 27} for i in range(15)]
    block = {"type": "map", "points": points}
    assert check_blocks([block]) == []
    assert map_block.text_map(block).count("\n- ") == 11  # 12 pins, the first has no leading newline


def test_map_as_text():
    assert map_block.text_map(BLOCK) == (
        "**Store visits**\n"
        "- Дом (43.219, 27.9313)\n"
        "- A1 · 09:12 (43.2095, 27.913)\n"
        "Route: Дом → A1\n"
        "2 stops\n"
        "Open map: https://www.openstreetmap.org/?mlat=43.219&mlon=27.9313#map=14/43.219/27.9313")
    # A single pin is not a route.
    one = {"type": "map", "points": [{"label": "Home", "lat": 43, "lng": 27}]}
    assert map_block.text_map(one) == (
        "- Home (43, 27)\nOpen map: https://www.openstreetmap.org/?mlat=43&mlon=27#map=14/43/27")
