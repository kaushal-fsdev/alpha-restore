import { useState } from 'react';
import { Field, Icon, PageHeader } from '../components/ui.jsx';
import { useApp } from '../lib/store.jsx';
import { useSeo, waLink } from '../lib/util.js';

export default function Contact() {
  useSeo('Contact and shop address', 'Alpha Restore, D-26 Nishan Residency, New Ranip, Ahmedabad 382470. Call 9773062152.');
  const { settings } = useApp();
  const [m, setM] = useState({ name: '', text: '' });
  const maps = settings.maps_link || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`;

  return (
    <>
      <PageHeader title="Contact Alpha Restore" crumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}>
        Visit the shop, call us or message us on WhatsApp.
      </PageHeader>
      <div className="container-x grid gap-6 py-8 md:grid-cols-2">
        <div className="card space-y-5 p-6">
          <div className="flex gap-3"><Icon name="pin" className="mt-1 h-5 w-5 shrink-0 text-brand-600" /><div><p className="font-bold">Shop address</p><address className="not-italic text-slate-600">{settings.address}</address><a href={maps} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand-700 hover:underline">Open in Google Maps</a></div></div>
          <div className="flex gap-3"><Icon name="phone" className="mt-1 h-5 w-5 shrink-0 text-brand-600" /><div><p className="font-bold">Call or WhatsApp</p><a href={`tel:+91${settings.phone}`} className="text-lg font-semibold text-brand-700 hover:underline">{settings.phone}</a></div></div>
          {settings.open_hours && <div className="flex gap-3"><Icon name="clock" className="mt-1 h-5 w-5 shrink-0 text-brand-600" /><div><p className="font-bold">Shop timings</p><p className="text-slate-600">{settings.open_hours}</p></div></div>}
          <div className="flex gap-3"><Icon name="truck" className="mt-1 h-5 w-5 shrink-0 text-brand-600" /><div><p className="font-bold">Service areas</p><p className="text-slate-600">{settings.service_areas}</p></div></div>
        </div>

        <form
          className="card space-y-4 p-6"
          onSubmit={(e) => {
            e.preventDefault();
            window.open(waLink(settings.whatsapp, `Hello Alpha Restore, I am ${m.name}. ${m.text}`), '_blank', 'noopener');
          }}
        >
          <h2 className="text-lg font-bold">Send us a WhatsApp message</h2>
          <Field label="Your name" id="c-name"><input id="c-name" className="input" required value={m.name} onChange={(e) => setM({ ...m, name: e.target.value })} /></Field>
          <Field label="Your message" id="c-msg"><textarea id="c-msg" className="input" required value={m.text} onChange={(e) => setM({ ...m, text: e.target.value })} placeholder="Which phone or laptop, and what do you need?" /></Field>
          <button className="btn w-full bg-green-600 text-white hover:bg-green-700">Open WhatsApp</button>
          <p className="text-xs text-slate-500">This opens WhatsApp with your message ready to send.</p>
        </form>
      </div>
    </>
  );
}
