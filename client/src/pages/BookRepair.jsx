import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Alert, Field, Icon, PageHeader } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { LAPTOP_PROBLEMS, MOBILE_PROBLEMS } from '../lib/constants.js';
import { useApp } from '../lib/store.jsx';
import { todayISO, useSeo, waLink } from '../lib/util.js';

export default function BookRepair() {
  useSeo('Book a mobile or laptop repair', 'Book a mobile or laptop repair at Alpha Restore, Ahmedabad. Pickup in Ahmedabad and Gandhinagar or visit the shop. Get a repair ID and track the status online.');
  const { user, settings } = useApp();
  const [params] = useSearchParams();
  const service = params.get('service') || '';
  const [f, setF] = useState({
    name: '', phone: '', device_category: params.get('device') === 'Laptop' ? 'Laptop' : 'Mobile',
    brand: '', model: '', problem: '', description: service ? `Service needed: ${service}` : '',
    imei: '', address: '', service_mode: 'pickup', preferred_date: todayISO(),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    if (user) setF((x) => ({ ...x, name: x.name || user.name, phone: x.phone || user.phone }));
  }, [user]);

  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const problems = f.device_category === 'Laptop' ? LAPTOP_PROBLEMS : MOBILE_PROBLEMS;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await api.post('/repairs', f);
      setDone(r.repair_id);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  if (done) {
    return (
      <div className="container-x flex justify-center py-12">
        <div className="card w-full max-w-xl space-y-4 p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700"><Icon name="check" className="h-7 w-7" /></span>
          <h1 className="text-2xl font-bold">Your repair is booked</h1>
          <p className="text-slate-600">Save your repair ID. You need it, with your mobile number, to track the repair.</p>
          <p className="select-all rounded-xl bg-brand-50 py-4 text-3xl font-extrabold tracking-wider text-brand-800">{done}</p>
          <p className="text-sm text-slate-600">We will call you on {f.phone} to confirm the time{f.service_mode === 'pickup' ? ' for pickup' : ''}.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to={`/track?id=${done}`} className="btn btn-primary">Track this repair</Link>
            <a className="btn btn-outline" target="_blank" rel="noopener noreferrer"
              href={waLink(settings.whatsapp, `Hello Alpha Restore, I booked a repair. My repair ID is ${done}.`)}>Message us on WhatsApp</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Book a repair" crumbs={[{ label: 'Home', to: '/' }, { label: 'Book repair' }]}>
        Tell us about your phone or laptop. We will call you with the price and the time.
      </PageHeader>
      <form onSubmit={submit} className="container-x grid gap-6 py-8 lg:grid-cols-[1fr_320px]">
        <div className="card space-y-5 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name" id="b-name"><input id="b-name" className="input" required value={f.name} onChange={on('name')} autoComplete="name" /></Field>
            <Field label="Mobile number" id="b-phone"><input id="b-phone" className="input" required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} value={f.phone} onChange={on('phone')} autoComplete="tel" /></Field>
          </div>

          <fieldset>
            <legend className="label">What needs repair?</legend>
            <div className="grid grid-cols-2 gap-3">
              {['Mobile', 'Laptop'].map((c) => (
                <label key={c} className={`flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-lg border font-semibold ${f.device_category === c ? 'border-brand-600 bg-brand-50 text-brand-800' : 'border-slate-300'}`}>
                  <input type="radio" name="cat" className="sr-only" checked={f.device_category === c} onChange={() => setF({ ...f, device_category: c, problem: '' })} />
                  <Icon name={c === 'Mobile' ? 'phone' : 'laptop'} /> {c}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Brand" id="b-brand"><input id="b-brand" className="input" required value={f.brand} onChange={on('brand')} placeholder={f.device_category === 'Laptop' ? 'Dell, HP, Lenovo...' : 'Samsung, Apple, Redmi...'} /></Field>
            <Field label="Model" id="b-model"><input id="b-model" className="input" required value={f.model} onChange={on('model')} placeholder={f.device_category === 'Laptop' ? 'Inspiron 15 3511' : 'Galaxy A32'} /></Field>
          </div>

          <Field label="Problem" id="b-problem">
            <select id="b-problem" className="input" required value={f.problem} onChange={on('problem')}>
              <option value="">Choose the problem</option>
              {problems.map((p) => <option key={p}>{p}</option>)}
            </select>
          </Field>
          <Field label="Tell us more (optional)" id="b-desc"><textarea id="b-desc" className="input" maxLength={1000} value={f.description} onChange={on('description')} placeholder="When did it start? Did it fall or get wet?" /></Field>
          <Field label={f.device_category === 'Laptop' ? 'Serial number (optional)' : 'IMEI number (optional)'} id="b-imei" hint={f.device_category === 'Mobile' ? 'Dial *#06# on your phone to see the IMEI.' : ''}>
            <input id="b-imei" className="input" value={f.imei} onChange={on('imei')} maxLength={40} />
          </Field>

          <fieldset>
            <legend className="label">How do you want the repair?</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {[['pickup', 'Pickup from my address', 'Ahmedabad and Gandhinagar only'], ['shop', 'I will visit the shop', settings.address]].map(([v, t, d]) => (
                <label key={v} className={`flex min-h-[64px] cursor-pointer gap-3 rounded-lg border p-3 ${f.service_mode === v ? 'border-brand-600 bg-brand-50' : 'border-slate-300'}`}>
                  <input type="radio" name="mode" className="mt-1 h-4 w-4 accent-brand-600" checked={f.service_mode === v} onChange={() => setF({ ...f, service_mode: v })} />
                  <span><span className="block font-semibold">{t}</span><span className="text-sm text-slate-600">{d}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          {f.service_mode === 'pickup' && (
            <Field label="Pickup address" id="b-address"><textarea id="b-address" className="input" required minLength={10} value={f.address} onChange={on('address')} autoComplete="street-address" placeholder="House or flat, street, area, city, PIN code" /></Field>
          )}
          <Field label="Preferred date" id="b-date"><input id="b-date" type="date" className="input sm:max-w-xs" required min={todayISO()} value={f.preferred_date} onChange={on('preferred_date')} /></Field>

          {error && <Alert>{error}</Alert>}
          <button className="btn btn-primary w-full sm:w-auto" disabled={busy}>{busy ? 'Booking...' : 'Book repair'}</button>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-bold">What happens next</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-600">
              <li>You get a repair ID right away.</li>
              <li>We call you to confirm the problem and the price.</li>
              <li>We repair the device. Check the status online anytime.</li>
              <li>You collect it, or we deliver it back.</li>
            </ol>
          </div>
          <div className="card p-5 text-sm text-slate-600">
            <p className="font-bold text-slate-900">Prefer to talk?</p>
            <p className="mt-1">Call <a className="font-semibold text-brand-700" href={`tel:+91${settings.phone}`}>{settings.phone}</a></p>
            <p className="mt-3">{settings.service_areas}</p>
          </div>
        </aside>
      </form>
    </>
  );
}
