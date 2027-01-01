// For each, a good input, a sloppy one written the way models write, and a broken one that is dropped with a
// note saying why.
import { describe, expect, it } from "vitest";
import { readBlocksNoted } from "../../core/readBlocks";

const one = (block: unknown) => readBlocksNoted([block]);

describe("diagram", () => {
  it("reads mermaid source, title and caption", () => {
    const r = one({ type: "diagram", title: "Leave-by", code: "flowchart LR\n  A[Home] --> B[Go]", caption: "the logic" });
    expect(r.dropped).toEqual([]);
    expect(r.blocks).toEqual([{ type: "diagram", code: "flowchart LR\n  A[Home] --> B[Go]", title: "Leave-by", caption: "the logic" }]);
  });
  it("takes source as an alias and trims the code", () => {
    const r = one({ type: "diagram", source: "  sequenceDiagram\n  A->>B: hi  " });
    expect(r.blocks[0]).toEqual({ type: "diagram", code: "sequenceDiagram\n  A->>B: hi" });
  });
  it("cuts code past 4000 characters with a note, and drops a block with no code", () => {
    const long = one({ type: "diagram", code: "x".repeat(4500) });
    expect((long.blocks[0] as any).code.length).toBe(4000);
    expect(long.dropped).toEqual([{ path: "0", why: "diagram code is longer than 4000 characters; kept the first 4000" }]);
    const none = one({ type: "diagram", code: "   " });
    expect(none.blocks).toEqual([]);
    expect(none.dropped).toEqual([{ path: "0", why: "diagram needs mermaid code" }]);
  });
});
