import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { authService } from "../api";

// ─── Static Styles ────────────────────────────────────────────────────────────

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%)",
    padding: "20px",
  },
  card: {
    background: "white",
    borderRadius: "20px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
    maxWidth: "460px",
    width: "100%",
    padding: "48px 40px",
  },
  logo: { fontSize: "28px", fontWeight: "900", letterSpacing: "2px", color: "#1a1a1a", textAlign: "center", marginBottom: "12px" },
  title: { fontSize: "24px", fontWeight: "700", color: "#1a1a1a", textAlign: "center", margin: "0 0 8px" },
  subtitle: { fontSize: "14px", color: "#6b7280", textAlign: "center", lineHeight: "1.6", margin: "0 0 32px" },
  highlight: { color: "#1a1a1a", fontWeight: "600" },
  howToBox: { background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px", marginBottom: "24px" },
  howToTitle: { fontSize: "12px", fontWeight: "700", color: "#374151", letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: "10px" },
  howToStep: { display: "flex", alignItems: "flex-start", gap: "10px", marginBottom: "8px", fontSize: "13px", color: "#4b5563", lineHeight: "1.5" },
  stepNum: { width: "20px", height: "20px", borderRadius: "50%", background: "#1a1a1a", color: "white", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "1px" },
  label: { fontSize: "13px", fontWeight: "600", color: "#374151", display: "block", textAlign: "center", marginBottom: "10px" },
  codeInput: {
    width: "100%", padding: "16px",
    border: "2px solid #e5e7eb", borderRadius: "10px",
    fontSize: "32px", textAlign: "center", letterSpacing: "14px",
    outline: "none", fontWeight: "700", color: "#1a1a1a",
    fontFamily: "monospace", transition: "border-color 0.2s", boxSizing: "border-box",
  },
  button: {
    width: "100%", background: "#1a1a1a", color: "white",
    border: "none", padding: "14px", borderRadius: "10px",
    fontSize: "15px", fontWeight: "600", cursor: "pointer",
    marginTop: "20px", display: "flex", alignItems: "center",
    justifyContent: "center", gap: "8px", transition: "all 0.2s",
  },
  buttonDisabled: { background: "#9ca3af", cursor: "not-allowed" },
  bottomRow: { textAlign: "center", fontSize: "13px", color: "#6b7280", marginTop: "16px" },
  linkBtn: { background: "none", border: "none", color: "#6366f1", cursor: "pointer", fontWeight: "600", fontSize: "13px", padding: 0 },
};

// ─── Dynamic Style Helpers ────────────────────────────────────────────────────

const iconWrapStyle = (isTOTP) => ({
  width: "72px", height: "72px", borderRadius: "50%",
  background: isTOTP ? "#f0fdf4" : "#eff6ff",
  display: "flex", alignItems: "center", justifyContent: "center",
  margin: "0 auto 20px",
});

const methodBadgeStyle = (isTOTP) => ({
  display: "inline-flex", alignItems: "center", gap: "6px",
  background: isTOTP ? "#f0fdf4" : "#eff6ff",
  color: isTOTP ? "#059669" : "#2563eb",
  border: `1px solid ${isTOTP ? "#bbf7d0" : "#bfdbfe"}`,
  borderRadius: "20px", padding: "4px 12px",
  fontSize: "12px", fontWeight: "700", letterSpacing: "0.5px",
  textTransform: "uppercase", margin: "0 auto 16px", width: "fit-content",
});

// ─── TOTP Steps Data ──────────────────────────────────────────────────────────

const TOTP_STEPS = [
  <>Open <strong>Google Authenticator</strong> or <strong>Authy</strong> on your phone</>,
  <>Find <strong>Virtual Boutique</strong> in the list</>,
  "Enter the 6-digit code shown (changes every 30s)",
];

// ─── Main Component ───────────────────────────────────────────────────────────

const TwoFactorAuth = () => {
  const navigate = useNavigate();
  const { email, two_fa_method: twoFAMethod } = useLocation().state || {};

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(300);

  const isTOTP = twoFAMethod === "totp";
  const isSMS  = twoFAMethod === "sms";

  useEffect(() => {
    if (!email) navigate("/login");
  }, [email, navigate]);

  useEffect(() => {
    if (!isSMS || timer <= 0) return;
    const interval = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer, isSMS]);

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim() || code.length < 6) { toast.error("Please enter the 6-digit code."); return; }

    setLoading(true);
    try {
      const result = await authService.verify2FA(email, code);
      if (result.success) {
        toast.success("Login successful! 🎉");
        setTimeout(() => navigate("/dashboard"), 800);
      } else {
        const err = result.error;
        toast.error(err?.code?.[0] || err?.non_field_errors?.[0] || err?.detail || err?.message || "Invalid code. Please try again.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const timerStyle = { ...styles.bottomRow, color: timer <= 60 ? "#ef4444" : "#9ca3af", marginTop: "8px" };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Icon */}
        <div style={iconWrapStyle(isTOTP)}>
          {isTOTP ? (
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              <circle cx="12" cy="16" r="1" fill="#059669" />
            </svg>
          ) : (
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 17z" />
            </svg>
          )}
        </div>

        <div style={styles.logo}>VESTIQUE</div>
        <div style={methodBadgeStyle(isTOTP)}>{isTOTP ? "🔐 Authenticator App" : "📱 SMS Code"}</div>
        <h2 style={styles.title}>Two-Factor Verification</h2>
        <p style={styles.subtitle}>
          {isTOTP ? (
            <>Open your authenticator app and enter the<br />6-digit code for <span style={styles.highlight}>Virtual Boutique</span></>
          ) : (
            <>We sent a 6-digit code to your phone<br />linked to <span style={styles.highlight}>{email}</span></>
          )}
        </p>

        {/* TOTP how-to */}
        {isTOTP && (
          <div style={styles.howToBox}>
            <div style={styles.howToTitle}>📱 How to get your code</div>
            {TOTP_STEPS.map((text, i) => (
              <div key={i} style={styles.howToStep}>
                <div style={styles.stepNum}>{i + 1}</div>
                <span>{text}</span>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>{isTOTP ? "Authenticator Code" : "SMS Verification Code"}</label>
          <input
            type="text" inputMode="numeric" maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            style={styles.codeInput}
            placeholder="──────"
            autoFocus
            onFocus={(e) => (e.target.style.borderColor = "#1a1a1a")}
            onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
          />

          {isSMS && (
            <p style={timerStyle}>
              {timer > 0 ? <>Code expires in <strong>{formatTime(timer)}</strong></> : <strong style={{ color: "#ef4444" }}>Code expired. Go back and log in again.</strong>}
            </p>
          )}
          {isTOTP && <p style={{ ...timerStyle, color: "#9ca3af" }}>Code rotates every 30 seconds in the app</p>}

          <button
            type="submit"
            style={{ ...styles.button, ...(loading || (isSMS && timer <= 0) ? styles.buttonDisabled : {}) }}
            disabled={loading || (isSMS && timer <= 0)}
          >
            {loading ? "Verifying..." : "Verify & Sign In →"}
          </button>
        </form>

        <p style={styles.bottomRow}>
          <button type="button" style={styles.linkBtn} onClick={() => navigate("/login")}>← Back to Login</button>
        </p>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default TwoFactorAuth;
