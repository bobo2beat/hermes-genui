"""carousel: up to 8 swipeable cards, each with a title or a photo."""

import importlib

from conftest import load_plugin_package

load_plugin_package()
check_blocks = importlib.import_module("hermes_genui.core.check").check_blocks
carousel = importlib.import_module("hermes_genui.blocks.carousel")

BLOCK = {"type": "carousel", "title": "Gift ideas", "items": [
    {"title": "Wooden toy set", "image": "https://example.com/1.jpg", "caption": "Classic"}]}


def test_a_good_carousel_passes():
    assert check_blocks([BLOCK]) == []
    photo_only = {"type": "carousel", "items": [{"image": "https://example.com/1.jpg"}]}
    assert check_blocks([photo_only]) == []


def test_cards_without_a_title_or_photo_are_dropped():
    mixed = {"type": "carousel", "title": "Picks", "items": [
        {"title": "Good"}, {"caption": "no title and no photo"}, {"image": "http://insecure/x.jpg"}, "card"]}
    assert check_blocks([mixed]) == []
    assert carousel.text_carousel(mixed) == "**Picks**\n- Good"
    bad = {"type": "carousel", "items": [{"caption": "nothing"}, {"image": "javascript:alert(1)"}]}
    assert check_blocks([bad]) == ["0: carousel needs 1-8 items, each with a title or an https image"]
    assert check_blocks([{"type": "carousel"}]) == [
        "0: carousel needs 1-8 items, each with a title or an https image"]


def test_at_most_eight_cards_are_kept():
    items = [{"title": f"Card {i}"} for i in range(10)]
    block = {"type": "carousel", "items": items}
    assert check_blocks([block]) == []
    assert "Card 7" in carousel.text_carousel(block) and "Card 8" not in carousel.text_carousel(block)


def test_carousel_as_text():
    assert carousel.text_carousel(BLOCK) == "**Gift ideas**\n- Wooden toy set: Classic"
    with_note = {"type": "carousel", "items": [
        {"title": "Wooden toy set", "caption": "Classic toddler gift", "note": "120 лв"}]}
    assert carousel.text_carousel(with_note) == "- Wooden toy set: Classic toddler gift (120 лв)"
    photo_only = {"type": "carousel", "items": [{"image": "https://example.com/1.jpg"}]}
    assert carousel.text_carousel(photo_only) == "- [image](https://example.com/1.jpg)"
    assert carousel.text_carousel({"type": "carousel"}) == ""
