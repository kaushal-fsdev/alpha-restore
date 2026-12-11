import { useState } from 'react';
import { Alert, Spinner } from '../../components/ui.jsx';
import { inr } from '../../lib/util.js';
import { AdminTitle, Empty, useLoad } from './common.jsx';

export default function Reports() {
  const [days, setDays] = useState(30);
  const { data, error } = useLoad(`/admin/reports?days=${days}`);

  const total = data ? data.daily.reduce((n, d) => n + Number(d.revenue), 0) : 0;
  const maxRev = data ? Math.max(1, ...data.daily.map((d) => Number(d.revenue))) : 1;

  const exportCsv = () => {
    const lines = ['Date,Orders,Revenue', ...data.daily.map((d) => `${d.day},${d.orders},${d.revenue}`)];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `alpha-restore-sales-${days}-days.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <AdminTitle title="Sales reports">
        <div className="flex items-center gap-2">
          <label htmlFor="days" className="text-sm font-medium">Period</label>
          <select id="days" className="input !w-auto" value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {[7, 30, 90, 365].map((d) => <option key={d} value={d}>Last {d} days</option>)}
          </select>
        </div>
      </AdminTitle>
      {error && <Alert>{error}</Alert>}
      {!data && !error && <Spinner />}
      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="card p-4"><p className="text-sm text-slate-500">Shop sales (paid)</p><p className="text-2xl font-extrabold">{inr(total)}</p></div>
            <div className="card p-4"><p className="text-sm text-slate-500">Paid orders</p><p className="text-2xl font-extrabold">{data.daily.reduce((n, d) => n + Number(d.orders), 0)}</p></div>
            <div className="card p-4"><p className="text-sm text-slate-500">Repairs completed</p><p className="text-2xl font-extrabold">{data.repair_jobs}</p></div>
            <div className="card p-4"><p className="text-sm text-slate-500">Repair income</p><p className="text-2xl font-extrabold">{inr(data.repair_revenue)}</p></div>
          </div>

          <section className="card p-4">
            <div className="mb-3 flex items-center justify-between gap-3"><h2 className="font-bold">Daily shop sales</h2>{data.daily.length > 0 && <button type="button" className="btn btn-outline btn-sm" onClick={exportCsv}>Download CSV</button>}</div>
            {data.daily.length === 0 ? <Empty>No paid orders in this period.</Empty> : (
              <ul className="space-y-1.5">
                {data.daily.map((d) => (
                  <li key={d.day} className="grid grid-cols-[88px_1fr_auto] items-center gap-3 text-sm">
                    <span className="text-slate-600">{String(d.day).slice(0, 10)}</span>
                    <span className="h-5 rounded bg-slate-100"><span className="block h-5 rounded bg-brand-600" style={{ width: `${Math.max(2, (Number(d.revenue) / maxRev) * 100)}%` }} /></span>
                    <span className="w-28 text-right font-semibold">{inr(d.revenue)} <span className="font-normal text-slate-500">({d.orders})</span></span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="card overflow-x-auto">
              <h2 className="p-4 font-bold">Best selling products</h2>
              {data.top.length === 0 ? <p className="px-4 pb-4 text-sm text-slate-500">No sales yet.</p> : (
                <table className="w-full min-w-[320px]">
                  <thead className="border-y border-slate-200 bg-slate-50"><tr><th className="th">Product</th><th className="th">Sold</th><th className="th">Revenue</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">{data.top.map((t) => <tr key={t.name}><td className="td font-medium">{t.name}</td><td className="td">{t.qty}</td><td className="td">{inr(t.revenue)}</td></tr>)}</tbody>
                </table>
              )}
            </section>
            <section className="card overflow-x-auto">
              <h2 className="p-4 font-bold">Repairs booked, by status</h2>
              {data.repairs.length === 0 ? <p className="px-4 pb-4 text-sm text-slate-500">No repairs in this period.</p> : (
                <table className="w-full min-w-[260px]">
                  <thead className="border-y border-slate-200 bg-slate-50"><tr><th className="th">Status</th><th className="th">Repairs</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">{data.repairs.map((r) => <tr key={r.status}><td className="td">{r.status}</td><td className="td font-semibold">{r.count}</td></tr>)}</tbody>
                </table>
              )}
            </section>
          </div>
        </div>
      )}
    </>
  );
}
