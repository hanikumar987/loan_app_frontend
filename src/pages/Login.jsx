import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import api from '../services/api';
import { Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { username, password });
      login(response.data);
      navigate('/');
    } catch (err) {
      const backendMsg = err.response?.data;
      if (typeof backendMsg === 'string' && backendMsg.startsWith('Error:')) {
        setError(backendMsg.replace('Error: ', ''));
      } else {
        setError('Invalid username or password');
      }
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
          padding: '4px', marginBottom: '2rem', width: '100%', maxWidth: '400px',
        }}>
          {['Sign In', 'Create Account'].map((tab) => (
            <Link key={tab} to={tab === 'Sign In' ? '/login' : '/register'}
              style={{
                flex: 1, textAlign: 'center', padding: '0.55rem',
                borderRadius: '7px', fontSize: '0.88rem', fontWeight: '600',
                textDecoration: 'none',
                background: tab === 'Sign In' ? 'white' : 'transparent',
                color: tab === 'Sign In' ? '#0f2744' : '#64748b',
                boxShadow: tab === 'Sign In' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s',
              }}>
              {tab}
            </Link>
          ))}
        </div>

        {/* Card */}
        <div style={{
          background: 'white', borderRadius: '14px', padding: '2rem 2.25rem',
          width: '100%', maxWidth: '400px', boxShadow: '0 4px 20px rgba(0,0,0,0.07)',
        }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: '700', color: '#0f2744', margin: '0 0 0.25rem' }}>
            Welcome back
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0 0 1.75rem' }}>
            <span style={{ color: '#00b4d8', fontWeight: '500' }}>Sign in</span> to your account to continue
          </p>

          {error && (
            <div style={{
              background: '#fff0f0', border: '1px solid #fecaca', color: '#b91c1c',
              padding: '0.65rem 1rem', borderRadius: '8px', marginBottom: '1.25rem',
              fontSize: '0.84rem', textAlign: 'center',
            }}>{error}</div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '500', color: '#374151', marginBottom: '0.4rem' }}>
                Username
              </label>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)}
                placeholder="Enter your username" required style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#00b4d8'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '500', color: '#374151', marginBottom: '0.4rem' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)} placeholder="Enter your password"
                  required style={{ ...inputStyle, paddingRight: '2.8rem' }}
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

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '0.8rem', background: loading ? '#7f8c9a' : '#0f2744',
              color: '#fff', border: 'none', borderRadius: '8px', fontSize: '0.95rem',
              fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', letterSpacing: '0.2px',
            }}
              onMouseEnter={e => { if (!loading) e.target.style.background = '#1a3a5c'; }}
              onMouseLeave={e => { if (!loading) e.target.style.background = '#0f2744'; }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
