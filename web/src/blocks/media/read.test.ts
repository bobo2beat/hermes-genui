// For each, a good input, a sloppy one written the way models write, and a broken one that is dropped with a
// note saying why.
import { describe, expect, it } from "vitest";
import { readBlocksNoted } from "../../core/readBlocks";

const one = (block: unknown) => readBlocksNoted([block]);

describe("media", () => {
  it("reads an audio player with its title and caption", () => {
    const r = one({ type: "media", kind: "audio", title: "Voice note", url: "https://x.example/a.mp3", caption: "0:12" });
    expect(r.dropped).toEqual([]);
    expect(r.blocks).toEqual([{ type: "media", kind: "audio", url: "https://x.example/a.mp3", title: "Voice note", caption: "0:12" }]);
  });
  it("reads a video with a poster, and guesses the kind from the url when it's missing", () => {
    const video = one({ type: "media", kind: "video", url: "https://x.example/clip.mp4", poster: "https://x.example/p.jpg" });
    expect(video.blocks[0]).toMatchObject({ kind: "video", poster: "https://x.example/p.jpg" });
    const guessed = one({ type: "media", src: "https://x.example/clip.webm" });
    expect(guessed.blocks[0]).toMatchObject({ kind: "video", url: "https://x.example/clip.webm" });
    const audio = one({ type: "media", kind: "Audio", file: "https://x.example/song.ogg" });
    expect(audio.blocks[0]).toMatchObject({ kind: "audio" });
  });
  it("leaves off a non-https poster, and drops a block without an https url", () => {
    const r = one({ type: "media", kind: "video", url: "https://x.example/v.mp4", poster: "http://x.example/p.jpg" });
    expect((r.blocks[0] as any).poster).toBeUndefined();
    expect(one({ type: "media", kind: "audio", url: "http://x.example/a.mp3" }).blocks).toEqual([]);
    const none = one({ type: "media", kind: "audio", url: "javascript:alert(1)" });
    expect(none.blocks).toEqual([]);
    expect(none.dropped).toEqual([{ path: "0", why: "media needs an https url" }]);
  });
});
