import { useState, useMemo } from "react";
import { Icon, icons, StatusBadge } from "../components/Icon";
import { MetricCard } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { Button, PageHeader, SegmentFilter, Modal, DropdownMenu, useToast, Toast, Avatar } from "../components/UI";

const INITIAL_ORDERS = [
  { id: "ORD-8231", customer: "Priya Sharma",   product: "Wireless ANC Headphones",     amount: 299,  status: "delivered",  date: "Aug 20, 2024", method: "Visa •••• 4242",       items: 1 },
  { id: "ORD-8230", customer: "Daniel Cho",     product: "Ergonomic Desk Bundle × 4",   amount: 1680, status: "paid",       date: "Aug 20, 2024", method: "Mastercard •••• 9102", items: 4 },
  { id: "ORD-8229", customer: "Amara Obi",      product: "Ceramic Pour-Over Set",       amount: 89,   status: "processing", date: "Aug 19, 2024", method: "Apple Pay",            items: 1 },
  { id: "ORD-8228", customer: "Lucas Meyer",    product: "Mechanical Keyboard Pro",     amount: 240,  status: "shipped",    date: "Aug 19, 2024", method: "Visa •••• 1337",       items: 1 },
  { id: "ORD-8227", customer: "Hana Kobayashi", product: "Minimalist Leather Tote",     amount: 165,  status: "failed",     date: "Aug 18, 2024", method: "Visa •••• 8811",       items: 1 },
  { id: "ORD-8226", customer: "Omar Haddad",    product: "Merino Wool Crewneck × 3",    amount: 420,  status: "pending",    date: "Aug 18, 2024", method: "Shop Pay",             items: 3 },
  { id: "ORD-8225", customer: "Sofia Rossi",    product: "Linen Relaxed Shirt",         amount: 95,   status: "delivered",  date: "Aug 17, 2024", method: "Visa •••• 3392",       items: 1 },
  { id: "ORD-8224", customer: "Ravi Patel",     product: "Smart Studio Monitor Arm",    amount: 189,  status: "delivered",  date: "Aug 16, 2024", method: "Mastercard •••• 5571", items: 1 },
  { id: "ORD-8223", customer: "Carlos Lima",    product: "Standing Desk Frame × 2",     amount: 1120, status: "shipped",    date: "Aug 15, 2024", method: "Visa •••• 7743",       items: 2 },
  { id: "ORD-8222", customer: "Nadia Ivanova",  product: "Travel Tech Organizer",       amount: 64,   status: "failed",     date: "Aug 14, 2024", method: "PayPal",               items: 1 },
  { id: "ORD-8221", customer: "Mei Lin",        product: "Cashmere Knit Scarf",         amount: 145,  status: "delivered",  date: "Aug 13, 2024", method: "Visa •••• 2211",       items: 1 },
  { id: "ORD-8220", customer: "Ethan Brooks",   product: "4K USB-C Hub & Dock × 3",     amount: 540,  status: "processing", date: "Aug 12, 2024", method: "Mastercard •••• 8844", items: 3 },
];

export default function Orders() {
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatus] = useState("all");
  const [selected, setSelected] = useState([]);
  const [detailOrder, setDetail] = useState(null);
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [newForm, setNewForm] = useState({ customer: "", product: "Wireless ANC Headphones", amount: 299 });
  const { toasts, show } = useToast();

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return orders.filter(
      (o) =>
        (o.customer.toLowerCase().includes(q) ||
          o.id.toLowerCase().includes(q) ||
          o.product.toLowerCase().includes(q)) &&
        (statusFilter === "all" || o.status === statusFilter)
    );
  }, [orders, query, statusFilter]);

  const fulfilledTotal = orders
    .filter((o) => o.status === "paid" || o.status === "delivered" || o.status === "shipped")
    .reduce((a, o) => a + o.amount, 0);
  const awaitingTotal = orders
    .filter((o) => o.status === "pending" || o.status === "processing")
    .reduce((a, o) => a + o.amount, 0);
  const failedCount = orders.filter((o) => o.status === "failed").length;

  const statusOpts = [
    { value: "all",        label: "All",        count: orders.length },
    { value: "delivered",  label: "Delivered",  count: orders.filter((o) => o.status === "delivered").length },
    { value: "shipped",    label: "Shipped",    count: orders.filter((o) => o.status === "shipped").length },
    { value: "processing", label: "Processing", count: orders.filter((o) => o.status === "processing").length },
    { value: "failed",     label: "Failed",     count: failedCount },
  ];

  const updateOrderStatus = (id, status, msg, type = "default") => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    show(msg, type);
  };

  const cols = [
    { key: "id", label: "Order ID", cellClassName: "font-mono text-accent text-[12px] font-medium" },
    {
      key: "customer",
      label: "Customer",
      sortValue: (r) => r.customer,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.customer} size="md" />
          <span className="text-text-main font-semibold text-[13px]">{r.customer}</span>
        </div>
      ),
    },
    {
      key: "product",
      label: "Items / SKU",
      cellClassName: "text-text-sub max-w-[220px] truncate hidden md:table-cell",
      className: "hidden md:table-cell",
    },
    {
      key: "amount",
      label: "Total",
      align: "right",
      sortValue: (r) => r.amount,
      cellClassName: "font-mono font-bold text-text-main tabular-nums",
      render: (r) => `$${r.amount.toLocaleString()}`,
    },
    {
      key: "status",
      label: "Fulfillment",
      sortValue: (r) => r.status,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: "method",
      label: "Payment",
      cellClassName: "text-text-sub text-[12px] hidden lg:table-cell",
      className: "hidden lg:table-cell",
    },
    {
      key: "date",
      label: "Order Date",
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
            { label: "View order", icon: icons.eye, onClick: () => setDetail(r) },
            { label: "Print packing slip", icon: icons.download, onClick: () => show(`Packing slip for ${r.id} downloaded`, "success") },
            {
              label: "Mark shipped",
              icon: icons.package,
              disabled: r.status === "shipped" || r.status === "delivered",
              onClick: () => updateOrderStatus(r.id, "shipped", `${r.id} dispatched to carrier`, "success"),
            },
            { label: "Copy order ID", icon: icons.copy, onClick: () => show(`Copied ${r.id}`, "success") },
            "---",
            {
              label: "Issue refund",
              icon: icons.refresh,
              danger: true,
              onClick: () => updateOrderStatus(r.id, "cancelled", `${r.id} refunded`, "error"),
            },
          ]}
        />
      ),
    },
  ];

  const handleCreateOrder = (e) => {
    e.preventDefault();
    if (!newForm.customer.trim()) return;
    const nextId = `ORD-${8232 + orders.length - INITIAL_ORDERS.length}`;
    setOrders((prev) => [
      {
        id: nextId,
        customer: newForm.customer.trim(),
        product: newForm.product,
        amount: Number(newForm.amount) || 89,
        status: "processing",
        date: "Aug 21, 2024",
        method: "Visa •••• 4242",
        items: 1,
      },
      ...prev,
    ]);
    setNewForm({ customer: "", product: "Wireless ANC Headphones", amount: 299 });
    setNewOrderOpen(false);
    show(`Order ${nextId} created!`, "success");
  };

  return (
    <div className="space-y-6">
      <Toast toasts={toasts} />

      {/* Header */}
      <PageHeader
        eyebrow="Checkout & Shipping"
        title="Orders"
        badge={`${orders.length} orders`}
        subtitle="Track storefront purchases, carrier fulfillment, payment methods, and refunds."
        actions={
          <Button variant="primary" icon={icons.plus} onClick={() => setNewOrderOpen(true)}>
            Create Order
          </Button>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Orders"
          value={orders.length}
          sub="storefront checkouts"
          icon={icons.cart}
          accent="var(--chart-1)"
        />
        <MetricCard
          label="Fulfilled Volume"
          value={`$${fulfilledTotal.toLocaleString()}`}
          sub="paid & shipped value"
          delta={11.3}
          up={true}
          icon={icons.checkCircle}
          accent="var(--chart-3)"
        />
        <MetricCard
          label="Awaiting Dispatch"
          value={`$${awaitingTotal.toLocaleString()}`}
          sub="packing in warehouse"
          icon={icons.package}
          accent="var(--chart-5)"
        />
        <MetricCard
          label="Payment Failures"
          value={failedCount}
          sub="dunning follow-up"
          icon={icons.alertTriangle}
          accent="var(--status-danger)"
          tone={failedCount > 0 ? "danger" : "default"}
        />
      </div>

      {/* Common DataTable */}
      <DataTable
        title="All Orders"
        subtitle={`${filtered.length} storefront orders`}
        icon={icons.cart}
        columns={cols}
        data={filtered}
        rowKey={(r) => r.id}
        searchQuery={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search order ID, shopper, SKU…"
        filters={<SegmentFilter options={statusOpts} value={statusFilter} onChange={setStatus} />}
        selectable
        selected={selected}
        onSelect={setSelected}
        onSelectAll={setSelected}
        bulkActions={
          <button
            type="button"
            onClick={() => {
              setOrders((prev) =>
                prev.map((o) => (selected.includes(o.id) ? { ...o, status: "shipped" } : o))
              );
              show(`Marked ${selected.length} orders as shipped`, "success");
              setSelected([]);
            }}
            className="text-[12px] font-semibold text-accent hover:underline cursor-pointer"
          >
            Mark selected shipped
          </button>
        }
        onRowClick={(r) => setDetail(r)}
        emptyText={`No orders match "${query}"`}
        onResetFilters={() => {
          setQuery("");
          setStatus("all");
        }}
        initialPageSize={10}
        pageSizeOptions={[10, 20, 30, 40, 50]}
        exportFilename="nimbus-store-orders.csv"
        onExport={(count) => show(`Exported ${count} orders to CSV`, "success")}
      />

      {/* Order Detail Modal */}
      <Modal open={!!detailOrder} onClose={() => setDetail(null)} title="Order Details" size="md">
        {detailOrder && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b border-border-card">
              <Avatar name={detailOrder.customer} size="lg" />
              <div>
                <p className="text-[15px] font-bold text-text-main">{detailOrder.customer}</p>
                <p className="text-[12px] text-text-sub font-mono">{detailOrder.id}</p>
              </div>
              <div className="ml-auto">
                <StatusBadge status={detailOrder.status} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Items", value: detailOrder.product },
                { label: "Total", value: `$${detailOrder.amount.toLocaleString()}`, mono: true },
                { label: "Order Date", value: detailOrder.date },
                { label: "Payment Method", value: detailOrder.method },
                { label: "Quantity", value: `${detailOrder.items} item(s)` },
              ].map((f) => (
                <div key={f.label} className="bg-bg-input rounded-xl p-3 border border-border-card">
                  <p className="text-[11px] text-text-dim mb-1">{f.label}</p>
                  <p className={`text-[13px] text-text-main font-medium ${f.mono ? "font-mono" : ""}`}>
                    {f.value}
                  </p>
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
                  setDetail(null);
                }}
              >
                Download Packing Slip
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  updateOrderStatus(detailOrder.id, "cancelled", `${detailOrder.id} refunded`, "error");
                  setDetail(null);
                }}
              >
                Refund
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* New Order Modal */}
      <Modal open={newOrderOpen} onClose={() => setNewOrderOpen(false)} title="Create Manual Order" size="sm">
        <form onSubmit={handleCreateOrder} className="space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-text-sub mb-1.5">Customer Name</label>
            <input
              required
              value={newForm.customer}
              onChange={(e) => setNewForm((f) => ({ ...f, customer: e.target.value }))}
              placeholder="e.g. Maya Patel"
              className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-text-sub mb-1.5">Product / SKU</label>
            <select
              value={newForm.product}
              onChange={(e) => setNewForm((f) => ({ ...f, product: e.target.value }))}
              className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus cursor-pointer"
            >
              <option>Wireless ANC Headphones</option>
              <option>Mechanical Keyboard Pro</option>
              <option>Ergonomic Desk Bundle × 4</option>
              <option>Minimalist Leather Tote</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-text-sub mb-1.5">Order Total (USD)</label>
            <input
              type="number"
              min="1"
              required
              value={newForm.amount}
              onChange={(e) => setNewForm((f) => ({ ...f, amount: e.target.value }))}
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
