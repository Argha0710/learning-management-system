import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { Sparkles, Play, Award, Zap, Trophy, ShieldCheck, Database, Bot, Users } from 'lucide-react';

export default function LandingPage({ navigateTo, setAuthMode }) {
  const { courses, buyCourse, currentUser } = useContext(AppContext);

  // Show only 3 most recent approved courses on landing page
  const approvedCourses = courses
    .filter(c => c.isApproved)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 3);

  const handleStartLearning = () => {
    if (currentUser) {
      navigateTo('dashboard');
    } else {
      setAuthMode('login');
      navigateTo('auth');
    }
  };

  const handlePurchase = (courseId) => {
    if (!currentUser) {
      setAuthMode('login');
      navigateTo('auth');
      return;
    }
    buyCourse(courseId);
  };

  return (
    <div style={{ padding: '2rem 10%', display: 'flex', flexDirection: 'column', gap: '5rem' }}>
      
      {/* Hero Section */}
      <section style={{ 
        display: 'grid', 
        gridTemplateColumns: '1.2fr 1fr', 
        gap: '3rem', 
        alignItems: 'center', 
        minHeight: '60vh',
        paddingTop: '2rem'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            padding: '6px 16px',
            borderRadius: '30px',
            fontSize: '0.85rem',
            fontWeight: 700,
            width: 'fit-content'
          }}>
            <Sparkles size={16} /> Production-Grade Gamified LMS
          </div>
          <h1 style={{ fontSize: '3.5rem', lineHeight: 1.1, fontFamily: 'var(--font-title)' }}>
            Elevate Learning with <span style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent-purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Context-Aware AI</span> & Interactive Practice
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.15rem' }}>
            AetherLMS delivers secure HLS video hosting, adaptive student-driven practice sets with automated AI code and theory evaluation, and inline chatbot workspaces.
          </p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button className="btn btn-primary btn-lg" style={{ padding: '1rem 2rem', fontSize: '1.05rem' }} onClick={handleStartLearning}>
              Get Started Now <Zap size={18} />
            </button>
            <button className="btn btn-secondary" style={{ padding: '1rem 2rem' }} onClick={() => {
              const element = document.getElementById('courses-section');
              element?.scrollIntoView({ behavior: 'smooth' });
            }}>
              Browse Courses
            </button>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="glass-panel" style={{
          padding: '2.5rem',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1.5rem',
          borderRadius: 'var(--radius-lg)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            top: '-20%',
            right: '-20%',
            width: '300px',
            height: '300px',
            background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
            zIndex: 0
          }} />
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', position: 'relative', zIndex: 1 }}>
            <div style={{ background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={22} />
            </div>
            <h3 style={{ fontSize: '1.1rem' }}>RAG Chatbot</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Inline vectors fetch details matching exact timeline marks.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', position: 'relative', zIndex: 1 }}>
            <div style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--secondary)', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Trophy size={22} />
            </div>
            <h3 style={{ fontSize: '1.1rem' }}>Gamification</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Earn level ranks, streaks, and unlock trophies as you complete modules.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', position: 'relative', zIndex: 1 }}>
            <div style={{ background: 'rgba(245,158,11,0.1)', color: 'var(--accent-gold)', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Play size={22} />
            </div>
            <h3 style={{ fontSize: '1.1rem' }}>HLS Transcoding</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Adaptive media playback with secure token-controlled DRM.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', position: 'relative', zIndex: 1 }}>
            <div style={{ background: 'rgba(139,92,246,0.1)', color: 'var(--accent-purple)', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Database size={22} />
            </div>
            <h3 style={{ fontSize: '1.1rem' }}>Practice Sets</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Student-customized sessions with automated AI review grading.</p>
          </div>
        </div>
      </section>

      {/* Course Showcase */}
      <section id="courses-section" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <h2 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-title)' }}>Ready to Launch Your Career?</h2>
          <p style={{ color: 'var(--text-muted)' }}>Enroll in our premium courses compiled directly by industry veterans.</p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2.5rem',
          marginTop: '1rem'
        }}>
          {approvedCourses.map(course => (
            <div key={course.id} className="glass-panel" style={{
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
                <img src={course.thumbnailUrl} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'var(--transition-smooth)' }} />
                <div style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  background: 'rgba(9, 13, 22, 0.85)',
                  backdropFilter: 'blur(4px)',
                  padding: '4px 12px',
                  borderRadius: '15px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#fff'
                }}>
                  {course.difficulty}
                </div>
              </div>

              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {course.category}
                </div>
                <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-title)', lineHeight: 1.3 }}>{course.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', flex: 1 }}>
                  {course.description.length > 120 ? `${course.description.substring(0, 120)}...` : course.description}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Instructor</span>
                    <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{course.teacherName}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)' }}>${course.price}</span>
                  </div>
                </div>
                
                {currentUser?.purchasedCourses?.includes(course.id) ? (
                  <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => navigateTo('dashboard')}>
                    Access Dashboard
                  </button>
                ) : (
                  <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => handlePurchase(course.id)}>
                    Enroll Now
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Gamification Gameplay Showcase Section */}
      <section className="glass-panel" style={{
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(139, 92, 246, 0.05))',
        borderRadius: 'var(--radius-lg)',
        padding: '3.5rem',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '4rem',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, width: 'fit-content' }}>
            <Trophy size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> LEVEL UP SYSTEM
          </div>
          <h2 style={{ fontSize: '2.5rem', lineHeight: 1.1, fontFamily: 'var(--font-title)' }}>
            Learn Like a Pro, Unlock Achievements
          </h2>
          <p style={{ color: 'var(--text-muted)' }}>
            We've integrated gaming mechanics directly into core learning milestones. Watch lectures to gain XP, complete assignments to stack streaks, and unlock unique profile badges!
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', color: 'var(--text-main)' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><ShieldCheck size={18} style={{ color: 'var(--secondary)' }} /> XP points issued on lecture watch updates</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><ShieldCheck size={18} style={{ color: 'var(--secondary)' }} /> Locked badges unlocked on score completions</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><ShieldCheck size={18} style={{ color: 'var(--secondary)' }} /> Dynamic leaderboards displaying scholar positions</li>
          </ul>
        </div>

        {/* Live Simulation Card */}
        <div className="glass-panel" style={{
          padding: '2rem',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
          background: 'var(--bg-card)'
        }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.2rem' }}>
            <Award style={{ color: 'var(--accent-gold)' }} /> Player Achievements
          </h3>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1, padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem' }}>🔥</div>
              <h4 style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>5 Day Streak</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Daily login validation</p>
            </div>
            <div style={{ flex: 1, padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem' }}>🎖️</div>
              <h4 style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Fast Learner</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Score &gt;80% on practice</p>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <span>XP Level Progress (Level 3)</span>
              <span>240 / 300 XP</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: '80%', height: '100%', background: 'linear-gradient(90deg, var(--accent-gold), var(--primary))', borderRadius: '4px' }} />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Portal Switcher */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '2rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Three Dedicated Dashboards</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '-1rem' }}>Experience tailor-made UI layouts for students, teachers, and system administrators.</p>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '2rem',
          marginTop: '1rem'
        }}>
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--primary)' }}>Student Hub</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Browse, track progress metrics, run practice test sliders, and chat inline with context-loaded materials.</p>
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: 'auto' }} onClick={() => {
              setAuthMode('login');
              navigateTo('auth');
            }}>Access Student portal</button>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--secondary)' }}>Teacher Studio</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Build modular lessons, run AI test generators, evaluate revenue analytics, and reply directly to timeline questions.</p>
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: 'auto' }} onClick={() => {
              setAuthMode('login');
              navigateTo('auth');
            }}>Access Instructor portal</button>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--accent-purple)' }}>Admin Panel</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Approve pending courses in moderation queues, verify transaction logs, ban accounts, and monitor system logs.</p>
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: 'auto' }} onClick={() => {
              setAuthMode('login');
              navigateTo('auth');
            }}>Access Admin portal</button>
          </div>
        </div>
      </section>

    </div>
  );
}
