import { useState, useEffect, useRef, useMemo } from "react";
import { BrowserRouter, Routes, Route, NavLink, useLocation, Link, useNavigate, Navigate } from "react-router-dom";
import { Icon, icons } from "./components/Icon";
import { Avatar, Modal } from "./components/UI";
import Auth from "./pages/Auth";
import Overview from "./pages/Overview";
import Users from "./pages/Users";
import Orders from "./pages/Orders";
import Revenue from "./pages/Revenue";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import {
  authenticate,
  clearSession,
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
  getSession,
  registerUser,
  ROLE_ACCESS,
  saveSession,
  resetUserPassword,
  changeUserPassword,
} from "./auth";

/* ── Nav config ── */
const NAV_GROUPS = [
  {
    label: "Storefront",
    items: [
      { to: "/", label: "Overview", icon: icons.grid, badge: null },
      { to: "/users", label: "Customers", icon: icons.users, badge: "12" },
      { to: "/orders", label: "Orders", icon: icons.cart, badge: "5" },
      { to: "/revenue", label: "Revenue", icon: icons.chart, badge: null },
    ],
  },
  {
    label: "Analytics",
    items: [
      { to: "/reports", label: "Reports", icon: icons.file, badge: "3" },
    ],
  },
  {
    label: "System",
    items: [
      { to: "/settings", label: "Settings", icon: icons.settings, badge: null },
    ],
  },
];

const PAGE_META = {
  "/": { title: "Overview", icon: icons.grid, description: "Monitor store sales, checkout conversion, fulfillment status, and live orders." },
  "/users": { title: "Customers", icon: icons.users, description: "Manage shoppers, VIP loyalty tiers, lifetime spend, and order activity." },
  "/orders": { title: "Orders", icon: icons.cart, description: "Review customer orders, payment methods, and shipping fulfillment." },
  "/revenue": { title: "Revenue", icon: icons.chart, description: "Analyze gross sales, net margins, category performance, and repeat buyer cohorts." },
  "/reports": { title: "Reports", icon: icons.file, description: "Browse inventory, tax, shipping, and store conversion reports." },
  "/settings": { title: "Settings", icon: icons.settings, description: "Configure storefront details, checkout notifications, payouts, and webhooks." },
  "/change-password": { title: "Change Password", icon: icons.lock, description: "Update your Nimbus account password." },
};

const INITIAL_NOTIFICATIONS = [
  { id: 1, type: "payment", msg: "Hana Kobayashi payment declined on #ORD-8227", time: "3m ago", read: false },
  { id: 2, type: "order", msg: "Daniel Cho placed bulk order #ORD-8230 ($4,680)", time: "18m ago", read: false },
  { id: 3, type: "stock", msg: "Low stock alert: Minimalist Leather Tote (4 left)", time: "41m ago", read: true },
  { id: 4, type: "payout", msg: "Daily Stripe payout ($14,280) settled", time: "2h ago", read: true },
];

/* ── Command Palette Modal ── */
function CommandPalette({ open, onClose, user }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const commands = useMemo(
    () => [
      { to: "/", group: "Storefront", label: "Store Overview", hint: "G O", icon: icons.grid, action: () => navigate("/") },
      { to: "/users", group: "Storefront", label: "Customer Directory", hint: "G C", icon: icons.users, action: () => navigate("/users") },
      { to: "/orders", group: "Storefront", label: "Orders & Fulfillment", hint: "G D", icon: icons.cart, action: () => navigate("/orders") },
      { to: "/revenue", group: "Storefront", label: "Revenue & Cohorts", hint: "G R", icon: icons.chart, action: () => navigate("/revenue") },
      { to: "/reports", group: "Analytics", label: "Store Reports", hint: "G P", icon: icons.file, action: () => navigate("/reports") },
      { to: "/settings", group: "System", label: "Store Settings", hint: "G S", icon: icons.settings, action: () => navigate("/settings") },
    ].filter((command) => (ROLE_ACCESS[user.role] || ROLE_ACCESS.Staff).includes(command.to)),
    [navigate, user.role]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Command Palette" subtitle="Jump to any store module or action" size="md">
      <div className="space-y-3">
        <div className="flex items-center gap-2.5 bg-bg-input border border-border-card rounded-xl px-3.5 py-2.5 focus-within:border-border-focus focus-within:ring-2 focus-within:ring-accent/15">
          <Icon path={icons.search} className="w-4 h-4 text-text-dim shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search store pages or actions…"
            className="bg-transparent outline-none text-[13px] text-text-main placeholder:text-text-dim w-full"
          />
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-bg-hover text-text-dim border border-border-card">
            ESC
          </kbd>
        </div>

        <div className="divide-y divide-border-main/50 max-h-72 overflow-y-auto rounded-xl border border-border-card bg-bg-input/30">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-text-dim">No matching commands</p>
          ) : (
            filtered.map((cmd) => (
              <button
                type="button"
                key={cmd.label}
                onClick={() => {
                  cmd.action();
                  handleClose();
                }}
                className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-bg-hover/80 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-bg-card border border-border-card flex items-center justify-center text-text-sub group-hover:text-accent group-hover:border-accent-border transition-colors">
                    <Icon path={cmd.icon} className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-text-main truncate">{cmd.label}</p>
                    <p className="text-[10px] text-text-dim">{cmd.group}</p>
                  </div>
                </div>
                <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-bg-card border border-border-card text-text-dim shrink-0">
                  {cmd.hint}
                </kbd>
              </button>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}

/* ── Sidebar ── */
function Sidebar({ collapsed, mobileOpen, setMobileOpen, user }) {
  const allowedPaths = ROLE_ACCESS[user.role] || ROLE_ACCESS.Staff;
  const visibleGroups = NAV_GROUPS
    .map((group) => ({ ...group, items: group.items.filter((item) => allowedPaths.includes(item.to)) }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`
          fixed lg:relative z-40 h-screen flex flex-col
          bg-bg-sidebar border-r border-border-main
          transition-all duration-300 ease-in-out shrink-0
          ${collapsed ? "w-[70px]" : "w-[232px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Logo */}
        <div className={`flex items-center h-14 border-b border-border-main shrink-0 transition-all duration-300 ${collapsed ? "px-2 justify-center" : "px-4 gap-2.5"}`}>
          <div className="w-8 h-8 rounded-xl bg-accent flex items-center justify-center shrink-0 shadow-xs ring-1 ring-white/15">
            <span className="text-white font-extrabold text-[13px] font-display tracking-tight">N</span>
          </div>
          <div className={`overflow-hidden transition-all duration-300 ${collapsed ? "w-0 opacity-0 hidden" : "w-auto opacity-100 flex-1 min-w-0"}`}>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-[14px] text-text-main whitespace-nowrap">Nimbus</span>
              <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-bg-hover text-text-muted border border-border-card">
                Shop
              </span>
            </div>
            <span className="block text-[10px] text-text-dim font-medium truncate">Commerce Admin</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 space-y-5">
          {visibleGroups.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <p className="px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-dim mb-1.5">
                  {group.label}
                </p>
              )}
              <div className="px-2.5 space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) => `
                      group relative flex items-center rounded-xl px-3 py-2 transition-all duration-150 cursor-pointer
                      ${collapsed ? "justify-center" : "gap-2.5"}
                      ${isActive
                        ? "bg-accent-light text-accent shadow-[inset_0_0_0_1px_var(--accent-border)] font-semibold"
                        : "text-text-muted hover:text-text-main hover:bg-bg-hover/80"
                      }
                    `}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-accent" />
                        )}
                        <Icon path={item.icon} className="w-[17px] h-[17px] shrink-0" />
                        <span className={`text-[12.5px] font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${collapsed ? "w-0 opacity-0 hidden" : "w-auto opacity-100"}`}>
                          {item.label}
                        </span>
                        {item.badge && !collapsed && (
                          <span className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-md min-w-[20px] text-center tabular-nums
                            ${isActive ? "bg-accent text-accent-foreground" : "bg-bg-hover text-text-sub border border-border-card"}`}>
                            {item.badge}
                          </span>
                        )}
                        {item.badge && collapsed && (
                          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent" />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* User Profile */}
        <div className="border-t border-border-main shrink-0 p-2">
          <Link
            to="/change-password"
            onClick={() => setMobileOpen(false)}
            title={collapsed ? `${user.name} — ${user.role}` : undefined}
            className={`flex items-center gap-2.5 p-2 rounded-xl hover:bg-bg-hover cursor-pointer transition-colors ${collapsed ? "justify-center" : ""}`}
          >
            <Avatar name={user.name} size="md" />
            <div className={`flex-1 min-w-0 overflow-hidden transition-all duration-300 ${collapsed ? "w-0 opacity-0 hidden" : "w-auto opacity-100"}`}>
              <p className="text-[12px] font-semibold text-text-main truncate whitespace-nowrap">{user.name}</p>
              <p className="text-[10px] text-text-dim truncate whitespace-nowrap">{user.role}</p>
            </div>
            {!collapsed && <Icon path={icons.chevronRight} className="w-3.5 h-3.5 text-text-dim shrink-0" />}
          </Link>
        </div>
      </aside>
    </>
  );
}

/* ── Topbar ── */
function Topbar({ collapsed, setCollapsed, setMobileOpen, onOpenCmd, user, onLogout }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === "Escape") {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markOneRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <header className="h-14 shrink-0 border-b border-border-main bg-bg-header backdrop-blur-xl sticky top-0 z-20 flex items-center gap-3 px-4 sm:px-6">
      {/* Mobile drawer toggle */}
      <button
        type="button"
        aria-label="Open navigation menu"
        className="lg:hidden w-8 h-8 flex items-center justify-center rounded-xl text-text-muted hover:text-text-main hover:bg-bg-hover transition-colors cursor-pointer"
        onClick={() => setMobileOpen(true)}
      >
        <Icon path={icons.menu} className="w-[18px] h-[18px]" />
      </button>

      {/* Desktop sidebar expand / collapse toggle */}
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="hidden lg:flex w-8 h-8 items-center justify-center rounded-xl text-text-muted hover:text-text-main hover:bg-bg-hover border border-transparent hover:border-border-card transition-colors cursor-pointer shrink-0"
      >
        <Icon path={collapsed ? icons.chevronsRight : icons.chevronsLeft} className="w-4 h-4" />
      </button>

      {/* Quick Command Palette Trigger */}
      <button
        type="button"
        onClick={onOpenCmd}
        className="hidden md:flex items-center gap-2.5 w-64 lg:w-72 bg-bg-input/90 border border-border-card hover:border-border-hover rounded-xl px-3 py-1.5 text-[12px] text-text-dim transition-all cursor-pointer"
      >
        <Icon path={icons.search} className="w-3.5 h-3.5 shrink-0" />
        <span className="flex-1 text-left truncate">Quick jump or action…</span>
        <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-bg-card border border-border-card text-text-sub">
          ⌘K
        </kbd>
      </button>

      <div className="flex-1" />

      {/* Mobile Command Palette Button */}
      <button
        type="button"
        onClick={onOpenCmd}
        aria-label="Open command palette"
        className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl text-text-muted hover:text-text-main hover:bg-bg-hover transition-colors cursor-pointer"
      >
        <Icon path={icons.search} className="w-[18px] h-[18px]" />
      </button>

      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button
          type="button"
          aria-label="Notifications"
          onClick={() => setNotifOpen((o) => !o)}
          className="relative w-9 h-9 flex items-center justify-center rounded-xl text-text-muted hover:text-text-main hover:bg-bg-hover transition-colors cursor-pointer"
        >
          <Icon path={icons.bell} className="w-[18px] h-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center leading-none tabular-nums ring-2 ring-bg-sidebar">
              {unreadCount}
            </span>
          )}
        </button>
        {notifOpen && (
          <div
            className="absolute right-0 top-full mt-2 w-80 surface-card rounded-2xl shadow-2xl z-30 overflow-hidden"
            style={{ animation: "menuIn 0.15s ease" }}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border-main bg-bg-input/40">
              <p className="text-[13px] font-semibold text-text-main">
                Store Alerts {unreadCount > 0 && <span className="text-text-dim font-normal">({unreadCount})</span>}
              </p>
              <button
                type="button"
                onClick={markAllRead}
                className="text-[11px] font-medium text-accent hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            </div>
            <div className="divide-y divide-border-main/50 max-h-80 overflow-y-auto">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => markOneRead(n.id)}
                  className={`flex gap-3 px-4 py-3 hover:bg-bg-hover cursor-pointer transition-colors ${!n.read ? "bg-accent-light/35" : ""}`}
                >
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!n.read ? "bg-accent" : "bg-transparent"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] text-text-main leading-snug">{n.msg}</p>
                    <p className="text-[10px] text-text-dim mt-0.5">{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-4 py-2.5 border-t border-border-main text-center bg-bg-input/30">
              {ROLE_ACCESS[user.role]?.includes("/settings") && (
                <Link
                  to="/settings"
                  onClick={() => setNotifOpen(false)}
                  className="text-[12px] font-medium text-accent hover:underline"
                >
                  Alert preferences
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Profile */}
      <div className="relative" ref={profileRef}>
        <button
          type="button"
          onClick={() => setProfileOpen((o) => !o)}
          className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-bg-hover transition-colors cursor-pointer"
        >
          <Avatar name={user.name} size="md" />
          <div className="hidden sm:block text-left">
            <p className="text-[12px] font-semibold text-text-main leading-tight">{user.name}</p>
            <p className="text-[10px] text-text-dim">{user.role}</p>
          </div>
          <Icon path={icons.chevronDown} className="w-3.5 h-3.5 text-text-dim hidden sm:block" />
        </button>
        {profileOpen && (
          <div
            className="absolute right-0 top-full mt-2 w-56 surface-card rounded-2xl shadow-2xl z-30 py-1.5 overflow-hidden"
            style={{ animation: "menuIn 0.15s ease" }}
          >
            <div className="px-4 py-3 border-b border-border-main bg-bg-input/30">
              <p className="text-[13px] font-bold text-text-main">{user.name}</p>
              <p className="text-[11px] text-text-dim">{user.email}</p>
              <span className="inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent-light text-accent border border-accent-border">
                {user.role}
              </span>
            </div>
            {ROLE_ACCESS[user.role]?.includes("/settings") && (
              <>
                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-text-muted hover:text-text-main hover:bg-bg-hover transition-colors"
                >
                  <Icon path={icons.eye} className="w-4 h-4" /> Store Profile
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-text-muted hover:text-text-main hover:bg-bg-hover transition-colors"
                >
                  <Icon path={icons.settings} className="w-4 h-4" /> Store Settings
                </Link>
              </>
            )}
            <Link
              to="/change-password"
              onClick={() => setProfileOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-text-muted hover:text-text-main hover:bg-bg-hover transition-colors"
            >
              <Icon path={icons.lock} className="w-4 h-4" /> Change Password
            </Link>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                onOpenCmd();
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-text-muted hover:text-text-main hover:bg-bg-hover transition-colors cursor-pointer"
            >
              <Icon path={icons.command} className="w-4 h-4" /> Command Palette
            </button>
            <div className="border-t border-border-main mt-1 pt-1">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <Icon path={icons.logout} className="w-4 h-4" /> Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

/* ── Layout ── */
function Layout({ user, onLogout }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const location = useLocation();
  const meta = PAGE_META[location.pathname] || PAGE_META["/"];
  const allowedPaths = ROLE_ACCESS[user.role] || ROLE_ACCESS.Staff;
  const landingPath = allowedPaths.includes("/") ? "/" : allowedPaths[0];

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.title = `Nimbus Store | ${meta.title}`;

    const description = document.querySelector('meta[name="description"]');
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDescription = document.querySelector('meta[property="og:description"]');
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    const twitterDescription = document.querySelector('meta[name="twitter:description"]');

    if (description) description.setAttribute("content", meta.description);
    if (ogTitle) ogTitle.setAttribute("content", `Nimbus Store | ${meta.title}`);
    if (ogDescription) ogDescription.setAttribute("content", meta.description);
    if (twitterTitle) twitterTitle.setAttribute("content", `Nimbus Store | ${meta.title}`);
    if (twitterDescription) twitterDescription.setAttribute("content", meta.description);
  }, [location.pathname, meta]);

  return (
    <div className="min-h-screen w-full app-canvas text-text-main flex font-sans antialiased transition-colors duration-200">
      <style>{`
        ::selection { background: var(--accent); color: var(--accent-foreground); }
        * { scrollbar-width: thin; scrollbar-color: var(--border-main) transparent; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: var(--border-main); border-radius: 99px; }
        ::-webkit-scrollbar-thumb:hover { background: var(--border-hover); }
        .no-scrollbar { scrollbar-width: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>

      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        user={user}
      />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <Topbar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          setMobileOpen={setMobileOpen}
          onOpenCmd={() => setCmdOpen(true)}
          user={user}
          onLogout={onLogout}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div key={location.pathname} className="max-w-[1440px] mx-auto page-enter">
            <Routes>
              <Route path="/" element={allowedPaths.includes("/") ? <Overview /> : <Navigate to={landingPath} replace />} />
              <Route path="/users" element={allowedPaths.includes("/users") ? <Users /> : <Navigate to={landingPath} replace />} />
              <Route path="/orders" element={allowedPaths.includes("/orders") ? <Orders /> : <Navigate to={landingPath} replace />} />
              <Route path="/revenue" element={allowedPaths.includes("/revenue") ? <Revenue /> : <Navigate to={landingPath} replace />} />
              <Route path="/reports" element={allowedPaths.includes("/reports") ? <Reports /> : <Navigate to={landingPath} replace />} />
              <Route path="/settings" element={allowedPaths.includes("/settings") ? <Settings user={user} /> : <Navigate to={landingPath} replace />} />
              <Route path="*" element={<Navigate to={landingPath} replace />} />
            </Routes>
          </div>
        </main>
      </div>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        user={user}
      />
    </div>
  );
}

function AppRoutes() {
  const [user, setUser] = useState(getSession);

  const login = async (email, password) => {
    const signedInUser = await authenticate(email, password);
    saveSession(signedInUser);
    setUser(signedInUser);
    return signedInUser;
  };

  const demoLogin = async (demoUser) => {
    const signedInUser = await authenticate(demoUser.email, DEMO_PASSWORD);
    saveSession(signedInUser);
    setUser(signedInUser);
    return signedInUser;
  };

  const logout = () => {
    clearSession();
    setUser(null);
  };

  const register = async (name, email, password) => {
    const newUser = await registerUser(name, email, password);
    saveSession(newUser);
    setUser(newUser);
    return newUser;
  };

  const forgotPassword = async (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    const knownUser = [...DEMO_ACCOUNTS, ...JSON.parse(localStorage.getItem("nimbus-users") || "[]")]
      .some((account) => account.email === normalizedEmail);
    if (!knownUser) throw new Error("No account found for that email address.");
  };

  const resetPassword = async (email, password) => resetUserPassword(email, password);
  const updatePassword = async (currentPassword, nextPassword) => changeUserPassword(user, currentPassword, nextPassword);

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Auth mode="login" onLogin={login} onDemoLogin={demoLogin} />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Auth mode="register" onRegister={register} />} />
      <Route path="/forgot-password" element={user ? <Navigate to="/" replace /> : <Auth mode="forgot" onForgot={forgotPassword} />} />
      <Route path="/reset-password" element={user ? <Navigate to="/" replace /> : <Auth mode="reset" onReset={resetPassword} />} />
      <Route path="/change-password" element={user ? <Auth mode="change" user={user} onChangePassword={updatePassword} /> : <Navigate to="/login" replace />} />
      <Route path="/*" element={user ? <Layout user={user} onLogout={logout} /> : <Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  useEffect(() => {
    document.documentElement.classList.remove("dark");
    localStorage.removeItem("theme");
  }, []);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
