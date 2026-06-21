import { useState, useEffect } from 'react';
import { getWorkerById, getWorkerReviews } from '@/lib/firestore';
import { MOCK_WORKERS, MOCK_REVIEWS } from '@/lib/constants';
import { isFirebaseConfigured } from '@/lib/firebase';

export function useWorker(workerId) {
  const [worker, setWorker] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchWorkerData() {
      if (!workerId) return;
      
      setLoading(true);
      setError(null);
      
      try {
        if (!isFirebaseConfigured) {
          // Fallback to mock data
          const mockWorker = MOCK_WORKERS.find(w => w.id === workerId);
          const mockReviews = MOCK_REVIEWS.filter(r => r.workerId === workerId);
          
          if (isMounted) {
            setWorker(mockWorker || null);
            setReviews(mockReviews || []);
            setLoading(false);
          }
          return;
        }

        // Fetch from Firestore
        const [workerData, reviewsData] = await Promise.all([
          getWorkerById(workerId),
          getWorkerReviews(workerId)
        ]);
        
        if (isMounted) {
          setWorker(workerData);
          setReviews(reviewsData || []);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching worker details:', err);
        if (isMounted) {
          setError(err.message || 'Failed to fetch worker details');
          // Fallback to mock on error
          setWorker(MOCK_WORKERS.find(w => w.id === workerId) || null);
          setReviews(MOCK_REVIEWS.filter(r => r.workerId === workerId) || []);
          setLoading(false);
        }
      }
    }

    fetchWorkerData();

    return () => {
      isMounted = false;
    };
  }, [workerId]);

  return { worker, reviews, loading, error };
}
