"""form: date and time fields carry a raw YYYY-MM-DD / HH:MM value and need no options."""

import importlib

from conftest import load_plugin_package

load_plugin_package()
check_blocks = importlib.import_module("hermes_genui.core.check").check_blocks
form = importlib.import_module("hermes_genui.blocks.form")

WHEN = {"type": "form", "id": "f1", "title": "Book", "fields": [
    {"id": "when", "kind": "date", "label": "When", "value": "2027-01-05"},
    {"id": "at", "kind": "time", "label": "At", "value": "09:30"}]}


def test_a_form_with_date_and_time_passes():
    assert check_blocks([WHEN]) == []
    optional = {"type": "form", "fields": [
        {"id": "when", "kind": "date", "label": "When"},
        {"id": "at", "kind": "time", "label": "At", "required": True}]}
    assert check_blocks([optional]) == []
    # Options are not required, and empty values read as absent.
    empty = {"type": "form", "fields": [
        {"id": "when", "kind": "date", "value": ""}, {"id": "at", "kind": "time", "value": ""}]}
    assert check_blocks([empty]) == []


def test_bad_date_and_time_values_are_refused():
    bad = {"type": "form", "fields": [
        {"id": "a", "kind": "date", "value": "5 Jan 2027"},
        {"id": "b", "kind": "date", "value": "2027-02-30"},
        {"id": "c", "kind": "time", "value": "25:00"},
        {"id": "d", "kind": "time", "value": "9am"}]}
    assert check_blocks([bad]) == [
        "0.fields.0: date value is YYYY-MM-DD",
        "0.fields.1: date value is YYYY-MM-DD",
        "0.fields.2: time value is HH:MM (24h)",
        "0.fields.3: time value is HH:MM (24h)",
    ]


def test_date_and_time_fields_as_text():
    assert form.text_form(WHEN) == "**Book**\n- When: 2027-01-05\n- At: 09:30\n(answer in a message)"
    absent = {"type": "form", "fields": [{"id": "when", "kind": "date", "label": "When"}]}
    assert form.text_form(absent) == "- When\n(answer in a message)"
