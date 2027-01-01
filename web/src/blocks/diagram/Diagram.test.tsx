import { cleanup, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { drawWithActions as draw } from "../../core/testing";

const renderMock = vi.fn(async (_id: string, code: string) => {
  if (code.includes("broken")) throw new Error("parse error");
  return { svg: "<svg role=\"img\" data-mermaid=\"1\"><g /></svg>" };
});
const initializeMock = vi.fn();

vi.mock("mermaid", () => ({ default: { initialize: initializeMock, render: renderMock } }));

afterEach(() => {
  cleanup();
  renderMock.mockClear();
  initializeMock.mockClear();
});

describe("Diagram", () => {
  it("draws the SVG mermaid rendered, with the neutral theme in light mode", async () => {
    const { container } = draw([{ type: "diagram", title: "Leave-by", code: "flowchart LR\n  A[Home] --> B[Go]", caption: "logic" }]);
    await waitFor(() => expect(container.querySelector(".hb-diagram-svg svg")).toBeTruthy());
    expect(initializeMock).toHaveBeenCalledWith(expect.objectContaining({ theme: "neutral", securityLevel: "strict" }));
    expect(renderMock).toHaveBeenCalledWith(expect.stringContaining("hb-diagram-"), "flowchart LR\n  A[Home] --> B[Go]");
    expect(container.textContent).toContain("Leave-by");
    expect(container.textContent).toContain("logic");
  });

  it("falls back to the source in a pre when mermaid fails", async () => {
    const code = "flowchart LR\n  broken -->";
    const { container } = draw([{ type: "diagram", code }]);
    await waitFor(() => expect(renderMock).toHaveBeenCalled());
    await waitFor(() => {
      const pre = container.querySelector(".hb-diagram-fallback");
      expect(pre?.textContent).toBe(code);
    });
  });
});
