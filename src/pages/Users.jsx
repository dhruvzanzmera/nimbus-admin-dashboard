import { useState, useMemo } from "react";
import { Icon, icons, StatusBadge } from "../components/Icon";
import { MetricCard } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { Button, PageHeader, SegmentFilter, Modal, DropdownMenu, useToast, Toast, Avatar } from "../components/UI";

const INITIAL_CUSTOMERS = [
  { id: "CUS-001", name: "Priya Sharma",   email: "priya.sharma@gmail.com",  tier: "VIP",    category: "Electronics",   status: "active",    joined: "Jan 12, 2024", spend: 2820,  orders: 14, lastOrder: "2m ago" },
  { id: "CUS-002", name: "Daniel Cho",     email: "daniel.cho@outlook.com",  tier: "VIP",    category: "Home & Office", status: "active",    joined: "Feb 3, 2024",  spend: 6440,  orders: 22, lastOrder: "18m ago" },
  { id: "CUS-003", name: "Amara Obi",      email: "amara.obi@yahoo.com",     tier: "Repeat", category: "Home & Living", status: "active",    joined: "Mar 18, 2024", spend: 467,   orders: 4,  lastOrder: "1d ago" },
  { id: "CUS-004", name: "Lucas Meyer",    email: "lucas.meyer@web.de",      tier: "Repeat", category: "Electronics",   status: "inactive",  joined: "Apr 7, 2024",  spend: 716,   orders: 3,  lastOrder: "19d ago" },
  { id: "CUS-005", name: "Hana Kobayashi", email: "hana.k@icloud.com",       tier: "New",    category: "Accessories",   status: "suspended", joined: "Apr 22, 2024", spend: 165,   orders: 1,  lastOrder: "7d ago" },
  { id: "CUS-006", name: "Omar Haddad",    email: "omar.haddad@gmail.com",   tier: "VIP",    category: "Apparel",       status: "active",    joined: "May 5, 2024",  spend: 3850,  orders: 16, lastOrder: "4h ago" },
  { id: "CUS-007", name: "Sofia Rossi",    email: "sofia.rossi@libero.it",   tier: "Repeat", category: "Apparel",       status: "active",    joined: "May 20, 2024", spend: 578,   orders: 5,  lastOrder: "2d ago" },
  { id: "CUS-008", name: "Ravi Patel",     email: "ravi.patel@gmail.com",    tier: "Repeat", category: "Electronics",   status: "active",    joined: "Jun 8, 2024",  spend: 1299,  orders: 6,  lastOrder: "5h ago" },
  { id: "CUS-009", name: "Nadia Ivanova",  email: "nadia.i@proton.me",       tier: "New",    category: "Accessories",   status: "inactive",  joined: "Jun 30, 2024", spend: 89,    orders: 1,  lastOrder: "28d ago" },
  { id: "CUS-010", name: "Carlos Lima",    email: "carlos.lima@uol.com.br",  tier: "VIP",    category: "Home & Office", status: "active",    joined: "Jul 14, 2024", spend: 4360,  orders: 18, lastOrder: "1h ago" },
  { id: "CUS-011", name: "Mei Lin",        email: "mei.lin@gmail.com",       tier: "Repeat", category: "Apparel",       status: "active",    joined: "Jul 28, 2024", spend: 940,   orders: 7,  lastOrder: "1d ago" },
  { id: "CUS-012", name: "Ethan Brooks",   email: "ethan.b@gmail.com",       tier: "VIP",    category: "Electronics",   status: "active",    joined: "Aug 1, 2024",  spend: 3680,  orders: 11, lastOrder: "10m ago" },
];

const TIER_STYLES = {
  VIP:    "text-blue-700 dark:text-blue-300 bg-blue-500/10 border-blue-500/25",
  Repeat: "text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/25",
  New:    "text-text-muted bg-bg-hover border-border-card",
};

export default function Users() {
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatus] = useState("all");
  const [tierFilter, setTier] = useState("all");
  const [selected, setSelected] = useState([]);
  const [detailCustomer, setDetailCustomer] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", email: "", tier: "New", category: "Electronics" });
  const { toasts, show } = useToast();

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return customers.filter(
      (c) =>
        (c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)) &&
        (statusFilter === "all" || c.status === statusFilter) &&
        (tierFilter === "all" || c.tier === tierFilter)
    );
  }, [customers, query, statusFilter, tierFilter]);

  const statusOpts = [
    { value: "all",       label: "All",       count: customers.length },
    { value: "active",    label: "Active",    count: customers.filter((u) => u.status === "active").length },
    { value: "inactive",  label: "Dormant",   count: customers.filter((u) => u.status === "inactive").length },
    { value: "suspended", label: "Flagged",   count: customers.filter((u) => u.status === "suspended").length },
  ];

  const handleToggleFlag = (c) => {
    const nextStatus = c.status === "suspended" ? "active" : "suspended";
    setCustomers((prev) => prev.map((x) => (x.id === c.id ? { ...x, status: nextStatus } : x)));
    show(
      `${c.name} ${nextStatus === "active" ? "restored" : "flagged for review"}`,
      nextStatus === "active" ? "success" : "default"
    );
  };

  const handleDeleteCustomer = (c) => {
    setCustomers((prev) => prev.filter((x) => x.id !== c.id));
    setSelected((prev) => prev.filter((id) => id !== c.id));
    show(`${c.name} removed from directory`, "error");
  };

  const handleBulkDelete = () => {
    const count = selected.length;
    setCustomers((prev) => prev.filter((u) => !selected.includes(u.id)));
    setSelected([]);
    show(`${count} customers removed`, "error");
  };

  const handleAddCustomer = (e) => {
    e.preventDefault();
    if (!addForm.email.trim() || !addForm.name.trim()) return;
    const newCustomer = {
      id: `CUS-${String(customers.length + 1).padStart(3, "0")}`,
      name: addForm.name.trim(),
      email: addForm.email.trim(),
      tier: addForm.tier,
      category: addForm.category,
      status: "active",
      joined: "Aug 21, 2024",
      spend: 0,
      orders: 0,
      lastOrder: "Just added",
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    setAddForm({ name: "", email: "", tier: "New", category: "Electronics" });
    setAddOpen(false);
    show(`Added customer ${newCustomer.name}!`, "success");
  };

  const cols = [
    {
      key: "name",
      label: "Customer",
      sortValue: (r) => r.name,
      render: (r) => (
        <div className="flex items-center gap-3">
          <Avatar name={r.name} size="md" />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-text-main truncate">{r.name}</p>
            <p className="text-[11px] text-text-dim truncate">{r.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "tier",
      label: "Loyalty Tier",
      sortValue: (r) => r.tier,
      render: (r) => (
        <span className={`inline-flex text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${TIER_STYLES[r.tier]}`}>
          {r.tier}
        </span>
      ),
    },
    {
      key: "category",
      label: "Top Category",
      cellClassName: "text-text-sub text-[13px] hidden md:table-cell",
      className: "hidden md:table-cell",
    },
    {
      key: "orders",
      label: "Orders",
      align: "right",
      sortValue: (r) => r.orders,
      cellClassName: "font-mono text-text-muted text-[13px] tabular-nums hidden lg:table-cell",
      className: "hidden lg:table-cell",
    },
    {
      key: "status",
      label: "Status",
      sortValue: (r) => r.status,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: "spend",
      label: "Lifetime Spend",
      align: "right",
      sortValue: (r) => r.spend,
      cellClassName: "font-mono font-semibold text-text-main text-[13px] tabular-nums",
      render: (r) => `$${r.spend.toLocaleString()}`,
    },
    {
      key: "lastOrder",
      label: "Last Order",
      cellClassName: "text-text-dim text-[12px] hidden xl:table-cell",
      className: "hidden xl:table-cell",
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
            { label: "View customer", icon: icons.eye, onClick: () => setDetailCustomer(r) },
            { label: "Copy email", icon: icons.copy, onClick: () => show(`Copied ${r.email}`, "success") },
            "---",
            {
              label: r.status === "suspended" ? "Restore buyer" : "Flag account",
              icon: icons.shield,
              onClick: () => handleToggleFlag(r),
            },
            {
              label: "Remove customer",
              icon: icons.trash,
              danger: true,
              onClick: () => handleDeleteCustomer(r),
            },
          ]}
        />
      ),
    },
  ];

  const vipCount = customers.filter((u) => u.tier === "VIP").length;
  const dormantCount = customers.filter((u) => u.status === "inactive").length;
  const flaggedCount = customers.filter((u) => u.status === "suspended").length;

  return (
    <div className="space-y-6">
      <Toast toasts={toasts} />

      {/* Header */}
      <PageHeader
        eyebrow="Shopper Directory"
        title="Customers"
        badge={`${customers.length} shoppers`}
        subtitle="Track buyer loyalty tiers, lifetime order value, preferred categories, and checkout status."
        actions={
          <Button variant="primary" icon={icons.userPlus} onClick={() => setAddOpen(true)}>
            Add Customer
          </Button>
        }
      />

      {/* Stats row using common MetricCard */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Customers"
          value={customers.length}
          sub="registered storefronts"
          icon={icons.users}
          accent="var(--chart-1)"
        />
        <MetricCard
          label="VIP Buyers"
          value={vipCount}
          sub="high lifetime value"
          delta={6.4}
          up={true}
          icon={icons.award}
          accent="var(--chart-3)"
        />
        <MetricCard
          label="Dormant Shoppers"
          value={dormantCount}
          sub="eligible for win-back"
          icon={icons.clock}
          accent="var(--chart-5)"
        />
        <MetricCard
          label="Flagged Accounts"
          value={flaggedCount}
          sub="chargeback review"
          icon={icons.shield}
          accent="var(--status-danger)"
          tone={flaggedCount > 0 ? "danger" : "default"}
        />
      </div>

      {/* Common DataTable */}
      <DataTable
        title="All Customers"
        subtitle={`Showing ${filtered.length} of ${customers.length} shoppers`}
        icon={icons.users}
        columns={cols}
        data={filtered}
        rowKey={(r) => r.id}
        searchQuery={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search name, email, category…"
        filters={
          <>
            <select
              value={tierFilter}
              onChange={(e) => setTier(e.target.value)}
              aria-label="Filter by loyalty tier"
              className="bg-bg-input border border-border-card rounded-xl px-2.5 py-1.5 text-[11.5px] text-text-main outline-none focus:border-border-focus transition-colors cursor-pointer"
            >
              <option value="all">All Tiers</option>
              <option value="VIP">VIP</option>
              <option value="Repeat">Repeat</option>
              <option value="New">New</option>
            </select>
            <SegmentFilter options={statusOpts} value={statusFilter} onChange={setStatus} />
          </>
        }
        selectable
        selected={selected}
        onSelect={setSelected}
        onSelectAll={setSelected}
        bulkActions={
          <button
            type="button"
            onClick={handleBulkDelete}
            className="text-[12px] font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
          >
            Remove selected
          </button>
        }
        onRowClick={(r) => setDetailCustomer(r)}
        emptyText={`No customers match "${query}"`}
        onResetFilters={() => {
          setQuery("");
          setStatus("all");
          setTier("all");
        }}
        initialPageSize={10}
        pageSizeOptions={[10, 20, 30, 40, 50]}
        exportFilename="nimbus-customers.csv"
        onExport={(count) => show(`Exported ${count} customers to CSV`, "success")}
      />

      {/* Customer Profile Modal */}
      <Modal open={!!detailCustomer} onClose={() => setDetailCustomer(null)} title="Customer Profile" size="md">
        {detailCustomer && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-border-card">
              <Avatar name={detailCustomer.name} size="xl" />
              <div>
                <p className="text-[16px] font-bold text-text-main">{detailCustomer.name}</p>
                <p className="text-[13px] text-text-sub">{detailCustomer.email}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className={`inline-flex text-[11px] font-semibold px-2 py-0.5 rounded-full border ${TIER_STYLES[detailCustomer.tier]}`}>
                    {detailCustomer.tier}
                  </span>
                  <StatusBadge status={detailCustomer.status} />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Customer ID", value: detailCustomer.id, mono: true },
                { label: "Top Category", value: detailCustomer.category },
                { label: "Joined", value: detailCustomer.joined },
                { label: "Lifetime Spend", value: `$${detailCustomer.spend.toLocaleString()}`, mono: true },
                { label: "Total Orders", value: `${detailCustomer.orders} orders`, mono: true },
                { label: "Last Order", value: detailCustomer.lastOrder },
              ].map((f) => (
                <div key={f.label} className="bg-bg-input rounded-xl p-3 border border-border-card">
                  <p className="text-[11px] text-text-sub mb-1">{f.label}</p>
                  <div className={`text-[13px] text-text-main font-medium ${f.mono ? "font-mono" : ""}`}>
                    {f.value}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 pt-1">
              <Button
                variant="primary"
                className="flex-1"
                onClick={() => {
                  show(`Promo code sent to ${detailCustomer.name}!`, "success");
                  setDetailCustomer(null);
                }}
              >
                Send Loyalty Offer
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  handleDeleteCustomer(detailCustomer);
                  setDetailCustomer(null);
                }}
              >
                Remove
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Customer Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Customer" size="sm">
        <form onSubmit={handleAddCustomer} className="space-y-4">
          <div>
            <label className="block text-[12px] text-text-sub mb-1.5">Full name</label>
            <input
              required
              value={addForm.name}
              onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Liam Carter"
              className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus placeholder:text-text-dim transition-colors"
            />
          </div>
          <div>
            <label className="block text-[12px] text-text-sub mb-1.5">Email address</label>
            <input
              type="email"
              required
              value={addForm.email}
              onChange={(e) => setAddForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="customer@domain.com"
              className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus placeholder:text-text-dim transition-colors"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] text-text-sub mb-1.5">Tier</label>
              <select
                value={addForm.tier}
                onChange={(e) => setAddForm((f) => ({ ...f, tier: e.target.value }))}
                className="w-full bg-bg-input border border-border-card rounded-xl px-3 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus cursor-pointer"
              >
                <option value="New">New</option>
                <option value="Repeat">Repeat</option>
                <option value="VIP">VIP</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] text-text-sub mb-1.5">Category</label>
              <select
                value={addForm.category}
                onChange={(e) => setAddForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full bg-bg-input border border-border-card rounded-xl px-3 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus cursor-pointer"
              >
                <option>Electronics</option>
                <option>Apparel</option>
                <option>Home & Living</option>
                <option>Accessories</option>
              </select>
            </div>
          </div>
          <Button type="submit" variant="primary" className="w-full">
            Save Customer
          </Button>
        </form>
      </Modal>
    </div>
  );
}
