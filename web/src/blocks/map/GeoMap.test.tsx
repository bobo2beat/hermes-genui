import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { drawWithActions as draw } from "../../core/testing";

// Leaflet can't lay out a map in jsdom (no real box, no canvas), so the map API is stubbed and the test checks what
// the block asks it to draw: OSM tiles with attribution, a pin per point and a polyline when route is on.
const calls = vi.hoisted(() => ({ tiles: [] as any[], polylines: [] as any[], markers: [] as any[], removed: 0 }));
const mapStub = vi.hoisted(() => ({
  attributionControl: { setPrefix: vi.fn() },
  fitBounds: vi.fn(),
  setView: vi.fn(),
  remove: vi.fn(() => { calls.removed += 1; }),
}));

vi.mock("leaflet", () => ({
  map: vi.fn(() => mapStub),
  tileLayer: vi.fn((url: string, opts: unknown) => {
    const l = { url, opts, addTo: vi.fn(() => l) };
    calls.tiles.push(l);
    return l;
  }),
  polyline: vi.fn((latlngs: unknown, opts: unknown) => {
    const l = { latlngs, opts, addTo: vi.fn(() => l) };
    calls.polylines.push(l);
    return l;
  }),
  divIcon: vi.fn((opts: unknown) => opts),
  marker: vi.fn((latlng: unknown, opts: unknown) => {
    const l = { latlng, opts, addTo: vi.fn(() => l), bindTooltip: vi.fn(() => l) };
    calls.markers.push(l);
    return l;
  }),
  latLngBounds: vi.fn((latlngs: unknown) => latlngs),
}));

afterEach(() => {
  cleanup();
  calls.tiles.length = 0;
  calls.polylines.length = 0;
  calls.markers.length = 0;
  calls.removed = 0;
});

describe("GeoMap", () => {
  it("draws OSM tiles with attribution, numbered pins, a route and the title/caption", () => {
    const { container } = draw([{ type: "map", title: "Store visits", caption: "2 stops", height: 230, route: true, points: [
      { label: "Дом", lat: 43.219, lng: 27.9313, note: "09:00" },
      { label: "A1", lat: 43.2095, lng: 27.913, note: "09:12" }] }]);
    expect(container.textContent).toContain("Store visits");
    expect(container.textContent).toContain("2 stops");
    const canvas = container.querySelector(".hb-map-canvas") as HTMLElement;
    expect(canvas.style.height).toBe("230px");
    expect(canvas.getAttribute("aria-label")).toContain("Store visits");
    expect(calls.tiles).toHaveLength(1);
    expect(calls.tiles[0].url).toContain("openstreetmap.org");
    expect(calls.tiles[0].opts.attribution).toContain("OpenStreetMap");
    expect(calls.markers).toHaveLength(2);
    expect(calls.polylines).toHaveLength(1);
  });

  it("skips the polyline for a single point and centres the map on it", () => {
    draw([{ type: "map", height: 200, route: true, points: [{ label: "One", lat: 43, lng: 27 }] }]);
    expect(calls.markers).toHaveLength(1);
    expect(calls.polylines).toHaveLength(0);
    expect(mapStub.setView).toHaveBeenCalledWith([43, 27], 14);
  });
});
