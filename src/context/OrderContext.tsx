
'use client';

import type { MockAdminOrder } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, onSnapshot, doc, updateDoc, query, where, orderBy } from 'firebase/firestore';
import { useAuth } from './AuthContext';

interface OrderContextType {
  orders: MockAdminOrder[];
  addOrder: (order: Omit<MockAdminOrder, 'id'>) => Promise<void>;
  updateOrderStatus: (orderId: string, status: MockAdminOrder['status']) => Promise<void>;
  loading: boolean;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider = ({ children }: { children: ReactNode }) => {
  const [orders, setOrders] = useState<MockAdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const ordersCollectionRef = collection(db, 'orders');
    
    let q;
    if (user.isAdmin) {
      // Admin sees all orders
      q = query(ordersCollectionRef, orderBy('date', 'desc'));
    } else {
      // Regular user sees only their own orders
      q = query(ordersCollectionRef, where('customerId', '==', user.id), orderBy('date', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as MockAdminOrder[];
      setOrders(ordersData);
      setLoading(false);
    }, (error) => {
        console.error("Error fetching orders:", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const addOrder = async (order: Omit<MockAdminOrder, 'id'>) => {
    await addDoc(collection(db, 'orders'), order);
  };

  const updateOrderStatus = async (orderId: string, status: MockAdminOrder['status']) => {
    const orderDocRef = doc(db, 'orders', orderId);
    await updateDoc(orderDocRef, { status });
  };

  return (
    <OrderContext.Provider value={{ orders, addOrder, updateOrderStatus, loading }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};
