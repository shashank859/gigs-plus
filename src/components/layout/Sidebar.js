'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { MOCK_EMPLOYER, MOCK_WORKER_USER } from '@/lib/constants';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/search', label: 'Search', icon: 'search' },
  { href: '/orders', label: 'Orders', icon: 'receipt_long' },
  { href: '/profile', label: 'Profile', icon: 'person' },
];

const WORKER_NAV_ITEMS = [
  { href: '/dashboard', label: 'Home', icon: 'home' },
  { href: '/earnings', label: 'Earnings', icon: 'account_balance_wallet' },
  { href: '/orders', label: 'Orders', icon: 'receipt_long' },
  { href: '/profile', label: 'Profile', icon: 'person' },
];

export default function Sidebar({ isWorkerView = false }) {
  const pathname = usePathname();
  const { user, profile, role } = useAuth();
  
  // Determine if we should show worker nav based on auth role or prop
  const showWorkerNav = isWorkerView || role === 'worker';
  const navItems = showWorkerNav ? WORKER_NAV_ITEMS : NAV_ITEMS;
  
  // Use real user data when available, otherwise fall back to mock
  const displayUser = user ? {
    name: profile?.name || user.displayName || 'User',
    photoURL: profile?.photoURL || user.photoURL || '',
    role: profile?.role === 'worker' ? 'PRO PARTNER' : 'Premium Client',
  } : (showWorkerNav ? MOCK_WORKER_USER : MOCK_EMPLOYER);

  return (
    <aside className="fixed left-0 top-0 h-full w-[260px] bg-surface shadow-card flex flex-col py-6 z-50 hidden md:flex">
      {/* Logo */}
      <div className="px-6 mb-6">
        <Link href="/">
          <h1 className="text-[32px] font-bold text-primary tracking-tight leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
            GIGS+
          </h1>
          <p className="text-[12px] font-semibold text-secondary uppercase tracking-[0.05em] mt-0.5" style={{ fontFamily: 'var(--font-label)' }}>
            Worker Marketplace
          </p>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 px-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all active:scale-95 ${
                isActive
                  ? 'nav-active'
                  : 'text-secondary hover:text-primary hover:bg-secondary-container/50'
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="text-[16px]" style={{ fontFamily: 'var(--font-body)' }}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* User Profile (Bottom) */}
      <div className="mt-auto px-6 border-t border-outline-variant pt-6">
        {user ? (
          <Link href="/profile" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-full bg-primary-container overflow-hidden flex-shrink-0 ring-2 ring-transparent group-hover:ring-primary/20 transition-all">
              {displayUser.photoURL ? (
                <img
                  className="w-full h-full object-cover"
                  src={displayUser.photoURL}
                  alt={displayUser.name}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-on-primary font-bold text-[16px]">
                  {displayUser.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[16px] font-semibold text-on-surface truncate group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-display)' }}>
                {displayUser.name}
              </p>
              <p className="text-[12px] font-semibold text-secondary uppercase tracking-[0.05em]" style={{ fontFamily: 'var(--font-label)' }}>
                {displayUser.role}
              </p>
            </div>
          </Link>
        ) : (
          <Link 
            href="/login" 
            className="flex items-center gap-3 px-4 py-3 bg-primary text-on-primary rounded-xl hover:bg-primary-container transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">login</span>
            <span className="text-[15px] font-semibold">Sign In</span>
          </Link>
        )}
      </div>
    </aside>
  );
}
