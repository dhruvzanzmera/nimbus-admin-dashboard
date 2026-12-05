import { useMemo, useState } from "react";
import { Icon, icons } from "../components/Icon";
import { MetricCard } from "../components/Card";
import { PageHeader } from "../components/UI";
import { DataTable } from "../components/DataTable";
import { ACCESS_PAGES, ROLE_ACCESS } from "../auth";

const ROLES = Object.keys(ROLE_ACCESS);

export default function TeamAccess() {
  const [query, setQuery] = useState("");
  const pageCount = ACCESS_PAGES.length;
  const roleCount = ROLES.length;
  const filteredPages = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return ACCESS_PAGES;
    return ACCESS_PAGES.filter((page) =>
      `${page.label} ${page.path}`.toLowerCase().includes(search)
    );
  }, [query]);
  const columns = [
    { key: "label", label: "Page", sortValue: (page) => page.label },
    ...ROLES.map((role) => ({
      key: role,
      label: role,
      sortable: false,
      align: "center",
      render: (page) => {
        const allowed = ROLE_ACCESS[role].includes(page.path);
        return (
          <span
            role="img"
            className={`inline-flex items-center justify-center w-7 h-7 rounded-lg border ${
              allowed
                ? "text-success bg-success/10 border-success/20"
                : "text-text-dim bg-bg-input border-border-card"
            }`}
            aria-label={`${allowed ? "Allowed" : "Restricted"} for ${role}`}
            title={allowed ? "Allowed" : "Restricted"}
          >
            <Icon path={allowed ? icons.check : icons.x} className="w-3.5 h-3.5" />
          </span>
        );
      },
    })),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Team & Access"
        badge={`${roleCount} roles`}
        subtitle="Understand which pages are available to each demo role. Access is read-only on this page."
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard label="Roles" value={roleCount} sub="preconfigured demo roles" icon={icons.users} accent="var(--chart-1)" />
        <MetricCard label="Pages" value={pageCount} sub="protected app modules" icon={icons.grid} accent="var(--chart-2)" />
        <MetricCard label="Full Access" value={ROLE_ACCESS["Super Admin"].length} sub="pages for Super Admin" icon={icons.shield} accent="var(--chart-3)" />
        <MetricCard label="Staff Access" value={ROLE_ACCESS.Staff.length} sub="operational pages" icon={icons.lock} accent="var(--chart-5)" />
      </div>

      <DataTable
        title="Page access matrix"
        subtitle="A check means the role can open that page. Restricted routes redirect to that role’s first available page."
        icon={icons.shield}
        badge={`${filteredPages.length} pages`}
        columns={columns}
        data={filteredPages}
        rowKey={(page) => page.path}
        searchQuery={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search pages…"
        onResetFilters={() => setQuery("")}
        enableColumnVisibility={false}
        enableDensityToggle={false}
        enableExport={false}
      />

      <div className="rounded-2xl border border-accent-border/50 bg-accent-light/50 p-4 flex gap-3">
        <Icon path={icons.info} className="w-4 h-4 text-accent mt-0.5 shrink-0" />
        <div>
          <p className="text-[12px] font-semibold text-text-main">Demo authorization model</p>
          <p className="text-[11.5px] leading-relaxed text-text-sub mt-1">
            These role rules control navigation and page rendering in this frontend demo. A production app must also enforce permissions on its server and APIs.
          </p>
        </div>
      </div>
    </div>
  );
}
