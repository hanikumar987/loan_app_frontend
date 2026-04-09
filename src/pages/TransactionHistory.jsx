import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { ArrowDownLeft, ArrowUpRight, Clock, History, LayoutPanelLeft } from 'lucide-react';

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await api.get('/transactions/history');
        setTransactions(res.data);
      } catch (err) {
        console.error("Failed to fetch transactions");
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: 'var(--text-muted)' }}>
      <Clock className="animate-spin" style={{ marginRight: '0.5rem' }} /> Loading Financial Records...
    </div>
  );

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.25rem', color: 'var(--primary)' }}>
            <History size={24} color="var(--accent)" /> Global Transaction Ledger
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Comprehensive history of all capital inflows and outflows associated with your account.
          </p>
        </div>
        <div style={{ background: '#f8fafc', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
           <LayoutPanelLeft size={16} color="var(--text-light)" />
           <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>{transactions.length} Total Records</span>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', background: '#f8fafc', borderRadius: '12px', border: '1px dotted var(--border)' }}>
          <Clock size={32} color="var(--text-light)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No financial transactions logged yet.</p>
        </div>
      ) : (
        <table className="glass-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Status</th>
              <th>Description</th>
              <th style={{ textAlign: 'right' }}>Amount ($)</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(t => (
              <tr key={t.id}>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  {new Date(t.timestamp).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                </td>
                <td>
                  <div style={{ 
                    display: 'flex', alignItems: 'center', gap: '0.4rem', 
                    color: t.type === 'CREDIT' ? '#059669' : '#dc2626',
                    background: t.type === 'CREDIT' ? '#d1fae5' : '#fee2e2',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '20px',
                    width: 'fit-content',
                    fontSize: '0.72rem',
                    fontWeight: '700'
                  }}>
                    {t.type === 'CREDIT' ? <ArrowDownLeft size={13} /> : <ArrowUpRight size={13} />}
                    {t.type}
                  </div>
                </td>
                <td style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>{t.description}</td>
                <td style={{ textAlign: 'right', fontWeight: '700', fontSize: '1rem', color: 'var(--primary)' }}>
                  {t.type === 'CREDIT' ? '+' : '-'}${t.amount?.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(0,180,216,0.05)', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
         <ShieldCheck size={18} color="var(--accent)" />
         <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
           All transactions are cryptographically signed and immutable for auditing purposes.
         </p>
      </div>
    </div>
  );
}
/* Use this for local scoped lucide icons */
const ShieldCheck = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>
  </svg>
)
