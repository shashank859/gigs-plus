'use client';

import { use } from 'react';
import AppShell from '@/components/layout/AppShell';
import StarRating from '@/components/ui/StarRating';
import Badge from '@/components/ui/Badge';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { useWorker } from '@/hooks/useWorker';

export default function WorkerProfilePage({ params }) {
  // In Next.js App Router, params is a Promise when accessed in Client Components
  const resolvedParams = use(params);
  const { worker, reviews, loading, error } = useWorker(resolvedParams.id);

  if (!loading && !worker) {
    notFound();
  }

  if (loading) {
     return (
        <AppShell hideTopBar>
           <div className="flex h-screen items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-secondary text-sm">Loading profile...</p>
              </div>
           </div>
        </AppShell>
     )
  }

  return (
    <AppShell hideTopBar>
      {/* Custom Header for Profile */}
      <header className="sticky top-0 w-full z-40 glass-header flex justify-between items-center h-20 px-4 md:px-10 border-b border-surface-variant">
        <div className="flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-secondary-container/50 rounded-full transition-colors">
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
          <h1 className="text-[20px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>
            Worker Profile
          </h1>
        </div>
        <div className="flex items-center gap-2 text-primary font-bold">
          <span className="material-symbols-outlined">location_on</span>
          <span className="text-[12px] font-semibold uppercase tracking-wide hidden sm:block" style={{ fontFamily: 'var(--font-label)' }}>
            Hiring in: {worker.locationName || 'Nagpur'}
          </span>
        </div>
      </header>

      {/* Hero Image */}
      <div className="w-full h-48 md:h-64 overflow-hidden relative">
        <img 
          src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=2069&auto=format&fit=crop" 
          alt="Tools background" 
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
      </div>

      <div className="px-4 md:px-10 -mt-16 relative z-10 max-w-6xl mx-auto">
        {/* Profile Card Header */}
        <div className="bg-white rounded-xl shadow-card p-6 mb-6 flex flex-col md:flex-row gap-6 items-start md:items-center">
          <div className="relative">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-white overflow-hidden shadow-sm bg-surface flex-shrink-0">
              {worker.photoURL ? (
                 <img src={worker.photoURL} alt={worker.name} className="w-full h-full object-cover" />
              ) : (
                 <div className="w-full h-full bg-primary flex items-center justify-center text-on-primary font-bold text-[40px]">
                    {worker.name?.charAt(0).toUpperCase()}
                 </div>
              )}
            </div>
            {worker.isAvailable && (
              <div className="absolute bottom-1 right-1 w-6 h-6 bg-emerald-500 rounded-full border-4 border-white"></div>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-1">
              <h1 className="text-[24px] md:text-[32px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>
                {worker.name}
              </h1>
              {worker.isAvailable && <Badge type="available">Available Now</Badge>}
            </div>
            
            <p className="text-[18px] text-on-surface-variant mb-2" style={{ fontFamily: 'var(--font-body)' }}>
              {(worker.category || '').charAt(0).toUpperCase() + (worker.category || '').slice(1)} • {worker.experience} Experience
            </p>
            
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <StarRating rating={worker.rating} showCount count={worker.reviewCount} />
              
              {worker.isVerified && (
                <div className="flex items-center gap-1 text-primary font-semibold">
                  <span className="material-symbols-outlined text-sm">verified</span>
                  <span>Verified Pro</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="w-full md:w-auto">
            <Link 
              href={`/hire/${worker.id}`}
              className="block w-full text-center bg-primary text-white px-8 py-3 rounded-lg font-bold hover:bg-primary-container transition-colors shadow-sm"
            >
              Hire {worker.name.split(' ')[0]}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content: Services & Reviews */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Services & Rates */}
            <div className="bg-white rounded-xl shadow-card p-6">
              <div className="flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-primary">bolt</span>
                <h2 className="text-[20px] font-bold" style={{ fontFamily: 'var(--font-display)' }}>Services & Rates</h2>
              </div>
              
              <div className="space-y-4">
                {(worker.services || []).map((service, idx) => (
                  <div key={idx} className="border border-outline-variant rounded-lg p-4 flex justify-between items-start hover:border-primary transition-colors cursor-pointer group">
                    <div>
                      <h3 className="font-bold text-on-surface group-hover:text-primary transition-colors">{service.name}</h3>
                      <p className="text-sm text-secondary mt-1">{service.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[20px] font-bold text-primary" style={{ fontFamily: 'var(--font-display)' }}>₹{service.price}</p>
                      <p className="text-[12px] text-secondary mt-0.5">{service.unit}</p>
                    </div>
                  </div>
                ))}
                {(!worker.services || worker.services.length === 0) && (
                   <p className="text-secondary text-sm text-center py-4">No services listed yet.</p>
                )}
              </div>
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-xl shadow-card p-6">
              <div className="flex justify-between items-center mb-6 border-b border-surface-variant pb-4">
                <h2 className="text-[20px] font-bold" style={{ fontFamily: 'var(--font-display)' }}>Reviews ({worker.reviewCount})</h2>
                <div className="flex items-center gap-1 text-primary">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star_half</span>
                  <span className="font-bold">{worker.rating}</span>
                </div>
              </div>

              <div className="space-y-6">
                {reviews.map(review => (
                  <div key={review.id} className="border-b border-surface-variant pb-6 last:border-0 last:pb-0">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center font-bold text-secondary">
                          {review.authorInitials || review.authorName?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-on-surface">{review.authorName || 'User'}</p>
                          <p className="text-xs text-secondary">{review.date || 'Recently'}</p>
                        </div>
                      </div>
                      <StarRating rating={review.rating} size="sm" />
                    </div>
                    <p className="text-secondary text-sm leading-relaxed">{review.text}</p>
                  </div>
                ))}
                
                {reviews.length === 0 && (
                   <p className="text-secondary text-sm text-center py-4">No reviews yet.</p>
                )}
                
                {reviews.length > 0 && (
                   <button className="w-full text-primary font-bold text-sm py-2 hover:bg-primary/5 rounded-lg transition-colors mt-2">
                     View All {worker.reviewCount} Reviews
                   </button>
                )}
              </div>
            </div>

          </div>

          {/* Sidebar: Summary & Expertise */}
          <div className="space-y-6">
            
            {/* Summary */}
            <div className="bg-white rounded-xl shadow-card p-6">
              <h2 className="text-[20px] font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>Summary</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-secondary">Completion Rate</span>
                  <span className="font-bold">{worker.completionRate || 0}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-secondary">Response Time</span>
                  <span className="font-bold">{worker.responseTime || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-secondary">Jobs Completed</span>
                  <span className="font-bold">{worker.completedJobs || 0}+</span>
                </div>
              </div>

              <div className="space-y-3">
                <Link 
                  href={`/hire/${worker.id}`}
                  className="block w-full text-center bg-primary text-white py-3 rounded-lg font-bold hover:bg-primary-container transition-colors shadow-sm"
                >
                  Hire {worker.name.split(' ')[0]}
                </Link>
                <button className="w-full text-center border border-outline-variant py-3 rounded-lg font-bold text-on-surface hover:bg-surface-container transition-colors">
                  Chat with {worker.name.split(' ')[0]}
                </button>
              </div>
            </div>

            {/* Core Expertise */}
            <div className="bg-white rounded-xl shadow-card p-6">
              <h2 className="text-[20px] font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>Core Expertise</h2>
              <div className="flex flex-wrap gap-2">
                {(worker.expertise || []).map((skill, idx) => (
                  <span 
                    key={idx} 
                    className="bg-primary-fixed text-on-primary-fixed-variant px-3 py-1.5 rounded-full text-xs font-semibold"
                  >
                    {skill}
                  </span>
                ))}
                {(!worker.expertise || worker.expertise.length === 0) && (
                   <span className="text-secondary text-sm">General Handyman</span>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </AppShell>
  );
}
