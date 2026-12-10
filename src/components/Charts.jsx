import { useState, useId } from "react";
import { Card } from "./Card";
import { Icon, icons } from "./Icon";
import { SearchInput } from "./UI";

/* ── Helpers ── */
function buildSmoothPath(points) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const cx = ((p0.x + p1.x) / 2).toFixed(2);
    d += ` C ${cx} ${p0.y.toFixed(2)}, ${cx} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

function formatCompactCurrency(n) {
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `$${n}`;
}

function niceMax(val) {
  if (val <= 0) return 100;
  const exp = Math.pow(10, Math.floor(Math.log10(val)));
  const norm = val / exp;
  // Multiples of 4-tick friendly numbers so quarter ticks stay clean
  const steps = [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 4.8, 6, 8, 10];
  const step = steps.find((s) => norm <= s) || 10;
  return step * exp;
}

/* ─────────────────────────────────────────────────────────────────────────────
   1. AnalyticsComboChart
   Multi-series Area + Target Line + Secondary Volume Bars with crosshair & legend
   ───────────────────────────────────────────────────────────────────────────── */
export function AnalyticsComboChart({
  data = [],
  labelKey = "label",
  primaryKey = "revenue",
  targetKey = "target",
  secondaryKey = "orders",
  primaryLabel = "Revenue",
  targetLabel = "Target",
  secondaryLabel = "Orders",
  height = 285,
}) {
  const uid = useId().replace(/:/g, "");
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [visible, setVisible] = useState({
    primary: true,
    target: true,
    secondary: true,
  });

  const toggleSeries = (key) => {
    setVisible((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // Ensure at least one series stays visible
      if (!next.primary && !next.target && !next.secondary) return prev;
      return next;
    });
  };

  const W = 680;
  const H = height;
  const pad = { top: 20, right: 20, bottom: 30, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const rawMaxPrimary = Math.max(
    1,
    ...data.map((d) => Math.max(d[primaryKey] || 0, d[targetKey] || 0))
  );
  const maxY = niceMax(rawMaxPrimary * 1.12);
  const maxSec = Math.max(1, ...data.map((d) => d[secondaryKey] || 0));

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    ratio: t,
    val: Math.round(maxY * t),
    y: pad.top + plotH - t * plotH,
  }));

  const stepX = data.length > 1 ? plotW / (data.length - 1) : plotW;
  const barWidth = Math.min(26, Math.max(12, (plotW / Math.max(data.length, 1)) * 0.28));

  const primaryPts = data.map((d, i) => ({
    x: data.length === 1 ? pad.left + plotW / 2 : pad.left + i * stepX,
    y: pad.top + plotH - ((d[primaryKey] || 0) / maxY) * plotH,
    d,
  }));

  const targetPts = data.map((d, i) => ({
    x: data.length === 1 ? pad.left + plotW / 2 : pad.left + i * stepX,
    y: pad.top + plotH - ((d[targetKey] || 0) / maxY) * plotH,
    d,
  }));

  const primaryPath = buildSmoothPath(primaryPts);
  const primaryArea = primaryPts.length
    ? `${primaryPath} L ${primaryPts[primaryPts.length - 1].x.toFixed(2)} ${pad.top + plotH} L ${primaryPts[0].x.toFixed(2)} ${pad.top + plotH} Z`
    : "";
  const targetPath = buildSmoothPath(targetPts);

  const activeDatum = hoveredIdx !== null ? data[hoveredIdx] : null;
  const activePt = hoveredIdx !== null ? primaryPts[hoveredIdx] : null;

  return (
    <div className="space-y-3">
      {/* Interactive Legend Pills */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          {[
            { key: "primary", label: primaryLabel, color: "#4F46E5", kind: "line" },
            { key: "target", label: targetLabel, color: "#94A3B8", kind: "dashed" },
            { key: "secondary", label: secondaryLabel, color: "#60A5FA", kind: "bar" },
          ].map((item) => {
            const on = visible[item.key];
            return (
              <button
                type="button"
                key={item.key}
                onClick={() => toggleSeries(item.key)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all cursor-pointer ${
                  on
                    ? "bg-bg-input border-border-card text-text-main"
                    : "bg-transparent border-transparent text-text-dim opacity-55 hover:opacity-85"
                }`}
              >
                {item.kind === "dashed" ? (
                  <span
                    className="w-3 border-t-2 border-dashed"
                    style={{ borderColor: item.color }}
                  />
                ) : item.kind === "bar" ? (
                  <span
                    className="w-2.5 h-2.5 rounded-[3px]"
                    style={{ background: item.color, opacity: 0.7 }}
                  />
                ) : (
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ background: item.color }}
                  />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
        <span className="text-[11px] text-text-dim hidden sm:inline">
          Hover chart to inspect metrics · Click legend to toggle series
        </span>
      </div>

      {/* SVG Canvas */}
      <div
        className="relative w-full select-none rounded-2xl border border-indigo-100/80 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/70 p-2 sm:p-3 shadow-inner"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
          <defs>
            <linearGradient id={`combo-area-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.24" />
              <stop offset="48%" stopColor="#6366F1" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.015" />
            </linearGradient>
            <linearGradient id={`combo-line-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="52%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
            <linearGradient id={`combo-bars-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#818CF8" stopOpacity="0.48" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines + Y-axis labels */}
          {yTicks.map((tick) => (
            <g key={tick.ratio}>
              <line
                x1={pad.left}
                x2={W - pad.right}
                y1={tick.y}
                y2={tick.y}
                stroke="var(--chart-grid)"
                strokeDasharray={tick.ratio === 0 ? undefined : "4 4"}
                strokeWidth="1"
              />
              <text
                x={pad.left - 8}
                y={tick.y + 3.5}
                textAnchor="end"
                className="fill-text-dim font-mono"
                style={{ fontSize: "10.5px" }}
              >
                {formatCompactCurrency(tick.val)}
              </text>
            </g>
          ))}

          {/* Secondary Volume Bars (bottom 32% of plot) */}
          {visible.secondary &&
            primaryPts.map((pt, i) => {
              const ord = pt.d[secondaryKey] || 0;
              const barH = (ord / maxSec) * (plotH * 0.32);
              const isHov = hoveredIdx === i;
              return (
                <rect
                  key={`bar-${i}`}
                  x={pt.x - barWidth / 2}
                  y={pad.top + plotH - barH}
                  width={barWidth}
                  height={Math.max(4, barH)}
                  rx={5}
                  fill={`url(#combo-bars-${uid})`}
                  stroke="#818CF8"
                  strokeOpacity={isHov ? 0.8 : 0.35}
                  strokeWidth="1"
                  opacity={isHov ? 0.9 : 0.6}
                  className="transition-opacity duration-150"
                />
              );
            })}

          {/* Target Comparison Dashed Line */}
          {visible.target && (
            <path
              d={targetPath}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeDasharray="5 5"
              strokeLinecap="round"
              opacity="0.85"
            />
          )}

          {/* Primary Area + Smooth Curve */}
          {visible.primary && (
            <>
              <path d={primaryArea} fill={`url(#combo-area-${uid})`} />
              <path
                d={primaryPath}
                fill="none"
                stroke={`url(#combo-line-${uid})`}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {/* Hover Crosshair & Active Dots */}
          {hoveredIdx !== null && activePt && (
            <g>
              <rect
                x={activePt.x - Math.max(14, barWidth * 0.9)}
                y={pad.top}
                width={Math.max(28, barWidth * 1.8)}
                height={plotH}
                rx={6}
                fill="var(--accent)"
                opacity="0.06"
              />
              <line
                x1={activePt.x}
                x2={activePt.x}
                y1={pad.top}
                y2={pad.top + plotH}
                stroke="var(--border-hover)"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              {visible.target && (
                <circle
                  cx={targetPts[hoveredIdx].x}
                  cy={targetPts[hoveredIdx].y}
                  r="4"
                  fill="var(--chart-4)"
                  stroke="var(--bg-card)"
                  strokeWidth="2"
                />
              )}
              {visible.primary && (
                <>
                  <circle
                    cx={activePt.x}
                    cy={activePt.y}
                    r="9"
                    fill="#4F46E5"
                    opacity="0.14"
                  />
                  <circle
                    cx={activePt.x}
                    cy={activePt.y}
                    r="5.5"
                    fill={`url(#combo-line-${uid})`}
                    stroke="var(--bg-card)"
                    strokeWidth="2.5"
                  />
                </>
              )}
            </g>
          )}

          {/* X-axis Labels */}
          {primaryPts.map((pt, i) => {
            const isHov = hoveredIdx === i;
            return (
              <text
                key={`x-${i}`}
                x={pt.x}
                y={H - 8}
                textAnchor="middle"
                className={`text-[11px] transition-colors ${
                  isHov ? "fill-text-main font-semibold" : "fill-text-dim"
                }`}
              >
                {pt.d[labelKey]}
              </text>
            );
          })}

          {/* Invisible Interactive Hit Slices */}
          {primaryPts.map((pt, i) => {
            const sliceW = data.length > 1 ? plotW / (data.length - 1) : plotW;
            const left = Math.max(pad.left, pt.x - sliceW / 2);
            const right = Math.min(W - pad.right, pt.x + sliceW / 2);
            return (
              <rect
                key={`hit-${i}`}
                x={left}
                y={pad.top}
                width={Math.max(12, right - left)}
                height={plotH + pad.bottom}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoveredIdx(i)}
              />
            );
          })}
        </svg>

        {/* Floating Glassmorphic Tooltip */}
        {activeDatum && activePt && (
          <div
            className="pointer-events-none absolute z-20 w-[220px] rounded-xl border border-border-main bg-bg-card/95 backdrop-blur-md px-3.5 py-2.5 text-[12px]"
            style={{
              boxShadow: "var(--shadow-tooltip)",
              left: `clamp(8px, calc(${(activePt.x / W) * 100}% - 110px), calc(100% - 228px))`,
              top: `clamp(8px, calc(${(activePt.y / H) * 100}% - 82px), calc(100% - 100px))`,
            }}
          >
            <div className="flex items-center justify-between gap-3 pb-1.5 mb-1.5 border-b border-border-main">
              <span className="font-semibold text-text-main">{activeDatum[labelKey]}</span>
              {activeDatum[targetKey] > 0 && (
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md tabular-nums ${
                    activeDatum[primaryKey] >= activeDatum[targetKey]
                      ? "bg-success/10 text-success"
                      : "bg-warning/10 text-warning"
                  }`}
                >
                  {activeDatum[primaryKey] >= activeDatum[targetKey] ? "+" : ""}
                  {(((activeDatum[primaryKey] - activeDatum[targetKey]) / activeDatum[targetKey]) * 100).toFixed(1)}% vs target
                </span>
              )}
            </div>
            <div className="space-y-1 tabular-nums">
              {visible.primary && (
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-1.5 text-text-sub">
                    <span className="w-2 h-2 rounded-full" style={{ background: "var(--chart-1)" }} />
                    {primaryLabel}
                  </span>
                  <span className="font-mono font-semibold text-text-main">
                    ${activeDatum[primaryKey].toLocaleString()}
                  </span>
                </div>
              )}
              {visible.target && (
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-1.5 text-text-sub">
                    <span className="w-2 h-2 rounded-full" style={{ background: "var(--chart-4)" }} />
                    {targetLabel}
                  </span>
                  <span className="font-mono text-text-muted">
                    ${activeDatum[targetKey].toLocaleString()}
                  </span>
                </div>
              )}
              {visible.secondary && (
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-1.5 text-text-sub">
                    <span className="w-2 h-2 rounded-[2px]" style={{ background: "var(--chart-2)" }} />
                    {secondaryLabel}
                  </span>
                  <span className="font-mono font-medium text-text-main">
                    {activeDatum[secondaryKey].toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   2. FinancialComparisonChart
   Grouped / Stacked / Margin Trend chart for Revenue & Financial breakdown
   ───────────────────────────────────────────────────────────────────────────── */
export function FinancialComparisonChart({ data = [], height = 260 }) {
  const [mode, setMode] = useState("grouped"); // grouped | stacked | margin
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const W = 720;
  const H = height;
  const pad = { top: 20, right: 20, bottom: 30, left: 52 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const maxVal = niceMax(Math.max(1, ...data.map((m) => m.revenue)) * 1.1);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    ratio: t,
    val: mode === "margin" ? Math.round(t * 100) : Math.round(maxVal * t),
    y: pad.top + plotH - t * plotH,
  }));

  const slotW = plotW / Math.max(data.length, 1);
  const barW = Math.min(18, Math.max(8, slotW * 0.22));
  const stackedW = Math.min(34, Math.max(16, slotW * 0.44));

  const marginPts = data.map((m, i) => {
    const pct = m.revenue ? (m.profit / m.revenue) * 100 : 0;
    return {
      x: pad.left + slotW * i + slotW / 2,
      y: pad.top + plotH - (pct / 100) * plotH,
      pct,
      m,
    };
  });

  const revPts = data.map((m, i) => ({
    x: pad.left + slotW * i + slotW / 2,
    y: pad.top + plotH - (m.revenue / maxVal) * plotH,
  }));
  const profPts = data.map((m, i) => ({
    x: pad.left + slotW * i + slotW / 2,
    y: pad.top + plotH - (m.profit / maxVal) * plotH,
  }));

  const active = hoveredIdx !== null ? data[hoveredIdx] : null;
  const activeCenterX = hoveredIdx !== null ? pad.left + slotW * hoveredIdx + slotW / 2 : 0;

  return (
    <div className="space-y-4">
      {/* Mode + Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-4 flex-wrap text-[12px]">
          {mode !== "margin" ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-text-muted">
                <span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: "var(--chart-1)" }} />
                Revenue
              </span>
              <span className="inline-flex items-center gap-1.5 text-text-muted">
                <span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: "var(--chart-3)" }} />
                Net Profit
              </span>
              <span className="inline-flex items-center gap-1.5 text-text-muted">
                <span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: "var(--chart-4)" }} />
                Expenses
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 text-text-muted">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--chart-3)" }} />
                Net Margin %
              </span>
              <span className="inline-flex items-center gap-1.5 text-text-muted">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--chart-1)" }} />
                Revenue Trend
              </span>
            </>
          )}
        </div>

        <div className="inline-flex items-center bg-bg-input border border-border-card rounded-xl p-1 gap-0.5 self-start sm:self-auto">
          {[
            { id: "grouped", label: "Grouped" },
            { id: "stacked", label: "Stacked" },
            { id: "margin", label: "Margin %" },
          ].map((t) => (
            <button
              type="button"
              key={t.id}
              onClick={() => setMode(t.id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
                mode === t.id
                  ? "bg-bg-card text-text-main shadow-xs border border-border-card/70"
                  : "text-text-sub hover:text-text-main border border-transparent"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="relative w-full select-none" onMouseLeave={() => setHoveredIdx(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
          {yTicks.map((tick) => (
            <g key={tick.ratio}>
              <line
                x1={pad.left}
                x2={W - pad.right}
                y1={tick.y}
                y2={tick.y}
                stroke="var(--chart-grid)"
                strokeDasharray={tick.ratio === 0 ? undefined : "4 4"}
                strokeWidth="1"
              />
              <text
                x={pad.left - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-text-dim text-[10px] font-mono"
              >
                {mode === "margin" ? `${tick.val}%` : formatCompactCurrency(tick.val)}
              </text>
            </g>
          ))}

          {mode === "grouped" &&
            data.map((m, i) => {
              const cx = pad.left + slotW * i + slotW / 2;
              const isHov = hoveredIdx === i;
              const revH = (m.revenue / maxVal) * plotH;
              const profH = (m.profit / maxVal) * plotH;
              const expH = (m.expenses / maxVal) * plotH;
              const gap = 3;
              const totalGroupW = barW * 3 + gap * 2;
              const startX = cx - totalGroupW / 2;

              return (
                <g key={m.month} opacity={hoveredIdx === null || isHov ? 1 : 0.45} className="transition-opacity duration-150">
                  <rect
                    x={startX}
                    y={pad.top + plotH - revH}
                    width={barW}
                    height={revH}
                    rx={4}
                    fill="var(--chart-1)"
                  />
                  <rect
                    x={startX + barW + gap}
                    y={pad.top + plotH - profH}
                    width={barW}
                    height={profH}
                    rx={4}
                    fill="var(--chart-3)"
                  />
                  <rect
                    x={startX + (barW + gap) * 2}
                    y={pad.top + plotH - expH}
                    width={barW}
                    height={expH}
                    rx={4}
                    fill="var(--chart-4)"
                  />
                </g>
              );
            })}

          {mode === "stacked" &&
            data.map((m, i) => {
              const cx = pad.left + slotW * i + slotW / 2;
              const isHov = hoveredIdx === i;
              const expH = (m.expenses / maxVal) * plotH;
              const profH = (m.profit / maxVal) * plotH;

              return (
                <g key={m.month} opacity={hoveredIdx === null || isHov ? 1 : 0.45} className="transition-opacity duration-150">
                  <rect
                    x={cx - stackedW / 2}
                    y={pad.top + plotH - expH}
                    width={stackedW}
                    height={expH}
                    rx={3}
                    fill="var(--chart-4)"
                  />
                  <rect
                    x={cx - stackedW / 2}
                    y={pad.top + plotH - expH - profH - 2}
                    width={stackedW}
                    height={Math.max(2, profH)}
                    rx={4}
                    fill="var(--chart-3)"
                  />
                </g>
              );
            })}

          {mode === "margin" && (
            <g>
              <path
                d={buildSmoothPath(revPts)}
                fill="none"
                stroke="var(--chart-1)"
                strokeWidth="2"
                strokeDasharray="4 4"
                opacity="0.65"
              />
              <path
                d={buildSmoothPath(profPts)}
                fill="none"
                stroke="var(--chart-2)"
                strokeWidth="1.8"
                opacity="0.45"
              />
              <path
                d={buildSmoothPath(marginPts)}
                fill="none"
                stroke="var(--chart-3)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              {marginPts.map((pt, i) => (
                <circle
                  key={pt.m.month}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? 5.5 : 3.5}
                  fill="var(--chart-3)"
                  stroke="var(--bg-card)"
                  strokeWidth="2"
                />
              ))}
            </g>
          )}

          {/* X-axis Labels */}
          {data.map((m, i) => {
            const cx = pad.left + slotW * i + slotW / 2;
            return (
              <text
                key={m.month}
                x={cx}
                y={H - 8}
                textAnchor="middle"
                className={`text-[11px] ${
                  hoveredIdx === i ? "fill-text-main font-semibold" : "fill-text-dim"
                }`}
              >
                {m.month}
              </text>
            );
          })}

          {/* Interactive Hit Regions */}
          {data.map((m, i) => (
            <rect
              key={`hit-${m.month}`}
              x={pad.left + slotW * i}
              y={pad.top}
              width={slotW}
              height={plotH + pad.bottom}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(i)}
            />
          ))}
        </svg>

        {active && (
          <div
            className="pointer-events-none absolute top-2 z-20 min-w-[190px] rounded-xl border border-border-main bg-bg-card/95 backdrop-blur-md px-3.5 py-2.5 text-[12px]"
            style={{
              boxShadow: "var(--shadow-tooltip)",
              left: `clamp(8px, calc(${(activeCenterX / W) * 100}% - 95px), calc(100% - 202px))`,
            }}
          >
            <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-border-main">
              <span className="font-semibold text-text-main">{active.month} 2024</span>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-success/10 text-success tabular-nums">
                {((active.profit / active.revenue) * 100).toFixed(1)}% margin
              </span>
            </div>
            <div className="space-y-1 tabular-nums">
              <div className="flex justify-between gap-4">
                <span className="text-text-sub">Revenue</span>
                <span className="font-mono font-semibold text-text-main">
                  ${active.revenue.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-text-sub">Net Profit</span>
                <span className="font-mono font-semibold text-success">
                  ${active.profit.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-text-sub">Expenses</span>
                <span className="font-mono text-text-sub">
                  ${active.expenses.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   3. InteractiveDonutCard
   SVG ring chart with interactive arc hover + dynamic center metric + legend
   ───────────────────────────────────────────────────────────────────────────── */
export function InteractiveDonutCard({
  title,
  subtitle,
  total,
  caption,
  badge,
  segments = [],
}) {
  const [hovered, setHovered] = useState(null);
  const size = 132;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const totalValue = segments.reduce((acc, s) => acc + s.value, 0) || 1;
  let cumulative = 0;
  const arcs = segments.map((seg, idx) => {
    const pct = (seg.value / totalValue) * 100;
    const len = (seg.value / totalValue) * circumference;
    const dashOffset = -(cumulative / totalValue) * circumference;
    cumulative += seg.value;
    return { ...seg, idx, pct, len, dashOffset };
  });

  const activeArc = hovered !== null ? arcs[hovered] : null;

  return (
    <Card
      title={title}
      subtitle={subtitle}
      badge={badge}
      hoverable
      padding="md"
      className="overview-card"
    >
      <div className="flex items-center gap-5">
        <div className="relative w-[132px] h-[132px] shrink-0">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-full h-full -rotate-90 overflow-visible"
            role="img"
            aria-label={`${title}: ${arcs.map((a) => `${a.label} ${Math.round(a.pct)}%`).join(", ")}`}
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--bg-hover)"
              strokeWidth={stroke}
            />
            {arcs.map((arc) => {
              const isHov = hovered === arc.idx;
              const dimmed = hovered !== null && !isHov;
              return (
                <circle
                  key={arc.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={isHov ? stroke + 4 : stroke}
                  strokeDasharray={`${Math.max(0, arc.len - 2)} ${circumference}`}
                  strokeDashoffset={arc.dashOffset}
                  strokeLinecap="round"
                  opacity={dimmed ? 0.35 : 1}
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHovered(arc.idx)}
                  onMouseLeave={() => setHovered(null)}
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-3">
            <span className="text-[17px] font-bold tracking-tight text-text-main font-display tabular-nums leading-none">
              {activeArc ? `${Math.round(activeArc.pct)}%` : total}
            </span>
            <span className="text-[10px] text-text-sub mt-1 truncate max-w-[82px]">
              {activeArc ? activeArc.label : caption}
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          {arcs.map((arc) => {
            const isHov = hovered === arc.idx;
            return (
              <div
                key={arc.label}
                onMouseEnter={() => setHovered(arc.idx)}
                onMouseLeave={() => setHovered(null)}
                className={`flex items-center gap-2 min-w-0 px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                  isHov ? "bg-bg-hover" : ""
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: arc.color }}
                />
                <span className="text-[12px] text-text-sub truncate">{arc.label}</span>
                <span className="ml-auto text-[12px] font-semibold text-text-main tabular-nums">
                  {Math.round(arc.pct)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   4. ConversionFunnelCard
   Stage-by-stage conversion funnel with drop-off metrics
   ───────────────────────────────────────────────────────────────────────────── */
export function ConversionFunnelCard({
  title = "Conversion Funnel",
  subtitle = "Visitor-to-paid journey this period",
  badge = "4.8% overall",
  stages = [],
}) {
  const [hovered, setHovered] = useState(null);
  const maxVal = stages[0]?.count || 1;

  return (
    <Card
      title={title}
      subtitle={subtitle}
      badge={badge}
      icon={icons.target}
      padding="md"
      className="overview-card"
    >
      <div className="space-y-3">
        {stages.map((stage, idx) => {
          const widthPct = Math.max(8, (stage.count / maxVal) * 100);
          const prev = idx > 0 ? stages[idx - 1].count : stage.count;
          const stepRate = idx === 0 ? 100 : ((stage.count / prev) * 100).toFixed(1);
          const isHov = hovered === idx;

          return (
            <div
              key={stage.label}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              className={`rounded-xl p-2 -mx-2 transition-colors ${
                isHov ? "bg-bg-hover/70" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[12px] mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[10px] font-mono text-text-dim w-4">
                    0{idx + 1}
                  </span>
                  <span className="font-medium text-text-main truncate">{stage.label}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 tabular-nums">
                  {idx > 0 && (
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-bg-input border border-border-card text-text-sub">
                      {stepRate}% step
                    </span>
                  )}
                  <span className="font-mono font-semibold text-text-main">
                    {stage.count.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="h-2.5 w-full rounded-full bg-bg-input border border-border-card/50 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${widthPct}%`,
                    background: stage.color || "var(--chart-1)",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   5. RetentionCohortCard
   SaaS Monthly Cohort Retention Heatmap Matrix
   ───────────────────────────────────────────────────────────────────────────── */
export function RetentionCohortCard({
  title = "Repeat Buyer Retention",
  subtitle = "Monthly customer repurchase rate by first-order cohort",
  badge = "41.8% Repeat",
  cohorts = [],
}) {
  const [hoveredCell, setHoveredCell] = useState(null);
  const [query, setQuery] = useState("");
  const periods = ["M0", "M1", "M2", "M3", "M4", "M5"];
  const filteredCohorts = cohorts.filter((row) =>
    row.month.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <Card
      title={title}
      subtitle={subtitle}
      badge={badge}
      icon={icons.layers}
      padding="md"
      className="h-full flex flex-col"
      bodyClassName="flex-1 flex flex-col justify-between gap-4"
    >
      <div className="flex justify-end">
        <SearchInput
          value={query}
          onChange={(value) => {
            setQuery(value);
            setHoveredCell(null);
          }}
          placeholder="Search cohorts…"
          ariaLabel="Search cohorts"
          className="w-full sm:w-48"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-separate border-spacing-1.5">
          <thead>
            <tr>
              <th className="text-[11px] font-semibold text-text-sub uppercase tracking-wider pb-1 pr-2">
                Cohort
              </th>
              <th className="text-[11px] font-semibold text-text-sub uppercase tracking-wider pb-1 pr-2">
                Buyers
              </th>
              {periods.map((p) => (
                <th
                  key={p}
                  className="text-[11px] font-semibold text-text-sub text-center uppercase tracking-wider pb-1"
                >
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredCohorts.length === 0 ? (
              <tr>
                <td colSpan={2 + periods.length} className="py-8 text-center text-[12px] text-text-dim">
                  {query ? `No cohorts match "${query}"` : "No cohort data available."}
                </td>
              </tr>
            ) : filteredCohorts.map((row) => (
              <tr key={row.month}>
                <td className="text-[12px] font-semibold text-text-main whitespace-nowrap pr-2">
                  {row.month}
                </td>
                <td className="text-[12px] font-mono text-text-sub whitespace-nowrap pr-2 tabular-nums">
                  {row.size}
                </td>
                {periods.map((p, idx) => {
                  const val = row.values[idx];
                  if (val === null || val === undefined) {
                    return (
                      <td key={p} className="text-center">
                        <div className="h-9 rounded-lg bg-bg-input/40 border border-dashed border-border-main/50 flex items-center justify-center text-[11px] text-text-dim">
                          —
                        </div>
                      </td>
                    );
                  }
                  const alpha = Math.max(14, Math.min(92, Math.round(val * 0.85)));
                  const isHov =
                    hoveredCell?.month === row.month && hoveredCell?.period === p;
                  return (
                    <td key={p} className="text-center">
                      <div
                        onMouseEnter={() =>
                          setHoveredCell({ month: row.month, period: p, val, size: row.size })
                        }
                        onMouseLeave={() => setHoveredCell(null)}
                        style={{
                          background: `color-mix(in srgb, var(--accent) ${alpha}%, transparent)`,
                        }}
                        className={`h-9 min-w-[44px] rounded-lg flex items-center justify-center text-[11px] font-mono font-semibold tabular-nums transition-transform duration-150 cursor-default ${
                          val >= 65 ? "text-accent-foreground" : "text-text-main"
                        } ${isHov ? "scale-105 ring-2 ring-accent" : ""}`}
                      >
                        {val}%
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 pt-2 border-t border-border-card">
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: "30-Day Repurchase", val: "44.2%" },
            { label: "Avg Orders / Buyer", val: "2.7×" },
            { label: "VIP Retention (M5)", val: "77.0%" },
          ].map((k) => (
            <div key={k.label} className="bg-bg-input/70 border border-border-card rounded-xl px-3 py-2">
              <p className="text-[10px] uppercase tracking-wider text-text-dim">{k.label}</p>
              <p className="text-[14px] font-mono font-semibold text-text-main mt-0.5 tabular-nums">{k.val}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between gap-2 text-[11px] text-text-sub flex-wrap">
          <span>
            {hoveredCell
              ? `${hoveredCell.month} · ${hoveredCell.period}: ${Math.round(
                  (hoveredCell.val / 100) * hoveredCell.size
                )} of ${hoveredCell.size} customers reordered (${hoveredCell.val}%)`
              : "Hover any cohort cell to inspect repeat customer counts"}
          </span>
          <span className="inline-flex items-center gap-1.5 text-success font-medium">
            <Icon path={icons.trendingUp} className="w-3.5 h-3.5" /> +4.2% vs Q2 benchmark
          </span>
        </div>
      </div>
    </Card>
  );
}
