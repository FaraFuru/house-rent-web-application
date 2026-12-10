import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Lock, UserCheck, Building2, ShieldCheck, KeyRound, Sparkles } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  {
    label: 'Renter (Ravi Sharma)',
    email: 'ravi@househunt.com',
    pass: 'Demo@123',
    badge: 'Renter',
    desc: 'Booked 1BHK, chat threads & support ticket',
    color: 'border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200',
  },
  {
    label: 'Owner (Pravanshu)',
    email: 'owner@househunt.com',
    pass: 'Demo@123',
    badge: 'Approved Owner',
    desc: 'Manage listings, bookings & Recharts analytics',
    color: 'border-indigo-500/40 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-200',
  },
  {
    label: 'Owner (Meera Nair)',
    email: 'pending.owner@househunt.com',
    pass: 'Demo@123',
    badge: 'Pending Approval',
    desc: 'Tests Admin approval gating workflow',
    color: 'border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200',
  },
  {
    label: 'Admin (Abhi Kapoor)',
    email: 'admin@househunt.com',
    pass: 'Admin@123',
    badge: 'Platform Admin',
    desc: 'Approve owners, audit logs & global charts',
    color: 'border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-200',
  },
];

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'register' ? 'register' : 'login';
  const initialRole = searchParams.get('role') === 'owner' ? 'owner' : 'renter';

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState(initialTab); // 'login' | 'register' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState(initialRole);
  const [currentLocation, setCurrentLocation] = useState('Bengaluru');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const redirectByRole = (u) => {
    if (u.role === 'admin') navigate('/admin');
    else if (u.role === 'owner') navigate('/owner');
    else navigate('/renter');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (tab === 'login') {
        const u = await login(email, password);
        redirectByRole(u);
      } else if (tab === 'register') {
        const u = await register({ name, email, password, phone, role, currentLocation });
        redirectByRole(u);
      } else {
        const { data } = await api.post('/auth/forgot-password', { email, newPassword: password });
        toast.success(data.message);
        setTab('login');
        setPassword('');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demo) => {
    setEmail(demo.email);
    setPassword(demo.pass);
    setTab('login');
    setSubmitting(true);
    try {
      const u = await login(demo.email, demo.pass);
      redirectByRole(u);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
      {/* Main Auth Card */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-8 lg:col-span-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/20 text-indigo-400">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">
              {tab === 'login' ? 'Sign In to HouseHunt' : tab === 'register' ? 'Create Your Account' : 'Reset Password'}
            </h1>
            <p className="text-xs text-slate-400">
              JWT-secured role-based access for Renters, Property Owners, and Admins
            </p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
          {[
            { id: 'login', label: 'Sign In' },
            { id: 'register', label: 'Register' },
            { id: 'forgot', label: 'Reset Password' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                tab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'register' && (
            <>
              <div>
                <label htmlFor="auth-name" className="mb-1 block text-xs font-semibold text-slate-300">
                  Full Name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white"
                />
              </div>

              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold text-slate-300">Account Role</legend>
                <div className="grid grid-cols-2 gap-3">
                  <label
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-sm transition ${
                      role === 'renter'
                        ? 'border-indigo-500 bg-indigo-500/15 text-white'
                        : 'border-slate-700 bg-slate-950 text-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="renter"
                      checked={role === 'renter'}
                      onChange={() => setRole('renter')}
                      className="accent-indigo-500"
                    />
                    <KeyRound className="h-4 w-4 text-emerald-400" />
                    <span>Renter / Tenant</span>
                  </label>
                  <label
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-sm transition ${
                      role === 'owner'
                        ? 'border-indigo-500 bg-indigo-500/15 text-white'
                        : 'border-slate-700 bg-slate-950 text-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="owner"
                      checked={role === 'owner'}
                      onChange={() => setRole('owner')}
                      className="accent-indigo-500"
                    />
                    <Building2 className="h-4 w-4 text-indigo-400" />
                    <span>Property Owner</span>
                  </label>
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="auth-phone" className="mb-1 block text-xs font-semibold text-slate-300">
                    Phone Number
                  </label>
                  <input
                    id="auth-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label htmlFor="auth-loc" className="mb-1 block text-xs font-semibold text-slate-300">
                    Preferred City
                  </label>
                  <input
                    id="auth-loc"
                    name="currentLocation"
                    type="text"
                    placeholder="Bengaluru"
                    value={currentLocation}
                    onChange={(e) => setCurrentLocation(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1 block text-xs font-semibold text-slate-300">
              Email Address <span aria-hidden="true">*</span>
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="auth-password" className="text-xs font-semibold text-slate-300">
                {tab === 'forgot' ? 'New Password' : 'Password'} <span aria-hidden="true">*</span>
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="auth-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
              minLength={6}
              required
              aria-describedby="password-hint"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white"
            />
            <p id="password-hint" className="mt-1 text-[11px] text-slate-500">
              Hashed securely with bcryptjs on the server.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {submitting
              ? 'Processing...'
              : tab === 'login'
                ? 'Sign In'
                : tab === 'register'
                  ? 'Create Account'
                  : 'Update Password'}
          </button>
        </form>
      </div>

      {/* 1-Click Demo Login Panel */}
      <aside className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/75 p-6 lg:col-span-5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-400" />
          <h2 className="text-lg font-extrabold text-white">1-Click Demo Login</h2>
        </div>
        <p className="text-xs leading-relaxed text-slate-400">
          Explore every HouseHunt role immediately using pre-seeded MongoDB Atlas accounts — no registration needed.
        </p>

        <div className="space-y-3">
          {DEMO_ACCOUNTS.map((demo) => (
            <button
              key={demo.email}
              type="button"
              disabled={submitting}
              onClick={() => handleDemoLogin(demo)}
              className={`w-full rounded-2xl border p-4 text-left transition ${demo.color}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-white">{demo.label}</span>
                <span className="rounded-full bg-slate-950/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                  {demo.badge}
                </span>
              </div>
              <p className="mt-1 text-xs opacity-90">{demo.desc}</p>
              <p className="mt-2 font-mono text-[11px] opacity-75">
                {demo.email} / {demo.pass}
              </p>
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-xs text-slate-400">
          <p className="flex items-center gap-1.5 font-semibold text-slate-200">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Role-Based Access Control (RBAC)
          </p>
          <p className="mt-1">
            New Owner registrations default to <code className="text-amber-300">pending</code> and require Admin
            approval before listing properties, mirroring the HouseHunt governance workflow.
          </p>
        </div>
      </aside>
    </div>
  );
}
