import { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { MessageSquare, Send, RefreshCw } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';

export default function MessagingPanel() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPropId, setSelectedPropId] = useState(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const loadMessages = async () => {
    try {
      const { data } = await api.get('/messages');
      setMessages(data.messages || []);
    } catch {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const threads = useMemo(() => {
    const map = new Map();
    for (const msg of messages) {
      const prop = msg.propertyId;
      if (!prop?._id) continue;
      const key = prop._id;
      if (!map.has(key)) {
        map.set(key, {
          propertyId: prop._id,
          propertyTitle: prop.title,
          locality: prop.locality,
          city: prop.city,
          messages: [],
        });
      }
      map.get(key).messages.push(msg);
    }
    return Array.from(map.values());
  }, [messages]);

  useEffect(() => {
    if (!selectedPropId && threads.length > 0) {
      setSelectedPropId(threads[0].propertyId);
    }
  }, [threads, selectedPropId]);

  const activeThread = threads.find((t) => t.propertyId === selectedPropId) || threads[0];

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!activeThread || !reply.trim()) return;

    const lastOther = [...activeThread.messages]
      .reverse()
      .find((m) => String(m.senderId?._id || m.senderId) !== String(user._id));
    const fallbackReceiver =
      lastOther?.senderId?._id ||
      lastOther?.senderId ||
      activeThread.messages[0]?.receiverId?._id ||
      activeThread.messages[0]?.receiverId;

    setSending(true);
    try {
      const { data } = await api.post('/messages', {
        propertyId: activeThread.propertyId,
        receiverId: fallbackReceiver,
        content: reply.trim(),
      });
      setMessages((prev) => [...prev, data.message]);
      setReply('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">Loading inbox...</div>;
  }

  if (threads.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-10 text-center">
        <MessageSquare className="mx-auto mb-3 h-10 w-10 text-slate-600" />
        <h3 className="text-base font-bold text-white">No conversations yet</h3>
        <p className="mt-1 text-sm text-slate-400">
          Open any property listing and click &ldquo;Direct Owner Chat&rdquo; to start a conversation.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-3 lg:col-span-4">
        <div className="flex items-center justify-between px-2 py-1">
          <h3 className="text-sm font-bold text-white">Property Threads ({threads.length})</h3>
          <button
            type="button"
            onClick={loadMessages}
            aria-label="Refresh messages"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
        {threads.map((t) => {
          const last = t.messages[t.messages.length - 1];
          const active = activeThread?.propertyId === t.propertyId;
          return (
            <button
              key={t.propertyId}
              type="button"
              onClick={() => setSelectedPropId(t.propertyId)}
              className={`w-full rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-indigo-500/60 bg-indigo-500/15'
                  : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
              }`}
            >
              <p className="line-clamp-1 text-sm font-semibold text-white">{t.propertyTitle}</p>
              <p className="text-[11px] text-slate-400">
                {t.locality}, {t.city}
              </p>
              <p className="mt-1.5 line-clamp-1 text-xs text-slate-300">{last?.content}</p>
            </button>
          );
        })}
      </div>

      <div className="flex h-[460px] flex-col rounded-2xl border border-slate-800 bg-slate-900/80 lg:col-span-8">
        <div className="border-b border-slate-800 px-5 py-3.5">
          <h3 className="text-sm font-bold text-white">{activeThread?.propertyTitle}</h3>
          <p className="text-xs text-slate-400">
            {activeThread?.locality}, {activeThread?.city} • Direct Encrypted Thread
          </p>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {activeThread?.messages.map((msg) => {
            const mine = String(msg.senderId?._id || msg.senderId) === String(user._id);
            return (
              <div key={msg._id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                    mine
                      ? 'bg-indigo-600 text-white rounded-br-sm'
                      : 'border border-slate-700 bg-slate-800 text-slate-100 rounded-bl-sm'
                  }`}
                >
                  <p className="mb-1 text-[11px] font-semibold opacity-75">
                    {msg.senderName} ({msg.senderRole})
                  </p>
                  <p>{msg.content}</p>
                </div>
                <span className="mt-1 text-[10px] text-slate-500">{formatDate(msg.createdAt)}</span>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSendReply} className="flex gap-2 border-t border-slate-800 p-3">
          <label htmlFor="chat-reply-input" className="visually-hidden">
            Write a reply
          </label>
          <input
            id="chat-reply-input"
            type="text"
            placeholder="Write a message..."
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.nativeEvent.isComposing) e.preventDefault();
            }}
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white"
          />
          <button
            type="submit"
            disabled={sending || !reply.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
