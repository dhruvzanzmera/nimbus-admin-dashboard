import { Icon, icons, StatusBadge } from "../components/Icon";
import { MetricCard } from "../components/Card";
import { PageHeader } from "../components/UI";

const STOCK = [
  { sku: "NB-EL-1042", product: "Nimbus Wireless Headphones", location: "Main Warehouse", onHand: 84, committed: 12, reorderAt: 20 },
  { sku: "NB-HM-2081", product: "Ceramic Pour-over Set", location: "Main Warehouse", onHand: 32, committed: 8, reorderAt: 12 },
  { sku: "NB-AC-3014", product: "Minimalist Leather Tote", location: "East Fulfillment", onHand: 4, committed: 2, reorderAt: 10 },
  { sku: "NB-AP-4106", product: "Everyday Cotton Overshirt", location: "East Fulfillment", onHand: 0, committed: 0, reorderAt: 8 },
  { sku: "NB-EL-1127", product: "Desk Charging Dock", location: "Main Warehouse", onHand: 21, committed: 7, reorderAt: 10 },
];

export default function Inventory() {
  const lowStock = STOCK.filter((item) => item.onHand <= item.reorderAt).length;
  const totalUnits = STOCK.reduce((total, item) => total + item.onHand, 0);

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

      <section className="surface-card overflow-hidden rounded-2xl border border-border-card">
        <div className="px-5 py-4 border-b border-border-main">
          <h2 className="text-[13.5px] font-semibold text-text-main">Stock by location</h2>
          <p className="text-[11.5px] text-text-sub mt-0.5">Available units are on-hand stock minus committed orders.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bg-input/60">
              <tr className="text-[10px] uppercase tracking-wider text-text-dim">
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">Location</th>
                <th className="px-5 py-3 font-semibold text-right">On hand</th>
                <th className="px-5 py-3 font-semibold text-right">Committed</th>
                <th className="px-5 py-3 font-semibold text-right">Available</th>
                <th className="px-5 py-3 font-semibold text-right">Reorder at</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-main/60">
              {STOCK.map((item) => {
                const available = item.onHand - item.committed;
                const status = item.onHand === 0 ? "out of stock" : item.onHand <= item.reorderAt ? "low stock" : "active";
                return (
                  <tr key={`${item.sku}-${item.location}`} className="hover:bg-bg-hover/50">
                    <td className="px-5 py-3.5">
                      <p className="text-[12.5px] font-semibold text-text-main">{item.product}</p>
                      <p className="text-[10.5px] text-text-dim font-mono mt-0.5">{item.sku}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[12px] text-text-sub">{item.location}</td>
                    <td className="px-5 py-3.5 text-right text-[12px] font-mono text-text-main">{item.onHand}</td>
                    <td className="px-5 py-3.5 text-right text-[12px] font-mono text-text-sub">{item.committed}</td>
                    <td className="px-5 py-3.5 text-right text-[12px] font-mono font-semibold text-text-main">{available}</td>
                    <td className="px-5 py-3.5 text-right text-[12px] font-mono text-text-sub">{item.reorderAt}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-border-main flex items-center gap-2 text-[11px] text-text-dim">
          <Icon path={icons.info} className="w-3.5 h-3.5 shrink-0" />
          Demo stock data only; inventory movements are not persisted.
        </div>
      </section>
    </div>
  );
}
