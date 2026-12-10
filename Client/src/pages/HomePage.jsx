import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Search,
  SlidersHorizontal,
  Sparkles,
  BookmarkPlus,
  Building2,
  ShieldCheck,
  TrendingUp,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import PropertyCard from '../components/PropertyCard';
import PropertyDetailModal from '../components/PropertyDetailModal';
import { computeMatchScore, formatCurrency } from '../utils/format';

const AMENITY_OPTIONS = ['WiFi', 'Parking', 'Gated Security', 'AC', 'Gym', 'Pool', 'Power Backup', 'Pet-Friendly'];
const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#38bdf8', '#ec4899'];

export default function HomePage() {
  const { user, toggleSavedProperty, saveSearch } = useAuth();
  const [searchParams] = useSearchParams();

  const [properties, setProperties] = useState([]);
  const [marketInsights, setMarketInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState(null);

  // Filters
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [city, setCity] = useState(searchParams.get('city') || 'All');
  const [propertyType, setPropertyType] = useState(searchParams.get('propertyType') || 'All');
  const [adType, setAdType] = useState(searchParams.get('adType') || 'All');
  const [furnishing, setFurnishing] = useState(searchParams.get('furnishing') || 'All');
  const [maxRent, setMaxRent] = useState(Number(searchParams.get('maxRent')) || 0);
  const [bedrooms, setBedrooms] = useState(Number(searchParams.get('bedrooms')) || 0);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState('newest');
  const [smartMatchEnabled, setSmartMatchEnabled] = useState(true);
  const [targetBudget, setTargetBudget] = useState(40000);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort };
      if (q.trim()) params.q = q.trim();
      if (city !== 'All') params.city = city;
      if (propertyType !== 'All') params.propertyType = propertyType;
      if (adType !== 'All') params.adType = adType;
      if (furnishing !== 'All') params.furnishing = furnishing;
      if (maxRent > 0) params.maxRent = maxRent;
      if (bedrooms > 0) params.bedrooms = bedrooms;
      if (selectedAmenities.length > 0) params.amenities = selectedAmenities.join(',');
      if (availableOnly) params.availableOnly = 'true';

      const { data } = await api.get('/properties', { params });
      setProperties(data.properties || []);
    } catch {
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  }, [q, city, propertyType, adType, furnishing, maxRent, bedrooms, selectedAmenities, availableOnly, sort]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  useEffect(() => {
    api
      .get('/analytics/market')
      .then(({ data }) => setMarketInsights(data.marketInsights))
      .catch(() => {});
  }, []);

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const resetFilters = () => {
    setQ('');
    setCity('All');
    setPropertyType('All');
    setAdType('All');
    setFurnishing('All');
    setMaxRent(0);
    setBedrooms(0);
    setSelectedAmenities([]);
    setAvailableOnly(false);
    setSort('newest');
  };

  const handleSaveCurrentSearch = async () => {
    const label = [
      q || (city !== 'All' ? city : 'All Cities'),
      propertyType !== 'All' ? propertyType : '',
      maxRent > 0 ? `≤${formatCurrency(maxRent)}` : '',
    ]
      .filter(Boolean)
      .join(' • ');

    await saveSearch({
      name: label || 'Custom Property Search',
      location: q || (city !== 'All' ? city : ''),
      propertyType,
      adType,
      furnishing,
      maxRent,
      bedrooms,
      amenities: selectedAmenities,
    });
  };

  const savedIds = useMemo(
    () => new Set((user?.savedProperties || []).map((p) => (typeof p === 'string' ? p : p._id))),
    [user?.savedProperties]
  );

  const matchPrefs = useMemo(
    () =>
      smartMatchEnabled
        ? {
            budget: targetBudget,
            furnishing,
            bedrooms,
            amenities: selectedAmenities,
          }
        : null,
    [smartMatchEnabled, targetBudget, furnishing, bedrooms, selectedAmenities]
  );

  const displayedProperties = useMemo(() => {
    if (!smartMatchEnabled) return properties;
    return [...properties].map((p) => ({
      ...p,
      _matchScore: computeMatchScore(p, matchPrefs),
    }));
  }, [properties, smartMatchEnabled, matchPrefs]);

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-gradient-to-br from-slate-950 via-indigo-950/40 to-slate-950">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Zero-Brokerage Real Estate Marketplace • Smart Match AI Scoring
            </div>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Find Your Verified{' '}
              <span className="bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
                Dream Rental Home
              </span>{' '}
              Without Brokers
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-300">
              HouseHunt connects verified property owners and tenants directly with real-time market fairness insights,
              360° virtual tours, instant digital lease agreements, direct messaging, and post-move maintenance support.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#explore-listings"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500"
              >
                <Search className="h-4 w-4" />
                Explore Verified Listings
              </a>
              <Link
                to={user?.role === 'owner' ? '/owner' : '/auth?tab=register&role=owner'}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:border-indigo-500 hover:bg-slate-800"
              >
                <Building2 className="h-4 w-4 text-emerald-400" />
                List Your Property Free
              </Link>
            </div>

            <div className="grid max-w-lg grid-cols-3 gap-4 pt-2">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-2xl font-extrabold text-white">
                  {marketInsights?.summary?.totalListings || properties.length}+
                </p>
                <p className="text-xs text-slate-400">Verified Properties</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-2xl font-extrabold text-emerald-400">0%</p>
                <p className="text-xs text-slate-400">Brokerage Fee</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-2xl font-extrabold text-indigo-400">24/7</p>
                <p className="text-xs text-slate-400">Owner Chat & Support</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"
                alt="Modern luxury rental residence featured on HouseHunt"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/property-fallback.svg';
                }}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-slate-700/80 bg-slate-950/85 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
                      <ShieldCheck className="h-3.5 w-3.5" /> Admin-Verified Listing
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-white">Bengaluru • Mumbai • Pune • Hyderabad</p>
                  </div>
                  <span className="rounded-lg bg-indigo-600/20 px-2.5 py-1 text-xs font-bold text-indigo-300">
                    Live Market Data
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Advanced Search & Smart Match Bar */}
      <section id="explore-listings" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <search>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchProperties();
            }}
            aria-label="Property search and smart match filters"
            className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-indigo-400" />
                <h2 className="text-lg font-bold text-white">Advanced Property Search & Smart Match</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveCurrentSearch}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-600 hover:text-white"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save Search
                </button>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
              <div className="lg:col-span-2">
                <label htmlFor="search-q" className="mb-1 block text-xs font-semibold text-slate-400">
                  Location, Locality or Title
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="search-q"
                    name="q"
                    type="search"
                    placeholder="e.g., Electronic City, Indiranagar, Powai..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="filter-city" className="mb-1 block text-xs font-semibold text-slate-400">
                  City
                </label>
                <select
                  id="filter-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
                >
                  {['All', 'Bengaluru', 'Mumbai', 'Pune', 'Hyderabad'].map((c) => (
                    <option key={c} value={c}>
                      {c === 'All' ? 'All Cities' : c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-type" className="mb-1 block text-xs font-semibold text-slate-400">
                  Property Type
                </label>
                <select
                  id="filter-type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
                >
                  {['All', 'Residential', 'Villa', 'Studio', 'Commercial', 'PG / Co-living'].map((t) => (
                    <option key={t} value={t}>
                      {t === 'All' ? 'All Types' : t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-ad" className="mb-1 block text-xs font-semibold text-slate-400">
                  Ad Type
                </label>
                <select
                  id="filter-ad"
                  value={adType}
                  onChange={(e) => setAdType(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
                >
                  {['All', 'Rent', 'Lease', 'Sale'].map((a) => (
                    <option key={a} value={a}>
                      {a === 'All' ? 'All Ad Types' : a}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-sort" className="mb-1 block text-xs font-semibold text-slate-400">
                  Sort By
                </label>
                <select
                  id="filter-sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
                >
                  <option value="newest">Newest Listed</option>
                  <option value="price_asc">Rent: Low to High</option>
                  <option value="price_desc">Rent: High to Low</option>
                  <option value="popular">Most Viewed</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 border-t border-slate-800 pt-4 md:grid-cols-4">
              <div>
                <label htmlFor="filter-furnishing" className="mb-1 block text-xs font-semibold text-slate-400">
                  Furnishing
                </label>
                <select
                  id="filter-furnishing"
                  value={furnishing}
                  onChange={(e) => setFurnishing(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  {['All', 'Furnished', 'Semi-Furnished', 'Unfurnished'].map((f) => (
                    <option key={f} value={f}>
                      {f === 'All' ? 'Any Furnishing' : f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-maxrent" className="mb-1 block text-xs font-semibold text-slate-400">
                  Max Monthly Rent (₹)
                </label>
                <select
                  id="filter-maxrent"
                  value={maxRent}
                  onChange={(e) => setMaxRent(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  <option value={0}>No Limit</option>
                  <option value={20000}>Up to ₹20,000</option>
                  <option value={35000}>Up to ₹35,000</option>
                  <option value={60000}>Up to ₹60,000</option>
                  <option value={100000}>Up to ₹1,00,000</option>
                </select>
              </div>

              <div>
                <label htmlFor="filter-beds" className="mb-1 block text-xs font-semibold text-slate-400">
                  Minimum Bedrooms
                </label>
                <select
                  id="filter-beds"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  <option value={0}>Any BHK</option>
                  <option value={1}>1+ BHK</option>
                  <option value={2}>2+ BHK</option>
                  <option value={3}>3+ BHK</option>
                </select>
              </div>

              <div className="flex items-end pb-1">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-300">
                  <input
                    type="checkbox"
                    checked={availableOnly}
                    onChange={(e) => setAvailableOnly(e.target.checked)}
                    className="h-4 w-4 accent-emerald-500"
                  />
                  Show Available Only
                </label>
              </div>
            </div>

            {/* Amenity Chips + Smart Match Budget Slider */}
            <div className="flex flex-col gap-4 border-t border-slate-800 pt-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-400">Amenities:</span>
                {AMENITY_OPTIONS.map((a) => {
                  const active = selectedAmenities.includes(a);
                  return (
                    <button
                      key={a}
                      type="button"
                      onClick={() => toggleAmenity(a)}
                      aria-pressed={active}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        active
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-700 bg-slate-950 text-slate-300 hover:border-indigo-500/60'
                      }`}
                    >
                      {a}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-indigo-300">
                  <input
                    type="checkbox"
                    checked={smartMatchEnabled}
                    onChange={(e) => setSmartMatchEnabled(e.target.checked)}
                    className="h-4 w-4 accent-indigo-500"
                  />
                  <Sparkles className="h-3.5 w-3.5" />
                  Smart Match Budget:
                </label>
                <input
                  type="range"
                  min={15000}
                  max={120000}
                  step={5000}
                  aria-label="Target monthly rent budget for Smart Match Score"
                  value={targetBudget}
                  onChange={(e) => setTargetBudget(Number(e.target.value))}
                  disabled={!smartMatchEnabled}
                  className="w-28 accent-indigo-500"
                />
                <span className="text-xs font-extrabold text-white">{formatCurrency(targetBudget)}</span>
              </div>
            </div>
          </form>
        </search>

        {/* Listings Header */}
        <div className="mt-8 mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-white">Verified Properties</h2>
            <p className="text-sm text-slate-400" aria-live="polite">
              Showing {displayedProperties.length} matching properties with real-time market fairness scoring
            </p>
          </div>
          {!user && (
            <Link
              to="/auth"
              className="text-xs font-semibold text-indigo-400 underline underline-offset-4 hover:text-indigo-300"
            >
              Sign in with 1-Click Demo Account to book, chat & save searches →
            </Link>
          )}
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-96 animate-pulse rounded-2xl border border-slate-800 bg-slate-900" />
            ))}
          </div>
        ) : displayedProperties.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-12 text-center">
            <MapPin className="mx-auto mb-3 h-10 w-10 text-slate-600" />
            <h3 className="text-lg font-bold text-white">No properties match your current filters</h3>
            <p className="mt-1 text-sm text-slate-400">
              Try widening your budget or clearing a few amenity chips.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayedProperties.map((property) => (
              <PropertyCard
                key={property._id}
                property={property}
                matchScore={property._matchScore}
                isSaved={savedIds.has(property._id)}
                onToggleSave={toggleSavedProperty}
                onSelect={setSelectedProperty}
              />
            ))}
          </div>
        )}
      </section>

      {/* Public Market Insights & Price Trends Section */}
      {marketInsights && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  <TrendingUp className="h-4 w-4" /> Real-Time Market Intelligence
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-white">
                  Rental Price Trends & Inventory Breakdown
                </h2>
              </div>
              <span className="rounded-full border border-slate-700 bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-slate-300">
                Updated live from MongoDB Atlas
              </span>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 lg:col-span-7">
                <h3 className="mb-4 text-sm font-bold text-white">Average Monthly Rent by City (₹)</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={marketInsights.rentByCity || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="city" stroke="#94a3b8" fontSize={12} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }}
                        formatter={(v) => formatCurrency(v)}
                      />
                      <Bar dataKey="avgRent" fill="#6366f1" radius={[8, 8, 0, 0]} name="Avg Monthly Rent" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 lg:col-span-5">
                <h3 className="mb-4 text-sm font-bold text-white">Listings Mix by Property Type</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={marketInsights.byType || []}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={82}
                        paddingAngle={4}
                      >
                        {(marketInsights.byType || []).map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <PropertyDetailModal
        property={selectedProperty}
        open={Boolean(selectedProperty)}
        onClose={() => setSelectedProperty(null)}
        onBookingCreated={() => fetchProperties()}
      />
    </div>
  );
}
