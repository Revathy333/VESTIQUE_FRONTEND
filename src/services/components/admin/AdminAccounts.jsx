import { useState, useEffect, useCallback } from "react";
import { adminService } from "../../Admin_api";
import { toast } from "react-toastify";

const C = {
  card: "#111318", surface: "#0d0f14", border: "#1e2128", gold: "#c8a96e",
  text: "#e8e0d0", textMuted: "#5a5855", textSub: "#9c9488",
  danger: "#c0392b", success: "#27ae60",
};

const styles = {
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 },
  title: { color: C.text, fontSize: 22, fontWeight: 400, margin: 0, letterSpacing: "0.02em" },
  addBtn: {
    padding: "8px 18px", borderRadius: 8, border: `1px solid ${C.gold}`,
    color: C.gold, background: "transparent", fontWeight: 600,
    cursor: "pointer", fontSize: 13, fontFamily: "inherit",
  },
  createForm: {
    background: C.card, border: `1px solid ${C.gold}`,
    borderRadius: 12, padding: 28, marginBottom: 24,
  },
  formTitle: { color: C.text, fontSize: 16, fontWeight: 500, margin: "0 0 20px" },
  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 },
  formGroup: {},
  label: {
    display: "block", color: C.textMuted, fontSize: 10,
    letterSpacing: "0.08em", textTransform: "uppercase",
    marginBottom: 5, fontFamily: "monospace",
  },
  input: {
    width: "100%", background: "#0a0b0e",
    border: `1px solid ${C.border}`, borderRadius: 8,
    color: C.text, padding: "9px 12px", fontSize: 13,
    outline: "none", boxSizing: "border-box", fontFamily: "inherit",
  },
  checkboxRow: {
    display: "flex", alignItems: "center", gap: 8,
    marginBottom: 16, color: C.textSub, fontSize: 13,
  },
  checkbox: { accentColor: C.gold, width: 16, height: 16, cursor: "pointer" },
  formBtns: { display: "flex", gap: 10 },
  submitBtn: {
    padding: "9px 20px", borderRadius: 8, border: "none",
    background: C.gold, color: "#080a0d", fontWeight: 700,
    cursor: "pointer", fontSize: 13, fontFamily: "inherit",
  },
  cancelBtn: {
    padding: "9px 20px", borderRadius: 8,
    border: `1px solid ${C.border}`, background: "transparent",
    color: C.textSub, cursor: "pointer", fontSize: 13, fontFamily: "inherit",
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
  deleteBtn: {
    padding: "4px 12px", borderRadius: 6, fontSize: 11,
    fontWeight: 600, cursor: "pointer",
    border: `1px solid ${C.danger}`, color: C.danger,
    background: "rgba(192,57,43,0.08)", fontFamily: "inherit",
  },
  levelBadge: (isSuperuser) => ({
    background: isSuperuser ? "rgba(200,169,110,0.12)" : "#1a1c22",
    color: isSuperuser ? C.gold : C.textSub,
    padding: "2px 10px", borderRadius: 20,
    fontSize: 11, fontWeight: 600, fontFamily: "monospace",
  }),
  youBadge: {
    background: "#1a2035", color: "#7cb3ff",
    padding: "2px 8px", borderRadius: 20,
    fontSize: 10, fontWeight: 600, marginLeft: 6, fontFamily: "monospace",
  },
  notice: {
    color: C.textMuted, fontSize: 13,
    background: C.surface, borderRadius: 8,
    padding: "12px 16px", border: `1px solid ${C.border}`,
    marginBottom: 24,
  },
  empty: { color: C.textMuted, textAlign: "center", padding: 48, fontStyle: "italic" },
};

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

const AdminAccounts = ({ currentAdmin }) => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    first_name: "", last_name: "", email: "", password: "", is_superuser: false,
  });

  const load = useCallback(async () => {
    setLoading(true);
    const result = await adminService.getAdmins();
    if (result.success) setAdmins(result.data.admins);
    else toast.error("Failed to load admin accounts");
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.first_name || !form.last_name || !form.email || !form.password) {
      toast.error("All fields are required"); return;
    }
    setSubmitting(true);
    const result = await adminService.createAdmin(form);
    setSubmitting(false);
    if (result.success) {
      toast.success(`Admin account created for ${form.email}`);
      setForm({ first_name: "", last_name: "", email: "", password: "", is_superuser: false });
      setShowCreate(false);
      load();
    } else {
      toast.error(result.error?.error || "Failed to create admin");
    }
  };

  const handleDelete = async (adminId) => {
    const result = await adminService.deleteAdmin(adminId);
    if (result.success) {
      toast.success(result.data.message);
      setDeleteConfirm(null);
      load();
    } else {
      toast.error(result.error?.error || "Failed to delete admin");
    }
  };

  const isSuperuser = currentAdmin?.is_superuser;

  return (
    <div>
      <div style={styles.header}>
        <h2 style={styles.title}>Admin Accounts</h2>
        {isSuperuser && (
          <button style={styles.addBtn} onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? "Cancel" : "+ New Admin"}
          </button>
        )}
      </div>

      {!isSuperuser && (
        <div style={styles.notice}>
          ◈ Only superusers can create or delete admin accounts. You can view all admins below.
        </div>
      )}

      {/* Create Form */}
      {showCreate && isSuperuser && (
        <div style={styles.createForm}>
          <h3 style={styles.formTitle}>Create New Admin</h3>
          <form onSubmit={handleCreate}>
            <div style={styles.formGrid}>
              {[
                { label: "First Name", key: "first_name", placeholder: "John" },
                { label: "Last Name",  key: "last_name",  placeholder: "Doe" },
                { label: "Email",      key: "email",      placeholder: "admin@vestique.com", type: "email" },
                { label: "Password",   key: "password",   placeholder: "Min 8 chars", type: "password" },
              ].map(({ label, key, placeholder, type = "text" }) => (
                <div key={key} style={styles.formGroup}>
                  <label style={styles.label}>{label}</label>
                  <input
                    type={type}
                    style={styles.input}
                    placeholder={placeholder}
                    value={form[key]}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    onFocus={(e) => (e.target.style.borderColor = C.gold)}
                    onBlur={(e) => (e.target.style.borderColor = C.border)}
                    disabled={submitting}
                  />
                </div>
              ))}
            </div>

            <label style={styles.checkboxRow}>
              <input
                type="checkbox"
                style={styles.checkbox}
                checked={form.is_superuser}
                onChange={(e) => setForm((f) => ({ ...f, is_superuser: e.target.checked }))}
                disabled={submitting}
              />
              Make this admin a Superuser (full access including creating/deleting admins)
            </label>

            <div style={styles.formBtns}>
              <button type="submit" style={styles.submitBtn} disabled={submitting}>
                {submitting ? "Creating…" : "Create Admin"}
              </button>
              <button type="button" style={styles.cancelBtn} onClick={() => setShowCreate(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Table */}
      <div style={styles.tableWrap}>
        {loading ? (
          <div style={styles.empty}>Loading admins…</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {["Email", "Name", "Level", "Status", "Last Login", "Joined", ...(isSuperuser ? ["Actions"] : [])].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => {
                const isYou = a.id === currentAdmin?.id;
                return (
                  <tr key={a.id}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#14161c")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    style={{ transition: "background .15s" }}>
                    <td style={{ ...styles.td, ...styles.tdMono }}>
                      {a.email}
                      {isYou && <span style={styles.youBadge}>YOU</span>}
                    </td>
                    <td style={styles.td}>{`${a.first_name} ${a.last_name}`.trim() || "—"}</td>
                    <td style={styles.td}>
                      <span style={styles.levelBadge(a.is_superuser)}>
                        {a.is_superuser ? "⬡ Superuser" : "◈ Staff"}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={{ color: a.is_active ? C.success : C.danger, fontWeight: 600, fontSize: 12 }}>
                        {a.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td style={{ ...styles.td, ...styles.tdMono }}>{fmtDate(a.last_login)}</td>
                    <td style={{ ...styles.td, ...styles.tdMono }}>{fmtDate(a.date_joined)}</td>
                    {isSuperuser && (
                      <td style={styles.td}>
                        {!isYou ? (
                          <button style={styles.deleteBtn} onClick={() => setDeleteConfirm(a)}>
                            Delete
                          </button>
                        ) : (
                          <span style={{ color: C.textMuted, fontSize: 11 }}>—</span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)",
          zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{
            background: C.card, border: `1px solid ${C.danger}`,
            borderRadius: 14, padding: 36, maxWidth: 400, width: "100%", margin: 24,
          }}>
            <h3 style={{ color: C.text, margin: "0 0 12px", fontWeight: 500 }}>Delete Admin Account?</h3>
            <p style={{ color: C.textSub, fontSize: 14, margin: "0 0 24px" }}>
              This will permanently delete the admin account for{" "}
              <strong style={{ color: C.text }}>{deleteConfirm.email}</strong>. This cannot be undone.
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

export default AdminAccounts;
