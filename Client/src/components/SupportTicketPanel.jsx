import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Wrench, PlusCircle, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';

export default function SupportTicketPanel({ properties = [] }) {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [propertyId, setPropertyId] = useState(properties[0]?._id || '');
  const [category, setCategory] = useState('Plumbing');
  const [priority, setPriority] = useState('Medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = async () => {
    try {
      const { data } = await api.get('/tickets');
      setTickets(data.tickets || []);
    } catch {
      toast.error('Could not load support tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  useEffect(() => {
    if (!propertyId && properties.length > 0) {
      setPropertyId(properties[0]._id);
    }
  }, [properties, propertyId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!propertyId) {
      toast.error('Select a property to associate with this ticket');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/tickets', {
        propertyId,
        category,
        priority,
        subject,
        description,
      });
      toast.success(data.message);
      setTickets((prev) => [data.ticket, ...prev]);
      setSubject('');
      setDescription('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit ticket');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (ticketId, status) => {
    try {
      const resolutionNote =
        status === 'Resolved'
          ? 'Issue resolved and verified by property management team.'
          : 'Verified technician dispatched — work in progress.';
      const { data } = await api.patch(`/tickets/${ticketId}/status`, { status, resolutionNote });
      setTickets((prev) => prev.map((t) => (t._id === ticketId ? data.ticket : t)));
      toast.success(`Ticket marked as ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update ticket');
    }
  };

  const canResolve = user?.role === 'owner' || user?.role === 'admin';

  return (
    <div className="space-y-6">
      {user?.role === 'renter' && (
        <form
          onSubmit={handleCreate}
          aria-labelledby="new-ticket-heading"
          className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5"
        >
          <h3 id="new-ticket-heading" className="mb-4 flex items-center gap-2 text-base font-bold text-white">
            <PlusCircle className="h-5 w-5 text-indigo-400" />
            Raise Post-Move Maintenance / Support Ticket
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ticket-prop" className="mb-1 block text-xs font-semibold text-slate-300">
                Property
              </label>
              <select
                id="ticket-prop"
                required
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                {properties.length === 0 ? (
                  <option value="">No booked properties yet</option>
                ) : (
                  properties.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.title}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label htmlFor="ticket-cat" className="mb-1 block text-xs font-semibold text-slate-300">
                Category
              </label>
              <select
                id="ticket-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                {['Plumbing', 'Electrical', 'Appliance', 'Security', 'Lease / Billing', 'General'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ticket-prio" className="mb-1 block text-xs font-semibold text-slate-300">
                Priority
              </label>
              <select
                id="ticket-prio"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                {['Low', 'Medium', 'High', 'Urgent'].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ticket-subject" className="mb-1 block text-xs font-semibold text-slate-300">
                Issue Subject
              </label>
              <input
                id="ticket-subject"
                type="text"
                required
                placeholder="e.g., Bathroom geyser switch replacement"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="ticket-desc" className="mb-1 block text-xs font-semibold text-slate-300">
                Details & Preferred Technician Visit Slot
              </label>
              <input
                id="ticket-desc"
                type="text"
                required
                placeholder="Describe the issue and available timings..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={submitting || properties.length === 0}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Maintenance Ticket'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {loading ? (
          <p className="text-center text-sm text-slate-400">Loading tickets...</p>
        ) : tickets.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center text-slate-400">
            <Wrench className="mx-auto mb-2 h-8 w-8 text-slate-600" />
            No maintenance or support tickets found.
          </div>
        ) : (
          tickets.map((ticket) => (
            <div
              key={ticket._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      ticket.status === 'Resolved'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : ticket.status === 'In Progress'
                          ? 'bg-sky-500/20 text-sky-300'
                          : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {ticket.status === 'Resolved' ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : ticket.status === 'In Progress' ? (
                      <Clock className="h-3 w-3" />
                    ) : (
                      <AlertTriangle className="h-3 w-3" />
                    )}
                    {ticket.status}
                  </span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-300">
                    {ticket.category}
                  </span>
                  <span className="rounded bg-rose-500/15 px-2 py-0.5 text-xs font-semibold text-rose-300">
                    {ticket.priority}
                  </span>
                  <span className="text-xs text-slate-500">{formatDate(ticket.createdAt)}</span>
                </div>
                <h4 className="text-sm font-bold text-white">{ticket.subject}</h4>
                <p className="text-xs text-slate-300">{ticket.description}</p>
                <p className="text-xs text-slate-400">
                  Property: <strong className="text-slate-200">{ticket.propertyId?.title || 'Listing'}</strong> •
                  Tenant: {ticket.tenantId?.name || 'Renter'}
                </p>
                {ticket.resolutionNote && (
                  <p className="mt-1 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-200">
                    Update: {ticket.resolutionNote}
                  </p>
                )}
              </div>

              {canResolve && ticket.status !== 'Resolved' && (
                <div className="flex shrink-0 gap-2">
                  {ticket.status === 'Open' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(ticket._id, 'In Progress')}
                      className="rounded-lg bg-sky-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-sky-500"
                    >
                      Assign Technician
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(ticket._id, 'Resolved')}
                    className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
                  >
                    Mark Resolved
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
