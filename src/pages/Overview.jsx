import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Icon, icons, StatusBadge } from "../components/Icon";
import { Card, MetricCard } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { Button, PageHeader, SegmentFilter, Modal, DropdownMenu, useToast, Toast, Avatar } from "../components/UI";
import { AnalyticsComboChart, InteractiveDonutCard, ConversionFunnelCard } from "../components/Charts";

/* ─── E-commerce Store Data ─── */
const STATS_DATA = [
  {
    label: "Gross Store Sales",
    value: "$284,391",
    sub: "vs $252,980 last month",
    delta: 12.4,
    up: true,
    icon: icons.trendingUp,
    accent: "var(--chart-1)",
    spark: [42, 48, 45, 56, 54, 63, 72],
  },
  {
    label: "Active Shoppers",
    value: "8,492",
    sub: "+256 repeat buyers this week",
    delta: 3.1,
    up: true,
    icon: icons.users,
    accent: "var(--chart-2)",
    spark: [61, 59, 64, 63, 68, 71, 75],
  },
  {
    label: "Pending Shipments",
    value: "342",
    sub: "18 awaiting carrier pickup",
    delta: 2.4,
    up: false,
    icon: icons.package,
    accent: "var(--chart-5)",
    spark: [48, 44, 43, 39, 36, 35, 31],
  },
  {
    label: "Checkout Conversion",
    value: "4.8%",
    sub: "Goal: 5.0% for Q3",
    delta: 0.6,
    up: true,
    icon: icons.target,
    accent: "var(--chart-3)",
    spark: [3.4, 3.8, 3.9, 4.2, 4.4, 4.6, 4.8],
    progress: { label: "Quarterly target", value: 4.8, max: 5.0 },
  },
];

const SERIES_BY_RANGE = {
  Week: {
    subtitle: "Aug 15 — Aug 21, 2024 · Daily store sales",
    total: "$24,891",
    delta: "+12.4%",
    data: [
      { label: "Mon", revenue: 2604, target: 2450, orders: 22 },
      { label: "Tue", revenue: 3596, target: 3100, orders: 31 },
      { label: "Wed", revenue: 3162, target: 3250, orders: 27 },
      { label: "Thu", revenue: 4588, target: 3800, orders: 39 },
      { label: "Fri", revenue: 4216, target: 3900, orders: 35 },
      { label: "Sat", revenue: 2418, target: 2300, orders: 20 },
      { label: "Sun", revenue: 4307, target: 3500, orders: 34 },
    ],
  },
  Month: {
    subtitle: "August 2024 · Weekly storefront roll-up",
    total: "$98,420",
    delta: "+15.8%",
    data: [
      { label: "Wk 1", revenue: 19400, target: 18500, orders: 164 },
      { label: "Wk 2", revenue: 23800, target: 21000, orders: 201 },
      { label: "Wk 3", revenue: 26120, target: 24500, orders: 224 },
      { label: "Wk 4", revenue: 29100, target: 26800, orders: 248 },
    ],
  },
  Year: {
    subtitle: "Jan — Aug 2024 · Monthly sales trajectory",
    total: "$284,391",
    delta: "+24.6%",
    data: [
      { label: "Jan", revenue: 24200, target: 22000, orders: 205 },
      { label: "Feb", revenue: 27400, target: 25000, orders: 231 },
      { label: "Mar", revenue: 26800, target: 27000, orders: 226 },
      { label: "Apr", revenue: 31600, target: 29500, orders: 268 },
      { label: "May", revenue: 36100, target: 33000, orders: 304 },
      { label: "Jun", revenue: 41500, target: 37000, orders: 351 },
      { label: "Jul", revenue: 45200, target: 41000, orders: 382 },
      { label: "Aug", revenue: 51591, target: 46000, orders: 436 },
    ],
  },
};

const INITIAL_ORDERS = [
  { id: "ORD-8231", customer: "Priya Sharma",   product: "Wireless ANC Headphones",     amount: 299,  status: "delivered",  date: "Aug 20, 2024" },
  { id: "ORD-8230", customer: "Daniel Cho",     product: "Ergonomic Desk Bundle × 4",   amount: 1680, status: "paid",       date: "Aug 20, 2024" },
  { id: "ORD-8229", customer: "Amara Obi",      product: "Ceramic Pour-Over Set",       amount: 89,   status: "processing", date: "Aug 19, 2024" },
  { id: "ORD-8228", customer: "Lucas Meyer",    product: "Mechanical Keyboard Pro",     amount: 240,  status: "shipped",    date: "Aug 19, 2024" },
  { id: "ORD-8227", customer: "Hana Kobayashi", product: "Minimalist Leather Tote",     amount: 165,  status: "failed",     date: "Aug 18, 2024" },
  { id: "ORD-8226", customer: "Omar Haddad",    product: "Merino Wool Crewneck × 3",    amount: 420,  status: "pending",    date: "Aug 18, 2024" },
];

const ACTIVITY = [
  { who: "Priya Sharma",   what: "ordered Wireless ANC Headphones",     time: "2m ago",  type: "purchase" },
  { who: "Warehouse",      what: "dispatched 48 carrier packages",       time: "41m ago", type: "shipped" },
  { who: "Daniel Cho",     what: "purchased Ergonomic Desk Bundle × 4",  time: "1h ago",  type: "purchase" },
  { who: "Hana Kobayashi", what: "checkout failed — card declined",      time: "3h ago",  type: "error" },
  { who: "Inventory",      what: "Minimalist Leather Tote low (4 left)", time: "5h ago",  type: "stock" },
];

const DONUTS = [
  {
    title: "Sales by Category",
    subtitle: "Share of gross merchandise value",
    total: "8,492",
    caption: "items sold",
    badge: "+12.4%",
    segments: [
      { label: "Electronics",   value: 42, color: "var(--chart-1)" },
      { label: "Apparel",       value: 28, color: "var(--chart-2)" },
      { label: "Home & Living", value: 18, color: "var(--chart-4)" },
      { label: "Accessories",   value: 12, color: "var(--chart-3)" },
    ],
  },
  {
    title: "Fulfillment Mix",
    subtitle: "342 orders this period",
    total: "74%",
    caption: "fulfilled",
    segments: [
      { label: "Delivered",  value: 52, color: "var(--chart-3)" },
      { label: "In Transit", value: 22, color: "var(--chart-1)" },
      { label: "Processing", value: 18, color: "var(--chart-5)" },
      { label: "Returned",   value: 8,  color: "var(--status-danger)" },
    ],
  },
  {
    title: "Traffic Channels",
    subtitle: "Storefront sessions by source",
    total: "26.8k",
    caption: "visitors",
    badge: "Aug",
    segments: [
      { label: "Organic Search", value: 38, color: "var(--chart-1)" },
      { label: "Direct & Email", value: 27, color: "var(--chart-3)" },
      { label: "Paid Ads",       value: 21, color: "var(--chart-4)" },
      { label: "Social Shop",    value: 14, color: "var(--chart-2)" },
    ],
  },
];

const FUNNEL_STAGES = [
  { label: "Store Visitors",    count: 26750, color: "var(--chart-1)" },
  { label: "Added to Cart",     count: 6420,  color: "var(--chart-2)" },
  { label: "Checkout Started",  count: 3890,  color: "var(--chart-4)" },
  { label: "Completed Orders",  count: 1284,  color: "var(--chart-3)" },
];

const ACT_ICONS = {
  purchase: { icon: icons.creditCard,    color: "var(--chart-3)" },
  shipped:  { icon: icons.package,       color: "var(--chart-1)" },
  stock:    { icon: icons.tag,           color: "var(--chart-5)" },
  error:    { icon: icons.alertTriangle, color: "var(--status-danger)" },
};

/* ─── Component ─── */
export default function Overview() {
  const [range, setRange] = useState("Week");
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [detailOrder, setDetailOrder] = useState(null);
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [newOrderForm, setNewOrderForm] = useState({ customer: "", product: "Wireless ANC Headphones", amount: 299 });
  const { toasts, show } = useToast();

  const rangeSeries = SERIES_BY_RANGE[range];

  const filtered = useMemo(
    () =>
      orders.filter((o) => {
        const q = query.toLowerCase();
        const mQ =
          o.customer.toLowerCase().includes(q) ||
          o.id.toLowerCase().includes(q) ||
          o.product.toLowerCase().includes(q);
        const mS = statusFilter === "all" || o.status === statusFilter;
        return mQ && mS;
      }),
    [orders, query, statusFilter]
  );

  const statusOpts = [
    { value: "all",        label: "All",        count: orders.length },
    { value: "delivered",  label: "Delivered",  count: orders.filter((o) => o.status === "delivered").length },
    { value: "shipped",    label: "Shipped",    count: orders.filter((o) => o.status === "shipped").length },
    { value: "processing", label: "Processing", count: orders.filter((o) => o.status === "processing").length },
    { value: "failed",     label: "Failed",     count: orders.filter((o) => o.status === "failed").length },
  ];

  const orderCols = [
    {
      key: "id",
      label: "Order ID",
      cellClassName: "font-mono text-accent text-[12px] font-medium",
    },
    {
      key: "customer",
      label: "Customer",
      sortValue: (r) => r.customer,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.customer} size="sm" />
          <span className="text-text-main font-medium text-[13px]">{r.customer}</span>
        </div>
      ),
    },
    {
      key: "product",
      label: "Product",
      cellClassName: "text-text-sub hidden md:table-cell",
      className: "hidden md:table-cell",
    },
    {
      key: "amount",
      label: "Total",
      align: "right",
      sortValue: (r) => r.amount,
      cellClassName: "font-mono font-semibold text-text-main tabular-nums",
      render: (r) => `$${r.amount.toLocaleString()}`,
    },
    {
      key: "status",
      label: "Status",
      sortValue: (r) => r.status,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: "date",
      label: "Date",
      cellClassName: "text-text-sub text-[12px] hidden sm:table-cell",
      className: "hidden sm:table-cell",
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
              aria-label={`Actions for ${r.id}`}
              className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-text-dim hover:text-text-main hover:bg-bg-hover transition-colors cursor-pointer"
            >
              <Icon path={icons.dotsV} className="w-4 h-4" />
            </button>
          }
          items={[
            { label: "View order", icon: icons.eye, onClick: () => setDetailOrder(r) },
            { label: "Packing slip", icon: icons.download, onClick: () => show(`Packing slip for ${r.id} downloaded`, "success") },
            {
              label: "Mark shipped",
              icon: icons.package,
              disabled: r.status === "shipped" || r.status === "delivered",
              onClick: () => {
                setOrders((prev) => prev.map((o) => (o.id === r.id ? { ...o, status: "shipped" } : o)));
                show(`${r.id} marked as shipped`, "success");
              },
            },
          ]}
        />
      ),
    },
  ];

  const handleCreateOrder = (e) => {
    e.preventDefault();
    if (!newOrderForm.customer.trim()) return;
    const nextId = `ORD-${8232 + orders.length - INITIAL_ORDERS.length}`;
    const created = {
      id: nextId,
      customer: newOrderForm.customer.trim(),
      product: newOrderForm.product,
      amount: Number(newOrderForm.amount) || 89,
      status: "processing",
      date: "Aug 21, 2024",
    };
    setOrders((prev) => [created, ...prev]);
    setNewOrderForm({ customer: "", product: "Wireless ANC Headphones", amount: 299 });
    setNewOrderOpen(false);
    show(`Order ${nextId} created!`, "success");
  };

  return (
    <div className="space-y-6">
      <Toast toasts={toasts} />

      {/* Header */}
      <PageHeader
        eyebrow="Thursday, August 21, 2024"
        title={<>Store Overview <span aria-hidden="true">👋</span></>}
        subtitle="Real-time e-commerce sales velocity, checkout conversion, and shipment fulfillment."
        actions={
          <>
            <Button variant="secondary" icon={icons.download} onClick={() => show("Store sales report exported!", "success")}>
              Export
            </Button>
            <Button variant="primary" icon={icons.plus} onClick={() => setNewOrderOpen(true)}>
              Create Order
            </Button>
          </>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {STATS_DATA.map((s) => (
          <MetricCard key={s.label} {...s} />
        ))}
      </div>

      {/* Store analytics donuts */}
      <section>
        <div className="flex items-end justify-between gap-3 mb-3">
          <div>
            <h2 className="text-[14px] font-semibold font-display text-text-main">Storefront Breakdown</h2>
            <p className="text-[11.5px] text-text-sub mt-0.5">
              Hover any segment to inspect category, fulfillment, and traffic share
            </p>
          </div>
          <span className="text-[11px] text-text-dim">Live telemetry</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {DONUTS.map((chart) => (
            <InteractiveDonutCard key={chart.title} {...chart} />
          ))}
        </div>
      </section>

      {/* Main Analytics Combo Chart + Checkout Funnel + Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-stretch">
        <Card
          title="Sales & Order Velocity"
          subtitle={rangeSeries.subtitle}
          icon={icons.activity}
          badge={rangeSeries.delta}
          actions={
            <SegmentFilter
              options={["Week", "Month", "Year"]}
              value={range}
              onChange={setRange}
            />
          }
          className="overview-card xl:col-span-2 flex flex-col"
          bodyClassName="flex-1 flex flex-col justify-between gap-5"
        >
          <div>
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <div>
                <p className="text-[11px] text-text-sub">Gross sales this {range.toLowerCase()}</p>
                <p className="text-[20px] font-bold text-text-main font-display tabular-nums">
                  {rangeSeries.total}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/25">
                <Icon path={icons.trendingUp} className="w-3 h-3" /> {rangeSeries.delta} vs prior {range.toLowerCase()}
              </span>
            </div>
            <AnalyticsComboChart
              data={rangeSeries.data}
              primaryLabel="Sales"
              targetLabel="Goal"
              secondaryLabel="Orders"
              height={350}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-border-card">
            {(() => {
              const rows = rangeSeries.data;
              const avgRev = Math.round(rows.reduce((s, d) => s + d.revenue, 0) / rows.length);
              const totalOrd = rows.reduce((s, d) => s + d.orders, 0);
              const peak = rows.reduce((best, cur) => (cur.revenue > best.revenue ? cur : best), rows[0]);
              const totalTarget = rows.reduce((s, d) => s + d.target, 0);
              const totalRev = rows.reduce((s, d) => s + d.revenue, 0);
              const attainment = ((totalRev / (totalTarget || 1)) * 100).toFixed(1);
              return [
                { label: `Avg / ${range === "Week" ? "Day" : range === "Month" ? "Week" : "Month"}`, val: `$${avgRev.toLocaleString()}` },
                { label: "Peak Period", val: `${peak.label} ($${peak.revenue.toLocaleString()})` },
                { label: "Total Orders", val: totalOrd.toLocaleString() },
                { label: "Goal Attainment", val: `${attainment}%`, positive: Number(attainment) >= 100 },
              ].map((stat) => (
                <div key={stat.label} className="bg-bg-input/70 border border-border-card rounded-xl px-3.5 py-2.5">
                  <p className="text-[10.5px] font-medium text-text-dim uppercase tracking-wider">{stat.label}</p>
                  <p className={`text-[13px] font-mono font-semibold mt-1 tabular-nums ${stat.positive ? "text-emerald-600 dark:text-emerald-400" : "text-text-main"}`}>
                    {stat.val}
                  </p>
                </div>
              ));
            })()}
          </div>
        </Card>

        <div className="space-y-4 flex flex-col">
          <ConversionFunnelCard
            title="Checkout Funnel"
            subtitle="Visitor-to-order journey this period"
            badge="4.8% conv."
            stages={FUNNEL_STAGES}
          />

          <Card
            title="Store Activity"
            subtitle="Latest storefront & warehouse events"
            icon={icons.zap}
            actions={
              <Link to="/orders" className="text-[12px] font-medium text-accent hover:underline">
                View orders
              </Link>
            }
            className="overview-card flex-1"
          >
            <div className="space-y-3.5">
              {ACTIVITY.map((a, i) => {
                const cfg = ACT_ICONS[a.type] || ACT_ICONS.shipped;
                return (
                  <div key={i} className="flex gap-3 group">
                    <div className="relative shrink-0">
                      <Avatar name={a.who} size="md" />
                      <div
                        className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center bg-bg-card"
                        style={{ border: `1px solid ${cfg.color}` }}
                      >
                        <Icon path={cfg.icon} className="w-2.5 h-2.5" style={{ color: cfg.color }} />
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] leading-snug">
                        <span className="font-semibold text-text-main">{a.who}</span>{" "}
                        <span className="text-text-sub">{a.what}</span>
                      </p>
                      <p className="text-[11px] text-text-dim mt-0.5">{a.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Orders Table */}
      <DataTable
        title="Recent Orders"
        subtitle="Latest storefront purchases & shipping status"
        icon={icons.cart}
        badge={`${filtered.length} shown`}
        columns={orderCols}
        data={filtered}
        rowKey={(r) => r.id}
        searchQuery={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search orders, SKU…"
        filters={<SegmentFilter options={statusOpts} value={statusFilter} onChange={setStatusFilter} />}
        onRowClick={(r) => setDetailOrder(r)}
        onResetFilters={() => {
          setQuery("");
          setStatusFilter("all");
        }}
        initialPageSize={10}
        pageSizeOptions={[10, 20, 30, 40, 50]}
        toolbarExtra={
          <Link to="/orders" className="text-[11.5px] text-accent font-medium hover:underline inline-flex items-center gap-1 px-1.5">
            All orders <Icon path={icons.arrowRight} className="w-3 h-3" />
          </Link>
        }
        exportFilename="nimbus-store-recent-orders.csv"
        onExport={(count) => show(`Exported ${count} orders to CSV`, "success")}
        className="overview-card"
      />

      {/* Order Detail Modal */}
      <Modal open={!!detailOrder} onClose={() => setDetailOrder(null)} title="Order Details" size="md">
        {detailOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Order ID", value: detailOrder.id, mono: true },
                { label: "Order Date", value: detailOrder.date },
                { label: "Customer", value: detailOrder.customer },
                { label: "Order Total", value: `$${detailOrder.amount.toLocaleString()}`, mono: true },
                { label: "Items", value: detailOrder.product },
                { label: "Fulfillment", value: <StatusBadge status={detailOrder.status} /> },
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
                icon={icons.download}
                className="flex-1"
                onClick={() => {
                  show("Packing slip downloaded!", "success");
                  setDetailOrder(null);
                }}
              >
                Download Packing Slip
              </Button>
              <Button variant="secondary" onClick={() => setDetailOrder(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* New Order Modal */}
      <Modal
        open={newOrderOpen}
        onClose={() => setNewOrderOpen(false)}
        title="Create Manual Order"
        subtitle="Record a phone or wholesale storefront order"
        size="sm"
      >
        <form onSubmit={handleCreateOrder} className="space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-text-sub mb-1.5">Customer Name</label>
            <input
              required
              value={newOrderForm.customer}
              onChange={(e) => setNewOrderForm((f) => ({ ...f, customer: e.target.value }))}
              placeholder="e.g. Elena Vance"
              className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-text-sub mb-1.5">Product / SKU</label>
            <select
              value={newOrderForm.product}
              onChange={(e) => setNewOrderForm((f) => ({ ...f, product: e.target.value }))}
              className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus cursor-pointer"
            >
              <option>Wireless ANC Headphones</option>
              <option>Mechanical Keyboard Pro</option>
              <option>Ergonomic Desk Bundle × 4</option>
              <option>Minimalist Leather Tote</option>
              <option>Ceramic Pour-Over Set</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-text-sub mb-1.5">Order Total (USD)</label>
            <input
              type="number"
              min="1"
              required
              value={newOrderForm.amount}
              onChange={(e) => setNewOrderForm((f) => ({ ...f, amount: e.target.value }))}
              className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] font-mono text-text-main outline-none focus:border-border-focus"
            />
          </div>
          <Button type="submit" variant="primary" className="w-full">
            Create Order
          </Button>
        </form>
      </Modal>
    </div>
  );
}
