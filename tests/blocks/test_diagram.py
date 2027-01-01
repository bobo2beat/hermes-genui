"""diagram: Mermaid source drawn as a diagram."""

import importlib

from conftest import load_plugin_package

load_plugin_package()
check_blocks = importlib.import_module("hermes_genui.core.check").check_blocks
diagram = importlib.import_module("hermes_genui.blocks.diagram")

BLOCK = {"type": "diagram", "title": "Leave-by", "code": "flowchart LR\n  A[Home] --> B[Go]"}


def test_a_good_diagram_passes():
    assert check_blocks([BLOCK]) == []
    assert check_blocks([{"type": "diagram", "code": "sequenceDiagram\n  A->>B: hi"}]) == []


def test_diagram_needs_mermaid_source_of_a_sane_length():
    message = "0: diagram needs code (Mermaid source, 1-4000 characters)"
    assert check_blocks([{"type": "diagram", "code": "  "}]) == [message]
    assert check_blocks([{"type": "diagram", "code": 5}]) == [message]
    assert check_blocks([{"type": "diagram", "code": "x" * 4001}]) == [message]
    assert check_blocks([{"type": "diagram"}]) == [message]


def test_diagram_as_text():
    assert diagram.text_diagram(BLOCK) == "**Leave-by**\n```mermaid\nflowchart LR\n  A[Home] --> B[Go]\n```"
    fenced = {"type": "diagram", "code": "A --> B\n```\nnested", "caption": "Fig 1"}
    out = diagram.text_diagram(fenced)
    assert out == "````mermaid\nA --> B\n```\nnested\n````\nFig 1"
    assert diagram.text_diagram({"type": "diagram"}) == ""
