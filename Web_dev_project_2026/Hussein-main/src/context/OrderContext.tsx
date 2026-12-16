import React, { createContext, useContext, useState } from 'react';
import type { CartItem } from './CartContext';

export type OrderStatus = 'Pending approval' | 'Approved';

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  paymentDetails: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
}

interface OrderContextValue {
  orders: Order[];
  createOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status'>) => Order;
  approveOrder: (orderId: string) => void;
  updateOrder: (orderId: string, update: Pick<Order, 'customerName' | 'customerPhone' | 'deliveryAddress' | 'paymentDetails' | 'deliveryFee' | 'items'>) => void;
  deleteApprovedOrder: (orderId: string) => void;
}

const ORDERS_KEY = 'kps-orders';
const OrderContext = createContext<OrderContextValue | null>(null);

const readOrders = (): Order[] => {
  const saved = localStorage.getItem(ORDERS_KEY);
  return saved ? JSON.parse(saved) : [];
};

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(readOrders);

  const persist = (nextOrders: Order[]) => {
    setOrders(nextOrders);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(nextOrders));
  };

  const createOrder = (order: Omit<Order, 'id' | 'createdAt' | 'status'>) => {
    const newOrder: Order = {
      ...order,
      id: `KigaliProteinStore-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: 'Pending approval',
    };
    persist([newOrder, ...orders]);
    return newOrder;
  };

  const approveOrder = (orderId: string) => {
    persist(orders.map((order) => order.id === orderId ? { ...order, status: 'Approved' } : order));
  };

  const updateOrder = (orderId: string, update: Pick<Order, 'customerName' | 'customerPhone' | 'deliveryAddress' | 'paymentDetails' | 'deliveryFee' | 'items'>) => {
    const subtotal = update.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    persist(orders.map((order) => order.id === orderId ? {
      ...order,
      ...update,
      subtotal,
      total: subtotal + update.deliveryFee,
    } : order));
  };

  const deleteApprovedOrder = (orderId: string) => {
    persist(orders.filter((order) => order.id !== orderId || order.status !== 'Approved'));
  };

  return <OrderContext.Provider value={{ orders, createOrder, approveOrder, updateOrder, deleteApprovedOrder }}>{children}</OrderContext.Provider>;
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) throw new Error('useOrders must be used within an OrderProvider');
  return context;
}
