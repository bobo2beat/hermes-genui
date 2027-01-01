// For each, a good input, a sloppy one written the way models write, and a broken one that is dropped with a
// note saying why.
import { describe, expect, it } from "vitest";
import { readBlocksNoted } from "../../core/readBlocks";

const one = (block: unknown) => readBlocksNoted([block]);

describe("kanban", () => {
  it("reads columns, cards, badges and tones", () => {
    const r = one({ type: "kanban", title: "A1 tasks", columns: [
      { title: "To do", tone: "info", items: [{ title: "Call supplier", note: "before 12:00", badge: "today", tone: "warn" }] },
      { title: "Doing", items: [{ title: "Stock count" }] }] });
    expect(r.dropped).toEqual([]);
    expect(r.blocks).toEqual([{ type: "kanban", title: "A1 tasks", columns: [
      { title: "To do", tone: "info", items: [{ title: "Call supplier", note: "before 12:00", badge: "today", tone: "warn" }] },
      { title: "Doing", items: [{ title: "Stock count" }] }] }]);
  });
  it("takes lanes/cards/name, ignores an unknown tone, and allows an empty column", () => {
    const r = one({ type: "kanban", lanes: [
      { name: "Done", tone: "purple", cards: [{ name: "Ship it" }] }, { label: "Backlog", items: [] }] });
    expect(r.dropped).toEqual([]);
    expect((r.blocks[0] as any).columns).toEqual([
      { title: "Done", items: [{ title: "Ship it" }] }, { title: "Backlog", items: [] }]);
  });
  it("drops bad cards and columns, and the block when none is left", () => {
    const r = one({ type: "kanban", columns: [
      { title: "To do", items: [{ note: "no title" }, { title: "Ok" }] }, { items: [{ title: "Orphan" }] }] });
    expect((r.blocks[0] as any).columns).toEqual([{ title: "To do", items: [{ title: "Ok" }] }]);
    expect(r.dropped.map((d) => [d.path, d.why])).toEqual([
      ["0.columns.0.items.0", "card has no title"],
      ["0.columns.1", "column has no title"],
    ]);
    const none = one({ type: "kanban", columns: [{ items: [] }] });
    expect(none.blocks).toEqual([]);
    expect(one({ type: "kanban" }).blocks).toEqual([]);
  });
  it("keeps at most 5 columns and 12 cards per column", () => {
    const r = one({ type: "kanban", columns: Array.from({ length: 7 }, (_, i) => ({
      title: `C${i}`, items: Array.from({ length: 14 }, (_, j) => ({ title: `T${j}` })) })) });
    const cols = (r.blocks[0] as any).columns;
    expect(cols.length).toBe(5);
    expect(cols[0].items.length).toBe(12);
  });
});
