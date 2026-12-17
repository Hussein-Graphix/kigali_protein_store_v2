import { useState } from 'react';
import { Check, Mail } from 'lucide-react';
import { useOrders } from '../context/OrderContext';

export default function OrderInbox() {
  const { notifications, loading, markNotificationRead } = useOrders();
  const [actionError, setActionError] = useState('');
  const unreadCount = notifications.filter((notification) => !notification.isRead).length;

  const markRead = async (notificationId: string) => {
    setActionError('');
    try {
      await markNotificationRead(notificationId);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to update this inbox message.');
    }
  };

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
          {notifications.map((notification) => (
            <article
              key={notification.id}
              className={`p-5 card ${notification.isRead ? 'opacity-75' : 'border-orange-500/40'}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">{notification.title}</p>
                  <p className="mt-1 text-sm text-zinc-300">{notification.message}</p>
                  <p className="mt-2 text-xs text-zinc-500">
                    {notification.orderId ? `Order ${notification.orderId}` : 'Order record removed'}
                    {' · '}{new Date(notification.createdAt).toLocaleString('en-RW')}
                  </p>
                </div>
                {!notification.isRead && (
                  <button
                    type="button"
                    onClick={() => void markRead(notification.id)}
                    className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-orange-300 border border-orange-500/40 rounded-sm hover:bg-orange-500/10"
                  >
                    <Check size={14} />
                    Mark as read
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
