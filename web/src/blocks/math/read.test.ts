// For each, a good input, a sloppy one written the way models write, and a broken one that is dropped with a
// note saying why.
import { describe, expect, it } from "vitest";
import { readBlocksNoted } from "../../core/readBlocks";

const one = (block: unknown) => readBlocksNoted([block]);

describe("math", () => {
  it("reads a display formula, default display true", () => {
    const r = one({ type: "math", latex: "E = mc^2", display: true, caption: "Mass-energy" });
    expect(r.dropped).toEqual([]);
    expect(r.blocks).toEqual([{ type: "math", latex: "E = mc^2", display: true, caption: "Mass-energy" }]);
    expect(one({ type: "math", latex: "x^2" }).blocks[0]).toEqual({ type: "math", latex: "x^2", display: true });
  });
  it("takes formula as an alias, display false for inline, and trims the source", () => {
    const r = one({ type: "math", formula: "  a + b  ", display: false });
    expect(r.blocks[0]).toEqual({ type: "math", latex: "a + b", display: false });
  });
  it("cuts past 600 characters, and drops a block with no latex", () => {
    const long = one({ type: "math", latex: "x".repeat(700) });
    expect((long.blocks[0] as any).latex.length).toBe(600);
    const none = one({ type: "math", latex: "   " });
    expect(none.blocks).toEqual([]);
    expect(none.dropped).toEqual([{ path: "0", why: "math needs a latex formula" }]);
  });
});
