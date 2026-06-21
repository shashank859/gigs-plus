'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/context/AuthContext';
import { signOutUser } from '@/lib/auth';

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOutUser();
      router.push('/login');
    } catch (err) {
      console.error('Sign out error:', err);
    }
    setIsSigningOut(false);
  };

  // Use real user data when available
  const displayName = profile?.name || user?.displayName || 'Alex Johnson';
  const displayEmail = profile?.email || user?.email || 'alex.j@example.com';
  const displayPhone = profile?.phone || user?.phoneNumber || '9876543210';
  const displayPhoto = profile?.photoURL || user?.photoURL || 'https://lh3.googleusercontent.com/aida-public/AB6AXuBSoEWmgdtKHUXrcaXOpueG_hfI669HONLJlLZz16q-LaXqqRCpRZ-_UPlG4bKdY8rhGqBcLeFS1gRMr8GxZNHFwv0eMEuWb92a80TS1_XOhjP9m83eelnUWCL8oJgtpxOjARZGyaZqbX0ly-E5b_Bv_Rui2S6PYSwxTyOMd8E2nu1Kcdl44TUj934ScB_fvEMlR-YMT5QO8x4h1UZU14Bc7rGKuHJUjDt_hzIj-qErwuXAuFuaRZZCeBlqXWY1XMF1WzEpzyx8cdM';
  const nameParts = displayName.split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  return (
    <AppShell>
      <div className="px-4 md:px-10 py-6 max-w-4xl mx-auto">
        <h1 className="text-[28px] md:text-[32px] font-bold text-on-surface mb-8" style={{ fontFamily: 'var(--font-display)' }}>
          Account Settings
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Sidebar Menu */}
          <div className="space-y-2">
            <button className="w-full text-left px-4 py-3 rounded-xl bg-primary/10 text-primary font-bold transition-colors">
              Personal Info
            </button>
            <button className="w-full text-left px-4 py-3 rounded-xl hover:bg-surface-container text-on-surface font-semibold transition-colors">
              Payment Methods
            </button>
            <button className="w-full text-left px-4 py-3 rounded-xl hover:bg-surface-container text-on-surface font-semibold transition-colors">
              Saved Addresses
            </button>
            <button className="w-full text-left px-4 py-3 rounded-xl hover:bg-surface-container text-on-surface font-semibold transition-colors">
              Notification Prefs
            </button>
            <button className="w-full text-left px-4 py-3 rounded-xl hover:bg-surface-container text-on-surface font-semibold transition-colors">
              Language (हिन्दी / EN)
            </button>
          </div>

          {/* Main Content Area */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Auth status banner */}
            {user && (
              <div className="bg-success-light/50 border border-success/20 rounded-xl p-4 flex items-center gap-3">
                <span className="material-symbols-outlined text-success text-[20px]">verified_user</span>
                <div>
                  <p className="text-[13px] font-semibold text-success">Signed in as {user.email || user.phoneNumber}</p>
                  <p className="text-[11px] text-success/70">Role: {profile?.role === 'worker' ? 'Professional / Worker' : 'Employer / Client'}</p>
                </div>
              </div>
            )}

            {!user && (
              <div className="bg-tertiary-fixed/30 border border-tertiary/10 rounded-xl p-4 flex items-center gap-3">
                <span className="material-symbols-outlined text-tertiary text-[20px]">info</span>
                <p className="text-[13px] text-on-tertiary-fixed-variant">
                  Browsing in demo mode. <a href="/login" className="underline font-semibold">Sign in</a> to save your profile.
                </p>
              </div>
            )}

            {/* Profile Section */}
            <div className="bg-white rounded-xl shadow-sm border border-surface-variant p-6">
              <h2 className="text-[20px] font-bold mb-6" style={{ fontFamily: 'var(--font-display)' }}>Personal Information</h2>
              
              <div className="flex items-center gap-6 mb-8">
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-surface-variant relative group cursor-pointer">
                  {displayPhoto ? (
                    <img src={displayPhoto} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-primary flex items-center justify-center text-on-primary font-bold text-[32px]">
                      {firstName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="material-symbols-outlined text-white">photo_camera</span>
                  </div>
                </div>
                <div>
                  <button className="border border-outline-variant px-4 py-2 rounded-lg text-sm font-semibold hover:bg-surface-container transition-colors">
                    Change Photo
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-bold text-secondary uppercase tracking-wide mb-1" style={{ fontFamily: 'var(--font-label)' }}>First Name</label>
                    <input type="text" defaultValue={firstName} className="w-full border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary outline-none" />
                  </div>
                  <div>
                    <label className="block text-[12px] font-bold text-secondary uppercase tracking-wide mb-1" style={{ fontFamily: 'var(--font-label)' }}>Last Name</label>
                    <input type="text" defaultValue={lastName} className="w-full border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary outline-none" />
                  </div>
                </div>
                
                <div>
                  <label className="block text-[12px] font-bold text-secondary uppercase tracking-wide mb-1" style={{ fontFamily: 'var(--font-label)' }}>Email Address</label>
                  <input type="email" defaultValue={displayEmail} className="w-full border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary outline-none" />
                </div>
                
                <div>
                  <label className="block text-[12px] font-bold text-secondary uppercase tracking-wide mb-1" style={{ fontFamily: 'var(--font-label)' }}>Phone Number</label>
                  <div className="flex gap-2">
                    <div className="border border-outline-variant rounded-lg px-4 py-2.5 bg-surface-container-low text-secondary w-20 text-center">+91</div>
                    <input type="tel" defaultValue={displayPhone} className="flex-1 border border-outline-variant rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary outline-none" />
                  </div>
                </div>

                <div className="pt-4 border-t border-surface-variant mt-6 flex justify-end">
                  <button className="bg-primary text-white px-6 py-2.5 rounded-lg font-bold shadow-sm hover:bg-primary-container transition-colors">
                    Save Changes
                  </button>
                </div>
              </div>
            </div>

            {/* Account Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-surface-variant p-6">
              <h2 className="text-[20px] font-bold mb-4 text-error" style={{ fontFamily: 'var(--font-display)' }}>Danger Zone</h2>
              <div className="space-y-3">
                <button 
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="w-full text-left px-4 py-3 rounded-lg border border-outline-variant font-semibold hover:bg-surface-container transition-colors flex items-center justify-between disabled:opacity-50"
                >
                  <span>{isSigningOut ? 'Signing out...' : 'Sign Out'}</span>
                  <span className="material-symbols-outlined">logout</span>
                </button>
                <button 
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full text-left px-4 py-3 rounded-lg border border-error/30 text-error font-semibold hover:bg-error/5 transition-colors flex items-center justify-between"
                >
                  <span>Delete Account</span>
                  <span className="material-symbols-outlined">delete_forever</span>
                </button>
              </div>

              {/* Delete confirmation */}
              {showDeleteConfirm && (
                <div className="mt-4 p-4 rounded-xl bg-error-container/20 border border-error/20">
                  <p className="text-[14px] text-error font-semibold mb-3">Are you sure? This action cannot be undone.</p>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-4 py-2 rounded-lg border border-outline-variant text-[13px] font-semibold hover:bg-surface-container transition-colors"
                    >
                      Cancel
                    </button>
                    <button className="px-4 py-2 rounded-lg bg-error text-on-error text-[13px] font-bold hover:opacity-90 transition-opacity">
                      Yes, Delete My Account
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </AppShell>
  );
}
