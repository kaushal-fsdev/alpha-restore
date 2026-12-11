import { useState } from 'react';
import { Alert, Spinner, Stars, StatusBadge } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { fmtDate, inr, waLink } from '../../lib/util.js';
import { AdminTitle, Empty, useLoad } from './common.jsx';

export function Customers() {
  const { data, error } = useLoad('/admin/customers');
  const [q, setQ] = useState('');
  const rows = (data || []).filter((c) => `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <AdminTitle title="Customers" />
      <div className="mb-4 max-w-sm">
        <label htmlFor="cq" className="label">Search customers</label>
        <input id="cq" className="input" placeholder="Name, email or phone" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {error && <Alert>{error}</Alert>}
      {!data && !error && <Spinner />}
      {data && rows.length === 0 && <Empty>No customers found.</Empty>}
      {rows.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>{['Name', 'Email', 'Phone', 'Joined', 'Orders', 'Spent', 'Repairs', ''].map((h) => <th key={h} className="th">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className="td font-semibold text-slate-900">{c.name}</td>
                  <td className="td">{c.email}</td>
                  <td className="td"><a className="text-brand-700 hover:underline" href={`tel:+91${c.phone}`}>{c.phone}</a></td>
                  <td className="td">{fmtDate(c.created_at)}</td>
                  <td className="td">{c.orders}</td>
                  <td className="td">{inr(c.spent)}</td>
                  <td className="td">{c.repairs}</td>
                  <td className="td"><a className="text-sm font-semibold text-brand-700 hover:underline" target="_blank" rel="noopener noreferrer" href={waLink(`91${c.phone}`, `Hello ${c.name}, this is Alpha Restore.`)}>WhatsApp</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export function Reviews() {
  const { data, error, reload } = useLoad('/admin/reviews');
  const [msg, setMsg] = useState('');

  const toggle = async (r) => {
    try {
      await api.put(`/admin/reviews/${r.id}`, { is_approved: !r.is_approved });
      reload();
    } catch (e) {
      setMsg(e.message);
    }
  };
  const remove = async (r) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.del(`/admin/reviews/${r.id}`);
      reload();
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <>
      <AdminTitle title="Customer reviews" />
      <p className="-mt-2 mb-4 text-sm text-slate-600">New reviews stay hidden until you approve them.</p>
      {(error || msg) && <Alert>{error || msg}</Alert>}
      {!data && !error && <Spinner />}
      {data && data.length === 0 && <Empty>No reviews yet.</Empty>}
      <ul className="space-y-3">
        {(data || []).map((r) => (
          <li key={r.id} className="card flex flex-wrap items-start justify-between gap-4 p-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><Stars value={r.rating} /><StatusBadge value={r.is_approved ? 'paid' : 'pending'} /><span className="text-xs text-slate-500">{r.is_approved ? 'Visible' : 'Waiting for approval'}</span></div>
              <p className="mt-2">{r.comment}</p>
              <p className="mt-1 text-sm text-slate-500">{r.name}{r.product_name && ` on ${r.product_name}`} · {fmtDate(r.created_at)}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => toggle(r)}>{r.is_approved ? 'Hide' : 'Approve'}</button>
              <button type="button" className="btn btn-sm border border-red-300 bg-white text-red-700 hover:bg-red-50" onClick={() => remove(r)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
