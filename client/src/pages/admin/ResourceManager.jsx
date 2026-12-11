import { useEffect, useState } from 'react';
import { Alert, Field, Spinner } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { AdminTitle, Empty, Modal, useLoad } from './common.jsx';

/*
  One screen to list, add, edit and delete rows of a table.
  fields: [{ key, label, type: text|textarea|number|checkbox|select|image|date|password, options, optionsEndpoint, hint, required, full }]
*/
export default function ResourceManager({ title, endpoint, columns, fields, defaults = {}, intro, noun = 'item', allowEdit = true, canDelete = () => true }) {
  const { data, error, reload } = useLoad(`/admin${endpoint}`);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [remote, setRemote] = useState({});
  const [msg, setMsg] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fields.filter((f) => f.optionsEndpoint).forEach((f) =>
      api.get(f.optionsEndpoint).then((rows) => setRemote((r) => ({ ...r, [f.key]: rows.map((x) => ({ value: x.id, label: f.optionLabel ? f.optionLabel(x) : x.name })) }))).catch(() => {})
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openNew = () => {
    setForm({ ...defaults });
    setEditing({ isNew: true });
    setFormError('');
  };
  const openEdit = (row) => {
    const v = {};
    fields.forEach((f) => {
      const val = row[f.key];
      v[f.key] = f.type === 'checkbox' ? !!Number(val) : val ?? '';
    });
    setForm(v);
    setEditing({ id: row.id });
    setFormError('');
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setFormError('');
    try {
      if (editing.isNew) await api.post(`/admin${endpoint}`, form);
      else await api.put(`/admin${endpoint}/${editing.id}`, form);
      setEditing(null);
      setMsg(`${noun[0].toUpperCase()}${noun.slice(1)} saved.`);
      reload();
    } catch (err) {
      setFormError(err.message);
    }
    setBusy(false);
  };

  const remove = async (row) => {
    if (!window.confirm(`Delete this ${noun}? This cannot be undone.`)) return;
    try {
      await api.del(`/admin${endpoint}/${row.id}`);
      setMsg(`${noun[0].toUpperCase()}${noun.slice(1)} deleted.`);
      reload();
    } catch (err) {
      setMsg('');
      window.alert(err.message);
    }
  };

  const upload = async (key, file) => {
    if (!file) return;
    setFormError('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const r = await api.upload('/admin/upload', fd);
      setForm((f) => ({ ...f, [key]: r.url }));
    } catch (err) {
      setFormError(err.message);
    }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <>
      <AdminTitle title={title}>
        <button type="button" className="btn btn-primary" onClick={openNew}>Add {noun}</button>
      </AdminTitle>
      {intro && <p className="-mt-2 mb-4 max-w-3xl text-sm text-slate-600">{intro}</p>}
      {msg && <div className="mb-4"><Alert type="success">{msg}</Alert></div>}
      {error && <Alert>{error}</Alert>}
      {!data && !error && <Spinner />}
      {data && data.length === 0 && <Empty>Nothing here yet. Use the "Add {noun}" button.</Empty>}
      {data && data.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                {columns.map((c) => <th key={c.label} className="th">{c.label}</th>)}
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => <td key={c.label} className="td">{c.render ? c.render(row) : row[c.key]}</td>)}
                  <td className="td whitespace-nowrap text-right">
                    {allowEdit && <button type="button" className="btn btn-outline btn-sm mr-2" onClick={() => openEdit(row)}>Edit</button>}
                    {canDelete(row) && <button type="button" className="btn btn-sm border border-red-300 bg-white text-red-700 hover:bg-red-50" onClick={() => remove(row)}>Delete</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <Modal title={editing.isNew ? `Add ${noun}` : `Edit ${noun}`} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            {fields.filter((f) => editing.isNew || !f.createOnly).map((f) => {
              const id = `f-${f.key}`;
              const wide = f.full || f.type === 'textarea' || f.type === 'image';
              const val = form[f.key] ?? '';
              let input;
              if (f.type === 'textarea') input = <textarea id={id} className="input" value={val} onChange={(e) => set(f.key, e.target.value)} required={f.required} />;
              else if (f.type === 'checkbox')
                return (
                  <label key={f.key} className="flex min-h-[44px] items-center gap-3 sm:col-span-1">
                    <input type="checkbox" className="h-5 w-5 accent-brand-600" checked={!!form[f.key]} onChange={(e) => set(f.key, e.target.checked)} />
                    <span className="text-sm font-medium">{f.label}</span>
                  </label>
                );
              else if (f.type === 'select') {
                const opts = f.options || remote[f.key] || [];
                input = (
                  <select id={id} className="input" value={val} onChange={(e) => set(f.key, e.target.value)} required={f.required}>
                    <option value="">Choose...</option>
                    {opts.map((o) => {
                      const v = typeof o === 'string' ? o : o.value;
                      const l = typeof o === 'string' ? o : o.label;
                      return <option key={v} value={v}>{l}</option>;
                    })}
                  </select>
                );
              } else if (f.type === 'image')
                input = (
                  <div className="flex flex-wrap items-center gap-4">
                    {val ? <img src={val} alt="" className="h-24 w-24 rounded-lg border border-slate-200 object-cover" /> : <div className="flex h-24 w-24 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-500">No image</div>}
                    <div className="space-y-2">
                      <input id={id} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(f.key, e.target.files[0])} className="block text-sm file:mr-3 file:min-h-[40px] file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:font-semibold file:text-brand-700" />
                      {val && <button type="button" className="text-sm font-medium text-red-600 hover:underline" onClick={() => set(f.key, '')}>Remove image</button>}
                    </div>
                  </div>
                );
              else
                input = (
                  <input id={id} className="input" type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'password' ? 'password' : 'text'}
                    step={f.type === 'number' ? 'any' : undefined} min={f.type === 'number' ? 0 : undefined}
                    value={val} onChange={(e) => set(f.key, e.target.value)} required={f.required} autoComplete={f.type === 'password' ? 'new-password' : 'off'} />
                );
              return <Field key={f.key} label={f.label} id={id} hint={f.hint} className={wide ? 'sm:col-span-2' : ''}>{input}</Field>;
            })}
            {formError && <div className="sm:col-span-2"><Alert>{formError}</Alert></div>}
            <div className="flex gap-3 sm:col-span-2">
              <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
              <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
