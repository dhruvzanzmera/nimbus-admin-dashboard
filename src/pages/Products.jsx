import { Icon, icons, StatusBadge } from "../components/Icon";
import { MetricCard } from "../components/Card";
import { PageHeader } from "../components/UI";

const PRODUCTS = [
  { sku: "NB-EL-1042", name: "Nimbus Wireless Headphones", category: "Electronics", price: 129, stock: 84, status: "active" },
  { sku: "NB-HM-2081", name: "Ceramic Pour-over Set", category: "Home & Living", price: 48, stock: 32, status: "active" },
  { sku: "NB-AC-3014", name: "Minimalist Leather Tote", category: "Accessories", price: 96, stock: 4, status: "low stock" },
  { sku: "NB-AP-4106", name: "Everyday Cotton Overshirt", category: "Apparel", price: 72, stock: 0, status: "out of stock" },
  { sku: "NB-EL-1127", name: "Desk Charging Dock", category: "Electronics", price: 59, stock: 21, status: "active" },
];

export default function Products() {
  const activeCount = PRODUCTS.filter((product) => product.status === "active").length;
  const lowStockCount = PRODUCTS.filter((product) => product.status === "low stock").length;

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

      <section className="surface-card overflow-hidden rounded-2xl border border-border-card">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border-main">
          <div>
            <h2 className="text-[13.5px] font-semibold text-text-main">Product catalog</h2>
            <p className="text-[11.5px] text-text-sub mt-0.5">Sample catalog data for the current store.</p>
          </div>
          <span className="text-[11px] text-text-dim">Updated today</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bg-input/60">
              <tr className="text-[10px] uppercase tracking-wider text-text-dim">
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold text-right">Price</th>
                <th className="px-5 py-3 font-semibold text-right">Stock</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-main/60">
              {PRODUCTS.map((product) => (
                <tr key={product.sku} className="hover:bg-bg-hover/50">
                  <td className="px-5 py-3.5">
                    <p className="text-[12.5px] font-semibold text-text-main">{product.name}</p>
                    <p className="text-[10.5px] text-text-dim font-mono mt-0.5">{product.sku}</p>
                  </td>
                  <td className="px-5 py-3.5 text-[12px] text-text-sub">{product.category}</td>
                  <td className="px-5 py-3.5 text-right text-[12px] font-mono text-text-main">${product.price.toFixed(2)}</td>
                  <td className="px-5 py-3.5 text-right text-[12px] font-mono text-text-main">{product.stock}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={product.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-border-main flex items-center gap-2 text-[11px] text-text-dim">
          <Icon path={icons.info} className="w-3.5 h-3.5 shrink-0" />
          This catalog is demo data; product edits are not persisted.
        </div>
      </section>
    </div>
  );
}
