import { Link, useNavigate } from 'react-router-dom';
import { ProductImage } from '../components/ProductCard.jsx';
import { PageHeader } from '../components/ui.jsx';
import { useApp } from '../lib/store.jsx';
import { inr, useSeo } from '../lib/util.js';

export default function Cart() {
  useSeo('Your cart');
  const { cart, setQty, removeItem, cartSubtotal } = useApp();
  const nav = useNavigate();

  if (!cart.length) {
    return (
      <>
        <PageHeader title="Your cart" />
        <div className="container-x py-16 text-center">
          <p className="text-lg font-semibold">Your cart is empty</p>
          <p className="mt-1 text-slate-600">Add accessories or a second-hand device to get started.</p>
          <Link to="/shop" className="btn btn-primary mt-5">Start shopping</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Your cart" />
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[1fr_340px]">
        <ul className="space-y-3">
          {cart.map((i) => (
            <li key={i.id} className="card flex gap-4 p-3 sm:p-4">
              <Link to={`/product/${i.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-24 sm:w-24">
                <ProductImage product={i} />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Link to={`/product/${i.slug}`} className="font-semibold hover:text-brand-700">{i.name}</Link>
                <p className="font-bold text-slate-900">{inr(i.price)}</p>
                <div className="mt-auto flex flex-wrap items-center gap-3">
                  <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                    <button type="button" className="h-10 w-10" onClick={() => setQty(i.id, i.qty - 1)} aria-label={`Decrease quantity of ${i.name}`}>-</button>
                    <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{i.qty}</span>
                    <button type="button" className="h-10 w-10" onClick={() => setQty(i.id, i.qty + 1)} aria-label={`Increase quantity of ${i.name}`}>+</button>
                  </div>
                  <button type="button" className="text-sm font-medium text-red-600 hover:underline" onClick={() => removeItem(i.id)}>Remove</button>
                </div>
              </div>
              <p className="hidden font-bold sm:block">{inr(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>
        <aside className="card h-fit p-5">
          <h2 className="text-lg font-bold">Order summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{inr(cartSubtotal)}</dd></div>
            <div className="flex justify-between text-slate-500"><dt>Delivery and coupon</dt><dd>At checkout</dd></div>
          </dl>
          <button type="button" className="btn btn-primary mt-5 w-full" onClick={() => nav('/checkout')}>Go to checkout</button>
          <Link to="/shop" className="btn btn-outline mt-3 w-full">Continue shopping</Link>
        </aside>
      </div>
    </>
  );
}
