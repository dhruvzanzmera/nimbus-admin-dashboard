import { useState, useEffect, useRef } from "react";
import { Icon, icons } from "./Icon";

/* ── Button System ── */
const BUTTON_VARIANTS = {
  primary:
    "bg-[#1E293B] text-[#FFFFFF] font-semibold shadow-xs hover:bg-[#1E293B]/90",
  secondary:
    "bg-[#FFFFFF] border border-[#CBD5E1] text-[#1E293B] font-medium shadow-xs hover:bg-[#F5F6F8]",
  outline:
    "bg-[#FFFFFF] border border-[#2563EB] text-[#2563EB] font-semibold hover:bg-[#2563EB]/8",
  ghost:
    "bg-transparent border border-transparent text-[#64748B] font-medium hover:text-[#1E293B] hover:bg-[#F5F6F8]",
  danger:
    "bg-[#DC2626]/10 border border-[#DC2626]/25 text-[#DC2626] font-semibold hover:bg-[#DC2626]/15",
};

const BUTTON_SIZES = {
  xs: "text-[11px] px-2.5 py-1 rounded-lg gap-1.5",
  sm: "text-[11.5px] px-3 py-1.5 rounded-xl gap-1.5",
  md: "text-[12px] px-3.5 py-2 rounded-xl gap-1.5",
  lg: "text-[13px] px-4 py-2 rounded-xl gap-2",
};

export function Button({
  variant = "primary",
  size = "md",
  icon,
  children,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center transition-all duration-150 cursor-pointer active:scale-[0.985] disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap ${
        BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary
      } ${BUTTON_SIZES[size] || BUTTON_SIZES.md} ${className}`}
      {...props}
    >
      {icon && <Icon path={icon} className={size === "xs" ? "w-3.5 h-3.5 shrink-0" : "w-4 h-4 shrink-0"} />}
      {children}
    </button>
  );
}

/* ── Executive Page Header ── */
export function PageHeader({ eyebrow, title, subtitle, badge, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-0.5">
      <div className="min-w-0">
        {eyebrow && (
          <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
            <span>{eyebrow}</span>
          </div>
        )}
        <div className="flex items-center gap-2 flex-wrap">
          <h1 className="text-[18px] sm:text-[20px] font-bold font-display text-[#1E293B] leading-tight">
            {title}
          </h1>
          {badge && (
            <span className="inline-flex items-center text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/25">
              {badge}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-[12px] text-[#64748B] mt-0.5 leading-relaxed">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2 flex-wrap shrink-0">{actions}</div>
      )}
    </div>
  );
}

/* ── Minimalist Avatar (Strict Palette, No Gradients) ── */
const AVATAR_TONES = [
  "bg-[#1E293B] text-[#FFFFFF]",
  "bg-[#2563EB]/12 text-[#2563EB] border border-[#2563EB]/25",
  "bg-[#16A34A]/12 text-[#16A34A] border border-[#16A34A]/25",
  "bg-[#D97706]/12 text-[#D97706] border border-[#D97706]/25",
  "bg-[#F5F6F8] text-[#1E293B] border border-[#CBD5E1]",
];

export function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function Avatar({ name = "", initials, size = "md", className = "" }) {
  const text = initials || getInitials(name);
  const hash = [...(name || text)].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const tone = AVATAR_TONES[hash % AVATAR_TONES.length];
  const sizes = {
    xs: "w-6 h-6 text-[9px]",
    sm: "w-7 h-7 text-[10px]",
    md: "w-8 h-8 text-[11px]",
    lg: "w-10 h-10 text-[12px]",
    xl: "w-14 h-14 text-lg",
  };
  return (
    <div
      className={`rounded-full ${tone} flex items-center justify-center font-bold shrink-0 select-none ${sizes[size] || sizes.md} ${className}`}
    >
      {text}
    </div>
  );
}

/* ── Search Input ── */
export function SearchInput({ value, onChange, placeholder = "Search…", className = "", ariaLabel = "Search" }) {
  return (
    <div className={`flex items-center gap-2 bg-[#F5F6F8] border border-[#CBD5E1] rounded-xl px-3 py-1.5 focus-within:bg-[#FFFFFF] focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/15 transition-all ${className}`}>
      <Icon path={icons.search} className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="bg-transparent outline-none text-[12px] text-[#1E293B] placeholder:text-[#64748B] w-full min-w-0"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="text-[#64748B] hover:text-[#1E293B] transition-colors cursor-pointer"
        >
          <Icon path={icons.x} className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

/* ── Segmented Filter ── */
export function SegmentFilter({ options, value, onChange, className = "" }) {
  return (
    <div className={`inline-flex items-center bg-[#F5F6F8] border border-[#CBD5E1] rounded-xl p-0.5 gap-0.5 overflow-x-auto no-scrollbar max-w-full ${className}`}>
      {options.map((opt) => {
        const val = opt.value ?? opt;
        const label = opt.label ?? opt;
        const active = val === value;
        return (
          <button
            type="button"
            key={val}
            onClick={() => onChange(val)}
            className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium capitalize transition-all whitespace-nowrap cursor-pointer ${
              active
                ? "bg-[#FFFFFF] text-[#1E293B] font-semibold shadow-xs border border-[#CBD5E1]"
                : "text-[#64748B] hover:text-[#1E293B] border border-transparent"
            }`}
          >
            {label}
            {opt.count !== undefined && (
              <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-md tabular-nums ${active ? "bg-[#2563EB]/10 text-[#2563EB] font-semibold" : "text-[#64748B]"}`}>
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ── Toggle Switch ── */
export function Toggle({ on, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className="relative w-11 h-6 rounded-full transition-colors duration-200 cursor-pointer shrink-0 border border-[#CBD5E1]"
      style={{ background: on ? "#1E293B" : "#CBD5E1" }}
    >
      <span
        className="absolute top-0.5 left-0 rounded-full bg-[#FFFFFF] shadow-xs transition-transform duration-200"
        style={{
          width: "18px",
          height: "18px",
          transform: on ? "translateX(22px)" : "translateX(2px)",
        }}
      />
    </button>
  );
}

/* ── Modal ── */
export function Modal({ open, onClose, title, subtitle, children, footer, size = "md" }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  const sizes = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-4xl" };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose} role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#1E293B]/35 backdrop-blur-[2px]" />
      <div
        className={`relative w-full ${sizes[size] || sizes.md} bg-[#FFFFFF] border border-[#CBD5E1] rounded-2xl shadow-xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
        style={{ animation: "modalIn 0.18s cubic-bezier(0.22, 1, 0.36, 1)" }}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#CBD5E1] bg-[#F5F6F8]">
          <div>
            <h3 className="text-[14px] font-semibold text-[#1E293B] font-display">{title}</h3>
            {subtitle && <p className="text-[12px] text-[#64748B] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-7 h-7 flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#1E293B] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <Icon path={icons.x} className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5 max-h-[75vh] overflow-y-auto">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-[#CBD5E1] bg-[#F5F6F8] flex items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Dropdown Menu ── */
export function DropdownMenu({ trigger, items, align = "right" }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="relative inline-block text-left"
      onClick={(e) => e.stopPropagation()}
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
      >
        {trigger}
      </div>
      {open && (
        <div
          className={`absolute ${align === "left" ? "left-0" : "right-0"} top-full mt-1.5 w-48 bg-[#FFFFFF] border border-[#CBD5E1] rounded-xl shadow-lg z-40 py-1.5 overflow-hidden`}
          style={{ animation: "menuIn 0.14s ease" }}
        >
          {items.map((item, i) =>
            item === "---" ? (
              <div key={`sep-${i}`} className="h-px bg-[#CBD5E1]/70 my-1" />
            ) : (
              <button
                type="button"
                key={item.label || i}
                disabled={item.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  item.onClick?.();
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-[12.5px] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  item.danger
                    ? "text-[#DC2626] hover:bg-[#DC2626]/10"
                    : "text-[#1E293B] hover:bg-[#F5F6F8]"
                }`}
              >
                {item.icon && <Icon path={item.icon} className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">{item.label}</span>
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}

/* ── Toast ── */
export function Toast({ toasts }) {
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-[12.5px] font-medium pointer-events-auto transition-all duration-200 bg-[#FFFFFF]
            ${
              t.type === "success"
                ? "border-[#16A34A]/35 text-[#16A34A]"
                : t.type === "error"
                ? "border-[#DC2626]/35 text-[#DC2626]"
                : "border-[#CBD5E1] text-[#1E293B]"
            }`}
          style={{ animation: "slideInRight 0.2s ease" }}
        >
          <Icon
            path={t.type === "success" ? icons.checkCircle : t.type === "error" ? icons.xCircle : icons.info}
            className="w-4 h-4 shrink-0"
          />
          {t.message}
        </div>
      ))}
    </div>
  );
}

export function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = (message, type = "default") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  };
  return { toasts, show };
}
