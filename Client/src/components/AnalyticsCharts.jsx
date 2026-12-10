import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Download } from 'lucide-react';
import { exportToCsv, formatCurrency } from '../utils/format';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#38bdf8', '#f43f5e'];

export default function AnalyticsCharts({ analytics, title = 'Portfolio & Market Analytics' }) {
  if (!analytics) return null;

  const { monthlyTrend = [], cityBreakdown = [], statusBreakdown = [] } = analytics;

  const handleExport = () => {
    exportToCsv(
      'househunt-analytics-report.csv',
      cityBreakdown.map((c) => ({
        City: c.city,
        Listings: c.listings,
        AverageRentINR: c.avgRent,
        TotalViews: c.views,
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <p className="text-xs text-slate-400">Live MongoDB aggregation pipelines & trend visualizations</p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500 hover:text-white"
        >
          <Download className="h-4 w-4" />
          Export City Analytics CSV
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* AreaChart: Monthly Revenue & Confirmed Bookings */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <h4 className="mb-4 text-sm font-bold text-white">6-Month Rental Revenue Velocity (₹)</h4>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }}
                  formatter={(value) => formatCurrency(value)}
                />
                <Area type="monotone" dataKey="revenue" stroke="#818cf8" strokeWidth={2.5} fill="url(#revGrad)" name="Projected Revenue" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* BarChart: Average Rent by City */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <h4 className="mb-4 text-sm font-bold text-white">Average Listing Value & Views by City</h4>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="city" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }}
                />
                <Legend />
                <Bar dataKey="views" fill="#10b981" radius={[6, 6, 0, 0]} name="Listing Views" />
                <Bar dataKey="listings" fill="#6366f1" radius={[6, 6, 0, 0]} name="Active Units" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PieChart: Booking Status Distribution */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-2">
          <h4 className="mb-4 text-sm font-bold text-white">Booking Lifecycle Distribution</h4>
          <div className="grid items-center gap-6 md:grid-cols-2">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusBreakdown.filter((s) => s.count > 0)}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={82}
                    innerRadius={48}
                    paddingAngle={4}
                  >
                    {statusBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {statusBreakdown.map((item, idx) => (
                <div key={item.status} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    />
                    <span className="text-xs font-medium text-slate-400">{item.status}</span>
                  </div>
                  <p className="mt-1 text-2xl font-extrabold text-white">{item.count}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
