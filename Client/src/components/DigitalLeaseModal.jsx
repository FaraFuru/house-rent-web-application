import { FileCheck2, Printer, ShieldCheck } from 'lucide-react';
import ModalDialog from './ModalDialog';
import { formatCurrency, formatDate } from '../utils/format';

export default function DigitalLeaseModal({ booking, open, onClose, onSign }) {
  if (!booking) return null;

  const prop = booking.propertyId || {};
  const owner = booking.ownerId || {};

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={`Digital Rental Agreement — ${booking.agreementCode}`}
      titleId="digital-lease-title"
      maxWidthClass="w-[min(94vw,48rem)]"
    >
      <div className="printable-lease space-y-5 rounded-xl border border-slate-700 bg-slate-950 p-6 text-sm text-slate-200">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">
              HouseHunt Verified Digital Lease
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-white">Residential / Commercial Rental Summary</h2>
            <p className="mt-0.5 text-xs text-slate-400">Agreement ID: {booking.agreementCode}</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              booking.agreementSigned
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            {booking.agreementSigned ? 'Digitally E-Signed' : 'Pending Tenant Signature'}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3.5">
            <p className="text-xs font-semibold uppercase text-slate-400">Landlord / Owner</p>
            <p className="mt-1 font-bold text-white">{owner.name || prop.ownerName || 'Verified Owner'}</p>
            <p className="text-xs text-slate-400">{owner.email || '—'}</p>
            <p className="text-xs text-slate-400">{owner.phone || prop.ownerContact || '—'}</p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3.5">
            <p className="text-xs font-semibold uppercase text-slate-400">Tenant / Renter</p>
            <p className="mt-1 font-bold text-white">{booking.tenantName}</p>
            <p className="text-xs text-slate-400">{booking.tenantEmail}</p>
            <p className="text-xs text-slate-400">{booking.tenantPhone}</p>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">Leased Premises</p>
          <p className="mt-1 font-bold text-white">{prop.title || 'Property Listing'}</p>
          <p className="text-xs text-slate-300">{prop.address || `${prop.locality || ''}, ${prop.city || ''}`}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-900/70 p-4 sm:grid-cols-4">
          <div>
            <p className="text-[11px] text-slate-400">Move-In Date</p>
            <p className="font-bold text-white">{formatDate(booking.moveInDate)}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Lease Term</p>
            <p className="font-bold text-white">{booking.leaseMonths} Months</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Monthly Rent</p>
            <p className="font-bold text-emerald-300">{formatCurrency(booking.monthlyRent)}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Security Deposit</p>
            <p className="font-bold text-indigo-300">{formatCurrency(booking.depositAmount)}</p>
          </div>
        </div>

        <div className="space-y-1.5 text-xs text-slate-400">
          <p>
            <strong className="text-slate-200">1. Zero Brokerage Guarantee:</strong> This rental agreement is executed
            directly between Owner and Tenant through HouseHunt with zero intermediary commission.
          </p>
          <p>
            <strong className="text-slate-200">2. Security Deposit Refund:</strong> Security deposit is refundable at
            lease conclusion subject to standard property inspection and utility clearance.
          </p>
          <p>
            <strong className="text-slate-200">3. Maintenance & Support:</strong> Post-move structural or plumbing
            issues can be logged directly in the HouseHunt Support Ticket module for owner resolution.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 pt-4">
          {!booking.agreementSigned && onSign && (
            <button
              type="button"
              onClick={() => onSign(booking._id)}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
            >
              <FileCheck2 className="h-4 w-4" />
              E-Sign Digital Agreement
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
          >
            <Printer className="h-4 w-4" />
            Print / Save Lease PDF
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
