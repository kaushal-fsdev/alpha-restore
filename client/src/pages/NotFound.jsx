import { Link } from 'react-router-dom';
import { useSeo } from '../lib/util.js';

export default function NotFound() {
  useSeo('Page not found');
  return (
    <div className="container-x py-20 text-center">
      <p className="text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-2 text-2xl font-bold">We could not find that page</h1>
      <p className="mt-2 text-slate-600">The link may be old or mistyped.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/" className="btn btn-primary">Go home</Link>
        <Link to="/shop" className="btn btn-outline">Shop</Link>
      </div>
    </div>
  );
}
