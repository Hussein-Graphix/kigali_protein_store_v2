import { useEffect, useMemo, useState } from 'react';
import { Mail, MessageCircle, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface ConversationRow {
  id: string;
  customer_id: string;
  created_at: string;
  updated_at: string;
}

interface ProfileSummary {
  id: string;
  full_name: string;
  email: string;
  avatar_path: string | null;
}

interface SupportMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  recipient_role: 'admin' | 'customer';
  body: string;
  created_at: string;
  read_at: string | null;
}

export default function SupportInbox() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ConversationRow[]>([]);
  const [profiles, setProfiles] = useState<Record<string, ProfileSummary>>({});
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'admin';
  const userId = user?.id;
  const userRole = user?.role;
  const selectedConversation = conversations.find((item) => item.id === selectedConversationId);
  const selectedCustomer = selectedConversation ? profiles[selectedConversation.customer_id] : undefined;

  useEffect(() => {
    const client = supabase;
    if (!userId || !userRole || !client || !isSupabaseConfigured) {
      setLoading(false);
      setError('In-app messaging is unavailable until Supabase is configured.');
      return;
    }

    let active = true;
    const loadConversations = async () => {
      setLoading(true);
      setError('');
      try {
        let nextConversations: ConversationRow[];
        let nextProfiles: Record<string, ProfileSummary> = {};

        if (userRole === 'admin') {
          const [conversationResult, profileResult] = await Promise.all([
            client
              .from('support_conversations')
              .select('id, customer_id, created_at, updated_at')
              .order('updated_at', { ascending: false }),
            client
              .from('profiles')
              .select('id, full_name, email, avatar_path')
              .eq('role', 'customer'),
          ]);
          if (conversationResult.error) throw new Error(`Could not load message conversations: ${conversationResult.error.message}`);
          if (profileResult.error) throw new Error(`Could not load customer names for messages: ${profileResult.error.message}`);
          nextConversations = conversationResult.data as ConversationRow[];
          nextProfiles = Object.fromEntries(
            (profileResult.data as ProfileSummary[]).map((profile) => [profile.id, profile])
          );
        } else {
          const { data: conversationId, error: ensureError } = await client.rpc('ensure_my_support_conversation');
          if (ensureError) throw new Error(`Could not open your message inbox: ${ensureError.message}`);
          const { data, error: conversationError } = await client
            .from('support_conversations')
            .select('id, customer_id, created_at, updated_at')
            .eq('id', conversationId)
            .single();
          if (conversationError) throw new Error(`Could not load your message conversation: ${conversationError.message}`);
          nextConversations = [data as ConversationRow];
        }

        let unreadQuery = client
          .from('support_messages')
          .select('id, conversation_id')
          .is('read_at', null)
          .eq('recipient_role', userRole);
        if (userRole === 'customer') unreadQuery = unreadQuery.eq('recipient_id', userId);
        const { data: unreadData, error: unreadError } = await unreadQuery;
        if (unreadError) throw new Error(`Could not load unread message counts: ${unreadError.message}`);
        const nextUnreadCounts: Record<string, number> = {};
        (unreadData as Pick<SupportMessage, 'conversation_id'>[]).forEach(({ conversation_id }) => {
          nextUnreadCounts[conversation_id] = (nextUnreadCounts[conversation_id] || 0) + 1;
        });

        if (active) {
          setConversations(nextConversations);
          setProfiles(nextProfiles);
          setUnreadCounts(nextUnreadCounts);
          setSelectedConversationId((current) =>
            current && nextConversations.some((item) => item.id === current)
              ? current
              : nextConversations[0]?.id || null
          );
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load in-app messages.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadConversations();
    const channel = client
      .channel(`support-inbox-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'support_conversations' }, () => {
        void loadConversations();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'support_messages' }, () => {
        void loadConversations();
      })
      .subscribe((status) => {
        if (active && (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')) {
          setError(`Live inbox updates are unavailable (${status}).`);
        }
      });

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, [userId, userRole]);

  useEffect(() => {
    const client = supabase;
    if (!client || !userId || !selectedConversationId) {
      setMessages([]);
      return;
    }

    let active = true;
    const loadMessages = async () => {
      const { data, error: messageError } = await client
        .from('support_messages')
        .select('id, conversation_id, sender_id, recipient_role, body, created_at, read_at')
        .eq('conversation_id', selectedConversationId)
        .order('created_at', { ascending: true });
      if (messageError) throw new Error(`Could not load this conversation: ${messageError.message}`);
      if (active) setMessages(data as SupportMessage[]);
    };

    const openConversation = async () => {
      try {
        const { error: markError } = await client.rpc('mark_support_messages_read', {
          p_conversation_id: selectedConversationId,
        });
        if (active && markError) setError(`Could not mark messages as read: ${markError.message}`);
        await loadMessages();
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load this conversation.');
      }
    };
    void openConversation();

    const channel = client
      .channel(`support-thread-${selectedConversationId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'support_messages',
        filter: `conversation_id=eq.${selectedConversationId}`,
      }, () => {
        void loadMessages().catch((loadError: unknown) => {
          if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to refresh this conversation.');
        });
      })
      .subscribe((status) => {
        if (active && (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')) {
          setError(`Live conversation updates are unavailable (${status}).`);
        }
      });

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, [selectedConversationId, userId]);

  const sendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !selectedConversationId || !supabase) return;
    const body = draft.trim();
    if (!body || body.length > 2000) return;

    setSending(true);
    setError('');
    try {
      const { data, error: sendError } = await supabase.rpc('send_support_message', {
        p_conversation_id: selectedConversationId,
        p_body: body,
      });
      if (sendError) throw new Error(`Could not send message: ${sendError.message}`);
      if (!data) throw new Error('The server did not confirm the message was saved.');
      setDraft('');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Unable to send in-app message.');
    } finally {
      setSending(false);
    }
  };

  const formattedMessages = useMemo(() => messages.map((message) => ({
    ...message,
    own: message.sender_id === user?.id,
    time: new Date(message.created_at).toLocaleString('en-RW', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
  })), [messages, user?.id]);

  if (!user) return null;

  return (
    <section className="card overflow-hidden">
      <header className="border-b border-zinc-800 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <MessageCircle size={20} className="text-orange-400" />
          <div>
            <h2 className="text-xl font-bold text-white">{isAdmin ? 'Customer messages' : 'Message the store'}</h2>
            <p className="mt-1 text-sm text-zinc-500">Private in-app messages. No email or WhatsApp messages are sent.</p>
          </div>
        </div>
      </header>

      {error && <p role="alert" className="mx-5 mt-4 text-sm text-red-400 sm:mx-6">{error}</p>}
      {loading ? (
        <div className="p-8 text-center text-zinc-400">Loading messages…</div>
      ) : (
        <div className="grid min-h-[28rem] lg:grid-cols-[17rem_minmax(0,1fr)]">
          {isAdmin && (
            <aside className="border-b border-zinc-800 lg:border-b-0 lg:border-r">
              <h3 className="px-4 pb-2 pt-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">Conversations</h3>
              {conversations.length === 0 ? (
                <p className="p-4 text-sm text-zinc-500">Customer messages will appear here.</p>
              ) : (
                <ul className="max-h-64 overflow-y-auto lg:max-h-[34rem]">
                  {conversations.map((conversation) => {
                    const profile = profiles[conversation.customer_id];
                    return (
                      <li key={conversation.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedConversationId(conversation.id)}
                          className={`w-full border-t border-zinc-900 px-4 py-3 text-left hover:bg-zinc-900 ${
                            selectedConversationId === conversation.id ? 'bg-zinc-900' : ''
                          }`}
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-semibold text-white">
                              {profile?.full_name || profile?.email || 'Customer'}
                            </span>
                            {unreadCounts[conversation.id] > 0 && (
                              <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-bold text-white">
                                {unreadCounts[conversation.id]}
                              </span>
                            )}
                          </span>
                          <span className="mt-1 block truncate text-xs text-zinc-500">
                            {profile?.email || conversation.customer_id}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </aside>
          )}

          <div className="flex min-h-[28rem] min-w-0 flex-col">
            {!selectedConversationId ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-zinc-500">
                <Mail size={30} />
                <p>{isAdmin ? 'Select a customer conversation to read and reply.' : 'Your private store conversation is ready.'}</p>
              </div>
            ) : (
              <>
                <div className="border-b border-zinc-800 px-5 py-4">
                  <p className="font-semibold text-white">
                    {isAdmin ? selectedCustomer?.full_name || selectedCustomer?.email || 'Customer conversation' : 'Kigali Protein Store'}
                  </p>
                  {isAdmin && selectedCustomer?.email && (
                    <p className="mt-1 text-xs text-zinc-500">{selectedCustomer.email}</p>
                  )}
                </div>
                <div aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
                  {formattedMessages.length === 0 ? (
                    <p className="py-12 text-center text-sm text-zinc-500">
                      {isAdmin ? 'No messages in this conversation yet.' : 'Send a message to contact the store team.'}
                    </p>
                  ) : formattedMessages.map((message) => (
                    <article key={message.id} className={`flex ${message.own ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-sm px-4 py-3 ${
                        message.own ? 'bg-orange-500/15 text-orange-50' : 'bg-zinc-900 text-zinc-100'
                      }`}>
                        <p className="whitespace-pre-wrap break-words text-sm">{message.body}</p>
                        <p className={`mt-2 text-[10px] ${message.own ? 'text-orange-200/60' : 'text-zinc-500'}`}>
                          {message.own ? 'You' : isAdmin ? selectedCustomer?.full_name || 'Customer' : 'Store team'} · {message.time}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
                <form onSubmit={(event) => void sendMessage(event)} className="border-t border-zinc-800 p-4">
                  <label htmlFor="support-message" className="sr-only">Write an in-app message</label>
                  <textarea
                    id="support-message"
                    rows={3}
                    maxLength={2000}
                    required
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Write a message…"
                    className="w-full resize-y rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-white"
                  />
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="text-xs text-zinc-600">{draft.length}/2000</span>
                    <button
                      type="submit"
                      disabled={sending || !draft.trim()}
                      className="btn-primary py-2 disabled:opacity-50"
                    >
                      <Send size={15} /> {sending ? 'Sending…' : 'Send message'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
