import { useState, useEffect } from 'react';
import { getOrdersByUser } from '@/lib/firestore';
import { MOCK_ORDERS, MOCK_COMPLETED_ORDERS } from '@/lib/constants';
import { useAuth } from '@/context/AuthContext';
import { isFirebaseConfigured } from '@/lib/firebase';

export function useOrders() {
  const { user, profile } = useAuth();
  const [activeOrders, setActiveOrders] = useState([]);
  const [pastOrders, setPastOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchOrders() {
      if (!user) {
         setLoading(false);
         return;
      }
      
      setLoading(true);
      setError(null);
      
      try {
        if (!isFirebaseConfigured) {
          // Fallback to mock data
          if (isMounted) {
            setActiveOrders(MOCK_ORDERS);
            // mock completed orders need to be mapped to the same shape if they are rendered identically
            // but MOCK_COMPLETED_ORDERS is slightly different, we'll keep them as is
            setPastOrders(MOCK_COMPLETED_ORDERS);
            setLoading(false);
          }
          return;
        }

        // Fetch from Firestore
        const role = profile?.role || 'employer';
        const orders = await getOrdersByUser(user.uid, role);
        
        if (isMounted) {
          const active = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');
          const past = orders.filter(o => o.status === 'completed' || o.status === 'cancelled');
          
          setActiveOrders(active);
          setPastOrders(past);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
        if (isMounted) {
          setError(err.message || 'Failed to fetch orders');
          // Fallback to mock on error
          setActiveOrders(MOCK_ORDERS);
          setPastOrders(MOCK_COMPLETED_ORDERS);
          setLoading(false);
        }
      }
    }

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [user, profile?.role]);

  return { activeOrders, pastOrders, loading, error };
}
