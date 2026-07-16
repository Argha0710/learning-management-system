import React, { useContext, useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AppProvider, AppContext } from './context/AppContext.jsx';
import LandingPage from './pages/LandingPage.jsx';
import AuthPortal from './pages/AuthPortal.jsx';
import StudentPortal from './pages/StudentPortal.jsx';
import AdminPortal from './pages/AdminPortal.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import InstructorRoutes from './routes/InstructorRoutes.jsx';
import { Sparkles, Award, Compass, BookOpen, User, LogOut, Moon, Sun, ShieldAlert, BookOpenCheck, Flame } from 'lucide-react';

function ResetPasswordPage({ navigateTo }) {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  return <AuthPortal navigateTo={navigateTo} authMode="login" setAuthMode={() => {}} initialSubView={token ? 'reset' : 'form'} resetToken={token} />;
}


// Calendar widget for popover in the top header
const CalendarPopoverWidget = ({ streak }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  
  const daysArray = [];
  for (let i = 0; i < firstDayIndex; i++) {
    daysArray.push(null);
  }
  for (let i = 1; i <= totalDays; i++) {
    daysArray.push(i);
  }
  
  const date = new Date();
  const today = date.getDate();
  const isCurrentMonth = date.getFullYear() === year && date.getMonth() === month;
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <button 
          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem', padding: '2px 6px' }}
          onClick={(e) => {
            e.stopPropagation();
            setCurrentDate(new Date(year, month - 1, 1));
          }}
        >
          ◀
        </button>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-main)', fontWeight: 'bold' }}>
          {monthNames[month]} {year}
        </span>
        <button 
          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem', padding: '2px 6px' }}
          onClick={(e) => {
            e.stopPropagation();
            setCurrentDate(new Date(year, month + 1, 1));
          }}
        >
          ▶
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', textAlign: 'center', fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)' }}>
        <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', textAlign: 'center' }}>
        {daysArray.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-hdr-${idx}`} />;
          }
          
          const isToday = isCurrentMonth && day === today;
          const isCheckedIn = isCurrentMonth && (day <= today && day > today - streak);
          
          return (
            <div 
              key={`day-hdr-${day}`} 
              style={{
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
                fontSize: '0.75rem',
                fontWeight: isToday || isCheckedIn ? 700 : 400,
                background: isCheckedIn ? 'var(--secondary)' : isToday ? 'var(--primary-light)' : 'transparent',
                color: isCheckedIn ? '#ffffff' : isToday ? 'var(--primary)' : 'var(--text-main)',
                border: isToday ? '1px solid var(--primary)' : 'none',
              }}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
};

function AppContent() {
  const { theme, toggleTheme, currentUser, logout, notification } = useContext(AppContext);
  const [currentView, setCurrentView] = useState('landing'); // 'landing', 'auth', 'dashboard', 'profile'
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const location = useLocation();
  const isInstructorPath = location.pathname.startsWith('/instructor');

  const navigateTo = (view) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (window.location.pathname === '/reset-password') {
      setCurrentView('reset-password');
    }
  }, []);

  const handleLogout = () => {
    logout();
    navigateTo('landing');
  };

  // If URL starts with /instructor, render InstructorRoutes directly, omitting standard layout
  if (isInstructorPath) {
    if (!currentUser) {
      return <Navigate to="/" replace />;
    }
    if (currentUser.role !== 'teacher' && currentUser.role !== 'instructor') {
      return <Navigate to="/" replace />;
    }
    return <InstructorRoutes />;
  }

  const renderActiveView = () => {
    switch (currentView) {
      case 'landing':
        return <LandingPage navigateTo={navigateTo} setAuthMode={setAuthMode} />;
      case 'auth':
        return <AuthPortal navigateTo={navigateTo} authMode={authMode} setAuthMode={setAuthMode} />;
      case 'reset-password':
        return <ResetPasswordPage navigateTo={navigateTo} />;
      case 'profile':
        return <ProfilePage navigateTo={navigateTo} />;
      case 'dashboard':
        if (!currentUser) return <AuthPortal navigateTo={navigateTo} authMode="login" setAuthMode={setAuthMode} />;
        if (currentUser.role === 'admin') return <AdminPortal navigateTo={navigateTo} />;
        if (currentUser.role === 'teacher' || currentUser.role === 'instructor') {
          return <Navigate to="/instructor/dashboard" replace />;
        }
        return <StudentPortal navigateTo={navigateTo} />;
      default:
        return <LandingPage navigateTo={navigateTo} setAuthMode={setAuthMode} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Toast Notification */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 24px',
          borderRadius: '8px',
          background: notification.type === 'success' ? '#10b981' : notification.type === 'danger' ? '#ef4444' : notification.type === 'warning' ? '#f59e0b' : '#3b82f6',
          color: '#ffffff',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.25)',
          fontWeight: 600,
          animation: 'float 0.3s ease-out'
        }}>
          {notification.message}
        </div>
      )}

      {/* Main Header / Navigation */}
      <header className="glass-panel" style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        padding: '0.75rem 2rem',
        borderRadius: 0,
        borderTop: 'none',
        borderLeft: 'none',
        borderRight: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div className="logo-container" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => navigateTo('landing')}>
          <BookOpen style={{ color: 'var(--primary)', width: '28px', height: '28px' }} />
          <span style={{ fontSize: '1.4rem', fontFamily: 'var(--font-title)', fontWeight: 800, background: 'linear-gradient(135deg, var(--primary), var(--accent-purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            AetherLMS
          </span>
        </div>

        {/* Global Widgets & Profile details */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {/* Navigation Links */}
          {currentUser && (
            <nav style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {currentView !== 'landing' && (
                <span className="sidebar-link" style={{ padding: '0.5rem 1rem', display: 'flex', gap: '6px', fontSize: '0.9rem' }} onClick={() => navigateTo('landing')}>
                  <Compass size={18} /> Home
                </span>
              )}
              <span className="sidebar-link active" style={{ padding: '0.5rem 1rem', display: 'flex', gap: '6px', fontSize: '0.9rem' }} onClick={() => navigateTo('dashboard')}>
                <BookOpenCheck size={18} /> Dashboard
              </span>
            </nav>
          )}

          {/* Gamified stats (Student Only) */}
          {currentUser && currentUser.role === 'student' && (
            <div className="gamified-header" style={{ height: '36px', padding: '0 12px' }}>
              <div className="xp-badge">
                <Sparkles size={16} />
                <span>Level {currentUser.level}</span>
              </div>
              <div className="streak-badge">
                <Flame size={16} fill="var(--streak-color)" />
                <span>{currentUser.streak} Day Streak</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', background: 'rgba(255, 255, 255, 0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                {currentUser.xp % 100}/100 XP
              </div>
              <div className="calendar-popover">
                <CalendarPopoverWidget streak={currentUser.streak} />
              </div>
            </div>
          )}

          {/* Theme Toggle Button */}
          <button 
            className="btn btn-secondary" 
            onClick={toggleTheme} 
            style={{ width: '40px', height: '40px', borderRadius: '50%', padding: 0 }}
            title={`Toggle to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {/* User Section dropdown */}
          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div 
                className="glass-panel" 
                onClick={() => navigateTo('profile')}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  padding: '6px 12px', 
                  borderRadius: '30px', 
                  cursor: 'pointer',
                  background: 'var(--primary-light)',
                  borderColor: 'var(--primary)'
                }}
              >
                <User size={16} style={{ color: 'var(--primary)' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{currentUser.name}</span>
                <span style={{ fontSize: '0.7rem', textTransform: 'capitalize', background: 'var(--bg-primary)', padding: '2px 6px', borderRadius: '10px', color: 'var(--text-muted)' }}>
                  {currentUser.role}
                </span>
              </div>
              <button className="btn btn-secondary" onClick={handleLogout} style={{ width: '40px', height: '40px', borderRadius: '50%', padding: 0 }} title="Logout">
                <LogOut size={18} style={{ color: 'var(--danger)' }} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary" onClick={() => { setAuthMode('login'); navigateTo('auth'); }}>Login</button>
              <button className="btn btn-primary" onClick={() => { setAuthMode('register'); navigateTo('auth'); }}>Join Portal</button>
            </div>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1" style={{ position: 'relative' }}>
        {renderActiveView()}
      </main>

      {/* Global Footer */}
      <footer className="glass-panel" style={{
        marginTop: 'auto',
        borderRadius: 0,
        borderBottom: 'none',
        borderLeft: 'none',
        borderRight: 'none',
        padding: '2rem',
        textAlign: 'center',
        background: 'var(--bg-secondary)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <BookOpen size={20} style={{ color: 'var(--primary)' }} />
          <span style={{ fontWeight: 700, fontFamily: 'var(--font-title)' }}>AetherLMS Platform</span>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          © 2026 AetherLMS Inc. Built for production scalable gamified environments.
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
      <ToastContainer position="top-right" autoClose={4000} hideProgressBar={false} theme="colored" />
    </AppProvider>
  );
}
