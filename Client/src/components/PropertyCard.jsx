import {
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Heart,
  Sparkles,
  CheckCircle2,
  Eye,
  TrendingDown,
} from 'lucide-react';
import { formatCurrency, resolveImageUrl } from '../utils/format';

export default function PropertyCard({ property, matchScore, isSaved, onToggleSave, onSelect }) {
  const fairness = property.marketFairness || { label: 'Fair Market', deltaPct: 0 };

  const fairnessBadgeStyle =
    fairness.label === 'Great Deal'
      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
      : fairness.label === 'Premium'
        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
        : 'bg-sky-500/20 text-sky-300 border-sky-500/40';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 shadow-lg transition duration-300 hover:-translate-y-1 hover:border-indigo-500/50 hover:shadow-indigo-950/50">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-800">
        <img
          src={resolveImageUrl(property.images?.[0])}
          alt={property.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/property-fallback.svg';
          }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-slate-950/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-300 backdrop-blur-sm">
            {property.propertyType} • {property.adType}
          </span>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur-sm ${
              property.isAvailable
                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                : 'bg-rose-500/25 text-rose-200 border border-rose-400/40'
            }`}
          >
            {property.isAvailable ? 'Available' : property.status || 'Booked'}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave?.(property._id);
          }}
          aria-label={isSaved ? 'Remove from favorites' : 'Save property to favorites'}
          aria-pressed={Boolean(isSaved)}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition ${
            isSaved
              ? 'bg-rose-500 text-white'
              : 'bg-slate-950/70 text-slate-200 hover:bg-slate-900 hover:text-rose-400'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <div>
            <p className="text-xl font-extrabold text-white drop-shadow">
              {formatCurrency(property.rentAmount)}
              {property.adType !== 'Sale' && (
                <span className="text-xs font-medium text-slate-300"> / mo</span>
              )}
            </p>
            <p className="text-xs font-medium text-emerald-300">Zero Brokerage • Verified Owner</p>
          </div>

          {matchScore !== null && matchScore !== undefined && (
            <div className="flex items-center gap-1 rounded-full border border-indigo-400/50 bg-indigo-600/90 px-2.5 py-1 text-xs font-bold text-white shadow">
              <Sparkles className="h-3.5 w-3.5" />
              {matchScore}% Match
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${fairnessBadgeStyle}`}>
            <TrendingDown className="h-3 w-3" />
            {fairness.label}
            {fairness.deltaPct !== 0 && ` (${fairness.deltaPct > 0 ? '+' : ''}${fairness.deltaPct}%)`}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Eye className="h-3.5 w-3.5" />
            {property.viewsCount || 0} views
          </span>
        </div>

        <h3 className="line-clamp-1 text-base font-bold text-white">{property.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
          <span className="line-clamp-1">
            {property.locality}, {property.city}
          </span>
        </p>

        <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-center text-xs text-slate-300">
          <div className="flex flex-col items-center gap-0.5">
            <BedDouble className="h-3.5 w-3.5 text-indigo-400" />
            <span>{property.bedrooms > 0 ? `${property.bedrooms} BHK` : 'Commercial'}</span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <Bath className="h-3.5 w-3.5 text-indigo-400" />
            <span>{property.bathrooms} Bath</span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <Maximize2 className="h-3.5 w-3.5 text-indigo-400" />
            <span>{property.areaSqFt} sqft</span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
            {property.furnishing}
          </span>
          {(property.amenities || []).slice(0, 3).map((item) => (
            <span
              key={item}
              className="rounded-md bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-400"
            >
              {item}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>{property.ownerName}</span>
          </div>
          <button
            type="button"
            onClick={() => onSelect?.(property)}
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
          >
            Get Info / Book
          </button>
        </div>
      </div>
    </article>
  );
}
