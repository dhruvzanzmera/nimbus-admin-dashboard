import { Icon, icons } from "../components/Icon";
import { MetricCard } from "../components/Card";
import { PageHeader } from "../components/UI";
import { ACCESS_PAGES, ROLE_ACCESS } from "../auth";

const ROLES = Object.keys(ROLE_ACCESS);

export default function TeamAccess() {
  const pageCount = ACCESS_PAGES.length;
  const roleCount = ROLES.length;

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

      <section className="surface-card overflow-hidden rounded-2xl border border-border-card">
        <div className="px-5 py-4 border-b border-border-main">
          <h2 className="text-[13.5px] font-semibold text-text-main">Page access matrix</h2>
          <p className="text-[11.5px] text-text-sub mt-0.5">A check means the role can open that page. Restricted routes redirect to that role’s first available page.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bg-input/60">
              <tr className="text-[10px] uppercase tracking-wider text-text-dim">
                <th className="sticky left-0 bg-bg-input px-5 py-3 font-semibold">Page</th>
                {ROLES.map((role) => (
                  <th key={role} className="px-5 py-3 text-center font-semibold whitespace-nowrap">{role}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-main/60">
              {ACCESS_PAGES.map((page) => (
                <tr key={page.path} className="hover:bg-bg-hover/50">
                  <th scope="row" className="sticky left-0 bg-bg-card px-5 py-3 text-[12px] font-medium text-text-main whitespace-nowrap">
                    {page.label}
                  </th>
                  {ROLES.map((role) => {
                    const allowed = ROLE_ACCESS[role].includes(page.path);
                    return (
                      <td key={role} className="px-5 py-3 text-center">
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
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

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
