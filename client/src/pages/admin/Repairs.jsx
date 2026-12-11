import { useState } from 'react';
import { Alert, Spinner, StatusBadge } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { REPAIR_STATUSES } from '../../lib/constants.js';
import { fmtDate, fmtDateTime, waLink } from '../../lib/util.js';
import { AdminTitle, Empty, useLoad } from './common.jsx';

function RepairRow({ r, onSaved }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState({
    status: r.status, estimate: r.estimate ?? '', final_amount: r.final_amount ?? '', public_note: r.public_note || '', admin_note: r.admin_note || '',
  });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const on = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const save = async () => {
    setBusy(true);
    setMsg({ type: '', text: '' });
    try {
      await api.put(`/admin/repairs/${r.id}`, v);
      setMsg({ type: 'success', text: 'Saved. The customer can see the new status.' });
      onSaved();
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
    setBusy(false);
  };

  return (
    <li className="card">
      <button type="button" className="flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>
          <span className="block font-bold text-slate-900">{r.repair_id} · {r.brand} {r.model}</span>
          <span className="text-sm text-slate-500">{r.name} · {r.phone} · {r.device_category} · {r.problem}</span>
        </span>
        <span className="flex items-center gap-2"><span className="text-xs text-slate-500">{fmtDateTime(r.created_at)}</span><StatusBadge value={r.status} /></span>
      </button>
      {open && (
        <div className="grid gap-5 border-t border-slate-100 p-4 lg:grid-cols-2">
          <div className="space-y-2 text-sm">
            <p><strong>Customer:</strong> {r.name} ({r.phone})</p>
            <p><strong>Device:</strong> {r.device_category}, {r.brand} {r.model}{r.imei && <> · IMEI/Serial: <span className="select-all">{r.imei}</span></>}</p>
            <p><strong>Problem:</strong> {r.problem}</p>
            {r.description && <p className="whitespace-pre-line rounded-lg bg-slate-50 p-3">{r.description}</p>}
            <p><strong>Service:</strong> {r.service_mode === 'pickup' ? `Pickup from: ${r.address}` : 'Customer visits the shop'}</p>
            <p><strong>Preferred date:</strong> {fmtDate(r.preferred_date)}</p>
            <div className="flex flex-wrap gap-4">
              <a className="font-semibold text-brand-700 hover:underline" href={`tel:+91${r.phone}`}>Call customer</a>
              <a className="font-semibold text-brand-700 hover:underline" target="_blank" rel="noopener noreferrer"
                href={waLink(`91${r.phone}`, `Hello ${r.name}, this is Alpha Restore about your repair ${r.repair_id} (${r.brand} ${r.model}). Status: ${r.status}.`)}>WhatsApp customer</a>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="label" htmlFor={`rs-${r.id}`}>Repair status</label>
              <select id={`rs-${r.id}`} className="input" value={v.status} onChange={on('status')}>{REPAIR_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label" htmlFor={`re-${r.id}`}>Estimate (₹)</label><input id={`re-${r.id}`} type="number" min="0" className="input" value={v.estimate} onChange={on('estimate')} /></div>
              <div><label className="label" htmlFor={`rf-${r.id}`}>Final bill (₹)</label><input id={`rf-${r.id}`} type="number" min="0" className="input" value={v.final_amount} onChange={on('final_amount')} /></div>
            </div>
            <div><label className="label" htmlFor={`rp-${r.id}`}>Message the customer will see</label><input id={`rp-${r.id}`} className="input" maxLength={500} value={v.public_note} onChange={on('public_note')} placeholder="Display ordered, will arrive tomorrow" /></div>
            <div><label className="label" htmlFor={`ra-${r.id}`}>Private note (only you see this)</label><textarea id={`ra-${r.id}`} className="input" maxLength={1000} value={v.admin_note} onChange={on('admin_note')} /></div>
            {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}
            <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button>
            <p className="text-xs text-slate-500">The final bill counts towards revenue once the status is Repair Completed or Delivered.</p>
          </div>
        </div>
      )}
    </li>
  );
}

export default function Repairs() {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const qs = new URLSearchParams();
  if (status) qs.set('status', status);
  if (search) qs.set('q', search);
  const { data, error, reload } = useLoad(`/admin/repairs?${qs}`);

  return (
    <>
      <AdminTitle title="Repair bookings" />
      <form className="mb-4 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setSearch(q); }}>
        <div><label htmlFor="rf-q" className="label">Search</label><input id="rf-q" className="input" placeholder="Repair ID, name, phone, model" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div><label htmlFor="rf-s" className="label">Status</label><select id="rf-s" className="input" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{REPAIR_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
        <button className="btn btn-outline">Search</button>
      </form>
      {error && <Alert>{error}</Alert>}
      {!data && !error && <Spinner />}
      {data && data.length === 0 && <Empty>No repairs found.</Empty>}
      {data && <ul className="space-y-3">{data.map((r) => <RepairRow key={r.id} r={r} onSaved={reload} />)}</ul>}
    </>
  );
}
