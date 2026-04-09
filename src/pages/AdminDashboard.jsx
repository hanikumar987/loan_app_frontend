import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, CheckCircle, XCircle, Trash2, Activity, ShieldCheck, UserPlus, FileText, Landmark } from 'lucide-react';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [globalLoans, setGlobalLoans] = useState([]);
  const [globalTransactions, setGlobalTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
    fetchStats();
    fetchSystemData();
  }, []);

  const fetchSystemData = async () => {
    try {
      const [lRes, tRes] = await Promise.all([
        api.get('/loans/all'),
        api.get('/admin/transactions')
      ]);
      setGlobalLoans(lRes.data);
      setGlobalTransactions(tRes.data);
    } catch (err) { console.error(err); }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get('/analyst/stats');
      setStats(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const approveUser = async (id) => {
    try {
      await api.put(`/admin/users/${id}/approve`);
      fetchUsers();
    } catch (err) {
      console.error("Error approving", err);
    }
  };

  const toggleBlock = async (id) => {
    try {
      await api.put(`/admin/users/${id}/block`);
      fetchUsers();
    } catch (err) { console.error("Error toggling block state", err); }
  };

  const deleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.delete(`/admin/users/${id}`);
        fetchUsers();
      } catch (err) {
        console.error("Error deleting", err);
      }
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: 'var(--text-muted)' }}>
      <Activity className="animate-spin" style={{ marginRight: '0.5rem' }} /> Loading Administrative Control Panel...
    </div>
  );

  const pendingLenders = users.filter(u => u.role === 'ROLE_LENDER' && !u.approved);
  const activeUsers = users.filter(u => u.approved || u.role !== 'ROLE_LENDER');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* ── Stats Overview ── */}
      {stats && (
        <div className="grid grid-cols-4">
          {[
            { label: 'Global Users', value: stats.totalUsers, icon: <Users size={20} />, color: 'var(--primary)' },
            { label: 'Platform Loans', value: stats.totalLoans, icon: <Landmark size={20} />, color: 'var(--accent)' },
            { label: 'Repayment Flow', value: `$${stats.totalRevenue?.toFixed(2)}`, icon: <Activity size={20} />, color: 'var(--success)' },
            { label: 'System Status', value: 'STABLE', icon: <ShieldCheck size={20} />, color: 'var(--primary)' },
          ].map((stat, i) => (
            <div key={i} className="glass-panel animate-fade-in" style={{ padding: '1.25rem', animationDelay: `${i * 0.1}s` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {stat.label}
                </p>
                <div style={{ color: stat.color, opacity: 0.8 }}>{stat.icon}</div>
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: '700', color: stat.color }}>{stat.value}</h3>
            </div>
          ))}
        </div>
      )}

      {/* ── Pending Approvals ── */}
      <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
          <UserPlus size={20} color="var(--accent)" /> Pending Lender Approvals
        </h2>
        {pendingLenders.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No pending lender registrations.</p>
        ) : (
          <table className="glass-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingLenders.map(u => (
                <tr key={u.id}>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-success" onClick={() => approveUser(u.id)} style={{ padding: '0.35rem 0.65rem' }}>
                        <CheckCircle size={15} /> Approve
                      </button>
                      <button className="btn btn-danger" onClick={() => deleteUser(u.id)} style={{ padding: '0.35rem 0.65rem' }}>
                        <XCircle size={15} /> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="grid grid-cols-2">
        {/* ── User Management ── */}
        <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
            <Users size={20} color="var(--accent)" /> User Directory
          </h2>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {activeUsers.map(u => (
                  <tr key={u.id}>
                    <td>{u.username}</td>
                    <td><span className="badge badge-info">{u.role.replace('ROLE_', '')}</span></td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`badge ${u.blocked ? 'badge-danger' : (u.approved ? 'badge-success' : 'badge-warning')}`}>
                        {u.blocked ? 'BLOCKED' : (u.approved ? 'ACTIVE' : 'PENDING')}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button className="btn btn-outline" onClick={() => toggleBlock(u.id)} style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
                          {u.blocked ? 'Enable' : 'Block'}
                        </button>
                        <button className="btn btn-danger" onClick={() => deleteUser(u.id)} style={{ padding: '0.25rem 0.5rem' }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Loan Activity ── */}
        <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
            <FileText size={20} color="var(--accent)" /> Global Loan Directory
          </h2>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <table className="glass-table">
              <thead>
                <tr>
                  <th>ID</th><th>Details</th><th>Volume</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {globalLoans.map(l => (
                  <tr key={l.id}>
                    <td style={{ color: 'var(--text-muted)' }}>#{l.id}</td>
                    <td>
                      <div style={{ fontSize: '0.85rem', fontWeight: '600' }}>{l.borrower?.username}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Lender: {l.lender?.username}</div>
                    </td>
                    <td style={{ fontWeight: '700', color: 'var(--primary)' }}>${l.amount}</td>
                    <td>
                      <span className={`badge ${l.status === 'APPROVED' ? 'badge-success' : 'badge-warning'}`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Transaction Logs ── */}
      <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
            <Activity size={20} color="var(--accent)" /> System Transaction Log
          </h2>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Timestamp</th><th>Initiator</th><th>Type</th><th>Principal</th>
                </tr>
              </thead>
              <tbody>
                {globalTransactions.map(t => (
                  <tr key={t.id}>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(t.timestamp).toLocaleString()}</td>
                    <td>{t.user?.username}</td>
                    <td>
                      <span className={`badge ${t.type === 'CREDIT' ? 'badge-success' : 'badge-danger'}`}>
                        {t.type}
                      </span>
                    </td>
                    <td style={{ fontWeight: '600' }}>${t.amount?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
      </div>
    </div>
  );
}
