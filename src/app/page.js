'use client';

import AppShell from '@/components/layout/AppShell';
import CategoryCircle from '@/components/ui/CategoryCircle';
import WorkerCard from '@/components/cards/WorkerCard';
import { CATEGORIES } from '@/lib/constants';
import Link from 'next/link';
import { useWorkers } from '@/hooks/useWorkers';
import { useMemo, useState } from 'react';

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState(null);
  const { workers, loading } = useWorkers(activeCategory ? { category: activeCategory } : {});

  // Take top 4 workers for the horizontal scroll
  const topRated = useMemo(() => {
    return [...workers].sort((a, b) => b.rating - a.rating).slice(0, 4);
  }, [workers]);

  const displayCategory = activeCategory 
    ? CATEGORIES.find(c => c.id === activeCategory)?.name 
    : '';

  const topRatedTitle = displayCategory 
    ? `Top rated ${displayCategory}${displayCategory.endsWith('Staff') || displayCategory.endsWith('Security') || displayCategory.endsWith('Laundry') ? '' : 's'} near you`
    : 'Top rated near you';

  const allProsTitle = displayCategory 
    ? `All ${displayCategory}${displayCategory.endsWith('Staff') || displayCategory.endsWith('Security') || displayCategory.endsWith('Laundry') ? '' : 's'}`
    : 'All Professionals';

  return (
    <AppShell>
      {/* Category Circles */}
      <section className="py-6 overflow-hidden">
        <div className="flex gap-5 px-4 md:px-10 overflow-x-auto no-scrollbar pb-4">
          {CATEGORIES.slice(0, 8).map(category => (
            <CategoryCircle 
              key={category.id} 
              category={category} 
              isActive={activeCategory === category.id}
              onClick={(id) => {
                setActiveCategory(prev => prev === id ? null : id);
              }}
            />
          ))}
        </div>
      </section>

      {/* Top Rated Near You (Horizontal Scroll) */}
      <section className="mb-6">
        <div className="flex justify-between items-center px-4 md:px-10 mb-4">
          <h2 className="text-[24px] md:text-[32px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>
            {topRatedTitle}
          </h2>
          <Link href="/search?sort=rating" className="text-primary font-bold hover:underline text-[16px]">
            View All
          </Link>
        </div>
        
        {loading ? (
          <div className="flex gap-5 px-4 md:px-10 overflow-x-auto no-scrollbar pb-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="min-w-[280px] h-[140px] skeleton rounded-2xl"></div>
            ))}
          </div>
        ) : (
          <div className="flex gap-5 px-4 md:px-10 overflow-x-auto no-scrollbar pb-6">
            {topRated.map(worker => (
              <WorkerCard key={worker.id} worker={worker} variant="horizontal" />
            ))}
          </div>
        )}
      </section>

      {/* Explore All Workers (Grid Layout) */}
      <section className="px-4 md:px-10 mb-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-[24px] md:text-[32px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>
            {allProsTitle}
          </h2>
          <div className="flex items-center gap-2 hidden sm:flex">
            <Link 
              href="/search"
              className="flex items-center gap-2 px-4 py-2 rounded-full border border-outline hover:bg-secondary-container/20 transition-all"
            >
              <span className="material-symbols-outlined">tune</span>
              <span className="text-[12px] font-semibold uppercase tracking-wide" style={{ fontFamily: 'var(--font-label)' }}>Filters</span>
            </Link>
            <Link href="/search" className="flex items-center gap-2 px-4 py-2 rounded-full border border-outline hover:bg-secondary-container/20 transition-all">
              <span className="material-symbols-outlined">sort</span>
              <span className="text-[12px] font-semibold uppercase tracking-wide" style={{ fontFamily: 'var(--font-label)' }}>Sort By</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
             {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="h-[320px] skeleton rounded-2xl"></div>
             ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {workers.map((worker, index) => (
              <div key={worker.id} className="animate-fade-in-up" style={{ animationDelay: `${(index % 8) * 50}ms` }}>
                 <WorkerCard worker={worker} variant="grid" />
              </div>
            ))}
            {workers.length === 0 && (
               <div className="col-span-full py-12 text-center text-secondary">
                 No professionals found.
               </div>
            )}
          </div>
        )}
      </section>
    </AppShell>
  );
}
