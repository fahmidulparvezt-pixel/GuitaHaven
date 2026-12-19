import { useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumb from '../components/Breadcrumb.jsx';
import { useStore } from '../context/Store.jsx';

const FAQ = [
  ['How long does delivery take?', 'Dhaka orders arrive in 1–2 working days, and the rest of Bangladesh in 3–5 days.'],
  ['Do you set up guitars before shipping?', 'Yes. Every guitar is tuned and checked for action, intonation and fret buzz by our luthier.'],
  ['Can I pay when the order arrives?', 'Yes, cash on delivery is available on every order. Online payments are verified by our team before dispatch.'],
  ['What if my guitar arrives damaged?', 'Photograph the box and the guitar and contact us within 48 hours. We will replace or refund it.'],
  ['Are your products genuine?', 'We buy only from authorised distributors and can share invoices on request.'],
];

const PAGES = {
  about: { title: 'About Us', body: ['Guitar Haven started as a small workshop in Dhaka where a few friends repaired and set up guitars for local bands. People kept asking where to buy instruments that played properly out of the box, so we started selling them.', 'Today we stock acoustic, electric, classical and bass guitars along with the strings, amps and small accessories that make them enjoyable to play. Every instrument is inspected by a person who plays, and we are happy to talk you out of a purchase that does not suit you.', 'We believe a good guitar should feel welcoming the first time you hold it. That is the standard we set up each one to.'] },
  privacy: { title: 'Privacy Policy', body: ['We collect only what we need to process your order: your name, email, phone number and delivery address. We do not sell your information.', 'Passwords are stored in hashed form. Order details are visible only to you and to our staff who fulfil your order.', 'To ask for a copy of your data or to have it deleted, email support@guitarhaven.com.'] },
  terms: { title: 'Terms and Conditions', body: ['By placing an order you confirm that the details you provide are accurate. Prices are shown in Bangladeshi taka and may change without notice, but the price at checkout is the price you pay.', 'An order is confirmed once our team accepts it. We may cancel an order if an item is unavailable or payment cannot be verified, and will refund any payment received.', 'Product images are illustrative. Wood grain and finish vary naturally between individual guitars.'] },
  returns: { title: 'Return and Refund Policy', body: ['You can return an unplayed item in its original packaging within 7 days of delivery for an exchange or a refund.', 'Strings, picks and other consumables cannot be returned once opened. Items damaged in transit must be reported within 48 hours with photos.', 'Approved refunds are paid back through the original payment method within 7 working days of us receiving the item.'] },
  shipping: { title: 'Shipping Information', body: ['We deliver across Bangladesh. Dhaka orders take 1–2 working days; other districts take 3–5 working days.', 'Orders of ৳50,000 or more ship free. Smaller orders pay a flat ৳120 delivery charge.', 'Guitars are double-boxed and insured. You can follow every status change from your account page.'] },
};

export function NotFound() {
  return <div className="container-x py-24 text-center"><h1 className="text-5xl font-semibold">Page not found</h1><p className="mt-2 text-walnut/70">The page you are looking for has moved or does not exist.</p><Link to="/" className="btn-primary mt-6">Back to home</Link></div>;
}

export default function Info({ slug }) {
  const { toast } = useStore();
  const [open, setOpen] = useState(0);
  const [f, setF] = useState({ name: '', email: '', message: '' });

  if (slug === 'faq')
    return (
      <div className="container-x max-w-3xl py-10"><Breadcrumb items={[{ label: 'FAQ' }]} /><h1 className="mb-6 text-4xl font-semibold">Frequently asked questions</h1>
        {FAQ.map(([q, a], i) => (
          <div key={q} className="border-b border-sand">
            <button className="flex w-full items-center justify-between py-4 text-left font-display text-xl font-semibold" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{q}<span className="text-gold">{open === i ? '−' : '+'}</span></button>
            {open === i && <p className="pb-4 text-charcoal/85">{a}</p>}
          </div>
        ))}
      </div>
    );

  if (slug === 'contact') {
    const send = (e) => {
      e.preventDefault();
      if (!f.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email) || f.message.trim().length < 10) return toast('Add your name, a valid email and a message of at least 10 characters', 'error');
      toast('Message sent. We reply within one working day.'); setF({ name: '', email: '', message: '' });
    };
    return (
      <div className="container-x py-10"><Breadcrumb items={[{ label: 'Contact' }]} /><h1 className="mb-6 text-4xl font-semibold">Contact us</h1>
        <div className="grid gap-10 md:grid-cols-2">
          <form onSubmit={send} noValidate className="space-y-4">
            <div><label className="label" htmlFor="cn">Your name</label><input id="cn" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="label" htmlFor="ce">Email address</label><input id="ce" type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
            <div><label className="label" htmlFor="cm">Message</label><textarea id="cm" rows="5" className="input" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
            <button className="btn-primary">Send message</button>
          </form>
          <div className="space-y-4 rounded-2xl bg-beige/70 p-7 text-sm"><p className="font-display text-2xl">Customer support</p><p>support@guitarhaven.com<br />+880 1700-000000</p><p>Saturday to Thursday, 10am to 8pm<br />Dhaka, Bangladesh</p><p>Questions about tone, sizing or set-up? Ask us before you buy; we are happy to help you choose.</p></div>
        </div>
      </div>
    );
  }

  const p = PAGES[slug];
  return (
    <div className="container-x max-w-3xl py-10"><Breadcrumb items={[{ label: p.title }]} /><h1 className="mb-5 text-4xl font-semibold">{p.title}</h1>
      <div className="space-y-4 leading-relaxed text-charcoal/90">{p.body.map((t) => <p key={t}>{t}</p>)}</div>
    </div>
  );
}
