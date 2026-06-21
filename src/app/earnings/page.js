'use client';

import AppShell from '@/components/layout/AppShell';
import { MOCK_TRANSACTIONS } from '@/lib/constants';
import { useAuth } from '@/context/AuthContext';
import { useOrders } from '@/hooks/useOrders';
import Link from 'next/link';

export default function EarningsPage() {
  const { user, profile } = useAuth();
  const { activeOrders, pastOrders, loading } = useOrders();

  // Simple Earnings Calculation
  const totalCompletedEarnings = pastOrders.reduce((sum, o) => sum + (o.serviceFee || o.amount || 0), 0);
  const pendingPayments = activeOrders.reduce((sum, o) => sum + (o.serviceFee || o.totalAmount || 0), 0);
  
  // For demo: assume 90% of completed earnings are withdrawable (after a mock 10% platform fee if not already accounted for)
  const withdrawableBalance = totalCompletedEarnings; 

  // Generate dynamic transactions from past orders, falling back to MOCK_TRANSACTIONS if none
  const transactions = pastOrders.length > 0 
    ? pastOrders.map(o => ({
        id: o.id,
        date: o.completedDate || new Date(o.updatedAt?.seconds * 1000).toLocaleDateString() || 'Recently',
        txnId: `TXN-${o.id.slice(0, 8).toUpperCase()}`,
        service: o.service?.name || o.service,
        client: o.employerName || 'Client',
        type: 'EARNING',
        grossAmount: o.totalAmount || o.amount || 0,
        fees: o.platformFee || 0,
        netAmount: o.serviceFee || o.amount || 0,
        status: 'Success'
      }))
    : MOCK_TRANSACTIONS;

  if (!user || profile?.role !== 'worker') {
    return (
       <AppShell>
         <div className="px-4 md:px-10 py-6 max-w-5xl mx-auto text-center mt-20">
           <span className="material-symbols-outlined text-[64px] text-secondary mb-4">account_balance_wallet</span>
           <h1 className="text-[28px] font-bold text-on-surface mb-2">Earnings</h1>
           <p className="text-secondary mb-6">You must be logged in as a Worker to view your earnings.</p>
           {!user && (
              <Link href="/login" className="bg-primary text-white px-6 py-3 rounded-full font-bold">
                Log In
              </Link>
           )}
         </div>
       </AppShell>
    );
  }

  return (
    <AppShell isWorkerView>
      <div className="px-4 md:px-10 py-6 max-w-5xl mx-auto">
        <h1 className="text-[28px] md:text-[32px] font-bold text-on-surface mb-6" style={{ fontFamily: 'var(--font-display)' }}>
          Earnings
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          
          {/* Main Balance Card */}
          <div className="lg:col-span-2 gradient-red rounded-xl shadow-card p-6 md:p-8 text-white relative overflow-hidden">
            <span className="material-symbols-outlined absolute -right-6 -bottom-6 text-[150px] opacity-10" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance_wallet</span>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-2">
                <p className="text-[12px] font-bold uppercase tracking-widest opacity-90" style={{ fontFamily: 'var(--font-label)' }}>
                  Withdrawable Balance
                </p>
                <span className="material-symbols-outlined opacity-90">account_balance_wallet</span>
              </div>
              <h2 className="text-[48px] md:text-[56px] font-bold leading-tight mb-8" style={{ fontFamily: 'var(--font-display)' }}>
                {loading ? '...' : `₹ ${withdrawableBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
              </h2>
              <div className="flex flex-wrap gap-4">
                <div className="bg-white/10 backdrop-blur rounded-full px-4 py-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">pending</span>
                  <span className="text-[14px] font-medium">Pending: ₹ {pendingPayments.toLocaleString('en-IN')}</span>
                </div>
                <div className="bg-white/10 backdrop-blur rounded-full px-4 py-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span>
                  <span className="text-[14px] font-medium">Lifetime: ₹ {totalCompletedEarnings.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Info Card */}
          <div className="bg-tertiary-fixed rounded-xl p-6 text-on-tertiary-fixed border border-tertiary-fixed-dim/30">
            <div className="flex items-start gap-3 mb-3">
              <span className="material-symbols-outlined text-tertiary">info</span>
              <h3 className="font-bold text-[18px]">Payout Schedule</h3>
            </div>
            <p className="text-[14px] leading-relaxed text-on-tertiary-fixed-variant">
              Earnings are typically cleared <strong className="font-bold">24 hours</strong> after job completion and client confirmation. Large transactions above ₹25,000 may take up to 48 hours for standard verification.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          
          {/* Withdraw Form */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-card border border-surface-variant p-6 md:p-8">
            <div className="flex justify-between items-center mb-6 border-b border-surface-variant pb-4">
              <h2 className="text-[20px] font-bold" style={{ fontFamily: 'var(--font-display)' }}>Withdraw Funds</h2>
              <button className="text-primary font-bold text-sm flex items-center gap-1 hover:underline">
                <span>Manage Accounts</span>
                <span className="material-symbols-outlined text-[16px]">settings</span>
              </button>
            </div>

            <div className="space-y-6">
              {/* Account Selection */}
              <div className="border-2 border-primary rounded-xl p-4 flex items-center justify-between bg-primary/5 cursor-pointer transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm text-primary">
                    <span className="material-symbols-outlined">account_balance</span>
                  </div>
                  <div>
                    <p className="font-bold text-[16px] text-on-surface">HDFC Bank Savings</p>
                    <p className="text-[14px] text-secondary">Ending in •••• 8842</p>
                  </div>
                </div>
                <div className="w-6 h-6 rounded-full border-4 border-primary bg-white"></div>
              </div>

              {/* Amount Input */}
              <div>
                <label className="block text-[10px] font-bold text-secondary uppercase tracking-wider mb-2" style={{ fontFamily: 'var(--font-label)' }}>Amount to Withdraw</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface font-bold text-[18px]">₹</span>
                  <input 
                    type="number" 
                    max={withdrawableBalance}
                    defaultValue={withdrawableBalance}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl pl-10 pr-4 py-4 text-[18px] font-bold text-on-surface focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  />
                </div>
              </div>

              <button className="w-full bg-primary text-white py-4 rounded-xl font-bold text-[16px] shadow-sm hover:bg-primary-container transition-all active:scale-95">
                Transfer to Bank
              </button>
              
              <p className="text-center text-[12px] text-secondary">Estimated arrival: Within 2 hours</p>
            </div>
          </div>

          {/* Stats & Wallet Info */}
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-xl shadow-card border border-surface-variant p-5">
                <p className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1" style={{ fontFamily: 'var(--font-label)' }}>Jobs Done</p>
                <p className="text-[28px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>{pastOrders.length}</p>
                <p className="text-[12px] text-primary font-medium mt-1">Lifetime</p>
              </div>
              <div className="bg-white rounded-xl shadow-card border border-surface-variant p-5">
                <p className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1" style={{ fontFamily: 'var(--font-label)' }}>Avg. Ticket</p>
                <p className="text-[28px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>
                   ₹ {pastOrders.length > 0 ? Math.round(totalCompletedEarnings / pastOrders.length).toLocaleString() : '0'}
                </p>
                <p className="text-[12px] text-secondary mt-1">Based on past</p>
              </div>
            </div>

            <div className="bg-surface-container-low border border-dashed border-outline-variant rounded-xl p-8 text-center">
              <div className="w-16 h-16 bg-white rounded-full mx-auto flex items-center justify-center shadow-sm mb-4">
                <span className="material-symbols-outlined text-primary text-[32px]">verified_user</span>
              </div>
              <h3 className="font-bold text-[16px] text-on-surface mb-2">Verified Pro Wallet</h3>
              <p className="text-[14px] text-secondary">Your funds are secured by GIGS+ Escrow protection systems.</p>
            </div>
          </div>

        </div>

        {/* Transaction History */}
        <div className="bg-white rounded-xl shadow-card border border-surface-variant overflow-hidden mb-12">
          <div className="p-6 border-b border-surface-variant flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-[20px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>Transaction History</h2>
              <p className="text-[14px] text-secondary mt-1">Showing records for the last 30 days</p>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 border border-outline-variant px-4 py-2 rounded-lg text-sm font-semibold hover:bg-surface-container transition-colors">
                <span className="material-symbols-outlined text-[18px]">filter_list</span>
                Filter
              </button>
              <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 border border-outline-variant px-4 py-2 rounded-lg text-sm font-semibold hover:bg-surface-container transition-colors">
                <span className="material-symbols-outlined text-[18px]">download</span>
                Export
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low">
                  <th className="px-6 py-4 text-[10px] font-bold text-secondary uppercase tracking-widest border-b border-surface-variant" style={{ fontFamily: 'var(--font-label)' }}>Date & ID</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-secondary uppercase tracking-widest border-b border-surface-variant" style={{ fontFamily: 'var(--font-label)' }}>Service/Reference</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-secondary uppercase tracking-widest border-b border-surface-variant" style={{ fontFamily: 'var(--font-label)' }}>Type</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-secondary uppercase tracking-widest border-b border-surface-variant" style={{ fontFamily: 'var(--font-label)' }}>Gross Amount</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-secondary uppercase tracking-widest border-b border-surface-variant" style={{ fontFamily: 'var(--font-label)' }}>Fees</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-secondary uppercase tracking-widest border-b border-surface-variant" style={{ fontFamily: 'var(--font-label)' }}>Net Amount</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-secondary uppercase tracking-widest border-b border-surface-variant" style={{ fontFamily: 'var(--font-label)' }}>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-variant">
                {transactions.map((txn) => (
                  <tr key={txn.id} className="hover:bg-surface-bright transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-on-surface">{txn.date}</p>
                      <p className="text-[12px] text-secondary">{txn.txnId}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-on-surface">{txn.service}</p>
                      <p className="text-[12px] text-secondary">{txn.type === 'WITHDRAWAL' ? txn.client : `Client: ${txn.client}`}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        txn.type === 'EARNING' ? 'bg-primary-fixed text-on-primary-fixed-variant' : 'bg-surface-container-high text-on-surface'
                      }`} style={{ fontFamily: 'var(--font-label)' }}>
                        {txn.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium">₹ {txn.grossAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    <td className="px-6 py-4">
                      {txn.fees > 0 ? (
                        <span className="text-primary">- ₹ {txn.fees?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                      ) : (
                        <span className="text-secondary">₹ 0.00</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-bold text-on-surface">₹ {txn.netAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${txn.status === 'Success' ? 'bg-primary' : 'bg-tertiary-container'}`}></div>
                        <span className="text-[12px] font-medium text-secondary">{txn.status}</span>
                      </div>
                    </td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                   <tr>
                     <td colSpan="7" className="px-6 py-8 text-center text-secondary">
                        No transactions found.
                     </td>
                   </tr>
                )}
              </tbody>
            </table>
          </div>
          
          <div className="p-4 bg-surface-bright border-t border-surface-variant text-center">
            <button className="text-primary font-bold text-sm hover:underline">View All Transactions</button>
          </div>
        </div>

      </div>
    </AppShell>
  );
}
