import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { drawWithActions as draw } from "../../core/testing";

afterEach(cleanup);

describe("Media", () => {
  it("draws a titled audio player with its caption", () => {
    const { container } = draw([{ type: "media", kind: "audio", title: "Voice note", url: "https://x.example/a.mp3", caption: "0:12" }]);
    const audio = container.querySelector("audio");
    expect(audio?.getAttribute("src")).toBe("https://x.example/a.mp3");
    expect(audio?.hasAttribute("controls")).toBe(true);
    expect(container.textContent).toContain("Voice note");
    expect(container.textContent).toContain("0:12");
  });

  it("draws a video with its poster", () => {
    const { container } = draw([{ type: "media", kind: "video", url: "https://x.example/v.mp4", poster: "https://x.example/p.jpg" }]);
    const video = container.querySelector("video");
    expect(video?.getAttribute("poster")).toBe("https://x.example/p.jpg");
    expect(video?.hasAttribute("controls")).toBe(true);
  });
});
