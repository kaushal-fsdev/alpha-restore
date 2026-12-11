import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Field, PageHeader, Spinner, StatusBadge } from '../components/ui.jsx';
import { api, setToken } from '../lib/api.js';
import { useApp } from '../lib/store.jsx';
import { fmtDate, inr, useSeo } from '../lib/util.js';

export default function Account() {
  useSeo('My account');
  const { user, setUser, logout } = useApp();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState(null);
  const [repairs, setRepairs] = useState(null);
  const [profile, setProfile] = useState({ name: user.name, phone: user.phone });
  const [pw, setPw] = useState({ current: '', next: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    api.get('/orders/mine').then(setOrders).catch(() => setOrders([]));
    api.get('/repairs/mine').then(setRepairs).catch(() => setRepairs([]));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const r = await api.put('/auth/profile', profile);
      setToken(r.token);
      setUser(r.user);
      setMsg({ type: 'success', text: 'Details saved.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };
  const savePw = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/password', pw);
      setPw({ current: '', next: '' });
      setMsg({ type: 'success', text: 'Password changed.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const tabs = [['orders', 'My orders'], ['repairs', 'My repairs'], ['profile', 'Profile']];

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(' ')[0]}`}>{user.email}</PageHeader>
      <div className="container-x py-8">
        <div role="tablist" className="mb-6 flex flex-wrap gap-2">
          {tabs.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setMsg({ type: '', text: '' }); }}
              className={`btn ${tab === k ? 'btn-primary' : 'btn-outline'}`}>{label}</button>
          ))}
          <button type="button" className="btn btn-outline ml-auto" onClick={logout}>Log out</button>
        </div>

        {tab === 'orders' && (!orders ? <Spinner /> : orders.length === 0 ? (
          <div className="card p-8 text-center"><p>You have not placed any orders yet.</p><Link to="/shop" className="btn btn-primary mt-4">Start shopping</Link></div>
        ) : (
          <ul className="space-y-3">
            {orders.map((o) => (
              <li key={o.id} className="card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link to={`/order/${o.order_no}`} className="font-bold text-brand-700 hover:underline">{o.order_no}</Link>
                  <span className="text-sm text-slate-500">{fmtDate(o.created_at)}</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="font-bold">{inr(o.total)}</span>
                  <StatusBadge value={o.order_status} />
                  <StatusBadge value={o.payment_status} />
                </div>
              </li>
            ))}
          </ul>
        ))}

        {tab === 'repairs' && (!repairs ? <Spinner /> : repairs.length === 0 ? (
          <div className="card p-8 text-center"><p>No repair bookings on this account yet.</p><Link to="/book-repair" className="btn btn-primary mt-4">Book a repair</Link></div>
        ) : (
          <ul className="space-y-3">
            {repairs.map((r) => (
              <li key={r.repair_id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-bold">{r.repair_id}</p>
                  <p className="text-sm text-slate-600">{r.brand} {r.model} · {r.problem}</p>
                  <p className="text-xs text-slate-500">Booked {fmtDate(r.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge value={r.status} />
                  <Link to={`/track?id=${r.repair_id}`} className="btn btn-outline btn-sm">Track</Link>
                </div>
              </li>
            ))}
          </ul>
        ))}

        {tab === 'profile' && (
          <div className="grid gap-6 md:grid-cols-2">
            <form onSubmit={saveProfile} className="card space-y-4 p-5">
              <h2 className="text-lg font-bold">Your details</h2>
              <Field label="Name" id="p-name"><input id="p-name" className="input" required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
              <Field label="Mobile number" id="p-phone"><input id="p-phone" className="input" required pattern="[6-9][0-9]{9}" maxLength={10} value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></Field>
              <button className="btn btn-primary">Save details</button>
            </form>
            <form onSubmit={savePw} className="card space-y-4 p-5">
              <h2 className="text-lg font-bold">Change password</h2>
              <Field label="Current password" id="pw-c"><input id="pw-c" type="password" className="input" required autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></Field>
              <Field label="New password" id="pw-n" hint="At least 8 characters"><input id="pw-n" type="password" className="input" required minLength={8} autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
              <button className="btn btn-primary">Change password</button>
            </form>
            {msg.text && <div className="md:col-span-2"><Alert type={msg.type}>{msg.text}</Alert></div>}
          </div>
        )}
      </div>
    </>
  );
}
