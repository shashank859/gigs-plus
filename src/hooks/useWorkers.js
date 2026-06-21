import { useState, useEffect } from 'react';
import { getWorkers } from '@/lib/firestore';
import { MOCK_WORKERS } from '@/lib/constants';
import { isFirebaseConfigured } from '@/lib/firebase';

export function useWorkers(filters = {}) {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchWorkers() {
      setLoading(true);
      setError(null);
      
      try {
        if (!isFirebaseConfigured) {
          // Fallback to mock data if Firebase is not configured
          let mockData = [...MOCK_WORKERS];
          
          if (filters.category) {
            mockData = mockData.filter(w => w.category === filters.category);
          }
          if (filters.minRating) {
            mockData = mockData.filter(w => w.rating >= filters.minRating);
          }
          if (filters.sortBy === 'rating') {
            mockData.sort((a, b) => b.rating - a.rating);
          } else if (filters.sortBy === 'price') {
            mockData.sort((a, b) => a.startingPrice - b.startingPrice);
          }
          
          if (filters.limitCount) {
            mockData = mockData.slice(0, filters.limitCount);
          }
          
          if (isMounted) {
            setWorkers(mockData);
            setLoading(false);
          }
          return;
        }

        // Fetch from Firestore
        const data = await getWorkers(filters);
        if (isMounted) {
          setWorkers(data);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching workers:', err);
        if (isMounted) {
          setError(err.message || 'Failed to fetch workers');
          // Fallback to mock data on error
          setWorkers(MOCK_WORKERS); 
          setLoading(false);
        }
      }
    }

    fetchWorkers();

    return () => {
      isMounted = false;
    };
  }, [JSON.stringify(filters)]); // Re-fetch when filters change (stringify to avoid deep comparison issues for simple objects)

  return { workers, loading, error };
}
