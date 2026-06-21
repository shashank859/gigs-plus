'use client';

import { use, useState, useEffect } from 'react';
import AppShell from '@/components/layout/AppShell';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import Badge from '@/components/ui/Badge';
import { useWorker } from '@/hooks/useWorker';
import { useAuth } from '@/context/AuthContext';
import { loadRazorpayScript, createRazorpayOrder } from '@/lib/razorpay';
import { createOrder } from '@/lib/firestore';
import { ORDER_STATUS, ESCROW_STATUS } from '@/lib/constants';

export default function ReviewConfirmPage({ params }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { user, profile } = useAuth();
  const { worker, loading, error } = useWorker(resolvedParams.id);

  // Form State
  const [scheduledDate, setScheduledDate] = useState('Tomorrow, Oct 24');
  const [scheduledTime, setScheduledTime] = useState('10:00 AM - 12:00 PM');
  const [address, setAddress] = useState(profile?.locationName || 'Civil Lines, Nagpur');
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // Load Razorpay on mount
  useEffect(() => {
    loadRazorpayScript();
  }, []);

  if (loading) {
     return (
        <AppShell hideTopBar>
           <div className="flex h-screen items-center justify-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
           </div>
        </AppShell>
     )
  }

  if (!worker) {
    notFound();
  }

  const selectedService = worker.services && worker.services.length > 0 ? worker.services[selectedServiceIdx] : { name: 'Standard Service', price: 500, unit: 'per task', description: 'General service' };
  const serviceFee = selectedService.price;
  const inspectionFee = 200;
  const tax = Math.round(serviceFee * 0.05);
  const total = serviceFee + inspectionFee + tax;

  const handleHire = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    setIsProcessing(true);
    setPaymentError('');

    try {
      // 1. Create Razorpay order (backend)
      const rzpOrder = await createRazorpayOrder(total);

      // 2. Open Razorpay Checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'dummy_key', // Used for demo mode if no real key
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: 'GIGS+',
        description: `Payment for ${selectedService.name} by ${worker.name}`,
        order_id: rzpOrder.isMock ? undefined : rzpOrder.id,
        handler: async function (response) {
          // Payment Success Callback
          try {
             // 3. Create Order in Firestore
             const orderData = {
               employerId: user.uid,
               workerId: worker.id,
               workerName: worker.name,
               workerPhoto: worker.photoURL,
               service: selectedService,
               status: ORDER_STATUS.PENDING,
               escrowStatus: ESCROW_STATUS.HELD,
               totalAmount: total,
               serviceFee,
               platformFee: inspectionFee,
               tax,
               scheduledDate,
               scheduledTime,
               address,
               paymentId: response.razorpay_payment_id || `mock_pay_${Date.now()}`,
               paymentMethod: 'razorpay',
               timeline: [
                 { status: 'Pro Hired', message: 'Payment secured in escrow. Awaiting worker confirmation.', timestamp: new Date().toISOString() }
               ]
             };
             
             const newOrderId = await createOrder(orderData);
             
             // 4. Redirect to tracking
             router.push(`/track/${newOrderId}`);
          } catch (err) {
             console.error("Error creating order in Firestore:", err);
             setPaymentError("Payment successful, but failed to create order. Please contact support.");
             setIsProcessing(false);
          }
        },
        prefill: {
          name: profile?.name || user.displayName || '',
          email: profile?.email || user.email || '',
          contact: profile?.phone || user.phoneNumber || '',
        },
        theme: {
          color: '#B2211A',
        },
      };

      if (rzpOrder.isMock) {
         // Bypass Razorpay UI for demo mode without keys
         setTimeout(() => {
             options.handler({ razorpay_payment_id: `mock_success_${Date.now()}` });
         }, 1000);
      } else {
         const rzp = new window.Razorpay(options);
         rzp.on('payment.failed', function (response){
           setPaymentError(`Payment Failed: ${response.error.description}`);
           setIsProcessing(false);
         });
         rzp.open();
      }
      
    } catch (err) {
      console.error('Checkout error:', err);
      setPaymentError(err.message || 'Failed to initialize checkout');
      setIsProcessing(false);
    }
  };

  return (
    <AppShell hideTopBar>
      {/* Header */}
      <header className="sticky top-0 w-full z-40 bg-surface flex justify-between items-center h-20 px-4 md:px-10 border-b border-surface-variant">
        <div className="flex items-center gap-4">
          <Link href={`/worker/${worker.id}`} className="p-2 hover:bg-secondary-container/50 rounded-full transition-colors text-primary">
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
          <h1 className="text-[16px] font-semibold tracking-wide text-on-surface uppercase" style={{ fontFamily: 'var(--font-label)' }}>
            Review Your Selection
          </h1>
        </div>
      </header>

      <div className="px-4 md:px-10 py-8 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Details */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Service Summary Card */}
            <div>
              <h2 className="text-[20px] font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>Service Summary</h2>
              <div className="bg-white rounded-xl shadow-card p-4 flex gap-4 border border-surface-variant">
                <div className="w-24 h-24 rounded-lg overflow-hidden shrink-0 flex items-center justify-center bg-primary">
                  {worker.photoURL ? (
                    <img src={worker.photoURL} alt={worker.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-[32px] font-bold text-on-primary">{worker.name?.charAt(0)}</span>
                  )}
                </div>
                <div>
                  <Badge type="premium">PREMIUM SERVICE</Badge>
                  
                  {worker.services && worker.services.length > 1 ? (
                    <select 
                      value={selectedServiceIdx}
                      onChange={(e) => setSelectedServiceIdx(Number(e.target.value))}
                      className="mt-2 mb-1 text-[16px] font-bold bg-surface-container rounded-lg p-2 outline-none w-full"
                    >
                      {worker.services.map((s, idx) => (
                        <option key={idx} value={idx}>{s.name} - ₹{s.price}</option>
                      ))}
                    </select>
                  ) : (
                     <h3 className="text-[18px] font-bold mt-2 mb-1" style={{ fontFamily: 'var(--font-display)' }}>{selectedService.name}</h3>
                  )}
                  
                  <p className="text-sm text-secondary mb-2 mt-1">Assigned Pro: {worker.name}</p>
                  <div className="flex gap-2">
                    {worker.isVerified && <Badge type="scheduled">VERIFIED</Badge>}
                    {worker.isTopPro && <Badge type="scheduled">TOP PRO</Badge>}
                  </div>
                </div>
              </div>
            </div>

            {/* Job Logistics */}
            <div>
              <h2 className="text-[20px] font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>Job Logistics</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-surface rounded-xl border border-outline-variant p-4">
                  <p className="text-[10px] uppercase font-semibold text-secondary mb-2" style={{ fontFamily: 'var(--font-label)' }}>Date & Time</p>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary">calendar_month</span>
                    <div className="flex-1">
                      <input 
                        type="text" 
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        className="font-medium bg-transparent border-b border-outline-variant outline-none w-full mb-1" 
                      />
                      <input 
                        type="text" 
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        className="text-sm text-secondary bg-transparent border-b border-outline-variant outline-none w-full" 
                      />
                    </div>
                  </div>
                </div>
                
                <div className="bg-surface rounded-xl border border-outline-variant p-4">
                  <p className="text-[10px] uppercase font-semibold text-secondary mb-2" style={{ fontFamily: 'var(--font-label)' }}>Work Address</p>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary">location_on</span>
                    <div className="flex-1">
                      <input 
                         type="text" 
                         value={address}
                         onChange={(e) => setAddress(e.target.value)}
                         className="font-medium bg-transparent border-b border-outline-variant outline-none w-full mb-1" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-[20px] font-bold" style={{ fontFamily: 'var(--font-display)' }}>Payment Method</h2>
                <button className="text-primary font-bold text-sm hover:underline">Secure Checkout</button>
              </div>
              <div className="bg-surface rounded-xl border border-outline-variant p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-primary">
                    <span className="material-symbols-outlined">shield</span>
                  </div>
                  <div>
                    <p className="font-medium">Razorpay Secure</p>
                    <p className="text-sm text-secondary">UPI, Cards, NetBanking</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-primary">check_circle</span>
              </div>
            </div>

          </div>

          {/* Right Column: Price Breakdown */}
          <div>
            <div className="bg-white rounded-xl shadow-card border border-surface-variant p-6 sticky top-28">
              <h2 className="text-[20px] font-bold mb-6" style={{ fontFamily: 'var(--font-display)' }}>Price Breakdown</h2>
              
              <div className="space-y-4 mb-6 text-[16px]">
                <div className="flex justify-between text-secondary">
                  <span>Service Fee</span>
                  <span>₹{serviceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-secondary">
                  <span>Inspection Charges</span>
                  <span>₹{inspectionFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-secondary">
                  <span>Tax (GST 5%)</span>
                  <span>₹{tax.toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t border-surface-variant pt-4 mb-6 flex justify-between items-center">
                <span className="font-bold text-[18px]">Total</span>
                <span className="font-bold text-[24px] text-primary" style={{ fontFamily: 'var(--font-display)' }}>₹{total.toFixed(2)}</span>
              </div>

              <div className="bg-tertiary-fixed/30 rounded-lg p-4 mb-6 flex gap-3 text-sm text-on-tertiary-fixed border border-tertiary-fixed">
                <span className="material-symbols-outlined shrink-0 text-tertiary">info</span>
                <p>This amount will be held in escrow and only released after the job is completed to your satisfaction.</p>
              </div>
              
              {paymentError && (
                 <div className="mb-4 p-3 bg-error-container/30 text-error text-sm rounded-lg border border-error/20">
                    {paymentError}
                 </div>
              )}

              {!user && (
                 <div className="mb-4 p-3 bg-tertiary-fixed/30 text-on-tertiary-fixed-variant text-sm rounded-lg border border-tertiary/20">
                    You must sign in to hire professionals.
                 </div>
              )}

              <button 
                onClick={handleHire}
                disabled={isProcessing}
                className="flex items-center justify-center gap-2 w-full bg-primary text-white py-3.5 rounded-lg font-bold hover:bg-primary-container transition-colors shadow-sm mb-4 disabled:opacity-60"
              >
                <span>{isProcessing ? 'Processing Payment...' : 'Pay & Confirm'}</span>
                {!isProcessing && <span className="material-symbols-outlined text-[20px]">arrow_forward</span>}
              </button>
              
              <p className="text-xs text-center text-secondary">
                By confirming, you agree to our <a href="#" className="underline hover:text-primary">Service Terms</a>
              </p>
            </div>
          </div>

        </div>
      </div>
    </AppShell>
  );
}
