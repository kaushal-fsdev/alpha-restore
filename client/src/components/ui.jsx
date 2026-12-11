import { Link } from 'react-router-dom';

const PATHS = {
  phone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2',
  laptop: 'M4 5h16v11H4zM2 19h20',
  cart: 'M3 4h2l2.4 10.4a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 8H6.2M9 20.5h.01M17 20.5h.01',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  menu: 'M4 6h16M4 12h16M4 18h16',
  x: 'M6 6l12 12M18 6L6 18',
  check: 'M5 13l4 4L19 7',
  wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  truck: 'M3 6h11v10H3zM14 9h4l3 3v4h-7M7 19.5h.01M17 19.5h.01',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  pin: 'M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 8.5h.01',
  chat: 'M4 20l1.3-4A8 8 0 1 1 8 18.7z',
  headphones: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  tools: 'M4 20l7-7M14 4l6 6-3 3-6-6zM3 21l4-1 1-4',
};

export function Icon({ name, className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={PATHS[name] || PATHS.box} />
    </svg>
  );
}

export function Field({ label, id, hint, children, className = '' }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function Alert({ type = 'error', children }) {
  if (!children) return null;
  const styles = {
    error: 'border-red-200 bg-red-50 text-red-800',
    success: 'border-green-200 bg-green-50 text-green-800',
    info: 'border-brand-200 bg-brand-50 text-brand-900',
  };
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-sm ${styles[type]}`}>
      {children}
    </div>
  );
}

export function Spinner({ label = 'Loading' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-slate-500" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
      <span className="text-sm">{label}...</span>
    </div>
  );
}

export function Stars({ value = 0, size = 'h-4 w-4' }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 24 24" className={`${size} ${n <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'}`} aria-hidden="true">
          <path d="M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5 7.5-.7z" />
        </svg>
      ))}
    </span>
  );
}

export function PageHeader({ title, children, crumbs }) {
  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="container-x py-6 sm:py-8">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-2 text-sm text-slate-500">
            {crumbs.map((c, i) => (
              <span key={i}>
                {c.to ? <Link to={c.to} className="hover:text-brand-700">{c.label}</Link> : c.label}
                {i < crumbs.length - 1 && <span className="mx-1.5">/</span>}
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {children && <p className="mt-2 max-w-2xl text-slate-600">{children}</p>}
      </div>
    </div>
  );
}

export const STATUS_COLORS = {
  paid: 'bg-green-100 text-green-800',
  delivered: 'bg-green-100 text-green-800',
  'Repair Completed': 'bg-green-100 text-green-800',
  Delivered: 'bg-green-100 text-green-800',
  purchased: 'bg-green-100 text-green-800',
  accepted: 'bg-green-100 text-green-800',
  pending: 'bg-amber-100 text-amber-800',
  placed: 'bg-amber-100 text-amber-800',
  new: 'bg-amber-100 text-amber-800',
  'Booking Received': 'bg-amber-100 text-amber-800',
  cancelled: 'bg-red-100 text-red-800',
  failed: 'bg-red-100 text-red-800',
  rejected: 'bg-red-100 text-red-800',
  refunded: 'bg-slate-200 text-slate-700',
  active: 'bg-green-100 text-green-800',
  hidden: 'bg-slate-200 text-slate-700',
};
export function StatusBadge({ value }) {
  return <span className={`badge ${STATUS_COLORS[value] || 'bg-brand-100 text-brand-800'}`}>{value}</span>;
}
