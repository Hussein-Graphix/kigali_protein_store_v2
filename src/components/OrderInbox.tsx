import { useState } from 'react';
import { Check, CheckCircle, ChevronDown, Mail } from 'lucide-react';
import { useOrders, type Order } from '../context/OrderContext';
import OrderItemsReview from './OrderItemsReview';

interface OrderInboxProps {
  canApproveOrders?: boolean;
  approvingOrderId?: string | null;
  onApproveOrder?: (orderId: string) => void;
}

export default function OrderInbox({
  canApproveOrders = false,
  approvingOrderId = null,
  onApproveOrder,
}: OrderInboxProps) {
  const { orders, notifications, loading, markNotificationRead } = useOrders();
  const [actionError, setActionError] = useState('');
  const [expandedNotificationId, setExpandedNotificationId] = useState<string | null>(null);
  const unreadCount = notifications.filter((notification) => !notification.isRead).length;

  const openNotification = async (notificationId: string) => {
    setActionError('');
    setExpandedNotificationId((current) => current === notificationId ? null : notificationId);
    const notification = notifications.find((item) => item.id === notificationId);
    if (!notification || notification.isRead) return;
    try {
      await markNotificationRead(notificationId);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to update this inbox message.');
    }
  };

  const markRead = async (notificationId: string) => {
    setActionError('');
    try {
      await markNotificationRead(notificationId);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to update this inbox message.');
    }
  };

  const findOrder = (orderId: string | null): Order | undefined =>
    orderId ? orders.find((order) => order.id === orderId) : undefined;

  return (
    <section className="mb-12">
      <div className="flex items-center gap-3 mb-4">
        <Mail className="text-orange-500" size={20} />
        <h2 className="text-xl font-bold text-white">Inbox</h2>
        {unreadCount > 0 && (
          <span className="px-2 py-1 text-xs font-bold text-orange-300 rounded-full bg-orange-500/15">
            {unreadCount} unread
          </span>
        )}
      </div>
      {actionError && <p role="alert" className="mb-4 text-sm text-red-400">{actionError}</p>}
      {loading ? (
        <div className="p-6 text-center card text-zinc-400">Loading inbox…</div>
      ) : notifications.length === 0 ? (
        <div className="p-6 text-center card text-zinc-400">No inbox messages yet.</div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => {
            const order = findOrder(notification.orderId);
            const isExpanded = expandedNotificationId === notification.id;
            return (
              <article
                key={notification.id}
                className={`p-5 card ${notification.isRead ? 'opacity-90' : 'border-orange-500/40'}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-white">{notification.title}</p>
                    <p className="mt-1 text-sm text-zinc-300">{notification.message}</p>
                    <p className="mt-2 text-xs text-zinc-500">
                      {notification.orderId ? `Order ${notification.orderId}` : 'Order record removed'}
                      {' · '}{new Date(notification.createdAt).toLocaleString('en-RW')}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {order && (
                      <button
                        type="button"
                        onClick={() => void openNotification(notification.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-2 rounded-sm border border-zinc-700 px-3 py-2 text-xs font-semibold text-white hover:border-orange-500"
                      >
                        Review order
                        <ChevronDown size={14} className={isExpanded ? 'rotate-180 transition-transform' : 'transition-transform'} />
                      </button>
                    )}
                    {!notification.isRead && (
                      <button
                        type="button"
                        onClick={() => void markRead(notification.id)}
                        className="inline-flex items-center gap-2 rounded-sm border border-orange-500/40 px-3 py-2 text-xs font-semibold text-orange-300 hover:bg-orange-500/10"
                      >
                        <Check size={14} />
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
                {isExpanded && order && (
                  <div className="mt-4 border-t border-zinc-800 pt-4">
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-3 text-sm">
                      <div>
                        <p className="font-semibold text-white">{order.customerName}</p>
                        <p className="mt-1 text-zinc-400">{order.customerPhone}</p>
                        <p className="text-zinc-400">{order.deliveryAddress}</p>
                      </div>
                      <span className={`rounded-sm px-2 py-1 text-xs font-semibold ${
                        order.status === 'Approved' ? 'bg-green-500/10 text-green-400' : 'bg-orange-500/10 text-orange-300'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    <OrderItemsReview items={order.items} />
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-3">
                      <p className="text-sm font-bold text-white">
                        Total: <span className="text-orange-400">{new Intl.NumberFormat('en-RW').format(Math.round(order.total))} RWF</span>
                      </p>
                      {canApproveOrders && order.status === 'Pending approval' && onApproveOrder && (
                        <button
                          type="button"
                          disabled={approvingOrderId === order.id}
                          onClick={() => onApproveOrder(order.id)}
                          className="btn-primary py-2 px-3 text-sm disabled:opacity-50"
                        >
                          <CheckCircle size={15} />
                          {approvingOrderId === order.id ? 'Approving…' : 'Approve this order'}
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {isExpanded && !order && (
                  <p className="mt-4 border-t border-zinc-800 pt-4 text-sm text-zinc-500">
                    The associated order details are no longer available.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
