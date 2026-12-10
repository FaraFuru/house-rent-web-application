import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Phone,
  ShieldCheck,
  Video,
  MessageSquare,
  Calendar,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Send,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ModalDialog from './ModalDialog';
import { formatCurrency, resolveImageUrl } from '../utils/format';

export default function PropertyDetailModal({ property, open, onClose, onBookingCreated }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeImage, setActiveImage] = useState(0);
  const [activeAction, setActiveAction] = useState('book'); // 'book' | 'chat'
  const [bookingType, setBookingType] = useState('Rental Booking');
  const [moveInDate, setMoveInDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().split('T')[0];
  });
  const [leaseMonths, setLeaseMonths] = useState(11);
  const [tenantPhone, setTenantPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [agreementSigned, setAgreementSigned] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [chatMessage, setChatMessage] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  useEffect(() => {
    setActiveImage(0);
    setActiveAction('book');
    setTenantPhone(user?.phone || '');
  }, [property?._id, user?.phone]);

  if (!property) return null;

  const images = property.images?.length > 0 ? property.images : ['/property-fallback.svg'];
  const insights = property.neighborhoodInsights || {};
  const deposit = property.depositAmount ?? property.rentAmount * 2;
  const brokerageSaved = property.adType === 'Sale' ? Math.round(property.rentAmount * 0.01) : property.rentAmount;
  const initialTotal = bookingType === 'Rental Booking' ? property.rentAmount + deposit : 0;

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to book or schedule a tour');
      onClose?.();
      navigate('/auth');
      return;
    }
    if (!tenantPhone.trim()) {
      toast.error('Please enter your contact phone number');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        propertyId: property._id,
        tenantName: user.name,
        tenantPhone,
        bookingType,
        moveInDate,
        leaseMonths,
        notes,
        agreementSigned,
      });
      toast.success(data.message || 'Booking request submitted!');
      setNotes('');
      onBookingCreated?.(data.booking);
      onClose?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit booking');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to message the owner');
      onClose?.();
      navigate('/auth');
      return;
    }
    if (!chatMessage.trim()) return;
    setSendingChat(true);
    try {
      await api.post('/messages', {
        propertyId: property._id,
        receiverId: property.ownerId?._id || property.ownerId,
        content: chatMessage.trim(),
      });
      toast.success('Message sent to owner! View full thread in your dashboard.');
      setChatMessage('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send message');
    } finally {
      setSendingChat(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={property.title}
      titleId="property-detail-title"
      maxWidthClass="w-[min(96vw,64rem)]"
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left column: Visuals, Neighborhood Insights, Amenities */}
        <div className="space-y-5 lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            <div className="relative aspect-[16/10] w-full bg-slate-900">
              <img
                src={resolveImageUrl(images[activeImage])}
                alt={`${property.title} view ${activeImage + 1}`}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/property-fallback.svg';
                }}
                className="h-full w-full object-cover"
              />
              {property.virtualTourUrl && (
                <a
                  href={property.virtualTourUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600/95 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur transition hover:bg-indigo-500"
                >
                  <Video className="h-3.5 w-3.5" />
                  Launch 360° Virtual Tour
                </a>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto p-3">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      activeImage === idx ? 'border-indigo-500' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveImageUrl(img)}
                      alt={`Thumbnail ${idx + 1}`}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/property-fallback.svg';
                      }}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-indigo-500/20 px-2.5 py-1 font-semibold text-indigo-300">
                {property.propertyType} • {property.adType}
              </span>
              <span className="rounded-md bg-slate-800 px-2.5 py-1 font-semibold text-slate-200">
                {property.furnishing}
              </span>
              <span
                className={`rounded-md px-2.5 py-1 font-semibold ${
                  property.isAvailable ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {property.isAvailable ? 'Ready to Move' : property.status}
              </span>
            </div>
            <p className="flex items-start gap-2 text-sm text-slate-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
              <span>{property.address}</span>
            </p>
            <p className="text-sm leading-relaxed text-slate-400">{property.description}</p>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 text-center">
            <div>
              <BedDouble className="mx-auto mb-1 h-4 w-4 text-indigo-400" />
              <p className="text-sm font-bold text-white">
                {property.bedrooms > 0 ? `${property.bedrooms} Bedrooms` : 'Commercial'}
              </p>
            </div>
            <div>
              <Bath className="mx-auto mb-1 h-4 w-4 text-indigo-400" />
              <p className="text-sm font-bold text-white">{property.bathrooms} Bathrooms</p>
            </div>
            <div>
              <Maximize2 className="mx-auto mb-1 h-4 w-4 text-indigo-400" />
              <p className="text-sm font-bold text-white">{property.areaSqFt} sq.ft</p>
            </div>
          </div>

          {/* Neighborhood & Market Insights */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              Neighborhood & Market Insights ({property.locality})
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg bg-slate-950/70 p-2.5 text-center">
                <p className="text-[11px] text-slate-400">Transit Score</p>
                <p className="text-base font-extrabold text-indigo-300">{insights.transitScore || 86}/100</p>
              </div>
              <div className="rounded-lg bg-slate-950/70 p-2.5 text-center">
                <p className="text-[11px] text-slate-400">Safety Index</p>
                <p className="text-base font-extrabold text-emerald-300">{insights.safetyScore || 91}/100</p>
              </div>
              <div className="rounded-lg bg-slate-950/70 p-2.5 text-center">
                <p className="text-[11px] text-slate-400">Schools</p>
                <p className="text-base font-extrabold text-amber-300">{insights.schoolRating || 4.6} ★</p>
              </div>
              <div className="rounded-lg bg-slate-950/70 p-2.5 text-center">
                <p className="text-[11px] text-slate-400">YoY Growth</p>
                <p className="text-base font-extrabold text-sky-300">+{insights.appreciationPct || 9.8}%</p>
              </div>
            </div>
            {insights.nearbyLandmarks?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {insights.nearbyLandmarks.map((lm) => (
                  <span key={lm} className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
                    {lm}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Amenities */}
          {property.amenities?.length > 0 && (
            <div>
              <h2 className="mb-2 text-sm font-bold text-white">Verified Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-xs font-medium text-slate-200"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column: Move-In Estimator + Booking / Direct Owner Chat */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/50 to-slate-900 p-4">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-indigo-300">
                  {property.adType === 'Sale' ? 'Asking Price' : 'Monthly Rent'}
                </p>
                <p className="text-2xl font-extrabold text-white">{formatCurrency(property.rentAmount)}</p>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300">
                  <Sparkles className="h-3 w-3" />
                  Save {formatCurrency(brokerageSaved)} Brokerage
                </span>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 border-t border-slate-800 pt-3 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Security Deposit</span>
                <span className="font-semibold text-white">{formatCurrency(deposit)}</span>
              </div>
              <div className="flex justify-between">
                <span>Locality Benchmark Avg</span>
                <span className="font-semibold text-slate-200">
                  {formatCurrency(insights.avgAreaRent || property.rentAmount)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2 text-sm font-bold text-white">
                <span>Move-In Total (1st Mo + Deposit)</span>
                <span className="text-emerald-300">{formatCurrency(initialTotal)}</span>
              </div>
            </div>
          </div>

          {/* Owner Contact Card */}
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
            <div>
              <p className="text-xs text-slate-400">Verified Property Owner</p>
              <p className="text-sm font-bold text-white">{property.ownerName}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-emerald-300">
                <Phone className="h-3 w-3" />
                {property.ownerContact}
              </p>
            </div>
            <ShieldCheck className="h-7 w-7 text-emerald-400" />
          </div>

          {/* Action Toggle Tabs */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-950 p-1 border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveAction('book')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                activeAction === 'book'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              Book / Schedule Tour
            </button>
            <button
              type="button"
              onClick={() => setActiveAction('chat')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                activeAction === 'chat'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Direct Owner Chat
            </button>
          </div>

          {activeAction === 'book' ? (
            <form
              onSubmit={handleBookingSubmit}
              aria-label="Property booking form"
              className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
            >
              <div>
                <label htmlFor="bookingType" className="mb-1 block text-xs font-semibold text-slate-300">
                  Request Type
                </label>
                <select
                  id="bookingType"
                  name="bookingType"
                  value={bookingType}
                  onChange={(e) => setBookingType(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  <option value="Rental Booking">Rental Booking (Direct Reserve)</option>
                  <option value="Video Tour">Live Video Tour</option>
                  <option value="Site Visit">In-Person Site Visit</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="moveInDate" className="mb-1 block text-xs font-semibold text-slate-300">
                    Preferred Date
                  </label>
                  <input
                    id="moveInDate"
                    name="moveInDate"
                    type="date"
                    required
                    value={moveInDate}
                    onChange={(e) => setMoveInDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label htmlFor="leaseMonths" className="mb-1 block text-xs font-semibold text-slate-300">
                    Lease Duration (Mo)
                  </label>
                  <input
                    id="leaseMonths"
                    name="leaseMonths"
                    type="number"
                    min="1"
                    max="60"
                    value={leaseMonths}
                    onChange={(e) => setLeaseMonths(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="tenantPhone" className="mb-1 block text-xs font-semibold text-slate-300">
                  Your Contact Number
                </label>
                <input
                  id="tenantPhone"
                  name="tenantPhone"
                  type="tel"
                  autocomplete="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={tenantPhone}
                  onChange={(e) => setTenantPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label htmlFor="bookingNotes" className="mb-1 block text-xs font-semibold text-slate-300">
                  Note to Owner
                </label>
                <textarea
                  id="bookingNotes"
                  name="bookingNotes"
                  rows={2}
                  placeholder="Preferred tour slot, move-in flexibility, or questions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>

              {bookingType === 'Rental Booking' && (
                <div className="flex items-start gap-2 pt-1">
                  <input
                    id="agreementSigned"
                    type="checkbox"
                    checked={agreementSigned}
                    onChange={(e) => setAgreementSigned(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-indigo-500"
                  />
                  <label htmlFor="agreementSigned" className="text-xs text-slate-300">
                    Pre-accept standard HouseHunt Digital Rental Agreement terms (zero brokerage)
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || (!property.isAvailable && bookingType === 'Rental Booking')}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? 'Submitting...'
                  : !property.isAvailable && bookingType === 'Rental Booking'
                    ? 'Currently Booked — Select Video Tour Instead'
                    : `Submit ${bookingType}`}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleSendChat}
              aria-label="Message owner form"
              className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4"
            >
              <p className="text-xs text-slate-400">
                Start a direct conversation with <strong className="text-white">{property.ownerName}</strong> about this
                listing. No broker middlemen.
              </p>
              <div>
                <label htmlFor="quickChat" className="mb-1 block text-xs font-semibold text-slate-300">
                  Your Message
                </label>
                <textarea
                  id="quickChat"
                  name="quickChat"
                  rows={4}
                  required
                  placeholder="Hi! I am interested in this property. Could you confirm availability and pet/parking policies?"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                disabled={sendingChat}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {sendingChat ? 'Sending...' : 'Send Direct Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </ModalDialog>
  );
}
