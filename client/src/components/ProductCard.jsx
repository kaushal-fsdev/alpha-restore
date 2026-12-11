import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Icon, Stars } from './ui.jsx';
import { useApp } from '../lib/store.jsx';
import { inr, discountPct } from '../lib/util.js';

export function ProductImage({ product, className = '' }) {
  const isLaptop = /laptop|keyboard|mouse|ssd|ram|cooling|hub/i.test(`${product.name} ${product.category_name || ''}`);
  const icon = /earphone|earbud|neckband|speaker/i.test(product.name) ? 'headphones' : isLaptop ? 'laptop' : 'phone';
  if (product.image) {
    return <img src={product.image} alt={product.name} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }
  return (
    <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100 text-brand-300 ${className}`} role="img" aria-label={product.name}>
      <Icon name={icon} className="h-1/3 w-1/3" />
    </div>
  );
}

export default function ProductCard({ product }) {
  const { addToCart } = useApp();
  const [added, setAdded] = useState(false);
  const off = discountPct(product.price, product.mrp);
  const out = product.stock <= 0;

  const add = () => {
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article className="card flex flex-col overflow-hidden transition hover:shadow-md">
      <Link to={`/product/${product.slug}`} className="relative block aspect-square overflow-hidden bg-slate-100">
        <ProductImage product={product} />
        {off > 0 && <span className="badge absolute left-2 top-2 bg-red-600 text-white">{off}% off</span>}
        {product.condition_label && product.condition_label !== 'New' && (
          <span className="badge absolute right-2 top-2 bg-slate-900/80 text-white">{product.condition_label}</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{product.category_name}</p>
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug sm:text-base">
          <Link to={`/product/${product.slug}`} className="hover:text-brand-700">{product.name}</Link>
        </h3>
        {product.review_count > 0 && (
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Stars value={product.rating} /> ({product.review_count})
          </div>
        )}
        <div className="mt-auto flex items-baseline gap-2">
          <span className="text-lg font-bold text-slate-900">{inr(product.price)}</span>
          {off > 0 && <span className="text-sm text-slate-400 line-through">{inr(product.mrp)}</span>}
        </div>
        <button type="button" onClick={add} disabled={out} className="btn btn-primary w-full">
          {out ? 'Out of stock' : added ? 'Added to cart' : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}
