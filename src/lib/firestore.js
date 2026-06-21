// ============================================================
// Firestore Helpers
// ============================================================

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

// --- Workers ---

export async function getWorkers({ category, minRating, maxPrice, sortBy = 'rating', limitCount = 20 } = {}) {
  let q = collection(db, 'workers');
  const constraints = [];

  if (category) {
    constraints.push(where('category', '==', category));
  }
  if (minRating) {
    constraints.push(where('rating', '>=', minRating));
  }
  if (sortBy === 'rating') {
    constraints.push(orderBy('rating', 'desc'));
  } else if (sortBy === 'price') {
    constraints.push(orderBy('startingPrice', 'asc'));
  }
  constraints.push(limit(limitCount));

  q = query(q, ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export async function getWorkerById(workerId) {
  const docRef = doc(db, 'workers', workerId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

// --- Orders ---

export async function createOrder(orderData) {
  const docRef = await addDoc(collection(db, 'orders'), {
    ...orderData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getOrdersByUser(userId, role = 'employer') {
  const field = role === 'employer' ? 'employerId' : 'workerId';
  const q = query(
    collection(db, 'orders'),
    where(field, '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export async function getOrderById(orderId) {
  const docRef = doc(db, 'orders', orderId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

export async function updateOrderStatus(orderId, status, message = '') {
  const orderRef = doc(db, 'orders', orderId);
  const orderSnap = await getDoc(orderRef);
  
  if (orderSnap.exists()) {
    const existingTimeline = orderSnap.data().timeline || [];
    await updateDoc(orderRef, {
      status,
      updatedAt: serverTimestamp(),
      timeline: [
        ...existingTimeline,
        {
          status,
          message,
          timestamp: new Date().toISOString(),
        },
      ],
    });
  }
}

// --- Reviews ---

export async function submitReview(reviewData) {
  const docRef = await addDoc(collection(db, 'reviews'), {
    ...reviewData,
    createdAt: serverTimestamp(),
  });
  
  // Update worker's aggregate rating
  const reviewsQuery = query(
    collection(db, 'reviews'),
    where('workerId', '==', reviewData.workerId)
  );
  const reviewsSnap = await getDocs(reviewsQuery);
  const reviews = reviewsSnap.docs.map((d) => d.data());
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  
  await updateDoc(doc(db, 'workers', reviewData.workerId), {
    rating: Math.round(avgRating * 10) / 10,
    reviewCount: reviews.length,
  });
  
  return docRef.id;
}

export async function getWorkerReviews(workerId) {
  const q = query(
    collection(db, 'reviews'),
    where('workerId', '==', workerId),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

// --- Chat ---

export function subscribeToMessages(chatId, callback) {
  const q = query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(messages);
  });
}

export async function sendMessage(chatId, messageData) {
  await addDoc(collection(db, 'chats', chatId, 'messages'), {
    ...messageData,
    createdAt: serverTimestamp(),
  });
  
  // Update last message on chat doc
  await updateDoc(doc(db, 'chats', chatId), {
    lastMessage: messageData.text,
    lastMessageAt: serverTimestamp(),
  });
}

export async function getOrCreateChat(employerId, workerId, orderId) {
  // Check for existing chat
  const q = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', employerId)
  );
  const snapshot = await getDocs(q);
  
  const existingChat = snapshot.docs.find((doc) => {
    const data = doc.data();
    return data.participants.includes(workerId) && data.orderId === orderId;
  });
  
  if (existingChat) {
    return existingChat.id;
  }
  
  // Create new chat
  const chatRef = await addDoc(collection(db, 'chats'), {
    participants: [employerId, workerId],
    orderId,
    lastMessage: '',
    lastMessageAt: serverTimestamp(),
    createdAt: serverTimestamp(),
  });
  
  return chatRef.id;
}

// --- Withdrawals ---

export async function requestWithdrawal(workerId, amount, bankAccount) {
  const docRef = await addDoc(collection(db, 'withdrawals'), {
    workerId,
    amount,
    bankAccount,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}
