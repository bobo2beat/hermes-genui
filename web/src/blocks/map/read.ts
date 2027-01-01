// map: numbered pins on OpenStreetMap tiles, with an optional route drawn through them in order.
import { clean, firstList, firstText, keepFirst, num, str, type Trail } from "../../core/fields";

export type MapPoint = { label: string; lat: number; lng: number; note?: string };
export type MapBlock = {
  type: "map"; points: MapPoint[]; route: boolean; height: number; title?: string; caption?: string;
};

const MAX_POINTS = 12;
const DEFAULT_HEIGHT = 230;
const MIN_HEIGHT = 160;
const MAX_HEIGHT = 420;

/**
 * map: pins (points, also `pins`/`places`), 1-12. Each needs a label (also `name`/`title`), a lat in -90..90 and a
 * lng (also `lon`/`long`) in -180..180; an optional note. `route` draws a line through the points in order; left
 * unsaid it is on when two or more points survive. `height` is clamped to 160-420 (default 230).
 *   {type: "map", points: [{label: "Дом", lat: 43.219, lng: 27.9313}, {label: "Bad", lat: 200, lng: 27.9}]}
 *   → {type: "map", points: [{label: "Дом", lat: 43.219, lng: 27.9313}], route: false, height: 230}
 * Dropped: a point without a label or with a lat/lng out of range; the whole block when no point is left.
 */
export function readMap(raw: any, here: Trail): MapBlock | null {
  const list = firstList([raw.points, raw.pins, raw.places]);
  if (!list) return here.drop("map needs points");
  const points: MapPoint[] = [];
  list.forEach((item: any, i: number) => {
    const point = readPoint(item, here.at("points").at(i));
    if (point) points.push(point);
  });
  if (!points.length) return here.drop("map has no point with a label and a lat/lng");
  const kept = keepFirst(points, MAX_POINTS, here, "points");
  const route = typeof raw.route === "boolean" ? raw.route : kept.length >= 2;
  return clean({
    type: "map" as const,
    title: str(raw.title, 80),
    caption: str(raw.caption, 120),
    points: kept,
    route,
    height: mapHeight(raw.height),
  });
}

/** One pin, or null (with a note) when its label, lat or lng is missing or out of range. */
function readPoint(item: any, here: Trail): MapPoint | null {
  if (!item || typeof item !== "object") return here.drop("point is not an object");
  const label = firstText([item.label, item.name, item.title], 40);
  if (!label) return here.drop("point has no label");
  const lat = num(item.lat) ?? num(item.latitude);
  const lng = num(item.lng) ?? num(item.lon) ?? num(item.longitude);
  if (lat === null || lng === null || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return here.drop("point needs a lat (-90..90) and a lng (-180..180)");
  }
  return clean({ label, lat, lng, note: firstText([item.note, item.text], 80) });
}

/** The drawing's height in px: 160-420, default 230. */
function mapHeight(value: unknown): number {
  const n = num(value);
  if (n === null) return DEFAULT_HEIGHT;
  return Math.round(Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, n)));
}
