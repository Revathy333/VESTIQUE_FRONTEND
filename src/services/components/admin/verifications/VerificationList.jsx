import { useState, useEffect, useCallback } from "react";
import { adminService } from "../../../Admin_api";
import { toast } from "react-toastify";
import UserDetail from "../users/UserDetail";

const C = {
  card: "#111318", border: "#1e2128", gold: "#c8a96e",
  text: "#e8e0d0", textMuted: "#5a5855", textSub: "#9c9488",
  warning: "#d4a017",
};

const styles = {
  header: { display: "flex", alignItems: "center", gap: 14, marginBottom: 24 },
  title: { color: C.text, fontSize: 22, fontWeight: 400, margin: 0, letterSpacing: "0.02em" },
  badge: {
    background: "rgba(212,160,23,0.15)", color: C.warning,
    padding: "3px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600,
  },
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
  td: { padding: "13px 14px", fontSize: 13, color: C.text, borderBottom: `1px solid ${C.border}` },
  tdMono: { fontFamily: "monospace", fontSize: 12 },
  reviewBtn: {
    padding: "5px 14px", borderRadius: 6, fontSize: 12,
    fontWeight: 600, cursor: "pointer", border: `1px solid ${C.gold}`,
    color: C.gold, background: "transparent", fontFamily: "inherit",
  },
  empty: {
    color: C.textMuted, textAlign: "center", padding: 60,
    fontStyle: "italic",
  },
  roleBadge: (role) => ({
    background: role === "designer" ? "#2a1a35" : "#2a2a1a",
    color: role === "designer" ? "#bf7cff" : "#ffd77c",
    padding: "2px 10px", borderRadius: 20,
    fontSize: 11, fontWeight: 600, fontFamily: "monospace",
  }),
};

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

const VerificationList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const result = await adminService.getUsers({ verification: "pending" });
    if (result.success) setUsers(result.data.users);
    else toast.error("Failed to load pending verifications");
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div style={styles.header}>
        <h2 style={styles.title}>Verification Requests</h2>
        {!loading && (
          <span style={styles.badge}>
            {users.length} pending
          </span>
        )}
      </div>

      <div style={styles.tableWrap}>
        {loading ? (
          <div style={styles.empty}>Loading verifications…</div>
        ) : users.length === 0 ? (
          <div style={styles.empty}>
            No pending verifications. All caught up ✓
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {["Email", "Name", "Role", "Registered", "Action"].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#14161c")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  style={{ transition: "background .15s" }}>
                  <td style={{ ...styles.td, ...styles.tdMono }}>{u.email}</td>
                  <td style={styles.td}>{`${u.first_name} ${u.last_name}`.trim() || "—"}</td>
                  <td style={styles.td}>
                    <span style={styles.roleBadge(u.role)}>{u.role}</span>
                  </td>
                  <td style={{ ...styles.td, ...styles.tdMono }}>{fmtDate(u.date_joined)}</td>
                  <td style={styles.td}>
                    <button style={styles.reviewBtn} onClick={() => setSelectedUser(u)}>
                      Review →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedUser && (
        <UserDetail
          userId={selectedUser.id}
          onClose={() => setSelectedUser(null)}
          onRefresh={load}
        />
      )}
    </div>
  );
};

export default VerificationList;
