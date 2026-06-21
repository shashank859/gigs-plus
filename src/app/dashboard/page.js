'use client';

import AppShell from '@/components/layout/AppShell';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useOrders } from '@/hooks/useOrders';
import { updateOrderStatus } from '@/lib/firestore';
import { ORDER_STATUS } from '@/lib/constants';

export default function WorkerDashboardPage() {
  const { user, profile } = useAuth();
  const { activeOrders, pastOrders, loading } = useOrders();

  // Categorize active orders
  const pendingRequests = activeOrders.filter(o => o.status === ORDER_STATUS.PENDING);
  const activeJobs = activeOrders.filter(o => o.status !== ORDER_STATUS.PENDING && o.status !== 'completed' && o.status !== 'cancelled');

  // Simple Mock Earnings Calculation
  const totalCompletedEarnings = pastOrders.reduce((sum, o) => sum + (o.serviceFee || 0), 0);
  const pendingPayments = activeOrders.reduce((sum, o) => sum + (o.serviceFee || 0), 0);

  const handleAccept = async (orderId) => {
    try {
      await updateOrderStatus(orderId, ORDER_STATUS.ACCEPTED, 'Worker accepted the job.');
    } catch (err) {
      console.error("Failed to accept order", err);
      alert("Failed to accept order. Please try again.");
    }
  };

  const handleDecline = async (orderId) => {
    try {
      await updateOrderStatus(orderId, 'cancelled', 'Worker declined the job.');
    } catch (err) {
      console.error("Failed to decline order", err);
      alert("Failed to decline order. Please try again.");
    }
  };

  if (!user || profile?.role !== 'worker') {
    return (
       <AppShell>
         <div className="px-4 md:px-10 py-6 max-w-5xl mx-auto text-center mt-20">
           <span className="material-symbols-outlined text-[64px] text-secondary mb-4">work</span>
           <h1 className="text-[28px] font-bold text-on-surface mb-2">Worker Dashboard</h1>
           <p className="text-secondary mb-6">You must be logged in as a Worker to view this page.</p>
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
      <div className="px-4 md:px-10 py-6 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-[28px] md:text-[32px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>
            Dashboard
          </h1>
          
          {/* Online Toggle */}
          <div className="bg-white rounded-full shadow-sm border border-surface-variant p-1.5 flex items-center">
            <div className="bg-emerald-500 text-white px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
              ONLINE
            </div>
            <button className="px-4 py-1.5 rounded-full text-sm font-semibold text-secondary hover:text-on-surface transition-colors">
              OFFLINE
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          
          {/* Earnings Summary Card */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-card border border-surface-variant p-6 md:p-8">
            <div className="flex justify-between items-center mb-8 border-b border-surface-variant pb-4">
              <h2 className="text-[20px] font-bold" style={{ fontFamily: 'var(--font-display)' }}>My Earnings</h2>
              <Link href="/earnings" className="text-secondary hover:text-primary transition-colors">
                <span className="material-symbols-outlined">leaderboard</span>
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-primary/5 rounded-xl p-5 border border-primary/10">
                <p className="text-[12px] font-bold text-secondary uppercase tracking-widest mb-2" style={{ fontFamily: 'var(--font-label)' }}>Lifetime Earnings</p>
                <p className="text-[24px] font-bold text-primary" style={{ fontFamily: 'var(--font-display)' }}>
                   {loading ? '...' : `₹${totalCompletedEarnings.toLocaleString()}`}
                </p>
              </div>
              <div className="bg-surface-container rounded-xl p-5">
                <p className="text-[12px] font-bold text-secondary uppercase tracking-widest mb-2" style={{ fontFamily: 'var(--font-label)' }}>Pending Payments</p>
                <p className="text-[24px] font-bold text-tertiary" style={{ fontFamily: 'var(--font-display)' }}>
                   {loading ? '...' : `₹${pendingPayments.toLocaleString()}`}
                </p>
              </div>
              <div className="bg-surface-container rounded-xl p-5">
                <p className="text-[12px] font-bold text-secondary uppercase tracking-widest mb-2" style={{ fontFamily: 'var(--font-label)' }}>Completed Jobs</p>
                <p className="text-[24px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>
                   {loading ? '...' : pastOrders.length}
                </p>
              </div>
            </div>
          </div>

          {/* Performance Card */}
          <div className="bg-white rounded-xl shadow-card border border-surface-variant p-6 md:p-8">
            <h2 className="text-[20px] font-bold mb-6 border-b border-surface-variant pb-4" style={{ fontFamily: 'var(--font-display)' }}>Performance</h2>
            
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[48px] font-bold text-primary leading-none" style={{ fontFamily: 'var(--font-display)' }}>4.8</span>
              <div>
                <div className="flex text-gold-rating mb-1">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0.5" }}>star_half</span>
                </div>
                <p className="text-[12px] text-secondary">Based on {pastOrders.length > 0 ? pastOrders.length : 'mock'} reviews</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="bg-primary/5 text-primary px-3 py-1 rounded-full text-xs font-bold border border-primary/10">Punctual</span>
              <span className="bg-primary/5 text-primary px-3 py-1 rounded-full text-xs font-bold border border-primary/10">Expert Work</span>
            </div>
          </div>
        </div>

        {/* Active & Incoming Jobs Section */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-[20px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>Active & Pending Jobs</h2>
          <Link href="/orders" className="text-primary font-bold hover:underline text-sm">View All</Link>
        </div>

        {loading ? (
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
              <div className="h-64 skeleton rounded-xl"></div>
              <div className="h-64 skeleton rounded-xl"></div>
           </div>
        ) : (
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
             
             {/* Incoming Requests */}
             {pendingRequests.map(req => (
                <div key={req.id} className="bg-white rounded-xl shadow-card border border-surface-variant p-6 relative">
                  <div className="absolute top-4 right-4 w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                  
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-full overflow-hidden bg-surface flex items-center justify-center font-bold text-[24px] text-primary border-2 border-primary">
                      {req.employerName?.charAt(0) || 'C'}
                    </div>
                    <div>
                      <span className="inline-block text-secondary text-[10px] font-bold uppercase tracking-wide mb-1" style={{ fontFamily: 'var(--font-label)' }}>Incoming Request</span>
                      <h3 className="text-[18px] font-bold text-on-surface leading-tight">{req.service?.name || req.service}</h3>
                      <p className="text-[14px] text-secondary">Date: {req.scheduledDate} at {req.scheduledTime}</p>
                    </div>
                  </div>

                  <p className="text-[14px] text-on-surface-variant italic mb-6 border-l-2 border-surface-dim pl-3">
                    Location: {req.address}
                  </p>

                  <div className="flex gap-4">
                    <button 
                      onClick={() => handleAccept(req.id)}
                      className="flex-1 bg-primary text-white py-3 rounded-lg font-bold shadow-sm hover:bg-primary-container transition-colors"
                    >
                      Accept
                    </button>
                    <button 
                      onClick={() => handleDecline(req.id)}
                      className="flex-1 bg-surface-container text-on-surface py-3 rounded-lg font-bold hover:bg-surface-container-high transition-colors"
                    >
                      Decline
                    </button>
                  </div>
                </div>
             ))}

             {/* Active Job Tracker */}
             {activeJobs.map(job => (
                <div key={job.id} className="bg-white rounded-xl shadow-card border-l-4 border-l-primary border-y border-r border-surface-variant p-6 flex flex-col justify-between relative overflow-hidden">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="inline-block bg-primary-fixed text-on-primary-fixed-variant text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide mb-3" style={{ fontFamily: 'var(--font-label)' }}>
                         {job.status?.replace('_', ' ')}
                      </span>
                      <h3 className="text-[18px] font-bold text-on-surface mb-1">{job.service?.name || job.service}</h3>
                      <p className="text-[14px] text-secondary">Date: {job.scheduledDate}</p>
                    </div>
                  </div>

                  <div className="flex gap-4 text-[14px] text-secondary mb-6 border-b border-surface-variant pb-4">
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">location_on</span>
                      {job.address}
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">payments</span>
                      ₹{job.serviceFee || job.totalAmount}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Link href={`/track/${job.id}`} className="flex-1 border border-primary text-primary text-center py-3.5 rounded-lg font-bold hover:bg-primary/5 transition-colors">
                      View Details
                    </Link>
                  </div>
                </div>
             ))}

             {activeOrders.length === 0 && (
                <div className="col-span-full bg-surface-container-low rounded-xl border border-dashed border-outline-variant p-10 text-center text-secondary">
                   No active or incoming jobs at the moment.
                </div>
             )}
           </div>
        )}

      </div>
    </AppShell>
  );
}
