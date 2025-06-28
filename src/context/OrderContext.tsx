
'use client';

import type { MockAdminOrder } from '@/types';
import { allMockAdminOrders as initialOrders } from '@/data/mock-data';
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface OrderContextType {
  orders: MockAdminOrder[];
  addOrder: (order: MockAdminOrder) => void;
  updateOrderStatus: (orderId: string, status: MockAdminOrder['status']) => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider = ({ children }: { children: ReactNode }) => {
  const [orders, setOrders] = useState<MockAdminOrder[]>(initialOrders);

  const addOrder = (order: MockAdminOrder) => {
    setOrders((prevOrders) => [order, ...prevOrders]);
  };

  const updateOrderStatus = (orderId: string, status: MockAdminOrder['status']) => {
    setOrders((prevOrders) =>
      prevOrders.map((o) =>
        o.id === orderId ? { ...o, status } : o
      )
    );
  };

  return (
    <OrderContext.Provider value={{ orders, addOrder, updateOrderStatus }}>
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
