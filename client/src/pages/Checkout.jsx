import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Field, PageHeader } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { payWithRazorpay } from '../lib/razorpay.js';
import { useApp } from '../lib/store.jsx';
import { inr, useSeo } from '../lib/util.js';

export default function Checkout() {
  useSeo('Checkout');
  const { cart, cartSubtotal, user, settings, clearCart } = useApp();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', phone: '', delivery_type: 'pickup', address: '', payment_method: 'upi' });
  const [codeInput, setCodeInput] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [error, setError] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) setF((x) => ({ ...x, name: x.name || user.name, phone: x.phone || user.phone }));
  }, [user]);

  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const discount = coupon ? Math.min(coupon.discount, cartSubtotal) : 0;
  const after = cartSubtotal - discount;
  const freeAbove = Number(settings.free_delivery_above) || 0;
  const delivery = f.delivery_type === 'delivery' && !(freeAbove > 0 && after >= freeAbove) ? Number(settings.delivery_charge) || 0 : 0;
  const total = after + delivery;
  const onlineOk = settings.online_payments === '1';

  const applyCoupon = async () => {
    setCouponMsg('');
    try {
      const r = await api.post('/coupons/validate', { code: codeInput, subtotal: cartSubtotal });
      setCoupon(r);
      setCouponMsg(`Coupon ${r.code} applied. You save ${inr(r.discount)}.`);
    } catch (e) {
      setCoupon(null);
      setCouponMsg(e.message);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const r = await api.post('/orders', {
        items: cart.map((i) => ({ product_id: i.id, qty: i.qty })),
        ...f,
        coupon_code: coupon ? coupon.code : '',
      });
      clearCart();
      if (r.payment_method === 'online') {
        try {
          await payWithRazorpay(r.order_no, f);
        } catch (err) {
          // The order exists; the customer can retry payment from the order page
          nav(`/order/${r.order_no}`, { state: { notice: err.message } });
          return;
        }
      }
      nav(`/order/${r.order_no}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (!cart.length) {
    return (
      <div className="container-x py-16 text-center">
        <p className="text-lg font-semibold">Your cart is empty</p>
        <Link to="/shop" className="btn btn-primary mt-4">Go to shop</Link>
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Checkout" crumbs={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
      <form onSubmit={submit} className="container-x grid gap-8 py-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card space-y-4 p-5">
            <h2 className="text-lg font-bold">Your details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" id="name"><input id="name" className="input" required value={f.name} onChange={on('name')} autoComplete="name" /></Field>
              <Field label="Mobile number" id="phone" hint="10 digits. We will call or WhatsApp this number.">
                <input id="phone" className="input" required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} value={f.phone} onChange={on('phone')} autoComplete="tel" />
              </Field>
            </div>
          </section>

          <section className="card space-y-4 p-5">
            <h2 className="text-lg font-bold">Pickup or delivery</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ['pickup', 'Pick up from shop', 'D-26, Nishan Residency, New Ranip. No delivery charge.'],
                ['delivery', 'Home delivery', freeAbove > 0 ? `${inr(settings.delivery_charge)}. Free above ${inr(freeAbove)}.` : inr(settings.delivery_charge)],
              ].map(([v, t, d]) => (
                <label key={v} className={`flex min-h-[64px] cursor-pointer gap-3 rounded-lg border p-3 ${f.delivery_type === v ? 'border-brand-600 bg-brand-50' : 'border-slate-300'}`}>
                  <input type="radio" name="delivery_type" value={v} checked={f.delivery_type === v} onChange={on('delivery_type')} className="mt-1 h-4 w-4 accent-brand-600" />
                  <span><span className="block font-semibold">{t}</span><span className="text-sm text-slate-600">{d}</span></span>
                </label>
              ))}
            </div>
            {f.delivery_type === 'delivery' && (
              <Field label="Delivery address" id="address">
                <textarea id="address" className="input" required minLength={10} value={f.address} onChange={on('address')} autoComplete="street-address" placeholder="House or flat, street, area, city, PIN code" />
              </Field>
            )}
          </section>

          <section className="card space-y-3 p-5">
            <h2 className="text-lg font-bold">Payment</h2>
            <label className={`flex min-h-[64px] cursor-pointer gap-3 rounded-lg border p-3 ${f.payment_method === 'upi' ? 'border-brand-600 bg-brand-50' : 'border-slate-300'}`}>
              <input type="radio" name="pm" value="upi" checked={f.payment_method === 'upi'} onChange={on('payment_method')} className="mt-1 h-4 w-4 accent-brand-600" />
              <span><span className="block font-semibold">UPI</span><span className="text-sm text-slate-600">Pay with any UPI app after placing the order. We confirm it once the payment is received.</span></span>
            </label>
            {onlineOk && (
              <label className={`flex min-h-[64px] cursor-pointer gap-3 rounded-lg border p-3 ${f.payment_method === 'online' ? 'border-brand-600 bg-brand-50' : 'border-slate-300'}`}>
                <input type="radio" name="pm" value="online" checked={f.payment_method === 'online'} onChange={on('payment_method')} className="mt-1 h-4 w-4 accent-brand-600" />
                <span><span className="block font-semibold">Pay online (cards, net banking, UPI)</span><span className="text-sm text-slate-600">Secure payment through Razorpay. Your order is confirmed automatically.</span></span>
              </label>
            )}
            <p className="text-sm text-slate-500">Cash on delivery is not available.</p>
          </section>
        </div>

        <aside className="card h-fit space-y-4 p-5">
          <h2 className="text-lg font-bold">Order summary</h2>
          <ul className="divide-y divide-slate-100 text-sm">
            {cart.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 py-2"><span>{i.name} <span className="text-slate-500">× {i.qty}</span></span><span className="font-semibold">{inr(i.price * i.qty)}</span></li>
            ))}
          </ul>
          <div>
            <label htmlFor="coupon" className="label">Coupon code</label>
            <div className="flex gap-2">
              <input id="coupon" className="input uppercase" value={codeInput} onChange={(e) => setCodeInput(e.target.value)} placeholder="Enter code" />
              <button type="button" className="btn btn-outline" onClick={applyCoupon} disabled={!codeInput.trim()}>Apply</button>
            </div>
            {couponMsg && <p className={`mt-1 text-sm ${coupon ? 'text-green-700' : 'text-red-700'}`} role="status">{couponMsg}</p>}
          </div>
          <dl className="space-y-2 border-t border-slate-100 pt-3 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(cartSubtotal)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-green-700"><dt>Coupon discount</dt><dd>- {inr(discount)}</dd></div>}
            <div className="flex justify-between"><dt>Delivery</dt><dd>{f.delivery_type === 'pickup' ? 'Pickup, free' : delivery ? inr(delivery) : 'Free'}</dd></div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-lg font-bold text-slate-900"><dt>Total</dt><dd>{inr(total)}</dd></div>
          </dl>
          {error && <Alert>{error}</Alert>}
          <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? 'Placing order...' : f.payment_method === 'online' ? `Pay ${inr(total)}` : 'Place order'}</button>
          <p className="text-xs text-slate-500">The final amount is checked again on our server when you place the order.</p>
        </aside>
      </form>
    </>
  );
}
