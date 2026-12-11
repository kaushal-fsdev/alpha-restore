import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Alert, Field, PageHeader, StatusBadge } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { REPAIR_STATUSES } from '../lib/constants.js';
import { useApp } from '../lib/store.jsx';
import { fmtDate, fmtDateTime, inr, useSeo } from '../lib/util.js';

export default function TrackRepair() {
  useSeo('Track your repair', 'Check the status of your mobile or laptop repair at Alpha Restore using your repair ID.');
  const [params] = useSearchParams();
  const { user } = useApp();
  const [f, setF] = useState({ repair_id: params.get('id') || '', phone: user?.phone || '' });
  const [repair, setRepair] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setRepair(null);
    try {
      setRepair(await api.post('/repairs/track', f));
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  const current = repair ? REPAIR_STATUSES.indexOf(repair.status) : -1;

  return (
    <>
      <PageHeader title="Track your repair" crumbs={[{ label: 'Home', to: '/' }, { label: 'Track repair' }]}>
        Enter your repair ID and the mobile number you used while booking.
      </PageHeader>
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[360px_1fr]">
        <form onSubmit={submit} className="card h-fit space-y-4 p-5">
          <Field label="Repair ID" id="t-id" hint="Looks like AR2412051234"><input id="t-id" className="input uppercase" required value={f.repair_id} onChange={(e) => setF({ ...f, repair_id: e.target.value })} /></Field>
          <Field label="Mobile number" id="t-phone"><input id="t-phone" className="input" required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
          {error && <Alert>{error}</Alert>}
          <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Checking...' : 'Check status'}</button>
          <p className="text-sm text-slate-600">No repair yet? <Link to="/book-repair" className="font-semibold text-brand-700 hover:underline">Book one</Link></p>
        </form>

        {repair && (
          <section className="card p-5 sm:p-6" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">{repair.repair_id}</p>
                <h2 className="text-xl font-bold">{repair.brand} {repair.model}</h2>
                <p className="text-sm text-slate-600">{repair.device_category} · {repair.problem}</p>
              </div>
              <StatusBadge value={repair.status} />
            </div>

            <ol className="mt-6 space-y-0">
              {REPAIR_STATUSES.map((s, i) => {
                const done = i <= current;
                const log = repair.log.filter((l) => l.status === s).pop();
                return (
                  <li key={s} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${i === current ? 'bg-brand-600 text-white ring-4 ring-brand-100' : done ? 'bg-green-600 text-white' : 'bg-slate-200 text-slate-500'}`}>{done && i !== current ? '✓' : i + 1}</span>
                      {i < REPAIR_STATUSES.length - 1 && <span className={`h-8 w-0.5 ${i < current ? 'bg-green-600' : 'bg-slate-200'}`} />}
                    </div>
                    <div className="pb-4">
                      <p className={`font-semibold ${done ? 'text-slate-900' : 'text-slate-400'}`}>{s}</p>
                      {log && <p className="text-xs text-slate-500">{fmtDateTime(log.created_at)}{log.note ? ` · ${log.note}` : ''}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>

            <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
              <div><dt className="text-slate-500">Booked</dt><dd className="font-semibold">{fmtDate(repair.created_at)}</dd></div>
              <div><dt className="text-slate-500">Service</dt><dd className="font-semibold">{repair.service_mode === 'pickup' ? 'Pickup' : 'Shop visit'}</dd></div>
              <div><dt className="text-slate-500">Estimate</dt><dd className="font-semibold">{repair.estimate ? inr(repair.estimate) : 'We will call you'}</dd></div>
            </dl>
            {repair.public_note && <p className="mt-4 rounded-lg bg-brand-50 p-3 text-sm text-brand-900">Message from Alpha Restore: {repair.public_note}</p>}
          </section>
        )}
      </div>
    </>
  );
}
