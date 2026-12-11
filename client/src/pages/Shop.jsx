import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { Alert, PageHeader, Spinner } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { SECTIONS, useSeo } from '../lib/util.js';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const section = params.get('section') || '';
  const sort = params.get('sort') || 'newest';
  const page = params.get('page') || '1';
  const min = params.get('min') || '';
  const max = params.get('max') || '';

  const [cats, setCats] = useState([]);
  const [res, setRes] = useState(null);
  const [error, setError] = useState('');
  const [price, setPrice] = useState({ min, max });

  const title = category ? cats.find((c) => c.slug === category)?.name : section || (q ? `Search: ${q}` : 'Shop');
  useSeo(title || 'Shop', 'Buy mobile accessories, laptop accessories and second-hand phones and laptops from Alpha Restore, Ahmedabad.');

  useEffect(() => {
    api.get('/categories').then(setCats).catch(() => {});
  }, []);
  useEffect(() => {
    setPrice({ min, max });
  }, [min, max]);

  useEffect(() => {
    setRes(null);
    setError('');
    const qs = new URLSearchParams({ sort, page, limit: '12' });
    if (q) qs.set('q', q);
    if (category) qs.set('category', category);
    if (section) qs.set('section', section);
    if (min) qs.set('min', min);
    if (max) qs.set('max', max);
    api.get(`/products?${qs}`).then(setRes).catch((e) => setError(e.message));
  }, [q, category, section, sort, page, min, max]);

  const set = (patch) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (!('page' in patch)) next.delete('page');
    setParams(next);
  };

  const activeSection = section || cats.find((c) => c.slug === category)?.section || '';

  return (
    <>
      <PageHeader title={title || 'Shop'} crumbs={[{ label: 'Home', to: '/' }, { label: 'Shop' }]}>
        Mobile accessories, laptop accessories and second-hand devices.
      </PageHeader>
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[260px_1fr]">
        <aside aria-label="Filters">
          <details className="card p-4 lg:open:block" open>
            <summary className="cursor-pointer font-bold lg:pointer-events-none">Filters</summary>
            <div className="mt-4 space-y-5">
              <div>
                <p className="text-sm font-semibold">Section</p>
                <ul className="mt-2 space-y-1 text-sm">
                  <li><button type="button" className={`min-h-[36px] w-full rounded px-2 text-left hover:bg-slate-100 ${!activeSection ? 'font-bold text-brand-700' : ''}`} onClick={() => set({ section: '', category: '' })}>All products</button></li>
                  {SECTIONS.map((s) => (
                    <li key={s}>
                      <button type="button" className={`min-h-[36px] w-full rounded px-2 text-left hover:bg-slate-100 ${activeSection === s ? 'font-bold text-brand-700' : ''}`} onClick={() => set({ section: s, category: '' })}>{s}</button>
                    </li>
                  ))}
                </ul>
              </div>
              {activeSection && (
                <div>
                  <p className="text-sm font-semibold">Category</p>
                  <ul className="mt-2 space-y-1 text-sm">
                    {cats.filter((c) => c.section === activeSection).map((c) => (
                      <li key={c.id}>
                        <button type="button" className={`min-h-[36px] w-full rounded px-2 text-left hover:bg-slate-100 ${category === c.slug ? 'font-bold text-brand-700' : ''}`} onClick={() => set({ category: c.slug, section: '' })}>{c.name}</button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <form onSubmit={(e) => { e.preventDefault(); set({ min: price.min, max: price.max }); }}>
                <p className="text-sm font-semibold">Price (₹)</p>
                <div className="mt-2 flex items-center gap-2">
                  <label className="sr-only" htmlFor="pmin">Minimum price</label>
                  <input id="pmin" type="number" min="0" inputMode="numeric" className="input" placeholder="Min" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} />
                  <span>-</span>
                  <label className="sr-only" htmlFor="pmax">Maximum price</label>
                  <input id="pmax" type="number" min="0" inputMode="numeric" className="input" placeholder="Max" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} />
                </div>
                <button type="submit" className="btn btn-outline mt-2 w-full">Apply price</button>
              </form>
              {(q || category || section || min || max) && (
                <button type="button" className="btn btn-outline w-full" onClick={() => setParams({})}>Clear all filters</button>
              )}
            </div>
          </details>
        </aside>

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600" aria-live="polite">{res ? `${res.total} product${res.total === 1 ? '' : 's'}` : 'Loading'}{q && ` for "${q}"`}</p>
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-sm font-medium">Sort by</label>
              <select id="sort" className="input !w-auto" value={sort} onChange={(e) => set({ sort: e.target.value })}>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="name">Name</option>
              </select>
            </div>
          </div>

          {error && <Alert>{error}</Alert>}
          {!res && !error && <Spinner />}
          {res && res.items.length === 0 && (
            <div className="card p-10 text-center">
              <p className="font-semibold">No products found</p>
              <p className="mt-1 text-sm text-slate-600">Try a different word or clear the filters. You can also ask us on WhatsApp for what you need.</p>
              <Link to="/shop" className="btn btn-primary mt-4">See all products</Link>
            </div>
          )}
          {res && res.items.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
                {res.items.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
              {res.pages > 1 && (
                <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pages">
                  <button type="button" className="btn btn-outline" disabled={res.page <= 1} onClick={() => set({ page: String(res.page - 1) })}>Previous</button>
                  <span className="text-sm">Page {res.page} of {res.pages}</span>
                  <button type="button" className="btn btn-outline" disabled={res.page >= res.pages} onClick={() => set({ page: String(res.page + 1) })}>Next</button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
