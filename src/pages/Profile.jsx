import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { User, Lock, Save, ShieldCheck, Mail, Calendar } from 'lucide-react';

export default function Profile() {
  const [profile, setProfile] = useState({ username: '', email: '', role: '', createdAt: '' });
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile');
        setProfile({
          username: res.data.username,
          email: res.data.email,
          role: res.data.role.replace('ROLE_', ''),
          createdAt: new Date(res.data.createdAt).toLocaleDateString()
        });
      } catch (err) { console.error(err); }
    };
    fetchProfile();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setMessage(''); setError('');
    try {
      await api.put('/users/profile', { email: profile.email });
      setMessage('Profile updated successfully!');
    } catch (err) { setError('Failed to update profile.'); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage(''); setError('');
    try {
      await api.put('/users/password', passwords);
      setMessage('Password changed successfully!');
      setPasswords({ oldPassword: '', newPassword: '' });
    } catch (err) { setError(err.response?.data || 'Failed to change password.'); }
  };

  return (
    <div className="grid grid-cols-2">
      {/* ── Account Information ── */}
      <div className="glass-panel animate-fade-in">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
          <User size={20} color="var(--accent)" /> Account Information
        </h2>

        {message && (
          <div style={{ background: '#d1fae5', color: '#065f46', padding: '0.8rem', borderRadius: '10px', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={16} /> {message}
          </div>
        )}
        {error && (
          <div style={{ background: '#fee2e2', color: '#991b1b', padding: '0.8rem', borderRadius: '10px', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: '500' }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleProfileUpdate}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <div style={{ position: 'relative' }}>
              <input type="text" className="form-input" value={profile.username} disabled style={{ background: '#f1f5f9', cursor: 'not-allowed', paddingLeft: '2.5rem' }} />
              <User size={16} color="var(--text-light)" style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Role</label>
              <div style={{ position: 'relative' }}>
                <input type="text" className="form-input" value={profile.role} disabled style={{ background: '#f1f5f9', cursor: 'not-allowed', paddingLeft: '2.5rem', textTransform: 'capitalize' }} />
                <ShieldCheck size={16} color="var(--text-light)" style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Member Since</label>
              <div style={{ position: 'relative' }}>
                <input type="text" className="form-input" value={profile.createdAt} disabled style={{ background: '#f1f5f9', cursor: 'not-allowed', paddingLeft: '2.5rem' }} />
                <Calendar size={16} color="var(--text-light)" style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <input type="email" className="form-input" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} required style={{ paddingLeft: '2.5rem' }} />
              <Mail size={16} color="var(--accent)" style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.75rem' }}>
            <Save size={18} /> Update Profile
          </button>
        </form>
      </div>

      {/* ── Security ── */}
      <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
          <Lock size={20} color="var(--danger)" /> Security & Password
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
          Update your password regularly to keep your account secure. Ensure your new password is at least 6 characters long.
        </p>

        <form onSubmit={handlePasswordChange}>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input type="password" name="oldPassword" className="form-input" value={passwords.oldPassword} onChange={e => setPasswords({...passwords, oldPassword: e.target.value})} required placeholder="••••••••" />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input type="password" name="newPassword" className="form-input" value={passwords.newPassword} onChange={e => setPasswords({...passwords, newPassword: e.target.value})} minLength={6} required placeholder="••••••••" />
          </div>
          
          <div style={{ marginTop: '2.5rem' }}>
            <button type="submit" className="btn" style={{ background: 'var(--danger)', color: 'white', width: '100%', padding: '0.75rem' }}>
              Change Password
            </button>
            <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '1rem' }}>
               Forgot your password? Please contact support for identity verification.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
