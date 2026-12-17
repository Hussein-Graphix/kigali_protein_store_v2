import { FormEvent, useState } from 'react';
import { Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';

interface OrderMessagesProps {
  orderId: string;
}

export default function OrderMessages({ orderId }: OrderMessagesProps) {
  const { user } = useAuth();
  const { messages, messagesError, sendOrderMessage } = useOrders();
  const [draft, setDraft] = useState('');
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);

  if (!user || (user.role !== 'customer' && user.role !== 'admin')) return null;

  const conversation = messages.filter((message) => message.orderId === orderId);

  const submitMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    setSendError('');
    try {
      await sendOrderMessage(orderId, draft);
      setDraft('');
    } catch (error) {
      setSendError(error instanceof Error ? error.message : 'Unable to send your message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mt-5 border-t border-zinc-800 pt-4" aria-label="Order messages">
      <h3 className="text-sm font-bold text-white">Messages with the store</h3>
      {messagesError ? (
        <p className="mt-3 text-xs text-zinc-500">Messaging is unavailable until the setup migration is applied.</p>
      ) : (
        <div className="mt-3 max-h-64 space-y-3 overflow-y-auto" aria-live="polite">
          {conversation.length === 0 ? (
            <p className="text-xs text-zinc-500">No messages yet. Send a message to discuss this order.</p>
          ) : conversation.map((message) => {
            const sentByCurrentUser = message.senderId === user.id;
            const senderLabel = sentByCurrentUser
              ? 'You'
              : user.role === 'admin' ? 'Customer' : 'Store team';
            return (
              <div
                key={message.id}
                className={`max-w-[90%] rounded-sm px-3 py-2 text-sm ${
                  sentByCurrentUser
                    ? 'ml-auto bg-orange-500/15 text-orange-100'
                    : 'bg-zinc-800 text-zinc-200'
                }`}
              >
                <div className="flex flex-wrap justify-between gap-3 text-[11px] text-zinc-400">
                  <span>{senderLabel}</span>
                  <time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString('en-RW')}</time>
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words">{message.body}</p>
              </div>
            );
          })}
        </div>
      )}
      {sendError && <p role="alert" className="mt-3 text-xs text-red-400">{sendError}</p>}
      <form onSubmit={(event) => void submitMessage(event)} className="mt-3 flex items-end gap-2">
        <label className="sr-only" htmlFor={`order-message-${orderId}`}>Write a message</label>
        <textarea
          id={`order-message-${orderId}`}
          value={draft}
          maxLength={2000}
          rows={2}
          disabled={Boolean(messagesError) || sending}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Write a message about this order"
          className="min-w-0 flex-1 resize-y rounded-sm border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={Boolean(messagesError) || sending || !draft.trim()}
          className="btn-primary shrink-0 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Send message"
        >
          <Send size={16} />
        </button>
      </form>
    </section>
  );
}
