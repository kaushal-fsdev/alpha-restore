import { Link } from 'react-router-dom';
import { Alert, Spinner, StatusBadge } from '../../components/ui.jsx';
import { useApp } from '../../lib/store.jsx';
import { fmtDateTime, inr } from '../../lib/util.js';
import { AdminTitle, useLoad } from './common.jsx';

function Stat({ label, value, sub, to, accent }) {
  const body = (
    <div className={`card h-full p-4 transition hover:shadow-md ${accent ? 'border-brand-300 bg-brand-50' : ''}`}>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-slate-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

export default function Dashboard() {
  const { user } = useApp();
  const { data: s, error } = useLoad('/admin/stats');
  const isAdmin = user.role === 'admin';

  if (error) return <Alert>{error}</Alert>;
  if (!s) return <Spinner />;

  return (
    <>
      <AdminTitle title="Dashboard" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total sales (items sold)" value={s.total_sales} sub="Paid orders only" />
        <Stat label="Total orders" value={s.total_orders} sub={`${s.pending_payment} waiting for payment`} to="/admin/orders" />
        {isAdmin && <Stat label="Total products" value={s.total_products} sub={s.low_stock ? `${s.low_stock} with low stock` : 'Stock is fine'} to="/admin/products" />}
        {isAdmin && <Stat label="Total customers" value={s.total_customers} to="/admin/customers" />}
        <Stat label="Pending repairs" value={s.pending_repairs} sub={`${s.total_repairs} repairs in total`} to="/admin/repairs" accent />
        <Stat label="Completed repairs" value={s.completed_repairs} to="/admin/repairs" />
        <Stat label="Second-hand device enquiries" value={s.sell_enquiries} sub={`${s.sell_open} need a reply`} to="/admin/sell" />
        {isAdmin && <Stat label="Total revenue" value={inr(s.total_revenue)} sub={`Shop ${inr(s.product_revenue)} · Repairs ${inr(s.repair_revenue)}`} accent />}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="card overflow-x-auto">
          <div className="flex items-center justify-between p-4"><h2 className="font-bold">Latest orders</h2><Link to="/admin/orders" className="text-sm font-semibold text-brand-700 hover:underline">All orders</Link></div>
          <table className="w-full min-w-[420px]">
            <tbody className="divide-y divide-slate-100 border-t border-slate-100">
              {s.recent_orders.length === 0 && <tr><td className="td text-slate-500">No orders yet.</td></tr>}
              {s.recent_orders.map((o) => (
                <tr key={o.order_no}>
                  <td className="td"><p className="font-semibold text-slate-900">{o.order_no}</p><p className="text-xs text-slate-500">{o.name} · {fmtDateTime(o.created_at)}</p></td>
                  <td className="td font-semibold">{inr(o.total)}</td>
                  <td className="td"><div className="flex flex-wrap gap-1"><StatusBadge value={o.order_status} /><StatusBadge value={o.payment_status} /></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="card overflow-x-auto">
          <div className="flex items-center justify-between p-4"><h2 className="font-bold">Latest repairs</h2><Link to="/admin/repairs" className="text-sm font-semibold text-brand-700 hover:underline">All repairs</Link></div>
          <table className="w-full min-w-[420px]">
            <tbody className="divide-y divide-slate-100 border-t border-slate-100">
              {s.recent_repairs.length === 0 && <tr><td className="td text-slate-500">No repair bookings yet.</td></tr>}
              {s.recent_repairs.map((r) => (
                <tr key={r.repair_id}>
                  <td className="td"><p className="font-semibold text-slate-900">{r.repair_id}</p><p className="text-xs text-slate-500">{r.name} · {r.brand} {r.model}</p></td>
                  <td className="td"><StatusBadge value={r.status} /></td>
                  <td className="td text-xs text-slate-500">{fmtDateTime(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
