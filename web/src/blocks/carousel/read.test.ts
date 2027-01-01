// For each, a good input, a sloppy one written the way models write, and a broken one that is dropped with a
// note saying why.
import { describe, expect, it } from "vitest";
import { readBlocksNoted } from "../../core/readBlocks";

const one = (block: unknown) => readBlocksNoted([block]);

describe("carousel", () => {
  it("reads cards with title, image, caption and note", () => {
    const r = one({ type: "carousel", title: "Gift ideas", items: [
      { title: "Wooden toy set", image: "https://x.example/1.jpg", caption: "Classic toddler gift", note: "120 лв" }] });
    expect(r.dropped).toEqual([]);
    expect(r.blocks).toEqual([{ type: "carousel", title: "Gift ideas", items: [
      { title: "Wooden toy set", image: "https://x.example/1.jpg", caption: "Classic toddler gift", note: "120 лв" }] }]);
  });
  it("takes slides/image_url/name, a numeric note, and accepts an image-only card", () => {
    const r = one({ type: "carousel", slides: [
      { name: "Toy", image_url: "https://x.example/1.jpg", price: 120 }, { image: "https://x.example/2.jpg" }] });
    expect(r.dropped).toEqual([]);
    expect((r.blocks[0] as any).items).toEqual([
      { title: "Toy", image: "https://x.example/1.jpg", note: "120" },
      { image: "https://x.example/2.jpg" }]);
  });
  it("drops items with neither a title nor an https image, and the block with none left", () => {
    const r = one({ type: "carousel", items: [
      { caption: "no title" }, { title: "Bad image", image: "javascript:x" }, { title: "Good" }] });
    expect((r.blocks[0] as any).items).toEqual([{ title: "Bad image" }, { title: "Good" }]);
    expect(r.dropped.map((d) => d.path)).toEqual(["0.items.0"]);
    const none = one({ type: "carousel", items: [{ caption: "only a caption" }] });
    expect(none.blocks).toEqual([]);
    expect(one({ type: "carousel" }).blocks).toEqual([]);
  });
  it("keeps at most 8 items with a note", () => {
    const r = one({ type: "carousel", items: Array.from({ length: 10 }, (_, i) => ({ title: `i${i}` })) });
    expect((r.blocks[0] as any).items.length).toBe(8);
    expect(r.dropped).toEqual([{ path: "0", why: "kept the first 8 items of 10" }]);
  });
});
