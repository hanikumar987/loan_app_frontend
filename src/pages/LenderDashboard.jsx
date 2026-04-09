import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Briefcase, CheckSquare, XSquare, PieChart, Activity, TrendingUp, Search, Filter, PlusCircle, ShieldCheck, User, Landmark } from 'lucide-react';

export default function LenderDashboard() {
  const [loans, setLoans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedLoanId, setSelectedLoanId] = useState(null);
  
  const [offerForm, setOfferForm] = useState({ maxAmount: '', interestRate: '', durationMonths: '' });
  
  const [filters, setFilters] = useState({ search: '', status: 'ALL', minAmount: '' });
  const [aiAnalysis, setAiAnalysis] = useState({});

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const res = await api.get('/loans/all');
      setLoans(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchRepayments = async (loanId) => {
    try {
      const res = await api.get(`/payments/loan/${loanId}`);
      setPayments(res.data);
    } catch (err) { console.error(err); }
  };

  const approveLoan = async (id) => {
    try {
      await api.put(`/loans/${id}/approve`);
      fetchLoans();
    } catch (err) { console.error(err); }
  };

  const rejectLoan = async (id) => {
    try {
      await api.put(`/loans/${id}/reject`);
      fetchLoans();
    } catch (err) { console.error(err); }
  };

  const createOffer = async (e) => {
    e.preventDefault();
    try {
      await api.post('/offers/create', offerForm);
      setOfferForm({ maxAmount: '', interestRate: '', durationMonths: '' });
      alert("Loan Offer Successfully Broadcasted");
    } catch (err) { console.error(err); }
  };

  const runAIPrediction = async (loanId) => {
    try {
      const res = await api.get(`/risk/predict/${loanId}`);
      setAiAnalysis(prev => ({ ...prev, [loanId]: res.data }));
    } catch (err) { console.error("AI Evaluation failed", err); }
  };

  const filteredLoans = loans.filter(l => {
    const matchSearch = filters.search === '' || (l.borrower?.username?.toLowerCase() || '').includes(filters.search.toLowerCase()) || `User #${l.borrower?.id}`.toLowerCase().includes(filters.search.toLowerCase());
    const matchAmount = filters.minAmount === '' || l.amount >= parseFloat(filters.minAmount);
    const matchStatus = filters.status === 'ALL' || l.status === filters.status;
    return matchSearch && matchAmount && matchStatus;
  });

  const pendingLoans = filteredLoans.filter(l => l.status === 'PENDING');
  const fundedLoans = filteredLoans.filter(l => l.status === 'APPROVED');

  const totalCapitalDeployed = loans.filter(l => l.status === 'APPROVED').reduce((sum, l) => sum + l.amount, 0);
  const totalExpectedEarnings = loans.filter(l => l.status === 'APPROVED').reduce((sum, l) => sum + (l.emiAmount * l.durationMonths), 0);
  const totalNetProfit = totalExpectedEarnings - totalCapitalDeployed;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* ── Portfolio Overview ── */}
      <div className="grid grid-cols-3">
        {[
          { label: 'Active Capital', value: `$${totalCapitalDeployed.toFixed(2)}`, icon: <Landmark size={20} />, color: 'var(--primary)' },
          { label: 'Projected Revenue', value: `$${totalExpectedEarnings.toFixed(2)}`, icon: <Activity size={20} />, color: 'var(--accent)' },
          { label: 'Net Profit Margin', value: `+$${totalNetProfit.toFixed(2)}`, icon: <TrendingUp size={20} />, color: 'var(--success)' },
        ].map((stat, i) => (
          <div key={i} className="glass-panel animate-fade-in" style={{ padding: '1.25rem', animationDelay: `${i * 0.1}s`, textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase' }}>{stat.label}</p>
              <div style={{ color: stat.color }}>{stat.icon}</div>
            </div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: stat.color }}>{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2">
        {/* ── Broadcast Offer ── */}
        <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
            <PlusCircle size={20} color="var(--accent)" /> Broadcast New Loan Offer
          </h2>
          <form onSubmit={createOffer} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Min. Capital Available ($)</label>
                <input type="number" className="form-input" value={offerForm.maxAmount} onChange={e => setOfferForm({...offerForm, maxAmount: e.target.value})} required placeholder="e.g. 5000" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">APR Interest Rate (%)</label>
                <input type="number" step="0.1" className="form-input" value={offerForm.interestRate} onChange={e => setOfferForm({...offerForm, interestRate: e.target.value})} required placeholder="e.g. 8.5" />
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Maximum Duration (Months)</label>
              <input type="number" className="form-input" value={offerForm.durationMonths} onChange={e => setOfferForm({...offerForm, durationMonths: e.target.value})} required placeholder="e.g. 24" />
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem' }}>Broadcast Offer to Network</button>
          </form>
        </div>

        {/* ── Filters ── */}
        <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
            <Filter size={20} color="var(--accent)" /> Loan Explorer Filters
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <input type="text" className="form-input" placeholder="Search by Borrower Name or ID..." value={filters.search} onChange={e => setFilters({...filters, search: e.target.value})} style={{ paddingLeft: '2.5rem' }} />
              <Search size={18} color="var(--text-light)" style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '1rem' }}>
              <select className="form-select" value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})}>
                <option value="ALL">All Application Statuses</option>
                <option value="PENDING">Pending Review</option>
                <option value="APPROVED">Active Funded</option>
                <option value="REJECTED">Declined</option>
              </select>
              <input type="number" className="form-input" placeholder="Min Amt ($)" value={filters.minAmount} onChange={e => setFilters({...filters, minAmount: e.target.value})} />
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Showing {filteredLoans.length} of {loans.length} total applications.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2">
        {/* ── Pending Applications ── */}
        {['ALL', 'PENDING'].includes(filters.status) && (
          <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
              <Briefcase size={20} color="var(--accent)" /> Incoming Applications
            </h2>
            {pendingLoans.length === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No pending applications found.</p> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {pendingLoans.map(l => (
                  <div key={l.id} style={{ border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem', background: '#f8fafc' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                       <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700' }}>
                            {l.borrower?.username?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--primary)' }}>{l.borrower?.username}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Request ID: #{l.id}</div>
                          </div>
                       </div>
                       <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--primary)' }}>${l.amount}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{l.interestRate}% APR • {l.durationMonths}m</div>
                       </div>
                    </div>

                    {/* AI Scoring */}
                    {!aiAnalysis[l.id] ? (
                      <button className="btn btn-outline" onClick={() => runAIPrediction(l.id)} style={{ width: '100%', fontSize: '0.75rem', marginBottom: '0.75rem', height: '32px' }}>
                         <Activity size={14} /> Run AI Risk Evaluation
                      </button>
                    ) : (
                      <div style={{ 
                        fontSize: '0.75rem', marginBottom: '0.75rem', padding: '0.75rem', borderRadius: '8px', 
                        background: aiAnalysis[l.id].riskLevel === 'HIGH' ? '#fff1f2' : '#f0fdf4',
                        border: `1px solid ${aiAnalysis[l.id].riskLevel === 'HIGH' ? '#fecdd3' : '#bbf7d0'}`,
                        borderLeft: `4px solid ${aiAnalysis[l.id].riskLevel === 'HIGH' ? 'var(--danger)' : 'var(--success)'}`
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                           <span style={{ fontWeight: '700', color: aiAnalysis[l.id].riskLevel === 'HIGH' ? 'var(--danger)' : 'var(--success)' }}>
                              Risk: {aiAnalysis[l.id].riskLevel}
                           </span>
                           <span style={{ fontWeight: '700' }}>Credit: {aiAnalysis[l.id].creditScore}</span>
                        </div>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>{aiAnalysis[l.id].predictionMessage}</p>
                      </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <button className="btn btn-success" onClick={() => approveLoan(l.id)} style={{ fontSize: '0.8rem' }}>Fund Loan</button>
                      <button className="btn btn-danger" onClick={() => rejectLoan(l.id)} style={{ background: '#fee2e2', color: '#dc2626', fontSize: '0.8rem' }}>Decline</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Active Repayments ── */}
        {['ALL', 'APPROVED'].includes(filters.status) && (
          <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
              <PieChart size={20} color="var(--warning)" /> Performance Tracking
            </h2>
            {fundedLoans.length === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No funded loans currently active.</p> : (
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Loan</th><th>Principal</th><th>Monthly</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {fundedLoans.map(l => (
                    <tr key={l.id} style={{ background: selectedLoanId === l.id ? 'rgba(0,180,216,0.08)' : 'transparent' }}>
                      <td style={{ fontSize: '0.8rem' }}>#{l.id}<div style={{ fontSize: '0.7rem', color: 'var(--text-light)' }}>{l.borrower?.username}</div></td>
                      <td style={{ fontWeight: '600' }}>${l.amount}</td>
                      <td style={{ color: 'var(--accent)', fontWeight: '600' }}>${l.emiAmount}</td>
                      <td>
                        <button className="btn btn-primary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} 
                          onClick={() => { setSelectedLoanId(l.id); fetchRepayments(l.id); }}>
                          Ledger
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {selectedLoanId && (
              <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
                <h4 style={{ marginBottom: '1rem', color: 'var(--primary)', fontSize: '0.9rem', fontWeight: '700' }}>Repayment Receipts</h4>
                <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                  <table className="glass-table">
                    <thead>
                      <tr><th>Volume</th><th>Received On</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {payments.length === 0 ? (
                        <tr><td colSpan="3" style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>No payments recorded yet.</td></tr>
                      ) : payments.map(p => (
                        <tr key={p.id}>
                          <td style={{ fontWeight: '600' }}>${p.amount}</td>
                          <td style={{ fontSize: '0.8rem' }}>{new Date(p.paymentDate).toLocaleDateString()}</td>
                          <td>
                            <span className={`badge ${p.status === 'SUCCESS' ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.65rem' }}>
                              {p.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
