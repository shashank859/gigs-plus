'use client';

import AppShell from '@/components/layout/AppShell';

export default function PrivacyPage() {
  return (
    <AppShell>
      <div className="px-4 md:px-10 py-10 max-w-4xl mx-auto">
        <h1 className="text-[32px] md:text-[40px] font-bold text-on-surface mb-6" style={{ fontFamily: 'var(--font-display)' }}>
          Privacy Policy
        </h1>
        <p className="text-secondary mb-8">Last Updated: October 24, 2023</p>

        <div className="prose prose-slate max-w-none space-y-6">
          <p className="text-on-surface-variant leading-relaxed">
            At GIGS+, we take your privacy seriously. This Privacy Policy explains how we collect, use, 
            disclose, and safeguard your information when you visit our platform or use our services.
          </p>

          <h2 className="text-[20px] font-bold mt-8 mb-4">1. Information We Collect</h2>
          <p className="text-on-surface-variant leading-relaxed">
            We collect information that you provide directly to us when you register for an account, 
            update your profile, request a service, or communicate with other users. This may include:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-on-surface-variant">
            <li>Name, email address, and phone number</li>
            <li>Location data for matching with nearby professionals</li>
            <li>Profile photos and KYC documents (for Workers)</li>
            <li>Payment information (processed securely by Razorpay)</li>
          </ul>

          <h2 className="text-[20px] font-bold mt-8 mb-4">2. How We Use Your Information</h2>
          <p className="text-on-surface-variant leading-relaxed">
            We use the information we collect to operate, maintain, and improve our platform. Specifically, 
            we use your information to facilitate connections between Customers and Workers, process transactions, 
            send notifications, and provide customer support.
          </p>

          <h2 className="text-[20px] font-bold mt-8 mb-4">3. Data Sharing</h2>
          <p className="text-on-surface-variant leading-relaxed">
            We only share your information with other users to the extent necessary to fulfill a service request 
            (e.g., sharing your address with a hired Worker). We do not sell your personal data to third parties.
          </p>

          <div className="mt-12 p-6 bg-surface-container rounded-xl">
             <p className="text-sm text-secondary text-center">
                This is a mock privacy policy document for demonstration purposes.
             </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
