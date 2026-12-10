import { useId } from "react";
import { Icon, icons } from "./Icon";

/* ── Common Card Primitives ── */
const CARD_VARIANTS = {
  default: "bg-bg-card border-border-card shadow-[var(--shadow-card)]",
  elevated: "bg-bg-card border-border-card shadow-[var(--shadow-card)]",
  subtle: "bg-bg-input border-border-card",
  danger: "bg-bg-card border-danger/35 shadow-[var(--shadow-card)]",
  accent: "bg-bg-card border-accent/35 shadow-[var(--shadow-card)]",
};

const CARD_PADDING = {
  none: "",
  sm: "p-4",
  md: "p-5",
  lg: "p-6",
};

export function CardHeader({
  title,
  subtitle,
  icon,
  badge,
  actions,
  className = "",
  bordered = true,
}) {
  if (!title && !subtitle && !actions && !icon && !badge) return null;
  return (
    <div
      className={`flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 px-5 py-4 ${
        bordered ? "border-b border-border-main" : ""
      } ${className}`}
    >
      <div className="flex items-start gap-3 min-w-0 shrink-0">
        {icon && (
          <div className="w-9 h-9 rounded-xl bg-bg-input text-text-main border border-border-card flex items-center justify-center shrink-0 mt-0.5">
            <Icon path={icon} className="w-4 h-4" />
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {title && (
              <h2 className="text-[13.5px] font-semibold font-display text-text-main whitespace-nowrap">
                {title}
              </h2>
            )}
            {badge && (
              <span className="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent-light text-accent border border-accent/25 tabular-nums whitespace-nowrap">
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[11.5px] text-text-sub mt-0.5 leading-snug">{subtitle}</p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 min-w-0 lg:justify-end">{actions}</div>
      )}
    </div>
  );
}

export function CardBody({ children, padding = "md", className = "" }) {
  return (
    <div className={`${CARD_PADDING[padding] ?? CARD_PADDING.md} ${className}`}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = "" }) {
  return (
    <div className={`px-5 py-3.5 border-t border-border-main bg-bg-input/60 ${className}`}>
      {children}
    </div>
  );
}

/**
 * Flexible common Card component supporting declarative props (title, subtitle,
 * icon, badge, actions, footer) or free-form composition with CardHeader/CardBody/CardFooter.
 */
export function Card({
  title,
  subtitle,
  icon,
  badge,
  actions,
  footer,
  variant = "default",
  padding = "md",
  hoverable = false,
  borderedHeader = true,
  className = "",
  headerClassName = "",
  bodyClassName = "",
  onClick,
  children,
}) {
  const hasHeader = Boolean(title || subtitle || icon || badge || actions);
  const variantCls = CARD_VARIANTS[variant] || CARD_VARIANTS.default;

  return (
    <section
      onClick={onClick}
      className={`border rounded-2xl overflow-hidden transition-all duration-200 ${variantCls} ${
        hoverable || onClick ? "surface-card-interactive hover:-translate-y-0.5" : ""
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      {hasHeader && (
        <CardHeader
          title={title}
          subtitle={subtitle}
          icon={icon}
          badge={badge}
          actions={actions}
          bordered={borderedHeader}
          className={headerClassName}
        />
      )}
      {padding === "none" ? (
        children
      ) : (
        <CardBody padding={padding} className={bodyClassName}>
          {children}
        </CardBody>
      )}
      {footer && (
        typeof footer === "string" ? (
          <CardFooter>{footer}</CardFooter>
        ) : (
          footer
        )
      )}
    </section>
  );
}

/* ── Smooth SVG Sparkline ── */
export function Sparkline({
  data = [],
  color = "var(--chart-1)",
  height = 30,
  className = "",
}) {
  const uid = useId().replace(/:/g, "");
  if (!data || data.length < 2) return null;

  const w = 120;
  const h = height;
  const padY = 5;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;

  const pts = data.map((v, i) => ({
    x: (i / (data.length - 1)) * w,
    y: h - padY - ((v - min) / span) * (h - padY * 2),
  }));

  let linePath = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const cx = ((prev.x + curr.x) / 2).toFixed(2);
    linePath += ` C ${cx} ${prev.y.toFixed(2)}, ${cx} ${curr.y.toFixed(2)}, ${curr.x.toFixed(2)} ${curr.y.toFixed(2)}`;
  }
  const areaPath = `${linePath} L ${w} ${h} L 0 ${h} Z`;
  const last = pts[pts.length - 1];

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className={`w-full overflow-visible ${className}`}
      style={{ height }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`spark-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.16" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#spark-${uid})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r="3" fill={color} stroke="var(--bg-card)" strokeWidth="1.5" />
    </svg>
  );
}

/* ── Production Metric / KPI Card ── */
export function MetricCard({
  label,
  value,
  sub,
  delta,
  up,
  icon,
  accent = "var(--chart-1)",
  spark,
  progress,
  badge,
  tone = "default",
  onClick,
  className = "",
}) {
  const sparkColor = up === false ? "var(--status-danger)" : accent;
  const toneBorder =
    tone === "danger"
      ? "border-danger/35"
      : tone === "warning"
      ? "border-warning/35"
      : tone === "success"
      ? "border-success/35"
      : "border-border-card";

  return (
    <div
      onClick={onClick}
      className={`overview-metric-card bg-bg-card border ${toneBorder} shadow-[var(--shadow-card)] surface-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-3 transition-all duration-200 relative overflow-hidden ${
        onClick ? "cursor-pointer hover:-translate-y-0.5" : ""
      } ${className}`}
      style={{ "--metric-accent": accent }}
    >
      {/* Top row: Icon + Delta / Badge */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {icon ? (
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border border-border-card"
              style={{
                background: "color-mix(in srgb, var(--metric-accent) 9%, white)",
                color: accent,
                borderColor: "color-mix(in srgb, var(--metric-accent) 22%, white)",
              }}
            >
              <Icon path={icon} className="w-[18px] h-[18px]" />
            </div>
          ) : (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-text-sub truncate">
              {label}
            </span>
          )}
        </div>

        {delta !== undefined ? (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 tabular-nums ${
              up
                ? "text-success bg-success/10 border-success/25"
                : "text-danger bg-danger/10 border-danger/25"
            }`}
          >
            <Icon path={up ? icons.trendingUp : icons.trendingDown} className="w-3 h-3" />
            {up ? "+" : "-"}
            {Math.abs(delta)}%
          </span>
        ) : badge ? (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-bg-input text-text-sub border border-border-card shrink-0">
            {badge}
          </span>
        ) : null}
      </div>

      {/* Main Metric */}
      <div>
        {icon && <p className="text-[11.5px] text-text-sub font-medium">{label}</p>}
        <p className="text-[22px] sm:text-[24px] leading-tight font-bold text-text-main font-display mt-1 tabular-nums tracking-tight">
          {value}
        </p>
        {sub && <p className="text-[11px] text-text-dim mt-1">{sub}</p>}
      </div>

      {/* Optional Sparkline */}
      {spark && spark.length > 1 && (
        <div className="pt-2 border-t border-slate-100">
          <Sparkline data={spark} color={sparkColor} height={28} />
        </div>
      )}

      {/* Optional Goal / Progress bar */}
      {progress && (
        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-text-sub">{progress.label}</span>
            <span className="font-semibold text-text-main tabular-nums">
              {Math.round((progress.value / (progress.max || 1)) * 100)}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-bg-input border border-border-card overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, (progress.value / (progress.max || 1)) * 100)}%`,
                background: accent,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
