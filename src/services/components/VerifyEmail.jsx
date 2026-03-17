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
  otpContainer: { display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '8px' },
  otpInput: {
    width: '56px', height: '56px',
    border: '2px solid #e5e7eb', borderRadius: '8px',
    fontSize: '24px', fontWeight: '600', textAlign: 'center',
    transition: 'all 0.3s ease', outline: 'none', background: 'white',
  },
  otpInputFilled: { borderColor: '#1a1a1a', background: '#f9fafb' },
  timerContainer: { textAlign: 'center', padding: '12px', background: '#f9fafb', borderRadius: '8px' },
  timer: { fontSize: '14px', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
  button: {
    background: '#1a1a1a', color: 'white', border: 'none',
    padding: '14px 24px', borderRadius: '8px',
    fontSize: '16px', fontWeight: '600', cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
  },
  buttonDisabled: { background: '#9ca3af', cursor: 'not-allowed', opacity: '0.7' },
  buttonSecondary: { background: 'white', color: '#1a1a1a', border: '2px solid #e5e7eb' },
  footer: { textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#6b7280' },
  link: { color: '#6366f1', textDecoration: 'none', fontWeight: '600' },
  successContainer: { textAlign: 'center' },
  successIcon: { fontSize: '64px', marginBottom: '24px' },
};

// ─── SVG Icons ────────────────────────────────────────────────────────────────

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

const RefreshIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="23 4 23 10 17 10" />
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </svg>
);

const TimerIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const VerifyEmail = () => {
  const navigate = useNavigate();
  const { email } = useLocation().state || {};

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [verified, setVerified] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (!email) { toast.error('Please register first'); navigate('/register'); }
  }, [email, navigate]);

  useEffect(() => {
    if (timer > 0 && !canResend) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    } else if (timer === 0) setCanResend(true);
  }, [timer, canResend]);

  const handleChange = (index, value) => {
    if (value && !/^\d+$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
    if (newOtp.every((d) => d) && index === 5) handleVerify(newOtp.join(''));
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };

  const handleVerify = async (otpCode = null) => {
    const code = otpCode || otp.join('');
    if (code.length !== 6) { toast.error('Please enter all 6 digits'); return; }

    setLoading(true);
    const result = await authService.verifyEmail(email, code);
    if (result.success) {
      setVerified(true);
      toast.success('Email verified successfully! 🎉');
      setTimeout(() => navigate('/login'), 2000);
    } else {
      toast.error(result.error?.otp?.[0] || result.error?.message || 'Verification failed');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    }
    setLoading(false);
  };

  const handleResend = async () => {
    setResendLoading(true);
    const result = await authService.resendOTP(email, 'email_verification');
    if (result.success) {
      toast.success('OTP sent successfully! Check your email.');
      setTimer(60); setCanResend(false);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } else {
      toast.error(result.error?.message || 'Failed to resend OTP');
    }
    setResendLoading(false);
  };

  const isOtpComplete = otp.every((d) => d);

  if (verified) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.successContainer}>
            <div style={styles.successIcon}>✅</div>
            <h1 style={styles.title}>Email Verified!</h1>
            <p style={styles.subtitle}>Redirecting you to login...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logo}>📧</div>
          <h1 style={styles.title}>Verify Your Email</h1>
          <p style={styles.subtitle}>
            We&apos;ve sent a 6-digit code to<br />
            <span style={styles.emailHighlight}>{email}</span>
          </p>
        </div>

        <div style={styles.form}>
          {/* OTP */}
          <div style={styles.otpContainer}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (inputRefs.current[i] = el)}
                type="text" maxLength="1"
                style={{ ...styles.otpInput, ...(digit ? styles.otpInputFilled : {}) }}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onFocus={(e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)'; }}
                onBlur={(e) => { e.target.style.borderColor = digit ? '#1a1a1a' : '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
                disabled={loading}
                autoFocus={i === 0}
              />
            ))}
          </div>

          {!canResend && (
            <div style={styles.timerContainer}>
              <div style={styles.timer}>
                <TimerIcon />
                <span>Resend available in {timer}s</span>
              </div>
            </div>
          )}

          {/* Verify */}
          <button
            type="button"
            style={{ ...styles.button, ...(loading || !isOtpComplete ? styles.buttonDisabled : {}) }}
            onClick={() => handleVerify()}
            disabled={loading || !isOtpComplete}
            onMouseOver={(e) => { if (!loading && isOtpComplete) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)'; } }}
            onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            {loading ? <><SpinnerIcon /> Verifying...</> : <><CheckIcon /> Verify Email</>}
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
              {resendLoading ? <><SpinnerIcon /> Sending...</> : <><RefreshIcon /> Resend OTP</>}
            </button>
          )}
        </div>

        <div style={styles.footer}>
          Wrong email?{' '}
          <a href="/register" style={styles.link} onClick={(e) => { e.preventDefault(); navigate('/register'); }}>Go back</a>
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default VerifyEmail;
