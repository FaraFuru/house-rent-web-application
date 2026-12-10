import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  BarChart3,
  Building2,
  PlusCircle,
  CalendarCheck2,
  MessageSquare,
  Wrench,
  Edit3,
  Trash2,
  AlertTriangle,
  FileText,
  IndianRupee,
  Home,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AnalyticsCharts from '../components/AnalyticsCharts';
import MessagingPanel from '../components/MessagingPanel';
import SupportTicketPanel from '../components/SupportTicketPanel';
import DigitalLeaseModal from '../components/DigitalLeaseModal';
import ModalDialog from '../components/ModalDialog';
import { formatCurrency, formatDate } from '../utils/format';

const AMENITY_LIST = ['WiFi', 'Parking', 'Gated Security', 'AC', 'Gym', 'Pool', 'Power Backup', 'Pet-Friendly'];

const EMPTY_FORM = {
  title: '',
  description: '',
  address: '',
  city: 'Bengaluru',
  locality: '',
  propertyType: 'Residential',
  adType: 'Rent',
  furnishing: 'Furnished',
  bedrooms: 2,
  bathrooms: 2,
  areaSqFt: 1100,
  rentAmount: '',
  depositAmount: '',
  ownerContact: '',
  virtualTourUrl: '',
  imageUrls: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
  amenities: ['WiFi', 'Parking', 'Gated Security'],
};

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('analytics'); // analytics | properties | add | bookings | messages | tickets
  const [analytics, setAnalytics] = useState(null);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({ ...EMPTY_FORM, ownerContact: user?.phone || '' });
  const [uploadFiles, setUploadFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [editProp, setEditProp] = useState(null);
  const [leaseBooking, setLeaseBooking] = useState(null);

  const isApproved = user?.role === 'admin' || user?.ownerStatus === 'granted';

  const loadData = async () => {
    setLoading(true);
    try {
      const [propRes, bookRes, anaRes] = await Promise.all([
        api.get('/properties/owner/mine'),
        api.get('/bookings/owner'),
        api.get('/analytics/dashboard'),
      ]);
      setProperties(propRes.data.properties || []);
      setBookings(bookRes.data.bookings || []);
      setAnalytics(anaRes.data.analytics || null);
    } catch {
      toast.error('Failed to load Owner dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleFormAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleAddProperty = async (e) => {
    e.preventDefault();
    if (!isApproved) {
      toast.error('Admin approval is required before publishing new properties');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (key === 'amenities') {
          fd.append('amenities', val.join(','));
        } else if (val !== '' && val !== null && val !== undefined) {
          fd.append(key, String(val));
        }
      });
      for (const file of uploadFiles) {
        fd.append('images', file);
      }

      const { data } = await api.post('/properties', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(data.message || 'Property added!');
      setForm({ ...EMPTY_FORM, ownerContact: user?.phone || '' });
      setUploadFiles([]);
      setTab('properties');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add property');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editProp) return;
    try {
      await api.put(`/properties/${editProp._id}`, {
        title: editProp.title,
        address: editProp.address,
        city: editProp.city,
        locality: editProp.locality,
        rentAmount: Number(editProp.rentAmount),
        depositAmount: Number(editProp.depositAmount),
        status: editProp.status,
        isAvailable: editProp.status === 'Available',
        ownerContact: editProp.ownerContact,
        furnishing: editProp.furnishing,
      });
      toast.success('Property updated');
      setEditProp(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update property');
    }
  };

  const handleDeleteProperty = async (id) => {
    try {
      await api.delete(`/properties/${id}`);
      toast.success('Property deleted');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete property');
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/status`, { status });
      toast.success(data.message);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update booking');
    }
  };

  const kpis = analytics?.kpis || {};

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 to-indigo-950/60 p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-400">Owner Studio</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">Hi, {user?.name}</h1>
          <p className="text-sm text-slate-400">
            Manage your property listings, approve tenant bookings, track occupancy revenue, and resolve tickets.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
            isApproved
              ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              : 'border border-amber-500/40 bg-amber-500/15 text-amber-300'
          }`}
        >
          {isApproved ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
          Owner Status: {user?.ownerStatus?.toUpperCase()}
        </span>
      </div>

      {!isApproved && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <p className="font-bold">Admin Verification Pending</p>
            <p className="mt-0.5 text-xs text-amber-200/80">
              Your Owner account is currently <strong>{user?.ownerStatus}</strong>. Sign in as Admin (
              <code>admin@househunt.com</code>) and click <strong>Grant</strong> in All Users to unlock property
              publishing and CRUD operations.
            </p>
          </div>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Listed Units</span>
            <Home className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{kpis.totalProperties ?? properties.length}</p>
          <p className="text-xs text-emerald-400">{kpis.availableProperties ?? 0} Available Now</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Occupancy Rate</span>
            <BarChart3 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{kpis.occupancyRate ?? 0}%</p>
          <p className="text-xs text-slate-400">{kpis.occupiedProperties ?? 0} Booked Units</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Monthly Rent Secured</span>
            <IndianRupee className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-300">
            {formatCurrency(kpis.monthlyRecurringRent || 0)}
          </p>
          <p className="text-xs text-slate-400">{kpis.pendingBookings ?? 0} Pending Inquiries</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Open Maintenance</span>
            <Wrench className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{kpis.openTickets ?? 0}</p>
          <p className="text-xs text-slate-400">{kpis.resolvedTickets ?? 0} Resolved</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: 'analytics', label: 'Analytics & Insights', icon: BarChart3 },
          { id: 'properties', label: `My Properties (${properties.length})`, icon: Building2 },
          { id: 'add', label: 'Add Property', icon: PlusCircle },
          { id: 'bookings', label: `All Bookings (${bookings.length})`, icon: CalendarCheck2 },
          { id: 'messages', label: 'Tenant Chat', icon: MessageSquare },
          { id: 'tickets', label: 'Maintenance Tickets', icon: Wrench },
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

      {tab === 'analytics' && (
        <AnalyticsCharts analytics={analytics} title="Owner Portfolio Revenue & Occupancy Analytics" />
      )}

      {tab === 'properties' && (
        <div className="space-y-4">
          <h2 id="owner-props-caption" className="text-lg font-bold text-white">
            My Listed Properties
          </h2>
          {loading ? (
            <p className="text-sm text-slate-400">Loading properties...</p>
          ) : properties.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-10 text-center text-slate-400">
              You have no property listings yet. Click &ldquo;Add Property&rdquo; to publish your first unit.
            </div>
          ) : (
            <div tabIndex={0} role="region" aria-labelledby="owner-props-caption" className="table-wrapper bg-slate-900/80">
              <table className="hh-table">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Type / Ad</th>
                    <th>City & Locality</th>
                    <th>Rent / Price</th>
                    <th>Availability</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {properties.map((p) => (
                    <tr key={p._id}>
                      <td data-label="Property">
                        <p className="font-semibold text-white">{p.title}</p>
                        <p className="text-xs text-slate-400">{p.ownerContact}</p>
                      </td>
                      <td data-label="Type / Ad">
                        {p.propertyType} • {p.adType}
                      </td>
                      <td data-label="City & Locality">
                        {p.locality}, {p.city}
                      </td>
                      <td data-label="Rent / Price" className="font-bold text-emerald-300">
                        {formatCurrency(p.rentAmount)}
                      </td>
                      <td data-label="Availability">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            p.isAvailable
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {p.isAvailable ? 'Available' : p.status}
                        </span>
                      </td>
                      <td data-label="Actions">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={!isApproved}
                            onClick={() => setEditProp({ ...p })}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600/20 px-2.5 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-600 hover:text-white disabled:opacity-40"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={!isApproved}
                            onClick={() => handleDeleteProperty(p._id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500 hover:text-white disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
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

      {tab === 'add' && (
        <form
          onSubmit={handleAddProperty}
          aria-labelledby="add-prop-heading"
          className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/85 p-6"
        >
          <h2 id="add-prop-heading" className="text-xl font-extrabold text-white">
            Add New Property Listing
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="p-title" className="mb-1 block text-xs font-semibold text-slate-300">
                Property Headline *
              </label>
              <input
                id="p-title"
                required
                placeholder="e.g., Sunny 2BHK Garden Apartment near Metro"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="p-contact" className="mb-1 block text-xs font-semibold text-slate-300">
                Owner Contact Number *
              </label>
              <input
                id="p-contact"
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={form.ownerContact}
                onChange={(e) => setForm({ ...form, ownerContact: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="p-type" className="mb-1 block text-xs font-semibold text-slate-300">
                Property Type
              </label>
              <select
                id="p-type"
                value={form.propertyType}
                onChange={(e) => setForm({ ...form, propertyType: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              >
                {['Residential', 'Villa', 'Studio', 'Commercial', 'PG / Co-living'].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="p-ad" className="mb-1 block text-xs font-semibold text-slate-300">
                Ad Type
              </label>
              <select
                id="p-ad"
                value={form.adType}
                onChange={(e) => setForm({ ...form, adType: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              >
                {['Rent', 'Lease', 'Sale'].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="p-furnish" className="mb-1 block text-xs font-semibold text-slate-300">
                Furnishing Status
              </label>
              <select
                id="p-furnish"
                value={form.furnishing}
                onChange={(e) => setForm({ ...form, furnishing: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              >
                {['Furnished', 'Semi-Furnished', 'Unfurnished'].map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="p-city" className="mb-1 block text-xs font-semibold text-slate-300">
                City *
              </label>
              <input
                id="p-city"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="p-locality" className="mb-1 block text-xs font-semibold text-slate-300">
                Locality / Neighborhood *
              </label>
              <input
                id="p-locality"
                required
                placeholder="e.g., Indiranagar"
                value={form.locality}
                onChange={(e) => setForm({ ...form, locality: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="p-rent" className="mb-1 block text-xs font-semibold text-slate-300">
                Monthly Rent / Amount (₹) *
              </label>
              <input
                id="p-rent"
                type="number"
                min="1000"
                required
                placeholder="28000"
                value={form.rentAmount}
                onChange={(e) => setForm({ ...form, rentAmount: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="p-deposit" className="mb-1 block text-xs font-semibold text-slate-300">
                Security Deposit (₹)
              </label>
              <input
                id="p-deposit"
                type="number"
                min="0"
                placeholder="56000"
                value={form.depositAmount}
                onChange={(e) => setForm({ ...form, depositAmount: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="p-beds" className="mb-1 block text-xs font-semibold text-slate-300">
                  Beds
                </label>
                <input
                  id="p-beds"
                  type="number"
                  min="0"
                  value={form.bedrooms}
                  onChange={(e) => setForm({ ...form, bedrooms: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="p-baths" className="mb-1 block text-xs font-semibold text-slate-300">
                  Baths
                </label>
                <input
                  id="p-baths"
                  type="number"
                  min="1"
                  value={form.bathrooms}
                  onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="p-sqft" className="mb-1 block text-xs font-semibold text-slate-300">
                  SqFt
                </label>
                <input
                  id="p-sqft"
                  type="number"
                  min="100"
                  value={form.areaSqFt}
                  onChange={(e) => setForm({ ...form, areaSqFt: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="p-files" className="mb-1 block text-xs font-semibold text-slate-300">
                Upload Photos (Multer)
              </label>
              <input
                id="p-files"
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setUploadFiles(Array.from(e.target.files || []))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="p-address" className="mb-1 block text-xs font-semibold text-slate-300">
              Full Property Address *
            </label>
            <input
              id="p-address"
              required
              autoComplete="street-address"
              placeholder="House/Flat No, Street, Landmark, City - PIN"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-imgurls" className="mb-1 block text-xs font-semibold text-slate-300">
                Image URLs (comma-separated, optional if uploading files)
              </label>
              <input
                id="p-imgurls"
                value={form.imageUrls}
                onChange={(e) => setForm({ ...form, imageUrls: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="p-vtour" className="mb-1 block text-xs font-semibold text-slate-300">
                360° Virtual Tour URL (Optional)
              </label>
              <input
                id="p-vtour"
                placeholder="https://my.matterport.com/..."
                value={form.virtualTourUrl}
                onChange={(e) => setForm({ ...form, virtualTourUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="p-desc" className="mb-1 block text-xs font-semibold text-slate-300">
              Additional Property Details *
            </label>
            <textarea
              id="p-desc"
              rows={3}
              required
              placeholder="Highlight natural light, nearby metro, lease terms, and interior finishes..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-slate-300">Amenities Included</p>
            <div className="flex flex-wrap gap-2">
              {AMENITY_LIST.map((a) => {
                const active = form.amenities.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleFormAmenity(a)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-700 bg-slate-950 text-slate-300'
                    }`}
                  >
                    {a}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !isApproved}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {submitting ? 'Publishing...' : 'Publish Property Listing'}
            </button>
          </div>
        </form>
      )}

      {tab === 'bookings' && (
        <div className="space-y-4">
          <h2 id="owner-bookings-caption" className="text-lg font-bold text-white">
            Incoming Tenant Bookings & Tour Requests
          </h2>
          {bookings.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-10 text-center text-slate-400">
              No booking requests received yet.
            </div>
          ) : (
            <div tabIndex={0} role="region" aria-labelledby="owner-bookings-caption" className="table-wrapper bg-slate-900/80">
              <table className="hh-table">
                <thead>
                  <tr>
                    <th>Agreement</th>
                    <th>Property</th>
                    <th>Tenant</th>
                    <th>Type & Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b._id}>
                      <td data-label="Agreement" className="font-mono text-xs text-indigo-300">
                        {b.agreementCode}
                      </td>
                      <td data-label="Property" className="font-semibold text-white">
                        {b.propertyId?.title || 'Listing'}
                      </td>
                      <td data-label="Tenant">
                        <p className="font-medium text-white">{b.tenantName}</p>
                        <p className="text-xs text-slate-400">{b.tenantPhone}</p>
                      </td>
                      <td data-label="Type & Date">
                        <p>{b.bookingType}</p>
                        <p className="text-xs text-slate-400">{formatDate(b.moveInDate)}</p>
                      </td>
                      <td data-label="Status">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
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
                        <div className="flex flex-wrap gap-1.5">
                          {b.status !== 'booked' ? (
                            <button
                              type="button"
                              onClick={() => handleBookingStatus(b._id, 'booked')}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                            >
                              Mark Booked
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleBookingStatus(b._id, 'pending')}
                              className="rounded-lg bg-amber-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-500"
                            >
                              Mark Pending
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setLeaseBooking(b)}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-600 hover:text-white"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Lease
                          </button>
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

      {tab === 'messages' && <MessagingPanel />}
      {tab === 'tickets' && <SupportTicketPanel properties={properties} />}

      {/* Edit Property Native Dialog */}
      <ModalDialog
        open={Boolean(editProp)}
        onClose={() => setEditProp(null)}
        title="Edit Property Details"
        titleId="edit-prop-title"
        maxWidthClass="w-[min(94vw,42rem)]"
      >
        {editProp && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label htmlFor="edit-title" className="mb-1 block text-xs font-semibold text-slate-300">
                Title
              </label>
              <input
                id="edit-title"
                required
                value={editProp.title}
                onChange={(e) => setEditProp({ ...editProp, title: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-rent" className="mb-1 block text-xs font-semibold text-slate-300">
                  Monthly Rent (₹)
                </label>
                <input
                  id="edit-rent"
                  type="number"
                  required
                  value={editProp.rentAmount}
                  onChange={(e) => setEditProp({ ...editProp, rentAmount: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="edit-status" className="mb-1 block text-xs font-semibold text-slate-300">
                  Availability Status
                </label>
                <select
                  id="edit-status"
                  value={editProp.status}
                  onChange={(e) => setEditProp({ ...editProp, status: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                >
                  <option value="Available">Available</option>
                  <option value="Booked">Booked</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="edit-addr" className="mb-1 block text-xs font-semibold text-slate-300">
                Address
              </label>
              <input
                id="edit-addr"
                required
                value={editProp.address}
                onChange={(e) => setEditProp({ ...editProp, address: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditProp(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      <DigitalLeaseModal
        booking={leaseBooking}
        open={Boolean(leaseBooking)}
        onClose={() => setLeaseBooking(null)}
      />
    </div>
  );
}
