"""math: a LaTeX formula, set out and readable."""

import importlib

from conftest import load_plugin_package

load_plugin_package()
check_blocks = importlib.import_module("hermes_genui.core.check").check_blocks
math_block = importlib.import_module("hermes_genui.blocks.math")

BLOCK = {"type": "math", "latex": "E = mc^2", "display": True, "caption": "Mass-energy"}


def test_a_good_formula_passes():
    assert check_blocks([BLOCK]) == []
    assert check_blocks([{"type": "math", "latex": r"\mathrm{EMI} = \frac{P \cdot r (1+r)^n}{(1+r)^n - 1}"}]) == []


def test_math_needs_latex_of_a_sane_length():
    message = "0: math needs latex (1-600 characters)"
    assert check_blocks([{"type": "math", "latex": "  "}]) == [message]
    assert check_blocks([{"type": "math", "latex": 5}]) == [message]
    assert check_blocks([{"type": "math", "latex": "x" * 601}]) == [message]
    assert check_blocks([{"type": "math"}]) == [message]


def test_math_as_text():
    assert math_block.text_math(BLOCK) == "```\n$$ E = mc^2 $$\n```\nMass-energy"
    assert math_block.text_math({"type": "math", "latex": "a^2 + b^2 = c^2"}) == "```\n$$ a^2 + b^2 = c^2 $$\n```"
    fenced = {"type": "math", "latex": "a ``` b"}
    assert math_block.text_math(fenced) == "````\n$$ a ``` b $$\n````"
    assert math_block.text_math({"type": "math"}) == ""
