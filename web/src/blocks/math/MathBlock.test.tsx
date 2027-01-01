import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { drawWithActions as draw } from "../../core/testing";

afterEach(cleanup);

describe("Math", () => {
  it("renders a formula with KaTeX", () => {
    const { container } = draw([{ type: "math", latex: "E = mc^2", display: true, caption: "Mass-energy" }]);
    expect(container.querySelector(".katex")).toBeTruthy();
    expect(container.textContent).toContain("Mass-energy");
  });

  it("shows the source when KaTeX can't parse the formula", () => {
    const { container } = draw([{ type: "math", latex: "\\frac{1}{", display: false }]);
    expect(container.querySelector(".katex")).toBeNull();
    expect(container.querySelector(".hb-math-fallback")?.textContent).toBe("\\frac{1}{");
  });
});
