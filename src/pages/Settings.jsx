import { useState } from "react";
import { Icon, icons } from "../components/Icon";
import { Card } from "../components/Card";
import { Button, PageHeader, Toggle, Toast, useToast, Avatar } from "../components/UI";

function Section({ title, description, icon, children }) {
  return (
    <Card title={title} subtitle={description} icon={icon} padding="none">
      <div className="px-6 py-2 divide-y divide-border-main/50">{children}</div>
    </Card>
  );
}

function Row({ label, desc, children }) {
  return (
    <div className="flex items-start justify-between gap-6 py-4">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-text-main">{label}</p>
        {desc && <p className="text-[12px] text-text-dim mt-0.5">{desc}</p>}
      </div>
      <div className="shrink-0 flex items-center">{children}</div>
    </div>
  );
}

function InputField({ label, defaultValue, type = "text", placeholder }) {
  return (
    <div>
      <label className="block text-[12px] font-medium text-text-sub mb-1.5">{label}</label>
      <input
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus placeholder:text-text-dim transition-colors"
      />
    </div>
  );
}

const TABS = ["Store Profile", "Notifications", "Security", "API & Webhooks", "Plan & Payouts", "Danger Zone"];

export default function Settings() {
  const [tab, setTab] = useState("Store Profile");
  const [notif, setNotif] = useState({
    orderEmails: true,
    lowStockSlack: true,
    smsShipping: false,
    weeklySales: true,
    disputes: true,
    payouts: true,
  });
  const [sec, setSec] = useState({ twofa: true, loginAlerts: true });
  const { toasts, show } = useToast();

  const API_KEYS = [
    { name: "Storefront Checkout Key", key: "nim_live_••••••••••••4f2a", created: "Jan 12, 2024", lastUsed: "2m ago", scope: "Checkout & Cart" },
    { name: "Catalog Read-Only Key",   key: "nim_pub_••••••••••••8c1e",  created: "Mar 5, 2024",  lastUsed: "1d ago", scope: "Products & Stock" },
    { name: "Fulfillment Webhook",     key: "whsec_••••••••••••2b7d",    created: "Jun 20, 2024", lastUsed: "5m ago", scope: "Order Events" },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <Toast toasts={toasts} />

      {/* Header */}
      <PageHeader
        eyebrow="Store Console"
        title="Settings"
        subtitle="Configure your storefront profile, order alerts, carrier webhooks, and payout banking."
      />

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto bg-bg-input border border-border-card rounded-2xl p-1.5 no-scrollbar">
        {TABS.map((t) => (
          <button
            type="button"
            key={t}
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 rounded-xl text-[12px] font-medium transition-all whitespace-nowrap cursor-pointer ${
              tab === t
                ? "bg-bg-card text-text-main shadow-xs border border-border-card/70"
                : "text-text-sub hover:text-text-muted border border-transparent"
            } ${t === "Danger Zone" ? "text-red-500 hover:text-red-400" : ""}`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Store Profile Tab */}
      {tab === "Store Profile" && (
        <div className="space-y-5">
          <Section title="Store Manager" description="Update your merchant owner contact details" icon={icons.users}>
            <div className="py-5">
              <div className="flex items-center gap-4 mb-6">
                <div className="relative">
                  <Avatar name="Riya Jain" size="xl" />
                  <button
                    type="button"
                    aria-label="Edit avatar"
                    onClick={() => show("Avatar picker coming soon", "default")}
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-accent flex items-center justify-center text-accent-foreground hover:bg-accent-hover transition-colors shadow cursor-pointer"
                  >
                    <Icon path={icons.edit} className="w-3 h-3" />
                  </button>
                </div>
                <div>
                  <p className="text-[15px] font-bold text-text-main">Riya Jain</p>
                  <p className="text-[12px] text-text-sub">riya@nimbusstore.com</p>
                  <button
                    type="button"
                    onClick={() => show("Avatar picker coming soon", "default")}
                    className="text-[12px] text-accent hover:underline mt-1 cursor-pointer"
                  >
                    Change photo
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField label="Owner Name"   defaultValue="Riya Jain" />
                <InputField label="Display Name" defaultValue="Riya" />
                <InputField label="Support Email" defaultValue="support@nimbusstore.com" type="email" />
                <InputField label="Store Phone"  defaultValue="+1 (415) 890-4321" type="tel" />
                <InputField label="Store Brand"  defaultValue="Nimbus Goods Co." />
                <InputField label="Role"         defaultValue="Store Manager" />
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-medium text-text-sub mb-1.5">Storefront Description</label>
                  <textarea
                    defaultValue="Curated modern workspace hardware, apparel, and minimalist everyday carry shipped worldwide."
                    rows={3}
                    className="w-full bg-bg-input border border-border-card rounded-xl px-4 py-2.5 text-[13px] text-text-main outline-none focus:border-border-focus resize-none transition-colors"
                  />
                </div>
              </div>
              <div className="flex justify-end mt-4 gap-2">
                <Button variant="primary" onClick={() => show("Store profile saved!", "success")}>
                  Save Changes
                </Button>
              </div>
            </div>
          </Section>

          <Section title="Storefront Configuration" description="Domain, currency, and fulfillment timezone" icon={icons.cart}>
            <Row label="Store Name" desc="Shown on checkout receipts & packing slips">
              <input
                defaultValue="Nimbus Goods Co."
                className="bg-bg-input border border-border-card rounded-xl px-3 py-1.5 text-[13px] text-text-main outline-none focus:border-border-focus w-44 transition-colors"
              />
            </Row>
            <Row label="Storefront Domain" desc="Primary customer shop URL">
              <div className="flex items-center gap-1 bg-bg-input border border-border-card rounded-xl px-3 py-1.5">
                <span className="text-[12px] text-text-dim">https://</span>
                <input
                  defaultValue="nimbusgoods.shop"
                  className="bg-transparent text-[13px] text-text-main outline-none w-32"
                />
              </div>
            </Row>
            <Row label="Default Currency & Timezone" desc="Used for order cutoffs and tax reports">
              <select className="bg-bg-input border border-border-card rounded-xl px-3 py-1.5 text-[13px] text-text-muted outline-none cursor-pointer">
                <option>USD ($) · America/New_York</option>
                <option>EUR (€) · Europe/Berlin</option>
                <option>INR (₹) · Asia/Kolkata</option>
              </select>
            </Row>
          </Section>
        </div>
      )}

      {/* Notifications Tab */}
      {tab === "Notifications" && (
        <Section title="Order & Inventory Alerts" description="Choose when store events notify your team" icon={icons.bell}>
          <Row label="New Order Emails" desc="Send instant summary on completed checkouts">
            <Toggle label="New Order Emails" on={notif.orderEmails} onChange={(v) => setNotif((n) => ({ ...n, orderEmails: v }))} />
          </Row>
          <Row label="Low Stock Slack Alerts" desc="Alert warehouse channel when SKU drops below 5 units">
            <Toggle label="Low Stock Slack Alerts" on={notif.lowStockSlack} onChange={(v) => setNotif((n) => ({ ...n, lowStockSlack: v }))} />
          </Row>
          <Row label="SMS Delivery Exceptions" desc="Immediate SMS for failed carrier deliveries">
            <Toggle label="SMS Delivery Exceptions" on={notif.smsShipping} onChange={(v) => setNotif((n) => ({ ...n, smsShipping: v }))} />
          </Row>
          <Row label="Weekly Sales Digest" desc="Revenue, AOV, and top SKUs every Monday 9 AM">
            <Toggle label="Weekly Sales Digest" on={notif.weeklySales} onChange={(v) => setNotif((n) => ({ ...n, weeklySales: v }))} />
          </Row>
          <Row label="Refund & Chargeback Alerts" desc="Immediate notice for payment disputes">
            <Toggle label="Refund & Chargeback Alerts" on={notif.disputes} onChange={(v) => setNotif((n) => ({ ...n, disputes: v }))} />
          </Row>
          <Row label="Payout Settlement Alerts" desc="Notify when bank transfers clear">
            <Toggle label="Payout Settlement Alerts" on={notif.payouts} onChange={(v) => setNotif((n) => ({ ...n, payouts: v }))} />
          </Row>
          <div className="py-3 flex justify-end">
            <Button variant="primary" onClick={() => show("Alert preferences saved!", "success")}>
              Save Preferences
            </Button>
          </div>
        </Section>
      )}

      {/* Security Tab */}
      {tab === "Security" && (
        <div className="space-y-5">
          <Section title="Merchant Authentication" description="Protect store payouts and customer data" icon={icons.shield}>
            <Row label="Two-Factor Authentication" desc="Require OTP before exporting orders or changing bank info">
              <Toggle label="Two-Factor Authentication" on={sec.twofa} onChange={(v) => setSec((s) => ({ ...s, twofa: v }))} />
            </Row>
            <Row label="Login Notifications" desc="Email alert on new admin sign-in">
              <Toggle label="Login Notifications" on={sec.loginAlerts} onChange={(v) => setSec((s) => ({ ...s, loginAlerts: v }))} />
            </Row>
            <Row label="Change Password" desc="Last changed 3 months ago">
              <button
                type="button"
                onClick={() => show("Password reset email sent!", "success")}
                className="text-[12px] text-accent border border-accent/30 px-3 py-1.5 rounded-xl hover:bg-accent-light transition-colors cursor-pointer"
              >
                Reset Password
              </button>
            </Row>
          </Section>
          <Section title="Active Staff Sessions" description="Devices currently logged into store admin" icon={icons.lock}>
            {[
              { device: "MacBook Pro",       location: "San Francisco, US", time: "Current session", current: true },
              { device: "Warehouse Tablet",  location: "Oakland, US",       time: "2 hours ago",     current: false },
              { device: "Chrome on Windows", location: "Austin, US",        time: "3 days ago",      current: false },
            ].map((s, i) => (
              <Row
                key={i}
                label={
                  <span>
                    {s.device}
                    {s.current && (
                      <span className="ml-2 text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/20">
                        Current
                      </span>
                    )}
                  </span>
                }
                desc={`${s.location} · ${s.time}`}
              >
                {!s.current && (
                  <button
                    type="button"
                    onClick={() => show("Session revoked", "default")}
                    className="text-[12px] text-red-500 border border-red-500/25 px-3 py-1.5 rounded-xl hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    Revoke
                  </button>
                )}
              </Row>
            ))}
            <div className="py-3 flex justify-end">
              <button
                type="button"
                onClick={() => show("All other sessions revoked", "error")}
                className="text-[12px] text-red-500 border border-red-500/25 px-4 py-2 rounded-xl hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                Revoke All Other Sessions
              </button>
            </div>
          </Section>
        </div>
      )}

      {/* API & Webhooks Tab */}
      {tab === "API & Webhooks" && (
        <div className="space-y-5">
          <div className="flex justify-between items-center gap-3 flex-wrap">
            <p className="text-[13px] text-text-sub font-medium">Manage storefront keys and fulfillment webhooks</p>
            <Button variant="primary" size="sm" icon={icons.plus} onClick={() => show("New storefront key created!", "success")}>
              New Key
            </Button>
          </div>
          <div className="space-y-3">
            {API_KEYS.map((k, i) => (
              <Card key={i} hoverable padding="md">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-[13px] font-semibold text-text-main">{k.name}</p>
                      <span className="text-[10px] bg-bg-hover text-text-sub px-2 py-0.5 rounded-full border border-border-card">
                        {k.scope}
                      </span>
                    </div>
                    <p className="font-mono text-[12px] text-accent bg-bg-input px-3 py-1.5 rounded-lg border border-border-card inline-block">
                      {k.key}
                    </p>
                    <p className="text-[11px] text-text-dim mt-2">
                      Created {k.created} · Last used {k.lastUsed}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Copy ${k.name}`}
                      onClick={() => show("Key copied!", "success")}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-text-dim hover:text-accent hover:bg-accent-light transition-colors cursor-pointer"
                    >
                      <Icon path={icons.copy} className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Revoke ${k.name}`}
                      onClick={() => show("Key revoked", "error")}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-text-dim hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <Icon path={icons.trash} className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Plan & Payouts Tab */}
      {tab === "Plan & Payouts" && (
        <div className="space-y-5">
          <Card padding="md" variant="accent">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] text-text-sub uppercase tracking-wider font-medium">Commerce Plan</p>
                <p className="text-[20px] font-bold text-text-main font-display mt-1">Nimbus Commerce Pro</p>
                <p className="text-[13px] text-text-sub mt-0.5">$79/month + 0.5% transaction fee · Renews Sep 1, 2024</p>
              </div>
              <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Active
              </span>
            </div>
            <button
              type="button"
              onClick={() => show("Opening merchant billing portal…", "default")}
              className="mt-4 text-[13px] text-accent border border-accent/30 px-4 py-2 rounded-xl hover:bg-accent-light transition-colors cursor-pointer"
            >
              Manage Plan
            </button>
          </Card>
          <Section title="Payout Bank & Card" description="Where store sales are deposited" icon={icons.creditCard}>
            <Row label="Mercury Checking •••• 8821" desc="Daily automatic payouts · Next: $4,290">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => show("Payout bank updated!", "success")}
                  className="text-[12px] text-accent border border-accent/30 px-3 py-1.5 rounded-xl hover:bg-accent-light transition-colors cursor-pointer font-semibold"
                >
                  Update
                </button>
              </div>
            </Row>
          </Section>
          <Section title="Recent Payouts" description="Completed bank transfers" icon={icons.file}>
            {[
              { date: "Aug 20, 2024", desc: "Daily Store Payout #412", amount: "$14,280" },
              { date: "Aug 19, 2024", desc: "Daily Store Payout #411", amount: "$9,840" },
              { date: "Aug 18, 2024", desc: "Daily Store Payout #410", amount: "$11,120" },
            ].map((inv, i) => (
              <Row key={i} label={inv.desc} desc={inv.date}>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[13px] font-semibold text-emerald-600 dark:text-emerald-400">{inv.amount}</span>
                  <button
                    type="button"
                    aria-label={`Download ${inv.desc} statement`}
                    onClick={() => show("Payout statement downloaded!", "success")}
                    className="w-7 h-7 flex items-center justify-center rounded-lg text-text-dim hover:text-accent hover:bg-accent-light transition-colors cursor-pointer"
                  >
                    <Icon path={icons.download} className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Row>
            ))}
          </Section>
        </div>
      )}

      {/* Danger Zone Tab */}
      {tab === "Danger Zone" && (
        <div className="space-y-4">
          <Card variant="danger" padding="md">
            <p className="text-[13px] font-semibold text-red-500">Danger Zone</p>
            <p className="text-[12px] text-text-sub mt-0.5">
              These storefront actions affect live customer checkouts. Proceed carefully.
            </p>
          </Card>
          {[
            { title: "Export Catalog & Orders", desc: "Download a complete CSV/JSON backup of products, customers, and orders.", btn: "Export Store", danger: false, action: () => show("Store export started!", "success") },
            { title: "Enable Maintenance Mode", desc: "Temporarily pause storefront checkouts while updating inventory.", btn: "Pause Checkout", danger: false, action: () => show("Storefront placed in maintenance mode", "default") },
            { title: "Transfer Store Ownership", desc: "Transfer full merchant ownership to another administrator.", btn: "Transfer", danger: false, action: () => show("Ownership transfer initiated", "default") },
            { title: "Close Storefront", desc: "Permanently close this store and archive all order records. Cannot be undone.", btn: "Close Store", danger: true, action: () => show("Store closure cancelled in demo", "error") },
          ].map((item) => (
            <Card key={item.title} variant={item.danger ? "danger" : "default"} padding="md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-semibold text-text-main">{item.title}</p>
                  <p className="text-[12px] text-text-sub mt-0.5">{item.desc}</p>
                </div>
                <Button
                  variant={item.danger ? "danger" : "secondary"}
                  size="sm"
                  onClick={item.action}
                  className="self-start sm:self-auto"
                >
                  {item.btn}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
