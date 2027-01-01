// A map of numbered pins: OpenStreetMap tiles (Leaflet), a route through the points in order, and a label on each
// pin. Colours follow the host theme through the shared tokens (the tiles dim to a dark map under .dark).
import { useEffect, useMemo, useRef } from "react";
import * as L from "leaflet";
import type { MapBlock as MapSpec } from "./read";

const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors";

export function GeoMap({ title, caption, points, route, height }: MapSpec) {
  const box = useRef<HTMLDivElement>(null);
  const latlngs = useMemo(() => points.map((p) => [p.lat, p.lng] as [number, number]), [points]);
  const label = `${title ? `${title}: ` : ""}${points.map((p) => (p.note ? `${p.label} (${p.note})` : p.label)).join(", ")}`;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const map = L.map(el, { scrollWheelZoom: false, attributionControl: true, zoomControl: true });
    map.attributionControl?.setPrefix(false);
    L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map);
    if (route && latlngs.length >= 2) {
      L.polyline(latlngs, { className: "hb-map-route", weight: 3, interactive: false }).addTo(map);
    }
    points.forEach((p, i) => {
      const icon = L.divIcon({
        className: "hb-map-pin-wrap",
        html: `<span class="hb-map-pin">${i + 1}</span>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      const marker = L.marker([p.lat, p.lng], { icon, title: p.label }).addTo(map);
      const tip = document.createElement("span");
      tip.className = "hb-map-label";
      tip.textContent = p.note ? `${p.label} · ${p.note}` : p.label;
      marker.bindTooltip(tip, { direction: "top", offset: [0, -10], opacity: 1, className: "hb-map-tooltip" });
    });
    if (latlngs.length === 1) map.setView(latlngs[0], 14);
    else map.fitBounds(L.latLngBounds(latlngs), { padding: [30, 30], maxZoom: 15 });
    return () => { map.remove(); };
  }, [points, route, latlngs]);

  return (
    <div className="hb-card hb-map">
      {title && <div className="hb-card-title">{title}</div>}
      <div ref={box} className="hb-map-canvas" style={{ height }} role="img" aria-label={`Map: ${label}`} />
      {caption && <div className="hb-map-caption">{caption}</div>}
    </div>
  );
}
