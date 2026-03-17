import { useState } from "react";
import { adminService } from "../../Admin_api";
import { toast } from "react-toastify";

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = {
  page: {
    minHeight: "100vh",
    background: "#07080b",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    fontFamily: "'DM Sans', -apple-system, sans-serif",
  },
  lines: {
    position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden",
  },
  wrap: { width: "100%", maxWidth: 420, position: "relative" },
  logoArea: { textAlign: "center", marginBottom: 48 },
  logoRow: {
    display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 8,
  },
  logoCircle: {
    width: 32, height: 32, border: "2px solid #c8a96e", borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  logoDot: { width: 8, height: 8, background: "#c8a96e", borderRadius: "50%" },
  logoText: {
    color: "#c8a96e", fontSize: 22, letterSpacing: "0.25em", fontWeight: 700,
  },
  logoSub: {
    color: "#4a4845", fontSize: 11, letterSpacing: "0.15em",
    textTransform: "uppercase", fontFamily: "monospace",
  },
  card: {
    background: "#111318",
    border: "1px solid #1e2128",
    borderTop: "2px solid #c8a96e",
    borderRadius: 16,
    padding: "36px 32px",
  },
  title: {
    color: "#e8e0d0", fontSize: 26, fontWeight: 400, margin: "0 0 6px",
    letterSpacing: "0.02em",
  },
  subtitle: { color: "#5a5855", fontSize: 13, margin: "0 0 28px" },
  formGroup: { marginBottom: 18 },
  label: {
    display: "block", color: "#7a7570", fontSize: 11,
    letterSpacing: "0.08em", textTransform: "uppercase",
    marginBottom: 6, fontFamily: "monospace",
  },
  input: {
    width: "100%", background: "#0a0b0e",
    border: "1px solid #1e2128", borderRadius: 8,
    color: "#e8e0d0", padding: "10px 14px", fontSize: 14,
    outline: "none", boxSizing: "border-box",
    transition: "border-color .2s", fontFamily: "inherit",
  },
  error: {
    color: "#ff8a80", background: "#1a0a0a",
    border: "1px solid #3d1515", borderRadius: 8,
    padding: "10px 14px", fontSize: 13,
    marginBottom: 18, fontFamily: "monospace",
  },
  btn: {
    width: "100%", background: "#c8a96e", color: "#080a0d",
    border: "none", padding: "13px 0", borderRadius: 8,
    fontSize: 14, fontWeight: 700, cursor: "pointer",
    letterSpacing: "0.05em", transition: "opacity .2s",
    marginTop: 4,
  },
  btnDisabled: { opacity: 0.6, cursor: "not-allowed" },
  footer: {
    textAlign: "center", color: "#4a4845",
    fontSize: 12, marginTop: 20, fontFamily: "monospace",
  },
  footerLink: { color: "#8a7048", textDecoration: "none" },
};

// ─── Component ────────────────────────────────────────────────────────────────

const AdminLogin = ({ onLogin }) => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) {
      setError("Both fields are required.");
      return;
    }

    setLoading(true);
    const result = await adminService.login(form.email, form.password);
    setLoading(false);

    if (result.success) {
      toast.success("Welcome back!");
      onLogin(result.data);
    } else {
      setError(result.error?.error || result.error?.message || "Login failed.");
    }
  };

  return (
    <div style={styles.page}>
      {/* Decorative background lines */}
      <div style={styles.lines}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{
            position: "absolute", left: `${15 * i}%`, top: 0,
            width: 1, height: "100%",
            background: "linear-gradient(to bottom, transparent, rgba(200,169,110,0.04), transparent)",
          }} />
        ))}
      </div>

      <div style={styles.wrap}>
        {/* Logo */}
        <div style={styles.logoArea}>
          <div style={styles.logoRow}>
            <div style={styles.logoCircle}>
              <div style={styles.logoDot} />
            </div>
            <span style={styles.logoText}>VESTIQUE</span>
          </div>
          <div style={styles.logoSub}>Administration Console</div>
        </div>

        {/* Card */}
        <div style={styles.card}>
          <h1 style={styles.title}>Sign In</h1>
          <p style={styles.subtitle}>Administrator access only</p>

          <form onSubmit={handleSubmit}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Email Address</label>
              <input
                type="email"
                style={styles.input}
                placeholder="admin@vestique.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                onFocus={(e) => (e.target.style.borderColor = "#c8a96e")}
                onBlur={(e) => (e.target.style.borderColor = "#1e2128")}
                disabled={loading}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                style={styles.input}
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                onFocus={(e) => (e.target.style.borderColor = "#c8a96e")}
                onBlur={(e) => (e.target.style.borderColor = "#1e2128")}
                disabled={loading}
              />
            </div>

            {error && <div style={styles.error}>✗ {error}</div>}

            <button
              type="submit"
              style={{ ...styles.btn, ...(loading ? styles.btnDisabled : {}) }}
              disabled={loading}
            >
              {loading ? "Authenticating…" : "Access Panel"}
            </button>
          </form>
        </div>

        <p style={styles.footer}>
          Not an admin?{" "}
          <a href="/login" style={styles.footerLink}>Customer login →</a>
        </p>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');
      `}</style>
    </div>
  );
};

export default AdminLogin;
