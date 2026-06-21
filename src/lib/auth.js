// ============================================================
// Auth Helpers
// ============================================================

import {
  GoogleAuthProvider,
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';

const googleProvider = new GoogleAuthProvider();

// --- Guard: throws if Firebase isn't configured ---
function requireFirebase() {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error('Firebase is not configured. Add your API keys to .env.local to enable authentication.');
  }
}

// --- Google Sign-In ---
export async function signInWithGoogle() {
  requireFirebase();
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  
  // Check if user profile already exists in Firestore
  const userDoc = await getDoc(doc(db, 'users', user.uid));
  
  return {
    user,
    isNewUser: !userDoc.exists(),
    profile: userDoc.exists() ? userDoc.data() : null,
  };
}

// --- Phone OTP ---
export function setupRecaptcha(elementId) {
  requireFirebase();
  const recaptchaVerifier = new RecaptchaVerifier(auth, elementId, {
    size: 'invisible',
    callback: () => {
      // reCAPTCHA solved
    },
  });
  return recaptchaVerifier;
}

export async function sendOTP(phoneNumber, recaptchaVerifier) {
  requireFirebase();
  const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
  return confirmationResult;
}

export async function verifyOTP(confirmationResult, otp) {
  const result = await confirmationResult.confirm(otp);
  const user = result.user;
  
  const userDoc = await getDoc(doc(db, 'users', user.uid));
  
  return {
    user,
    isNewUser: !userDoc.exists(),
    profile: userDoc.exists() ? userDoc.data() : null,
  };
}

// --- Profile Setup ---
export async function createUserProfile(uid, profileData) {
  requireFirebase();
  await setDoc(doc(db, 'users', uid), {
    ...profileData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  
  // If worker, also create worker profile
  if (profileData.role === 'worker') {
    await setDoc(doc(db, 'workers', uid), {
      name: profileData.name,
      photoURL: profileData.photoURL || '',
      category: profileData.category || '',
      services: [],
      rating: 0,
      reviewCount: 0,
      completedJobs: 0,
      responseTime: '< 30 mins',
      completionRate: 0,
      experience: 'New',
      isAvailable: true,
      isVerified: false,
      isTopPro: false,
      locationName: profileData.locationName || '',
      expertise: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

// --- Sign Out ---
export async function signOutUser() {
  requireFirebase();
  await firebaseSignOut(auth);
}

// --- Get User Profile ---
export async function getUserProfile(uid) {
  requireFirebase();
  const userDoc = await getDoc(doc(db, 'users', uid));
  if (userDoc.exists()) {
    return { id: userDoc.id, ...userDoc.data() };
  }
  return null;
}
