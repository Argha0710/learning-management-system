import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { Award, Compass, CreditCard, ShieldAlert, Sparkles, User, Key, CheckCircle, FileText, Landmark } from 'lucide-react';

export default function ProfilePage({ navigateTo }) {
  const { currentUser, updateProfile, progress, courses } = useContext(AppContext);

  // Edit details form states
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [password, setPassword] = useState('');
  
  // Teacher Payout details states
  const [stripeAccountId, setStripeAccountId] = useState(currentUser?.payoutDetails?.stripeAccountId || '');
  const [bankName, setBankName] = useState(currentUser?.payoutDetails?.bankDetails?.bankName || '');
  const [accNo, setAccNo] = useState(currentUser?.payoutDetails?.bankDetails?.accNo || '');

  const handleUpdateDetails = (e) => {
    e.preventDefault();
    const updateData = { name, email };
    if (password) {
      updateData.password = password;
    }
    updateProfile(updateData);
    setPassword('');
  };

  const handleUpdatePayout = (e) => {
    e.preventDefault();
    updateProfile({
      payoutDetails: {
        stripeAccountId,
        bankDetails: { bankName, accNo }
      }
    });
  };

  // Student details parsing
  const completedCourses = courses.filter(c => {
    const prog = progress[currentUser?.id]?.[c.id];
    return prog?.overallProgressPercentage === 100;
  });

  return (
    <div style={{ maxWidth: '900px', margin: '2rem auto', padding: '0 1rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header back button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Account & Profile Desk</h2>
        <button className="btn btn-secondary btn-sm" onClick={() => navigateTo('dashboard')}>Back to Dashboard</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '2rem' }}>
        
        {/* Left Column: Profile Card & Gamification */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* User Info HUD */}
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              fontWeight: 800
            }}>
              {currentUser?.name[0].toUpperCase()}
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-title)' }}>{currentUser?.name}</h3>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{currentUser?.email}</span>
            </div>
            <span style={{
              textTransform: 'uppercase',
              fontSize: '0.75rem',
              padding: '3px 12px',
              borderRadius: '12px',
              background: 'var(--primary)',
              color: '#ffffff',
              fontWeight: 700
            }}>
              {currentUser?.role} Portal
            </span>
          </div>

          {/* Gamification Trophy Section (Student only) */}
          {currentUser?.role === 'student' && (
            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>
                <Sparkles style={{ color: 'var(--accent-gold)' }} /> Trophies & Badges
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {currentUser.badges?.length > 0 ? (
                  currentUser.badges.map((badge, idx) => (
                    <div key={idx} className="badge-card unlocked" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                      <div className="badge-inner">
                        <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>🏆</div>
                        <h4 style={{ fontSize: '0.8rem', fontWeight: 700 }}>{badge}</h4>
                      </div>
                    </div>
                  ))
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No achievements unlocked yet. Attend courses to earn badges!</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Edit info & specific setups */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Edit info */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
              <User size={18} /> Modify Settings
            </h3>
            <form onSubmit={handleUpdateDetails} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">New Password (leave empty to keep current)</label>
                <input type="password" className="form-control" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary">Save Settings</button>
            </form>
          </div>

          {/* Instructor Payout Details */}
          {currentUser?.role === 'teacher' && (
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
                <Landmark size={18} /> Payout Configurations
              </h3>
              <form onSubmit={handleUpdatePayout} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Stripe Account ID (Express)</label>
                  <input type="text" className="form-control" placeholder="acct_198aSFb3" value={stripeAccountId} onChange={(e) => setStripeAccountId(e.target.value)} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Bank Name</label>
                    <input type="text" className="form-control" placeholder="Global Tech Bank" value={bankName} onChange={(e) => setBankName(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Account Number</label>
                    <input type="text" className="form-control" placeholder="****4829" value={accNo} onChange={(e) => setAccNo(e.target.value)} />
                  </div>
                </div>
                <button type="submit" className="btn btn-secondary">Update Payouts</button>
              </form>
            </div>
          )}

          {/* Student Purchase & Certificate Index */}
          {currentUser?.role === 'student' && (
            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>
                <FileText size={18} /> Verified Course Credentials
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {completedCourses.length > 0 ? (
                  completedCourses.map(course => {
                    const certUrl = progress[currentUser.id]?.[course.id]?.certificateUrl;
                    return (
                      <div key={course.id} className="glass-panel" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <h4 style={{ fontSize: '0.95rem', fontFamily: 'var(--font-title)' }}>{course.title}</h4>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Instructor: {course.teacherName}</span>
                        </div>
                        <a href={certUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                          PDF Certificate
                        </a>
                      </div>
                    );
                  })
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No certificates earned yet. Finish 100% of a course modules to verify certificates.</span>
                )}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
