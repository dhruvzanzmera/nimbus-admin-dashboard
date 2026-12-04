import { useState, useMemo } from "react";
import { Icon, icons, StatusBadge } from "../components/Icon";
import { MetricCard } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { Button, PageHeader, SegmentFilter, Modal, DropdownMenu, useToast, Toast } from "../components/UI";

const INITIAL_REPORTS = [
  { id: "RPT-0021", name: "Monthly Sales & Tax Summary",     type: "Sales",      generated: "Aug 21, 2024", size: "2.4 MB", status: "published", author: "Store Bot",    pages: 12 },
  { id: "RPT-0020", name: "Q3 Customer Cohort & LTV",        type: "Customers",  generated: "Aug 15, 2024", size: "1.8 MB", status: "published", author: "Priya Sharma", pages: 8 },
  { id: "RPT-0019", name: "SKU Return & Refund Analysis",    type: "Returns",    generated: "Aug 10, 2024", size: "3.1 MB", status: "draft",     author: "Omar Haddad",  pages: 20 },
  { id: "RPT-0018", name: "Warehouse & Carrier Cost Audit",  type: "Logistics",  generated: "Aug 5, 2024",  size: "0.9 MB", status: "published", author: "Store Bot",    pages: 5 },
  { id: "RPT-0017", name: "Abandoned Cart Recovery Funnel",  type: "Conversion", generated: "Jul 31, 2024", size: "1.4 MB", status: "published", author: "Daniel Cho",   pages: 9 },
  { id: "RPT-0016", name: "Category Gross Margin Breakdown", type: "Merchandising", generated: "Jul 25, 2024", size: "2.0 MB", status: "draft",  author: "Amara Obi",    pages: 14 },
  { id: "RPT-0015", name: "Holiday Inventory Forecast",      type: "Inventory",  generated: "Jul 20, 2024", size: "4.2 MB", status: "published", author: "Store Bot",    pages: 25 },
  { id: "RPT-0014", name: "PCI & Checkout Gateway Audit",    type: "Security",   generated: "Jun 30, 2024", size: "1.1 MB", status: "published", author: "Ravi Patel",   pages: 7 },
];

export default function Reports() {
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatus] = useState("all");
  const [selected, setSelected] = useState([]);
  const [preview, setPreview] = useState(null);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [genForm, setGenForm] = useState({ name: "", type: "Sales" });
  const { toasts, show } = useToast();

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return reports.filter(
      (r) =>
        (r.name.toLowerCase().includes(q) ||
          r.type.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q)) &&
        (statusFilter === "all" || r.status === statusFilter)
    );
  }, [reports, query, statusFilter]);

  const statusOpts = [
    { value: "all",       label: "All",       count: reports.length },
    { value: "published", label: "Published", count: reports.filter((r) => r.status === "published").length },
    { value: "draft",     label: "Draft",     count: reports.filter((r) => r.status === "draft").length },
  ];

  const handleTogglePublish = (r) => {
    const next = r.status === "published" ? "draft" : "published";
    setReports((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: next } : x)));
    show(`Report ${next === "published" ? "published" : "moved to draft"}!`, "success");
  };

  const handleDuplicate = (r) => {
    const nextId = `RPT-00${22 + reports.length - INITIAL_REPORTS.length}`;
    setReports((prev) => [
      { ...r, id: nextId, name: `${r.name} (Copy)`, status: "draft", generated: "Aug 21, 2024" },
      ...prev,
    ]);
    show(`Duplicated as ${nextId}`, "success");
  };

  const handleDelete = (r) => {
    setReports((prev) => prev.filter((x) => x.id !== r.id));
    setSelected((prev) => prev.filter((id) => id !== r.id));
    show(`${r.name} deleted`, "error");
  };

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!genForm.name.trim()) return;
    const nextId = `RPT-00${22 + reports.length - INITIAL_REPORTS.length}`;
    setReports((prev) => [
      {
        id: nextId,
        name: genForm.name.trim(),
        type: genForm.type,
        generated: "Aug 21, 2024",
        size: "1.6 MB",
        status: "published",
        author: "Riya Jain",
        pages: 10,
      },
      ...prev,
    ]);
    setGenForm({ name: "", type: "Sales" });
    setGenerateOpen(false);
    show(`Report ${nextId} generated!`, "success");
  };

  const cols = [
    {
      key: "name",
      label: "Report",
      sortValue: (r) => r.name,
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent-light border border-accent-border/40 flex items-center justify-center shrink-0">
            <Icon path={icons.file} className="w-4 h-4 text-accent" />
          </div>
          <div>
            <p className="text-[13px] font-semibold text-text-main">{r.name}</p>
            <p className="text-[11px] text-text-dim font-mono">{r.id}</p>
          </div>
        </div>
      ),
    },
    {
      key: "type",
      label: "Department",
      sortValue: (r) => r.type,
      render: (r) => (
        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border text-text-muted bg-bg-hover border-border-card">
          {r.type}
        </span>
      ),
    },
    {
      key: "author",
      label: "Author",
      cellClassName: "text-text-sub text-[12px] hidden md:table-cell",
      className: "hidden md:table-cell",
    },
    {
      key: "generated",
      label: "Generated",
      cellClassName: "text-text-sub text-[12px] hidden sm:table-cell",
      className: "hidden sm:table-cell",
    },
    {
      key: "size",
      label: "Size",
      cellClassName: "text-text-sub text-[12px] hidden lg:table-cell font-mono",
      className: "hidden lg:table-cell",
    },
    {
      key: "pages",
      label: "Pages",
      align: "right",
      sortValue: (r) => r.pages,
      cellClassName: "text-text-muted text-[12px] hidden lg:table-cell font-mono tabular-nums",
      className: "hidden lg:table-cell",
    },
    {
      key: "status",
      label: "Status",
      sortValue: (r) => r.status,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: "_a",
      label: "",
      sortable: false,
      hideable: false,
      align: "right",
      render: (r) => (
        <DropdownMenu
          trigger={
            <button
              type="button"
              aria-label={`Actions for ${r.name}`}
              className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-text-dim hover:text-text-main hover:bg-bg-hover transition-colors cursor-pointer"
            >
              <Icon path={icons.dotsV} className="w-4 h-4" />
            </button>
          }
          items={[
            { label: "Preview", icon: icons.eye, onClick: () => setPreview(r) },
            { label: "Download PDF", icon: icons.download, onClick: () => show(`${r.name} downloaded!`, "success") },
            { label: "Duplicate", icon: icons.copy, onClick: () => handleDuplicate(r) },
            "---",
            {
              label: r.status === "published" ? "Unpublish" : "Publish",
              icon: icons.globe,
              onClick: () => handleTogglePublish(r),
            },
            { label: "Delete", icon: icons.trash, danger: true, onClick: () => handleDelete(r) },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Toast toasts={toasts} />

      {/* Header */}
      <PageHeader
        eyebrow="Store Analytics Archive"
        title="Reports"
        badge={`${reports.length} files`}
        subtitle="Generate and export sales tax summaries, SKU return audits, inventory forecasts, and margin reports."
        actions={
          <Button variant="primary" icon={icons.plus} onClick={() => setGenerateOpen(true)}>
            Generate Report
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Reports"
          value={reports.length}
          sub="store archive"
          icon={icons.file}
          accent="var(--chart-1)"
        />
        <MetricCard
          label="Published"
          value={reports.filter((r) => r.status === "published").length}
          sub="ready for accounting"
          icon={icons.globe}
          accent="var(--chart-3)"
        />
        <MetricCard
          label="Drafts"
          value={reports.filter((r) => r.status === "draft").length}
          sub="pending review"
          icon={icons.edit}
          accent="var(--chart-5)"
        />
        <MetricCard
          label="This Month"
          value={reports.filter((r) => r.generated.includes("Aug")).length}
          sub="generated in August"
          icon={icons.calendar}
          accent="var(--chart-2)"
        />
      </div>

      {/* Common DataTable */}
      <DataTable
        title="All Store Reports"
        subtitle={`${filtered.length} reports found`}
        icon={icons.file}
        columns={cols}
        data={filtered}
        rowKey={(r) => r.id}
        searchQuery={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search reports…"
        filters={<SegmentFilter options={statusOpts} value={statusFilter} onChange={setStatus} />}
        selectable
        selected={selected}
        onSelect={setSelected}
        onSelectAll={setSelected}
        bulkActions={
          <button
            type="button"
            onClick={() => {
              show(`${selected.length} reports downloaded`, "success");
              setSelected([]);
            }}
            className="text-[12px] font-semibold text-accent hover:underline cursor-pointer"
          >
            Download selected
          </button>
        }
        onRowClick={(r) => setPreview(r)}
        emptyText={`No reports match "${query}"`}
        onResetFilters={() => {
          setQuery("");
          setStatus("all");
        }}
        initialPageSize={10}
        pageSizeOptions={[10, 20, 30, 40, 50]}
        exportFilename="nimbus-store-reports.csv"
        onExport={(count) => show(`Exported ${count} report entries`, "success")}
      />

      {/* Preview Modal */}
      <Modal open={!!preview} onClose={() => setPreview(null)} title="Report Preview" size="lg">
        {preview && (
          <div className="space-y-4">
            <div className="flex items-start gap-4 pb-4 border-b border-border-card">
              <div className="w-12 h-12 rounded-xl bg-accent-light border border-accent-border/50 flex items-center justify-center shrink-0">
                <Icon path={icons.file} className="w-6 h-6 text-accent" />
              </div>
              <div className="flex-1">
                <p className="text-[16px] font-bold text-text-main">{preview.name}</p>
                <p className="text-[12px] text-text-dim mt-0.5 font-mono">{preview.id}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border text-text-muted bg-bg-hover border-border-card">
                    {preview.type}
                  </span>
                  <StatusBadge status={preview.status} />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: "Generated", value: preview.generated },
                { label: "Author", value: preview.author },
                { label: "File Size", value: preview.size },
                { label: "Pages", value: `${preview.pages} pages` },
                { label: "Report ID", value: preview.id, mono: true },
              ].map((f) => (
                <div key={f.label} className="bg-bg-input rounded-xl p-3 border border-border-card">
                  <p className="text-[11px] text-text-dim mb-1">{f.label}</p>
                  <p className={`text-[13px] text-text-main font-medium ${f.mono ? "font-mono" : ""}`}>
                    {f.value}
                  </p>
                </div>
              ))}
            </div>
            <div className="bg-bg-input rounded-xl border border-border-card p-6 text-center min-h-[100px] flex items-center justify-center">
              <div className="text-text-dim">
                <Icon path={icons.file} className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p className="text-[13px]">Store PDF summary ready — click Download PDF to export</p>
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <Button
                variant="primary"
                icon={icons.download}
                className="flex-1"
                onClick={() => {
                  show(`${preview.name} downloaded!`, "success");
                  setPreview(null);
                }}
              >
                Download PDF
              </Button>
              <Button variant="secondary" onClick={() => setPreview(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Generate Report Modal */}
      <Modal open={generateOpen} onClose={() => setGenerateOpen(false)} title="Generate Store Report" size="sm">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-text-sub mb-1.5">Report Title</label>
            <input
              required
              value={genForm.name}
              onChange={(e) => setGenForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Q3 Top Selling SKUs"
              className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-text-sub mb-1.5">Department</label>
            <select
              value={genForm.type}
              onChange={(e) => setGenForm((f) => ({ ...f, type: e.target.value }))}
              className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus cursor-pointer"
            >
              <option>Sales</option>
              <option>Inventory</option>
              <option>Customers</option>
              <option>Logistics</option>
              <option>Returns</option>
            </select>
          </div>
          <Button type="submit" variant="primary" className="w-full">
            Generate Report
          </Button>
        </form>
      </Modal>
    </div>
  );
}
