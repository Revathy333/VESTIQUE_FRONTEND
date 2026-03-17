import { useNavigate } from "react-router-dom";

// ─── Static Styles ────────────────────────────────────────────────────────────

const styles = {
  nav: {
    position: "fixed",
    top: 0, left: 0, right: 0,
    background: "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(10px)",
    borderBottom: "1px solid #e5e7eb",
    zIndex: 1000,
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
    cursor: "pointer",
  },
  navLinks: { display: "flex", gap: "2rem", alignItems: "center" },
  navLink: { color: "#4b5563", textDecoration: "none", fontWeight: "500", fontSize: "15px" },
  navButton: {
    background: "#1a1a1a",
    color: "white",
    padding: "10px 24px",
    borderRadius: "8px",
    border: "none",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "15px",
    transition: "all 0.3s",
  },
  navButtonOutline: {
    background: "transparent",
    color: "#1a1a1a",
    padding: "10px 24px",
    borderRadius: "8px",
    border: "2px solid #1a1a1a",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "15px",
    transition: "all 0.3s",
  },
  hero: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%)",
    padding: "6rem 2rem 4rem",
    textAlign: "center",
  },
  heroContent: { maxWidth: "800px" },
  heroTitle: {
    fontSize: "64px",
    fontWeight: "900",
    color: "#1a1a1a",
    marginBottom: "1.5rem",
    lineHeight: "1.1",
  },
  heroSubtitle: { fontSize: "20px", color: "#6b7280", marginBottom: "3rem", lineHeight: "1.6" },
  heroButtons: { display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" },
  heroCTA: {
    background: "#1a1a1a",
    color: "white",
    padding: "16px 32px",
    borderRadius: "12px",
    border: "none",
    fontWeight: "600",
    fontSize: "16px",
    cursor: "pointer",
    transition: "all 0.3s",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  heroSecondary: {
    background: "white",
    color: "#1a1a1a",
    padding: "16px 32px",
    borderRadius: "12px",
    border: "2px solid #e5e7eb",
    fontWeight: "600",
    fontSize: "16px",
    cursor: "pointer",
    transition: "all 0.3s",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  features: { padding: "6rem 2rem", background: "white" },
  container: { maxWidth: "1200px", margin: "0 auto" },
  sectionTitle: {
    fontSize: "42px",
    fontWeight: "800",
    textAlign: "center",
    marginBottom: "1rem",
    color: "#1a1a1a",
  },
  sectionSubtitle: { fontSize: "18px", textAlign: "center", color: "#6b7280", marginBottom: "4rem" },
  featureGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "2rem",
  },
  featureCard: {
    padding: "2rem",
    background: "#f9fafb",
    borderRadius: "16px",
    border: "1px solid #e5e7eb",
    transition: "all 0.3s",
  },
  featureIcon: {
    width: "48px",
    height: "48px",
    background: "#1a1a1a",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "1.5rem",
    color: "white",
    fontSize: "24px",
  },
  featureTitle: { fontSize: "20px", fontWeight: "700", marginBottom: "0.75rem", color: "#1a1a1a" },
  featureDesc: { fontSize: "15px", color: "#6b7280", lineHeight: "1.6" },
  userTypes: {
    padding: "6rem 2rem",
    background: "linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%)",
  },
  userTypeGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "2rem",
    marginTop: "3rem",
  },
  userTypeCard: {
    background: "white",
    padding: "2.5rem 2rem",
    borderRadius: "16px",
    textAlign: "center",
    border: "2px solid #e5e7eb",
    transition: "all 0.3s",
    cursor: "pointer",
  },
  userTypeIconLarge: {
    width: "80px",
    height: "80px",
    background: "#1a1a1a",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 1.5rem",
    color: "white",
    fontSize: "32px",
  },
  userTypeTitle: { fontSize: "22px", fontWeight: "700", marginBottom: "0.75rem", color: "#1a1a1a" },
  userTypeDesc: { fontSize: "15px", color: "#6b7280", marginBottom: "1.5rem", lineHeight: "1.6" },
  userTypeButton: {
    background: "#1a1a1a",
    color: "white",
    padding: "12px 24px",
    borderRadius: "8px",
    border: "none",
    fontWeight: "600",
    fontSize: "15px",
    cursor: "pointer",
    width: "100%",
    transition: "all 0.3s",
  },
  footer: { background: "#1a1a1a", color: "white", padding: "4rem 2rem 2rem" },
  footerContent: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "3rem",
    marginBottom: "3rem",
  },
  footerSection: { display: "flex", flexDirection: "column", gap: "1rem" },
  footerTitle: { fontSize: "18px", fontWeight: "700", marginBottom: "0.5rem" },
  footerLink: { color: "#9ca3af", textDecoration: "none", fontSize: "15px" },
  footerBottom: {
    maxWidth: "1200px",
    margin: "0 auto",
    paddingTop: "2rem",
    borderTop: "1px solid #374151",
    textAlign: "center",
    color: "#9ca3af",
    fontSize: "14px",
  },
  footerBrand: { fontSize: "24px", fontWeight: "900", letterSpacing: "2px", marginBottom: "1rem" },
  footerBrandDesc: { color: "#9ca3af", fontSize: "15px" },
};

// ─── Feature Data ─────────────────────────────────────────────────────────────

const FEATURES = [
  {
    title: "Verified Professionals",
    desc: "All designers and tailors are verified with certificates and ID proof. Work with trusted professionals only.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
    link: "/professionals",
  },
  {
    title: "Custom Designs",
    desc: "Get clothing tailored exactly to your measurements and style preferences. No more off-the-rack compromises.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    ),
  },
  {
    title: "Portfolio Showcase",
    desc: "Browse portfolios of designers and tailors. See their work before you commit to a project.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </svg>
    ),
  },
  {
    title: "Direct Communication",
    desc: "Chat directly with designers and tailors. Discuss your ideas and get instant feedback on your project.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    title: "Secure Payments",
    desc: "Safe and secure payment processing. Your money is protected until you're satisfied with the work.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    title: "Order Tracking",
    desc: "Track your order from design to delivery. Stay updated on every step of the creation process.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
];

const USER_TYPES = [
  {
    title: "Customer",
    desc: "Browse designs, connect with professionals, and get custom clothing made just for you",
    label: "Join as Customer",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    title: "Fashion Designer",
    desc: "Showcase your designs, connect with clients, and grow your fashion business",
    label: "Join as Designer",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2v20M2 12h20" />
        <path d="M7.5 7.5l9 9M7.5 16.5l9-9" />
      </svg>
    ),
  },
  {
    title: "Professional Tailor",
    desc: "Offer your tailoring services, build your reputation, and connect with customers",
    label: "Join as Tailor",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 3L5 7l4 4" />
        <path d="M5 7h11a4 4 0 0 1 0 8h-1" />
        <path d="M9 15l-4 4 4 4" />
      </svg>
    ),
  },
];

const FOOTER_LINKS = {
  Platform: ["How it Works", "Browse Designers", "Browse Tailors", "Pricing"],
  Company:  ["About Us", "Careers", "Blog", "Contact"],
  Legal:    ["Privacy Policy", "Terms of Service", "Cookie Policy"],
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const FeatureCard = ({ title, desc, icon, onClick }) => (
  <div
    style={{
      ...styles.featureCard,
      cursor: onClick ? "pointer" : "default",
    }}
    onClick={onClick}
    onMouseOver={(e) => {
      e.currentTarget.style.transform = "translateY(-4px)";
      e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.1)";
    }}
    onMouseOut={(e) => {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow = "none";
    }}
  >
    <div style={styles.featureIcon}>{icon}</div>
    <h3 style={styles.featureTitle}>{title}</h3>
    <p style={styles.featureDesc}>{desc}</p>
  </div>
);

const UserTypeCard = ({ title, desc, label, icon, onJoin }) => (
  <div
    style={styles.userTypeCard}
    onMouseOver={(e) => {
      e.currentTarget.style.transform = "translateY(-8px)";
      e.currentTarget.style.boxShadow = "0 16px 32px rgba(0,0,0,0.1)";
      e.currentTarget.style.borderColor = "#1a1a1a";
    }}
    onMouseOut={(e) => {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow = "none";
      e.currentTarget.style.borderColor = "#e5e7eb";
    }}
  >
    <div style={styles.userTypeIconLarge}>{icon}</div>
    <h3 style={styles.userTypeTitle}>{title}</h3>
    <p style={styles.userTypeDesc}>{desc}</p>
    <button
      style={styles.userTypeButton}
      onClick={onJoin}
      onMouseOver={(e) => (e.target.style.background = "#000")}
      onMouseOut={(e) => (e.target.style.background = "#1a1a1a")}
    >
      {label}
    </button>
  </div>
);

const FooterLink = ({ children }) => (
  <a
    href="#"
    style={styles.footerLink}
    onMouseOver={(e) => (e.target.style.color = "white")}
    onMouseOut={(e) => (e.target.style.color = "#9ca3af")}
  >
    {children}
  </a>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const Homepage = () => {
  const navigate = useNavigate();

  return (
    <div>
      {/* Navigation */}
      <nav style={styles.nav}>
        <div style={styles.navContainer}>
          <div style={styles.logo} onClick={() => navigate("/")}>VESTIQUE</div>
          <div style={styles.navLinks}>
            <a href="#features" style={styles.navLink}>Features</a>
            <a href="#how-it-works" style={styles.navLink}>How It Works</a>
            <a href="#about" style={styles.navLink}>About</a>
            <button
              style={styles.navButtonOutline}
              onClick={() => navigate("/login")}
              onMouseOver={(e) => { e.target.style.background = "#1a1a1a"; e.target.style.color = "white"; }}
              onMouseOut={(e) => { e.target.style.background = "transparent"; e.target.style.color = "#1a1a1a"; }}
            >
              Sign In
            </button>
            <button
              style={styles.navButton}
              onClick={() => navigate("/register")}
              onMouseOver={(e) => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)"; }}
              onMouseOut={(e) => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "none"; }}
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>
            Your Fashion<br />Journey Starts Here
          </h1>
          <p style={styles.heroSubtitle}>
            Connect with verified designers and tailors. Create custom clothing
            that fits your style perfectly. Join the future of fashion.
          </p>
          <div style={styles.heroButtons}>
            <button
              style={styles.heroCTA}
              onClick={() => navigate("/register")}
              onMouseOver={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.2)"; }}
              onMouseOut={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              Create Account
            </button>
            <button
              style={styles.heroSecondary}
              onClick={() => navigate("/login")}
              onMouseOver={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.borderColor = "#1a1a1a"; }}
              onMouseOut={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = "#e5e7eb"; }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" />
                <line x1="15" y1="12" x2="3" y2="12" />
              </svg>
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={styles.features}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>Why Choose VESTIQUE</h2>
          <p style={styles.sectionSubtitle}>Everything you need for your custom fashion experience</p>
          <div style={styles.featureGrid}>
            {FEATURES.map((f) => <FeatureCard key={f.title} {...f} onClick={f.link ? () => navigate(f.link) : undefined} />)}
          </div>
        </div>
      </section>

      {/* User Types */}
      <section id="how-it-works" style={styles.userTypes}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>Join as</h2>
          <p style={styles.sectionSubtitle}>Choose the account type that&apos;s right for you</p>
          <div style={styles.userTypeGrid}>
            {USER_TYPES.map((u) => (
              <UserTypeCard key={u.title} {...u} onJoin={() => navigate("/register")} />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <div style={styles.footerSection}>
            <div style={styles.footerBrand}>VESTIQUE</div>
            <p style={styles.footerBrandDesc}>
              Your fashion journey starts here. Connect with verified
              professionals for custom clothing.
            </p>
          </div>
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section} style={styles.footerSection}>
              <div style={styles.footerTitle}>{section}</div>
              {links.map((link) => <FooterLink key={link}>{link}</FooterLink>)}
            </div>
          ))}
        </div>
        <div style={styles.footerBottom}>
          <p>2024 VESTIQUE. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Homepage;
