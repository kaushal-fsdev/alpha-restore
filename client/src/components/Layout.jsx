import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from './ui.jsx';
import { useApp } from '../lib/store.jsx';
import { api } from '../lib/api.js';
import { waLink } from '../lib/util.js';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop' },
  { to: '/services', label: 'Repair Services' },
  { to: '/book-repair', label: 'Book Repair' },
  { to: '/track', label: 'Track Repair' },
  { to: '/sell', label: 'Sell Your Device' },
  { to: '/contact', label: 'Contact' },
];

function Header() {
  const { settings, user, logout, cartCount } = useApp();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const search = (e) => {
    e.preventDefault();
    if (q.trim()) nav(`/shop?q=${encodeURIComponent(q.trim())}`);
  };
  const linkCls = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-100'}`;

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="bg-brand-900 text-xs text-brand-100">
        <div className="container-x flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1.5">
          <span>Repair pickup in Ahmedabad and Gandhinagar</span>
          <a href={`tel:+91${settings.phone}`} className="font-semibold text-white hover:underline">
            Call {settings.phone}
          </a>
        </div>
      </div>
      <div className="container-x flex items-center gap-3 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="Alpha Restore home">
          <img src="/favicon.svg" alt="" className="h-9 w-9" />
          <span className="text-lg font-extrabold tracking-tight text-brand-900">
            ALPHA <span className="text-brand-600">RESTORE</span>
          </span>
        </Link>

        <form onSubmit={search} className="ml-auto hidden max-w-md flex-1 md:block" role="search">
          <label htmlFor="site-search" className="sr-only">Search products</label>
          <div className="relative">
            <input id="site-search" className="input pr-11" placeholder="Search phones, chargers, laptops..." value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="submit" className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500 hover:text-brand-700" aria-label="Search">
              <Icon name="search" />
            </button>
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link to="/cart" className="relative flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100" aria-label={`Cart, ${cartCount} items`}>
            <Icon name="cart" className="h-6 w-6" />
            {cartCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-600 px-1 text-xs font-bold text-white">{cartCount}</span>
            )}
          </Link>
          {user ? (
            <div className="hidden items-center gap-1 lg:flex">
              {['admin', 'staff'].includes(user.role) && (
                <Link to="/admin" className="btn btn-outline btn-sm">Admin</Link>
              )}
              <Link to="/account" className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                {user.name.split(' ')[0]}
              </Link>
              <button type="button" onClick={logout} className="rounded-md px-3 py-2 text-sm text-slate-500 hover:bg-slate-100">Log out</button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Link to="/login" className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Log in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </div>
          )}
          <button type="button" className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
            <Icon name={open ? 'x' : 'menu'} className="h-6 w-6" />
          </button>
        </div>
      </div>

      <nav aria-label="Main" className="hidden border-t border-slate-100 lg:block">
        <div className="container-x flex gap-1 py-1.5">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkCls}>{n.label}</NavLink>
          ))}
        </div>
      </nav>

      {open && (
        <nav aria-label="Mobile" className="border-t border-slate-100 bg-white lg:hidden">
          <div className="container-x flex flex-col gap-1 py-3">
            <form onSubmit={search} className="mb-2 md:hidden" role="search">
              <label htmlFor="m-search" className="sr-only">Search products</label>
              <input id="m-search" className="input" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
            </form>
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `${linkCls({ isActive })} min-h-[44px] flex items-center`}>{n.label}</NavLink>
            ))}
            <div className="mt-2 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
              {user ? (
                <>
                  <Link to="/account" className="btn btn-outline">My account</Link>
                  {['admin', 'staff'].includes(user.role) && <Link to="/admin" className="btn btn-outline">Admin</Link>}
                  <button type="button" onClick={logout} className="btn btn-outline">Log out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-outline">Log in</Link>
                  <Link to="/register" className="btn btn-primary">Register</Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

// Scrolling advertisement bar. The text is managed from Admin > Scrolling Ads.
function Marquee() {
  const [ads, setAds] = useState([]);
  useEffect(() => {
    api.get('/ads').then(setAds).catch(() => {});
  }, []);
  if (!ads.length) return null;
  const row = (suffix) => ads.map((a) => (
    <span key={`${a.id}${suffix}`} className="mx-6 inline-flex items-center gap-6 text-sm font-bold tracking-wide">
      {a.text}
      <span className="h-1.5 w-1.5 rounded-full bg-amber-300" aria-hidden="true" />
    </span>
  ));
  return (
    <div className="overflow-hidden bg-brand-600 py-2 text-white" aria-label="Offers and services">
      <div className="flex w-max animate-marquee whitespace-nowrap hover:[animation-play-state:paused]">
        <div className="flex">{row('a')}</div>
        <div className="flex" aria-hidden="true">{row('b')}</div>
      </div>
    </div>
  );
}

function Footer() {
  const { settings } = useApp();
  return (
    <footer className="mt-16 bg-brand-900 text-brand-100">
      <div className="container-x grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-extrabold text-white">ALPHA RESTORE</p>
          <p className="mt-2 text-sm">{settings.tagline}</p>
          <p className="mt-3 text-sm">{settings.service_areas}</p>
        </div>
        <div>
          <p className="font-semibold text-white">Shop</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-white" to="/shop?section=Mobile%20Accessories">Mobile accessories</Link></li>
            <li><Link className="hover:text-white" to="/shop?section=Laptop%20Accessories">Laptop accessories</Link></li>
            <li><Link className="hover:text-white" to="/shop?section=Second-Hand%20Devices">Second-hand devices</Link></li>
            <li><Link className="hover:text-white" to="/sell">Sell your old device</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Repair</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-white" to="/services">Repair services</Link></li>
            <li><Link className="hover:text-white" to="/book-repair">Book a repair</Link></li>
            <li><Link className="hover:text-white" to="/track">Track your repair</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Visit us</p>
          <address className="mt-3 text-sm not-italic">{settings.address}</address>
          <p className="mt-2 text-sm">
            <a href={`tel:+91${settings.phone}`} className="font-semibold text-white hover:underline">{settings.phone}</a>
          </p>
          {settings.open_hours && <p className="mt-2 text-sm">{settings.open_hours}</p>}
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-brand-200">
        © {new Date().getFullYear()} Alpha Restore. All rights reserved.
      </div>
    </footer>
  );
}

function WhatsAppButton() {
  const { settings } = useApp();
  return (
    <a
      href={waLink(settings.whatsapp, 'Hello Alpha Restore, I need some help.')}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 z-40 flex h-14 items-center gap-2 rounded-full bg-green-600 px-4 text-sm font-semibold text-white shadow-lg hover:bg-green-700"
      style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
      aria-label="Chat with us on WhatsApp"
    >
      <Icon name="chat" className="h-6 w-6" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
      <Header />
      <Marquee />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
