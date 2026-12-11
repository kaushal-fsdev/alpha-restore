import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProductCard, { ProductImage } from '../components/ProductCard.jsx';
import { Alert, Field, Spinner, Stars } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useApp } from '../lib/store.jsx';
import { discountPct, fmtDate, inr, useSeo, waLink } from '../lib/util.js';

export default function Product() {
  const { slug } = useParams();
  const { addToCart, settings, user } = useApp();
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [rev, setRev] = useState({ rating: 5, comment: '' });
  const [revMsg, setRevMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    setData(null);
    setError('');
    setQty(1);
    api.get(`/products/${slug}`).then(setData).catch((e) => setError(e.message));
  }, [slug]);

  const p = data?.product;
  useSeo(p ? p.name : 'Product', p ? `${p.name} at Alpha Restore, Ahmedabad. ${p.description || ''}`.slice(0, 160) : '');

  if (error) {
    return (
      <div className="container-x py-16 text-center">
        <p className="text-lg font-semibold">{error}</p>
        <Link to="/shop" className="btn btn-primary mt-4">Back to shop</Link>
      </div>
    );
  }
  if (!p) return <Spinner />;

  const off = discountPct(p.price, p.mrp);
  const out = p.stock <= 0;
  const max = Math.min(p.stock, 10);

  const add = () => {
    addToCart(p, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };
  const buyNow = () => {
    addToCart(p, qty);
    nav('/checkout');
  };
  const submitReview = async (e) => {
    e.preventDefault();
    setRevMsg({ type: '', text: '' });
    try {
      const r = await api.post('/reviews', { product_id: p.id, rating: Number(rev.rating), comment: rev.comment });
      setRevMsg({ type: 'success', text: r.message });
      setRev({ rating: 5, comment: '' });
    } catch (err) {
      setRevMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="container-x py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-500">
        <Link to="/" className="hover:text-brand-700">Home</Link> / <Link to="/shop" className="hover:text-brand-700">Shop</Link> /{' '}
        <Link to={`/shop?category=${p.category_slug}`} className="hover:text-brand-700">{p.category_name}</Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="card aspect-square max-h-[560px] overflow-hidden">
          <ProductImage product={p} />
        </div>
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">{p.brand || p.category_name}</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{p.name}</h1>
          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-900">{inr(p.price)}</span>
            {off > 0 && (<><span className="text-lg text-slate-400 line-through">{inr(p.mrp)}</span><span className="badge bg-red-100 text-red-700">{off}% off</span></>)}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            {p.condition_label && <span className="badge bg-brand-100 text-brand-800">Condition: {p.condition_label}</span>}
            {out ? <span className="badge bg-red-100 text-red-700">Out of stock</span> : p.stock <= 5 ? <span className="badge bg-amber-100 text-amber-800">Only {p.stock} left</span> : <span className="badge bg-green-100 text-green-800">In stock</span>}
          </div>

          {p.description && <p className="mt-5 whitespace-pre-line text-slate-700">{p.description}</p>}

          {!out && (
            <div className="mt-6 flex items-center gap-3">
              <label htmlFor="qty" className="text-sm font-medium">Quantity</label>
              <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                <button type="button" className="h-11 w-11 text-lg" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">-</button>
                <span id="qty" className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
                <button type="button" className="h-11 w-11 text-lg" onClick={() => setQty(Math.min(max, qty + 1))} aria-label="Increase quantity">+</button>
              </div>
            </div>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button type="button" className="btn btn-outline" disabled={out} onClick={add}>{added ? 'Added to cart' : 'Add to cart'}</button>
            <button type="button" className="btn btn-primary" disabled={out} onClick={buyNow}>Buy now</button>
          </div>
          <a
            href={waLink(settings.whatsapp, `Hello Alpha Restore, I want to ask about: ${p.name} (${inr(p.price)})`)}
            target="_blank" rel="noopener noreferrer"
            className="btn mt-3 w-full bg-green-600 text-white hover:bg-green-700"
          >
            Ask about this on WhatsApp
          </a>
          <p className="mt-4 text-sm text-slate-500">Pick up from our New Ranip shop or get it delivered. Payment by UPI or online. Cash on delivery is not available.</p>
        </div>
      </div>

      <section className="mt-12 grid gap-8 lg:grid-cols-2" aria-labelledby="reviews-h">
        <div>
          <h2 id="reviews-h" className="text-xl font-bold">Customer reviews</h2>
          {data.reviews.length === 0 && <p className="mt-3 text-slate-600">No reviews yet.</p>}
          <ul className="mt-4 space-y-4">
            {data.reviews.map((r) => (
              <li key={r.id} className="card p-4">
                <div className="flex items-center justify-between gap-2"><Stars value={r.rating} /><span className="text-xs text-slate-500">{fmtDate(r.created_at)}</span></div>
                <p className="mt-2">{r.comment}</p>
                <p className="mt-1 text-sm font-semibold">{r.name}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xl font-bold">Write a review</h2>
          {!user ? (
            <p className="mt-3 text-slate-600"><Link to={`/login?next=/product/${p.slug}`} className="font-semibold text-brand-700 hover:underline">Log in</Link> to write a review.</p>
          ) : (
            <form onSubmit={submitReview} className="card mt-3 space-y-4 p-4">
              <Field label="Rating" id="rating">
                <select id="rating" className="input" value={rev.rating} onChange={(e) => setRev({ ...rev, rating: e.target.value })}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
                </select>
              </Field>
              <Field label="Your review" id="comment">
                <textarea id="comment" className="input" required maxLength={1000} value={rev.comment} onChange={(e) => setRev({ ...rev, comment: e.target.value })} />
              </Field>
              {revMsg.text && <Alert type={revMsg.type}>{revMsg.text}</Alert>}
              <button className="btn btn-primary" type="submit">Submit review</button>
            </form>
          )}
        </div>
      </section>

      {data.related.length > 0 && (
        <section className="mt-12" aria-labelledby="rel-h">
          <h2 id="rel-h" className="text-xl font-bold">More from {p.category_name}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {data.related.map((r) => <ProductCard key={r.id} product={{ ...r, category_name: p.category_name }} />)}
          </div>
        </section>
      )}
    </div>
  );
}
