import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
  logo: { fontSize: '48px', marginBottom: '24px' },
  title: { fontSize: '28px', fontWeight: '700', color: '#1a1a1a', marginBottom: '8px' },
  subtitle: { fontSize: '15px', color: '#6b7280', margin: '0', lineHeight: '1.6' },
  emailHighlight: { color: '#1a1a1a', fontWeight: '600' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  label: { fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px', display: 'block' },
  otpContainer: { display: 'flex', gap: '12px', justifyContent: 'center' },
  otpInput: {
    width: '56px', height: '56px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '24px', fontWeight: '600', textAlign: 'center',
    transition: 'all 0.3s ease',
    outline: 'none', background: 'white',
  },
  otpInputFilled: { borderColor: '#1a1a1a', background: '#f9fafb' },
  timerContainer: { textAlign: 'center', padding: '12px', background: '#f9fafb', borderRadius: '8px' },
  timer: { fontSize: '14px', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  inputWrapper: { position: 'relative' },
  inputIcon: {
    position: 'absolute', left: '14px', top: '50%',
    transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none',
  },
  eyeIcon: {
    position: 'absolute', right: '14px', top: '50%',
    transform: 'translateY(-50%)', color: '#9ca3af', cursor: 'pointer',
    padding: '4px', background: 'none', border: 'none', display: 'flex', alignItems: 'center',
  },
  input: {
    width: '100%', padding: '12px 44px 12px 44px',
    border: '2px solid #e5e7eb', borderRadius: '8px',
    fontSize: '15px', transition: 'all 0.3s ease',
    outline: 'none', background: 'white', boxSizing: 'border-box',
  },
  helpText: { fontSize: '13px', color: '#9ca3af', marginTop: '2px' },
  button: {
    background: '#1a1a1a', color: 'white', border: 'none',
    padding: '14px 24px', borderRadius: '8px',
    fontSize: '16px', fontWeight: '600', cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
  },
  buttonSecondary: { background: 'white', color: '#1a1a1a', border: '2px solid #e5e7eb' },
  buttonDisabled: { background: '#9ca3af', cursor: 'not-allowed', opacity: '0.7' },
  footer: { textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#6b7280' },
  link: { color: '#6366f1', textDecoration: 'none', fontWeight: '600' },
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

const TimerIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const ResetPassword = () => {
  const navigate = useNavigate();
  const { email } = useLocation().state || {};

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [formData, setFormData] = useState({ new_password: '', new_password_confirm: '' });
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [show, setShow] = useState({ password: false, confirm: false });

  const inputRefs = useRef([]);

  useEffect(() => {
    if (!email) { toast.error('Please enter your email first'); navigate('/forgot-password'); }
  }, [email, navigate]);

  useEffect(() => {
    if (timer > 0 && !canResend) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    } else if (timer === 0) setCanResend(true);
  }, [timer, canResend]);

  const handleOtpChange = (index, value) => {
    if (value && !/^\d+$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length !== 6)                                  { toast.error('Please enter all 6 digits'); return; }
    if (formData.new_password !== formData.new_password_confirm) { toast.error('Passwords do not match'); return; }
    if (formData.new_password.length < 8)                      { toast.error('Password must be at least 8 characters'); return; }

    setLoading(true);
    const result = await authService.resetPassword(email, otpCode, formData.new_password, formData.new_password_confirm);
    if (result.success) {
      toast.success('Password reset successfully! 🎉');
      setTimeout(() => navigate('/login'), 2000);
    } else {
      toast.error(result.error?.otp?.[0] || result.error?.new_password?.[0] || result.error?.message || 'Password reset failed');
    }
    setLoading(false);
  };

  const handleResend = async () => {
    setResendLoading(true);
    const result = await authService.forgotPassword(email);
    if (result.success) {
      toast.success('New code sent! Check your email.');
      setTimer(60); setCanResend(false);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } else {
      toast.error('Failed to resend code. Please try again.');
    }
    setResendLoading(false);
  };

  const focusStyle = (e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)'; };
  const blurStyle  = (e) => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; };
  const isOtpComplete = otp.every((d) => d);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logo}>🔐</div>
          <h1 style={styles.title}>Reset Password</h1>
          <p style={styles.subtitle}>
            Enter the code sent to<br />
            <span style={styles.emailHighlight}>{email}</span>
          </p>
        </div>

        <form style={styles.form} onSubmit={handleSubmit}>
          {/* OTP */}
          <div>
            <label style={styles.label}>Verification Code</label>
            <div style={styles.otpContainer}>
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => (inputRefs.current[i] = el)}
                  type="text" maxLength="1"
                  style={{ ...styles.otpInput, ...(digit ? styles.otpInputFilled : {}) }}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  onFocus={(e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)'; }}
                  onBlur={(e) => { e.target.style.borderColor = digit ? '#1a1a1a' : '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
                  disabled={loading}
                  autoFocus={i === 0}
                />
              ))}
            </div>
          </div>

          {!canResend && (
            <div style={styles.timerContainer}>
              <div style={styles.timer}>
                <TimerIcon />
                <span>Resend available in {timer}s</span>
              </div>
            </div>
          )}

          {/* New Password */}
          <div style={styles.formGroup}>
            <label style={styles.label}>New Password</label>
            <div style={styles.inputWrapper}>
              <div style={styles.inputIcon}><LockIcon /></div>
              <input type={show.password ? 'text' : 'password'} name="new_password" style={styles.input} placeholder="Enter new password" value={formData.new_password} onChange={handleChange} onFocus={focusStyle} onBlur={blurStyle} required disabled={loading} />
              <button type="button" style={styles.eyeIcon} onClick={() => setShow((s) => ({ ...s, password: !s.password }))} tabIndex={-1}><EyeIcon visible={show.password} /></button>
            </div>
            <span style={styles.helpText}>Minimum 8 characters with letters and numbers</span>
          </div>

          {/* Confirm Password */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Confirm New Password</label>
            <div style={styles.inputWrapper}>
              <div style={styles.inputIcon}><LockIcon /></div>
              <input type={show.confirm ? 'text' : 'password'} name="new_password_confirm" style={styles.input} placeholder="Confirm new password" value={formData.new_password_confirm} onChange={handleChange} onFocus={focusStyle} onBlur={blurStyle} required disabled={loading} />
              <button type="button" style={styles.eyeIcon} onClick={() => setShow((s) => ({ ...s, confirm: !s.confirm }))} tabIndex={-1}><EyeIcon visible={show.confirm} /></button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            style={{ ...styles.button, ...(loading || !isOtpComplete ? styles.buttonDisabled : {}) }}
            disabled={loading || !isOtpComplete}
            onMouseOver={(e) => { if (!loading && isOtpComplete) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)'; } }}
            onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            {loading ? <><SpinnerIcon /> Resetting...</> : 'Reset Password'}
          </button>

          {/* Resend */}
          {canResend && (
            <button
              type="button"
              style={{ ...styles.button, ...styles.buttonSecondary, ...(resendLoading ? styles.buttonDisabled : {}) }}
              onClick={handleResend}
              disabled={resendLoading}
              onMouseOver={(e) => { if (!resendLoading) { e.currentTarget.style.borderColor = '#1a1a1a'; e.currentTarget.style.transform = 'translateY(-2px)'; } }}
              onMouseOut={(e) => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              {resendLoading ? <><SpinnerIcon /> Sending...</> : 'Resend Code'}
            </button>
          )}
        </form>

        <div style={styles.footer}>
          Remember your password?{' '}
          <a href="/login" style={styles.link} onClick={(e) => { e.preventDefault(); navigate('/login'); }}>Back to Login</a>
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default ResetPassword;
