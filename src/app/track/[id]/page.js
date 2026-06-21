'use client';

import { use } from 'react';
import AppShell from '@/components/layout/AppShell';
import StatusTimeline from '@/components/ui/StatusTimeline';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { useOrder } from '@/hooks/useOrder';

export default function TrackOrderPage({ params }) {
  const resolvedParams = use(params);
  const { order, loading, error } = useOrder(resolvedParams.id);

  if (loading) {
     return (
        <AppShell hideTopBar>
           <div className="flex h-screen items-center justify-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
           </div>
        </AppShell>
     )
  }

  if (!loading && !order) {
    notFound();
  }

  return (
    <AppShell hideTopBar>
      <header className="sticky top-0 w-full z-40 bg-surface flex justify-between items-center h-20 px-4 md:px-10 border-b border-surface-variant shadow-sm">
        <Link href="/orders" className="p-2 hover:bg-secondary-container/50 rounded-full transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <div className="text-center">
          <p className="text-[12px] font-bold text-secondary tracking-widest uppercase" style={{ fontFamily: 'var(--font-label)' }}>Tracking Job</p>
          <h1 className="text-[20px] font-bold text-primary" style={{ fontFamily: 'var(--font-display)' }}>#{order.id.slice(0, 8).toUpperCase()}-A</h1>
        </div>
        <button className="p-2 hover:bg-secondary-container/50 rounded-full transition-colors">
          <span className="material-symbols-outlined">help_outline</span>
        </button>
      </header>

      <div className="relative">
        {/* Map Placeholder */}
        <div className="w-full h-[45vh] bg-surface-variant relative overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2074&auto=format&fit=crop" 
            alt="Map showing route" 
            className="w-full h-full object-cover opacity-60 mix-blend-multiply"
          />
          
          {/* Floating Worker Card on Map */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-white rounded-xl shadow-modal p-4 flex items-center justify-between z-10 animate-fade-in-up">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-full border-2 border-primary overflow-hidden flex items-center justify-center bg-surface">
                  {order.workerPhoto ? (
                    <img src={order.workerPhoto} alt={order.workerName} className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-bold text-[24px] text-primary">{order.workerName?.charAt(0)}</span>
                  )}
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 whitespace-nowrap border border-white">
                  <span>{order.workerRating || '4.8'}</span>
                  <span className="material-symbols-outlined text-[10px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                </div>
              </div>
              <div>
                <p className="font-bold text-[16px]" style={{ fontFamily: 'var(--font-display)' }}>{order.workerName}</p>
                <p className="text-[12px] text-secondary">Expert {order.service?.name ? order.service.name.split(' ')[0] : 'Pro'} • {order.workerReviewCount || 10}+ Jobs</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-primary">ETA 12 mins</p>
            </div>
          </div>
        </div>

        {/* Status Sheet */}
        <div className="bg-white rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] relative -mt-6 z-20 min-h-[50vh]">
          <div className="w-12 h-1.5 bg-surface-dim rounded-full mx-auto mt-4 mb-6"></div>
          
          <div className="px-6 md:px-10 max-w-3xl mx-auto pb-32">
            <h2 className="text-[28px] font-bold mb-1" style={{ fontFamily: 'var(--font-display)' }}>{order.workerName?.split(' ')[0] || 'Pro'} is on the way</h2>
            <p className="text-secondary mb-8 text-[16px]">Expected arrival at {order.scheduledTime || '2:45 PM'}</p>
            
            <StatusTimeline timeline={order.timeline || []} />

            <div className="mt-8 bg-surface rounded-xl border border-surface-variant p-4 flex justify-between items-center">
              <div>
                <p className="text-[10px] font-semibold text-secondary uppercase mb-1" style={{ fontFamily: 'var(--font-label)' }}>Service Summary</p>
                <p className="font-bold text-[16px]">{order.service?.name || order.service}</p>
              </div>
              <p className="font-bold text-primary text-[18px]">₹{order.totalAmount?.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Fixed Action Buttons */}
        <div className="fixed bottom-0 w-full bg-white border-t border-surface-variant p-4 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <div className="max-w-3xl mx-auto flex gap-4">
            <Link 
              href={`/chat/${order.id}`}
              className="flex-1 flex items-center justify-center gap-2 bg-surface text-on-surface border border-surface-variant py-3.5 rounded-lg font-bold hover:bg-surface-container transition-colors"
            >
              <span className="material-symbols-outlined">chat_bubble</span>
              <span>Chat</span>
            </Link>
            <button className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-3.5 rounded-lg font-bold hover:bg-primary-container transition-colors shadow-sm">
              <span className="material-symbols-outlined">call</span>
              <span>Call Pro</span>
            </button>
          </div>
        </div>

      </div>
    </AppShell>
  );
}
