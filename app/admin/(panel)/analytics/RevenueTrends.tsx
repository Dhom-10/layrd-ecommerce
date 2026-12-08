"use client";

import { useId, useMemo, useRef, useState } from "react";
import { PiCaretLeft, PiCaretRight } from "react-icons/pi";
import { money } from "@/lib/adminData";
import { AdminOrderFull } from "@/context/AdminContext";
import { orderYears, revenueSeries, RevenuePoint, RevenueRange } from "@/lib/adminStats";
import { Panel } from "../ui";

const RANGES: RevenueRange[] = ["Daily", "Weekly", "Monthly", "Yearly"];
const W = 720;
const H = 280;
const PAD = { top: 20, right: 16, bottom: 34, left: 56 };

/** Rounds the top of the y axis up to a tidy number (e.g. 1,250 -> 1,500). */
function niceMax(v: number) {
  if (v <= 0) return 100;
  const mag = 10 ** Math.floor(Math.log10(v));
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => s * mag >= v) ?? 10;
  return step * mag;
}

/** Smooth line through the points that never overshoots (monotone cubic). */
function smoothPath(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return pts.length ? `M${pts[0].x},${pts[0].y}` : "";
  const n = pts.length;
  const dx = pts.slice(1).map((p, i) => p.x - pts[i].x);
  const slope = pts.slice(1).map((p, i) => (p.y - pts[i].y) / dx[i]);
  const t = pts.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    return slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2;
  });
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
      continue;
    }
    const a = t[i] / slope[i];
    const b = t[i + 1] / slope[i];
    const h = a * a + b * b;
    if (h > 9) {
      const k = 3 / Math.sqrt(h);
      t[i] = k * a * slope[i];
      t[i + 1] = k * b * slope[i];
    }
  }
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < n - 1; i++) {
    const c = dx[i] / 3;
    d += ` C${pts[i].x + c},${pts[i].y + c * t[i]} ${pts[i + 1].x - c},${pts[i + 1].y - c * t[i + 1]} ${pts[i + 1].x},${pts[i + 1].y}`;
  }
  return d;
}

function Chart({ data, animKey }: { data: RevenuePoint[]; animKey: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const gradId = useId();

  const max = niceMax(Math.max(...data.map((d) => d.value)) * 1.1);
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (data.length === 1 ? innerW / 2 : (i * innerW) / (data.length - 1));
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;
  const pts = data.map((d, i) => ({ x: x(i), y: y(d.value) }));
  const line = smoothPath(pts);
  const area = `${line} L${x(data.length - 1)},${PAD.top + innerH} L${x(0)},${PAD.top + innerH} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => max * f);
  const empty = data.every((d) => d.value === 0);

  // Snap the hover to the closest point, wherever the mouse is on the chart
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return;
    const vx = ((e.clientX - box.left) / box.width) * W;
    const i = Math.round(((vx - PAD.left) / innerW) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") setHover((h) => Math.min(data.length - 1, (h ?? -1) + 1));
    else if (e.key === "ArrowLeft") setHover((h) => Math.max(0, (h ?? data.length) - 1));
    else if (e.key === "Escape") setHover(null);
    else return;
    e.preventDefault();
  };

  const hp = hover !== null ? data[hover] : null;
  const prev = hover !== null && hover > 0 ? data[hover - 1].value : null;
  const diff = hp && prev !== null && prev > 0 ? ((hp.value - prev) / prev) * 100 : null;
  // Show every label when there's room, otherwise every other one
  const labelEvery = data.length > 8 ? 2 : 1;

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto touch-none select-none outline-none focus-visible:ring-2 focus-visible:ring-cookie rounded-lg"
        role="img"
        aria-label={`Revenue chart. ${data.map((d) => `${d.fullLabel}: ${money(d.value)}`).join(", ")}`}
        tabIndex={0}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
        onKeyDown={onKey}
        onBlur={() => setHover(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--cookie)", stopOpacity: 0.35 }} />
            <stop offset="100%" style={{ stopColor: "var(--cookie)", stopOpacity: 0 }} />
          </linearGradient>
        </defs>

        {ticks.map((t, i) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-adm-line" strokeDasharray={i === 0 ? undefined : "3 5"} />
            <text x={PAD.left - 10} y={y(t) + 4} textAnchor="end" fontSize="11" className="fill-adm-muted font-montserrat">
              {t >= 1000 ? `$${(t / 1000).toFixed(t % 1000 ? 1 : 0)}k` : `$${Math.round(t)}`}
            </text>
          </g>
        ))}

        {data.map((d, i) =>
          i % labelEvery === 0 || i === hover ? (
            <text
              key={d.fullLabel}
              x={x(i)}
              y={H - 10}
              textAnchor="middle"
              fontSize="11"
              className={`font-montserrat transition-colors ${i === hover ? "fill-adm-accent font-semibold" : "fill-adm-muted"}`}
            >
              {d.label}
            </text>
          ) : null
        )}

        {/* key restarts the draw-in animation whenever the range or year changes */}
        <g key={animKey}>
          <path d={area} fill={`url(#${gradId})`} className="adm-chart-fade" />
          <path d={line} fill="none" pathLength={1} className="stroke-cookie adm-chart-draw" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {hover !== null && (
          <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} className="stroke-cookie/50" strokeDasharray="4 4" />
        )}

        {pts.map((p, i) => (
          <g key={i} className="pointer-events-none">
            {i === hover && <circle cx={p.x} cy={p.y} r={11} className="fill-cookie/20 adm-chart-pulse" />}
            <circle
              cx={p.x}
              cy={p.y}
              r={i === hover ? 6 : 3.5}
              className={`fill-adm-surface stroke-cookie transition-all duration-200 ${hover !== null && i !== hover ? "opacity-40" : ""}`}
              strokeWidth={i === hover ? 3 : 2}
            />
          </g>
        ))}
      </svg>

      {empty && (
        <p className="absolute inset-0 flex items-center justify-center font-serif italic text-sm text-adm-muted pointer-events-none">No revenue in this period yet.</p>
      )}

      {hp && hover !== null && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-adm-line-strong bg-adm-surface/95 backdrop-blur px-3 py-2 shadow-xl transition-[left,top] duration-150 ease-out whitespace-nowrap"
          style={{
            left: `${Math.min(88, Math.max(12, (x(hover) / W) * 100))}%`,
            top: `calc(${(y(hp.value) / H) * 100}% - 14px)`,
          }}
        >
          <p className="font-montserrat text-[11px] text-adm-muted">{hp.fullLabel}</p>
          <p className="font-sans font-semibold text-lg tabular-nums leading-tight">{money(hp.value)}</p>
          <p className="font-montserrat text-[11px] text-adm-muted flex items-center gap-2">
            {hp.orders} order{hp.orders === 1 ? "" : "s"}
            {diff !== null && (
              <span className={diff >= 0 ? "text-green-500" : "text-red-500"}>
                {diff >= 0 ? "▲" : "▼"} {Math.abs(diff).toFixed(0)}%
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}

export default function RevenueTrends({ orders, loading }: { orders: AdminOrderFull[]; loading: boolean }) {
  const [range, setRange] = useState<RevenueRange>("Daily");
  const years = useMemo(() => orderYears(orders), [orders]);
  const [year, setYear] = useState(() => new Date().getFullYear());
  const data = useMemo(() => revenueSeries(orders, range, year), [orders, range, year]);

  const total = data.reduce((n, d) => n + d.value, 0);
  const count = data.reduce((n, d) => n + d.orders, 0);
  const best = data.reduce<RevenuePoint | null>((b, d) => (d.value > (b?.value ?? 0) ? d : b), null);
  const yearIdx = years.indexOf(year);

  return (
    <Panel id="revenue-trends" className="p-5 scroll-mt-24">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h2 className="font-sans font-semibold text-lg md:text-xl tracking-[0.15em] uppercase text-adm-title">Revenue trends</h2>
          <p className="font-montserrat text-xs text-adm-muted mt-1">Gross sales across all product lines</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {range === "Yearly" && (
            <div className="flex items-center rounded-lg border border-adm-line bg-adm-raised/60 h-9" role="group" aria-label="Choose year">
              <button
                onClick={() => setYear(years[yearIdx + 1])}
                disabled={yearIdx === years.length - 1}
                className="px-2 h-full text-adm-accent disabled:opacity-30 hover:bg-cookie/10 rounded-l-lg"
                aria-label="Previous year"
              >
                <PiCaretLeft />
              </button>
              <span className="px-2 font-montserrat text-sm font-medium tabular-nums min-w-12 text-center" aria-live="polite">
                {year}
              </span>
              <button
                onClick={() => setYear(years[yearIdx - 1])}
                disabled={yearIdx <= 0}
                className="px-2 h-full text-adm-accent disabled:opacity-30 hover:bg-cookie/10 rounded-r-lg"
                aria-label="Next year"
              >
                <PiCaretRight />
              </button>
            </div>
          )}
          <div className="relative bg-adm-raised/60 border border-adm-line rounded-lg p-1 grid grid-cols-4 text-xs font-montserrat" role="tablist" aria-label="Chart range">
            {/* Sliding highlight behind the selected tab */}
            <span
              className="absolute top-1 bottom-1 left-1 rounded-md bg-cookie transition-transform duration-300 ease-out"
              style={{ width: "calc((100% - 0.5rem) / 4)", transform: `translateX(${RANGES.indexOf(range) * 100}%)` }}
              aria-hidden="true"
            />
            {RANGES.map((r) => (
              <button
                key={r}
                role="tab"
                aria-selected={range === r}
                onClick={() => setRange(r)}
                className={`relative px-3 py-1.5 rounded-md transition-colors ${range === r ? "text-black font-medium" : "text-adm-muted hover:text-adm-fg"}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-3 mt-5 mb-2">
        <div className="rounded-lg bg-adm-raised/50 px-3 py-2">
          <dt className="font-montserrat text-[11px] uppercase tracking-wider text-adm-muted">Total</dt>
          <dd className="font-sans font-semibold text-lg tabular-nums">{money(total)}</dd>
        </div>
        <div className="rounded-lg bg-adm-raised/50 px-3 py-2">
          <dt className="font-montserrat text-[11px] uppercase tracking-wider text-adm-muted">Orders</dt>
          <dd className="font-sans font-semibold text-lg tabular-nums">{count}</dd>
        </div>
        <div className="rounded-lg bg-adm-raised/50 px-3 py-2 min-w-0">
          <dt className="font-montserrat text-[11px] uppercase tracking-wider text-adm-muted">Best</dt>
          <dd className="font-sans font-semibold text-lg truncate">{best ? best.label : "—"}</dd>
        </div>
      </dl>

      {loading ? <div className="h-[260px] rounded-lg bg-adm-raised animate-pulse" aria-label="Loading chart" /> : <Chart data={data} animKey={`${range}-${year}`} />}
    </Panel>
  );
}
