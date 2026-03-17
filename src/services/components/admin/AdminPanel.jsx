/**
 * AdminPanel.jsx — Main admin layout entry point.
 * Handles: auth check → login screen OR full admin dashboard with sidebar.
 * Import into App.jsx at route /admin-panel
 */

import { useState, useEffect } from "react";
import { adminService } from "../../Admin_api";
import AdminLogin from "./AdminLogin";
import Dashboard from "./AdminDashboard";
import UsersList from "./users/UserList";
import VerificationList from "./verifications/VerificationList";
import AdminAccounts from "./AdminAccounts";

// ─── Design Tokens ────────────────────────────────────────────────────────────

const C = {
  bg: "#07080b",
  sidebar: "#0a0c10",
  border: "#1a1c22",
  gold: "#c8a96e",
  goldDim: "#8a7048",
  text: "#e8e0d0",
  textMuted: "#5a5855",
  textSub: "#9c9488",
};

// ─── Navigation Items ─────────────────────────────────────────────────────────

const NAV_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    id: "users",
    label: "All Users",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    id: "verifications",
    label: "Verifications",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
  {
    id: "admins",
    label: "Admin Accounts",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
];

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = {
  // Full-panel layout
  shell: {
    minHeight: "100vh",
    display: "flex",
    background: C.bg,
    fontFamily: "'DM Sans', -apple-system, sans-serif",
  },
  // Sidebar
  sidebar: {
    width: 240,
    background: C.sidebar,
    borderRight: `1px solid ${C.border}`,
    display: "flex",
    flexDirection: "column",
    position: "fixed",
    top: 0,
    left: 0,
    height: "100vh",
    zIndex: 100,
  },
  sidebarLogo: {
    padding: "28px 24px 24px",
    borderBottom: `1px solid ${C.border}`,
  },
  logoRow: { display: "flex", alignItems: "center", gap: 10 },
  logoCircle: {
    width: 24, height: 24, border: `1.5px solid ${C.gold}`,
    borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
  },
  logoDot: { width: 6, height: 6, background: C.gold, borderRadius: "50%" },
  logoText: { color: C.gold, fontSize: 16, letterSpacing: "0.2em", fontWeight: 700 },
  logoSub: { color: C.textMuted, fontSize: 9, letterSpacing: "0.12em", marginTop: 3, fontFamily: "monospace" },
  nav: { flex: 1, padding: "16px 0", overflowY: "auto" },
  navLabel: {
    color: C.textMuted, fontSize: 9, letterSpacing: "0.12em",
    textTransform: "uppercase", fontFamily: "monospace",
    padding: "0 24px 8px",
  },
  navItem: (active) => ({
    display: "flex", alignItems: "center", gap: 10,
    padding: "10px 24px", fontSize: 13, cursor: "pointer",
    color: active ? C.gold : C.textSub,
    background: active ? "rgba(200,169,110,0.06)" : "transparent",
    borderLeft: `2px solid ${active ? C.gold : "transparent"}`,
    transition: "all .15s",
  }),
  sidebarFooter: {
    padding: "16px 24px",
    borderTop: `1px solid ${C.border}`,
  },
  adminName: { color: C.text, fontSize: 13, fontWeight: 500, marginBottom: 2 },
  adminEmail: { color: C.textMuted, fontSize: 11, fontFamily: "monospace", marginBottom: 10 },
  levelBadge: (isSuperuser) => ({
    display: "inline-block",
    color: isSuperuser ? C.gold : C.textMuted,
    fontSize: 10, fontFamily: "monospace",
    letterSpacing: "0.06em", marginBottom: 10,
  }),
  logoutBtn: {
    width: "100%", padding: "7px 0", borderRadius: 6,
    border: `1px solid ${C.border}`, background: "transparent",
    color: C.textSub, fontSize: 12, cursor: "pointer",
    fontFamily: "inherit",
  },
  // Main content
  main: {
    marginLeft: 240,
    flex: 1,
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
  },
  topbar: {
    background: C.sidebar,
    borderBottom: `1px solid ${C.border}`,
    padding: "14px 32px",
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  breadcrumb: { color: C.textMuted, fontSize: 12, fontFamily: "monospace" },
  breadcrumbActive: { color: C.text, fontSize: 12, fontFamily: "monospace" },
  content: {
    flex: 1,
    padding: "32px",
    maxWidth: 1200,
  },
};

// ─── Main Component ───────────────────────────────────────────────────────────

const AdminPanel = () => {
  const [session, setSession] = useState(null);
  const [active, setActive] = useState("dashboard");

  // Check for existing session on mount
  useEffect(() => {
    if (adminService.isAuthenticated()) {
      const admin = adminService.getCurrentAdmin();
      if (admin) setSession({ admin });
    }
  }, []);

  const handleLogin = (data) => {
    setSession({ admin: data.admin });
  };

  const handleLogout = () => {
    adminService.logout();
    setSession(null);
  };

  // Not logged in → show login screen
  if (!session) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  const { admin } = session;
  const activeNav = NAV_ITEMS.find((n) => n.id === active);

  const renderContent = () => {
    switch (active) {
      case "dashboard":     return <Dashboard />;
      case "users":         return <UsersList />;
      case "verifications": return <VerificationList />;
      case "admins":        return <AdminAccounts currentAdmin={admin} />;
      default:              return <Dashboard />;
    }
  };

  return (
    <div style={styles.shell}>
      {/* Google Font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; } 
        ::-webkit-scrollbar-track { background: #0a0c10; }
        ::-webkit-scrollbar-thumb { background: #2a2c32; border-radius: 2px; }
      `}</style>

      {/* Sidebar */}
      <aside style={styles.sidebar}>
        {/* Logo */}
        <div style={styles.sidebarLogo}>
          <div style={styles.logoRow}>
            <div style={styles.logoCircle}><div style={styles.logoDot} /></div>
            <span style={styles.logoText}>VESTIQUE</span>
          </div>
          <div style={styles.logoSub}>Administration Console</div>
        </div>

        {/* Navigation */}
        <nav style={styles.nav}>
          <div style={styles.navLabel}>Navigation</div>
          {NAV_ITEMS.map((item) => (
            <div
              key={item.id}
              style={styles.navItem(active === item.id)}
              onClick={() => setActive(item.id)}
              onMouseEnter={(e) => {
                if (active !== item.id) e.currentTarget.style.color = C.text;
              }}
              onMouseLeave={(e) => {
                if (active !== item.id) e.currentTarget.style.color = C.textSub;
              }}
            >
              {item.icon}
              {item.label}
            </div>
          ))}
        </nav>

        {/* Admin Info Footer */}
        <div style={styles.sidebarFooter}>
          <div style={styles.adminName}>{`${admin.first_name} ${admin.last_name}`.trim()}</div>
          <div style={styles.adminEmail}>{admin.email}</div>
          <div style={styles.levelBadge(admin.is_superuser)}>
            {admin.is_superuser ? "⬡ Superuser" : "◈ Staff Admin"}
          </div>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <main style={styles.main}>
        {/* Top bar */}
        <div style={styles.topbar}>
          <span style={styles.breadcrumb}>Admin /</span>
          <span style={styles.breadcrumbActive}>{activeNav?.label}</span>
        </div>

        {/* Page Content */}
        <div style={styles.content}>
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default AdminPanel;
