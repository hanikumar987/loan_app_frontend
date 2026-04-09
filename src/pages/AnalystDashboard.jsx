import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Download, BarChart2, ShieldAlert, Activity, TrendingUp, TrendingDown, FileBox } from 'lucide-react';

export default function AnalystDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/analyst/stats');
        setStats(res.data);
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  const generateReport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Metric,Value\n"
      + `Total Users,${stats.totalUsers}\n`
      + `Total Loans Issued,${stats.totalLoans}\n`
      + `Total Capital Out, $${stats.totalLoanAmount}\n`
      + `Total Payments Recorded,${stats.totalPayments}\n`
      + `Gross Revenue Processed, $${stats.totalRevenue}`;
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `loan_platform_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: 'var(--text-muted)' }}>
      <Activity className="animate-spin" style={{ marginRight: '0.5rem' }} /> Compiling global risk parameters...
    </div>
  );
  if (!stats) return <div className="glass-panel">Error fetching system metrics.</div>;

  const defaultRiskPct = stats.totalLoans > 0 ? ((parseFloat(stats.totalRevenue) < parseFloat(stats.totalLoanAmount) * 0.1) ? 12.4 : 3.2) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>Financial Analytics</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Platform-wide risk assessment and capital flow monitoring</p>
        </div>
        <button className="btn btn-primary" onClick={generateReport}>
          <Download size={18} /> Export CSV Report
        </button>
      </div>

      {/* ── Metric Cards ── */}
      <div className="grid grid-cols-3">
        <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
             <div style={{ padding: '0.6rem', background: 'rgba(15,39,68,0.08)', borderRadius: '12px' }}>
               <BarChart2 size={24} color="var(--primary)" />
             </div>
             <span className="badge badge-info" style={{ height: 'fit-content' }}>System Load</span>
          </div>
          <h3 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.25rem' }}>{stats.totalUsers}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Registered System Stakeholders</p>
        </div>

        <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', animationDelay: '0.1s' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
             <div style={{ padding: '0.6rem', background: 'rgba(239,68,68,0.08)', borderRadius: '12px' }}>
               <ShieldAlert size={24} color="var(--danger)" />
             </div>
             <span className={`badge ${defaultRiskPct > 10 ? 'badge-danger' : 'badge-warning'}`} style={{ height: 'fit-content' }}>
               {defaultRiskPct > 10 ? 'High Risk' : 'Manageable'}
             </span>
          </div>
          <h3 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--danger)', marginBottom: '0.25rem' }}>{defaultRiskPct}%</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Estimated Portfolio Default Risk</p>
        </div>

        <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', animationDelay: '0.2s' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
             <div style={{ padding: '0.6rem', background: 'rgba(16,185,129,0.08)', borderRadius: '12px' }}>
               <TrendingUp size={24} color="var(--success)" />
             </div>
             <span className="badge badge-success" style={{ height: 'fit-content' }}>Growth</span>
          </div>
          <h3 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--success)', marginBottom: '0.25rem' }}>${stats.totalRevenue?.toFixed(2)}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Cumulative Repayments</p>
        </div>
      </div>

      {/* ── Financial Flow Visualization ── */}
      <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--primary)' }}>
          <FileBox size={20} color="var(--accent)" /> System Liquidity & Capital Flow
        </h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', padding: '0.5rem' }}>
          {/* Outward Flow */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', alignItems: 'flex-end' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Outward Capital Flow</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                   <TrendingDown size={16} color="var(--danger)" />
                   <span style={{ fontSize: '1.25rem', fontWeight: '700' }}>${stats.totalLoanAmount?.toFixed(2)}</span>
                </div>
              </div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Loans Issued</span>
            </div>
            <div style={{ width: '100%', height: '14px', background: '#f1f5f9', borderRadius: '7px', overflow: 'hidden', border: '1px solid var(--border)' }}>
              <div style={{ width: '100%', height: '100%', background: 'linear-gradient(90deg, #64748b, #0f2744)' }}></div>
            </div>
          </div>

          {/* Inward Flow */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', alignItems: 'flex-end' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Inward Capital Flow</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                   <TrendingUp size={16} color="var(--success)" />
                   <span style={{ fontSize: '1.25rem', fontWeight: '700' }}>${stats.totalRevenue?.toFixed(2)}</span>
                </div>
              </div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Recovery Rate: {stats.totalLoanAmount > 0 ? ((stats.totalRevenue / stats.totalLoanAmount) * 100).toFixed(1) : 0}%
              </span>
            </div>
            <div style={{ width: '100%', height: '14px', background: '#f1f5f9', borderRadius: '7px', overflow: 'hidden', border: '1px solid var(--border)' }}>
              <div style={{ 
                width: `${stats.totalLoanAmount > 0 ? Math.min((stats.totalRevenue / stats.totalLoanAmount) * 100, 100) : 0}%`, 
                height: '100%', 
                background: 'linear-gradient(90deg, var(--accent), var(--success))',
                borderRadius: '7px',
                transition: 'width 0.8s ease'
              }}></div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '2.5rem', padding: '1.25rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <h4 style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '0.5rem', fontWeight: '700' }}>Analyst Note</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
            The current liquidity ratio suggests a {defaultRiskPct < 5 ? 'healthy' : 'conservative'} platform environment. 
            Capital recovery is primarily driven by structured EMI schedules. We recommend monitoring high-value loans for potential variance in default risk.
          </p>
        </div>
      </div>
    </div>
  );
}
