import { useState, useEffect } from "react";
import { adminService } from "../../Admin_api";

// ─── Styles ───────────────────────────────────────────────────────────────────

const C = {
  bg: "#07080b", surface: "#0d0f14", card: "#111318",
  border: "#1e2128", gold: "#c8a96e", goldDim: "#8a7048",
  text: "#e8e0d0", textMuted: "#5a5855", textSub: "#9c9488",
  danger: "#c0392b", success: "#27ae60", warning: "#d4a017", blue: "#3b82f6",
};

const styles = {
  title: {
    color: C.text, fontSize: 22, fontWeight: 400, margin: "0 0 24px",
    letterSpacing: "0.02em",
  },
  statsRow: { display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 32 },
  statCard: {
    background: C.card, border: `1px solid ${C.border}`,
    borderRadius: 12, padding: "24px 28px", flex: 1, minWidth: 150,
  },
  statLabel: {
    color: C.textMuted, fontSize: 10, letterSpacing: "0.1em",
    textTransform: "uppercase", fontFamily: "monospace", marginBottom: 10,
  },
  statValue: {
    color: C.text, fontSize: 38, fontWeight: 700, lineHeight: 1,
    marginBottom: 6,
  },
  statSub: { color: C.textMuted, fontSize: 12, fontFamily: "monospace" },
  sectionTitle: {
    color: C.text, fontSize: 18, fontWeight: 400, margin: "0 0 16px",
    letterSpacing: "0.02em",
  },
  roleGrid: { display: "flex", gap: 14, flexWrap: "wrap" },
  roleCard: {
    background: C.card, border: `1px solid ${C.border}`,
    borderRadius: 10, padding: "18px 22px", flex: 1, minWidth: 120,
  },
  loading: {
    color: C.textMuted, textAlign: "center", padding: 60, fontStyle: "italic",
  },
};

const ROLE_COLORS = {
  customer: "#7cb3ff",
  designer: "#bf7cff",
  boutique: "#7cff9a",
  tailor: "#ffd77c",
};

// ─── Component ────────────────────────────────────────────────────────────────

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats().then((result) => {
      if (result.success) setStats(result.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div style={styles.loading}>Loading statistics…</div>;

  return (
    <div>
      <h2 style={styles.title}>Overview</h2>

      {/* Main stats */}
      <div style={styles.statsRow}>
        {[
          {
            label: "Total Users", value: stats.total_users, accent: C.gold,
            sub: `${stats.active_users} active · ${stats.inactive_users} blocked`,
          },
          {
            label: "Pending Verifications", value: stats.pending_verifications,
            accent: C.warning, sub: "Awaiting review",
          },
          {
            label: "Admin Accounts", value: stats.admin_count,
            accent: C.blue, sub: "Staff & superusers",
          },
        ].map((s) => (
          <div key={s.label} style={{ ...styles.statCard, borderTop: `2px solid ${s.accent}` }}>
            <div style={styles.statLabel}>{s.label}</div>
            <div style={styles.statValue}>{s.value}</div>
            <div style={styles.statSub}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Role breakdown */}
      <h3 style={styles.sectionTitle}>Users by Role</h3>
      <div style={styles.roleGrid}>
        {Object.entries(stats.role_counts || {}).map(([role, count]) => (
          <div key={role} style={{
            ...styles.roleCard,
            borderTop: `2px solid ${ROLE_COLORS[role] || C.textMuted}`,
          }}>
            <div style={styles.statLabel}>{role.charAt(0).toUpperCase() + role.slice(1)}</div>
            <div style={{ ...styles.statValue, fontSize: 28 }}>{count}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
