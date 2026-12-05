import { useState, useMemo, useRef, useEffect } from "react";
import { Icon, icons } from "./Icon";
import { Card, CardFooter } from "./Card";
import { SearchInput } from "./UI";

/* ── Pagination helper ── */
export function usePagination(data, initialPageSize = 10) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginated = useMemo(
    () => data.slice((safePage - 1) * pageSize, safePage * pageSize),
    [data, safePage, pageSize]
  );

  const changePageSize = (nextSize) => {
    setPageSize(nextSize);
    setPage(1);
  };

  return {
    page: safePage,
    setPage,
    pageSize,
    setPageSize: changePageSize,
    totalPages,
    paginated,
  };
}

/* ── CSV Export Helper ── */
function exportRowsToCsv(columns, rows, filename = "export.csv") {
  const exportable = columns.filter((c) => c.key !== "_a" && c.label);
  const escape = (val) => {
    const str = String(val ?? "");
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const header = exportable.map((c) => escape(c.label)).join(",");
  const body = rows.map((row) =>
    exportable
      .map((c) => {
        const raw = c.exportValue ? c.exportValue(row) : row[c.key];
        return escape(raw);
      })
      .join(",")
  );
  const blob = new Blob([[header, ...body].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* ── Indeterminate Checkbox ── */
function SelectCheckbox({ checked, indeterminate = false, onChange, ariaLabel }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = Boolean(indeterminate && !checked);
    }
  }, [indeterminate, checked]);

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      aria-label={ariaLabel}
      className="accent-accent w-3.5 h-3.5 rounded cursor-pointer align-middle"
    />
  );
}

/* ── Column Visibility Popover ── */
function ColumnToggleMenu({ columns, hiddenKeys, onToggle }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const toggleable = columns.filter((c) => c.label && c.hideable !== false);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (toggleable.length === 0) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Toggle columns"
        className="inline-flex items-center gap-1.5 bg-bg-card border border-border-card rounded-xl px-2.5 py-1.5 text-[11.5px] font-medium text-text-main hover:bg-bg-hover transition-colors cursor-pointer"
      >
        <Icon path={icons.columns} className="w-3.5 h-3.5 text-text-sub" />
        <span className="hidden sm:inline">Columns</span>
      </button>
      {open && (
        <div
          className="absolute right-0 top-full mt-1.5 w-48 bg-bg-card border border-border-card rounded-xl shadow-lg z-40 p-2 space-y-0.5"
          style={{ animation: "menuIn 0.12s ease" }}
        >
          <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-text-sub">
            Visible Columns
          </p>
          {toggleable.map((col) => {
            const visible = !hiddenKeys.includes(col.key);
            return (
              <label
                key={col.key}
                className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-bg-hover text-[12px] text-text-main cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={visible}
                  onChange={() => onToggle(col.key)}
                  className="accent-accent w-3.5 h-3.5 cursor-pointer"
                />
                <span className="truncate">{col.label}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── Core Sortable Table ── */
export function Table({
  columns,
  data,
  emptyText = "No data found.",
  onResetFilters,
  selectable = false,
  selected = [],
  onSelect,
  onSelectAll,
  rowKey = (_r, i) => i,
  onRowClick,
  density = "comfortable",
  loading = false,
  hiddenColumns = [],
  stickyHeader = false,
  defaultSort = null,
}) {
  const [sortKey, setSortKey] = useState(defaultSort?.key ?? null);
  const [sortDir, setSortDir] = useState(defaultSort?.dir ?? "asc");

  const visibleColumns = useMemo(
    () => columns.filter((col) => !hiddenColumns.includes(col.key)),
    [columns, hiddenColumns]
  );

  const sorted = useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => c.key === sortKey);
    return [...data].sort((a, b) => {
      const av = col?.sortValue ? col.sortValue(a) : a[sortKey];
      const bv = col?.sortValue ? col.sortValue(b) : b[sortKey];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [data, columns, sortKey, sortDir]);

  const toggleSort = (col) => {
    const isSortable = col.sortable !== false && Boolean(col.label);
    if (!isSortable) return;
    if (sortKey === col.key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(col.key);
      setSortDir("asc");
    }
  };

  const rowKeys = useMemo(() => data.map((r, i) => rowKey(r, i)), [data, rowKey]);
  const selectedInViewCount = rowKeys.filter((k) => selected.includes(k)).length;
  const allSelected = data.length > 0 && selectedInViewCount === data.length;
  const someSelected = selectedInViewCount > 0 && !allSelected;

  const cellPad = density === "compact" ? "px-4 py-2" : "px-4 py-3";
  const headPad = density === "compact" ? "px-4 py-2" : "px-4 py-2.5";

  const alignCls = (align) =>
    align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";
  const flexAlignCls = (align) =>
    align === "right" ? "justify-end" : align === "center" ? "justify-center" : "justify-start";

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead className={stickyHeader ? "sticky top-0 z-10 bg-bg-input/95 backdrop-blur-sm" : "bg-bg-input/70"}>
          <tr className="border-b border-border-main">
            {selectable && (
              <th className={`w-10 ${headPad}`}>
                <SelectCheckbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  ariaLabel="Select all rows"
                  onChange={() => onSelectAll?.(allSelected ? [] : rowKeys)}
                />
              </th>
            )}
            {visibleColumns.map((col) => {
              const isSortable = col.sortable !== false && Boolean(col.label);
              const isSorted = sortKey === col.key;
              return (
                <th
                  key={col.key}
                  style={col.width ? { width: col.width } : undefined}
                  onClick={() => toggleSort(col)}
                  className={`${headPad} text-[10.5px] font-semibold uppercase tracking-wider text-text-sub select-none whitespace-nowrap ${alignCls(col.align)} ${col.className || ""} ${
                    isSortable ? "cursor-pointer hover:text-text-main transition-colors" : ""
                  }`}
                >
                  <div className={`flex items-center gap-1.5 ${flexAlignCls(col.align)}`}>
                    <span>{col.label}</span>
                    {isSortable && (
                      <span className={`transition-opacity ${isSorted ? "opacity-100 text-accent" : "opacity-45"}`}>
                        <Icon
                          path={isSorted && sortDir === "asc" ? icons.chevronUp : icons.chevronDown}
                          className="w-3 h-3"
                        />
                      </span>
                    )}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 5 }).map((_, idx) => (
              <tr key={`skeleton-${idx}`} className="border-b border-border-main/60">
                {selectable && (
                  <td className={cellPad}>
                    <div className="w-3.5 h-3.5 rounded bg-bg-hover animate-pulse" />
                  </td>
                )}
                {visibleColumns.map((col) => (
                  <td key={col.key} className={`${cellPad} ${col.className || ""}`}>
                    <div className="h-4 rounded-md bg-bg-hover animate-pulse w-3/4" />
                  </td>
                ))}
              </tr>
            ))
          ) : sorted.length === 0 ? (
            <tr>
              <td
                colSpan={visibleColumns.length + (selectable ? 1 : 0)}
                className="px-4 py-14 text-center"
              >
                <div className="flex flex-col items-center gap-2.5 text-text-sub max-w-xs mx-auto">
                  <div className="w-10 h-10 rounded-xl bg-bg-input border border-border-card flex items-center justify-center">
                    <Icon path={icons.filter} className="w-5 h-5" />
                  </div>
                  <p className="text-[12.5px] text-text-sub">{emptyText}</p>
                  {onResetFilters && (
                    <button
                      type="button"
                      onClick={onResetFilters}
                      className="text-[12px] font-semibold text-accent hover:underline cursor-pointer"
                    >
                      Reset filters
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ) : (
            sorted.map((row, rowIdx) => {
              const key = rowKey(row, rowIdx);
              const isSelected = selected.includes(key);
              return (
                <tr
                  key={key}
                  onClick={() => onRowClick?.(row)}
                  className={`border-b border-border-main/60 last:border-b-0 transition-colors duration-150 group
                    ${onRowClick ? "cursor-pointer" : ""}
                    ${isSelected ? "bg-accent-light shadow-[inset_3px_0_0_var(--accent)]" : "hover:bg-bg-hover"}`}
                >
                  {selectable && (
                    <td className={`w-10 ${cellPad}`} onClick={(e) => e.stopPropagation()}>
                      <SelectCheckbox
                        checked={isSelected}
                        ariaLabel={`Select row ${key}`}
                        onChange={() => {
                          const next = isSelected
                            ? selected.filter((s) => s !== key)
                            : [...selected, key];
                          onSelect?.(next);
                        }}
                      />
                    </td>
                  )}
                  {visibleColumns.map((col) => (
                    <td
                      key={col.key}
                      className={`${cellPad} text-[12.5px] text-text-main whitespace-nowrap ${alignCls(col.align)} ${col.cellClassName || ""}`}
                    >
                      {col.render ? col.render(row, rowIdx) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ── Pagination Bar ── */
export function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  setPage,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 30, 40, 50],
}) {
  const start = total === 0 ? 0 : Math.min((page - 1) * pageSize + 1, total);
  const end = Math.min(page * pageSize, total);

  const pages = useMemo(() => {
    const arr = [];
    const delta = 1;
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= page - delta && i <= page + delta)) arr.push(i);
      else if (arr[arr.length - 1] !== "…") arr.push("…");
    }
    return arr;
  }, [page, totalPages]);

  return (
    <CardFooter className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3 flex-wrap">
        <p className="text-[12px] text-text-sub tabular-nums">
          Showing <span className="text-text-main font-semibold">{start}–{end}</span> of{" "}
          <span className="text-text-main font-semibold">{total}</span>
        </p>
        {onPageSizeChange && (
          <label className="inline-flex items-center gap-1.5 text-[12px] text-text-sub">
            <span>Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Rows per page"
              className="bg-bg-card border border-border-card rounded-lg px-2 py-1 text-[12px] text-text-main outline-none cursor-pointer"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="flex items-center gap-1">
        <PgBtn
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          icon={icons.chevronLeft}
          ariaLabel="Previous page"
        />
        {pages.map((p, i) =>
          p === "…" ? (
            <span key={`e${i}`} className="px-2 py-1 text-[12px] text-text-dim">
              …
            </span>
          ) : (
            <button
              type="button"
              key={p}
              onClick={() => setPage(p)}
              className={`min-w-[30px] h-7 px-2 rounded-lg text-[12px] font-medium tabular-nums transition-colors cursor-pointer ${
                page === p
                  ? "bg-accent text-accent-foreground font-bold shadow-xs"
                  : "text-text-muted hover:bg-bg-hover hover:text-text-main"
              }`}
            >
              {p}
            </button>
          )
        )}
        <PgBtn
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          icon={icons.chevronRight}
          ariaLabel="Next page"
        />
      </div>
    </CardFooter>
  );
}

function PgBtn({ onClick, disabled, icon, ariaLabel }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className="w-7 h-7 flex items-center justify-center rounded-lg text-text-muted hover:bg-bg-hover hover:text-text-main disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
    >
      <Icon path={icon} className="w-3.5 h-3.5" />
    </button>
  );
}

/* ── Card wrapper for tables ── */
export function TableCard({
  title,
  subtitle,
  icon,
  badge,
  toolbar,
  footer,
  children,
  className = "",
}) {
  return (
    <Card
      title={title}
      subtitle={subtitle}
      icon={icon}
      badge={badge}
      actions={toolbar}
      footer={footer}
      padding="none"
      className={className}
    >
      {children}
    </Card>
  );
}

/**
 * Production all-in-one DataTable combining Card header, search, filters,
 * column visibility, density toggle, CSV export, bulk selection bar,
 * sortable Table, and Pagination.
 */
export function DataTable({
  title,
  subtitle,
  icon,
  badge,
  columns,
  data,
  rowKey = (_r, i) => i,
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search…",
  filters,
  toolbarExtra,
  selectable = false,
  selected = [],
  onSelect,
  onSelectAll,
  bulkActions,
  onRowClick,
  emptyText = "No matching records found.",
  onResetFilters,
  enablePagination = true,
  initialPageSize = 10,
  pageSizeOptions = [10, 20, 30, 40, 50],
  enableColumnVisibility = true,
  enableDensityToggle = true,
  enableExport = true,
  exportFilename = "table-export.csv",
  onExport,
  loading = false,
  footerExtra,
  defaultSort = null,
  className = "",
}) {
  const [density, setDensity] = useState("comfortable");
  const [hiddenCols, setHiddenCols] = useState(() =>
    columns.filter((c) => c.hiddenByDefault).map((c) => c.key)
  );

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    paginated,
  } = usePagination(data, initialPageSize);

  const rowsToDisplay = enablePagination ? paginated : data;

  const toggleColumn = (key) => {
    setHiddenCols((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleExport = () => {
    const visibleCols = columns.filter((c) => !hiddenCols.includes(c.key));
    const exportData =
      selected.length > 0
        ? data.filter((r, i) => selected.includes(rowKey(r, i)))
        : data;
    exportRowsToCsv(visibleCols, exportData, exportFilename);
    onExport?.(exportData.length);
  };

  const searchAndFilters = (
    <>
      {onSearchChange !== undefined && (
        <SearchInput
          value={searchQuery}
          onChange={(val) => {
            onSearchChange(val);
            setPage(1);
          }}
          placeholder={searchPlaceholder}
          className="w-full sm:w-64 shrink-0"
        />
      )}
      {filters}
      {toolbarExtra}
    </>
  );

  const tableActions = (
    <>
      {enableColumnVisibility && (
        <ColumnToggleMenu
          columns={columns}
          hiddenKeys={hiddenCols}
          onToggle={toggleColumn}
        />
      )}
      {enableDensityToggle && (
        <button
          type="button"
          onClick={() => setDensity((d) => (d === "comfortable" ? "compact" : "comfortable"))}
          title={`Switch to ${density === "comfortable" ? "compact" : "comfortable"} density`}
          className="inline-flex items-center gap-1.5 bg-bg-card border border-border-card rounded-xl px-2.5 py-1.5 text-[11.5px] font-medium text-text-main hover:bg-bg-hover transition-colors cursor-pointer"
        >
          <Icon path={icons.sliders} className="w-3.5 h-3.5 text-text-sub" />
          <span className="hidden md:inline capitalize">{density}</span>
        </button>
      )}
      {enableExport && data.length > 0 && (
        <button
          type="button"
          onClick={handleExport}
          title="Export visible rows to CSV"
          className="inline-flex items-center gap-1.5 bg-bg-card border border-border-card rounded-xl px-2.5 py-1.5 text-[11.5px] font-medium text-text-main hover:bg-bg-hover transition-colors cursor-pointer"
        >
          <Icon path={icons.download} className="w-3.5 h-3.5 text-text-sub" />
          <span className="hidden md:inline">CSV</span>
        </button>
      )}
    </>
  );

  return (
    <Card
      title={title}
      subtitle={subtitle}
      icon={icon}
      badge={badge}
      padding="none"
      className={className}
      footer={
        enablePagination ? (
          <Pagination
            page={page}
            totalPages={totalPages}
            total={data.length}
            pageSize={pageSize}
            setPage={setPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={pageSizeOptions}
          />
        ) : (
          footerExtra
        )
      }
    >
      <div className="flex flex-col gap-3 border-b border-border-main px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {searchAndFilters}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
          {tableActions}
        </div>
      </div>

      {/* Contextual Bulk Selection Strip */}
      {selectable && selected.length > 0 && (
        <div className="flex items-center justify-between gap-3 px-5 py-2.5 bg-bg-input border-b border-border-main text-[12px]">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md bg-accent text-accent-foreground font-bold text-[11px] tabular-nums">
              {selected.length}
            </span>
            <span className="font-medium text-text-main">
              {selected.length === 1 ? "row selected" : "rows selected"}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {bulkActions}
            <button
              type="button"
              onClick={() => onSelectAll?.([])}
              className="text-text-sub hover:text-text-main font-medium px-2 py-1 rounded-lg hover:bg-bg-hover transition-colors cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      <Table
        columns={columns}
        data={rowsToDisplay}
        rowKey={rowKey}
        selectable={selectable}
        selected={selected}
        onSelect={onSelect}
        onSelectAll={onSelectAll}
        onRowClick={onRowClick}
        emptyText={emptyText}
        onResetFilters={onResetFilters}
        density={density}
        loading={loading}
        hiddenColumns={hiddenCols}
        defaultSort={defaultSort}
      />
    </Card>
  );
}
