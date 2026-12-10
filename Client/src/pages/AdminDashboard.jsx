import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  ShieldCheck,
  Users,
  Building2,
  CalendarCheck2,
  BarChart3,
  ClipboardList,
  Wrench,
  CheckCircle2,
  XCircle,
  Download,
  Trash2,
} from 'lucide-react';
import api from '../api/axios';
import AnalyticsCharts from '../components/AnalyticsCharts';
import SupportTicketPanel from '../components/SupportTicketPanel';
import { exportToCsv, formatCurrency, formatDate } from '../utils/format';

export default function AdminDashboard() {
  const [tab, setTab] = useState('users'); // users | analytics | properties | bookings | tickets | audit
  const [users, setUsers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [uRes, pRes, bRes, aRes, anaRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/properties'),
        api.get('/admin/bookings'),
        api.get('/admin/audit-logs'),
        api.get('/analytics/dashboard'),
      ]);
      setUsers(uRes.data.users || []);
      setProperties(pRes.data.properties || []);
      setBookings(bRes.data.bookings || []);
      setAuditLogs(aRes.data.logs || []);
      setAnalytics(anaRes.data.analytics || null);
    } catch {
      toast.error('Failed to load Admin platform data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggleOwnerStatus = async (userObj) => {
    const nextStatus = userObj.ownerStatus === 'granted' ? 'revoked' : 'granted';
    try {
      const { data } = await api.patch(`/admin/users/${userObj._id}/owner-status`, {
        ownerStatus: nextStatus,
      });
      toast.success(data.message);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update owner status');
    }
  };

  const handleDeleteProperty = async (id) => {
    try {
      await api.delete(`/properties/${id}`);
      toast.success('Listing removed by Admin');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove property');
    }
  };

  const handleExportBookings = () => {
    exportToCsv(
      'househunt-all-bookings.csv',
      bookings.map((b) => ({
        AgreementCode: b.agreementCode,
        Property: b.propertyId?.title || '',
        City: b.propertyId?.city || '',
        Tenant: b.tenantName,
        Phone: b.tenantPhone,
        Type: b.bookingType,
        MonthlyRent: b.monthlyRent,
        Status: b.status,
        MoveInDate: formatDate(b.moveInDate),
      }))
    );
  };

  const kpis = analytics?.kpis || {};

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 p-6">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
            <ShieldCheck className="h-4 w-4" /> Platform Governance Console
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">HouseHunt Admin Panel</h1>
          <p className="text-sm text-slate-400">
            Approve property owners, audit system activity, oversee listings & bookings, and monitor market KPIs.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportBookings}
          className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-4 py-2.5 text-xs font-bold text-indigo-200 transition hover:bg-indigo-600 hover:text-white"
        >
          <Download className="h-4 w-4" />
          Export Bookings CSV
        </button>
      </div>

      {/* Global KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <p className="text-xs text-slate-400">Registered Users</p>
          <p className="mt-1 text-2xl font-extrabold text-white">{kpis.totalUsers ?? users.length}</p>
          <p className="text-xs text-amber-400">{kpis.pendingOwners ?? 0} Owner(s) Awaiting Approval</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <p className="text-xs text-slate-400">Total Properties</p>
          <p className="mt-1 text-2xl font-extrabold text-white">{kpis.totalProperties ?? properties.length}</p>
          <p className="text-xs text-emerald-400">{kpis.availableProperties ?? 0} Available</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <p className="text-xs text-slate-400">Platform Bookings</p>
          <p className="mt-1 text-2xl font-extrabold text-white">{kpis.totalBookings ?? bookings.length}</p>
          <p className="text-xs text-indigo-300">{kpis.confirmedBookings ?? 0} Confirmed Leases</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <p className="text-xs text-slate-400">Active Contract Value</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-300">
            {formatCurrency(kpis.totalContractValue || 0)}
          </p>
          <p className="text-xs text-slate-400">{kpis.openTickets ?? 0} Open Tickets</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: 'users', label: `All Users (${users.length})`, icon: Users },
          { id: 'analytics', label: 'Platform Analytics', icon: BarChart3 },
          { id: 'properties', label: `All Properties (${properties.length})`, icon: Building2 },
          { id: 'bookings', label: `All Bookings (${bookings.length})`, icon: CalendarCheck2 },
          { id: 'tickets', label: 'Support Tickets', icon: Wrench },
          { id: 'audit', label: `Audit Log (${auditLogs.length})`, icon: ClipboardList },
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

      {loading ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
          Loading platform governance data...
        </div>
      ) : (
        <>
          {tab === 'users' && (
            <div className="space-y-3">
              <h2 id="admin-users-caption" className="text-lg font-bold text-white">
                User Directory & Owner Approval Controls
              </h2>
              <div tabIndex={0} role="region" aria-labelledby="admin-users-caption" className="table-wrapper bg-slate-900/80">
                <table className="hh-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Owner Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td data-label="Name" className="font-semibold text-white">
                          {u.name}
                        </td>
                        <td data-label="Email" className="text-xs text-slate-300">
                          {u.email}
                        </td>
                        <td data-label="Role">
                          <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-bold uppercase text-indigo-300">
                            {u.role}
                          </span>
                        </td>
                        <td data-label="Owner Status">
                          {u.role === 'owner' ? (
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                                u.ownerStatus === 'granted'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : u.ownerStatus === 'pending'
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {u.ownerStatus}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500">—</span>
                          )}
                        </td>
                        <td data-label="Joined" className="text-xs text-slate-400">
                          {formatDate(u.createdAt)}
                        </td>
                        <td data-label="Actions">
                          {u.role === 'owner' ? (
                            <button
                              type="button"
                              onClick={() => handleToggleOwnerStatus(u)}
                              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white transition ${
                                u.ownerStatus === 'granted'
                                  ? 'bg-rose-600 hover:bg-rose-500'
                                  : 'bg-emerald-600 hover:bg-emerald-500'
                              }`}
                            >
                              {u.ownerStatus === 'granted' ? (
                                <>
                                  <XCircle className="h-3.5 w-3.5" /> Revoke
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Grant Approval
                                </>
                              )}
                            </button>
                          ) : (
                            <span className="text-xs text-slate-500">Managed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'analytics' && (
            <AnalyticsCharts analytics={analytics} title="HouseHunt Platform-Wide Real Estate Analytics" />
          )}

          {tab === 'properties' && (
            <div className="space-y-3">
              <h2 id="admin-props-caption" className="text-lg font-bold text-white">
                All Platform Properties
              </h2>
              <div tabIndex={0} role="region" aria-labelledby="admin-props-caption" className="table-wrapper bg-slate-900/80">
                <table className="hh-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Owner</th>
                      <th>Type / Ad</th>
                      <th>Location</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Moderation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties.map((p) => (
                      <tr key={p._id}>
                        <td data-label="Title" className="font-semibold text-white">
                          {p.title}
                        </td>
                        <td data-label="Owner">{p.ownerName}</td>
                        <td data-label="Type / Ad">
                          {p.propertyType} • {p.adType}
                        </td>
                        <td data-label="Location">
                          {p.locality}, {p.city}
                        </td>
                        <td data-label="Amount" className="font-bold text-emerald-300">
                          {formatCurrency(p.rentAmount)}
                        </td>
                        <td data-label="Status">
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
                        <td data-label="Moderation">
                          <button
                            type="button"
                            onClick={() => handleDeleteProperty(p._id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-600 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'bookings' && (
            <div className="space-y-3">
              <h2 id="admin-bookings-caption" className="text-lg font-bold text-white">
                All Platform Bookings
              </h2>
              <div tabIndex={0} role="region" aria-labelledby="admin-bookings-caption" className="table-wrapper bg-slate-900/80">
                <table className="hh-table">
                  <thead>
                    <tr>
                      <th>Agreement</th>
                      <th>Property</th>
                      <th>Owner</th>
                      <th>Tenant</th>
                      <th>Rent</th>
                      <th>Status</th>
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
                        <td data-label="Owner">{b.ownerId?.name || 'Owner'}</td>
                        <td data-label="Tenant">
                          <p>{b.tenantName}</p>
                          <p className="text-xs text-slate-400">{b.tenantPhone}</p>
                        </td>
                        <td data-label="Rent" className="font-bold text-emerald-300">
                          {formatCurrency(b.monthlyRent)}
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'tickets' && <SupportTicketPanel properties={properties} />}

          {tab === 'audit' && (
            <div className="space-y-3">
              <h2 id="admin-audit-caption" className="text-lg font-bold text-white">
                Immutable Governance & Activity Audit Trail
              </h2>
              <div tabIndex={0} role="region" aria-labelledby="admin-audit-caption" className="table-wrapper bg-slate-900/80">
                <table className="hh-table">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Actor</th>
                      <th>Action</th>
                      <th>Entity</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log._id}>
                        <td data-label="Timestamp" className="text-xs text-slate-400 whitespace-nowrap">
                          {formatDate(log.createdAt)}
                        </td>
                        <td data-label="Actor">
                          <span className="font-semibold text-white">{log.actorName}</span>{' '}
                          <span className="text-xs text-slate-400">({log.actorRole})</span>
                        </td>
                        <td data-label="Action">
                          <span className="rounded bg-indigo-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-300">
                            {log.action}
                          </span>
                        </td>
                        <td data-label="Entity" className="text-xs text-slate-300">
                          {log.entityType}
                        </td>
                        <td data-label="Details" className="text-xs text-slate-300">
                          {log.details}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
