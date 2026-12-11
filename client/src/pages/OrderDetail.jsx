import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Alert, PageHeader, Spinner, StatusBadge } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { payWithRazorpay } from '../lib/razorpay.js';
import { useApp } from '../lib/store.jsx';
import { fmtDateTime, inr, useSeo, waLink } from '../lib/util.js';

const STEPS = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];

export default function OrderDetail() {
  const { orderNo } = useParams();
  const { settings } = useApp();
  const loc = useLocation();
  useSeo(`Order ${orderNo}`);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState(loc.state?.notice ? { type: 'error', text: loc.state.notice } : { type: '', text: '' });
  const [utr, setUtr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api.get(`/orders/${orderNo}`).then(setOrder).catch((e) => setError(e.message)), [orderNo]);
  useEffect(() => { load(); }, [load]);

  if (error) return <div className="container-x py-16 text-center"><p className="font-semibold">{error}</p><Link to="/account" className="btn btn-primary mt-4">My orders</Link></div>;
  if (!order) return <Spinner />;

  const paid = order.payment_status === 'paid';
  const cancelled = order.order_status === 'cancelled';
  const upiLink = settings.upi_id
    ? `upi://pay?pa=${encodeURIComponent(settings.upi_id)}&pn=${encodeURIComponent(settings.upi_name || 'Alpha Restore')}&am=${Number(order.total).toFixed(2)}&cu=INR&tn=${encodeURIComponent(order.order_no)}`
    : '';

  const saveUtr = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg({ type: '', text: '' });
    try {
      await api.put(`/orders/${order.order_no}/payment-ref`, { payment_ref: utr });
      setMsg({ type: 'success', text: 'Thank you. We will check the payment and confirm your order.' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
    setBusy(false);
  };
  const payNow = async () => {
    setBusy(true);
    setMsg({ type: '', text: '' });
    try {
      const r = await payWithRazorpay(order.order_no, order);
      if (r === 'paid') setMsg({ type: 'success', text: 'Payment received. Thank you!' });
      await load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
    setBusy(false);
  };

  return (
    <>
      <PageHeader title={`Order ${order.order_no}`} crumbs={[{ label: 'My account', to: '/account' }, { label: order.order_no }]}>
        Placed on {fmtDateTime(order.created_at)}
      </PageHeader>
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

          <section className="card p-5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-bold">Status</h2>
              <StatusBadge value={order.order_status} />
              <span className="text-sm text-slate-500">Payment:</span>
              <StatusBadge value={order.payment_status} />
            </div>
            {cancelled ? (
              <p className="mt-3 text-sm text-red-700">This order was cancelled.</p>
            ) : (
              <ol className="mt-4 grid grid-cols-5 gap-2 text-center text-xs">
                {STEPS.map((s, i) => {
                  const reached = STEPS.indexOf(order.order_status) >= i;
                  return (
                    <li key={s} className="flex flex-col items-center gap-1">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${reached ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-500'}`}>{i + 1}</span>
                      <span className={`capitalize ${reached ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>{s}</span>
                    </li>
                  );
                })}
              </ol>
            )}
            {order.tracking_note && <p className="mt-4 rounded-lg bg-brand-50 p-3 text-sm text-brand-900">Note from Alpha Restore: {order.tracking_note}</p>}
            <p className="mt-3 text-sm text-slate-600">
              {order.delivery_type === 'pickup' ? `Pick up from: ${settings.address}` : `Delivery to: ${order.address}`}
            </p>
          </section>

          {!paid && !cancelled && (
            <section className="card space-y-4 p-5">
              <h2 className="text-lg font-bold">Complete your payment</h2>
              {order.payment_method === 'online' ? (
                <>
                  <p className="text-sm text-slate-600">Your payment is not complete yet. You can pay securely online now.</p>
                  <button type="button" className="btn btn-primary" onClick={payNow} disabled={busy}>Pay {inr(order.total)} now</button>
                </>
              ) : settings.upi_id ? (
                <>
                  <p className="text-sm text-slate-600">Pay <strong>{inr(order.total)}</strong> to this UPI ID, and write <strong>{order.order_no}</strong> in the note.</p>
                  <p className="select-all rounded-lg bg-slate-100 px-4 py-3 text-lg font-bold text-slate-900">{settings.upi_id}</p>
                  <a href={upiLink} className="btn btn-primary">Open my UPI app (phones)</a>
                  <form onSubmit={saveUtr} className="space-y-2 border-t border-slate-100 pt-4">
                    <label htmlFor="utr" className="label">After paying, enter the UPI transaction ID (UTR)</label>
                    <div className="flex gap-2">
                      <input id="utr" className="input" value={utr} onChange={(e) => setUtr(e.target.value)} placeholder={order.payment_ref || '12 digit UTR number'} required minLength={6} />
                      <button className="btn btn-outline" type="submit" disabled={busy}>Save</button>
                    </div>
                    {order.payment_ref && <p className="text-sm text-slate-600">Reference saved: {order.payment_ref}. We will verify it shortly.</p>}
                  </form>
                </>
              ) : (
                <p className="text-sm text-slate-600">Please call {settings.phone} to complete the payment for this order.</p>
              )}
              <a className="text-sm font-semibold text-brand-700 hover:underline" target="_blank" rel="noopener noreferrer"
                href={waLink(settings.whatsapp, `Hello Alpha Restore, my order is ${order.order_no} for ${inr(order.total)}.`)}>
                Message us about this order on WhatsApp
              </a>
            </section>
          )}
          {paid && <Alert type="success">Payment received. Thank you for shopping with Alpha Restore.</Alert>}
        </div>

        <aside className="card h-fit p-5">
          <h2 className="text-lg font-bold">Items</h2>
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {order.items.map((i, n) => (
              <li key={n} className="flex justify-between gap-3 py-2"><span>{i.name} <span className="text-slate-500">× {i.qty}</span></span><span className="font-semibold">{inr(i.price * i.qty)}</span></li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(order.subtotal)}</dd></div>
            {Number(order.discount) > 0 && <div className="flex justify-between text-green-700"><dt>Discount {order.coupon_code && `(${order.coupon_code})`}</dt><dd>- {inr(order.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Delivery</dt><dd>{Number(order.delivery_charge) ? inr(order.delivery_charge) : 'Free'}</dd></div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900"><dt>Total</dt><dd>{inr(order.total)}</dd></div>
          </dl>
        </aside>
      </div>
    </>
  );
}
