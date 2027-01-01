"""media: one audio or video player with a title and a caption."""

import importlib

from conftest import load_plugin_package

load_plugin_package()
check_blocks = importlib.import_module("hermes_genui.core.check").check_blocks
media = importlib.import_module("hermes_genui.blocks.media")

AUDIO = {"type": "media", "kind": "audio", "title": "Voice note", "url": "https://example.com/a.mp3", "caption": "0:12"}
VIDEO = {"type": "media", "kind": "video", "title": "Demo", "url": "https://example.com/v.mp4",
         "poster": "https://example.com/p.jpg"}


def test_a_good_media_block_passes():
    assert check_blocks([AUDIO, VIDEO]) == []


def test_media_needs_a_kind_and_an_https_url():
    assert check_blocks([{**AUDIO, "kind": "clip"}]) == ['0: media needs kind "audio" or "video"']
    assert check_blocks([{**AUDIO, "url": "http://example.com/a.mp3"}]) == ["0: media needs an https url"]
    assert check_blocks([{**AUDIO, "url": "javascript:alert(1)"}]) == ["0: media needs an https url"]


def test_media_as_text():
    assert media.text_media(AUDIO) == "**Voice note** — [Play audio](https://example.com/a.mp3)\n0:12"
    assert media.text_media(VIDEO) == "**Demo** — [Play video](https://example.com/v.mp4)"
    assert media.text_media({"type": "media", "kind": "audio", "url": "https://example.com/a.mp3"}) == (
        "[Play audio](https://example.com/a.mp3)")
    assert media.text_media({"type": "media", "kind": "audio", "url": "not a url"}) == ""
