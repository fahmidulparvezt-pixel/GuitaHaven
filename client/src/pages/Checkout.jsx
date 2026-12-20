import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/Store.jsx';
import { api, money } from '../api.js';
import { DELIVERY_CHARGE, FREE_DELIVERY_OVER } from '../constants.js';

export default function Checkout() {
  const { user, cart, cartTotal, setCart, toast } = useStore();
  const nav = useNavigate();
  const [f, setF] = useState({ fullName: user.name, phone: user.phone || '', email: user.email, address: user.address || '', city: user.city || '', instructions: '' });
  const [pay, setPay] = useState('COD');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!cart.length && !busy) nav('/cart', { replace: true }); }, [cart.length, busy, nav]);

  const delivery = cartTotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_CHARGE;
  const validate = () => {
    const e = {};
    if (!f.fullName.trim()) e.fullName = 'Enter your full name';
    if (!/^[+\d][\d\s-]{6,}$/.test(f.phone)) e.phone = 'Enter a valid phone number';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Enter a valid email address';
    if (f.address.trim().length < 8) e.address = 'Enter your complete delivery address';
    if (!f.city.trim()) e.city = 'Enter your city or area';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return toast('Please fix the highlighted fields', 'error');
    setBusy(true);
    try {
      const { order } = await api('/orders', { method: 'POST', body: { customer: f, paymentMethod: pay } });
      setCart([]);
      if (pay === 'Online') {
        try {
          const { url } = await api('/payments/checkout-session', { method: 'POST', body: { orderId: order.orderId } });
          window.location.href = url; // Stripe's secure payment page
          return;
        } catch (e) {
          toast(`${e.message}. You can pay from your order page.`, 'error');
        }
      }
      nav(`/order/${order.orderId}`, { replace: true });
    } catch (e) { toast(e.message, 'error'); setBusy(false); }
  };

  const field = (name, label, props = {}) => (
    <div className={props.wide ? 'sm:col-span-2' : ''}>
      <label className="label" htmlFor={name}>{label}</label>
      {props.area ? <textarea id={name} rows="3" className="input" value={f[name]} onChange={(e) => setF({ ...f, [name]: e.target.value })} />
        : <input id={name} className="input" type={props.type || 'text'} value={f[name]} onChange={(e) => setF({ ...f, [name]: e.target.value })} aria-invalid={!!errors[name]} />}
      {errors[name] && <p className="mt-1 text-xs text-red-800">{errors[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-8">
        <h1 className="text-4xl font-semibold">Checkout</h1>
        <section className="rounded-2xl border border-sand/70 bg-white/60 p-6">
          <h2 className="mb-4 text-2xl font-semibold">Delivery details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {field('fullName', 'Full name')}{field('phone', 'Phone number', { type: 'tel' })}
            {field('email', 'Email address', { type: 'email' })}{field('city', 'City / area')}
            {field('address', 'Complete delivery address', { wide: true, area: true })}
            {field('instructions', 'Delivery instructions (optional)', { wide: true, area: true })}
          </div>
        </section>
        <section className="rounded-2xl border border-sand/70 bg-white/60 p-6">
          <h2 className="mb-4 text-2xl font-semibold">Payment method</h2>
          <div className="space-y-3">
            {[['COD', 'Cash on delivery', 'Pay the courier when your order arrives.'], ['Online', 'Pay online by card', 'You will be taken to Stripe to pay securely. Your order is confirmed once the payment succeeds.']].map(([v, t, d]) => (
              <label key={v} className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${pay === v ? 'border-gold bg-beige/50' : 'border-sand'}`}>
                <input type="radio" name="pay" className="mt-1 accent-walnut" checked={pay === v} onChange={() => setPay(v)} />
                <span><span className="block font-semibold text-espresso">{t}</span><span className="text-sm text-walnut/80">{d}</span></span>
              </label>
            ))}
          </div>
        </section>
      </div>
      <aside className="h-fit rounded-2xl bg-beige/70 p-6 lg:sticky lg:top-24">
        <h2 className="text-2xl font-semibold">Order summary</h2>
        <ul className="mt-4 divide-y divide-sand text-sm">
          {cart.map(({ product: p, qty }) => <li key={p._id} className="flex justify-between gap-3 py-2"><span>{p.name} <span className="text-walnut/60">× {qty}</span><span className="block text-xs text-walnut/60">{money(p.salePrice)} each</span></span><span className="font-medium">{money(p.salePrice * qty)}</span></li>)}
        </ul>
        <dl className="mt-3 space-y-2 border-t border-sand pt-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(cartTotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{delivery ? money(delivery) : 'Free'}</dd></div>
          <div className="flex justify-between"><dt>Payment</dt><dd>{pay === 'COD' ? 'Cash on delivery' : 'Card (Stripe)'}</dd></div>
          <div className="flex justify-between border-t border-sand pt-3 text-lg font-semibold text-espresso"><dt>Total</dt><dd>{money(cartTotal + delivery)}</dd></div>
        </dl>
        <button className="btn-primary mt-5 w-full !py-3" disabled={busy}>{busy ? 'Please wait…' : pay === 'Online' ? 'Place order and pay' : 'Place order'}</button>
        <Link to="/cart" className="mt-3 block text-center text-sm text-walnut underline">Back to cart</Link>
      </aside>
    </form>
  );
}