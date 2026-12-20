import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, money } from '../api.js';
import { Check } from '../components/Icons.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { useStore } from '../context/Store.jsx';

export default function OrderConfirmation() {
  const { orderId } = useParams();
  const [sp, setSp] = useSearchParams();
  const { toast } = useStore();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);
  const sessionId = sp.get('session_id');
  const cancelled = sp.get('payment') === 'cancelled';

  const load = useCallback(async () => {
    try {
      if (sessionId) {
        // Back from Stripe: confirm the payment with Stripe on the server, never trust the URL alone
        const d = await api(`/payments/verify?session_id=${encodeURIComponent(sessionId)}`);
        setOrder(d.order);
        toast(d.paid ? 'Payment received. Thank you!' : 'We have not received the payment yet', d.paid ? 'success' : 'error');
        setSp({}, { replace: true });
      } else {
        setOrder((await api(`/orders/${orderId}`)).order);
      }
    } catch (e) {
      try { setOrder((await api(`/orders/${orderId}`)).order); } catch { setError(e.message); }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, sessionId]);

  useEffect(() => { load(); }, [load]);

  const payNow = async () => {
    setPaying(true);
    try {
      const { url } = await api('/payments/checkout-session', { method: 'POST', body: { orderId } });
      window.location.href = url;
    } catch (e) { toast(e.message, 'error'); setPaying(false); }
  };

  if (error) return <div className="container-x py-24 text-center"><h1 className="text-3xl">We could not find that order</h1><p className="mt-2 text-walnut/70">{error}</p><Link to="/account?tab=orders" className="btn-primary mt-6">View my orders</Link></div>;
  if (!order) return <div className="container-x py-24 text-center text-walnut">Loading order…</div>;

  const needsPayment = order.paymentMethod === 'Online' && order.paymentStatus !== 'Paid' && order.status !== 'Cancelled';
  return (
    <div className="container-x max-w-3xl py-12">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold text-espresso"><Check className="h-7 w-7" /></span>
        <h1 className="mt-4 text-4xl font-semibold">{needsPayment ? 'Your order is saved' : 'Thank you, your order is in'}</h1>
        <p className="mt-2 text-walnut/80">Order <strong className="text-espresso">{order.orderId}</strong>. A confirmation will be sent to {order.customer.email}.</p>
      </div>

      {needsPayment && (
        <div className="mt-6 rounded-2xl border border-gold bg-beige/60 p-5 text-center">
          <p className="font-semibold text-espresso">{cancelled ? 'Payment was cancelled' : 'Payment is pending'}</p>
          <p className="mt-1 text-sm text-walnut/80">Your items are reserved. Complete the payment to confirm this order.</p>
          <button onClick={payNow} disabled={paying} className="btn-gold mt-4">{paying ? 'Opening Stripe…' : `Pay ${money(order.total)} now`}</button>
        </div>
      )}

      <div className="mt-8 grid gap-4 rounded-2xl border border-sand/70 bg-white/60 p-6 text-sm sm:grid-cols-3">
        <div><p className="text-walnut/60">Order status</p><p className="font-semibold">{order.status}</p></div>
        <div><p className="text-walnut/60">Payment</p><p className="font-semibold">{order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Card (Stripe)'} · {order.paymentStatus}</p></div>
        <div><p className="text-walnut/60">Deliver to</p><p className="font-semibold">{order.customer.fullName}</p><p>{order.customer.address}, {order.customer.city}</p></div>
      </div>
      <ul className="mt-6 divide-y divide-sand rounded-2xl border border-sand/70 bg-white/60">
        {order.items.map((i) => <li key={i.product} className="flex items-center gap-4 p-4"><ProductImage src={i.image} product={{ name: i.name }} className="h-16 w-16 rounded-lg" /><span className="flex-1">{i.name} <span className="text-walnut/60">× {i.qty}</span></span><span className="font-semibold">{money(i.price * i.qty)}</span></li>)}
      </ul>
      <dl className="ml-auto mt-4 max-w-xs space-y-1 text-sm">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(order.itemsTotal)}</dd></div>
        <div className="flex justify-between"><dt>Delivery</dt><dd>{order.deliveryCharge ? money(order.deliveryCharge) : 'Free'}</dd></div>
        <div className="flex justify-between border-t border-sand pt-2 text-lg font-semibold"><dt>Total</dt><dd>{money(order.total)}</dd></div>
      </dl>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/account?tab=orders" className="btn-primary">Track my orders</Link><Link to="/products" className="btn-outline">Keep shopping</Link></div>
    </div>
  );
}