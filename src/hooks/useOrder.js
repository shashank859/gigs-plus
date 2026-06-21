import { useState, useEffect } from 'react';
import { getOrderById } from '@/lib/firestore';
import { MOCK_ORDERS } from '@/lib/constants';
import { isFirebaseConfigured } from '@/lib/firebase';

export function useOrder(orderId) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchOrderData() {
      if (!orderId) return;
      
      setLoading(true);
      setError(null);
      
      try {
        if (!isFirebaseConfigured) {
          // Fallback to mock data
          const mockOrder = MOCK_ORDERS.find(o => o.id === orderId) || MOCK_ORDERS[0];
          
          if (isMounted) {
            setOrder(mockOrder);
            setLoading(false);
          }
          return;
        }

        // Fetch from Firestore
        const orderData = await getOrderById(orderId);
        
        if (isMounted) {
          setOrder(orderData);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching order details:', err);
        if (isMounted) {
          setError(err.message || 'Failed to fetch order details');
          // Fallback to mock on error
          setOrder(MOCK_ORDERS.find(o => o.id === orderId) || MOCK_ORDERS[0]);
          setLoading(false);
        }
      }
    }

    fetchOrderData();

    return () => {
      isMounted = false;
    };
  }, [orderId]);

  return { order, loading, error };
}
