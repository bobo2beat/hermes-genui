// For each, a good input, a sloppy one written the way models write, and a broken one that is dropped with a
// note saying why.
import { describe, expect, it } from "vitest";
import { readBlocksNoted } from "../../core/readBlocks";

const one = (block: unknown) => readBlocksNoted([block]);

describe("map", () => {
  it("reads points, their notes and the route", () => {
    const r = one({ type: "map", title: "Store visits", points: [
      { label: "Дом", lat: 43.219, lng: 27.9313, note: "09:00" },
      { label: "A1", lat: 43.2095, lng: 27.913, note: "09:12" }],
      route: true, caption: "2 stops", height: 230 });
    expect(r.dropped).toEqual([]);
    expect(r.blocks).toEqual([{ type: "map", title: "Store visits", caption: "2 stops", height: 230, route: true, points: [
      { label: "Дом", lat: 43.219, lng: 27.9313, note: "09:00" },
      { label: "A1", lat: 43.2095, lng: 27.913, note: "09:12" }] }]);
  });
  it("takes pins/places, name/title and lon, defaults the route on for 2+ points, and clamps the height", () => {
    const r = one({ type: "map", height: 999, pins: [
      { name: "Home", lat: 12, lon: 34 }, { title: "Shop", lat: 13, lng: 35 }] });
    expect(r.dropped).toEqual([]);
    expect(r.blocks[0]).toMatchObject({ route: true, height: 420 });
    expect((r.blocks[0] as any).points.map((p: any) => p.label)).toEqual(["Home", "Shop"]);
    const short = one({ type: "map", height: 10, points: [{ label: "One", lat: 1, lng: 2 }] });
    expect(short.blocks[0]).toMatchObject({ route: false, height: 160 });
  });
  it("drops bad points and the block when none is left", () => {
    const r = one({ type: "map", points: [
      { lat: 43, lng: 27 }, { label: "Far", lat: 95, lng: 27 }, { label: "West", lat: 43, lng: -200 },
      { label: "Ok", lat: 43, lng: 27 }] });
    expect((r.blocks[0] as any).points).toEqual([{ label: "Ok", lat: 43, lng: 27 }]);
    expect(r.dropped.map((d) => d.path)).toEqual(["0.points.0", "0.points.1", "0.points.2"]);
    const none = one({ type: "map", points: [{ label: "No coords" }] });
    expect(none.blocks).toEqual([]);
    expect(none.dropped.at(-1)!.why).toBe("map has no point with a label and a lat/lng");
    expect(one({ type: "map" }).blocks).toEqual([]);
  });
  it("keeps the first 12 points with a note", () => {
    const many = one({ type: "map", points: Array.from({ length: 15 }, (_, i) => ({ label: `P${i}`, lat: 43, lng: 27 })) });
    expect((many.blocks[0] as any).points.length).toBe(12);
    expect(many.dropped).toEqual([{ path: "0", why: "kept the first 12 points of 15" }]);
  });
});
