import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { Mail, Lock, User, ShieldCheck, Sparkles, BookOpen, Key, CheckCircle, ArrowLeft } from 'lucide-react';

export default function AuthPortal({ navigateTo, authMode, setAuthMode }) {
  const { login, register, showNotification } = useContext(AppContext);
  const [subView, setSubView] = useState('form'); // 'form', 'forgot', 'otp'
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student' // default role
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (authMode === 'login') {
      const res = login(formData.email, formData.password);
      if (res) navigateTo('dashboard');
    } else {
      // For registration, transition to simulated OTP verification stage
      setRegisteredEmail(formData.email);
      setSubView('otp');
      showNotification(`Verification OTP code dispatched to ${formData.email}!`, 'info');
    }
  };

  const handleOtpVerify = (e) => {
    e.preventDefault();
    if (otpCode.length === 6) {
      const res = register(formData.name, formData.email, formData.password, formData.role);
      if (res) {
        showNotification('Email address verified successfully!', 'success');
        navigateTo('dashboard');
      }
    } else {
      showNotification('Invalid OTP code. Please enter 6 digits.', 'danger');
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    showNotification(`Secure reset link has been dispatched to ${formData.email}!`, 'success');
    setSubView('form');
  };

  // Quick helper shortcuts to demonstrate the different portal views immediately
  const handleQuickLogin = (email, password) => {
    const res = login(email, password);
    if (res) navigateTo('dashboard');
  };

  const handleSocialLogin = (provider) => {
    showNotification(`Handshaking with ${provider} OAuth Gateway...`, 'info');
    setTimeout(() => {
      // Simulate successful OAuth sign in as a student
      const res = login('student@lms.com', 'password');
      if (res) {
        showNotification(`Successfully authenticated via ${provider}!`, 'success');
        navigateTo('dashboard');
      }
    }, 1200);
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
        
        {/* SUBVIEW 1: FORGOT PASSWORD FLOW */}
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
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Enter your email to receive a password reset validation link.</p>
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
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Send Verification Link</button>
            </form>
          </div>
        )}

        {/* SUBVIEW 2: EMAIL OTP VERIFICATION FLOW */}
        {subView === 'otp' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'inline-flex', alignSelf: 'center', background: 'var(--primary-light)', padding: '10px', borderRadius: '50%' }}>
                <ShieldCheck size={24} style={{ color: 'var(--primary)' }} />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-title)' }}>Verify Your Email</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                We sent a 6-digit OTP verification code to <strong style={{ color: 'var(--text-main)' }}>{registeredEmail}</strong>.
              </p>
            </div>
            <form onSubmit={handleOtpVerify} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Enter 6-Digit OTP Code</label>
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
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Verify & Login</button>
              <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Didn't receive code? <span style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }} onClick={() => showNotification('New verification code sent!', 'success')}>Resend OTP</span>
              </div>
            </form>
          </div>
        )}

        {/* SUBVIEW 3: STANDARD LOGIN / REGISTER FORM */}
        {subView === 'form' && (
          <>
            {/* Title */}
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'inline-flex', alignSelf: 'center', background: 'var(--primary-light)', padding: '10px', borderRadius: '50%' }}>
                <BookOpen size={28} style={{ color: 'var(--primary)' }} />
              </div>
              <h2 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-title)', fontWeight: 800 }}>
                {authMode === 'login' ? 'Sign In' : 'Create Account'}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {authMode === 'login' ? 'Access your customized dashboard workspace' : 'Launch your learning & teaching portal'}
              </p>
            </div>

            {/* Tab Selection */}
            <div style={{ display: 'flex', background: 'var(--bg-secondary)', padding: '4px', borderRadius: '8px' }}>
              <button 
                className="btn" 
                style={{ 
                  flex: 1, 
                  background: authMode === 'login' ? 'var(--bg-card)' : 'transparent',
                  color: authMode === 'login' ? 'var(--text-main)' : 'var(--text-muted)',
                  borderRadius: '6px',
                  padding: '8px',
                  fontSize: '0.9rem'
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
                  borderRadius: '6px',
                  padding: '8px',
                  fontSize: '0.9rem'
                }} 
                onClick={() => setAuthMode('register')}
              >
                Register
              </button>
            </div>

            {/* Auth Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {authMode === 'register' && (
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                    <input 
                      type="text" 
                      name="name" 
                      className="form-control" 
                      style={{ paddingLeft: '40px' }} 
                      placeholder="Argha Dey" 
                      required 
                      value={formData.name}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <input 
                    type="email" 
                    name="email" 
                    className="form-control" 
                    style={{ paddingLeft: '40px' }} 
                    placeholder="student@lms.com" 
                    required 
                    value={formData.email}
                    onChange={handleInputChange}
                  />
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
                    type="password" 
                    name="password" 
                    className="form-control" 
                    style={{ paddingLeft: '40px' }} 
                    placeholder="••••••••" 
                    required 
                    value={formData.password}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              {authMode === 'register' && (
                <div className="form-group">
                  <label className="form-label">Select Portal Role</label>
                  <select 
                    name="role" 
                    className="form-control" 
                    value={formData.role} 
                    onChange={handleInputChange}
                    style={{ cursor: 'pointer' }}
                  >
                    <option value="student">Student Portal</option>
                    <option value="teacher">Teacher (Instructor) Portal</option>
                    <option value="admin">Platform Administrator Portal</option>
                  </select>
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem', padding: '10px' }}>
                {authMode === 'login' ? 'Authenticate' : 'Sign Up & Verify Email'}
              </button>
            </form>

            {/* Social Logins */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Or Authenticate With</span>
                <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                <button className="btn btn-secondary" style={{ padding: '8px', fontSize: '0.8rem', display: 'flex', gap: '6px' }} onClick={() => handleSocialLogin('Google')}>
                  <span style={{ fontWeight: 700, color: '#ea4335' }}>G</span> Google
                </button>
                <button className="btn btn-secondary" style={{ padding: '8px', fontSize: '0.8rem', display: 'flex', gap: '6px' }} onClick={() => handleSocialLogin('Facebook')}>
                  <span style={{ fontWeight: 700, color: '#1877f2' }}>F</span> Facebook
                </button>
                <button className="btn btn-secondary" style={{ padding: '8px', fontSize: '0.8rem', display: 'flex', gap: '6px' }} onClick={() => handleSocialLogin('LinkedIn')}>
                  <span style={{ fontWeight: 700, color: '#0a66c2' }}>L</span> LinkedIn
                </button>
              </div>
            </div>

            {/* Quick Demo Credentials Box */}
            <div style={{
              borderTop: '1px solid var(--border-color)',
              paddingTop: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem'
            }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={14} style={{ color: 'var(--accent-gold)' }} /> Quick Portal Access (Demo Shortcuts):
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <button 
                  className="btn btn-secondary" 
                  style={{ fontSize: '0.8rem', padding: '6px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  onClick={() => handleQuickLogin('student@lms.com', 'password')}
                >
                  <span>Student Portal</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>student@lms.com</span>
                </button>
                <button 
                  className="btn btn-secondary" 
                  style={{ fontSize: '0.8rem', padding: '6px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  onClick={() => handleQuickLogin('teacher@lms.com', 'password')}
                >
                  <span>Teacher Portal</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--secondary)' }}>teacher@lms.com</span>
                </button>
                <button 
                  className="btn btn-secondary" 
                  style={{ fontSize: '0.8rem', padding: '6px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  onClick={() => handleQuickLogin('admin@lms.com', 'password')}
                >
                  <span>Admin Portal</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-purple)' }}>admin@lms.com</span>
                </button>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
