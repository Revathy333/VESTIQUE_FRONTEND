import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../api';
import { toast } from 'react-toastify';

// ─── Static Styles ────────────────────────────────────────────────────────────

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%)',
    padding: '20px',
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
    maxWidth: '480px',
    width: '100%',
    padding: '48px 40px',
  },
  header: { textAlign: 'center', marginBottom: '32px' },
  logo: { fontSize: '32px', fontWeight: '900', letterSpacing: '2px', marginBottom: '24px', color: '#1a1a1a' },
  title: { fontSize: '28px', fontWeight: '700', color: '#1a1a1a', marginBottom: '8px' },
  subtitle: { fontSize: '15px', color: '#6b7280', margin: '0' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '14px', fontWeight: '600', color: '#374151' },
  required: { color: '#ef4444', marginLeft: '2px' },
  inputWrapper: { position: 'relative' },
  input: {
    padding: '12px 44px 12px 44px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '15px',
    transition: 'all 0.3s ease',
    outline: 'none',
    background: 'white',
    width: '100%',
    boxSizing: 'border-box',
  },
  inputIcon: {
    position: 'absolute', left: '14px', top: '50%',
    transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none',
  },
  eyeIcon: {
    position: 'absolute', right: '14px', top: '50%',
    transform: 'translateY(-50%)', color: '#9ca3af', cursor: 'pointer',
    padding: '4px', background: 'none', border: 'none', display: 'flex', alignItems: 'center',
  },
  helpText: { fontSize: '13px', color: '#9ca3af', marginTop: '2px' },
  button: {
    background: '#1a1a1a',
    color: 'white',
    border: 'none',
    padding: '14px 24px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    marginTop: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  buttonSecondary: {
    background: 'white',
    color: '#1a1a1a',
    border: '2px solid #e5e7eb',
    padding: '14px 24px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  buttonDisabled: { background: '#9ca3af', cursor: 'not-allowed', opacity: '0.7' },
  footer: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '12px', marginTop: '32px', paddingTop: '24px',
    borderTop: '1px solid #e5e7eb', fontSize: '13px',
  },
  footerLink: { color: '#6b7280', textDecoration: 'none' },
  footerDot: { color: '#d1d5db' },
};

// ─── SVG Icons ────────────────────────────────────────────────────────────────

const LockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = ({ visible }) =>
  visible ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

const SpinnerIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    style={{ animation: 'spin 1s linear infinite' }}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

const CheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

// ─── Password Field Sub-component ─────────────────────────────────────────────

const PasswordField = ({ label, name, value, onChange, show, onToggle, disabled, helpText }) => (
  <div style={styles.formGroup}>
    <label style={styles.label}>{label} <span style={styles.required}>*</span></label>
    <div style={styles.inputWrapper}>
      <div style={styles.inputIcon}><LockIcon /></div>
      <input
        type={show ? 'text' : 'password'}
        name={name}
        style={styles.input}
        placeholder={`Enter ${label.toLowerCase()}`}
        value={value}
        onChange={onChange}
        onFocus={(e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'; }}
        onBlur={(e) => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
        required
        disabled={disabled}
      />
      <button type="button" style={styles.eyeIcon} onClick={onToggle} tabIndex={-1}>
        <EyeIcon visible={show} />
      </button>
    </div>
    {helpText && <span style={styles.helpText}>{helpText}</span>}
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const ChangePassword = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ old_password: '', new_password: '', new_password_confirm: '' });
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState({ old: false, new: false, confirm: false });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const toggleShow = (field) => setShow((s) => ({ ...s, [field]: !s[field] }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.new_password !== formData.new_password_confirm) { toast.error('New passwords do not match'); return; }
    if (formData.new_password.length < 8) { toast.error('Password must be at least 8 characters'); return; }

    setLoading(true);
    const result = await authService.changePassword(formData.old_password, formData.new_password, formData.new_password_confirm);

    if (result.success) {
      toast.success('Password changed successfully! 🎉');
      setFormData({ old_password: '', new_password: '', new_password_confirm: '' });
      setTimeout(() => navigate('/dashboard'), 2000);
    } else {
      const errorMsg = result.error?.error || result.error?.old_password?.[0] || result.error?.new_password?.[0] || result.error?.message || 'Failed to change password';
      toast.error(errorMsg);
    }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.logo}>VESTIQUE</h1>
          <h2 style={styles.title}>Change Password</h2>
          <p style={styles.subtitle}>Update your account password</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <PasswordField label="Current Password" name="old_password"  value={formData.old_password}         onChange={handleChange} show={show.old}     onToggle={() => toggleShow('old')}     disabled={loading} />
          <PasswordField label="New Password"      name="new_password"  value={formData.new_password}         onChange={handleChange} show={show.new}     onToggle={() => toggleShow('new')}     disabled={loading} helpText="Minimum 8 characters with letters and numbers" />
          <PasswordField label="Confirm New Password" name="new_password_confirm" value={formData.new_password_confirm} onChange={handleChange} show={show.confirm} onToggle={() => toggleShow('confirm')} disabled={loading} />

          <button
            type="submit"
            style={{ ...styles.button, ...(loading ? styles.buttonDisabled : {}) }}
            disabled={loading}
            onMouseOver={(e) => { if (!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)'; } }}
            onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            {loading ? <><SpinnerIcon /> Updating...</> : <><CheckIcon /> Change Password</>}
          </button>

          <button
            type="button"
            style={{ ...styles.buttonSecondary, ...(loading ? styles.buttonDisabled : {}) }}
            onClick={() => navigate('/dashboard')}
            disabled={loading}
            onMouseOver={(e) => { if (!loading) { e.currentTarget.style.borderColor = '#1a1a1a'; e.currentTarget.style.transform = 'translateY(-2px)'; } }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <BackIcon /> Back to Dashboard
          </button>
        </form>

        <footer style={styles.footer}>
          <a href="/privacy" style={styles.footerLink}>Privacy policy</a>
          <span style={styles.footerDot}>•</span>
          <a href="/terms" style={styles.footerLink}>Terms of service</a>
        </footer>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default ChangePassword;
