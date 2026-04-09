import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Eye, EyeOff } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    username: '', email: '', password: '', role: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!formData.role) { setError('Please select a role.'); return; }
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/register', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data || 'Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '0.7rem 0.9rem', border: '1.5px solid #e2e8f0',
    borderRadius: '8px', fontSize: '0.9rem', color: '#1a202c',
    background: '#f8fafc', outline: 'none', boxSizing: 'border-box',
    fontFamily: 'Inter, sans-serif',
  };

  const labelStyle = {
    display: 'block', fontSize: '0.84rem', fontWeight: '500',
    color: '#374151', marginBottom: '0.4rem',
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {/* ── Left Branding Panel ── */}
      <div style={{
        width: '45%', background: 'linear-gradient(160deg, #0f2744 0%, #1a3a5c 60%, #1e4976 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '3rem 3.5rem', color: 'white',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
          <div style={{
            background: 'rgba(0,180,216,0.25)', borderRadius: '10px',
            padding: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="8" height="5" rx="1" fill="#00b4d8"/>
              <rect x="3" y="10" width="8" height="11" rx="1" fill="#00b4d8" opacity="0.6"/>
              <rect x="13" y="3" width="8" height="11" rx="1" fill="#00b4d8" opacity="0.8"/>
              <rect x="13" y="16" width="8" height="5" rx="1" fill="#00b4d8"/>
            </svg>
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: '700', letterSpacing: '-0.3px' }}>
            Loan<span style={{ color: '#00b4d8' }}>Flow</span>
          </span>
        </div>

        <h2 style={{ fontSize: '1.55rem', fontWeight: '700', lineHeight: 1.3, margin: '0 0 1rem' }}>
          Modern Loan Issuance &<br />Management Platform
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.7, margin: '0 0 2rem' }}>
          Streamline your lending operations with powerful tools for loan
          origination, EMI tracking, payment management, and comprehensive analytics.
        </p>

        {[
          { icon: '📈', text: 'Automated EMI & interest calculations' },
          { icon: '👥', text: 'Role-based access for all stakeholders' },
          { icon: '🛡️', text: 'Enterprise-grade security & compliance' },
        ].map((f, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.85rem' }}>
            <span style={{ fontSize: '0.9rem' }}>{f.icon}</span>
            <span style={{ color: '#cbd5e1', fontSize: '0.875rem' }}>{f.text}</span>
          </div>
        ))}
      </div>

      {/* ── Right Form Panel ── */}
      <div style={{
        flex: 1, background: '#f1f5f9', display: 'flex',
        flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem',
      }}>
        {/* Tab switcher */}
        <div style={{
          display: 'flex', background: '#e2e8f0', borderRadius: '10px',
          padding: '4px', marginBottom: '2rem', width: '100%', maxWidth: '420px',
        }}>
          {['Sign In', 'Create Account'].map((tab) => (
            <Link key={tab} to={tab === 'Sign In' ? '/login' : '/register'}
              style={{
                flex: 1, textAlign: 'center', padding: '0.55rem',
                borderRadius: '7px', fontSize: '0.88rem', fontWeight: '600',
                textDecoration: 'none',
                background: tab === 'Create Account' ? 'white' : 'transparent',
                color: tab === 'Create Account' ? '#0f2744' : '#64748b',
                boxShadow: tab === 'Create Account' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s',
              }}>
              {tab}
            </Link>
          ))}
        </div>

        {/* Card */}
        <div style={{
          background: 'white', borderRadius: '14px', padding: '2rem 2.25rem',
          width: '100%', maxWidth: '420px', boxShadow: '0 4px 20px rgba(0,0,0,0.07)',
        }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: '700', color: '#0f2744', margin: '0 0 0.25rem' }}>
            Create an account
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0 0 1.5rem' }}>
            Get started with LoanFlow
          </p>

          {error && (
            <div style={{
              background: '#fff0f0', border: '1px solid #fecaca', color: '#b91c1c',
              padding: '0.65rem 1rem', borderRadius: '8px', marginBottom: '1.25rem',
              fontSize: '0.84rem', textAlign: 'center',
            }}>{error}</div>
          )}

          <form onSubmit={handleRegister}>
            {/* Username */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Full Name / Username</label>
              <input type="text" name="username" onChange={handleChange} value={formData.username}
                placeholder="John Doe" required style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#00b4d8'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            {/* Email */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Email</label>
              <input type="email" name="email" onChange={handleChange} value={formData.email}
                placeholder="name@company.com" required style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#00b4d8'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? 'text' : 'password'} name="password"
                  onChange={handleChange} value={formData.password}
                  placeholder="········" required style={{ ...inputStyle, paddingRight: '2.8rem' }}
                  onFocus={e => e.target.style.borderColor = '#00b4d8'}
                  onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                  position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8',
                  display: 'flex', alignItems: 'center', padding: 0,
                }}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Role */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={labelStyle}>Role</label>
              <select name="role" onChange={handleChange} value={formData.role}
                style={{ ...inputStyle, cursor: 'pointer', appearance: 'auto' }}>
                <option value="" disabled>Select your role</option>
                <option value="ROLE_BORROWER">Borrower</option>
                <option value="ROLE_LENDER">Lender</option>
                <option value="ROLE_ANALYST">Analyst</option>
                <option value="ROLE_ADMIN">Admin</option>
              </select>
            </div>

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '0.8rem', background: loading ? '#7f8c9a' : '#0f2744',
              color: '#fff', border: 'none', borderRadius: '8px', fontSize: '0.95rem',
              fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', letterSpacing: '0.2px',
            }}
              onMouseEnter={e => { if (!loading) e.target.style.background = '#1a3a5c'; }}
              onMouseLeave={e => { if (!loading) e.target.style.background = '#0f2744'; }}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
