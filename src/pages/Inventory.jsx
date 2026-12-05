import { useMemo, useState } from "react";
import { Icon, icons, StatusBadge } from "../components/Icon";
import { MetricCard } from "../components/Card";
import { PageHeader } from "../components/UI";
import { DataTable } from "../components/DataTable";

const STOCK = [
  { sku: "NB-EL-1042", product: "Nimbus Wireless Headphones", location: "Main Warehouse", onHand: 84, committed: 12, reorderAt: 20 },
  { sku: "NB-HM-2081", product: "Ceramic Pour-over Set", location: "Main Warehouse", onHand: 32, committed: 8, reorderAt: 12 },
  { sku: "NB-AC-3014", product: "Minimalist Leather Tote", location: "East Fulfillment", onHand: 4, committed: 2, reorderAt: 10 },
  { sku: "NB-AP-4106", product: "Everyday Cotton Overshirt", location: "East Fulfillment", onHand: 0, committed: 0, reorderAt: 8 },
  { sku: "NB-EL-1127", product: "Desk Charging Dock", location: "Main Warehouse", onHand: 21, committed: 7, reorderAt: 10 },
];

export default function Inventory() {
  const [query, setQuery] = useState("");
  const lowStock = STOCK.filter((item) => item.onHand <= item.reorderAt).length;
  const totalUnits = STOCK.reduce((total, item) => total + item.onHand, 0);
  const inventoryRows = useMemo(() => STOCK.map((item) => ({
    ...item,
    available: item.onHand - item.committed,
    status: item.onHand === 0 ? "out of stock" : item.onHand <= item.reorderAt ? "low stock" : "active",
  })), []);
  const filteredRows = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return inventoryRows;
    return inventoryRows.filter((item) =>
      [item.sku, item.product, item.location, item.status]
        .some((value) => value.toLowerCase().includes(search))
    );
  }, [inventoryRows, query]);
  const columns = [
    {
      key: "product",
      label: "Product",
      render: (item) => (
        <div>
          <p className="text-[12.5px] font-semibold text-text-main">{item.product}</p>
          <p className="text-[10.5px] text-text-dim font-mono mt-0.5">{item.sku}</p>
        </div>
      ),
    },
    { key: "location", label: "Location" },
    { key: "onHand", label: "On hand", align: "right", cellClassName: "font-mono" },
    { key: "committed", label: "Committed", align: "right", cellClassName: "font-mono" },
    { key: "available", label: "Available", align: "right", cellClassName: "font-mono font-semibold" },
    { key: "reorderAt", label: "Reorder at", align: "right", cellClassName: "font-mono" },
    {
      key: "status",
      label: "Status",
      render: (item) => <StatusBadge status={item.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Inventory"
        badge={`${lowStock} reorder alerts`}
        subtitle="Track available stock by fulfillment location and spot items that need replenishment."
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard label="Tracked SKUs" value={STOCK.length} sub="across 2 locations" icon={icons.layers} accent="var(--chart-1)" />
        <MetricCard label="Units on Hand" value={totalUnits} sub="before committed orders" icon={icons.package} accent="var(--chart-3)" />
        <MetricCard label="Reorder Alerts" value={lowStock} sub="at or below reorder point" icon={icons.alertTriangle} accent="var(--chart-2)" />
        <MetricCard label="Locations" value="2" sub="Main + East Fulfillment" icon={icons.globe} accent="var(--chart-5)" />
      </div>

      <DataTable
        title="Stock by location"
        subtitle="Available units are on-hand stock minus committed orders."
        icon={icons.layers}
        badge={`${filteredRows.length} stock records`}
        columns={columns}
        data={filteredRows}
        rowKey={(item) => `${item.sku}-${item.location}`}
        searchQuery={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search product, SKU, location…"
        onResetFilters={() => setQuery("")}
        exportFilename="nimbus-inventory.csv"
      />
      <p className="flex items-center gap-2 text-[11px] text-text-dim">
        <Icon path={icons.info} className="w-3.5 h-3.5 shrink-0" />
        Demo stock data only; inventory movements are not persisted.
      </p>
    </div>
  );
}
