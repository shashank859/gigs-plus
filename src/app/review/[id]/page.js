'use client';

import { use, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { useOrder } from '@/hooks/useOrder';
import { submitReview } from '@/lib/firestore';

const RATING_LABELS = {
  1: 'POOR',
  2: 'FAIR',
  3: 'GOOD',
  4: 'VERY GOOD',
  5: 'EXCELLENT',
};

const TAGS = ['Punctual', 'Professional', 'Great Value', 'Clean Workspace', 'Expert Skills'];

export default function RateReviewPage({ params }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { order, loading } = useOrder(resolvedParams.id);

  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState(['Professional', 'Punctual']);
  const [reviewText, setReviewText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (loading) {
     return (
        <AppShell hideTopBar>
           <div className="flex h-screen items-center justify-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
           </div>
        </AppShell>
     )
  }

  if (!loading && !order) {
    notFound();
  }

  const toggleTag = (tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      const reviewData = {
        orderId: order.id,
        workerId: order.workerId,
        employerId: order.employerId,
        authorName: order.employerName || 'User',
        authorInitials: (order.employerName || 'U').charAt(0),
        rating,
        tags: selectedTags,
        text: reviewText,
        date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      };
      
      await submitReview(reviewData);
      router.push('/orders');
    } catch (err) {
      console.error('Failed to submit review:', err);
      alert('Failed to submit review. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell hideTopBar>
      <header className="bg-surface flex items-center h-20 px-4 md:px-10 border-b border-surface-variant relative justify-center">
        <Link href="/orders" className="absolute left-4 md:left-10 p-2 hover:bg-secondary-container/50 rounded-full transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <h1 className="text-[18px] font-medium text-on-surface">
          Review Gig
        </h1>
      </header>

      <div className="px-4 py-10 max-w-lg mx-auto text-center">
        
        {/* Worker Image */}
        <div className="w-28 h-28 mx-auto rounded-full overflow-hidden border-4 border-primary/20 p-1 mb-6">
          <div className="w-full h-full rounded-full overflow-hidden bg-surface-container flex items-center justify-center">
            {order.workerPhoto ? (
               <img src={order.workerPhoto} alt={order.workerName} className="w-full h-full object-cover" />
            ) : (
               <span className="text-[32px] font-bold text-secondary">{order.workerName?.charAt(0) || 'P'}</span>
            )}
          </div>
        </div>

        <h2 className="text-[24px] font-medium mb-2" style={{ fontFamily: 'var(--font-display)' }}>Job Completed!</h2>
        <p className="text-secondary text-[16px] mb-8">How was your experience with {order.workerName?.split(' ')[0] || 'the professional'}?</p>

        {/* Rating Stars */}
        <div className="flex justify-center gap-2 mb-6">
          {[1, 2, 3, 4, 5].map((star) => (
            <span 
              key={star} 
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              onClick={() => setRating(star)}
              className={`material-symbols-outlined text-[40px] cursor-pointer hover:scale-110 transition-transform ${
                star <= (hoveredRating || rating) ? 'text-gold-rating' : 'text-outline-variant'
              }`} 
              style={{ fontVariationSettings: star <= (hoveredRating || rating) ? "'FILL' 1" : "'FILL' 0" }}
            >
              star
            </span>
          ))}
        </div>
        
        <p className="text-primary font-medium text-[20px] mb-10 tracking-wide uppercase" style={{ fontFamily: 'var(--font-display)' }}>
          {RATING_LABELS[hoveredRating || rating]}
        </p>

        {/* Form area starts left-aligned */}
        <div className="text-left space-y-8">
          
          {/* Quick Tags */}
          <div>
            <h3 className="text-[18px] font-medium mb-4">What went well?</h3>
            <div className="flex flex-wrap gap-3">
              {TAGS.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button 
                    key={tag} 
                    onClick={() => toggleTag(tag)}
                    className={`px-5 py-2.5 rounded-full border text-[14px] transition-colors ${
                      isSelected ? 'border-primary text-primary bg-primary/5 font-semibold' : 'border-outline-variant text-secondary hover:border-secondary'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detailed Review */}
          <div>
            <h3 className="text-[18px] font-medium mb-4">Share more details</h3>
            <textarea 
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="w-full border border-outline-variant rounded-xl p-4 min-h-[140px] focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all resize-none text-[16px]"
              placeholder="Tell us about your experience..."
            ></textarea>
          </div>

          {/* Submit Button */}
          <button 
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="block w-full bg-primary text-white text-center py-4 rounded-xl font-bold text-[18px] shadow-card hover:bg-primary-container transition-all active:scale-95 disabled:opacity-60"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>

      </div>
    </AppShell>
  );
}
