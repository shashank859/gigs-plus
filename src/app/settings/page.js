'use client';

import AppShell from '@/components/layout/AppShell';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { signOutUser } from '@/lib/auth';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const { user, profile } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOutUser();
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <AppShell>
      <div className="px-4 md:px-10 py-6 max-w-3xl mx-auto">
        <h1 className="text-[28px] md:text-[32px] font-bold text-on-surface mb-8" style={{ fontFamily: 'var(--font-display)' }}>
          Settings
        </h1>

        <div className="space-y-6">
          
          {/* Account Details */}
          <section className="bg-white rounded-xl shadow-card border border-surface-variant p-6">
            <h2 className="text-[18px] font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>Account Details</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-surface-variant">
                <div>
                  <p className="text-sm text-secondary">Name</p>
                  <p className="font-medium text-on-surface">{profile?.name || user?.displayName || 'User'}</p>
                </div>
                <button className="text-primary text-sm font-bold">Edit</button>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-surface-variant">
                <div>
                  <p className="text-sm text-secondary">Phone Number</p>
                  <p className="font-medium text-on-surface">{profile?.phone || user?.phoneNumber || '+91 ••••• •••••'}</p>
                </div>
                <button className="text-primary text-sm font-bold">Edit</button>
              </div>
              <div className="flex justify-between items-center py-2">
                <div>
                  <p className="text-sm text-secondary">Language (i18n)</p>
                  <p className="font-medium text-on-surface">English</p>
                </div>
                <select className="bg-surface-container rounded-lg p-1 text-sm font-medium outline-none">
                  <option>English</option>
                  <option>हिंदी (Hindi)</option>
                  <option>मराठी (Marathi)</option>
                </select>
              </div>
            </div>
          </section>

          {/* Notifications */}
          <section className="bg-white rounded-xl shadow-card border border-surface-variant p-6">
            <h2 className="text-[18px] font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>Notifications</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2">
                <div>
                  <p className="font-medium text-on-surface">Push Notifications</p>
                  <p className="text-xs text-secondary">Updates on jobs and messages</p>
                </div>
                <div className="w-10 h-5 bg-primary rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full absolute right-0.5 top-0.5"></div>
                </div>
              </div>
              <div className="flex justify-between items-center py-2">
                <div>
                  <p className="font-medium text-on-surface">Promotional Emails</p>
                  <p className="text-xs text-secondary">Offers and premium features</p>
                </div>
                <div className="w-10 h-5 bg-surface-variant rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full absolute left-0.5 top-0.5 shadow-sm"></div>
                </div>
              </div>
            </div>
          </section>

          {/* Legal & Support */}
          <section className="bg-white rounded-xl shadow-card border border-surface-variant p-6">
            <h2 className="text-[18px] font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>Legal & Support</h2>
            <div className="space-y-2">
              <Link href="/terms" className="flex justify-between items-center py-3 hover:bg-surface-container rounded-lg px-2 -mx-2 transition-colors">
                <span className="font-medium text-on-surface">Terms of Service</span>
                <span className="material-symbols-outlined text-secondary">chevron_right</span>
              </Link>
              <Link href="/privacy" className="flex justify-between items-center py-3 hover:bg-surface-container rounded-lg px-2 -mx-2 transition-colors">
                <span className="font-medium text-on-surface">Privacy Policy</span>
                <span className="material-symbols-outlined text-secondary">chevron_right</span>
              </Link>
              <div className="flex justify-between items-center py-3 hover:bg-surface-container rounded-lg px-2 -mx-2 transition-colors cursor-pointer">
                <span className="font-medium text-on-surface">Help Center</span>
                <span className="material-symbols-outlined text-secondary">open_in_new</span>
              </div>
            </div>
          </section>

          {/* Danger Zone */}
          <section className="pt-4 pb-12 text-center">
            {user ? (
               <button 
                  onClick={handleSignOut}
                  className="w-full sm:w-auto px-8 py-3 bg-error-container text-error rounded-xl font-bold hover:bg-error/20 transition-colors"
               >
                  Sign Out
               </button>
            ) : (
               <Link 
                  href="/login"
                  className="inline-block w-full sm:w-auto px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-container transition-colors"
               >
                  Log In
               </Link>
            )}
            <p className="mt-4 text-xs text-secondary">App Version 1.0.0 (Build 42)</p>
          </section>

        </div>
      </div>
    </AppShell>
  );
}
