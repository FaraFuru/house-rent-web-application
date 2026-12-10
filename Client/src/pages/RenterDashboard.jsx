import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  CalendarCheck2,
  Heart,
  MessageSquare,
  Wrench,
  FileText,
  Bookmark,
  Trash2,
  ExternalLink,
  XCircle,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import PropertyCard from '../components/PropertyCard';
import PropertyDetailModal from '../components/PropertyDetailModal';
import DigitalLeaseModal from '../components/DigitalLeaseModal';
import MessagingPanel from '../components/MessagingPanel';
import SupportTicketPanel from '../components/SupportTicketPanel';
import { formatCurrency, formatDate } from '../utils/format';

export default function RenterDashboard() {
  const { user, refreshUser, toggleSavedProperty, deleteSavedSearch } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('bookings'); // bookings | saved | messages | tickets
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leaseBooking, setLeaseBooking] = useState(null);
  const [selectedProperty, setSelectedProperty] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [{ data }] = await Promise.all([api.get('/bookings/my'), refreshUser()]);
      setBookings(data.bookings || []);
    } catch {
      toast.error('Failed to load your dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: 'cancelled' });
      toast.success('Booking cancelled');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel booking');
    }
  };

  const handleSignAgreement = async (bookingId) => {
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/sign`);
      toast.success(data.message);
      setLeaseBooking((prev) => (prev ? { ...prev, agreementSigned: true } : null));
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not sign agreement');
    }
  };

  const bookedProperties = useMemo(() => {
    const map = new Map();
    for (const b of bookings) {
      if (b.propertyId?._id) map.set(b.propertyId._id, b.propertyId);
    }
    return Array.from(map.values());
  }, [bookings]);

  const savedProps = (user?.savedProperties || []).filter((p) => typeof p === 'object' && p?._id);

  const applySavedSearch = (s) => {
    const params = new URLSearchParams();
    if (s.location) params.set('q', s.location);
    if (s.propertyType && s.propertyType !== 'All') params.set('propertyType', s.propertyType);
    if (s.adType && s.adType !== 'All') params.set('adType', s.adType);
    if (s.furnishing && s.furnishing !== 'All') params.set('furnishing', s.furnishing);
    if (s.maxRent > 0) params.set('maxRent', String(s.maxRent));
    if (s.bedrooms > 0) params.set('bedrooms', String(s.bedrooms));
    navigate(`/?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 to-indigo-950/50 p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">Renter Workspace</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">Welcome back, {user?.name}</h1>
          <p className="text-sm text-slate-400">
            Track bookings, e-sign digital leases, message owners directly, and manage post-move maintenance.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5">
            <p className="text-xl font-extrabold text-white">{bookings.length}</p>
            <p className="text-[11px] text-slate-400">Bookings</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5">
            <p className="text-xl font-extrabold text-rose-400">{savedProps.length}</p>
            <p className="text-[11px] text-slate-400">Saved Homes</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5">
            <p className="text-xl font-extrabold text-indigo-400">{user?.savedSearches?.length || 0}</p>
            <p className="text-[11px] text-slate-400">Saved Filters</p>
          </div>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: 'bookings', label: 'Booking History & Leases', icon: CalendarCheck2 },
          { id: 'saved', label: 'Saved Homes & Searches', icon: Heart },
          { id: 'messages', label: 'Owner Messages', icon: MessageSquare },
          { id: 'tickets', label: 'Post-Move Maintenance', icon: Wrench },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                tab === item.id
                  ? 'bg-indigo-600 text-white shadow'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="renter-bookings-caption" className="text-lg font-bold text-white">
              All My Bookings & Tours
            </h2>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
              Loading bookings...
            </div>
          ) : bookings.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-10 text-center">
              <p className="text-base font-bold text-white">No bookings yet</p>
              <p className="mt-1 text-sm text-slate-400">
                Explore verified rentals and submit your first zero-brokerage booking request.
              </p>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Browse Properties
              </button>
            </div>
          ) : (
            <div tabIndex={0} role="region" aria-labelledby="renter-bookings-caption" className="table-wrapper bg-slate-900/80">
              <table className="hh-table">
                <thead>
                  <tr>
                    <th>Agreement ID</th>
                    <th>Property</th>
                    <th>Type</th>
                    <th>Move-In / Visit</th>
                    <th>Monthly Rent</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b._id}>
                      <td data-label="Agreement ID" className="font-mono text-xs text-indigo-300">
                        {b.agreementCode}
                      </td>
                      <td data-label="Property">
                        <p className="font-semibold text-white">{b.propertyId?.title || 'Listing'}</p>
                        <p className="text-xs text-slate-400">
                          {b.propertyId?.locality}, {b.propertyId?.city}
                        </p>
                      </td>
                      <td data-label="Type">{b.bookingType}</td>
                      <td data-label="Move-In / Visit">{formatDate(b.moveInDate)}</td>
                      <td data-label="Monthly Rent" className="font-bold text-emerald-300">
                        {formatCurrency(b.monthlyRent)}
                      </td>
                      <td data-label="Status">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                            b.status === 'booked' || b.status === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : b.status === 'pending'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td data-label="Actions">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setLeaseBooking(b)}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600/20 px-2.5 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-600 hover:text-white"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Lease
                          </button>
                          {b.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => handleCancelBooking(b._id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500 hover:text-white"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'saved' && (
        <div className="space-y-8">
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Bookmark className="h-5 w-5 text-indigo-400" />
              Saved Search Presets ({user?.savedSearches?.length || 0})
            </h2>
            {(user?.savedSearches || []).length === 0 ? (
              <p className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-sm text-slate-400">
                Save your favorite search filters from the Explore page for one-click access.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {user.savedSearches.map((s) => (
                  <div
                    key={s._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-4"
                  >
                    <div>
                      <p className="font-bold text-white">{s.name}</p>
                      <p className="text-xs text-slate-400">
                        {s.propertyType} • {s.furnishing} •{' '}
                        {s.maxRent > 0 ? `Max ${formatCurrency(s.maxRent)}` : 'Any Budget'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => applySavedSearch(s)}
                        aria-label={`Apply search ${s.name}`}
                        className="rounded-lg bg-indigo-600 p-2 text-white hover:bg-indigo-500"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavedSearch(s._id)}
                        aria-label={`Delete search ${s.name}`}
                        className="rounded-lg bg-slate-800 p-2 text-rose-400 hover:bg-rose-500 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Heart className="h-5 w-5 text-rose-400" />
              Shortlisted Properties ({savedProps.length})
            </h2>
            {savedProps.length === 0 ? (
              <p className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-sm text-slate-400">
                Click the heart icon on any listing to save it here.
              </p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {savedProps.map((prop) => (
                  <PropertyCard
                    key={prop._id}
                    property={prop}
                    isSaved
                    onToggleSave={async (id) => {
                      await toggleSavedProperty(id);
                      refreshUser();
                    }}
                    onSelect={setSelectedProperty}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'messages' && <MessagingPanel />}
      {tab === 'tickets' && <SupportTicketPanel properties={bookedProperties} />}

      <DigitalLeaseModal
        booking={leaseBooking}
        open={Boolean(leaseBooking)}
        onClose={() => setLeaseBooking(null)}
        onSign={handleSignAgreement}
      />

      <PropertyDetailModal
        property={selectedProperty}
        open={Boolean(selectedProperty)}
        onClose={() => setSelectedProperty(null)}
        onBookingCreated={() => loadData()}
      />
    </div>
  );
}
