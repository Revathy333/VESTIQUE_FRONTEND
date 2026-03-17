import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { authService } from "../api";

// ─── Static Styles ────────────────────────────────────────────────────────────

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
  },
  card: {
    background: "white",
    borderRadius: "20px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
    maxWidth: "480px",
    width: "100%",
    padding: "48px 40px",
  },
  logo: { fontSize: "26px", fontWeight: "900", letterSpacing: "2px", color: "#1a1a1a", textAlign: "center", marginBottom: "8px" },
  stepIndicator: { display: "flex", justifyContent: "center", gap: "8px", marginBottom: "32px" },
  title: { fontSize: "22px", fontWeight: "700", color: "#1a1a1a", margin: "0 0 8px", textAlign: "center" },
  subtitle: { fontSize: "14px", color: "#6b7280", textAlign: "center", lineHeight: "1.6", margin: "0 0 28px" },
  methodGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "24px" },
  methodIcon: { fontSize: "32px", marginBottom: "8px" },
  methodDesc: { fontSize: "12px", color: "#9ca3af", lineHeight: "1.4" },
  label: { fontSize: "13px", fontWeight: "600", color: "#374151", display: "block", marginBottom: "8px" },
  input: {
    width: "100%", padding: "12px 16px",
    border: "2px solid #e5e7eb", borderRadius: "10px",
    fontSize: "15px", outline: "none", boxSizing: "border-box",
    transition: "border-color 0.2s", marginBottom: "20px",
  },
  qrWrap: { textAlign: "center", marginBottom: "20px" },
  qrImg: { width: "200px", height: "200px", border: "4px solid #f3f4f6", borderRadius: "12px", display: "block", margin: "0 auto 12px" },
  secretBox: {
    background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px",
    padding: "12px 16px", fontFamily: "monospace", fontSize: "13px",
    letterSpacing: "1px", color: "#1a1a1a", textAlign: "center",
    wordBreak: "break-all", marginBottom: "16px",
  },
  toggleBtn: { background: "none", border: "none", color: "#6366f1", cursor: "pointer", fontSize: "13px", fontWeight: "600", display: "block", margin: "0 auto 20px" },
  infoBox: { background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px", marginBottom: "20px" },
  infoTitle: { fontSize: "12px", fontWeight: "700", color: "#374151", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "10px" },
  infoStep: { display: "flex", gap: "10px", marginBottom: "8px", fontSize: "13px", color: "#4b5563", alignItems: "flex-start", lineHeight: "1.5" },
  num: { width: "20px", height: "20px", borderRadius: "50%", background: "#1a1a1a", color: "white", fontSize: "11px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "1px" },
  codeInput: {
    width: "100%", padding: "16px",
    border: "2px solid #e5e7eb", borderRadius: "10px",
    fontSize: "30px", textAlign: "center", letterSpacing: "12px",
    outline: "none", fontWeight: "700", fontFamily: "monospace",
    boxSizing: "border-box", transition: "border-color 0.2s", marginBottom: "20px",
  },
  successIcon: { width: "72px", height: "72px", borderRadius: "50%", background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" },
};

// ─── Dynamic Style Helpers ────────────────────────────────────────────────────

const dotStyle = (active, done) => ({
  width: "32px", height: "6px", borderRadius: "3px",
  background: done ? "#10b981" : active ? "#1a1a1a" : "#e5e7eb",
  transition: "all 0.3s",
});

const methodCardStyle = (selected) => ({
  border: `2px solid ${selected ? "#1a1a1a" : "#e5e7eb"}`,
  borderRadius: "12px", padding: "20px 16px", textAlign: "center",
  cursor: "pointer", transition: "all 0.2s",
  background: selected ? "#f9f9f9" : "white",
});

const methodNameStyle = (selected) => ({
  fontSize: "14px", fontWeight: "700",
  color: selected ? "#1a1a1a" : "#374151", marginBottom: "4px",
});

const btnStyle = (variant = "primary") => ({
  width: "100%", padding: "14px", borderRadius: "10px",
  fontSize: "15px", fontWeight: "600", cursor: "pointer",
  border: "none", display: "flex", alignItems: "center",
  justifyContent: "center", gap: "8px", transition: "all 0.2s", marginBottom: "10px",
  ...(variant === "primary"
    ? { background: "#1a1a1a", color: "white" }
    : { background: "white", color: "#374151", border: "2px solid #e5e7eb" }),
});

// ─── Main Component ───────────────────────────────────────────────────────────

const TwoFASetup = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState("");
  const [phone, setPhone] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [secret, setSecret] = useState("");
  const [confirmCode, setConfirmCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  const handleSetup = async () => {
    if (!method) { toast.error("Please choose a 2FA method."); return; }
    if (method === "sms" && !phone.trim()) { toast.error("Please enter your phone number."); return; }

    setLoading(true);
    const result = await authService.setup2FA(method, method === "sms" ? phone : null);
    setLoading(false);

    if (result.success) {
      if (method === "totp") { setQrCode(result.data.qr_code); setSecret(result.data.secret); }
      else toast.success("SMS code sent to your phone!");
      setStep(2);
    } else {
      const err = result.error;
      toast.error(err?.phone?.[0] || err?.method?.[0] || err?.error || err?.message || "Setup failed. Please try again.");
    }
  };

  const handleConfirm = async () => {
    if (!confirmCode.trim() || confirmCode.length < 6) { toast.error("Please enter the 6-digit code."); return; }

    setLoading(true);
    const result = await authService.confirm2FA(confirmCode);
    setLoading(false);

    if (result.success) {
      const profileResult = await authService.getProfile();
      if (profileResult.success) localStorage.setItem("user", JSON.stringify(profileResult.data.user));
      setStep(3);
    } else {
      const err = result.error;
      toast.error(err?.code?.[0] || err?.error || err?.message || "Invalid code. Try again.");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>VESTIQUE</div>

        {/* Step Indicator */}
        <div style={styles.stepIndicator}>
          <div style={dotStyle(step >= 1, step > 1)} />
          <div style={dotStyle(step >= 2, step > 2)} />
          <div style={dotStyle(step >= 3, false)} />
        </div>

        {/* Step 1: Choose Method */}
        {step === 1 && (
          <>
            <h2 style={styles.title}>Enable Two-Factor Auth</h2>
            <p style={styles.subtitle}>Add an extra layer of security. Choose how you&apos;d like to verify your identity at login.</p>

            <div style={styles.methodGrid}>
              <div style={methodCardStyle(method === "totp")} onClick={() => setMethod("totp")}>
                <div style={styles.methodIcon}>🔐</div>
                <div style={methodNameStyle(method === "totp")}>Authenticator App</div>
                <div style={styles.methodDesc}>Google Authenticator, Authy — works offline</div>
              </div>
              <div style={methodCardStyle(method === "sms")} onClick={() => setMethod("sms")}>
                <div style={styles.methodIcon}>📱</div>
                <div style={methodNameStyle(method === "sms")}>SMS Code</div>
                <div style={styles.methodDesc}>Get a one-time code sent to your phone</div>
              </div>
            </div>

            {method === "sms" && (
              <>
                <label style={styles.label}>Phone Number</label>
                <input type="tel" style={styles.input} placeholder="+919876543210" value={phone} onChange={(e) => setPhone(e.target.value)}
                  onFocus={(e) => (e.target.style.borderColor = "#1a1a1a")}
                  onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
              </>
            )}

            <button style={btnStyle("primary")} onClick={handleSetup} disabled={loading}>{loading ? "Setting up..." : "Continue →"}</button>
            <button style={btnStyle("outline")} onClick={() => navigate(-1)}>Cancel</button>
          </>
        )}

        {/* Step 2: TOTP */}
        {step === 2 && method === "totp" && (
          <>
            <h2 style={styles.title}>Scan QR Code</h2>
            <p style={styles.subtitle}>Open <strong>Google Authenticator</strong> or <strong>Authy</strong>, tap the + button, and scan this code.</p>
            <div style={styles.qrWrap}><img src={qrCode} alt="TOTP QR Code" style={styles.qrImg} /></div>
            <button style={styles.toggleBtn} onClick={() => setShowSecret(!showSecret)}>{showSecret ? "Hide" : "Can't scan? Enter code manually"}</button>
            {showSecret && <div style={styles.secretBox}>{secret}</div>}
            <div style={styles.infoBox}>
              <div style={styles.infoTitle}>After scanning:</div>
              {["Your app will show a 6-digit code for Virtual Boutique", "Enter that code below to activate 2FA", "The code changes every 30 seconds"].map((text, i) => (
                <div key={i} style={styles.infoStep}><div style={styles.num}>{i + 1}</div><span>{text}</span></div>
              ))}
            </div>
            <label style={styles.label}>Enter the 6-digit code from your app</label>
            <input type="text" inputMode="numeric" maxLength={6} value={confirmCode} onChange={(e) => setConfirmCode(e.target.value.replace(/\D/g, ""))} style={styles.codeInput} placeholder="──────" autoFocus
              onFocus={(e) => (e.target.style.borderColor = "#1a1a1a")}
              onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
            <button style={btnStyle("primary")} onClick={handleConfirm} disabled={loading}>{loading ? "Activating..." : "Activate TOTP 2FA ✓"}</button>
            <button style={btnStyle("outline")} onClick={() => setStep(1)}>← Back</button>
          </>
        )}

        {/* Step 2: SMS */}
        {step === 2 && method === "sms" && (
          <>
            <h2 style={styles.title}>Verify Your Phone</h2>
            <p style={styles.subtitle}>We sent a 6-digit code to <strong style={{ color: "#1a1a1a" }}>{phone}</strong>.<br />Enter it below to activate SMS 2FA.</p>
            <label style={styles.label}>SMS Verification Code</label>
            <input type="text" inputMode="numeric" maxLength={6} value={confirmCode} onChange={(e) => setConfirmCode(e.target.value.replace(/\D/g, ""))} style={styles.codeInput} placeholder="──────" autoFocus
              onFocus={(e) => (e.target.style.borderColor = "#1a1a1a")}
              onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
            <button style={btnStyle("primary")} onClick={handleConfirm} disabled={loading}>{loading ? "Activating..." : "Activate SMS 2FA ✓"}</button>
            <button style={btnStyle("outline")} onClick={() => setStep(1)}>← Back</button>
          </>
        )}

        {/* Step 3: Success */}
        {step === 3 && (
          <>
            <div style={styles.successIcon}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 style={{ ...styles.title, marginBottom: "12px" }}>2FA Activated! 🎉</h2>
            <p style={{ ...styles.subtitle, marginBottom: "32px" }}>
              Your account is now protected with{" "}
              <strong>{method === "totp" ? "Authenticator App" : "SMS"}</strong>{" "}
              two-factor authentication.
            </p>
            <button style={btnStyle("primary")} onClick={() => navigate("/dashboard")}>Back to Dashboard →</button>
          </>
        )}
      </div>
    </div>
  );
};

export default TwoFASetup;
