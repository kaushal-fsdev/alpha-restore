import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, Field } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useApp } from '../lib/store.jsx';
import { useSeo } from '../lib/util.js';

function useAfterLogin() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const raw = params.get('next') || '/';
  const next = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/';
  return { next, go: () => nav(next, { replace: true }), query: params.get('next') ? `?next=${encodeURIComponent(next)}` : '' };
}

export function Login() {
  useSeo('Log in');
  const { loginWith } = useApp();
  const { go, query } = useAfterLogin();
  const [f, setF] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      loginWith(await api.post('/auth/login', f));
      go();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="container-x flex justify-center py-12">
      <form onSubmit={submit} className="card w-full max-w-md space-y-4 p-6">
        <h1 className="text-2xl font-bold">Log in</h1>
        <Field label="Email" id="email"><input id="email" type="email" required autoComplete="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Password" id="password"><input id="password" type="password" required autoComplete="current-password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
        {error && <Alert>{error}</Alert>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
        <p className="text-sm text-slate-600">New here? <Link className="font-semibold text-brand-700 hover:underline" to={`/register${query}`}>Create an account</Link></p>
      </form>
    </div>
  );
}

export function Register() {
  useSeo('Create account');
  const { loginWith } = useApp();
  const { go, query } = useAfterLogin();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      loginWith(await api.post('/auth/register', f));
      go();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="container-x flex justify-center py-12">
      <form onSubmit={submit} className="card w-full max-w-md space-y-4 p-6">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="text-sm text-slate-600">Save your orders and repairs in one place.</p>
        <Field label="Full name" id="r-name"><input id="r-name" required autoComplete="name" className="input" value={f.name} onChange={on('name')} /></Field>
        <Field label="Email" id="r-email"><input id="r-email" type="email" required autoComplete="email" className="input" value={f.email} onChange={on('email')} /></Field>
        <Field label="Mobile number" id="r-phone"><input id="r-phone" required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} autoComplete="tel" className="input" value={f.phone} onChange={on('phone')} /></Field>
        <Field label="Password" id="r-pass" hint="At least 8 characters"><input id="r-pass" type="password" required minLength={8} autoComplete="new-password" className="input" value={f.password} onChange={on('password')} /></Field>
        {error && <Alert>{error}</Alert>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
        <p className="text-sm text-slate-600">Already registered? <Link className="font-semibold text-brand-700 hover:underline" to={`/login${query}`}>Log in</Link></p>
      </form>
    </div>
  );
}
