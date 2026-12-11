import { useEffect, useState } from 'react';
import { Alert, Field, Spinner } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { AdminTitle, useLoad } from './common.jsx';

const FIELDS = [
  ['shop_name', 'Shop name'],
  ['tagline', 'Tagline'],
  ['phone', 'Shop phone number', '10 digits, shown on the site'],
  ['whatsapp', 'WhatsApp number', 'With country code, digits only. Example: 919773062152'],
  ['email', 'Shop email (optional)'],
  ['address', 'Shop address', '', 'textarea'],
  ['maps_link', 'Google Maps link'],
  ['open_hours', 'Shop timings', 'Example: Mon to Sat, 10:00 AM to 8:00 PM'],
  ['service_areas', 'Service areas', '', 'textarea'],
  ['upi_id', 'Your UPI ID', 'Customers pay to this UPI ID. Example: alpharestore@okaxis. Leave empty only if you do not want UPI payments.'],
  ['upi_name', 'Name shown in the UPI app'],
  ['delivery_charge', 'Home delivery charge (₹)'],
  ['free_delivery_above', 'Free delivery above (₹)', 'Use 0 for no free delivery'],
  ['seo_description', 'Search engine description', 'About 150 characters. Shown in Google results.', 'textarea'],
];

export default function Settings() {
  const { data, error } = useLoad('/admin/settings');
  const [f, setF] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ current: '', next: '' });
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (data) setF(data);
  }, [data]);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg({ type: '', text: '' });
    try {
      await api.put('/admin/settings', f);
      setMsg({ type: 'success', text: 'Settings saved. Reload the website to see them everywhere.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
    setBusy(false);
  };
  const changePw = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/password', pw);
      setPw({ current: '', next: '' });
      setPwMsg({ type: 'success', text: 'Password changed.' });
    } catch (err) {
      setPwMsg({ type: 'error', text: err.message });
    }
  };

  if (error) return <Alert>{error}</Alert>;
  if (!f) return <Spinner />;

  return (
    <>
      <AdminTitle title="Website settings" />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <form onSubmit={save} className="card grid gap-4 p-5 sm:grid-cols-2">
          {FIELDS.map(([key, label, hint, type]) => (
            <Field key={key} label={label} id={`s-${key}`} hint={hint} className={type === 'textarea' ? 'sm:col-span-2' : ''}>
              {type === 'textarea'
                ? <textarea id={`s-${key}`} className="input" value={f[key] || ''} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
                : <input id={`s-${key}`} className="input" value={f[key] || ''} onChange={(e) => setF({ ...f, [key]: e.target.value })} />}
            </Field>
          ))}
          {msg.text && <div className="sm:col-span-2"><Alert type={msg.type}>{msg.text}</Alert></div>}
          <div className="sm:col-span-2"><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save settings'}</button></div>
        </form>

        <form onSubmit={changePw} className="card h-fit space-y-4 p-5">
          <h2 className="text-lg font-bold">Change your password</h2>
          <Field label="Current password" id="ap-c"><input id="ap-c" type="password" className="input" required autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></Field>
          <Field label="New password" id="ap-n" hint="At least 8 characters"><input id="ap-n" type="password" className="input" required minLength={8} autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
          {pwMsg.text && <Alert type={pwMsg.type}>{pwMsg.text}</Alert>}
          <button className="btn btn-primary">Change password</button>
        </form>
      </div>
    </>
  );
}
