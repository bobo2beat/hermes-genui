"""A null in a chart is a value nobody measured: it is never read as a 0. The checker lets it through and the text the
model gets back names the gap, while a written zero stays a zero.
"""

import importlib

from conftest import load_plugin_package

load_plugin_package()
blocks = importlib.import_module("hermes_genui.blocks")
check = importlib.import_module("hermes_genui.core.check")


def text_of(kind: str, block: dict) -> str:
    return blocks.TYPES[kind][1](block)


def test_chart_names_the_labels_it_has_no_value_for():
    block = {"type": "chart", "kind": "line", "title": "Orders", "x": ["Mon", "Tue", "Wed"],
             "series": [{"name": "Orders", "data": [3, None, 5]}]}
    assert check.check_blocks([block]) == []
    assert text_of("chart", block) == "**Orders**: Orders 3 → 5 (▲ 66.7%), 1 gap (Tue)"


def test_chart_keeps_a_written_zero_a_number_and_a_gap_a_gap():
    zero = {"type": "chart", "kind": "bar", "title": "Returns", "x": ["Mon", "Tue"], "series": [{"data": [0, None]}]}
    assert check.check_blocks([zero]) == []
    assert text_of("chart", zero) == "**Returns**: 0 → 0, 1 gap (Tue)"
    # A chart of nothing but gaps is still refused: there is nothing to draw.
    gaps = {"type": "chart", "kind": "line", "x": ["Mon"], "series": [{"data": [None]}]}
    assert check.check_blocks([gaps]) == ["0: chart needs at least one number"]


def test_chart_counts_the_gaps_and_names_three_labels_at_most():
    block = {"type": "chart", "kind": "line", "title": "Orders", "x": ["Mon", "Tue", "Wed", "Thu", "Fri"],
             "series": [{"name": "Shop A", "data": [12, None, None, None, 14]}]}
    assert text_of("chart", block) == "**Orders**: Shop A 12 → 14 (▲ 16.7%), 3 gaps (Tue, Wed, Thu)"
    block["series"][0]["data"] = [12, None, None, None, None]
    assert text_of("chart", block) == "**Orders**: Shop A 12 → 12 (▲ 0%), 4 gaps (Tue, Wed, Thu and 1 more)"


CANDLES = {"type": "chart", "kind": "candlestick", "title": "NVDA", "unit": "$",
           "series": [{"name": "NVDA", "candles": [
               {"x": "27 Dec", "o": 120, "h": 124, "l": 119, "c": 123},
               {"x": "30 Dec", "o": 123, "h": 125, "l": 121, "c": 122}]}]}


def test_candlestick_passes_and_reads_as_a_table():
    assert check.check_blocks([CANDLES]) == []
    assert text_of("chart", CANDLES) == (
        "**NVDA** ($)\n"
        "| x | open | high | low | close |\n"
        "| --- | --- | --- | --- | --- |\n"
        "| 27 Dec | 120 | 124 | 119 | 123 |\n"
        "| 30 Dec | 123 | 125 | 121 | 122 |")


def test_candlestick_needs_one_series_of_two_to_120_candles():
    assert check.check_blocks([{**CANDLES, "series": []}]) == ["0: candlestick needs 1 series with candles"]
    two = [CANDLES["series"][0], CANDLES["series"][0]]
    assert check.check_blocks([{**CANDLES, "series": two}]) == ["0: a candlestick chart takes 1 series"]
    one = {"x": "27 Dec", "o": 120, "h": 124, "l": 119, "c": 123}
    assert check.check_blocks([{**CANDLES, "series": [{"candles": [one]}]}]) == [
        "0.series.0: candles needs 2-120 candles, each {x, o, h, l, c}"]
    many = {"type": "chart", "kind": "candlestick", "series": [{"candles": [{**one, "x": "d"} for _ in range(121)]}]}
    assert check.check_blocks([many]) == ["0.series.0: candles needs 2-120 candles, each {x, o, h, l, c}"]
    assert check.check_blocks([{"type": "chart", "kind": "candlestick"}]) == [
        "0: candlestick needs 1 series with candles"]


def test_candlestick_candles_need_numbers_and_a_sane_range():
    good = {"x": "27 Dec", "o": 120, "h": 124, "l": 119, "c": 123}
    bad = [
        "nope",
        {**good, "x": ""},
        {**good, "o": "120"},
        {**good, "h": 119},
        {**good, "l": 124},
    ]
    assert check.check_blocks([{"type": "chart", "kind": "candlestick", "series": [{"candles": [good, *bad]}]}]) == [
        "0.series.0.candles.1: candle is not an object",
        "0.series.0.candles.2: candle x is a label of at most 40 characters",
        "0.series.0.candles.3: candle needs numeric o, h, l and c",
        "0.series.0.candles.4: candle high must be at or above open and close",
        "0.series.0.candles.5: candle low must be at or below open and close",
    ]
    # A candlestick kind written as the block type gets pointed at the chart.
    assert check.check_blocks([{"type": "candlestick"}]) == [
        '0: "candlestick" is a chart kind: write {"type": "chart", "kind": "candlestick", ...}']
