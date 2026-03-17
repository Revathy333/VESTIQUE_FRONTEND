import { useState, useEffect, useCallback } from "react";
import { adminService } from "../../../Admin_api";
import { toast } from "react-toastify";
import UserDetail from "./UserDetail";

// ─── Styles ───────────────────────────────────────────────────────────────────

const C = {
  card: "#111318", border: "#1e2128", gold: "#c8a96e",
  text: "#e8e0d0", textMuted: "#5a5855", textSub: "#9c9488",
  danger: "#c0392b", success: "#27ae60", warning: "#d4a017",
};

const styles = {
  header: {
    display: "flex", alignItems: "center",
    justifyContent: "space-between", marginBottom: 24,
  },
  title: { color: C.text, fontSize: 22, fontWeight: 400, margin: 0, letterSpacing: "0.02em" },
  filterRow: { display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" },
  searchInput: {
    flex: 2, minWidth: 200, background: C.card,
    border: `1px solid ${C.border}`, borderRadius: 8,
    color: C.text, padding: "9px 14px", fontSize: 13,
    outline: "none", fontFamily: "inherit",
  },
  filterBtn: (active) => ({
    padding: "8px 16px", borderRadius: 20, fontSize: 12,
    fontWeight: 600, cursor: "pointer",
    border: `1px solid ${active ? C.gold : C.border}`,
    background: active ? "rgba(200,169,110,0.1)" : C.card,
    color: active ? C.gold : C.textSub, fontFamily: "inherit",
  }),
  tableWrap: {
    background: C.card, border: `1px solid ${C.border}`,
    borderRadius: 12, overflowX: "auto",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    color: C.textMuted, fontSize: 10, letterSpacing: "0.1em",
    textTransform: "uppercase", padding: "10px 14px",
    textAlign: "left", fontFamily: "monospace",
    borderBottom: `1px solid ${C.border}`, fontWeight: 500,
  },
  td: { padding: "12px 14px", fontSize: 13, color: C.text, borderBottom: `1px solid ${C.border}` },
  tdMono: { fontFamily: "monospace", fontSize: 12 },
  actionBtn: (variant) => ({
    padding: "4px 12px", borderRadius: 6, fontSize: 11,
    fontWeight: 600, cursor: "pointer", border: "1px solid",
    fontFamily: "inherit", background: "transparent",
    ...(variant === "view"    ? { borderColor: C.border,   color: C.textSub } : {}),
    ...(variant === "block"   ? { borderColor: C.danger,   color: C.danger  } : {}),
    ...(variant === "unblock" ? { borderColor: C.success,  color: C.success } : {}),
    ...(variant === "delete"  ? { borderColor: C.danger,   color: C.danger, background: "rgba(192,57,43,0.08)" } : {}),
  }),
  actionsCell: { display: "flex", gap: 6, alignItems: "center" },
  empty: { color: C.textMuted, textAlign: "center", padding: 48, fontStyle: "italic" },
  loading: { color: C.textMuted, textAlign: "center", padding: 48, fontStyle: "italic" },
  count: {
    background: "rgba(200,169,110,0.12)", color: C.gold,
    padding: "3px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600,
  },
};

const ROLE_COLORS = {
  customer: { bg: "#1a2035", color: "#7cb3ff" },
  designer: { bg: "#2a1a35", color: "#bf7cff" },
  boutique: { bg: "#1a2a1a", color: "#7cff9a" },
  tailor:   { bg: "#2a2a1a", color: "#ffd77c" },
};

const VERIF_COLORS = {
  pending:      C.warning,
  approved:     C.success,
  rejected:     C.danger,
  not_required: C.textMuted,
};

function RoleBadge({ role }) {
  const s = ROLE_COLORS[role] || { bg: "#1e2128", color: C.textSub };
  return (
    <span style={{
      background: s.bg, color: s.color, padding: "2px 10px",
      borderRadius: 20, fontSize: 11, fontWeight: 600,
      letterSpacing: "0.04em", fontFamily: "monospace",
    }}>
      {role}
    </span>
  );
}

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

// ─── Component ────────────────────────────────────────────────────────────────

const ROLES = ["", "customer", "designer", "boutique", "tailor"];
const STATUSES = ["", "active", "inactive"];

const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: "", status: "", search: "" });
  const [selectedUser, setSelectedUser] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null); // user id to delete

  const load = useCallback(async () => {
    setLoading(true);
    const result = await adminService.getUsers(filters);
    if (result.success) setUsers(result.data.users);
    else toast.error("Failed to load users");
    setLoading(false);
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleToggle = async (user) => {
    const result = await adminService.toggleUserStatus(user.id, !user.is_active);
    if (result.success) {
      toast.success(result.data.message);
      load();
    } else {
      toast.error(result.error?.error || "Failed to update");
    }
  };

  const handleDelete = async (userId) => {
    const result = await adminService.deleteUser(userId);
    if (result.success) {
      toast.success(result.data.message);
      setDeleteConfirm(null);
      load();
    } else {
      toast.error(result.error?.error || "Failed to delete user");
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.title}>All Users</h2>
        {!loading && <span style={styles.count}>{users.length} users</span>}
      </div>

      {/* Filters */}
      <div style={styles.filterRow}>
        <input
          placeholder="Search email, name, phone…"
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          style={styles.searchInput}
          onFocus={(e) => (e.target.style.borderColor = C.gold)}
          onBlur={(e) => (e.target.style.borderColor = C.border)}
        />
        {ROLES.map((r) => (
          <button key={r} style={styles.filterBtn(filters.role === r)}
            onClick={() => setFilters((f) => ({ ...f, role: r }))}>
            {r || "All Roles"}
          </button>
        ))}
        {STATUSES.map((s) => (
          <button key={s} style={styles.filterBtn(filters.status === s)}
            onClick={() => setFilters((f) => ({ ...f, status: s }))}>
            {s || "All Status"}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={styles.tableWrap}>
        {loading ? (
          <div style={styles.loading}>Loading users…</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {["Email", "Name", "Role", "Verification", "Email ✓", "Joined", "Actions"].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan={7} style={styles.empty}>No users found.</td></tr>
              ) : users.map((u) => (
                <tr key={u.id}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#14161c")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  style={{ transition: "background .15s" }}>
                  <td style={{ ...styles.td, ...styles.tdMono }}>{u.email}</td>
                  <td style={styles.td}>{`${u.first_name} ${u.last_name}`.trim() || "—"}</td>
                  <td style={styles.td}><RoleBadge role={u.role} /></td>
                  <td style={styles.td}>
                    <span style={{ color: VERIF_COLORS[u.verification_status] || C.textMuted, fontSize: 12, fontWeight: 600 }}>
                      {u.verification_status === "not_required" ? "—" : u.verification_status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={{ color: u.is_email_verified ? C.success : C.danger, fontWeight: 600 }}>
                      {u.is_email_verified ? "Yes" : "No"}
                    </span>
                  </td>
                  <td style={{ ...styles.td, ...styles.tdMono }}>{fmtDate(u.date_joined)}</td>
                  <td style={styles.td}>
                    <div style={styles.actionsCell}>
                      <button style={styles.actionBtn("view")} onClick={() => setSelectedUser(u)}>View</button>
                      <button
                        style={styles.actionBtn(u.is_active ? "block" : "unblock")}
                        onClick={() => handleToggle(u)}>
                        {u.is_active ? "Block" : "Unblock"}
                      </button>
                      <button
                        style={styles.actionBtn("delete")}
                        onClick={() => setDeleteConfirm(u)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* User Detail Modal */}
      {selectedUser && (
        <UserDetail
          userId={selectedUser.id}
          onClose={() => setSelectedUser(null)}
          onRefresh={load}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)",
          zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{
            background: C.card, border: `1px solid ${C.danger}`,
            borderRadius: 14, padding: 36, maxWidth: 400, width: "100%", margin: 24,
          }}>
            <h3 style={{ color: C.text, margin: "0 0 12px", fontWeight: 500 }}>Delete User?</h3>
            <p style={{ color: C.textSub, fontSize: 14, margin: "0 0 24px" }}>
              This will permanently delete <strong style={{ color: C.text }}>{deleteConfirm.email}</strong> and all their data. This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                style={{
                  flex: 1, padding: "10px", borderRadius: 8, border: "none",
                  background: C.danger, color: "white", fontWeight: 600,
                  cursor: "pointer", fontSize: 14, fontFamily: "inherit",
                }}>
                Yes, Delete
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                style={{
                  flex: 1, padding: "10px", borderRadius: 8,
                  border: `1px solid ${C.border}`, background: "transparent",
                  color: C.textSub, cursor: "pointer", fontSize: 14, fontFamily: "inherit",
                }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersList;
