'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function TopBar() {
  const { user, profile } = useAuth();
  const locationName = profile?.locationName || 'Nagpur';

  return (
    <header className="sticky top-0 w-full z-40 glass-header flex justify-between items-center h-20 px-4 md:px-10">
      {/* Search Bar */}
      <div className="flex items-center gap-4 w-full max-w-2xl">
        <div className="flex-1 relative group">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-secondary group-focus-within:text-primary transition-colors">
            search
          </span>
          <input
            id="global-search"
            className="w-full pl-12 pr-4 py-3 bg-secondary-container/30 border-none rounded-full focus:ring-2 focus:ring-primary focus:bg-white transition-all text-[16px]"
            style={{ fontFamily: 'var(--font-body)' }}
            placeholder="Search for Electricians, Plumbers..."
            type="text"
          />
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        {/* Location */}
        <div className="hidden md:flex items-center gap-2 text-primary font-bold cursor-pointer hover:opacity-80 transition-opacity">
          <span className="material-symbols-outlined">location_on</span>
          <span
            className="text-[12px] font-semibold uppercase tracking-wide"
            style={{ fontFamily: 'var(--font-label)' }}
          >
            Hiring in: {locationName}
          </span>
        </div>

        {/* Notifications */}
        <Link href="/notifications" className="relative p-2 text-on-surface hover:bg-secondary-container/50 rounded-full transition-colors">
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full"></span>
        </Link>

        {/* User avatar / Login */}
        {user ? (
          <Link href="/profile" className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-transparent hover:ring-primary/20 transition-all flex-shrink-0">
            {user.photoURL ? (
              <img src={user.photoURL} alt={profile?.name || 'Profile'} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-primary flex items-center justify-center text-on-primary text-[14px] font-bold">
                {(profile?.name || user.displayName || 'U').charAt(0).toUpperCase()}
              </div>
            )}
          </Link>
        ) : (
          <Link 
            href="/login" 
            className="hidden md:flex items-center gap-1.5 px-4 py-2 bg-primary text-on-primary rounded-full text-[13px] font-bold hover:bg-primary-container transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">login</span>
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
}
