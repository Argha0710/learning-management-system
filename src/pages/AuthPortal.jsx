import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { Mail, Lock, User, ShieldCheck, Sparkles, BookOpen } from 'lucide-react';

export default function AuthPortal({ navigateTo, authMode, setAuthMode }) {
  const { login, register } = useContext(AppContext);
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
      const res = register(formData.name, formData.email, formData.password, formData.role);
      if (res) navigateTo('dashboard');
    }
  };

  // Quick helper shortcuts to demonstrate the different portal views immediately
  const handleQuickLogin = (email, password) => {
    const res = login(email, password);
    if (res) navigateTo('dashboard');
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '80vh',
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
            <label className="form-label">Password</label>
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
            {authMode === 'login' ? 'Authenticate' : 'Register Account'}
          </button>
        </form>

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

      </div>
    </div>
  );
}
