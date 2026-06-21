'use client';

import { useState, useMemo, Suspense } from 'react';
import AppShell from '@/components/layout/AppShell';
import WorkerCard from '@/components/cards/WorkerCard';
import { CATEGORIES } from '@/lib/constants';
import { useWorkers } from '@/hooks/useWorkers';
import { useSearchParams } from 'next/navigation';

function SearchPageContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams?.get('category') || '';
  const initialSort = searchParams?.get('sort') || 'rating';

  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState(initialSort);
  const [minRating, setMinRating] = useState(0);
  
  const filters = useMemo(() => ({
    category,
    sortBy,
    minRating,
    limitCount: 50
  }), [category, sortBy, minRating]);

  const { workers, loading, error } = useWorkers(filters);

  // Derive title from category
  const categoryName = category ? CATEGORIES.find(c => c.id === category)?.name : 'Professionals';
  const displayTitle = categoryName ? `${categoryName}s near you` : 'Professionals near you';

  return (
    <div className="flex h-[calc(100vh-80px)] overflow-hidden">
      {/* Filters Sidebar (Desktop) */}
      <aside className="w-[300px] border-r border-surface-variant overflow-y-auto bg-surface hidden lg:block h-full p-6 no-scrollbar">
        <div className="flex items-center gap-2 mb-8">
          <span className="material-symbols-outlined text-[24px]">tune</span>
          <h2 className="text-[20px] font-bold" style={{ fontFamily: 'var(--font-display)' }}>Filters</h2>
        </div>

        <div className="space-y-8">
           {/* Category */}
           <div>
            <p className="text-[14px] text-secondary mb-3">Category</p>
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg p-3 text-[14px] focus:ring-2 focus:ring-primary outline-none appearance-none cursor-pointer"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div>
            <p className="text-[14px] text-secondary mb-3">Sort By</p>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg p-3 text-[14px] focus:ring-2 focus:ring-primary outline-none appearance-none cursor-pointer"
            >
              <option value="rating">Rating: High to Low</option>
              <option value="price">Price: Low to High</option>
            </select>
          </div>

          {/* Minimum Rating */}
          <div>
            <p className="text-[14px] text-secondary mb-3">Minimum Rating</p>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${minRating === 4.5 ? 'border-primary' : 'border-outline-variant group-hover:border-primary'}`}>
                  {minRating === 4.5 && <div className="w-2.5 h-2.5 bg-primary rounded-full"></div>}
                </div>
                <span className="text-[14px]">4.5+ ★ (Super Pros)</span>
                <input type="radio" name="rating" checked={minRating === 4.5} onChange={() => setMinRating(4.5)} className="hidden" />
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${minRating === 4.0 ? 'border-primary' : 'border-outline-variant group-hover:border-primary'}`}>
                  {minRating === 4.0 && <div className="w-2.5 h-2.5 bg-primary rounded-full"></div>}
                </div>
                <span className="text-[14px]">4.0+ ★</span>
                <input type="radio" name="rating" checked={minRating === 4.0} onChange={() => setMinRating(4.0)} className="hidden" />
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${minRating === 0 ? 'border-primary' : 'border-outline-variant group-hover:border-primary'}`}>
                  {minRating === 0 && <div className="w-2.5 h-2.5 bg-primary rounded-full"></div>}
                </div>
                <span className="text-[14px]">Any Rating</span>
                <input type="radio" name="rating" checked={minRating === 0} onChange={() => setMinRating(0)} className="hidden" />
              </label>
            </div>
          </div>

          <button 
            onClick={() => { setCategory(''); setSortBy('rating'); setMinRating(0); }}
            className="w-full border border-primary text-primary font-bold py-3 rounded-lg hover:bg-primary/5 transition-colors"
          >
            Clear All
          </button>
          
          {/* Promo Banner */}
          <div className="mt-8 bg-tertiary text-on-tertiary rounded-xl p-6 relative overflow-hidden">
            <span className="material-symbols-outlined absolute -right-4 -bottom-4 text-[120px] opacity-10" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
            <h3 className="font-bold text-[18px] mb-2 relative z-10" style={{ fontFamily: 'var(--font-display)' }}>Save with Plus</h3>
            <p className="text-[12px] text-tertiary-fixed mb-4 relative z-10 leading-tight">Get 15% off on every booking with GIGS+ Premium membership.</p>
            <button className="bg-white text-tertiary px-4 py-2 rounded-lg text-sm font-bold relative z-10">Learn More</button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 no-scrollbar bg-surface-bright">
        <div className="max-w-7xl mx-auto">
          
          <div className="flex justify-between items-end mb-8">
            <div>
              <h1 className="text-[28px] md:text-[36px] font-bold text-on-surface mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                {displayTitle}
              </h1>
              <p className="text-secondary text-[16px]">
                {loading ? 'Finding professionals...' : `${workers.length} professionals verified and available today.`}
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-error-container/30 border border-error/20">
              <p className="text-[14px] text-error font-medium">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-[320px] skeleton rounded-2xl"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {workers.map((worker, index) => (
                <div key={worker.id} className="animate-fade-in-up" style={{ animationDelay: `${(index % 8) * 50}ms` }}>
                  <WorkerCard worker={worker} variant="grid" />
                </div>
              ))}
              
              {workers.length === 0 && (
                 <div className="col-span-full py-16 text-center">
                   <span className="material-symbols-outlined text-[48px] text-secondary mb-4">search_off</span>
                   <h3 className="text-[20px] font-bold text-on-surface mb-2">No professionals found</h3>
                   <p className="text-secondary">Try adjusting your filters or search criteria.</p>
                   <button 
                      onClick={() => { setCategory(''); setSortBy('rating'); setMinRating(0); }}
                      className="mt-6 border border-primary text-primary px-6 py-2 rounded-full font-bold hover:bg-primary/5 transition-colors"
                    >
                      Clear Filters
                    </button>
                 </div>
              )}
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <AppShell>
       <Suspense fallback={
         <div className="flex h-[calc(100vh-80px)] items-center justify-center">
           <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
         </div>
       }>
          <SearchPageContent />
       </Suspense>
    </AppShell>
  );
}
