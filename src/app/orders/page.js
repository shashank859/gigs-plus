'use client';

import { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import { useOrders } from '@/hooks/useOrders';
import { useAuth } from '@/context/AuthContext';

export default function OrdersPage() {
  const { activeOrders, pastOrders, loading, error } = useOrders();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('active');

  if (!user) {
     return (
       <AppShell>
         <div className="px-4 md:px-10 py-6 max-w-5xl mx-auto text-center mt-20">
           <span className="material-symbols-outlined text-[64px] text-secondary mb-4">login</span>
           <h1 className="text-[28px] font-bold text-on-surface mb-2">Please log in</h1>
           <p className="text-secondary mb-6">You need to log in to view your orders.</p>
           <Link href="/login" className="bg-primary text-white px-6 py-3 rounded-full font-bold">
             Log In / Sign Up
           </Link>
         </div>
       </AppShell>
     )
  }

  return (
    <AppShell>
      <div className="px-4 md:px-10 py-6 max-w-5xl mx-auto">
        <h1 className="text-[28px] md:text-[32px] font-bold text-on-surface mb-6" style={{ fontFamily: 'var(--font-display)' }}>
          My Orders
        </h1>

        {/* Tab Navigation */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar mb-8 pb-2">
          <button 
            onClick={() => setActiveTab('active')}
            className={`px-5 py-2 rounded-full text-[14px] font-bold whitespace-nowrap shadow-sm cursor-pointer transition-all ${
              activeTab === 'active'
                ? 'bg-primary text-white'
                : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
            }`}
          >
            Active ({loading ? '...' : activeOrders.length})
          </button>
          <button 
            onClick={() => setActiveTab('past')}
            className={`px-5 py-2 rounded-full text-[14px] font-bold whitespace-nowrap shadow-sm cursor-pointer transition-all ${
              activeTab === 'past'
                ? 'bg-primary text-white'
                : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
            }`}
          >
            Past Orders ({loading ? '...' : pastOrders.length})
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-error-container/30 border border-error/20">
            <p className="text-[14px] text-error font-medium">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
             <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
             {activeOrders.length === 0 && pastOrders.length === 0 ? (
                <div className="text-center py-16 bg-surface-container-low rounded-xl border border-dashed border-outline-variant">
                   <span className="material-symbols-outlined text-[48px] text-secondary mb-4">receipt_long</span>
                   <h3 className="text-[20px] font-bold text-on-surface mb-2">No orders yet</h3>
                   <p className="text-secondary mb-6">When you hire professionals, your active and past orders will appear here.</p>
                   <Link href="/search" className="border border-primary text-primary px-6 py-2 rounded-full font-bold hover:bg-primary/5 transition-colors">
                      Browse Professionals
                   </Link>
                </div>
             ) : (
                <>
                   {activeTab === 'active' && (
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12 animate-fade-in-up">
                       {/* Active Orders */}
                       {activeOrders.map(order => (
                         <div key={order.id} className="bg-white rounded-xl shadow-card border border-surface-variant overflow-hidden flex flex-col sm:flex-row">
                           <div className="sm:w-2/5 h-48 sm:h-auto relative bg-surface-variant">
                             {order.imageURL ? (
                                <img src={order.imageURL} alt={order.service?.name || order.service} className="w-full h-full object-cover" />
                             ) : (
                                <div className="w-full h-full flex items-center justify-center bg-surface-container-high">
                                   <span className="material-symbols-outlined text-[48px] text-secondary">handyman</span>
                                </div>
                             )}
                             <div className="absolute top-3 left-3">
                               <Badge type="premium">VERIFIED PRO</Badge>
                             </div>
                           </div>
                           <div className="p-5 flex-1 flex flex-col justify-between">
                             <div>
                               <div className="flex justify-between items-start mb-2">
                                 <Badge type={order.status === 'on_the_way' ? 'available' : 'scheduled'}>
                                   {order.status === 'on_the_way' ? 'ON THE WAY' : (order.status?.toUpperCase() || 'SCHEDULED')}
                                 </Badge>
                                 <span className="font-bold text-[18px] text-primary" style={{ fontFamily: 'var(--font-display)' }}>
                                   ₹{order.totalAmount?.toLocaleString() || order.amount?.toLocaleString()}
                                 </span>
                               </div>
                               <h3 className="text-[18px] font-bold text-on-surface leading-tight mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                                 {order.service?.name || order.service}
                               </h3>
                               <div className="flex items-center gap-2 text-sm text-secondary mb-4">
                                 <span className="material-symbols-outlined text-[16px]">calendar_month</span>
                                 <span>{order.scheduledDate}, {order.scheduledTime}</span>
                               </div>
                               
                               <div className="flex items-center gap-3 mb-4">
                                 <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-surface-container">
                                   {order.workerPhoto ? (
                                      <img src={order.workerPhoto} alt={order.workerName} className="w-full h-full object-cover" />
                                   ) : (
                                      <span className="font-bold text-secondary text-sm">{order.workerName?.charAt(0) || 'P'}</span>
                                   )}
                                 </div>
                                 <div>
                                   <p className="text-[12px] font-bold text-on-surface leading-none">{order.workerName}</p>
                                   <div className="flex items-center gap-1 text-[10px] text-tertiary mt-1">
                                     <span className="material-symbols-outlined text-[10px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                     <span>{order.workerRating || '4.8'} ({order.workerReviewCount || '10'} reviews)</span>
                                   </div>
                                 </div>
                               </div>
                             </div>

                             <div className="flex gap-3">
                               <Link 
                                 href={`/track/${order.id}`}
                                 className="flex-1 bg-primary text-white text-center py-2 rounded-lg font-bold text-sm hover:bg-primary-container transition-colors flex items-center justify-center gap-2"
                               >
                                 <span className="material-symbols-outlined text-[18px]">local_shipping</span>
                                 Track
                               </Link>
                               <Link 
                                 href={`/chat/${order.id}`}
                                 className="w-12 border border-outline-variant flex items-center justify-center rounded-lg hover:bg-surface-container text-on-surface transition-colors"
                               >
                                 <span className="material-symbols-outlined text-[18px]">chat_bubble</span>
                               </Link>
                             </div>
                           </div>
                         </div>
                       ))}
                       {activeOrders.length === 0 && (
                          <div className="col-span-full py-16 text-center text-secondary bg-surface-container-low rounded-xl border border-dashed border-outline-variant">
                             No active orders at the moment.
                          </div>
                       )}
                     </div>
                   )}

                   {activeTab === 'past' && (
                      <div className="space-y-4 animate-fade-in-up">
                        {pastOrders.map(order => (
                          <div key={order.id} className="bg-white rounded-xl shadow-sm border border-surface-variant p-4 flex flex-col sm:flex-row items-center gap-4 hover:border-primary transition-colors cursor-pointer group">
                            <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 hidden sm:block bg-surface-variant">
                              {order.imageURL ? (
                                 <img src={order.imageURL} alt={order.service?.name || order.service} className="w-full h-full object-cover" />
                              ) : (
                                 <div className="w-full h-full flex items-center justify-center text-secondary">
                                    <span className="material-symbols-outlined">check_circle</span>
                                 </div>
                              )}
                            </div>
                            <div className="flex-1 text-center sm:text-left">
                              <h3 className="font-bold text-[16px] text-on-surface group-hover:text-primary transition-colors">
                                {order.service?.name || order.service}
                              </h3>
                              <p className="text-[12px] text-secondary mt-1">
                                Completed on {order.completedDate || new Date(order.updatedAt?.seconds * 1000).toLocaleDateString() || 'Recently'} • Paid via {order.paymentMethod || 'Razorpay'}
                              </p>
                            </div>
                            <div className="flex flex-col sm:items-end w-full sm:w-auto gap-3">
                              <div className="flex items-center justify-between sm:justify-end gap-6 w-full">
                                <div className="text-left sm:text-right">
                                  <p className="font-bold text-primary text-[18px]">₹{order.amount?.toLocaleString() || order.totalAmount?.toLocaleString()}</p>
                                  <div className="flex items-center gap-1 text-[10px] text-gold-rating mt-0.5 justify-start sm:justify-end">
                                    <span className="font-bold">RATED {order.rating?.toFixed(1) || '5.0'}</span>
                                    <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                  </div>
                                </div>
                                <button className="border border-primary text-primary px-4 py-1.5 rounded-full text-sm font-bold hover:bg-primary/5 transition-colors">
                                  Rebook
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                        {pastOrders.length === 0 && (
                           <div className="py-16 text-center text-secondary bg-surface-container-low rounded-xl border border-dashed border-outline-variant">
                              No past orders.
                           </div>
                        )}
                      </div>
                   )}
                </>
             )}
          </>
        )}
      </div>
    </AppShell>
  );
}
