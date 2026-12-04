import { useState, useMemo } from "react";
import { Icon, icons } from "../components/Icon";
import { Card, MetricCard } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { Button, PageHeader, useToast, Toast } from "../components/UI";
import { FinancialComparisonChart, InteractiveDonutCard, RetentionCohortCard } from "../components/Charts";

const MONTHLY = [
  { month: "Jan", revenue: 18200, expenses: 9100,  profit: 9100 },
  { month: "Feb", revenue: 21400, expenses: 10200, profit: 11200 },
  { month: "Mar", revenue: 19800, expenses: 9800,  profit: 10000 },
  { month: "Apr", revenue: 24600, expenses: 11400, profit: 13200 },
  { month: "May", revenue: 28100, expenses: 12100, profit: 16000 },
  { month: "Jun", revenue: 31500, expenses: 13200, profit: 18300 },
  { month: "Jul", revenue: 29700, expenses: 12800, profit: 16900 },
  { month: "Aug", revenue: 34200, expenses: 14100, profit: 20100 },
];

const CATEGORIES = [
  { source: "Electronics & Audio",  revenue: 119440, pct: 42.0, orders: 642,  growth: 16.4, up: true },
  { source: "Apparel & Footwear",   revenue: 79630,  pct: 28.0, orders: 1120, growth: 11.2, up: true },
  { source: "Home & Living",        revenue: 51190,  pct: 18.0, orders: 418,  growth: 7.8,  up: true },
  { source: "Bags & Accessories",   revenue: 22750,  pct: 8.0,  orders: 290,  growth: 2.4,  up: false },
  { source: "Gift Bundles",         revenue: 11381,  pct: 4.0,  orders: 134,  growth: 21.5, up: true },
];

const COHORTS = [
  { month: "Mar 2024", size: 412, values: [100, 91, 86, 82, 79, 77] },
  { month: "Apr 2024", size: 468, values: [100, 93, 88, 84, 81, null] },
  { month: "May 2024", size: 519, values: [100, 94, 90, 87, null, null] },
  { month: "Jun 2024", size: 584, values: [100, 95, 92, null, null, null] },
  { month: "Jul 2024", size: 641, values: [100, 96, null, null, null, null] },
];

const REVENUE_MIX = {
  title: "Sales by Category",
  subtitle: "YTD gross merchandise share",
  total: "$284k",
  caption: "gross sales",
  badge: "+12.4% YoY",
  segments: [
    { label: "Electronics", value: 42.0, color: "var(--chart-1)" },
    { label: "Apparel", value: 28.0, color: "var(--chart-2)" },
    { label: "Home & Living", value: 18.0, color: "var(--chart-4)" },
    { label: "Accessories & Gifts", value: 12.0, color: "var(--chart-3)" },
  ],
};

const COLS = [
  {
    key: "source",
    label: "Product Category",
    cellClassName: "font-semibold text-text-main",
  },
  {
    key: "revenue",
    label: "Gross Sales",
    align: "right",
    sortValue: (r) => r.revenue,
    cellClassName: "font-mono font-semibold text-text-main tabular-nums",
    render: (r) => `$${r.revenue.toLocaleString()}`,
  },
  {
    key: "pct",
    label: "% of Store",
    align: "right",
    sortValue: (r) => r.pct,
    cellClassName: "text-text-sub font-mono tabular-nums",
    render: (r) => `${r.pct}%`,
  },
  {
    key: "orders",
    label: "Orders",
    align: "right",
    sortValue: (r) => r.orders,
    cellClassName: "text-text-muted font-mono tabular-nums",
  },
  {
    key: "growth",
    label: "YoY Growth",
    sortValue: (r) => (r.up ? r.growth : -r.growth),
    render: (r) => (
      <div className="flex items-center gap-2.5 min-w-[140px]">
        <span
          className={`inline-flex items-center gap-1 text-[12px] font-semibold tabular-nums ${
            r.up ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
          }`}
        >
          <Icon path={r.up ? icons.trendingUp : icons.trendingDown} className="w-3 h-3" />
          {r.up ? "+" : "-"}
          {r.growth}%
        </span>
        <div className="flex-1 bg-bg-hover rounded-full h-1.5 w-20 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(r.growth * 4, 100)}%`,
              background: r.up ? "var(--chart-3)" : "var(--status-danger)",
            }}
          />
        </div>
      </div>
    ),
  },
];

export default function Revenue() {
  const [query, setQuery] = useState("");
  const { toasts, show } = useToast();

  const totalRevenue = MONTHLY.reduce((a, m) => a + m.revenue, 0);
  const totalProfit = MONTHLY.reduce((a, m) => a + m.profit, 0);
  const totalExpenses = MONTHLY.reduce((a, m) => a + m.expenses, 0);
  const avgMargin = ((totalProfit / totalRevenue) * 100).toFixed(1);

  const filteredCategories = useMemo(() => {
    const q = query.toLowerCase();
    return CATEGORIES.filter((s) => s.source.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="space-y-6">
      <Toast toasts={toasts} />

      {/* Header */}
      <PageHeader
        eyebrow="Store Financial Intelligence"
        title="Revenue"
        badge="Jan–Aug 2024"
        subtitle="Gross store sales, COGS & shipping margins, repeat buyer cohorts, and category breakdown."
        actions={
          <Button variant="secondary" icon={icons.download} onClick={() => show("Sales ledger exported!", "success")}>
            Export Ledger
          </Button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Gross Sales"
          value={`$${(totalRevenue / 1000).toFixed(1)}k`}
          sub="Jan–Aug storefront revenue"
          delta={12.4}
          up={true}
          icon={icons.trendingUp}
          accent="var(--chart-1)"
          spark={MONTHLY.map((m) => m.revenue)}
        />
        <MetricCard
          label="Net Profit"
          value={`$${(totalProfit / 1000).toFixed(1)}k`}
          sub={`${avgMargin}% net profit margin`}
          delta={15.2}
          up={true}
          icon={icons.award}
          accent="var(--chart-3)"
          spark={MONTHLY.map((m) => m.profit)}
        />
        <MetricCard
          label="COGS & Shipping"
          value={`$${(totalExpenses / 1000).toFixed(1)}k`}
          sub="Inventory, packing & carrier fees"
          delta={4.1}
          up={false}
          icon={icons.package}
          accent="var(--chart-4)"
          spark={MONTHLY.map((m) => m.expenses)}
        />
        <MetricCard
          label="MoM Growth"
          value="+15.2%"
          sub="Aug ($34.2k) vs Jul ($29.7k)"
          delta={8.2}
          up={true}
          icon={icons.zap}
          accent="var(--chart-2)"
          progress={{ label: "Q3 Sales Target ($250k)", value: totalRevenue, max: 250000 }}
        />
      </div>

      {/* Complex Multi-mode Financial Comparison Chart */}
      <Card
        title="Monthly Sales & Margin Breakdown"
        subtitle="Compare gross sales, COGS & shipping expenses, net profit, and margin across Jan–Aug 2024"
        icon={icons.barChart}
        badge="8 months"
      >
        <FinancialComparisonChart data={MONTHLY} />
      </Card>

      {/* Cohort Retention Matrix + Category Mix Donut (aligned flush!) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-stretch">
        <div className="xl:col-span-2">
          <RetentionCohortCard cohorts={COHORTS} />
        </div>
        <div className="flex flex-col gap-4">
          <InteractiveDonutCard {...REVENUE_MIX} />
          <Card
            title="Store Unit Economics"
            subtitle="Key e-commerce profitability benchmarks"
            icon={icons.target}
            className="flex-1"
          >
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Avg Order Value", val: "$118.40", note: "+6.4% MoM" },
                { label: "Repeat Buyer Rate", val: "38.4%", note: "Target >35%" },
                { label: "Cart Recovery", val: "21.6%", note: "Automated flows" },
                { label: "Return Rate", val: "2.1%", note: "Industry avg 8%" },
              ].map((m) => (
                <div
                  key={m.label}
                  className="bg-bg-input rounded-xl p-3 border border-border-card"
                >
                  <p className="text-[11px] text-text-sub">{m.label}</p>
                  <p className="text-[17px] font-bold font-display text-text-main mt-0.5 tabular-nums">
                    {m.val}
                  </p>
                  <p className="text-[10px] text-text-dim mt-0.5">{m.note}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Revenue by Category DataTable */}
      <DataTable
        title="Revenue by Category"
        subtitle="Breakdown of storefront product categories"
        icon={icons.layers}
        badge={`${filteredCategories.length} categories`}
        columns={COLS}
        data={filteredCategories}
        rowKey={(r) => r.source}
        searchQuery={query}
        onSearchChange={setQuery}
        searchPlaceholder="Filter categories…"
        onResetFilters={() => setQuery("")}
        initialPageSize={10}
        pageSizeOptions={[10, 20, 30, 40, 50]}
        exportFilename="nimbus-store-categories.csv"
        onExport={(count) => show(`Exported ${count} categories`, "success")}
        defaultSort={{ key: "revenue", dir: "desc" }}
      />
    </div>
  );
}
