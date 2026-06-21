'use client';

import AppShell from '@/components/layout/AppShell';

export default function TermsPage() {
  return (
    <AppShell>
      <div className="px-4 md:px-10 py-10 max-w-4xl mx-auto">
        <h1 className="text-[32px] md:text-[40px] font-bold text-on-surface mb-6" style={{ fontFamily: 'var(--font-display)' }}>
          Terms of Service
        </h1>
        <p className="text-secondary mb-8">Last Updated: October 24, 2023</p>

        <div className="prose prose-slate max-w-none space-y-6">
          <p className="text-on-surface-variant leading-relaxed">
            Welcome to GIGS+. These Terms of Service ("Terms") govern your use of the GIGS+ platform, 
            including our mobile application and website. By accessing or using our platform, you agree to 
            be bound by these Terms.
          </p>

          <h2 className="text-[20px] font-bold mt-8 mb-4">1. The GIGS+ Platform</h2>
          <p className="text-on-surface-variant leading-relaxed">
            GIGS+ is a technology platform that connects customers seeking various services ("Customers") 
            with independent professionals providing those services ("Workers"). GIGS+ does not directly 
            provide these services and is not an employer of the Workers.
          </p>

          <h2 className="text-[20px] font-bold mt-8 mb-4">2. Escrow and Payments</h2>
          <p className="text-on-surface-variant leading-relaxed">
            Payments for services are facilitated securely through Razorpay. Funds are held in escrow 
            by GIGS+ until the Customer confirms that the service has been completed satisfactorily. 
            Once confirmed, funds are released to the Worker's verified wallet, minus any applicable platform fees.
          </p>

          <h2 className="text-[20px] font-bold mt-8 mb-4">3. User Responsibilities</h2>
          <ul className="list-disc pl-6 space-y-2 text-on-surface-variant">
            <li>You must be at least 18 years old to use the platform.</li>
            <li>You agree to provide accurate and complete information during registration.</li>
            <li>You agree not to bypass the platform's payment systems or communicate off-platform for services initiated on GIGS+.</li>
            <li>Workers agree to maintain necessary licenses and insurance required for their respective trades.</li>
          </ul>

          <h2 className="text-[20px] font-bold mt-8 mb-4">4. Trust and Safety</h2>
          <p className="text-on-surface-variant leading-relaxed">
            GIGS+ employs a Trust Layer, including verified reviews and KYC processes, to maintain a safe 
            environment. We reserve the right to suspend or terminate accounts that violate our community guidelines 
            or pose a risk to other users.
          </p>

          <div className="mt-12 p-6 bg-surface-container rounded-xl">
             <p className="text-sm text-secondary text-center">
                This is a mock terms of service document for demonstration purposes.
             </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
