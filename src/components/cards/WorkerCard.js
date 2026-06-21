'use client';

import Link from 'next/link';

export default function WorkerCard({ worker, variant = 'grid' }) {
  const isHorizontal = variant === 'horizontal';

  return (
    <Link href={`/worker/${worker.id}`}>
      <div
        className={`worker-card bg-white rounded-xl shadow-card border border-surface-variant overflow-hidden cursor-pointer group ${
          isHorizontal ? 'flex-none w-[280px]' : ''
        }`}
      >
        {/* Image */}
        <div className={`relative ${isHorizontal ? 'h-40' : 'aspect-video'} overflow-hidden`}>
          <img
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            src={worker.photoURL}
            alt={worker.name}
          />

          {/* Availability Badge */}
          {worker.isAvailable && (
            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-2 py-1 rounded-md flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 pulse-green"></span>
              <span className="text-[10px] font-bold text-emerald-700 uppercase">
                Available Now
              </span>
            </div>
          )}

          {/* Pro-Verified Badge */}
          {worker.isTopPro && (
            <div className="absolute bottom-3 right-3 badge-top-pro px-2 py-1 rounded text-[10px] font-bold uppercase">
              Top Pro
            </div>
          )}

          {/* Verified Badge */}
          {worker.isVerified && !worker.isTopPro && (
            <div className="absolute top-3 right-3 badge-verified px-2 py-1 rounded-md text-[10px] font-bold uppercase">
              Verified
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex justify-between items-start mb-1">
            <h3 className="font-semibold text-on-surface text-[16px]" style={{ fontFamily: 'var(--font-display)' }}>
              {worker.name}
            </h3>
            <div className="flex items-center gap-1 text-tertiary">
              <span className="material-symbols-outlined text-sm filled" style={{ fontVariationSettings: "'FILL' 1" }}>
                star
              </span>
              <span className="font-bold text-sm">{worker.rating}</span>
            </div>
          </div>

          <p className="text-secondary text-[14px] mb-3" style={{ fontFamily: 'var(--font-body)' }}>
            {worker.category.charAt(0).toUpperCase() + worker.category.slice(1).replace('_', ' ')} • {worker.distance} km away
          </p>

          {isHorizontal ? (
            <div className="flex justify-between items-center border-t border-surface-variant pt-3 mt-3">
              <div>
                <p className="text-[10px] font-semibold text-secondary uppercase" style={{ fontFamily: 'var(--font-label)' }}>
                  Starting from
                </p>
                <p className="text-primary font-bold text-[20px]" style={{ fontFamily: 'var(--font-display)' }}>
                  ₹{worker.startingPrice}
                  <span className="text-sm font-normal text-secondary">/day</span>
                </p>
              </div>
              <button
                className="bg-primary text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-primary-container transition-colors shadow-sm"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                Hire
              </button>
            </div>
          ) : (
            <p className="text-primary font-bold text-[20px] mt-2" style={{ fontFamily: 'var(--font-display)' }}>
              ₹{worker.startingPrice}
              <span className="text-sm font-normal text-secondary">/day</span>
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
