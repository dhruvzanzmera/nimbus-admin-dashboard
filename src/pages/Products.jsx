import { useMemo, useState } from "react";
import { Icon, icons, StatusBadge } from "../components/Icon";
import { MetricCard } from "../components/Card";
import { PageHeader } from "../components/UI";
import { DataTable } from "../components/DataTable";

const PRODUCTS = [
  { sku: "NB-EL-1042", name: "Nimbus Wireless Headphones", category: "Electronics", price: 129, stock: 84, status: "active" },
  { sku: "NB-HM-2081", name: "Ceramic Pour-over Set", category: "Home & Living", price: 48, stock: 32, status: "active" },
  { sku: "NB-AC-3014", name: "Minimalist Leather Tote", category: "Accessories", price: 96, stock: 4, status: "low stock" },
  { sku: "NB-AP-4106", name: "Everyday Cotton Overshirt", category: "Apparel", price: 72, stock: 0, status: "out of stock" },
  { sku: "NB-EL-1127", name: "Desk Charging Dock", category: "Electronics", price: 59, stock: 21, status: "active" },
];

export default function Products() {
  const [query, setQuery] = useState("");
  const activeCount = PRODUCTS.filter((product) => product.status === "active").length;
  const lowStockCount = PRODUCTS.filter((product) => product.status === "low stock").length;
  const filteredProducts = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return PRODUCTS;
    return PRODUCTS.filter((product) =>
      [product.sku, product.name, product.category, product.status]
        .some((value) => value.toLowerCase().includes(search))
    );
  }, [query]);
  const columns = [
    {
      key: "name",
      label: "Product",
      render: (product) => (
        <div>
          <p className="text-[12.5px] font-semibold text-text-main">{product.name}</p>
          <p className="text-[10.5px] text-text-dim font-mono mt-0.5">{product.sku}</p>
        </div>
      ),
    },
    { key: "category", label: "Category" },
    {
      key: "price",
      label: "Price",
      align: "right",
      sortValue: (product) => product.price,
      render: (product) => `$${product.price.toFixed(2)}`,
      cellClassName: "font-mono",
    },
    { key: "stock", label: "Stock", align: "right", cellClassName: "font-mono" },
    {
      key: "status",
      label: "Status",
      render: (product) => <StatusBadge status={product.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog"
        title="Products"
        badge={`${PRODUCTS.length} products`}
        subtitle="A snapshot of your product catalog, pricing, and availability."
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard label="Catalog Items" value={PRODUCTS.length} sub="across all categories" icon={icons.package} accent="var(--chart-1)" />
        <MetricCard label="Active" value={activeCount} sub="available to customers" icon={icons.checkCircle} accent="var(--chart-3)" />
        <MetricCard label="Low Stock" value={lowStockCount} sub="replenishment recommended" icon={icons.alertTriangle} accent="var(--chart-2)" />
        <MetricCard label="Out of Stock" value={PRODUCTS.filter((product) => product.stock === 0).length} sub="currently unavailable" icon={icons.xCircle} accent="var(--chart-5)" />
      </div>

      <DataTable
        title="Product catalog"
        subtitle="Sample catalog data for the current store."
        icon={icons.package}
        badge={`${filteredProducts.length} products`}
        columns={columns}
        data={filteredProducts}
        rowKey={(product) => product.sku}
        searchQuery={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search product, SKU, category…"
        onResetFilters={() => setQuery("")}
        exportFilename="nimbus-products.csv"
      />
      <p className="flex items-center gap-2 text-[11px] text-text-dim">
        <Icon path={icons.info} className="w-3.5 h-3.5 shrink-0" />
        This catalog is demo data; product edits are not persisted.
      </p>
    </div>
  );
}
