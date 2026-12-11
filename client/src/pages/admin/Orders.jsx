import { useState } from 'react';
import { Alert, Spinner, StatusBadge } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../../lib/constants.js';
import { fmtDateTime, inr, waLink } from '../../lib/util.js';
import { AdminTitle, Empty, useLoad } from './common.jsx';

function OrderRow({ o, onSaved }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState({ order_status: o.order_status, payment_status: o.payment_status, tracking_note: o.tracking_note || '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    setMsg({ type: '', text: '' });
    try {
      await api.put(`/admin/orders/${o.id}`, v);
      setMsg({ type: 'success', text: 'Saved.' });
      onSaved();
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
    setBusy(false);
  };

  return (
    <li className="card">
      <button type="button" className="flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>
          <span className="block font-bold text-slate-900">{o.order_no}</span>
          <span className="text-sm text-slate-500">{o.name} · {o.phone} · {fmtDateTime(o.created_at)}</span>
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-bold">{inr(o.total)}</span>
          <StatusBadge value={o.order_status} />
          <StatusBadge value={o.payment_status} />
        </span>
      </button>
      {open && (
        <div className="grid gap-5 border-t border-slate-100 p-4 lg:grid-cols-2">
          <div className="space-y-3 text-sm">
            <ul className="divide-y divide-slate-100">
              {o.items.map((i, n) => <li key={n} className="flex justify-between gap-3 py-1.5"><span>{i.name} × {i.qty}</span><span className="font-semibold">{inr(i.price * i.qty)}</span></li>)}
            </ul>
            <p>Subtotal {inr(o.subtotal)}{Number(o.discount) > 0 && ` · Discount ${inr(o.discount)} (${o.coupon_code})`} · Delivery {inr(o.delivery_charge)}</p>
            <p><strong>{o.delivery_type === 'pickup' ? 'Pickup from shop' : 'Home delivery'}</strong>{o.delivery_type === 'delivery' && `: ${o.address}`}</p>
            <p>Payment: <strong>{o.payment_method === 'upi' ? 'UPI' : 'Online (Razorpay)'}</strong>{o.payment_ref && <> · Reference: <strong className="select-all">{o.payment_ref}</strong></>}</p>
            <a className="font-semibold text-brand-700 hover:underline" target="_blank" rel="noopener noreferrer" href={waLink(`91${o.phone}`, `Hello ${o.name}, this is Alpha Restore about your order ${o.order_no}.`)}>Message customer on WhatsApp</a>
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label" htmlFor={`os-${o.id}`}>Order status</label>
                <select id={`os-${o.id}`} className="input capitalize" value={v.order_status} onChange={(e) => setV({ ...v, order_status: e.target.value })}>{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="label" htmlFor={`ps-${o.id}`}>Payment status</label>
                <select id={`ps-${o.id}`} className="input capitalize" value={v.payment_status} onChange={(e) => setV({ ...v, payment_status: e.target.value })}>{PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div><label className="label" htmlFor={`tn-${o.id}`}>Note for the customer (optional)</label>
              <input id={`tn-${o.id}`} className="input" value={v.tracking_note} onChange={(e) => setV({ ...v, tracking_note: e.target.value })} maxLength={500} placeholder="Ready for pickup, courier tracking number..." /></div>
            {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}
            <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button>
            <p className="text-xs text-slate-500">Cancelling an order puts the items back in stock.</p>
          </div>
        </div>
      )}
    </li>
  );
}

export default function Orders() {
  const [status, setStatus] = useState('');
  const [payment, setPayment] = useState('');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const qs = new URLSearchParams();
  if (status) qs.set('status', status);
  if (payment) qs.set('payment', payment);
  if (search) qs.set('q', search);
  const { data, error, reload } = useLoad(`/admin/orders?${qs}`);

  return (
    <>
      <AdminTitle title="Orders" />
      <form className="mb-4 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setSearch(q); }}>
        <div><label htmlFor="of-q" className="label">Search</label><input id="of-q" className="input" placeholder="Order no, name or phone" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div><label htmlFor="of-s" className="label">Order status</label><select id="of-s" className="input capitalize" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div><label htmlFor="of-p" className="label">Payment</label><select id="of-p" className="input capitalize" value={payment} onChange={(e) => setPayment(e.target.value)}><option value="">All</option>{PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
        <button className="btn btn-outline">Search</button>
      </form>
      {error && <Alert>{error}</Alert>}
      {!data && !error && <Spinner />}
      {data && data.length === 0 && <Empty>No orders found.</Empty>}
      {data && <ul className="space-y-3">{data.map((o) => <OrderRow key={o.id} o={o} onSaved={reload} />)}</ul>}
    </>
  );
}
