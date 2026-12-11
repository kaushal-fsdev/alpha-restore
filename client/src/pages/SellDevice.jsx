import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Field, Icon, PageHeader } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useApp } from '../lib/store.jsx';
import { useSeo } from '../lib/util.js';

const CONDITIONS = ['Like new', 'Good', 'Fair (scratches or dents)', 'Screen cracked', 'Not working'];

export default function SellDevice() {
  useSeo('Sell your old mobile or laptop', 'Sell your old phone or laptop to Alpha Restore in Ahmedabad. Fill in the details and photos and get an offer.');
  const { user } = useApp();
  const [f, setF] = useState({
    name: user?.name || '', phone: user?.phone || '', device_type: 'Mobile', brand_model: '',
    condition_text: '', storage_ram: '', expected_price: '', location: '', notes: '',
  });
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const pick = (e) => {
    const chosen = Array.from(e.target.files || []);
    setError('');
    if (chosen.length > 4) return setError('You can add up to 4 photos');
    if (chosen.some((x) => x.size > 4 * 1024 * 1024)) return setError('Each photo must be 4 MB or smaller');
    setFiles(chosen);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const fd = new FormData();
      Object.entries(f).forEach(([k, v]) => fd.append(k, v));
      files.forEach((file) => fd.append('photos', file));
      await api.upload('/sell', fd);
      setDone(true);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  if (done) {
    return (
      <div className="container-x flex justify-center py-12">
        <div className="card w-full max-w-lg space-y-3 p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700"><Icon name="check" className="h-7 w-7" /></span>
          <h1 className="text-2xl font-bold">We got your details</h1>
          <p className="text-slate-600">We will check your device details and call you on {f.phone} with an offer.</p>
          <Link to="/" className="btn btn-primary">Back to home</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Sell your old device" crumbs={[{ label: 'Home', to: '/' }, { label: 'Sell your device' }]}>
        Tell us about your phone or laptop. We review it and offer you a price.
      </PageHeader>
      <form onSubmit={submit} className="container-x py-8">
        <div className="card mx-auto max-w-3xl space-y-5 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name" id="s-name"><input id="s-name" className="input" required value={f.name} onChange={on('name')} autoComplete="name" /></Field>
            <Field label="Phone number" id="s-phone"><input id="s-phone" className="input" required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} value={f.phone} onChange={on('phone')} autoComplete="tel" /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Device type" id="s-type">
              <select id="s-type" className="input" value={f.device_type} onChange={on('device_type')}><option>Mobile</option><option>Laptop</option></select>
            </Field>
            <Field label="Brand and model" id="s-model"><input id="s-model" className="input" required value={f.brand_model} onChange={on('brand_model')} placeholder="Samsung Galaxy M31, Dell Latitude 5490..." /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Condition" id="s-cond">
              <select id="s-cond" className="input" required value={f.condition_text} onChange={on('condition_text')}>
                <option value="">Choose condition</option>
                {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label={f.device_type === 'Laptop' ? 'RAM and storage' : 'Storage and RAM'} id="s-stor"><input id="s-stor" className="input" value={f.storage_ram} onChange={on('storage_ram')} placeholder={f.device_type === 'Laptop' ? '8 GB RAM, 256 GB SSD' : '6 GB RAM, 128 GB'} /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Expected price (₹)" id="s-price"><input id="s-price" type="number" min="0" inputMode="numeric" className="input" value={f.expected_price} onChange={on('expected_price')} /></Field>
            <Field label="Your location" id="s-loc"><input id="s-loc" className="input" required value={f.location} onChange={on('location')} placeholder="Area and city" /></Field>
          </div>
          <Field label="Photos (up to 4)" id="s-photos" hint="Front, back, screen on, and any damage. JPG, PNG or WebP, 4 MB each.">
            <input id="s-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={pick} className="block w-full text-sm file:mr-3 file:min-h-[44px] file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:font-semibold file:text-brand-700 hover:file:bg-brand-100" />
          </Field>
          {files.length > 0 && <ul className="text-sm text-slate-600">{files.map((x) => <li key={x.name}>{x.name}</li>)}</ul>}
          <Field label="Anything else? (optional)" id="s-notes"><textarea id="s-notes" className="input" maxLength={1000} value={f.notes} onChange={on('notes')} placeholder="Box, bill, charger, warranty, any problems" /></Field>
          {error && <Alert>{error}</Alert>}
          <button className="btn btn-primary w-full sm:w-auto" disabled={busy}>{busy ? 'Sending...' : 'Send for an offer'}</button>
        </div>
      </form>
    </>
  );
}
