import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../context/Store.jsx';
import { api, money } from '../api.js';
import ProductImage from '../components/ProductImage.jsx';

const statusColor = { Pending: 'bg-gold/25 text-walnut', Confirmed: 'bg-blue-100 text-blue-900', Processing: 'bg-blue-100 text-blue-900', Shipped: 'bg-indigo-100 text-indigo-900', Delivered: 'bg-green-100 text-green-900', Cancelled: 'bg-red-100 text-red-900', Paid: 'bg-green-100 text-green-900', Failed: 'bg-red-100 text-red-900', Refunded: 'bg-sand text-walnut' };
export const Pill = ({ v }) => <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusColor[v] || 'bg-sand'}`}>{v}</span>;

export default function Account() {
  const { user, setUser, toast } = useStore();
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') === 'orders' ? 'orders' : 'profile';
  const [f, setF] = useState({ name: user.name, phone: user.phone || '', address: user.address || '', city: user.city || '' });
  const [orders, setOrders] = useState(null);

  const loadOrders = () => api('/orders/mine').then((d) => setOrders(d.orders)).catch((e) => toast(e.message, 'error'));
  useEffect(() => { loadOrders(); /* eslint-disable-next-line */ }, []);

  const save = async (e) => {
    e.preventDefault();
    try { const d = await api('/auth/profile', { method: 'PUT', body: f }); setUser(d.user); toast('Profile saved'); } catch (err) { toast(err.message, 'error'); }
  };
  const cancel = async (id) => {
    if (!window.confirm('Cancel this order?')) return;
    try { await api(`/orders/${id}/cancel`, { method: 'PUT' }); toast('Order cancelled'); loadOrders(); } catch (err) { toast(err.message, 'error'); }
  };
  const payNow = async (id) => {
    try { const { url } = await api('/payments/checkout-session', { method: 'POST', body: { orderId: id } }); window.location.href = url; } catch (err) { toast(err.message, 'error'); }
  };
  const steps = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-semibold">My account</h1>
      <div className="mt-5 flex gap-2 border-b border-sand">
        {[['profile', 'Profile'], ['orders', 'Order history']].map(([k, l]) => <button key={k} onClick={() => setSp(k === 'orders' ? { tab: 'orders' } : {})} className={`-mb-px border-b-2 px-4 py-3 text-sm font-semibold ${tab === k ? 'border-gold text-espresso' : 'border-transparent text-walnut/70'}`}>{l}</button>)}
      </div>

      {tab === 'profile' ? (
        <form onSubmit={save} className="mt-6 grid max-w-2xl gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="n">Full name</label><input id="n" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div><label className="label" htmlFor="e">Email address</label><input id="e" className="input opacity-70" value={user.email} disabled /></div>
          <div><label className="label" htmlFor="p">Phone number</label><input id="p" className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          <div><label className="label" htmlFor="c">City / area</label><input id="c" className="input" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="a">Delivery address</label><textarea id="a" rows="3" className="input" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></div>
          <div className="sm:col-span-2"><button className="btn-primary">Save changes</button></div>
        </form>
      ) : (
        <div className="mt-6 space-y-5">
          {!orders && <div className="skeleton h-32 rounded-2xl" />}
          {orders && !orders.length && <p className="py-12 text-center text-walnut/70">You have not placed any orders yet.</p>}
          {orders?.map((o) => (
            <article key={o.orderId} className="rounded-2xl border border-sand/70 bg-white/60 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="font-display text-xl font-semibold">{o.orderId}</p><p className="text-xs text-walnut/60">{new Date(o.createdAt).toLocaleString()}</p></div>
                <div className="flex items-center gap-2"><Pill v={o.status} /><Pill v={o.paymentStatus} /><span className="font-semibold">{money(o.total)}</span></div>
              </div>
              {o.status !== 'Cancelled' && (
                <ol className="mt-4 flex items-center gap-1 text-xs" aria-label="Order progress">
                  {steps.map((s, i) => { const done = i <= steps.indexOf(o.status); return <li key={s} className="flex flex-1 flex-col gap-1"><span className={`h-1.5 rounded-full ${done ? 'bg-gold' : 'bg-sand'}`} /><span className={done ? 'font-semibold text-espresso' : 'text-walnut/50'}>{s}</span></li>; })}
                </ol>
              )}
              <ul className="mt-4 flex flex-wrap gap-3">{o.items.map((i) => <li key={i.product} className="flex items-center gap-2 text-sm"><ProductImage src={i.image} product={{ name: i.name }} className="h-12 w-12 rounded-lg" />{i.name} × {i.qty}</li>)}</ul>
              <div className="mt-4 flex flex-wrap gap-2">
                {o.paymentMethod === 'Online' && o.paymentStatus === 'Pending' && o.status !== 'Cancelled' && <button onClick={() => payNow(o.orderId)} className="btn-gold !py-1.5">Pay now</button>}
                {o.status === 'Pending' && <button onClick={() => cancel(o.orderId)} className="btn-outline !py-1.5">Cancel order</button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}