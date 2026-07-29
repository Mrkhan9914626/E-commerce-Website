import { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import * as api from '../../services/api';
import { ApiError } from '../../services/api';

interface MessageSummary {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  subject?: string;
  created_at: string;
}

interface MessageDetail extends MessageSummary {
  message: string;
}

const ContactMessages = () => {
  const [messages, setMessages] = useState<MessageSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMsg, setSelectedMsg] = useState<MessageDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.adminGetContactMessages();
      setMessages(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load messages');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleView = async (id: string) => {
    setDetailLoading(true);
    try {
      const data = await api.adminGetContactMessage(id);
      setSelectedMsg(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load message details');
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;

    try {
      await api.adminDeleteContactMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (selectedMsg?.id === id) setSelectedMsg(null);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to delete message');
      }
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-PK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-semibold text-cream">Contact Messages</h1>
        </div>

        {error && (
          <div className="rounded-sm border border-red-800 bg-red-900/20 p-4">
            <p className="text-sm text-red-400 font-body">{error}</p>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Messages List */}
          <div>
            {loading ? (
              <LoadingSpinner />
            ) : messages.length === 0 ? (
              <EmptyState title="No messages yet" description="Contact messages from customers will appear here." />
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <button
                    key={msg.id}
                    onClick={() => handleView(msg.id)}
                    className={`w-full rounded-sm border p-4 text-left transition-colors ${
                      selectedMsg?.id === msg.id
                        ? 'border-gold bg-gold-soft/10'
                        : 'border-gold-soft/30 bg-ink-raised hover:border-gold-soft/60'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-sm font-medium text-cream font-body">{msg.name}</span>
                      <span className="text-xs text-muted font-body">{formatDate(msg.created_at)}</span>
                    </div>
                    <p className="text-xs text-muted font-body mb-1">
                      {msg.phone ? msg.phone : msg.email ? msg.email : 'No contact info'}
                    </p>
                    <p className="text-sm text-gold font-body truncate">{msg.subject || '(No subject)'}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Message Detail */}
          <div>
            {detailLoading ? (
              <LoadingSpinner />
            ) : selectedMsg ? (
              <div className="rounded-sm border border-gold-soft/30 bg-ink-raised p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-cream">Message Details</h2>
                  <button
                    onClick={() => handleDelete(selectedMsg.id)}
                    className="btn-danger py-1.5 px-3 text-xs"
                  >
                    Delete
                  </button>
                </div>

                <div className="mb-4 space-y-2 text-sm">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-muted font-body">From</span>
                    <p className="text-cream font-body">{selectedMsg.name}</p>
                  </div>
                  {selectedMsg.phone && (
                    <div>
                      <span className="text-xs uppercase tracking-wider text-muted font-body">Phone</span>
                      <p className="text-cream font-body">{selectedMsg.phone}</p>
                    </div>
                  )}
                  {selectedMsg.email && (
                    <div>
                      <span className="text-xs uppercase tracking-wider text-muted font-body">Email</span>
                      <p className="text-cream font-body">{selectedMsg.email}</p>
                    </div>
                  )}
                  {selectedMsg.subject && (
                    <div>
                      <span className="text-xs uppercase tracking-wider text-muted font-body">Subject</span>
                      <p className="text-gold font-body">{selectedMsg.subject}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-xs uppercase tracking-wider text-muted font-body">Date</span>
                    <p className="text-cream font-body">{formatDate(selectedMsg.created_at)}</p>
                  </div>
                </div>

                <div className="border-t border-gold-soft/30 pt-4">
                  <span className="mb-2 block text-xs uppercase tracking-wider text-muted font-body">Message</span>
                  <p className="text-sm text-muted font-body leading-relaxed whitespace-pre-wrap">
                    {selectedMsg.message}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-sm border border-gold-soft/30 bg-ink-raised p-6">
                <p className="text-center text-sm text-muted font-body">
                  Select a message to view its details.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ContactMessages;
