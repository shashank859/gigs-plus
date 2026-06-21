'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { signInWithGoogle, sendOTP, verifyOTP, setupRecaptcha, createUserProfile } from '@/lib/auth';
import { CATEGORIES } from '@/lib/constants';

// Login stages
const STAGE = {
  ROLE_SELECT: 'role_select',
  AUTH_METHOD: 'auth_method',
  PHONE_INPUT: 'phone_input',
  OTP_VERIFY: 'otp_verify',
  PROFILE_SETUP: 'profile_setup',
};

export default function LoginPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  
  const [stage, setStage] = useState(STAGE.ROLE_SELECT);
  const [selectedRole, setSelectedRole] = useState(null); // 'employer' or 'worker'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Profile setup fields
  const [profileName, setProfileName] = useState('');
  const [profileCategory, setProfileCategory] = useState('');
  const [profileLocation, setProfileLocation] = useState('');
  
  // Redirect if already logged in with a profile
  useEffect(() => {
    if (!loading && user && profile) {
      if (profile.role === 'worker') {
        router.push('/dashboard');
      } else {
        router.push('/');
      }
    }
  }, [loading, user, profile, router]);
  
  // --- Handlers ---
  
  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setStage(STAGE.AUTH_METHOD);
  };
  
  const handleGoogleSignIn = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      const result = await signInWithGoogle();
      if (result.isNewUser) {
        setCurrentUser(result.user);
        setProfileName(result.user.displayName || '');
        setStage(STAGE.PROFILE_SETUP);
      } else {
        // Existing user — redirect
        if (result.profile?.role === 'worker') {
          router.push('/dashboard');
        } else {
          router.push('/');
        }
      }
    } catch (err) {
      console.error('Google Sign-In Error:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Sign-in cancelled. Please try again.');
      } else if (err.code === 'auth/configuration-not-found') {
        setError('Firebase not configured. Add your API keys to .env.local');
      } else {
        setError(err.message || 'Sign-in failed. Please try again.');
      }
    }
    setIsSubmitting(false);
  };
  
  const handlePhoneSubmit = async () => {
    if (phone.length < 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      const recaptchaVerifier = setupRecaptcha('recaptcha-container');
      const formattedPhone = phone.startsWith('+91') ? phone : `+91${phone}`;
      const result = await sendOTP(formattedPhone, recaptchaVerifier);
      setConfirmationResult(result);
      setStage(STAGE.OTP_VERIFY);
    } catch (err) {
      console.error('Phone auth error:', err);
      setError(err.message || 'Failed to send OTP. Please try again.');
    }
    setIsSubmitting(false);
  };
  
  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };
  
  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };
  
  const handleOtpVerify = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setError('Please enter the complete 6-digit OTP');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      const result = await verifyOTP(confirmationResult, otpCode);
      if (result.isNewUser) {
        setCurrentUser(result.user);
        setStage(STAGE.PROFILE_SETUP);
      } else {
        if (result.profile?.role === 'worker') {
          router.push('/dashboard');
        } else {
          router.push('/');
        }
      }
    } catch (err) {
      console.error('OTP verification error:', err);
      setError('Invalid OTP. Please try again.');
    }
    setIsSubmitting(false);
  };
  
  const handleProfileSetup = async () => {
    if (!profileName.trim()) {
      setError('Please enter your name');
      return;
    }
    if (selectedRole === 'worker' && !profileCategory) {
      setError('Please select your work category');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      const uid = currentUser?.uid || user?.uid;
      await createUserProfile(uid, {
        name: profileName.trim(),
        email: currentUser?.email || user?.email || '',
        phone: currentUser?.phoneNumber || user?.phoneNumber || phone,
        photoURL: currentUser?.photoURL || user?.photoURL || '',
        role: selectedRole,
        locationName: profileLocation.trim() || 'Nagpur',
        category: selectedRole === 'worker' ? profileCategory : '',
      });
      
      // Force reload to pick up new profile
      window.location.href = selectedRole === 'worker' ? '/dashboard' : '/';
    } catch (err) {
      console.error('Profile setup error:', err);
      setError(err.message || 'Failed to create profile. Please try again.');
    }
    setIsSubmitting(false);
  };
  
  // --- Loading / Already authenticated ---
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-secondary text-sm">Loading...</p>
        </div>
      </div>
    );
  }
  
  // --- Render ---
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Background pattern */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full opacity-[0.04]" style={{ background: 'radial-gradient(circle, #B2211A 0%, transparent 70%)' }}></div>
        <div className="absolute -bottom-40 -left-40 w-[400px] h-[400px] rounded-full opacity-[0.03]" style={{ background: 'radial-gradient(circle, #805200 0%, transparent 70%)' }}></div>
      </div>
      
      {/* Header */}
      <header className="relative z-10 px-6 py-6">
        <Link href="/">
          <h1 className="text-[28px] font-bold text-primary tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
            GIGS+
          </h1>
        </Link>
      </header>
      
      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 pb-12">
        <div className="w-full max-w-md">
          
          {/* ======================== STAGE: ROLE SELECT ======================== */}
          {stage === STAGE.ROLE_SELECT && (
            <div className="animate-fade-in-up">
              <div className="text-center mb-10">
                <h2 className="text-[28px] md:text-[36px] font-bold text-on-surface leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
                  Welcome to GIGS+
                </h2>
                <p className="text-secondary text-[15px] mt-3 leading-relaxed">
                  India's trusted worker marketplace. <br className="hidden md:block" />
                  Browse, hire, and pay professionals securely.
                </p>
              </div>
              
              <p className="text-[14px] font-semibold text-on-surface mb-4 uppercase tracking-wider" style={{ fontFamily: 'var(--font-label)' }}>
                I want to...
              </p>
              
              <div className="grid gap-4">
                {/* Hire Someone */}
                <button
                  onClick={() => handleRoleSelect('employer')}
                  id="btn-role-employer"
                  className="group relative bg-surface-container-lowest rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all duration-300 text-left border border-transparent hover:border-primary/20 active:scale-[0.98]"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/15 transition-colors">
                      <span className="material-symbols-outlined text-primary text-[28px]">person_search</span>
                    </div>
                    <div>
                      <h3 className="text-[18px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>
                        Hire Someone
                      </h3>
                      <p className="text-secondary text-[13px] mt-1 leading-relaxed">
                        Browse verified professionals near you — electricians, plumbers, cooks, drivers & more
                      </p>
                    </div>
                  </div>
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="material-symbols-outlined text-primary text-[20px]">arrow_forward</span>
                  </div>
                </button>
                
                {/* Find Work */}
                <button
                  onClick={() => handleRoleSelect('worker')}
                  id="btn-role-worker"
                  className="group relative bg-surface-container-lowest rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all duration-300 text-left border border-transparent hover:border-tertiary/20 active:scale-[0.98]"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl bg-tertiary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-tertiary/15 transition-colors">
                      <span className="material-symbols-outlined text-tertiary text-[28px]">work</span>
                    </div>
                    <div>
                      <h3 className="text-[18px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>
                        Find Work
                      </h3>
                      <p className="text-secondary text-[13px] mt-1 leading-relaxed">
                        Get hired for jobs in your area. Set your rates, accept requests, and earn securely.
                      </p>
                    </div>
                  </div>
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="material-symbols-outlined text-tertiary text-[20px]">arrow_forward</span>
                  </div>
                </button>
              </div>
              
              <p className="text-center text-secondary text-[12px] mt-8">
                By continuing, you agree to our{' '}
                <Link href="/terms" className="text-primary underline">Terms of Service</Link>
                {' '}and{' '}
                <Link href="/privacy" className="text-primary underline">Privacy Policy</Link>
              </p>
            </div>
          )}
          
          {/* ======================== STAGE: AUTH METHOD ======================== */}
          {stage === STAGE.AUTH_METHOD && (
            <div className="animate-fade-in-up">
              <button
                onClick={() => setStage(STAGE.ROLE_SELECT)}
                className="flex items-center gap-1 text-secondary hover:text-on-surface text-[14px] mb-6 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                Back
              </button>
              
              <div className="text-center mb-8">
                <div className={`w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center ${selectedRole === 'employer' ? 'bg-primary/10' : 'bg-tertiary/10'}`}>
                  <span className={`material-symbols-outlined text-[32px] ${selectedRole === 'employer' ? 'text-primary' : 'text-tertiary'}`}>
                    {selectedRole === 'employer' ? 'person_search' : 'work'}
                  </span>
                </div>
                <h2 className="text-[24px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>
                  {selectedRole === 'employer' ? 'Create your account' : 'Join as a Professional'}
                </h2>
                <p className="text-secondary text-[14px] mt-2">
                  {selectedRole === 'employer' 
                    ? 'Sign in to browse and hire verified workers' 
                    : 'Sign in to start accepting jobs and earning'}
                </p>
              </div>
              
              {/* Google Sign-In */}
              <button
                onClick={handleGoogleSignIn}
                disabled={isSubmitting}
                id="btn-google-signin"
                className="w-full flex items-center justify-center gap-3 bg-surface-container-lowest rounded-xl py-4 px-6 shadow-card hover:shadow-card-hover transition-all duration-200 border border-outline-variant/30 hover:border-outline-variant active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {/* Google "G" logo */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                <span className="text-[15px] font-semibold text-on-surface">
                  {isSubmitting ? 'Signing in...' : 'Continue with Google'}
                </span>
              </button>
              
              {/* Divider */}
              <div className="flex items-center gap-4 my-6">
                <div className="flex-1 h-px bg-outline-variant/40"></div>
                <span className="text-[12px] text-secondary uppercase tracking-wider" style={{ fontFamily: 'var(--font-label)' }}>or</span>
                <div className="flex-1 h-px bg-outline-variant/40"></div>
              </div>
              
              {/* Phone Input */}
              <div>
                <label className="block text-[13px] font-semibold text-on-surface mb-2" style={{ fontFamily: 'var(--font-label)' }}>
                  Phone Number
                </label>
                <div className="flex gap-2">
                  <div className="flex items-center px-3 bg-surface-container rounded-xl border border-outline-variant/30 text-[14px] text-secondary">
                    🇮🇳 +91
                  </div>
                  <input
                    type="tel"
                    id="phone-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Enter your mobile number"
                    className="flex-1 bg-surface-container-lowest rounded-xl py-3.5 px-4 border border-outline-variant/30 focus:border-primary focus:ring-1 focus:ring-primary/20 text-[15px] text-on-surface placeholder:text-secondary/50 transition-all outline-none"
                    maxLength={10}
                  />
                </div>
                <button
                  onClick={handlePhoneSubmit}
                  disabled={phone.length < 10 || isSubmitting}
                  id="btn-send-otp"
                  className="w-full mt-4 bg-primary text-on-primary rounded-xl py-3.5 text-[15px] font-bold hover:bg-primary-container active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </div>
              
              {/* reCAPTCHA container */}
              <div id="recaptcha-container"></div>
              
              {/* Error */}
              {error && (
                <div className="mt-4 p-3 rounded-xl bg-error-container/30 border border-error/20">
                  <p className="text-[13px] text-error font-medium">{error}</p>
                </div>
              )}
              
              {/* Demo mode notice */}
              <div className="mt-6 p-4 rounded-xl bg-tertiary-fixed/30 border border-tertiary/10">
                <div className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-tertiary text-[18px] mt-0.5">info</span>
                  <div>
                    <p className="text-[12px] font-semibold text-on-tertiary-fixed-variant" style={{ fontFamily: 'var(--font-label)' }}>DEMO MODE</p>
                    <p className="text-[12px] text-on-tertiary-fixed-variant/80 mt-0.5">
                      Firebase not configured? You can browse the app without signing in.{' '}
                      <Link href="/" className="underline font-semibold">Skip to home →</Link>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* ======================== STAGE: OTP VERIFY ======================== */}
          {stage === STAGE.OTP_VERIFY && (
            <div className="animate-fade-in-up">
              <button
                onClick={() => { setStage(STAGE.AUTH_METHOD); setOtp(['', '', '', '', '', '']); }}
                className="flex items-center gap-1 text-secondary hover:text-on-surface text-[14px] mb-6 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                Back
              </button>
              
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-success-light mx-auto mb-4 flex items-center justify-center">
                  <span className="material-symbols-outlined text-success text-[32px]">sms</span>
                </div>
                <h2 className="text-[24px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>
                  Verify OTP
                </h2>
                <p className="text-secondary text-[14px] mt-2">
                  We sent a 6-digit code to <span className="font-semibold text-on-surface">+91 {phone}</span>
                </p>
              </div>
              
              {/* OTP Inputs */}
              <div className="flex justify-center gap-3 mb-6">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    inputMode="numeric"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    className="w-12 h-14 text-center text-[20px] font-bold bg-surface-container-lowest rounded-xl border border-outline-variant/30 focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface transition-all outline-none"
                    maxLength={1}
                  />
                ))}
              </div>
              
              <button
                onClick={handleOtpVerify}
                disabled={otp.join('').length !== 6 || isSubmitting}
                id="btn-verify-otp"
                className="w-full bg-primary text-on-primary rounded-xl py-3.5 text-[15px] font-bold hover:bg-primary-container active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Verifying...' : 'Verify & Continue'}
              </button>
              
              <button className="w-full mt-3 text-[14px] text-primary font-semibold hover:underline py-2">
                Resend OTP
              </button>
              
              {error && (
                <div className="mt-4 p-3 rounded-xl bg-error-container/30 border border-error/20">
                  <p className="text-[13px] text-error font-medium">{error}</p>
                </div>
              )}
            </div>
          )}
          
          {/* ======================== STAGE: PROFILE SETUP ======================== */}
          {stage === STAGE.PROFILE_SETUP && (
            <div className="animate-fade-in-up">
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 mx-auto mb-4 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-[32px]">badge</span>
                </div>
                <h2 className="text-[24px] font-bold text-on-surface" style={{ fontFamily: 'var(--font-display)' }}>
                  Set up your profile
                </h2>
                <p className="text-secondary text-[14px] mt-2">
                  Tell us a bit about yourself
                </p>
              </div>
              
              {/* Avatar preview */}
              {(currentUser?.photoURL || user?.photoURL) && (
                <div className="flex justify-center mb-6">
                  <img
                    src={currentUser?.photoURL || user?.photoURL}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover ring-4 ring-primary/20"
                  />
                </div>
              )}
              
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-[13px] font-semibold text-on-surface mb-2" style={{ fontFamily: 'var(--font-label)' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="profile-name"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full bg-surface-container-lowest rounded-xl py-3.5 px-4 border border-outline-variant/30 focus:border-primary focus:ring-1 focus:ring-primary/20 text-[15px] text-on-surface placeholder:text-secondary/50 transition-all outline-none"
                  />
                </div>
                
                {/* Location */}
                <div>
                  <label className="block text-[13px] font-semibold text-on-surface mb-2" style={{ fontFamily: 'var(--font-label)' }}>
                    City / Location
                  </label>
                  <input
                    type="text"
                    id="profile-location"
                    value={profileLocation}
                    onChange={(e) => setProfileLocation(e.target.value)}
                    placeholder="e.g. Nagpur, Civil Lines"
                    className="w-full bg-surface-container-lowest rounded-xl py-3.5 px-4 border border-outline-variant/30 focus:border-primary focus:ring-1 focus:ring-primary/20 text-[15px] text-on-surface placeholder:text-secondary/50 transition-all outline-none"
                  />
                </div>
                
                {/* Category (only for workers) */}
                {selectedRole === 'worker' && (
                  <div>
                    <label className="block text-[13px] font-semibold text-on-surface mb-2" style={{ fontFamily: 'var(--font-label)' }}>
                      Your Skill Category *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {CATEGORIES.slice(0, 9).map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => setProfileCategory(cat.id)}
                          className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-center ${
                            profileCategory === cat.id
                              ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                              : 'border-outline-variant/20 bg-surface-container-lowest hover:border-outline-variant/50'
                          }`}
                        >
                          <span className={`material-symbols-outlined text-[22px] ${
                            profileCategory === cat.id ? 'text-primary' : 'text-secondary'
                          }`}>{cat.icon}</span>
                          <span className={`text-[11px] font-medium ${
                            profileCategory === cat.id ? 'text-primary' : 'text-secondary'
                          }`}>{cat.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <button
                onClick={handleProfileSetup}
                disabled={isSubmitting}
                id="btn-complete-profile"
                className="w-full mt-6 bg-primary text-on-primary rounded-xl py-3.5 text-[15px] font-bold hover:bg-primary-container active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Setting up...' : 'Complete Setup →'}
              </button>
              
              {error && (
                <div className="mt-4 p-3 rounded-xl bg-error-container/30 border border-error/20">
                  <p className="text-[13px] text-error font-medium">{error}</p>
                </div>
              )}
            </div>
          )}
          
        </div>
      </main>
      
      {/* Footer */}
      <footer className="relative z-10 py-4 text-center">
        <p className="text-[11px] text-secondary">
          © 2024 GIGS+. Hire with confidence.
        </p>
      </footer>
    </div>
  );
}
