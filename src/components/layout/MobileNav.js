'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const EMPLOYER_NAV = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/search', label: 'Search', icon: 'search' },
  { href: '/orders', label: 'Orders', icon: 'receipt_long' },
  { href: '/profile', label: 'Profile', icon: 'person' },
];

const WORKER_NAV = [
  { href: '/dashboard', label: 'Home', icon: 'home' },
  { href: '/earnings', label: 'Earnings', icon: 'account_balance_wallet' },
  { href: '/orders', label: 'Orders', icon: 'receipt_long' },
  { href: '/profile', label: 'Profile', icon: 'person' },
];

export default function MobileNav() {
  const pathname = usePathname();
  const { role } = useAuth();
  
  const navItems = role === 'worker' ? WORKER_NAV : EMPLOYER_NAV;

  return (
    <nav className="md:hidden fixed bottom-0 w-full bg-white shadow-[0_-4px_10px_rgba(0,0,0,0.05)] flex justify-around items-center h-16 z-50">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-1 ${
              isActive ? 'text-primary' : 'text-secondary'
            }`}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <span className="text-[10px] font-bold">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
