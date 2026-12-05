import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { Mail, Lock, User, ShieldCheck, Key, ArrowLeft, AlertCircle, Eye, EyeOff, BookOpen } from 'lucide-react';

export default function AuthPortal({ navigateTo, authMode, setAuthMode, initialSubView, resetToken: urlResetToken }) {
  const { login, sendOtp, register, showNotification, forgotPassword, resetPassword } = useContext(AppContext);
  const [subView, setSubView] = useState(initialSubView || 'form'); // 'form', 'forgot', 'otp', 'reset'
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student'
  });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (urlResetToken && initialSubView === 'reset') {
      setResetToken(urlResetToken);
    }
  }, [urlResetToken, initialSubView]);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (authMode === 'login') {
      const res = await login(formData.email, formData.password);
      if (res) navigateTo('dashboard');
    } else {
      const sent = await sendOtp(formData.email);
      if (sent?.success) {
        setRegisteredEmail(formData.email);
        if (sent.devOtp) {
          setOtpCode(sent.devOtp);
          showNotification(`Dev mode: OTP auto-filled (${sent.devOtp})`, 'info');
        } else {
          setOtpCode('');
        }
        setSubView('otp');
        setCooldown(60);
      }
    }
  };

  const handleOtpVerify = async (e) => {
    e.preventDefault();
    if (otpCode.length === 6) {
      const res = await register(formData.name, formData.email, formData.password, formData.role, otpCode);
      if (res) {
        showNotification('Email address verified successfully!', 'success');
        navigateTo('dashboard');
      }
    } else {
      showNotification('Invalid OTP code. Please enter 6 digits.', 'danger');
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    const sent = await sendOtp(formData.email);
    if (sent?.success) {
      if (sent.devOtp) {
        setOtpCode(sent.devOtp);
        showNotification(`Dev mode: OTP auto-filled (${sent.devOtp})`, 'info');
      }
      setCooldown(60);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    const sent = await forgotPassword(formData.email);
    if (sent) {
      setSubView('form');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showNotification('Password must be at least 6 characters.', 'danger');
      return;
    }
    const success = await resetPassword(resetToken, newPassword);
    if (success) {
      setSubView('form');
      setResetToken('');
      setNewPassword('');
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '85vh',
      padding: '2rem 1rem'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '480px',
        padding: '2.5rem',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem'
      }}>
        
        {/* FORGOT PASSWORD */}
        {subView === 'forgot' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setSubView('form')}>
              <ArrowLeft size={16} /> Back to Sign In
            </div>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'inline-flex', alignSelf: 'center', background: 'var(--primary-light)', padding: '10px', borderRadius: '50%' }}>
                <Key size={24} style={{ color: 'var(--primary)' }} />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-title)' }}>Forgot Password?</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Enter your email to receive a password reset link.</p>
            </div>
            <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  required 
                  placeholder="name@domain.com"
                  value={formData.email} 
                  onChange={handleInputChange} 
                  name="email"
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Send Reset Link</button>
            </form>
          </div>
        )}

        {/* RESET PASSWORD (via token) */}
        {subView === 'reset' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setSubView('form')}>
              <ArrowLeft size={16} /> Back to Sign In
            </div>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'inline-flex', alignSelf: 'center', background: 'var(--primary-light)', padding: '10px', borderRadius: '50%' }}>
                <ShieldCheck size={24} style={{ color: 'var(--primary)' }} />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-title)' }}>Set New Password</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Paste your reset token and choose a new password.</p>
            </div>
            <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Reset Token</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  placeholder="Paste token from email"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <input 
                    type={showNewPassword ? 'text' : 'password'} 
                    className="form-control" 
                    required 
                    placeholder="Min. 6 characters"
                    style={{ paddingLeft: '40px', paddingRight: '40px' }}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <span 
                    onClick={() => setShowNewPassword(prev => !prev)} 
                    style={{ position: 'absolute', right: '12px', top: '12px', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </span>
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Reset Password</button>
            </form>
          </div>
        )}

        {/* OTP VERIFICATION */}
        {subView === 'otp' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'inline-flex', alignSelf: 'center', background: 'var(--primary-light)', padding: '10px', borderRadius: '50%' }}>
                <ShieldCheck size={24} style={{ color: 'var(--primary)' }} />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-title)' }}>Verify Your Email</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                We sent a 6-digit code to <strong style={{ color: 'var(--text-main)' }}>{registeredEmail}</strong>.
              </p>
            </div>
            <form onSubmit={handleOtpVerify} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Enter 6-Digit OTP</label>
                <input 
                  type="text" 
                  className="form-control" 
                  maxLength={6} 
                  required 
                  placeholder="123456"
                  style={{ textAlign: 'center', letterSpacing: '0.5em', fontSize: '1.25rem', fontFamily: 'var(--font-mono)' }}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Verify & Create Account</button>
              <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Didn't receive code?{' '}
                {cooldown > 0 ? (
                  <span style={{ fontWeight: 600 }}>Resend in {cooldown}s</span>
                ) : (
                  <span style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }} onClick={handleResendOtp}>
                    Resend OTP
                  </span>
                )}
              </div>
            </form>
          </div>
        )}

        {/* LOGIN / REGISTER FORM */}
        {subView === 'form' && (
          <>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'inline-flex', alignSelf: 'center', background: 'var(--primary-light)', padding: '10px', borderRadius: '50%' }}>
                <BookOpen size={28} style={{ color: 'var(--primary)' }} />
              </div>
              <h2 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-title)', fontWeight: 800 }}>
                {authMode === 'login' ? 'Sign In' : 'Create Account'}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {authMode === 'login' ? 'Access your dashboard workspace' : 'Launch your learning & teaching portal'}
              </p>
            </div>

            <div style={{ display: 'flex', background: 'var(--bg-secondary)', padding: '4px', borderRadius: '8px' }}>
              <button 
                className="btn" 
                style={{ 
                  flex: 1, 
                  background: authMode === 'login' ? 'var(--bg-card)' : 'transparent',
                  color: authMode === 'login' ? 'var(--text-main)' : 'var(--text-muted)',
                  borderRadius: '6px', padding: '8px', fontSize: '0.9rem'
                }} 
                onClick={() => setAuthMode('login')}
              >
                Sign In
              </button>
              <button 
                className="btn" 
                style={{ 
                  flex: 1, 
                  background: authMode === 'register' ? 'var(--bg-card)' : 'transparent',
                  color: authMode === 'register' ? 'var(--text-main)' : 'var(--text-muted)',
                  borderRadius: '6px', padding: '8px', fontSize: '0.9rem'
                }} 
                onClick={() => setAuthMode('register')}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {authMode === 'register' && (
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                    <input type="text" name="name" className="form-control" style={{ paddingLeft: '40px' }} placeholder="Your name" required value={formData.name} onChange={handleInputChange} />
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <input type="email" name="email" className="form-control" style={{ paddingLeft: '40px' }} placeholder="student@lms.com" required value={formData.email} onChange={handleInputChange} />
                </div>
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">Password</label>
                  {authMode === 'login' && (
                    <span 
                      style={{ fontSize: '0.75rem', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600, marginBottom: '0.5rem' }} 
                      onClick={() => setSubView('forgot')}
                    >
                      Forgot Password?
                    </span>
                  )}
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    name="password" 
                    className="form-control" 
                    style={{ paddingLeft: '40px', paddingRight: '40px' }} 
                    placeholder="••••••••" 
                    required 
                    value={formData.password} 
                    onChange={handleInputChange} 
                  />
                  <span 
                    onClick={() => setShowPassword(prev => !prev)} 
                    style={{ position: 'absolute', right: '12px', top: '12px', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </span>
                </div>
                {authMode === 'register' && (
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px', display: 'block' }}>
                    Use 8+ characters with uppercase, lowercase, number, and symbol.
                  </span>
                )}
              </div>

              {authMode === 'register' && (
                <div className="form-group">
                  <label className="form-label">Select Portal Role</label>
                  <select name="role" className="form-control" value={formData.role} onChange={handleInputChange} style={{ cursor: 'pointer' }}>
                    <option value="student">Student Portal</option>
                    <option value="teacher">Teacher (Instructor) Portal</option>
                  </select>
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem', padding: '10px' }}>
                {authMode === 'login' ? 'Authenticate' : 'Sign Up & Verify Email'}
              </button>
            </form>

            {/* Quick demo access */}
            {authMode === 'login' && (
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Quick demo access
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                  {[
                    { label: 'Student', email: 'student@lms.com', password: 'password123', color: 'var(--primary)' },
                    { label: 'Teacher', email: 'teacher@lms.com', password: 'password123', color: 'var(--secondary)' },
                    { label: 'Admin', email: 'admin@lms.com', password: 'password123', color: 'var(--accent-purple)' },
                  ].map((demo) => (
                    <button
                      key={demo.label}
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setAuthMode('login');
                        setSubView('form');
                        setFormData((prev) => ({ ...prev, email: demo.email, password: demo.password }));
                      }}
                      style={{
                        padding: '10px 8px',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        borderColor: demo.color,
                        color: demo.color,
                        background: 'transparent',
                      }}
                      title={`${demo.email} / ${demo.password}`}
                    >
                      {demo.label}
                    </button>
                  ))}
                </div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Fills demo credentials (password: <code style={{ fontFamily: 'var(--font-mono)' }}>password123</code>). For local/demo use only.
                </span>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}
