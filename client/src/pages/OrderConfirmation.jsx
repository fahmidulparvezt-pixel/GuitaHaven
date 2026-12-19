import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, money } from '../api.js';
import { Check } from '../components/Icons.jsx';
import ProductImage from '../components/ProductImage.jsx';

export default function OrderConfirmation() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api(`/orders/${orderId}`).then((d) => setOrder(d.order)).catch((e) => setError(e.message)); }, [orderId]);

  if (error) return <div className="container-x py-24 text-center"><h1 className="text-3xl">We could not find that order</h1><p className="mt-2 text-walnut/70">{error}</p><Link to="/account?tab=orders" className="btn-primary mt-6">View my orders</Link></div>;
  if (!order) return <div className="container-x py-24 text-center text-walnut">Loading order…</div>;
  return (
    <div className="container-x max-w-3xl py-12">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold text-espresso"><Check className="h-7 w-7" /></span>
        <h1 className="mt-4 text-4xl font-semibold">Thank you, your order is in</h1>
        <p className="mt-2 text-walnut/80">Order <strong className="text-espresso">{order.orderId}</strong>. A confirmation will be sent to {order.customer.email}.</p>
      </div>
      <div className="mt-8 grid gap-4 rounded-2xl border border-sand/70 bg-white/60 p-6 sm:grid-cols-3 text-sm">
        <div><p className="text-walnut/60">Order status</p><p className="font-semibold">{order.status}</p></div>
        <div><p className="text-walnut/60">Payment</p><p className="font-semibold">{order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Online'} · {order.paymentStatus}</p></div>
        <div><p className="text-walnut/60">Deliver to</p><p className="font-semibold">{order.customer.fullName}</p><p>{order.customer.address}, {order.customer.city}</p></div>
      </div>
      <ul className="mt-6 divide-y divide-sand rounded-2xl border border-sand/70 bg-white/60">
        {order.items.map((i) => <li key={i.product} className="flex items-center gap-4 p-4"><ProductImage src={i.image} product={{ name: i.name }} className="h-16 w-16 rounded-lg" /><span className="flex-1">{i.name} <span className="text-walnut/60">× {i.qty}</span></span><span className="font-semibold">{money(i.price * i.qty)}</span></li>)}
      </ul>
      <dl className="mt-4 ml-auto max-w-xs space-y-1 text-sm">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(order.itemsTotal)}</dd></div>
        <div className="flex justify-between"><dt>Delivery</dt><dd>{order.deliveryCharge ? money(order.deliveryCharge) : 'Free'}</dd></div>
        <div className="flex justify-between border-t border-sand pt-2 text-lg font-semibold"><dt>Total</dt><dd>{money(order.total)}</dd></div>
      </dl>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/account?tab=orders" className="btn-primary">Track my orders</Link><Link to="/products" className="btn-outline">Keep shopping</Link></div>
    </div>
  );
}
