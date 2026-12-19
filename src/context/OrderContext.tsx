import React, { createContext, useContext, useEffect, useState } from 'react';
import type { CartItem, ProductSelection } from './CartContext';
import type { Product } from '../data/products';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';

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

export interface OrderNotification {
  id: string;
  orderId: string | null;
  kind: 'order_received' | 'order_approved';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface DatabaseOrderItem {
  id: string;
  product_snapshot: Product;
  quantity: number;
  selection: ProductSelection;
}

interface DatabaseOrder {
  id: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  payment_details: string;
  created_at: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: OrderStatus;
  order_items: DatabaseOrderItem[];
}

interface DatabaseOrderNotification {
  id: string;
  order_id: string | null;
  kind: OrderNotification['kind'];
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface OrderContextValue {
  orders: Order[];
  notifications: OrderNotification[];
  loading: boolean;
  error: string | null;
  createOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status'>) => Promise<{
    order: Order;
    emailWarning: string | null;
  }>;
  approveOrder: (orderId: string) => Promise<string | null>;
  deleteApprovedOrder: (orderId: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
}

const OrderContext = createContext<OrderContextValue | null>(null);

const fromDatabaseOrder = (row: DatabaseOrder): Order => ({
  id: row.id,
  userId: row.user_id || '',
  customerName: row.customer_name,
  customerPhone: row.customer_phone,
  deliveryAddress: row.delivery_address,
  paymentDetails: row.payment_details,
  createdAt: row.created_at,
  subtotal: Number(row.subtotal),
  deliveryFee: Number(row.delivery_fee),
  total: Number(row.total),
  status: row.status,
  items: (row.order_items || []).map((item) => ({
    id: item.id,
    product: item.product_snapshot,
    quantity: item.quantity,
    selection: item.selection || {},
  })),
});

const fromDatabaseNotification = (row: DatabaseOrderNotification): OrderNotification => ({
  id: row.id,
  orderId: row.order_id,
  kind: row.kind,
  title: row.title,
  message: row.message,
  isRead: row.is_read,
  createdAt: row.created_at,
});

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'An unexpected order data error occurred.';

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const userRole = user?.role;
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<OrderNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase;
    if (authLoading) return;
    if (!client || !userId) {
      setOrders([]);
      setNotifications([]);
      setErrorMessage(null);
      setLoading(false);
      return;
    }

    let active = true;
    const refreshOrders = async () => {
      const [ordersResult, notificationsResult] = await Promise.all([
        client.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }),
        client.from('order_notifications').select('*').order('created_at', { ascending: false }),
      ]);
      if (ordersResult.error) throw new Error(`Could not load shared orders: ${ordersResult.error.message}`);
      if (notificationsResult.error) {
        throw new Error(`Could not load your order inbox: ${notificationsResult.error.message}`);
      }
      if (active) {
        setOrders((ordersResult.data as DatabaseOrder[]).map(fromDatabaseOrder));
        setNotifications((notificationsResult.data as DatabaseOrderNotification[]).map(fromDatabaseNotification));
        setErrorMessage(null);
      }
    };

    setLoading(true);
    void refreshOrders()
      .catch((error: unknown) => {
        if (active) setErrorMessage(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    let channel = client.channel(`shared-orders-${userId}`);
    if (userRole !== 'admin') {
      channel = channel
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `user_id=eq.${userId}`,
        }, () => {
          void refreshOrders().catch((error: unknown) => {
            if (active) setErrorMessage(getErrorMessage(error));
          });
        })
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'order_items',
        }, () => {
          void refreshOrders().catch((error: unknown) => {
            if (active) setErrorMessage(getErrorMessage(error));
          });
        });
    } else {
      channel = channel
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
          void refreshOrders().catch((error: unknown) => {
            if (active) setErrorMessage(getErrorMessage(error));
          });
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'order_items' }, () => {
          void refreshOrders().catch((error: unknown) => {
            if (active) setErrorMessage(getErrorMessage(error));
          });
        });
    }
    channel = channel.on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'order_notifications',
      filter: `recipient_id=eq.${userId}`,
    }, () => {
      void refreshOrders().catch((error: unknown) => {
        if (active) setErrorMessage(getErrorMessage(error));
      });
    });
    channel = channel.subscribe((status) => {
      if (active && (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')) {
        setErrorMessage(`Live order updates are unavailable (${status}).`);
      }
    });

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, [authLoading, userId, userRole]);

  const createOrder = async (
    order: Omit<Order, 'id' | 'createdAt' | 'status'>
  ): Promise<{ order: Order; emailWarning: string | null }> => {
    if (!userId) throw new Error('Sign in before placing an order so you can receive its approval in your account inbox.');
    if (!supabase) {
      throw new Error('Order submission is unavailable until Supabase is configured.');
    }

    const { data, error } = await supabase.rpc('create_order', {
      p_customer_name: order.customerName,
      p_customer_phone: order.customerPhone,
      p_delivery_address: order.deliveryAddress,
      p_payment_details: order.paymentDetails,
      p_delivery_fee: order.deliveryFee,
      p_items: order.items.map((item) => ({
        product_id: item.product.id,
        product_snapshot: item.product,
        unit_price: item.product.price,
        quantity: item.quantity,
        selection: item.selection,
      })),
    });
    if (error) throw new Error(`Could not submit order: ${error.message}`);
    if (!data) throw new Error('The server did not return the saved order.');

    const savedOrder = data as Pick<DatabaseOrder, 'id' | 'created_at' | 'status' | 'user_id'>;
    const createdOrder: Order = {
      ...order,
      id: savedOrder.id,
      userId: savedOrder.user_id || order.userId,
      createdAt: savedOrder.created_at,
      status: savedOrder.status,
    };
    setOrders((current) => [createdOrder, ...current.filter((item) => item.id !== createdOrder.id)]);
    setErrorMessage(null);

    let emailWarning: string | null = null;
    try {
      const { error: emailError, data: emailResult } = await supabase.functions.invoke('send-order-email', {
        body: { action: 'order_received', orderId: createdOrder.id },
      });
      if (emailError || emailResult?.sent !== true) {
        emailWarning = 'Order saved, but the admin email could not be sent. Admins can still see it in the app inbox.';
      }
    } catch {
      emailWarning = 'Order saved, but the admin email could not be sent. Admins can still see it in the app inbox.';
    }
    return { order: createdOrder, emailWarning };
  };

  const approveOrder = async (orderId: string): Promise<string | null> => {
    if (!supabase) throw new Error('Order management is unavailable until Supabase is configured.');
    const { data, error } = await supabase
      .from('orders')
      .update({ status: 'Approved' })
      .eq('id', orderId)
      .select('id')
      .single();
    if (error) throw new Error(`Could not approve order: ${error.message}`);
    if (!data) throw new Error('The order was not found or you do not have permission to approve it.');
    setOrders((current) => current.map((order) =>
      order.id === orderId ? { ...order, status: 'Approved' } : order
    ));

    try {
      const { error: emailError, data: emailResult } = await supabase.functions.invoke('send-order-email', {
        body: { action: 'order_approved', orderId },
      });
      if (emailError) return 'Order approved in the app, but the customer email could not be sent.';
      if (emailResult?.reason === 'customer_opted_out') {
        return 'Order approved in the app. The customer is not subscribed to approval emails.';
      }
      if (emailResult?.sent !== true) return 'Order approved in the app, but email delivery is unavailable.';
      return null;
    } catch {
      return 'Order approved in the app, but the customer email could not be sent.';
    }
  };

  const deleteApprovedOrder = async (orderId: string) => {
    if (!supabase) throw new Error('Order management is unavailable until Supabase is configured.');
    const { data, error } = await supabase
      .from('orders')
      .delete()
      .eq('id', orderId)
      .eq('status', 'Approved')
      .select('id')
      .maybeSingle();
    if (error) throw new Error(`Could not delete order: ${error.message}`);
    if (!data) throw new Error('Only approved orders can be deleted.');
    setOrders((current) => current.filter((order) => order.id !== orderId));
  };

  const markNotificationRead = async (notificationId: string) => {
    if (!supabase) throw new Error('Order inbox is unavailable until Supabase is configured.');
    const { error } = await supabase.rpc('mark_order_notification_read', {
      p_notification_id: notificationId,
    });
    if (error) throw new Error(`Could not update your inbox: ${error.message}`);
    setNotifications((current) => current.map((notification) =>
      notification.id === notificationId ? { ...notification, isRead: true } : notification
    ));
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        notifications,
        loading,
        error: errorMessage,
        createOrder,
        approveOrder,
        deleteApprovedOrder,
        markNotificationRead,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) throw new Error('useOrders must be used within an OrderProvider');
  return context;
}
