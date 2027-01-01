"""kanban: 2-5 columns of small cards."""

import importlib

from conftest import load_plugin_package

load_plugin_package()
check_blocks = importlib.import_module("hermes_genui.core.check").check_blocks
kanban = importlib.import_module("hermes_genui.blocks.kanban")

BLOCK = {"type": "kanban", "title": "A1 tasks", "columns": [
    {"title": "To do", "items": [
        {"title": "Call supplier", "note": "before 12:00", "badge": "today", "tone": "warn"}]},
    {"title": "Doing", "items": []}]}


def test_a_good_kanban_passes():
    assert check_blocks([BLOCK]) == []


def test_bad_columns_and_cards_are_dropped():
    # A column without a title is dropped; with only one column left the board is refused.
    one = {"type": "kanban", "title": "Tasks", "columns": [
        {"title": "To do", "items": [{"title": "Call"}]}, {"items": [{"title": "No heading"}]}]}
    assert check_blocks([one]) == ["0: kanban needs 2-5 columns with a title"]
    # Cards without a title are dropped, and the rest still draw.
    messy = {"type": "kanban", "columns": [
        {"title": "To do", "items": [{"title": "Call"}, {"note": "no title"}, "card"]},
        {"title": "Doing", "items": []}]}
    assert check_blocks([messy]) == []
    assert kanban.text_kanban(messy) == "**To do**\n- Call\n**Doing**"


def test_more_than_five_columns_is_trimmed():
    columns = [{"title": f"C{i}", "items": []} for i in range(7)]
    block = {"type": "kanban", "columns": columns}
    assert check_blocks([block]) == []
    assert "C4" in kanban.text_kanban(block) and "C5" not in kanban.text_kanban(block)


def test_kanban_as_text():
    assert kanban.text_kanban(BLOCK) == (
        "**A1 tasks**\n**To do**\n- Call supplier — before 12:00 (today)\n**Doing**")
    assert kanban.text_kanban({"type": "kanban", "columns": [
        {"title": "A", "items": [{"title": "One", "badge": "new"}]}, {"title": "B", "items": []}]}) == (
        "**A**\n- One (new)\n**B**")
    assert kanban.text_kanban({"type": "kanban"}) == ""
