// A candlestick chart: one column per session, a wick from low to high and a body from open to close. Green when
// the close is at or above the open, red below it; the hover card lists all four prices.
import { useMemo, useRef, useState, type PointerEvent } from "react";
import { fmt, type Candle, type ChartSpec } from "./chartData";
import { columnLayout, niceTicks, textWidth, xLabelsShown } from "./geometry";
import { cutAtWord } from "../../core/fields";
import { useWidth } from "./useWidth";
import { pickKeys } from "./pick";
import { ChartTip, type Tip } from "./ChartTip";

const DEFAULT_H = 230, TOP = 12, BOTTOM = 28, SIDE = 8, TICK_GAP = 8;

type CandleLayout = {
  W: number; H: number; left: number; right: number; top: number; base: number;
  slot: number; bar: number;
  xAt: (i: number) => number; yAt: (v: number) => number;
  ticks: number[];
  xLabels: number[];
  labels: string[];
  candles: Candle[];
};

/** Where a candlestick chart's gridlines, wicks, bodies and labels go, worked out from the spec and the width. */
export function candleLayout(spec: ChartSpec, width: number): CandleLayout {
  const candles = spec.series[0]?.candles ?? [];
  const n = candles.length;
  const H = spec.height ?? DEFAULT_H;
  const base = H - BOTTOM;
  const highs = candles.map((c) => c.h), lows = candles.map((c) => c.l);
  const ticks = n ? niceTicks(Math.min(...lows), Math.max(...highs)) : [];
  const tickRoom = ticks.length ? TICK_GAP + Math.max(...ticks.map((t) => textWidth(fmt(t, spec.unit)))) : 0;
  const left = SIDE + tickRoom;
  const right = width - SIDE;
  const columns = columnLayout(right - left, n, 1);
  const top = TOP;
  const lo = ticks[0] ?? 0, hi = ticks[ticks.length - 1] ?? 1;
  const xAt = (i: number) => left + columns.start + columns.slot * (i + 0.5);
  const yAt = (v: number) => base - ((base - top) * (v - lo)) / (hi - lo || 1);
  const bar = Math.min(Math.max(columns.slot * 0.55, 4), 28);
  const longest = Math.max(0, ...spec.x.map((label) => textWidth(String(label))));
  const xLabels = xLabelsShown(n, columns.slot, Math.max(longest + 8, 40));
  const labels = spec.x.map((label) => cutAtWord(String(label), Math.max(6, Math.floor((columns.slot - 6) / (11 * 0.6)))));
  return { W: width, H, left, right, top, base, slot: columns.slot, bar, xAt, yAt, ticks, xLabels, labels, candles };
}

/** Up when the close is at or above the open; down otherwise. */
function isUp(candle: Candle): boolean {
  return candle.c >= candle.o;
}

/** The colour token a candle takes: green above, red below. */
function candleColour(candle: Candle): string {
  return isUp(candle) ? "var(--hb-good)" : "var(--hb-bad)";
}

export function CandlestickChart({ spec }: { spec: ChartSpec }) {
  const plot = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const width = useWidth(plot);
  const [hover, setHover] = useState<number | null>(null);
  const layout = useMemo(() => candleLayout(spec, width), [spec, width]);
  const unit = spec.series[0]?.unit ?? spec.unit;
  const last = layout.candles.length - 1;
  const shown = hover ?? (last >= 0 ? last : null);
  const candle = shown === null || shown < 0 ? null : layout.candles[shown] ?? null;
  const tip: Tip | null = hover === null || !layout.candles[hover] ? null : candleTip(spec, hover, layout);

  /** Picks the candle nearest the pointer. */
  function pickAt(e: PointerEvent) {
    const r = svg.current?.getBoundingClientRect();
    if (!r || !r.width) return;
    const x = ((e.clientX - r.left) / r.width) * layout.W;
    let best = 0;
    for (let i = 1; i < layout.candles.length; i++) {
      if (Math.abs(layout.xAt(i) - x) < Math.abs(layout.xAt(best) - x)) best = i;
    }
    setHover(layout.candles.length ? best : null);
  }

  return (
    <figure className="hb-card hb-chart hb-candlestick">
      <figcaption className="hb-chart-head">
        <span className="hb-chart-title">{spec.title ?? spec.series[0]?.name ?? "Candlestick"}</span>
      </figcaption>
      {spec.figure !== false && candle && (
        <div className="hb-chart-figure">
          <span className="hb-chart-big">{fmt(candle.c, unit)}</span>
          <span className="hb-chart-at">
            {candle.x}
            <span className={`hb-chip ${isUp(candle) ? "hb-chip-good" : "hb-chip-warn"}`}>
              {isUp(candle) ? "▲" : "▼"} {fmt(Math.abs(candle.c - candle.o), unit)}
            </span>
          </span>
        </div>
      )}
      <div ref={plot} className="hb-chart-plot">
        <svg ref={svg} width="100%" height={layout.H} viewBox={`0 0 ${layout.W} ${layout.H}`} className="hb-chart-svg"
          role="img" aria-label={candleLabel(spec, layout)} {...pickKeys(layout.candles.length, hover, setHover)}
          onPointerDown={pickAt} onPointerMove={(e) => (e.buttons || e.pointerType === "mouse") && pickAt(e)}
          onPointerLeave={() => setHover(null)}>
          <g aria-hidden="true">
            {layout.ticks.map((t) => (
              <g key={t}>
                <line x1={layout.left} x2={layout.right} y1={layout.yAt(t)} y2={layout.yAt(t)} className="hb-chart-rule" />
                <text x={layout.left - TICK_GAP} y={layout.yAt(t) + 4} textAnchor="end" className="hb-chart-tick">
                  {fmt(t, unit)}
                </text>
              </g>
            ))}
          </g>
          {layout.candles.map((c, i) => {
            const up = isUp(c);
            const cx = layout.xAt(i);
            const bodyTop = layout.yAt(Math.max(c.o, c.c));
            const bodyBottom = layout.yAt(Math.min(c.o, c.c));
            return (
              <g key={i} className={up ? "hb-candle hb-candle-up" : "hb-candle hb-candle-down"}
                opacity={hover === null || hover === i ? 1 : 0.55}>
                <line x1={cx} x2={cx} y1={layout.yAt(c.h)} y2={layout.yAt(c.l)} className="hb-candle-wick" />
                <rect x={cx - layout.bar / 2} y={bodyTop} width={layout.bar}
                  height={Math.max(bodyBottom - bodyTop, 1.5)} rx="1.5" className="hb-candle-body" />
              </g>
            );
          })}
          <g aria-hidden="true">
            {layout.xLabels.map((i) => (
              <text key={i} x={layout.xAt(i)} y={layout.H - 7} textAnchor="middle" className="hb-chart-axis">
                {layout.labels[i]}
              </text>
            ))}
          </g>
        </svg>
        <ChartTip tip={tip} />
      </div>
      {spec.caveat && <div className="hb-chart-caveat">{spec.caveat}</div>}
      {spec.source && <div className="hb-chart-source">{spec.source}</div>}
    </figure>
  );
}

/** The hover card at candle i: its label, all four prices and the move from open to close. */
function candleTip(spec: ChartSpec, i: number, layout: CandleLayout): Tip {
  const c = layout.candles[i];
  const unit = spec.series[0]?.unit ?? spec.unit;
  const colour = candleColour(c);
  const rows: Tip["rows"] = [
    { colour, name: "Open", value: fmt(c.o, unit, { full: true }) },
    { colour, name: "High", value: fmt(c.h, unit, { full: true }) },
    { colour, name: "Low", value: fmt(c.l, unit, { full: true }) },
    { colour, name: "Close", value: fmt(c.c, unit, { full: true }) },
  ];
  const move = c.c - c.o;
  return {
    x: layout.xAt(i),
    y: layout.yAt(c.h),
    title: c.x,
    rows,
    note: `${move >= 0 ? "▲" : "▼"} ${fmt(Math.abs(move), unit, { full: true })}`,
  };
}

/** The drawing's accessible name: the title, the number of sessions and where the last close sits. */
function candleLabel(spec: ChartSpec, layout: CandleLayout): string {
  const unit = spec.series[0]?.unit ?? spec.unit;
  const title = spec.title?.trim() || spec.series[0]?.name || "Candlestick";
  const last = layout.candles[layout.candles.length - 1];
  const parts = [title, `candlestick chart`, `${layout.candles.length} candles`];
  if (last) parts.push(`${last.x} close ${fmt(last.c, unit, { full: true })}`);
  if (spec.caveat) parts.push(spec.caveat);
  return parts.join(". ");
}
