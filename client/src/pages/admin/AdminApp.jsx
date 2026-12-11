import { useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { Alert, Field, Icon, Spinner } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { useApp } from '../../lib/store.jsx';
import { Ads, Banners, Categories, Coupons, Products, ServicesAdmin, Staff } from './configs.jsx';
import Dashboard from './Dashboard.jsx';
import { Customers, Reviews } from './Lists.jsx';
import Orders from './Orders.jsx';
import Reports from './Reports.jsx';
import Repairs from './Repairs.jsx';
import SellEnquiries from './SellEnquiries.jsx';
import Settings from './Settings.jsx';

const NAV = [
  { to: '', label: 'Dashboard', icon: 'chart', end: true },
  { to: 'orders', label: 'Orders', icon: 'box' },
  { to: 'repairs', label: 'Repairs', icon: 'wrench' },
  { to: 'sell', label: 'Device enquiries', icon: 'tag' },
  { to: 'products', label: 'Products', icon: 'box', admin: true },
  { to: 'categories', label: 'Categories', icon: 'tag', admin: true },
  { to: 'services', label: 'Repair services', icon: 'tools', admin: true },
  { to: 'ads', label: 'Scrolling ads', icon: 'chat', admin: true },
  { to: 'banners', label: 'Home banners', icon: 'tag', admin: true },
  { to: 'coupons', label: 'Discounts', icon: 'tag', admin: true },
  { to: 'reviews', label: 'Reviews', icon: 'chat', admin: true },
  { to: 'customers', label: 'Customers', icon: 'user', admin: true },
  { to: 'reports', label: 'Reports', icon: 'chart', admin: true },
  { to: 'staff', label: 'Staff', icon: 'user', admin: true },
  { to: 'settings', label: 'Settings', icon: 'tools', admin: true },
];

function AdminLogin() {
  const { loginWith } = useApp();
  const [f, setF] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await api.post('/auth/login', f);
      if (!['admin', 'staff'].includes(r.user.role)) throw new Error('This account does not have admin access.');
      loginWith(r);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6">
        <div className="flex items-center gap-2"><img src="/favicon.svg" alt="" className="h-9 w-9" /><h1 className="text-xl font-bold">Alpha Restore admin</h1></div>
        <Field label="Email" id="a-email"><input id="a-email" type="email" required className="input" autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Password" id="a-pass"><input id="a-pass" type="password" required className="input" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
        {error && <Alert>{error}</Alert>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
        <Link to="/" className="block text-center text-sm text-slate-500 hover:text-brand-700">Back to website</Link>
      </form>
    </div>
  );
}

function AdminOnly({ children }) {
  const { user } = useApp();
  if (user.role !== 'admin') return <div className="card p-8 text-center">Only the shop owner (admin) can open this page.</div>;
  return children;
}

export default function AdminApp() {
  const { user, authReady, logout } = useApp();
  if (!authReady) return <Spinner />;
  if (!user || !['admin', 'staff'].includes(user.role)) return <AdminLogin />;

  const items = NAV.filter((n) => !n.admin || user.role === 'admin');
  const cls = ({ isActive }) =>
    `flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium ${isActive ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`;

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <aside className="border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <Link to="/admin" className="flex items-center gap-2 font-extrabold text-brand-900"><img src="/favicon.svg" alt="" className="h-8 w-8" /> Admin</Link>
          <div className="flex items-center gap-2 text-sm">
            <Link to="/" className="text-brand-700 hover:underline">View site</Link>
            <button type="button" className="text-slate-500 hover:underline" onClick={logout}>Log out</button>
          </div>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {items.map((n) => (
            <NavLink key={n.to} to={`/admin/${n.to}`} end={n.end} className={cls}><Icon name={n.icon} className="h-4 w-4" />{n.label}</NavLink>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="repairs" element={<Repairs />} />
          <Route path="sell" element={<SellEnquiries />} />
          <Route path="products" element={<AdminOnly><Products /></AdminOnly>} />
          <Route path="categories" element={<AdminOnly><Categories /></AdminOnly>} />
          <Route path="services" element={<AdminOnly><ServicesAdmin /></AdminOnly>} />
          <Route path="ads" element={<AdminOnly><Ads /></AdminOnly>} />
          <Route path="banners" element={<AdminOnly><Banners /></AdminOnly>} />
          <Route path="coupons" element={<AdminOnly><Coupons /></AdminOnly>} />
          <Route path="reviews" element={<AdminOnly><Reviews /></AdminOnly>} />
          <Route path="customers" element={<AdminOnly><Customers /></AdminOnly>} />
          <Route path="reports" element={<AdminOnly><Reports /></AdminOnly>} />
          <Route path="staff" element={<AdminOnly><Staff /></AdminOnly>} />
          <Route path="settings" element={<AdminOnly><Settings /></AdminOnly>} />
          <Route path="*" element={<div className="card p-8 text-center">Page not found</div>} />
        </Routes>
      </main>
    </div>
  );
}
