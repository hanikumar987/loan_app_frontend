import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { DollarSign, FileText, Activity, CreditCard } from 'lucide-react';

export default function BorrowerDashboard() {
  const [loans, setLoans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loanOffers, setLoanOffers] = useState([]);
  const [selectedLoanId, setSelectedLoanId] = useState(null);
  const [simulatePaymentId, setSimulatePaymentId] = useState(null);
  const [gatewayStep, setGatewayStep] = useState(null); // null | 'processing' | 'success' | 'fail'
  const [loanForm, setLoanForm] = useState({ amount: '', interestRate: '', durationMonths: '' });

  useEffect(() => {
    fetchLoans();
    fetchLoanOffers();
  }, []);

  const fetchLoanOffers = async () => {
    try {
      const res = await api.get('/offers/all');
      setLoanOffers(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchLoans = async () => {
    try {
      const res = await api.get('/loans/my-loans');
      setLoans(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchPayments = async (loanId) => {
    try {
      const res = await api.get(`/payments/loan/${loanId}`);
      setPayments(res.data);
    } catch (err) { console.error(err); }
  };

  const handleViewLoan = (loanId) => {
    setSelectedLoanId(loanId);
    fetchPayments(loanId);
  };

  const makePayment = async (loanId) => {
    setSimulatePaymentId(loanId);
    setGatewayStep('processing');

    // Step 1: Connecting
    await delay(1200);
    // Step 2: Verifying
    await delay(1200);
    // Step 3: Authorizing
    await delay(1000);

    try {
      const loan = loans.find(l => l.id === loanId);
      await api.post('/payments/make', { loanId, amount: loan.emiAmount });
      setGatewayStep('success');
      setTimeout(async () => {
        setGatewayStep(null);
        setSimulatePaymentId(null);
        await fetchLoans();
        await fetchPayments(loanId);
      }, 2000);
    } catch (err) {
      console.error(err);
      setGatewayStep('fail');
      setTimeout(() => { setGatewayStep(null); setSimulatePaymentId(null); }, 2500);
    }
  };

  const delay = (ms) => new Promise(res => setTimeout(res, ms));

  const applyForLoan = async (e) => {
    e.preventDefault();
    try {
      await api.post('/loans/apply', loanForm);
      setLoanForm({ amount: '', interestRate: '', durationMonths: '' });
      fetchLoans();
      alert('Application submitted successfully.');
    } catch (err) { console.error(err); }
  };

  // Derive selected loan details safely
  const activeLoan = loans.find(l => l.id === selectedLoanId) || null;
  const emi = activeLoan ? (parseFloat(activeLoan.emiAmount) || 0) : 0;
  const duration = activeLoan ? (parseInt(activeLoan.durationMonths) || 0) : 0;
  const principal = activeLoan ? (parseFloat(activeLoan.amount) || 0) : 0;
  const totalPayable = emi * duration;
  const totalInterest = Math.max(totalPayable - principal, 0);
  const paidAmount = payments
    .filter(p => p.status && (p.status === 'SUCCESS' || p.status.includes('SUCCESS')))
    .reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  const remainingBalance = Math.max(totalPayable - paidAmount, 0);
  const progressPct = totalPayable > 0 ? Math.min((paidAmount / totalPayable) * 100, 100).toFixed(1) : '0.0';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── Payment Gateway Overlay ── */}
      {gatewayStep && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(10,20,40,0.75)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, backdropFilter: 'blur(8px)',
        }}>
          <div style={{
            background: 'white', borderRadius: '20px', padding: '2.5rem 2rem',
            width: '380px', textAlign: 'center', boxShadow: '0 30px 80px rgba(0,0,0,0.4)',
          }}>
            {gatewayStep === 'processing' && (
              <>
                {/* Animated logo */}
                <div style={{ display: 'inline-flex', background: 'linear-gradient(135deg,#0f2744,#00b4d8)', borderRadius: '16px', padding: '1rem', marginBottom: '1.25rem' }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="3" width="8" height="5" rx="1" fill="white"/>
                    <rect x="3" y="10" width="8" height="11" rx="1" fill="white" opacity="0.6"/>
                    <rect x="13" y="3" width="8" height="11" rx="1" fill="white" opacity="0.8"/>
                    <rect x="13" y="16" width="8" height="5" rx="1" fill="white"/>
                  </svg>
                </div>
                <h3 style={{ fontWeight: '700', color: '#0f2744', fontSize: '1.15rem', margin: '0 0 0.25rem' }}>LoanFlow Pay</h3>
                <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0 0 2rem' }}>Secure Payment Gateway</p>

                {/* Steps */}
                {[
                  { label: 'Connecting to gateway', done: true },
                  { label: 'Verifying account', done: true },
                  { label: 'Authorizing transaction', done: false },
                ].map((step, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.85rem', textAlign: 'left' }}>
                    <div style={{
                      width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                      background: step.done ? '#d1fae5' : 'rgba(0,180,216,0.15)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {step.done
                        ? <span style={{ color: '#059669', fontSize: '0.85rem', fontWeight: 700 }}>✓</span>
                        : <div style={{ width: '14px', height: '14px', border: '2px solid #00b4d8', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />}
                    </div>
                    <span style={{ fontSize: '0.875rem', color: step.done ? '#374151' : '#00b4d8', fontWeight: step.done ? 400 : 600 }}>
                      {step.label}
                    </span>
                  </div>
                ))}

                <p style={{ marginTop: '1.5rem', fontSize: '0.78rem', color: '#94a3b8' }}>🔒 256-bit SSL encrypted</p>
              </>
            )}

            {gatewayStep === 'success' && (
              <>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
                <h3 style={{ fontWeight: '700', color: '#059669', fontSize: '1.25rem', margin: '0 0 0.5rem' }}>Payment Successful!</h3>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Your EMI has been processed and recorded.</p>
              </>
            )}

            {gatewayStep === 'fail' && (
              <>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>❌</div>
                <h3 style={{ fontWeight: '700', color: '#ef4444', fontSize: '1.25rem', margin: '0 0 0.5rem' }}>Payment Failed</h3>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Please retry or contact support.</p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Spinner keyframe */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Browse Loan Offers */}
      <div className="glass-panel animate-fade-in">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
          <FileText size={20} color="var(--accent)" /> Browse Available Loan Offers
        </h2>
        {loanOffers.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No loan offers broadcasted by Lenders yet.</p>
        ) : (
          <table className="glass-table">
            <thead>
              <tr>
                <th>Lender</th>
                <th>Available Amount</th>
                <th>Interest Rate</th>
                <th>Duration</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loanOffers.map(offer => (
                <tr key={offer.id}>
                  <td>{offer.lender?.username}</td>
                  <td>Up to ${offer.maxAmount}</td>
                  <td>{offer.interestRate}%</td>
                  <td>{offer.durationMonths} Months</td>
                  <td>
                    <button className="btn btn-primary" style={{ padding: '0.35rem 0.8rem', fontSize: '0.8rem' }}
                      onClick={() => setLoanForm({ amount: offer.maxAmount, interestRate: offer.interestRate, durationMonths: offer.durationMonths })}>
                      Select Terms
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Two-column grid */}
      <div className="grid grid-cols-2">
        {/* Apply Form */}
        <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
            <FileText size={20} color="var(--accent)" /> Apply for a Loan
          </h2>
          <form onSubmit={applyForLoan}>
            <div className="form-group">
              <label className="form-label">Amount Required ($)</label>
              <input type="number" className="form-input" value={loanForm.amount}
                onChange={e => setLoanForm({ ...loanForm, amount: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Proposed Interest Rate (%)</label>
              <input type="number" step="0.1" className="form-input" value={loanForm.interestRate}
                onChange={e => setLoanForm({ ...loanForm, interestRate: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Duration (Months)</label>
              <input type="number" className="form-input" value={loanForm.durationMonths}
                onChange={e => setLoanForm({ ...loanForm, durationMonths: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Application</button>
          </form>
        </div>

        {/* My Loans */}
        <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
            <Activity size={20} color="var(--warning)" /> My Loan Applications
          </h2>
          {loans.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No loan applications yet.</p>
          ) : (
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Amount</th>
                  <th>Rate</th>
                  <th>EMI</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loans.map(l => (
                  <tr key={l.id} style={{ background: selectedLoanId === l.id ? 'rgba(0,180,216,0.08)' : 'transparent' }}>
                    <td>${l.amount}</td>
                    <td>{l.interestRate}%</td>
                    <td>{l.emiAmount ? `$${l.emiAmount}` : 'Pending'}</td>
                    <td>
                      <span style={{
                        fontWeight: 600, fontSize: '0.78rem',
                        color: l.status === 'APPROVED' ? 'var(--success)' : l.status === 'REJECTED' ? 'var(--danger)' : 'var(--warning)'
                      }}>{l.status}</span>
                    </td>
                    <td>
                      <button className="btn btn-primary" style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
                        onClick={() => handleViewLoan(l.id)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Loan Detail Panel — renders below when a loan is selected */}
      {activeLoan && (
        <div className="glass-panel animate-fade-in">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--primary)' }}>
            <CreditCard size={20} color="var(--accent)" /> Loan Detail — #{activeLoan.id}
            <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 400 }}>
              Status: <strong style={{ color: activeLoan.status === 'APPROVED' ? 'var(--success)' : 'var(--warning)' }}>{activeLoan.status}</strong>
            </span>
          </h2>

          {/* Stats grid */}
          <div className="grid grid-cols-4" style={{ marginBottom: '1.5rem' }}>
            {[
              { label: 'Monthly EMI', value: emi > 0 ? `$${emi.toFixed(2)}` : 'Pending', color: 'var(--accent)' },
              { label: 'Total Payable', value: totalPayable > 0 ? `$${totalPayable.toFixed(2)}` : 'Pending', color: 'var(--primary)' },
              { label: 'Total Interest', value: totalInterest > 0 ? `$${totalInterest.toFixed(2)}` : 'Pending', color: 'var(--warning)' },
              { label: 'Remaining Balance', value: `$${remainingBalance.toFixed(2)}`, color: remainingBalance > 0 ? 'var(--danger)' : 'var(--success)' },
            ].map((stat, i) => (
              <div key={i} style={{ background: '#f8fafc', border: '1px solid var(--border)', borderRadius: '10px', padding: '1rem' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>{stat.label}</p>
                <p style={{ fontSize: '1.2rem', fontWeight: 700, color: stat.color }}>{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Progress bar */}
          {emi > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                <span>Repayment Progress</span>
                <span style={{ color: 'var(--success)', fontWeight: 600 }}>{progressPct}% Cleared</span>
              </div>
              <div style={{ width: '100%', height: '10px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: `${progressPct}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent), var(--success))', borderRadius: '999px', transition: 'width 0.5s ease' }} />
              </div>
            </div>
          )}

          {/* Pay button — only for APPROVED loans */}
          {activeLoan.status === 'APPROVED' && (
            <button className="btn btn-success"
              onClick={() => makePayment(activeLoan.id)}
              disabled={!!simulatePaymentId}
              style={{ width: '100%', padding: '0.85rem', fontSize: '0.95rem', marginBottom: '1.5rem',
                background: simulatePaymentId ? '#94a3b8' : 'var(--success)',
                cursor: simulatePaymentId ? 'not-allowed' : 'pointer' }}>
              💳 Pay Next Monthly EMI
            </button>
          )}

          {/* Payment history */}
          <h4 style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Payment History
          </h4>
          {payments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No payments recorded yet.</p>
          ) : (
            <table className="glass-table">
              <thead>
                <tr><th>Amount</th><th>Date</th><th>Status</th></tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.id}>
                    <td>${parseFloat(p.amount).toFixed(2)}</td>
                    <td>{new Date(p.paymentDate).toLocaleDateString()}</td>
                    <td style={{ color: p.status?.includes('LATE') ? 'var(--warning)' : 'var(--success)', fontWeight: 600 }}>{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
