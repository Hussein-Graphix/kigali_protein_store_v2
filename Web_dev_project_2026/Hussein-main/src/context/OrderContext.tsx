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
  archivedAt: string | null;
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

export interface OrderMessage {
  id: string;
  orderId: string;
  senderId: string;
  body: string;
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
  archived_at?: string | null;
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

interface DatabaseOrderMessage {
  id: string;
  order_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

interface OrderContextValue {
  orders: Order[];
  notifications: OrderNotification[];
  messages: OrderMessage[];
  loading: boolean;
  error: string | null;
  messagesError: string | null;
  createOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status' | 'archivedAt'>) => Promise<{
    order: Order;
    emailWarning: string | null;
  }>;
  approveOrder: (orderId: string) => Promise<string | null>;
  updateOrderDetails: (orderId: string, details: Pick<Order, 'customerName' | 'customerPhone' | 'deliveryAddress'>) => Promise<void>;
  archiveOrder: (orderId: string) => Promise<void>;
  restoreArchivedOrder: (orderId: string) => Promise<void>;
  sendOrderMessage: (orderId: string, body: string) => Promise<void>;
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
  archivedAt: row.archived_at || null,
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

const fromDatabaseMessage = (row: DatabaseOrderMessage): OrderMessage => ({
  id: row.id,
  orderId: row.order_id,
  senderId: row.sender_id,
  body: row.body,
  createdAt: row.created_at,
});

const isMissingMessagesSchema = (error: { code?: string; message: string }) =>
  error.code === '42P01'
  || error.code === 'PGRST205'
  || (error.message.toLowerCase().includes('order_messages')
    && error.message.toLowerCase().includes('schema cache'));

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'An unexpected order data error occurred.';

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const userRole = user?.role;
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<OrderNotification[]>([]);
  const [messages, setMessages] = useState<OrderMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [messagesAvailable, setMessagesAvailable] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (authLoading) return;
    if (!client || !userId) {
      setOrders([]);
      setNotifications([]);
      setMessages([]);
      setErrorMessage(null);
      setMessagesError(null);
      setMessagesAvailable(false);
      setLoading(false);
      return;
    }

    let active = true;
    const refreshOrders = async () => {
      const [ordersResult, notificationsResult, messagesResult] = await Promise.all([
        client.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }),
        client.from('order_notifications').select('*').order('created_at', { ascending: false }),
        client.from('order_messages').select('*').order('created_at', { ascending: true }),
      ]);
      if (ordersResult.error) throw new Error(`Could not load shared orders: ${ordersResult.error.message}`);
      if (notificationsResult.error) {
        throw new Error(`Could not load your order inbox: ${notificationsResult.error.message}`);
      }
      if (active) {
        setOrders((ordersResult.data as DatabaseOrder[]).map(fromDatabaseOrder));
        setNotifications((notificationsResult.data as DatabaseOrderNotification[]).map(fromDatabaseNotification));
        setMessages(messagesResult.error
          ? []
          : (messagesResult.data as DatabaseOrderMessage[]).map(fromDatabaseMessage));
        setMessagesError(messagesResult.error
          ? isMissingMessagesSchema(messagesResult.error)
            ? 'Apply 20261217050000_order_messaging.sql in the Supabase SQL Editor to enable in-app order messages.'
            : `Could not load order messages: ${messagesResult.error.message}`
          : null);
        setMessagesAvailable(!messagesResult.error);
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

  useEffect(() => {
    const client = supabase;
    if (authLoading || !client || !userId || !messagesAvailable) return;

    let active = true;
    const channel = client
      .channel(`order-messages-${userId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'order_messages',
      }, () => {
        void client
          .from('order_messages')
          .select('*')
          .order('created_at', { ascending: true })
          .then(({ data, error }) => {
            if (!active) return;
            if (error) {
              setMessagesError(`Could not refresh order messages: ${error.message}`);
              return;
            }
            setMessages((data as DatabaseOrderMessage[]).map(fromDatabaseMessage));
            setMessagesError(null);
          });
      })
      .subscribe((status) => {
        if (active && (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')) {
          setErrorMessage(`Live order messages are unavailable (${status}).`);
        }
      });

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, [authLoading, userId, messagesAvailable]);

  const createOrder = async (
    order: Omit<Order, 'id' | 'createdAt' | 'status' | 'archivedAt'>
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
    if (error) {
      if (error.message.toLowerCase().includes('no administrator account is configured to receive orders')) {
        throw new Error(
          'No administrator account is configured to receive orders. Promote the designated account to admin in Supabase, then try again. See supabase/README.md.'
        );
      }
      throw new Error(`Could not submit order: ${error.message}`);
    }
    if (!data) throw new Error('The server did not return the saved order.');

    const savedOrder = data as Pick<DatabaseOrder, 'id' | 'created_at' | 'status' | 'user_id'>;
    const createdOrder: Order = {
      ...order,
      id: savedOrder.id,
      userId: savedOrder.user_id || order.userId,
      createdAt: savedOrder.created_at,
      status: savedOrder.status,
      archivedAt: null,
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

  const updateOrderDetails = async (
    orderId: string,
    details: Pick<Order, 'customerName' | 'customerPhone' | 'deliveryAddress'>
  ) => {
    if (!supabase) throw new Error('Order management is unavailable until Supabase is configured.');
    if (userRole !== 'admin') throw new Error('Only administrators can update order details.');

    const customerName = details.customerName.trim();
    const customerPhone = details.customerPhone.trim();
    const deliveryAddress = details.deliveryAddress.trim();
    if (!customerName || !customerPhone || !deliveryAddress) {
      throw new Error('Customer name, phone number, and delivery address are required.');
    }

    const { data, error } = await supabase
      .from('orders')
      .update({
        customer_name: customerName,
        customer_phone: customerPhone,
        delivery_address: deliveryAddress,
      })
      .eq('id', orderId)
      .select('id')
      .maybeSingle();
    if (error) throw new Error(`Could not update order details: ${error.message}`);
    if (!data) throw new Error('The order was not found or you do not have permission to update it.');

    setOrders((current) => current.map((order) =>
      order.id === orderId
        ? { ...order, customerName, customerPhone, deliveryAddress }
        : order
    ));
  };

  const archiveOrder = async (orderId: string) => {
    if (!supabase) throw new Error('Order management is unavailable until Supabase is configured.');
    if (userRole !== 'admin') throw new Error('Only administrators can archive orders.');
    const archivedAt = new Date().toISOString();
    const { data, error } = await supabase
      .from('orders')
      .update({ archived_at: archivedAt })
      .eq('id', orderId)
      .is('archived_at', null)
      .select('id')
      .maybeSingle();
    if (error) throw new Error(`Could not archive order: ${error.message}`);
    if (!data) throw new Error('The order was not found or has already been archived.');
    setOrders((current) => current.map((order) =>
      order.id === orderId ? { ...order, archivedAt } : order
    ));
  };

  const restoreArchivedOrder = async (orderId: string) => {
    if (!supabase) throw new Error('Order management is unavailable until Supabase is configured.');
    if (userRole !== 'admin') throw new Error('Only administrators can restore archived orders.');
    const { data, error } = await supabase
      .from('orders')
      .update({ archived_at: null })
      .eq('id', orderId)
      .not('archived_at', 'is', null)
      .select('id')
      .maybeSingle();
    if (error) throw new Error(`Could not restore order: ${error.message}`);
    if (!data) throw new Error('The archived order was not found or has already been restored.');
    setOrders((current) => current.map((order) =>
      order.id === orderId ? { ...order, archivedAt: null } : order
    ));
  };

  const sendOrderMessage = async (orderId: string, body: string) => {
    if (!supabase || !userId) throw new Error('Sign in before sending an order message.');
    if (userRole !== 'customer' && userRole !== 'admin') {
      throw new Error('Only customers and administrators can use order messaging.');
    }
    if (messagesError) throw new Error(messagesError);
    const trimmedBody = body.trim();
    if (!trimmedBody) throw new Error('Enter a message before sending.');
    if (trimmedBody.length > 2000) throw new Error('Messages must be 2000 characters or fewer.');

    const { data, error } = await supabase
      .from('order_messages')
      .insert({
        order_id: orderId,
        sender_id: userId,
        body: trimmedBody,
      })
      .select('*')
      .single();
    if (error) {
      if (isMissingMessagesSchema(error)) {
        throw new Error('In-app order messaging is unavailable until migration 20261217050000_order_messaging.sql is applied.');
      }
      throw new Error(`Could not send your order message: ${error.message}`);
    }

    const createdMessage = fromDatabaseMessage(data as DatabaseOrderMessage);
    setMessages((current) => current.some((message) => message.id === createdMessage.id)
      ? current
      : [...current, createdMessage].sort((a, b) => a.createdAt.localeCompare(b.createdAt)));
    setMessagesError(null);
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
        messages,
        loading,
        error: errorMessage,
        messagesError,
        createOrder,
        approveOrder,
        updateOrderDetails,
        archiveOrder,
        restoreArchivedOrder,
        sendOrderMessage,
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
