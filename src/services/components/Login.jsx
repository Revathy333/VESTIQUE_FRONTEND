import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { authService } from "../api";
import { GoogleLogin } from "@react-oauth/google";

// ─── Static Styles ────────────────────────────────────────────────────────────

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%)",
    padding: "20px",
  },
  card: {
    background: "white",
    borderRadius: "16px",
    boxShadow: "0 10px 40px rgba(0, 0, 0, 0.1)",
    maxWidth: "480px",
    width: "100%",
    padding: "48px 40px",
  },
  header: { textAlign: "center", marginBottom: "32px" },
  logo: {
    fontSize: "32px",
    fontWeight: "900",
    letterSpacing: "2px",
    marginBottom: "24px",
    color: "#1a1a1a",
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: "8px",
  },
  subtitle: { fontSize: "15px", color: "#6b7280", margin: "0" },
  form: { display: "flex", flexDirection: "column", gap: "20px" },
  formGroup: { display: "flex", flexDirection: "column", gap: "8px" },
  label: { fontSize: "14px", fontWeight: "600", color: "#374151" },
  required: { color: "#ef4444", marginLeft: "2px" },
  inputWrapper: { position: "relative" },
  input: {
    padding: "12px 16px",
    border: "2px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "15px",
    transition: "all 0.3s ease",
    outline: "none",
    background: "white",
    width: "100%",
    boxSizing: "border-box",
  },
  inputWithIcon: { paddingLeft: "44px" },
  inputIcon: {
    position: "absolute",
    left: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#9ca3af",
    pointerEvents: "none",
  },
  eyeIcon: {
    position: "absolute",
    right: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#9ca3af",
    cursor: "pointer",
    padding: "4px",
  },
  inputError: { borderColor: "#ef4444" },
  errorMessage: { fontSize: "13px", color: "#ef4444", marginTop: "-4px" },
  checkboxGroup: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    margin: "8px 0",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
    fontSize: "14px",
    color: "#4b5563",
  },
  checkbox: {
    width: "18px",
    height: "18px",
    cursor: "pointer",
    accentColor: "#6366f1",
  },
  link: {
    color: "#6366f1",
    textDecoration: "none",
    fontWeight: "600",
    fontSize: "14px",
  },
  button: {
    background: "#1a1a1a",
    color: "white",
    border: "none",
    padding: "14px 24px",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },
  buttonDisabled: {
    background: "#9ca3af",
    cursor: "not-allowed",
    opacity: "0.7",
  },
  divider: { display: "flex", alignItems: "center", gap: "12px" },
  dividerLine: { flex: 1, height: "1px", background: "#e5e7eb" },
  dividerText: { fontSize: "13px", color: "#9ca3af", whiteSpace: "nowrap" },
  signupLink: {
    textAlign: "center",
    fontSize: "14px",
    color: "#6b7280",
    margin: "0",
  },
  footer: {
    display: "flex",
    justifyContent: "center",
    gap: "12px",
    marginTop: "32px",
    paddingTop: "24px",
    borderTop: "1px solid #f3f4f6",
  },
  footerLink: { fontSize: "13px", color: "#9ca3af", textDecoration: "none" },
  footerDot: { color: "#d1d5db" },
};

// ─── SVG Icons ────────────────────────────────────────────────────────────────

const EmailIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

const LockIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = ({ visible }) =>
  visible ? (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

const SpinnerIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    style={{ animation: "spin 1s linear infinite" }}
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

const SignInIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
    <polyline points="10 17 15 12 10 7" />
    <line x1="15" y1="12" x2="3" y2="12" />
  </svg>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ─── Main Component ───────────────────────────────────────────────────────────

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!EMAIL_REGEX.test(formData.email))
      newErrors.email = "Please enter a valid email";
    if (!formData.password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    setLoading(true);
    try {
      const result = await authService.login(formData.email, formData.password);
      if (result.success) {
        if (result.requires_2fa) {
          const method = result.two_fa_method;
          toast.info(
            method === "totp"
              ? "Open your authenticator app for the code."
              : "A verification code has been sent to your phone.",
          );
          navigate("/verify-2fa", {
            state: { email: formData.email, two_fa_method: method },
          });
        } else {
          toast.success("Login successful!");
          setTimeout(() => navigate("/dashboard"), 800);
        }
      } else {
        const err = result.error;

        // ── Admin redirect ─────────────────────────────────────────────────
        // Backend returns 403 + { is_admin: true } when a staff user tries
        // to log in via the customer portal.
        if (err?.is_admin) {
          toast.info("Admin detected — redirecting to admin panel...");
          setTimeout(() => navigate("/admin-panel"), 800);
          return;
        }
        // ──────
        toast.error(
          err?.email?.[0] ||
            err?.password?.[0] ||
            err?.non_field_errors?.[0] ||
            err?.detail ||
            err?.message ||
            "Login failed. Please check your credentials.",
        );
      }
    } catch {
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const result = await authService.googleLogin(
        credentialResponse.credential,
      );
      if (result.success) {
        toast.success("Login successful! 🎉");
        navigate("/dashboard");
      } else toast.error("Google login failed");
    } catch {
      toast.error("Google authentication failed");
    }
  };

  const inputStyle = (field) => ({
    ...styles.input,
    ...styles.inputWithIcon,
    ...(errors[field] ? styles.inputError : {}),
  });

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logo}>VESTIQUE</div>
          <h1 style={styles.title}>Welcome back</h1>
          <p style={styles.subtitle}>Sign in to your account</p>
        </div>

        <form style={styles.form} onSubmit={handleSubmit}>
          {/* Email */}
          <div style={styles.formGroup}>
            <label htmlFor="email" style={styles.label}>
              Email <span style={styles.required}>*</span>
            </label>
            <div style={styles.inputWrapper}>
              <div style={styles.inputIcon}>
                <EmailIcon />
              </div>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                style={inputStyle("email")}
                placeholder="your@email.com"
                onFocus={(e) => {
                  e.target.style.borderColor = "#1a1a1a";
                  e.target.style.boxShadow = "0 0 0 3px rgba(0,0,0,0.05)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.email
                    ? "#ef4444"
                    : "#e5e7eb";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
            {errors.email && (
              <span style={styles.errorMessage}>{errors.email}</span>
            )}
          </div>

          {/* Password */}
          <div style={styles.formGroup}>
            <label htmlFor="password" style={styles.label}>
              Password <span style={styles.required}>*</span>
            </label>
            <div style={styles.inputWrapper}>
              <div style={styles.inputIcon}>
                <LockIcon />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                style={{ ...inputStyle("password"), paddingRight: "44px" }}
                placeholder="Enter your password"
              />
              <div
                style={styles.eyeIcon}
                onClick={() => setShowPassword(!showPassword)}
              >
                <EyeIcon visible={showPassword} />
              </div>
            </div>
            {errors.password && (
              <span style={styles.errorMessage}>{errors.password}</span>
            )}
          </div>

          {/* Remember + Forgot */}
          <div style={styles.checkboxGroup}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
                style={styles.checkbox}
              />
              <span>Remember me</span>
            </label>
            <a
              href="/forgot-password"
              style={styles.link}
              onClick={(e) => {
                e.preventDefault();
                navigate("/forgot-password");
              }}
            >
              Forgot password?
            </a>
          </div>

          {/* Submit */}
          <button
            type="submit"
            style={{
              ...styles.button,
              ...(loading ? styles.buttonDisabled : {}),
            }}
            disabled={loading}
          >
            {loading ? (
              <>
                <SpinnerIcon /> Signing in...
              </>
            ) : (
              <>
                <SignInIcon /> Sign In
              </>
            )}
          </button>

          <div style={styles.divider}>
            <div style={styles.dividerLine} />
            <span style={styles.dividerText}>or</span>
            <div style={styles.dividerLine} />
          </div>

          {/* Google */}
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => toast.error("Google login failed")}
            theme="outline"
            size="large"
            width="100%"
          />

          <p style={styles.signupLink}>
            Don&apos;t have an account?{" "}
            <a
              href="/register"
              style={styles.link}
              onClick={(e) => {
                e.preventDefault();
                navigate("/register");
              }}
            >
              Sign up
            </a>
          </p>
        </form>

        <footer style={styles.footer}>
          <a href="/privacy" style={styles.footerLink}>
            Privacy policy
          </a>
          <span style={styles.footerDot}>•</span>
          <a href="/terms" style={styles.footerLink}>
            Terms of service
          </a>
        </footer>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Login;
