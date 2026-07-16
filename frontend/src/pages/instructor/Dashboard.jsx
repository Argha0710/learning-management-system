import React, { useContext, useState, useEffect } from "react";
import { AppContext } from "../../context/AppContext";
import PageHeader from "../../ui/PageHeader";
import { getInstructorDashboard } from "../../services/instructorApi";
import { BookOpen, Users, DollarSign, TrendingUp } from "lucide-react";

export const Dashboard = () => {
  const { currentUser } = useContext(AppContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await getInstructorDashboard();
        if (data.success) setStats(data);
      } catch (err) {
        console.warn("Instructor dashboard API failed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <PageHeader
        title="Instructor Dashboard"
        description={`Welcome back, ${currentUser?.name || "Instructor"}.`}
      />

      {loading ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>Loading dashboard data...</p>
        </div>
      ) : stats ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ background: 'var(--primary-light)', padding: '12px', borderRadius: '12px' }}>
                <BookOpen size={24} style={{ color: 'var(--primary)' }} />
              </div>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Courses</span>
                <h3 style={{ fontSize: '1.5rem', marginTop: '2px', fontWeight: 800 }}>{stats.statistics?.totalCourses || 0}</h3>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ background: 'rgba(16,185,129,0.1)', padding: '12px', borderRadius: '12px' }}>
                <Users size={24} style={{ color: 'var(--secondary)' }} />
              </div>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Students</span>
                <h3 style={{ fontSize: '1.5rem', marginTop: '2px', fontWeight: 800 }}>{stats.statistics?.totalEnrollments || 0}</h3>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ background: 'rgba(139,92,246,0.1)', padding: '12px', borderRadius: '12px' }}>
                <DollarSign size={24} style={{ color: 'var(--accent-purple)' }} />
              </div>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Revenue</span>
                <h3 style={{ fontSize: '1.5rem', marginTop: '2px', fontWeight: 800 }}>${stats.statistics?.totalRevenue?.toLocaleString() || 0}</h3>
              </div>
            </div>
          </div>

          {stats.recentCourses && stats.recentCourses.length > 0 && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <TrendingUp size={18} style={{ color: 'var(--primary)' }} /> Recent Courses
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {stats.recentCourses.map(course => (
                  <div key={course._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img 
                        src={course.thumbnail?.url || 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80'} 
                        alt={course.title} 
                        style={{ width: '48px', height: '32px', objectFit: 'cover', borderRadius: '4px' }} 
                      />
                      <span style={{ fontWeight: 600 }}>{course.title}</span>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(course.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {stats.analytics?.enrollmentAnalytics && stats.analytics.enrollmentAnalytics.length > 0 && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Enrollment per Course</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {stats.analytics.enrollmentAnalytics.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '0.85rem', minWidth: '60px', color: 'var(--text-muted)' }}>Course</span>
                    <div style={{ flex: 1, height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min((item.totalStudents / Math.max(...stats.analytics.enrollmentAnalytics.map(e => e.totalStudents))) * 100, 100)}%`, height: '100%', background: 'var(--primary)', borderRadius: '4px' }} />
                    </div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, minWidth: '30px' }}>{item.totalStudents}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <h3>Analytics coming soon</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Create courses to see your instructor analytics.</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
