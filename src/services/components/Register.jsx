import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../api";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";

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
    maxWidth: "600px",
    width: "100%",
    padding: "48px 40px",
  },
  header: { textAlign: "center", marginBottom: "32px" },
  logo: { fontSize: "32px", fontWeight: "900", letterSpacing: "2px", marginBottom: "24px", color: "#1a1a1a" },
  title: { fontSize: "28px", fontWeight: "700", color: "#1a1a1a", marginBottom: "8px" },
  subtitle: { fontSize: "15px", color: "#6b7280", margin: "0" },
  form: { display: "flex", flexDirection: "column", gap: "20px" },
  formRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" },
  formGroup: { display: "flex", flexDirection: "column", gap: "8px" },
  label: { fontSize: "14px", fontWeight: "600", color: "#374151" },
  required: { color: "#ef4444", marginLeft: "2px" },
  input: {
    padding: "12px 16px",
    border: "2px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "15px",
    transition: "all 0.3s ease",
    outline: "none",
    background: "white",
  },
  select: {
    padding: "12px 16px",
    border: "2px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "15px",
    outline: "none",
    background: "white",
    cursor: "pointer",
  },
  inputError: { borderColor: "#ef4444" },
  errorMessage: { fontSize: "13px", color: "#ef4444", marginTop: "-4px" },
  fileInput: {
    padding: "12px 16px",
    border: "2px dashed #e5e7eb",
    borderRadius: "8px",
    fontSize: "14px",
    cursor: "pointer",
    background: "#fafafa",
  },
  fileHint: { fontSize: "12px", color: "#6b7280" },
  infoBox: {
    background: "#eff6ff",
    border: "1px solid #bfdbfe",
    borderRadius: "8px",
    padding: "12px 16px",
    fontSize: "13px",
    color: "#1e40af",
  },
  checkboxLabel: { display: "flex", alignItems: "flex-start", gap: "10px", cursor: "pointer", fontSize: "14px", color: "#4b5563" },
  checkbox: { marginTop: "3px", width: "18px", height: "18px", cursor: "pointer", accentColor: "#6366f1" },
  link: { color: "#6366f1", textDecoration: "none", fontWeight: "600" },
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
    marginTop: "8px",
  },
  buttonDisabled: { background: "#9ca3af", cursor: "not-allowed", opacity: "0.7" },
  divider: { display: "flex", alignItems: "center", gap: "12px" },
  dividerLine: { flex: 1, height: "1px", background: "#e5e7eb" },
  dividerText: { fontSize: "14px", color: "#9ca3af" },
  shopButton: { background: "#6366f1", color: "white", border: "none", padding: "14px 24px", borderRadius: "8px", fontSize: "16px", fontWeight: "600", cursor: "pointer" },
  signinLink: { textAlign: "center", fontSize: "14px", color: "#6b7280" },
  footer: { display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", marginTop: "32px", paddingTop: "24px", borderTop: "1px solid #e5e7eb", fontSize: "13px" },
  footerLink: { color: "#6b7280", textDecoration: "none" },
  footerDot: { color: "#d1d5db" },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_FORM = {
  userType: "customer",
  firstName: "", lastName: "", email: "", phone: "",
  password: "", confirmPassword: "",
  businessName: "", experience: "", specialization: "",
  certificate: null, idProof: null, portfolioImages: [],
  agreeToTerms: false,
};

// ─── Main Component ───────────────────────────────────────────────────────────

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const isProfessional = formData.userType === "designer" || formData.userType === "tailor";

  const validateForm = () => {
    const e = {};
    if (!formData.firstName.trim())    e.firstName = "First name is required";
    if (!formData.lastName.trim())     e.lastName  = "Last name is required";
    if (!formData.email.trim())        e.email     = "Email is required";
    else if (!EMAIL_REGEX.test(formData.email)) e.email = "Please enter a valid email";
    if (!formData.phone.trim())        e.phone     = "Phone number is required";
    else if (!/^\+\d{10,15}$/.test(formData.phone)) e.phone = "Please enter phone with country code e.g. +919876543210";
    if (!formData.password)            e.password  = "Password is required";
    else if (formData.password.length < 8) e.password = "Password must be at least 8 characters";
    if (!formData.confirmPassword)     e.confirmPassword = "Please confirm your password";
    else if (formData.password !== formData.confirmPassword) e.confirmPassword = "Passwords do not match";

    if (isProfessional) {
      if (!formData.businessName.trim())   e.businessName   = "Business/Professional name is required";
      if (!formData.experience)            e.experience     = "Experience is required";
      if (!formData.specialization.trim()) e.specialization = "Specialization is required";
      if (!formData.certificate)           e.certificate    = "Certificate is required for verification";
      if (!formData.idProof)               e.idProof        = "ID proof is required for verification";
    }
    if (!formData.agreeToTerms) e.agreeToTerms = "You must agree to the terms and conditions";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setFormData({ ...formData, [name]: name === "portfolioImages" ? Array.from(files) : files[0] });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) { toast.error("Please fix the errors in the form"); return; }

    setLoading(true);
    try {
      const submitData = new FormData();
      submitData.append("email",            formData.email);
      submitData.append("first_name",       formData.firstName);
      submitData.append("last_name",        formData.lastName);
      submitData.append("password",         formData.password);
      submitData.append("password_confirm", formData.confirmPassword);
      submitData.append("phone",            formData.phone);
      submitData.append("role",             formData.userType);

      if (isProfessional) {
        submitData.append("business_name",  formData.businessName);
        submitData.append("experience",     formData.experience);
        submitData.append("specialization", formData.specialization);
        if (formData.certificate)  submitData.append("certificate", formData.certificate);
        if (formData.idProof)      submitData.append("id_proof",    formData.idProof);
        formData.portfolioImages.forEach((f) => submitData.append("portfolio_images", f));
      }

      const result = await authService.register(submitData);
      if (result.success) {
        toast.success(isProfessional
          ? "Application submitted! We'll verify your documents within 24-48 hours."
          : "Registration successful! Please verify your email.");
        navigate("/verify-email", { state: { email: formData.email } });
      } else {
        const err = result.error;
        toast.error(err?.email?.[0] || err?.password?.[0] || err?.certificate?.[0] || err?.message || "Registration failed. Please try again.");
      }
    } catch {
      toast.error("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fieldStyle = (field) => ({ ...styles.input, ...(errors[field] ? styles.inputError : {}) });

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.logo}>VESTIQUE</h1>
          <h2 style={styles.title}>Create Account</h2>
          <p style={styles.subtitle}>Join us and start your journey</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* User Type */}
          <div style={styles.formGroup}>
            <label htmlFor="userType" style={styles.label}>I am a <span style={styles.required}>*</span></label>
            <select id="userType" name="userType" value={formData.userType} onChange={handleChange} style={styles.select}>
              <option value="customer">🛍️ Customer</option>
              <option value="designer">✨ Fashion Designer</option>
              <option value="tailor">✂️ Professional Tailor</option>
            </select>
          </div>

          {isProfessional && (
            <div style={styles.infoBox}>
              <strong>🔒 Verification Required:</strong> All {formData.userType}s must submit
              certificates and ID proof for verification. Your account will be activated within 24-48 hours.
            </div>
          )}

          {/* Name Row */}
          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label htmlFor="firstName" style={styles.label}>First Name <span style={styles.required}>*</span></label>
              <input type="text" id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} style={fieldStyle("firstName")} placeholder="John" />
              {errors.firstName && <span style={styles.errorMessage}>{errors.firstName}</span>}
            </div>
            <div style={styles.formGroup}>
              <label htmlFor="lastName" style={styles.label}>Last Name <span style={styles.required}>*</span></label>
              <input type="text" id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} style={fieldStyle("lastName")} placeholder="Doe" />
              {errors.lastName && <span style={styles.errorMessage}>{errors.lastName}</span>}
            </div>
          </div>

          {/* Email */}
          <div style={styles.formGroup}>
            <label htmlFor="email" style={styles.label}>Email <span style={styles.required}>*</span></label>
            <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} style={fieldStyle("email")} placeholder="john.doe@example.com" />
            {errors.email && <span style={styles.errorMessage}>{errors.email}</span>}
          </div>

          {/* Phone */}
          <div style={styles.formGroup}>
            <label htmlFor="phone" style={styles.label}>Phone Number <span style={styles.required}>*</span></label>
            <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} style={fieldStyle("phone")} placeholder="+919876543210" />
            {errors.phone && <span style={styles.errorMessage}>{errors.phone}</span>}
          </div>

          {/* Professional Fields */}
          {isProfessional && (
            <>
              <div style={styles.formGroup}>
                <label htmlFor="businessName" style={styles.label}>Business/Professional Name <span style={styles.required}>*</span></label>
                <input type="text" id="businessName" name="businessName" value={formData.businessName} onChange={handleChange} style={fieldStyle("businessName")} placeholder="Your business name" />
                {errors.businessName && <span style={styles.errorMessage}>{errors.businessName}</span>}
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label htmlFor="experience" style={styles.label}>Experience <span style={styles.required}>*</span></label>
                  <select id="experience" name="experience" value={formData.experience} onChange={handleChange} style={{ ...styles.select, ...(errors.experience ? styles.inputError : {}) }}>
                    <option value="">Select</option>
                    <option value="0-1">0-1 years</option>
                    <option value="1-3">1-3 years</option>
                    <option value="3-5">3-5 years</option>
                    <option value="5-10">5-10 years</option>
                    <option value="10+">10+ years</option>
                  </select>
                  {errors.experience && <span style={styles.errorMessage}>{errors.experience}</span>}
                </div>
                <div style={styles.formGroup}>
                  <label htmlFor="specialization" style={styles.label}>Specialization <span style={styles.required}>*</span></label>
                  <input type="text" id="specialization" name="specialization" value={formData.specialization} onChange={handleChange} style={fieldStyle("specialization")} placeholder="e.g., Bridal, Casual" />
                  {errors.specialization && <span style={styles.errorMessage}>{errors.specialization}</span>}
                </div>
              </div>

              <div style={styles.formGroup}>
                <label htmlFor="certificate" style={styles.label}>Certificate/Diploma <span style={styles.required}>*</span></label>
                <input type="file" id="certificate" name="certificate" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" style={{ ...styles.fileInput, ...(errors.certificate ? styles.inputError : {}) }} />
                <small style={styles.fileHint}>Upload your certificate (PDF, JPG, PNG - Max 10MB)</small>
                {errors.certificate && <span style={styles.errorMessage}>{errors.certificate}</span>}
              </div>

              <div style={styles.formGroup}>
                <label htmlFor="idProof" style={styles.label}>ID Proof <span style={styles.required}>*</span></label>
                <input type="file" id="idProof" name="idProof" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" style={{ ...styles.fileInput, ...(errors.idProof ? styles.inputError : {}) }} />
                <small style={styles.fileHint}>Aadhaar, PAN, or Driving License</small>
                {errors.idProof && <span style={styles.errorMessage}>{errors.idProof}</span>}
              </div>

              <div style={styles.formGroup}>
                <label htmlFor="portfolioImages" style={styles.label}>Portfolio Images (Optional)</label>
                <input type="file" id="portfolioImages" name="portfolioImages" onChange={handleFileChange} accept=".jpg,.jpeg,.png" multiple style={styles.fileInput} />
                <small style={styles.fileHint}>Upload up to 5 images of your work</small>
              </div>
            </>
          )}

          {/* Password Row */}
          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label htmlFor="password" style={styles.label}>Password <span style={styles.required}>*</span></label>
              <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} style={fieldStyle("password")} placeholder="Minimum 8 characters" />
              {errors.password && <span style={styles.errorMessage}>{errors.password}</span>}
            </div>
            <div style={styles.formGroup}>
              <label htmlFor="confirmPassword" style={styles.label}>Confirm Password <span style={styles.required}>*</span></label>
              <input type="password" id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} style={fieldStyle("confirmPassword")} placeholder="Re-enter password" />
              {errors.confirmPassword && <span style={styles.errorMessage}>{errors.confirmPassword}</span>}
            </div>
          </div>

          {/* Terms */}
          <div>
            <label style={styles.checkboxLabel}>
              <input type="checkbox" name="agreeToTerms" checked={formData.agreeToTerms} onChange={handleChange} style={styles.checkbox} />
              <span>
                I agree to the{" "}
                <Link to="/legal#terms" style={styles.link}>Terms of Service</Link>{" "}and{" "}
                <Link to="/legal#privacy" style={styles.link}>Privacy Policy</Link>
              </span>
            </label>
            {errors.agreeToTerms && <span style={styles.errorMessage}>{errors.agreeToTerms}</span>}
          </div>

          <button type="submit" style={{ ...styles.button, ...(loading ? styles.buttonDisabled : {}) }} disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          <div style={styles.divider}>
            <div style={styles.dividerLine} />
            <span style={styles.dividerText}>or</span>
            <div style={styles.dividerLine} />
          </div>

          <button type="button" style={styles.shopButton}>Continue with Shop</button>

          <p style={styles.signinLink}>
            Already have an account?{" "}
            <a href="/login" style={styles.link}>Sign in</a>
          </p>
        </form>

        <footer style={styles.footer}>
          <a href="/privacy" style={styles.footerLink}>Privacy policy</a>
          <span style={styles.footerDot}>•</span>
          <a href="/terms" style={styles.footerLink}>Terms of service</a>
        </footer>
      </div>
    </div>
  );
};

export default Register;
