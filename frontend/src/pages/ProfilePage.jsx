import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { Award, Sparkles, User, Key, FileText, Landmark, Trash2 } from 'lucide-react';

export default function ProfilePage({ navigateTo }) {
  const { currentUser, updateProfile, changePassword, deleteAccount, progress, courses } = useContext(AppContext);

  const [name, setName] = useState(currentUser?.fullName || currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(currentUser?.profilePhoto || null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [razorpayAccountId, setRazorpayAccountId] = useState(currentUser?.payoutDetails?.razorpayAccountId || '');
  const [bankName, setBankName] = useState(currentUser?.payoutDetails?.bankDetails?.bankName || '');
  const [accNo, setAccNo] = useState(currentUser?.payoutDetails?.bankDetails?.accNo || '');

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePhoto(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    const updateData = {};
    if (name) updateData.fullName = name;
    if (email) updateData.email = email;
    if (profilePhoto) updateData.profilePhoto = profilePhoto;
    await updateProfile(updateData);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    if (newPassword !== confirmPassword) return;
    if (newPassword.length < 6) return;

    setPasswordLoading(true);
    await changePassword(currentPassword, newPassword);
    setPasswordLoading(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleUpdatePayout = (e) => {
    e.preventDefault();
    updateProfile({
      payoutDetails: {
        razorpayAccountId,
        bankDetails: { bankName, accNo }
      }
    });
  };

  const completedCourses = courses.filter(c => {
    const prog = progress[currentUser?.id]?.[c.id];
    return prog?.overallProgressPercentage === 100;
  });

  return (
    <div style={{ maxWidth: '900px', margin: '2rem auto', padding: '0 1rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-title)' }}>Account & Profile Desk</h2>
        <button className="btn btn-secondary btn-sm" onClick={() => navigateTo ? navigateTo('dashboard') : window.history.back()}>Back</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '2rem' }}>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
            {previewUrl ? (
              <img 
                src={previewUrl} 
                alt="Profile" 
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--primary)'
                }}
              />
            ) : (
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
                {currentUser?.fullName ? currentUser.fullName[0].toUpperCase() : currentUser?.name ? currentUser.name[0].toUpperCase() : 'U'}
              </div>
            )}
            <div>
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-title)' }}>{currentUser?.fullName || currentUser?.name}</h3>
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

          {currentUser?.role === 'student' && (
            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>
                <Sparkles style={{ color: 'var(--accent-gold)' }} /> Trophies & Badges
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {currentUser.badges?.length > 0 ? (
                  currentUser.badges.map((badge, idx) => (
                    <div key={idx} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>🏆</div>
                      <h4 style={{ fontSize: '0.8rem', fontWeight: 700 }}>{badge}</h4>
                    </div>
                  ))
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No achievements unlocked yet. Attend courses to earn badges!</span>
                )}
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
              <User size={18} /> Modify Settings
            </h3>
            <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Profile Photo</label>
                <input 
                  type="file" 
                  className="form-control" 
                  accept="image/*"
                  onChange={handlePhotoChange} 
                />
                {previewUrl && (
                  <img src={previewUrl} alt="Preview" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', marginTop: '8px' }} />
                )}
              </div>
              <button type="submit" className="btn btn-primary">Save Profile</button>
            </form>
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
              <Key size={18} /> Change Password
            </h3>
            <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input type="password" className="form-control" placeholder="Enter current password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input type="password" className="form-control" placeholder="At least 6 characters" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input type="password" className="form-control" placeholder="Repeat new password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                {newPassword && confirmPassword && newPassword !== confirmPassword && (
                  <small style={{ color: 'var(--danger)', marginTop: '4px', display: 'block' }}>Passwords do not match</small>
                )}
              </div>
              <button type="submit" className="btn btn-secondary" disabled={passwordLoading || !currentPassword || !newPassword || newPassword !== confirmPassword || newPassword.length < 6}>
                {passwordLoading ? 'Changing...' : 'Update Password'}
              </button>
            </form>
          </div>

          {currentUser?.role === 'instructor' && (
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
                <Landmark size={18} /> Payout Configurations
              </h3>
              <form onSubmit={handleUpdatePayout} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Razorpay Account ID</label>
                  <input type="text" className="form-control" placeholder="acc_QJ34r5ty..." value={razorpayAccountId} onChange={(e) => setRazorpayAccountId(e.target.value)} />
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
                        {certUrl ? (
                          <a href={certUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">PDF Certificate</a>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pending</span>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No certificates earned yet. Finish 100% of a course to earn a certificate.</span>
                )}
              </div>
            </div>
          )}

          <div className="glass-panel" style={{ padding: '1.5rem', background: 'var(--bg-card)', border: '1px solid rgba(239,68,68,0.3)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--danger, #ef4444)' }}>
              <Trash2 size={18} /> Danger Zone
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Permanently delete your account and all associated data. This action cannot be undone.</p>
            <button
              className="btn btn-sm"
              style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}
              onClick={async () => {
                if (window.confirm('Are you sure you want to delete your account? This cannot be undone.')) {
                  const success = await deleteAccount();
                  if (success) window.location.href = '/';
                }
              }}
            >Delete My Account</button>
          </div>

        </div>

      </div>

    </div>
  );
}
