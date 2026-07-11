import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  AreaChart, Area, Legend 
} from 'recharts';
import { 
  DollarSign, Users, Award, ShieldAlert, CheckCircle2, 
  TrendingUp, Activity, Ban, Check, RefreshCw 
} from 'lucide-react';

export default function AdminPortal() {
  const { users, courses, moderatorApproveCourse, adminBanUser } = useContext(AppContext);
  const [activeTab, setTab] = useState('finances'); // 'finances', 'users', 'moderation', 'logs'
  const [sysLogs, setSysLogs] = useState([
    'AETHER SYSTEM BOOT: Success [Port 3000]',
    'DB CONNECTION: MongoDB Atlas online.',
    'PINECONE CATALOG: Loaded vector collection dimensions: 1536.',
    'STRIPE WEBHOOK LISTENER: Booted securely.'
  ]);

  // Generate logs simulation
  useEffect(() => {
    const interval = setInterval(() => {
      const actions = [
        'STRIPE: Received invoice payment validation ($99)',
        'PINECONE: Generating vector chunk matching search context.',
        'REDIS: Cached dashboard payload retrieved in 14ms.',
        'RATE LIMITER: Verified IP block authorization limits.',
        'AI ENGINE: Context matching requested from client.'
      ];
      const randomLog = `[${new Date().toLocaleTimeString()}] ${actions[Math.floor(Math.random() * actions.length)]}`;
      setSysLogs(prev => [...prev.slice(-30), randomLog]);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Finance chart mock
  const financialData = [
    { month: 'Jan', gross: 2400, splitTeacher: 1680, platformFee: 720 },
    { month: 'Feb', gross: 3800, splitTeacher: 2660, platformFee: 1140 },
    { month: 'Mar', gross: 6800, splitTeacher: 4760, platformFee: 2040 },
    { month: 'Apr', gross: 5600, splitTeacher: 3920, platformFee: 1680 },
    { month: 'May', gross: 10200, splitTeacher: 7140, platformFee: 3060 },
    { month: 'Jun', gross: 12400, splitTeacher: 8680, platformFee: 3720 }
  ];

  const pendingModeration = courses.filter(c => !c.isApproved);

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <div className="sidebar glass-panel">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="logo-container" style={{ display: 'flex', gap: '8px' }}>
            <ShieldAlert style={{ color: 'var(--accent-purple)' }} />
            <span className="logo-text" style={{ fontWeight: 800 }}>Admin Portal</span>
          </div>
          <div className="sidebar-links">
            <div className={`sidebar-link ${activeTab === 'finances' ? 'active' : ''}`} onClick={() => setTab('finances')}>
              <DollarSign size={20} />
              <span className="nav-label">Financial Desk</span>
            </div>
            <div className={`sidebar-link ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
              <Users size={20} />
              <span className="nav-label">User Admin</span>
            </div>
            <div className={`sidebar-link ${activeTab === 'moderation' ? 'active' : ''}`} onClick={() => setTab('moderation')}>
              <CheckCircle2 size={20} />
              <span className="nav-label">Moderation ({pendingModeration.length})</span>
            </div>
            <div className={`sidebar-link ${activeTab === 'logs' ? 'active' : ''}`} onClick={() => setTab('logs')}>
              <Activity size={20} />
              <span className="nav-label">System Logs</span>
            </div>
          </div>
        </div>
        <div className="user-info" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Security Level: ROOT</span>
          <h4 style={{ fontSize: '0.9rem' }}>admin@lms.com</h4>
        </div>
      </div>

      <div className="main-content">
        
        {/* VIEW 1: FINANCIAL DESK */}
        {activeTab === 'finances' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Financial Management Desk</h2>
              <p style={{ color: 'var(--text-muted)' }}>Review platform splits (70% Teacher / 30% Platform), total gross revenue, and handle pending payouts.</p>
            </div>

            {/* Metrics */}
            <div className="stats-grid">
              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'var(--primary-light)', padding: '12px', borderRadius: '12px' }}>
                  <TrendingUp size={24} style={{ color: 'var(--primary)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Gross Volume</span>
                  <h3 style={{ fontSize: '1.5rem', marginTop: '2px' }}>$41,200</h3>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'rgba(16,185,129,0.1)', padding: '12px', borderRadius: '12px' }}>
                  <DollarSign size={24} style={{ color: 'var(--secondary)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Platform Net Fees (30%)</span>
                  <h3 style={{ fontSize: '1.5rem', marginTop: '2px' }}>$12,360</h3>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'rgba(139,92,246,0.1)', padding: '12px', borderRadius: '12px' }}>
                  <Users size={24} style={{ color: 'var(--accent-purple)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Teacher Splits (70%)</span>
                  <h3 style={{ fontSize: '1.5rem', marginTop: '2px' }}>$28,840</h3>
                </div>
              </div>
            </div>

            {/* Chart */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Platform Revenue & Fee Distribution Trend</h3>
              <div style={{ width: '100%', height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={financialData}>
                    <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} />
                    <Tooltip contentStyle={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }} />
                    <Area type="monotone" dataKey="gross" stroke="var(--primary)" fill="rgba(99, 102, 241, 0.1)" name="Gross Volume ($)" />
                    <Area type="monotone" dataKey="splitTeacher" stroke="var(--accent-purple)" fill="transparent" name="Instructor Shares ($)" />
                    <Area type="monotone" dataKey="platformFee" stroke="var(--secondary)" fill="transparent" name="Platform Take-home ($)" />
                    <Legend />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: USER ADMINISTRATION */}
        {activeTab === 'users' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>User Account Administration</h2>
              <p style={{ color: 'var(--text-muted)' }}>Moderate student accounts, approve/deny instructor clearances, and assign role flags.</p>
            </div>

            <div className="glass-panel" style={{ overflowX: 'auto', padding: '1rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    <th style={{ padding: '12px' }}>Account Name</th>
                    <th style={{ padding: '12px' }}>Email Address</th>
                    <th style={{ padding: '12px' }}>Role</th>
                    <th style={{ padding: '12px' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>Security Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                      <td style={{ padding: '12px', fontWeight: 600 }}>{u.name}</td>
                      <td style={{ padding: '12px', color: 'var(--text-muted)' }}>{u.email}</td>
                      <td style={{ padding: '12px', textTransform: 'capitalize' }}>
                        <span style={{
                          padding: '3px 8px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          background: u.role === 'admin' ? 'var(--primary-light)' : u.role === 'teacher' ? 'rgba(16,185,129,0.1)' : 'var(--bg-secondary)',
                          color: u.role === 'admin' ? 'var(--primary)' : u.role === 'teacher' ? 'var(--secondary)' : 'var(--text-muted)'
                        }}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        {u.isBanned ? (
                          <span style={{ color: 'var(--danger)', fontWeight: 600 }}>Banned</span>
                        ) : (
                          <span style={{ color: 'var(--secondary)', fontWeight: 600 }}>Active</span>
                        )}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        {u.role !== 'admin' && (
                          <button 
                            className={`btn ${u.isBanned ? 'btn-primary' : 'btn-secondary'}`} 
                            style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                            onClick={() => adminBanUser(u.id, !u.isBanned)}
                          >
                            {u.isBanned ? <Check size={14} /> : <Ban size={14} />} {u.isBanned ? 'Reinstate' : 'Ban'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 3: CONTENT MODERATION */}
        {activeTab === 'moderation' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Course Content Moderation Queue</h2>
              <p style={{ color: 'var(--text-muted)' }}>Review and approve submitted courses before publishing them publicly on the platform catalog.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {pendingModeration.length === 0 ? (
                <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                  No pending courses require moderation.
                </div>
              ) : (
                pendingModeration.map(course => (
                  <div key={course.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                      <div style={{ display: 'flex', gap: '1.5rem' }}>
                        <img src={course.thumbnailUrl} alt={course.title} style={{ width: '120px', height: '80px', objectFit: 'cover', borderRadius: '6px' }} />
                        <div>
                          <h3 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-title)' }}>{course.title}</h3>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Instructor: {course.teacherName} • Category: {course.category} • Price: ${course.price}</span>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>{course.description}</p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignSelf: 'flex-start' }}>
                        <button className="btn btn-primary" onClick={() => moderatorApproveCourse(course.id)}>
                          Approve & Publish
                        </button>
                      </div>
                    </div>

                    {/* Modules summary inside review card */}
                    <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Syllabus Modules:</span>
                      <ul style={{ listStyle: 'none', display: 'flex', gap: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {course.modules.map((m, idx) => (
                          <li key={idx}>• {m.title} ({m.videos.length} videos)</li>
                        ))}
                      </ul>
                    </div>

                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* VIEW 4: SYSTEM LOGS */}
        {activeTab === 'logs' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>System Health & Logs</h2>
                <p style={{ color: 'var(--text-muted)' }}>View platform API requests, cache hits, database logs, and background worker threads.</p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setSysLogs(['RE-INITIALIZING LOGGER FEED...', 'OK.'])}>
                <RefreshCw size={14} /> Clear Terminal
              </button>
            </div>

            <div className="glass-panel" style={{
              background: '#040711',
              color: '#4af626',
              padding: '1.5rem',
              borderRadius: '8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              lineHeight: 1.6,
              height: '450px',
              overflowY: 'auto',
              border: '1px solid #1f3912'
            }}>
              {sysLogs.map((log, idx) => (
                <div key={idx}>&gt; {log}</div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
