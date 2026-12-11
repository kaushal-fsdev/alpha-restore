import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import HeroArt from '../components/HeroArt.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { Icon, Spinner, Stars } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useApp } from '../lib/store.jsx';
import { SECTIONS, useSeo } from '../lib/util.js';

export default function Home() {
  const { settings } = useApp();
  useSeo('', settings.seo_description);
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/banners'),
      api.get('/categories'),
      api.get('/products?featured=1&limit=8'),
      api.get('/products?section=Second-Hand%20Devices&limit=4'),
      api.get('/reviews'),
    ])
      .then(([banners, categories, featured, used, reviews]) => setData({ banners, categories, featured: featured.items, used: used.items, reviews }))
      .catch(() => setData({ banners: [], categories: [], featured: [], used: [], reviews: [] }));
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 text-white">
        <div className="container-x grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-16">
          <div className="animate-fadeUp">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-200">Alpha Restore</p>
            <p className="mt-1 text-sm font-medium text-brand-100">Mobile &amp; Laptop Repair | Sales | Accessories</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight text-white sm:text-5xl">Your Complete Mobile &amp; Laptop Solution</h1>
            <p className="mt-4 max-w-xl text-lg text-brand-100">
              Repair for phones and laptops, second-hand devices, and accessories, all in one place in New Ranip, Ahmedabad. Pickup service in Ahmedabad and Gandhinagar.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link to="/book-repair" className="btn btn-light">Book Repair</Link>
              <Link to="/shop" className="btn btn-ghost-light">Shop Now</Link>
              <Link to="/shop?section=Second-Hand%20Devices" className="btn btn-ghost-light">Buy Second-Hand Phones</Link>
              <Link to="/sell" className="btn btn-ghost-light">Sell Your Old Device</Link>
            </div>
          </div>
          <div className="flex justify-center animate-fadeUp [animation-delay:150ms]">
            <HeroArt />
          </div>
        </div>
      </section>

      {/* Two main sections */}
      <section className="container-x -mt-8 grid gap-4 md:grid-cols-2">
        <Link to="/services" className="card group flex gap-5 p-6 transition hover:shadow-lg">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white"><Icon name="wrench" className="h-7 w-7" /></span>
          <span>
            <span className="block text-xl font-bold group-hover:text-brand-700">Mobile Repair &amp; Laptop Repair</span>
            <span className="mt-1 block text-slate-600">Screen, battery, charging, motherboard and software. Book online and track your repair with a repair ID.</span>
            <span className="mt-3 inline-block text-sm font-semibold text-brand-700">See repair services →</span>
          </span>
        </Link>
        <Link to="/shop" className="card group flex gap-5 p-6 transition hover:shadow-lg">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white"><Icon name="headphones" className="h-7 w-7" /></span>
          <span>
            <span className="block text-xl font-bold group-hover:text-brand-700">Mobile &amp; Laptop Accessories</span>
            <span className="mt-1 block text-slate-600">Covers, tempered glass, chargers, earbuds, power banks, laptop bags, mouse, SSD and RAM.</span>
            <span className="mt-3 inline-block text-sm font-semibold text-brand-700">Browse accessories →</span>
          </span>
        </Link>
      </section>

      {!data ? (
        <Spinner />
      ) : (
        <>
          {/* Promo banners (managed from Admin > Banners) */}
          {data.banners.length > 0 && (
            <section className="container-x mt-12" aria-label="Offers">
              <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible">
                {data.banners.map((b, i) => (
                  <div
                    key={b.id}
                    className="relative flex min-h-[170px] w-[85%] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-xl bg-brand-700 p-5 text-white md:w-auto"
                    style={b.image ? { backgroundImage: `linear-gradient(to top, rgba(23,37,84,.88), rgba(23,37,84,.25)), url(${b.image})`, backgroundSize: 'cover', backgroundPosition: 'center' } : { backgroundImage: i % 2 ? 'linear-gradient(135deg,#1e40af,#2563eb)' : 'linear-gradient(135deg,#172554,#1d4ed8)' }}
                  >
                    <h2 className="text-lg font-bold text-white">{b.title}</h2>
                    {b.subtitle && <p className="mt-1 text-sm text-brand-100">{b.subtitle}</p>}
                    {b.link && b.button_text && (
                      /^https?:/.test(b.link) ? (
                        <a href={b.link} className="btn btn-light btn-sm mt-3 self-start" target="_blank" rel="noopener noreferrer">{b.button_text}</a>
                      ) : (
                        <Link to={b.link} className="btn btn-light btn-sm mt-3 self-start">{b.button_text}</Link>
                      )
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Categories */}
          <section className="container-x mt-14">
            <h2 className="text-2xl font-bold">Shop by category</h2>
            <div className="mt-6 grid gap-8 lg:grid-cols-3">
              {SECTIONS.map((s) => (
                <div key={s} className="card p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold">{s}</h3>
                    <Link to={`/shop?section=${encodeURIComponent(s)}`} className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {data.categories.filter((c) => c.section === s).map((c) => (
                      <li key={c.id}>
                        <Link to={`/shop?category=${c.slug}`} className="inline-flex min-h-[36px] items-center rounded-full border border-slate-200 bg-slate-50 px-3 text-sm hover:border-brand-600 hover:bg-brand-50 hover:text-brand-700">{c.name}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Featured products */}
          {data.featured.length > 0 && (
            <section className="container-x mt-14">
              <div className="flex items-end justify-between gap-4">
                <h2 className="text-2xl font-bold">Popular right now</h2>
                <Link to="/shop" className="text-sm font-semibold text-brand-700 hover:underline">See all products</Link>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {data.featured.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            </section>
          )}

          {/* Second-hand */}
          {data.used.length > 0 && (
            <section className="mt-14 bg-brand-50 py-12">
              <div className="container-x">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">Second-hand phones and laptops</h2>
                    <p className="mt-1 text-slate-600">Sold across India. Ask us on WhatsApp for photos and details.</p>
                  </div>
                  <Link to="/shop?section=Second-Hand%20Devices" className="btn btn-outline">See all devices</Link>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                  {data.used.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              </div>
            </section>
          )}

          {/* How we help */}
          <section className="container-x mt-14">
            <h2 className="text-2xl font-bold">Why people come to Alpha Restore</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['truck', 'Pickup for repairs', 'We collect your device from your address in Ahmedabad and Gandhinagar.'],
                ['wrench', 'Phone and laptop in one shop', 'Hardware and software repair for both, under one roof.'],
                ['chart', 'Track every repair', 'Get a repair ID and check the status online at any time.'],
                ['tag', 'Buy and sell old devices', 'Buy checked second-hand devices or sell yours to us.'],
              ].map(([icon, title, text]) => (
                <div key={title} className="card p-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-100 text-brand-700"><Icon name={icon} /></span>
                  <h3 className="mt-3 font-bold">{title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </section>

          {data.reviews.length > 0 && (
            <section className="container-x mt-14">
              <h2 className="text-2xl font-bold">What customers say</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {data.reviews.slice(0, 3).map((r) => (
                  <figure key={r.id} className="card p-5">
                    <Stars value={r.rating} />
                    <blockquote className="mt-2 text-slate-700">{r.comment}</blockquote>
                    <figcaption className="mt-3 text-sm font-semibold">{r.name}{r.product_name && <span className="font-normal text-slate-500"> on {r.product_name}</span>}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* Call to action */}
      <section className="container-x mt-14">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-brand-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-white">Need help choosing or fixing something?</h2>
            <p className="mt-1 text-brand-100">Call {settings.phone} or message us on WhatsApp.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={`tel:+91${settings.phone}`} className="btn btn-light">Call now</a>
            <Link to="/contact" className="btn btn-ghost-light">Shop address</Link>
          </div>
        </div>
      </section>
    </>
  );
}
