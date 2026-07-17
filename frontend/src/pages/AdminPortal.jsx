import React, { useContext, useState, useEffect, useCallback } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { 
  DollarSign, Users, Award, ShieldAlert, CheckCircle2, 
  TrendingUp, Activity, Ban, Check, RefreshCw, Search, User
} from 'lucide-react';
import { getAdminStats, getAllUsers, banUser, getAllCourses, approveCourse, getSystemHealth, getRecentLogs } from '../services/adminApi.js';
import ProfilePage from './ProfilePage.jsx';

export default function AdminPortal() {
  const { showNotification } = useContext(AppContext);
  const [activeTab, setTab] = useState('finances');
  
  const [stats, setStats] = useState(null);
  const [dbUsers, setDbUsers] = useState([]);
  const [dbCourses, setDbCourses] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [userPagination, setUserPagination] = useState(null);
  const [loading, setLoading] = useState(false);

  const [sysLogs, setSysLogs] = useState([]);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    if (activeTab === 'logs') {
      loadLogs();
      const interval = setInterval(loadLogs, 10000);
      return () => clearInterval(interval);
    }
  }, [activeTab]);

  const loadLogs = async () => {
    try {
      const [logsData, healthData] = await Promise.all([
        getRecentLogs(50),
        getSystemHealth()
      ]);
      if (logsData.success) setSysLogs(logsData.logs);
      if (healthData.success) setHealth(healthData.health);
    } catch (err) {
      console.warn("Logs/health API failed:", err);
    }
  };

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAdminStats();
      if (data.success) setStats(data.stats);
    } catch (err) {
      console.warn("Admin stats API failed:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadUsers = useCallback(async (page = 1, search = '') => {
    try {
      setLoading(true);
      const data = await getAllUsers(page, search);
      if (data.success) {
        setDbUsers(data.users);
        setUserPagination(data.pagination);
      }
    } catch (err) {
      console.warn("Admin users API failed:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCourses = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAllCourses();
      if (data.success) setDbCourses(data.courses);
    } catch (err) {
      console.warn("Admin courses API failed:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'finances') loadStats();
    if (activeTab === 'users') loadUsers(userPage, userSearch);
    if (activeTab === 'moderation') loadCourses();
  }, [activeTab, userPage]);

  const handleUserSearch = (e) => {
    e.preventDefault();
    setUserPage(1);
    loadUsers(1, userSearch);
  };

  const handleBanUser = async (userId, currentlyBanned) => {
    try {
      await banUser(userId, !currentlyBanned);
      showNotification(`User ${currentlyBanned ? "unbanned" : "banned"} successfully`, currentlyBanned ? "success" : "danger");
      loadUsers(userPage, userSearch);
    } catch (err) {
      showNotification("Failed to update user status", "danger");
    }
  };

  const handleApproveCourse = async (courseId) => {
    try {
      await approveCourse(courseId, true);
      showNotification("Course approved and published!", "success");
      loadCourses();
    } catch (err) {
      showNotification("Failed to approve course", "danger");
    }
  };

  const grossRevenue = stats?.totalRevenue || 0;
  const platformFee = stats?.platformFee || 0;
  const teacherSplits = stats?.instructorSplits || 0;

  const financialData = (stats?.revenueTimeline?.length > 0) ? stats.revenueTimeline : (grossRevenue > 0 ? [
    { month: 'Total', gross: grossRevenue, splitTeacher: teacherSplits, platformFee }
  ] : [
    { month: 'No Data', gross: 0, splitTeacher: 0, platformFee: 0 }
  ]);

  const pendingModeration = dbCourses.filter(c => !c.isPublished);

  return (
    <div className="app-container">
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
            <div className={`sidebar-link ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>
              <User size={20} />
              <span className="nav-label">My Profile</span>
            </div>
          </div>
        </div>
        <div className="user-info" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Security Level: ROOT</span>
        </div>
      </div>

      <div className="main-content">
        
        {/* FINANCIAL DESK */}
        {activeTab === 'finances' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Financial Management Desk</h2>
                <p style={{ color: 'var(--text-muted)' }}>Platform splits (70% Teacher / 30% Platform), total gross revenue, and enrollments.</p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={loadStats}><RefreshCw size={14} /> Refresh</button>
            </div>

            <div className="stats-grid">
              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'var(--primary-light)', padding: '12px', borderRadius: '12px' }}>
                  <TrendingUp size={24} style={{ color: 'var(--primary)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Gross Volume</span>
                  <h3 style={{ fontSize: '1.5rem', marginTop: '2px' }}>${grossRevenue.toLocaleString()}</h3>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'rgba(16,185,129,0.1)', padding: '12px', borderRadius: '12px' }}>
                  <DollarSign size={24} style={{ color: 'var(--secondary)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Platform Net Fees (30%)</span>
                  <h3 style={{ fontSize: '1.5rem', marginTop: '2px' }}>${platformFee.toLocaleString()}</h3>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'rgba(139,92,246,0.1)', padding: '12px', borderRadius: '12px' }}>
                  <Users size={24} style={{ color: 'var(--accent-purple)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Teacher Splits (70%)</span>
                  <h3 style={{ fontSize: '1.5rem', marginTop: '2px' }}>${teacherSplits.toLocaleString()}</h3>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'rgba(245,158,11,0.1)', padding: '12px', borderRadius: '12px' }}>
                  <Award size={24} style={{ color: 'var(--accent-gold)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Enrollments</span>
                  <h3 style={{ fontSize: '1.5rem', marginTop: '2px' }}>{stats?.totalEnrollments || 0}</h3>
                </div>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Revenue Distribution</h3>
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

            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
              <div className="glass-panel" style={{ padding: '1.25rem', textAlign: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Users</span>
                <h3 style={{ fontSize: '1.8rem', marginTop: '4px', fontWeight: 800 }}>{stats?.totalUsers || 0}</h3>
              </div>
              <div className="glass-panel" style={{ padding: '1.25rem', textAlign: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Courses</span>
                <h3 style={{ fontSize: '1.8rem', marginTop: '4px', fontWeight: 800 }}>{stats?.totalCourses || 0}</h3>
              </div>
              <div className="glass-panel" style={{ padding: '1.25rem', textAlign: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Instructors</span>
                <h3 style={{ fontSize: '1.8rem', marginTop: '4px', fontWeight: 800 }}>{stats?.totalInstructors || 0}</h3>
              </div>
              <div className="glass-panel" style={{ padding: '1.25rem', textAlign: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Students</span>
                <h3 style={{ fontSize: '1.8rem', marginTop: '4px', fontWeight: 800 }}>{stats?.totalStudents || 0}</h3>
              </div>
            </div>
          </div>
        )}

        {/* USER ADMINISTRATION */}
        {activeTab === 'users' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>User Account Administration</h2>
              <p style={{ color: 'var(--text-muted)' }}>Moderate accounts, approve instructor clearances, and manage bans.</p>
            </div>

            <form onSubmit={handleUserSearch} style={{ display: 'flex', gap: '0.5rem' }}>
              <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
                <Search size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  placeholder="Search by name or email..." 
                  className="form-control" 
                  style={{ paddingLeft: '36px' }}
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">Search</button>
            </form>

            <div className="glass-panel" style={{ overflowX: 'auto', padding: '1rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    <th style={{ padding: '12px' }}>Account Name</th>
                    <th style={{ padding: '12px' }}>Email Address</th>
                    <th style={{ padding: '12px' }}>Role</th>
                    <th style={{ padding: '12px' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {dbUsers.map(u => (
                    <tr key={u._id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                      <td style={{ padding: '12px', fontWeight: 600 }}>{u.fullName}</td>
                      <td style={{ padding: '12px', color: 'var(--text-muted)' }}>{u.email}</td>
                      <td style={{ padding: '12px', textTransform: 'capitalize' }}>
                        <span style={{
                          padding: '3px 8px', borderRadius: '12px', fontSize: '0.75rem',
                          background: u.role === 'admin' ? 'var(--primary-light)' : u.role === 'instructor' ? 'rgba(16,185,129,0.1)' : 'var(--bg-secondary)',
                          color: u.role === 'admin' ? 'var(--primary)' : u.role === 'instructor' ? 'var(--secondary)' : 'var(--text-muted)'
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
                            onClick={() => handleBanUser(u._id, u.isBanned)}
                          >
                            {u.isBanned ? <Check size={14} /> : <Ban size={14} />} {u.isBanned ? 'Unban' : 'Ban'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {dbUsers.length === 0 && (
                    <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No users found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {userPagination && userPagination.totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                {Array.from({ length: userPagination.totalPages }, (_, i) => (
                  <button 
                    key={i + 1} 
                    className={`btn ${userPage === i + 1 ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                    onClick={() => { setUserPage(i + 1); loadUsers(i + 1, userSearch); }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CONTENT MODERATION */}
        {activeTab === 'moderation' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Course Content Moderation Queue</h2>
                <p style={{ color: 'var(--text-muted)' }}>Review and approve submitted courses before publishing.</p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={loadCourses}><RefreshCw size={14} /> Refresh</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {pendingModeration.length === 0 ? (
                <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                  <CheckCircle2 size={48} style={{ color: 'var(--secondary)', margin: '0 auto 1rem' }} />
                  <h3>No pending courses require moderation.</h3>
                </div>
              ) : (
                pendingModeration.map(course => (
                  <div key={course._id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', gap: '1.5rem', flex: 1 }}>
                      <img 
                        src={course.thumbnail?.url || 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80'} 
                        alt={course.title} 
                        style={{ width: '120px', height: '80px', objectFit: 'cover', borderRadius: '6px' }} 
                      />
                      <div>
                        <h3 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-title)' }}>{course.title}</h3>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Instructor: {course.instructor?.fullName || 'Unknown'} | Category: {course.category} | ${course.amount}
                        </span>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>{course.description?.substring(0, 150)}...</p>
                      </div>
                    </div>
                    <button className="btn btn-primary" onClick={() => handleApproveCourse(course._id)}>
                      <Check size={14} /> Approve & Publish
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SYSTEM LOGS & HEALTH */}
        {activeTab === 'logs' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>System Health & Logs</h2>
                <p style={{ color: 'var(--text-muted)' }}>Real-time server health metrics and recent enrollment activity.</p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={loadLogs}>
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            {health && (
              <>
              <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Status</span>
                  <h3 style={{ fontSize: '1.2rem', marginTop: '4px', color: health.status === 'healthy' ? 'var(--secondary)' : 'var(--danger)' }}>
                    {health.status?.toUpperCase()}
                  </h3>
                </div>
                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Uptime</span>
                  <h3 style={{ fontSize: '1rem', marginTop: '4px' }}>{health.uptime}</h3>
                </div>
                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Memory</span>
                  <h3 style={{ fontSize: '1rem', marginTop: '4px' }}>{health.memory?.heapUsed} / {health.memory?.heapTotal}</h3>
                </div>
                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>DB</span>
                  <h3 style={{ fontSize: '1rem', marginTop: '4px', color: health.database?.status === 'connected' ? 'var(--secondary)' : 'var(--danger)' }}>
                    {health.database?.status}
                  </h3>
                </div>
                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Node</span>
                  <h3 style={{ fontSize: '1rem', marginTop: '4px' }}>{health.node}</h3>
                </div>
                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Env</span>
                  <h3 style={{ fontSize: '1rem', marginTop: '4px', textTransform: 'capitalize' }}>{health.env}</h3>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Activity size={18} style={{ color: 'var(--primary)' }} /> Recent Enrollments
                </h3>
                <div style={{
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-main)',
                  padding: '1rem',
                  borderRadius: '8px',
                  fontFamily: 'var(--font-mono, monospace)',
                  fontSize: '0.8rem',
                  lineHeight: 1.8,
                  maxHeight: '400px',
                  overflowY: 'auto',
                  border: '1px solid var(--border-color)'
                }}>
                  {sysLogs.length === 0 ? (
                    <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No recent activity</div>
                  ) : (
                    sysLogs.map((log, idx) => (
                      <div key={idx} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '4px' }}>
                        <span style={{ color: 'var(--text-muted)' }}>{new Date(log.timestamp).toLocaleString()}</span>
                        {' '}&gt; {log.message}
                      </div>
                    ))
                  )}
                </div>
              </div>
              </>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <ProfilePage />
        )}
      </div>
    </div>
  );
}
