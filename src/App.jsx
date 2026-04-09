import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import LenderDashboard from './pages/LenderDashboard';
import BorrowerDashboard from './pages/BorrowerDashboard';
import AnalystDashboard from './pages/AnalystDashboard';
import Profile from './pages/Profile';
import TransactionHistory from './pages/TransactionHistory';
import api from './services/api';
import { Bell } from 'lucide-react';

const PrivateRoute = ({ children, allowedRoles }) => {
  const user = useAuthStore((state) => state.user);
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

const Dashboard = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [view, setView] = React.useState('dashboard'); // 'dashboard', 'profile', 'transactions'
  const [notifications, setNotifications] = React.useState([]);
  const [showNotifications, setShowNotifications] = React.useState(false);

  React.useEffect(() => {
    if (user) fetchNotifications();
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications/unread');
      setNotifications(res.data);
    } catch (err) { console.error(err); }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) { console.error(err); }
  };
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)', fontFamily: 'Inter, sans-serif' }}>
      {/* ── Navbar ── */}
      <nav style={{
        background: 'white', borderBottom: '1px solid var(--border)',
        padding: '0 2rem', display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', height: '60px', position: 'sticky', top: 0, zIndex: 100,
        boxShadow: 'var(--shadow-sm)',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }} onClick={() => setView('dashboard')}>
          <div style={{ background: 'rgba(0,180,216,0.15)', borderRadius: '8px', padding: '0.35rem', display: 'flex' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="8" height="5" rx="1" fill="#00b4d8"/>
              <rect x="3" y="10" width="8" height="11" rx="1" fill="#00b4d8" opacity="0.6"/>
              <rect x="13" y="3" width="8" height="11" rx="1" fill="#00b4d8" opacity="0.8"/>
              <rect x="13" y="16" width="8" height="5" rx="1" fill="#00b4d8"/>
            </svg>
          </div>
          <span style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f2744', letterSpacing: '-0.3px' }}>
            Loan<span style={{ color: '#00b4d8' }}>Flow</span>
          </span>
        </div>

        {/* Nav Links */}
        <div style={{ display: 'flex', gap: '0.25rem' }}>
          {[['dashboard','Dashboard'],['transactions','Ledger'],['profile','Profile']].map(([v, label]) => (
            <button key={v} onClick={() => setView(v)} style={{
              padding: '0.45rem 1rem', borderRadius: '6px', border: 'none', cursor: 'pointer',
              fontSize: '0.85rem', fontWeight: view === v ? '600' : '500',
              background: view === v ? '#f1f5f9' : 'transparent',
              color: view === v ? '#0f2744' : '#64748b',
              transition: 'all 0.15s',
            }}>{label}</button>
          ))}
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {/* Bell */}
          <div style={{ position: 'relative' }}>
            <button onClick={() => setShowNotifications(!showNotifications)} style={{
              background: 'none', border: 'none', cursor: 'pointer', padding: '0.4rem',
              position: 'relative', display: 'flex', alignItems: 'center',
            }}>
              <Bell size={20} color="#64748b" />
              {notifications.length > 0 && (
                <span style={{
                  position: 'absolute', top: '2px', right: '2px',
                  background: 'var(--danger)', color: 'white', borderRadius: '50%',
                  width: '16px', height: '16px', fontSize: '0.65rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700',
                }}>{notifications.length}</span>
              )}
            </button>
            {showNotifications && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                width: '320px', background: 'white', border: '1px solid var(--border)',
                borderRadius: '12px', boxShadow: 'var(--shadow-lg)', zIndex: 200, overflow: 'hidden',
              }}>
                <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', fontWeight: '600', fontSize: '0.9rem', color: '#0f2744' }}>
                  Notifications
                </div>
                <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <p style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>No unread alerts.</p>
                  ) : notifications.map(n => (
                    <div key={n.id} style={{
                      padding: '0.85rem 1.25rem', borderBottom: '1px solid var(--border)',
                      display: 'flex', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'flex-start',
                    }}>
                      <span style={{ fontSize: '0.82rem', color: '#374151', lineHeight: 1.5 }}>{n.message}</span>
                      <button onClick={() => markAsRead(n.id)} style={{
                        background: 'none', border: 'none', color: 'var(--accent)',
                        cursor: 'pointer', fontSize: '0.75rem', fontWeight: '600', whiteSpace: 'nowrap',
                      }}>Dismiss</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User pill */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: '#f1f5f9', borderRadius: '999px', padding: '0.3rem 0.9rem 0.3rem 0.5rem',
          }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #0f2744, #00b4d8)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontSize: '0.75rem', fontWeight: '700',
            }}>
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <span style={{ fontSize: '0.84rem', fontWeight: '500', color: '#0f2744' }}>{user?.username}</span>
          </div>

          <button onClick={logout} className="btn btn-danger" style={{ padding: '0.45rem 1rem', fontSize: '0.84rem' }}>Logout</button>
        </div>
      </nav>

      {/* ── Page Body ── */}
      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        {view === 'profile' && <Profile />}
        {view === 'transactions' && <TransactionHistory />}
        {view === 'dashboard' && (
          <>
            {user?.role === 'ROLE_BORROWER' && <BorrowerDashboard />}
            {user?.role === 'ROLE_LENDER' && <LenderDashboard />}
            {user?.role === 'ROLE_ADMIN' && <AdminDashboard />}
            {user?.role === 'ROLE_ANALYST' && <AnalystDashboard />}
          </>
        )}
      </div>
    </div>
  );
};


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
