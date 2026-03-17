import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../api";
import { toast } from "react-toastify";

// ─── SVG Icons ────────────────────────────────────────────────────────────────

const IconSearch = (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const IconUsers = (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const IconHome = (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const IconImage = (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);

const IconMessage = (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const IconFile = (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

// ─── Role-based Card Data ──────────────────────────────────────────────────────
// const isProfessional = user?.role === "designer" || user?.role === "tailor";

// const PROFESSIONAL_CARDS_WITH_ID = [
//   { title: "My Profile",  desc: "Manage and showcase your work to potential clients", icon: IconImage,   path: `/profile/${user?.id}` },
//   { title: "Messages",    desc: "Chat with clients and manage your inquiries",        icon: IconMessage, path: "/chat" },
//   { title: "Create POST", desc: "View others and Create post to Enhance your ideas",  icon: IconFile,    path: "/feed" },
// ];

// const cards = isProfessional ? PROFESSIONAL_CARDS_WITH_ID : CUSTOMER_CARDS;

// ─── Static Styles ────────────────────────────────────────────────────────────

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%)",
  },
  nav: {
    background: "white",
    borderBottom: "1px solid #e5e7eb",
    padding: "1rem 0",
  },
  navContainer: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 2rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    fontSize: "24px",
    fontWeight: "900",
    letterSpacing: "2px",
    color: "#1a1a1a",
  },
  navRight: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  userInfo: { display: "flex", alignItems: "center", gap: "12px" },
  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background: "#1a1a1a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "600",
    fontSize: "16px",
  },
  userName: { fontWeight: "600", color: "#1a1a1a", fontSize: "14px" },
  content: { maxWidth: "1200px", margin: "0 auto", padding: "3rem 2rem" },
  welcomeCard: {
    background: "white",
    borderRadius: "16px",
    padding: "2.5rem",
    boxShadow: "0 10px 40px rgba(0, 0, 0, 0.1)",
    marginBottom: "2rem",
  },
  welcomeTitle: {
    fontSize: "32px",
    fontWeight: "800",
    color: "#1a1a1a",
    marginBottom: "0.5rem",
  },
  welcomeText: { fontSize: "16px", color: "#6b7280", marginBottom: "1.5rem" },
  twoFALeft: { display: "flex", alignItems: "center", gap: "10px" },
  twoFAIcon: { fontSize: "20px" },
  twoFAMethod: { fontSize: "12px", color: "#6b7280", marginTop: "2px" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "1.5rem",
  },
  card: {
    background: "white",
    borderRadius: "16px",
    padding: "2rem",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
    border: "1px solid #e5e7eb",
    transition: "all 0.3s",
  },
  cardIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    background: "#1a1a1a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "1rem",
    color: "white",
  },
  cardTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: "0.5rem",
  },
  cardDesc: { fontSize: "14px", color: "#6b7280", lineHeight: "1.5" },
};

// ─── Dynamic Style Helpers ────────────────────────────────────────────────────

const navBtnStyle = (color = "#1a1a1a") => ({
  background: color,
  color: "white",
  border: "none",
  padding: "8px 16px",
  borderRadius: "8px",
  fontWeight: "600",
  cursor: "pointer",
  fontSize: "13px",
  transition: "all 0.2s",
  whiteSpace: "nowrap",
});

const twoFAStripStyle = (enabled) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "14px 18px",
  borderRadius: "10px",
  background: enabled ? "#f0fdf4" : "#fff7ed",
  border: `1px solid ${enabled ? "#bbf7d0" : "#fed7aa"}`,
  marginTop: "16px",
  gap: "12px",
  flexWrap: "wrap",
});

const twoFATextStyle = (enabled) => ({
  fontSize: "14px",
  fontWeight: "600",
  color: enabled ? "#065f46" : "#9a3412",
});

const twoFABtnStyle = (enabled) => ({
  background: enabled ? "#ef4444" : "#1a1a1a",
  color: "white",
  border: "none",
  padding: "8px 16px",
  borderRadius: "8px",
  fontSize: "13px",
  fontWeight: "600",
  cursor: "pointer",
  whiteSpace: "nowrap",
});

const verifyStripStyle = (status) => ({
  padding: "12px 16px",
  borderRadius: "8px",
  background:
    status === "approved"
      ? "#d1fae5"
      : status === "pending"
        ? "#fef3c7"
        : "#fee2e2",
  color:
    status === "approved"
      ? "#065f46"
      : status === "pending"
        ? "#92400e"
        : "#991b1b",
  fontSize: "14px",
  fontWeight: "600",
});


const DashboardCard = ({ title, desc, icon, path }) => {
  const navigate = useNavigate();
  return (
    <div
      style={{ ...styles.card, cursor: path ? "pointer" : "default" }}
      onClick={() => path && navigate(path)}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.1)";
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.05)";
      }}
    >
      <div style={styles.cardIcon}>{icon}</div>
      <h3 style={styles.cardTitle}>{title}</h3>
      <p style={styles.cardDesc}>{desc}</p>
    </div>
  );
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getInitials = (firstName, lastName) =>
  `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase() || "U";

const VERIFY_MESSAGES = {
  approved: "✓ Your account is verified",
  pending: "⏳ Your account is pending verification (24-48 hours)",
  rejected: "✗ Your verification was rejected. Please contact support.",
};

const getTwoFAMethodLabel = (method) => {
  if (method === "totp") return "Authenticator App (TOTP)";
  if (method === "sms") return "SMS OTP";
  return null;
};

// ─── Main Component ───────────────────────────────────────────────────────────

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => authService.getCurrentUser());

  useEffect(() => {
    const refreshUser = async () => {
      const result = await authService.getProfile();
      if (result.success) {
        localStorage.setItem("user", JSON.stringify(result.data.user));
        setUser(result.data.user);
      }
    };
    refreshUser();
  }, []);

  const handleLogout = async () => {
    await authService.logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const handle2FADisable = async () => {
    const password = window.prompt(
      "Enter your current password to disable 2FA:",
    );
    if (!password) return;

    const result = await authService.disable2FA(password);
    if (result.success) {
      toast.success("2FA has been disabled.");
      const profileResult = await authService.getProfile();
      if (profileResult.success) {
        const updatedUser = profileResult.data.user;
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
      }
    } else {
      const err = result.error;
      toast.error(err?.error || err?.message || "Failed to disable 2FA.");
    }
  };

  const is2FAEnabled =
    user?.is_2fa_enabled || user?.two_fa_method !== "disabled";
  const twoFAMethodLabel = getTwoFAMethodLabel(user?.two_fa_method);
  const verifyStatus = user?.verification_status;
  const showVerifyStrip = verifyStatus && verifyStatus !== "not_required";
  // const isProfessional = user?.role === "designer" || user?.role === "tailor";
  // const cards = isProfessional ? PROFESSIONAL_CARDS : CUSTOMER_CARDS;

  const isProfessional = user?.role === "designer" || user?.role === "tailor";

  const PROFESSIONAL_CARDS_WITH_ID = [
    {
      title: "My Profile",
      desc: "Manage and showcase your work to potential clients",
      icon: IconImage,
      path: `/profile/${user?.id}`,
    },
    {
      title: "Messages",
      desc: "Chat with clients and manage your inquiries",
      icon: IconMessage,
      path: "/chat",
    },
    {
      title: "Create POST",
      desc: "View others and Create post to Enhance your ideas",
      icon: IconFile,
      path: "/feed",
    },
  ];

  const cards = isProfessional ? PROFESSIONAL_CARDS_WITH_ID : CUSTOMER_CARDS;

  return (
    <div style={styles.container}>
      {/* Navigation */}
      <nav style={styles.nav}>
        <div style={styles.navContainer}>
          <div style={styles.logo}>VESTIQUE</div>
          <div style={styles.navRight}>
            <div style={styles.userInfo}>
              <div style={styles.avatar}>
                {getInitials(user?.first_name, user?.last_name)}
              </div>
              <div style={styles.userName}>
                {user?.full_name || user?.email}
              </div>
            </div>
            <button
              style={navBtnStyle("#4b5563")}
              onClick={() => navigate("/change-password")}
            >
              Change Password
            </button>
            <button style={navBtnStyle("#1a1a1a")} onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div style={styles.content}>
        <div style={styles.welcomeCard}>
          <h1 style={styles.welcomeTitle}>
            Welcome back, {user?.first_name || "User"}!
          </h1>
          <p style={styles.welcomeText}>
            You&apos;re logged in as a <strong>{user?.role}</strong>.
          </p>

          {/* Verification Status */}
          {showVerifyStrip && (
            <div style={verifyStripStyle(verifyStatus)}>
              {VERIFY_MESSAGES[verifyStatus]}
            </div>
          )}

          {/* 2FA Status Strip */}
          <div style={twoFAStripStyle(is2FAEnabled)}>
            <div style={styles.twoFALeft}>
              <span style={styles.twoFAIcon}>{is2FAEnabled ? "🔐" : "⚠️"}</span>
              <div>
                <div style={twoFATextStyle(is2FAEnabled)}>
                  {is2FAEnabled
                    ? "Extra Login Protection is ON"
                    : "Extra Login Protection is OFF"}
                </div>
                {twoFAMethodLabel && (
                  <div style={styles.twoFAMethod}>
                    Method: {twoFAMethodLabel}
                  </div>
                )}
                {!is2FAEnabled && (
                  <div style={styles.twoFAMethod}>
                    Add an extra verification step when you sign in. This keeps
                    your account safer, even if someone gets your password.
                  </div>
                )}
              </div>
            </div>

            {is2FAEnabled ? (
              <button style={twoFABtnStyle(true)} onClick={handle2FADisable}>
                Disable Extra Protection
              </button>
            ) : (
              <button
                style={twoFABtnStyle(false)}
                onClick={() => navigate("/2fa/setup")}
              >
                More Secure My Account →
              </button>
            )}
          </div>
        </div>

        {/* Dashboard Cards */}
        {user?.role && (
          <div style={styles.grid}>
            {cards.map((card) => (
              <DashboardCard key={card.title} {...card} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
