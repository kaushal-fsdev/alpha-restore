import { useState } from 'react';
import { Alert, Spinner, StatusBadge } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { SELL_STATUSES } from '../../lib/constants.js';
import { fmtDateTime, inr, waLink } from '../../lib/util.js';
import { AdminTitle, Empty, useLoad } from './common.jsx';

function Row({ e, onSaved }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState({ status: e.status, offered_price: e.offered_price ?? '', admin_note: e.admin_note || '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const on = (k) => (ev) => setV({ ...v, [k]: ev.target.value });

  const save = async () => {
    setBusy(true);
    setMsg({ type: '', text: '' });
    try {
      await api.put(`/admin/sell/${e.id}`, v);
      setMsg({ type: 'success', text: 'Saved.' });
      onSaved();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
    setBusy(false);
  };

  const offerText = v.offered_price
    ? `Hello ${e.name}, this is Alpha Restore. For your ${e.brand_model} we can offer ${inr(v.offered_price)}. Please reply if you would like to go ahead.`
    : `Hello ${e.name}, this is Alpha Restore about your ${e.brand_model}.`;

  return (
    <li className="card">
      <button type="button" className="flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>
          <span className="block font-bold text-slate-900">{e.brand_model} <span className="font-normal text-slate-500">({e.device_type})</span></span>
          <span className="text-sm text-slate-500">{e.name} · {e.phone} · {e.location} · {fmtDateTime(e.created_at)}</span>
        </span>
        <span className="flex items-center gap-2">{e.expected_price && <span className="text-sm">Expects {inr(e.expected_price)}</span>}<StatusBadge value={e.status} /></span>
      </button>
      {open && (
        <div className="grid gap-5 border-t border-slate-100 p-4 lg:grid-cols-2">
          <div className="space-y-2 text-sm">
            <p><strong>Condition:</strong> {e.condition_text}</p>
            {e.storage_ram && <p><strong>Storage / RAM:</strong> {e.storage_ram}</p>}
            {e.notes && <p className="whitespace-pre-line rounded-lg bg-slate-50 p-3">{e.notes}</p>}
            {e.photos.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {e.photos.map((p) => <a key={p} href={p} target="_blank" rel="noopener noreferrer"><img src={p} alt="Device photo" className="h-24 w-24 rounded-lg border border-slate-200 object-cover" /></a>)}
              </div>
            ) : <p className="text-slate-500">No photos sent.</p>}
            <div className="flex flex-wrap gap-4">
              <a className="font-semibold text-brand-700 hover:underline" href={`tel:+91${e.phone}`}>Call</a>
              <a className="font-semibold text-brand-700 hover:underline" target="_blank" rel="noopener noreferrer" href={waLink(`91${e.phone}`, offerText)}>WhatsApp {v.offered_price ? 'the offer' : 'customer'}</a>
            </div>
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label" htmlFor={`ss-${e.id}`}>Status</label><select id={`ss-${e.id}`} className="input capitalize" value={v.status} onChange={on('status')}>{SELL_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="label" htmlFor={`sp-${e.id}`}>Our offer (₹)</label><input id={`sp-${e.id}`} type="number" min="0" className="input" value={v.offered_price} onChange={on('offered_price')} /></div>
            </div>
            <div><label className="label" htmlFor={`sn-${e.id}`}>Private note</label><textarea id={`sn-${e.id}`} className="input" value={v.admin_note} onChange={on('admin_note')} maxLength={1000} /></div>
            {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}
            <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function SellEnquiries() {
  const { data, error, reload } = useLoad('/admin/sell');
  return (
    <>
      <AdminTitle title="Sell-your-device enquiries" />
      {error && <Alert>{error}</Alert>}
      {!data && !error && <Spinner />}
      {data && data.length === 0 && <Empty>No enquiries yet.</Empty>}
      {data && <ul className="space-y-3">{data.map((e) => <Row key={e.id} e={e} onSaved={reload} />)}</ul>}
    </>
  );
}
