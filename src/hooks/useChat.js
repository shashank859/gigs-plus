import { useState, useEffect } from 'react';
import { getOrCreateChat, subscribeToMessages, sendMessage } from '@/lib/firestore';
import { isFirebaseConfigured } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';

export function useChat(orderId, workerId) {
  const { user } = useAuth();
  const [chatId, setChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe = null;

    async function initChat() {
      if (!user || !workerId || !orderId) return;

      try {
        if (!isFirebaseConfigured) {
          // Demo mode mock messages
          setMessages([
            { id: '1', text: 'Hello sir, I have received your request.', senderId: workerId, createdAt: new Date(Date.now() - 60000) },
            { id: '2', text: 'Hi. Yes, the main socket is sparking.', senderId: user.uid, createdAt: new Date() }
          ]);
          setLoading(false);
          return;
        }

        const id = await getOrCreateChat(user.uid, workerId, orderId);
        setChatId(id);

        unsubscribe = subscribeToMessages(id, (newMessages) => {
          setMessages(newMessages);
          setLoading(false);
        });

      } catch (error) {
        console.error('Error initializing chat:', error);
        setLoading(false);
      }
    }

    initChat();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user, workerId, orderId]);

  const sendNewMessage = async (text) => {
    if (!text.trim() || !user) return;

    if (!isFirebaseConfigured) {
      // Demo mode: just add locally
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text,
        senderId: user.uid,
        createdAt: new Date()
      }]);
      return;
    }

    if (chatId) {
      await sendMessage(chatId, {
        text,
        senderId: user.uid,
      });
    }
  };

  return { messages, loading, sendNewMessage };
}
