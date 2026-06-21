'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { getUserProfile } from '@/lib/auth';

const AuthContext = createContext({
  user: null,
  profile: null,
  role: null,
  loading: true,
  isConfigured: false,
  setProfile: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If Firebase isn't configured, inject a mock user for Demo Mode
    if (!isFirebaseConfigured || !auth) {
      setUser({
         uid: 'demo-user-123',
         displayName: 'Demo User',
         email: 'demo@example.com',
         phoneNumber: '+91 9876543210'
      });
      setProfile({
         uid: 'demo-user-123',
         role: 'employer', // Set to 'employer' or 'worker' to test different views
         name: 'Demo User'
      });
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const userProfile = await getUserProfile(firebaseUser.uid);
          setProfile(userProfile);
        } catch (error) {
          console.error('Error fetching user profile:', error);
          setProfile(null);
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    profile,
    role: profile?.role || null,
    loading,
    isConfigured: isFirebaseConfigured,
    setProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
