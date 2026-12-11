import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon, PageHeader, Spinner } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useApp } from '../lib/store.jsx';
import { inr, useSeo } from '../lib/util.js';

export default function Services() {
  useSeo('Mobile and laptop repair services', 'iPhone and Android repair, display replacement, battery, back glass, charging jack, motherboard and laptop repair at Alpha Restore, Ahmedabad.');
  const { settings } = useApp();
  const [list, setList] = useState(null);
  useEffect(() => {
    api.get('/services').then(setList).catch(() => setList([]));
  }, []);

  const groups = [
    ['Mobile', 'phone', (s) => s.device_type === 'mobile' || s.device_type === 'both'],
    ['Laptop', 'laptop', (s) => s.device_type === 'laptop' || s.device_type === 'both'],
  ];

  return (
    <>
      <PageHeader title="Repair services" crumbs={[{ label: 'Home', to: '/' }, { label: 'Repair services' }]}>
        Phone and laptop repair under one roof. {settings.service_areas}
      </PageHeader>
      <div className="container-x space-y-12 py-8">
        {!list ? <Spinner /> : groups.map(([name, icon, test]) => (
          <section key={name} aria-labelledby={`g-${name}`}>
            <h2 id={`g-${name}`} className="flex items-center gap-2 text-2xl font-bold"><Icon name={icon} className="h-6 w-6 text-brand-600" /> {name} repair</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.filter(test).map((s) => (
                <article key={`${name}-${s.id}`} className="card flex flex-col p-5">
                  <h3 className="text-lg font-bold">{s.name}</h3>
                  <p className="mt-1 flex-1 text-sm text-slate-600">{s.description}</p>
                  <p className="mt-3 text-sm font-semibold text-slate-900">{s.starting_price ? `From ${inr(s.starting_price)}` : 'Price after checking your device'}</p>
                  <Link to={`/book-repair?device=${name}&service=${encodeURIComponent(s.name)}`} className="btn btn-primary mt-4">Book this repair</Link>
                </article>
              ))}
            </div>
          </section>
        ))}
        <div className="card flex flex-wrap items-center justify-between gap-4 bg-brand-50 p-6">
          <div>
            <h2 className="text-lg font-bold">Not sure what is wrong?</h2>
            <p className="text-slate-600">Book a repair and describe the problem. We will tell you the price before we start.</p>
          </div>
          <Link to="/book-repair" className="btn btn-primary">Book a repair</Link>
        </div>
      </div>
    </>
  );
}
