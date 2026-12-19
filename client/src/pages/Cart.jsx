import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/Store.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { Cart as CartIcon, Trash } from '../components/Icons.jsx';
import { money } from '../api.js';
import { DELIVERY_CHARGE, FREE_DELIVERY_OVER } from '../constants.js';

export default function CartPage() {
  const { cart, cartTotal, setCartQty, removeFromCart } = useStore();
  const nav = useNavigate();
  if (!cart.length)
    return (
      <div className="container-x py-24 text-center">
        <CartIcon className="mx-auto h-12 w-12 text-gold" />
        <h1 className="mt-4 text-4xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-walnut/70">Find a guitar or a pack of strings to get started.</p>
        <Link to="/products" className="btn-primary mt-6">Start shopping</Link>
      </div>
    );
  const delivery = cartTotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_CHARGE;
  const blocked = cart.some((c) => c.product.stock < 1 || c.qty > c.product.stock);
  return (
    <div className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_22rem]">
      <div>
        <h1 className="mb-6 text-4xl font-semibold">Shopping cart</h1>
        <ul className="space-y-4">
          {cart.map(({ product: p, qty }) => (
            <li key={p._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-sand/70 bg-white/60 p-4">
              <Link to={`/product/${p._id}`}><ProductImage product={p} className="h-24 w-24 rounded-xl" /></Link>
              <div className="min-w-0 flex-1">
                <Link to={`/product/${p._id}`} className="font-display text-xl font-semibold hover:text-gold">{p.name}</Link>
                <p className="text-sm text-walnut/70">{money(p.salePrice)} each</p>
                <p className={`text-xs font-medium ${p.stock < 1 ? 'text-red-700' : p.stock <= 5 ? 'text-gold' : 'text-green-800'}`}>{p.stock < 1 ? 'Out of stock, remove to continue' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock'}</p>
              </div>
              <div className="flex items-center rounded-full border border-sand">
                <button aria-label="Decrease quantity" className="h-9 w-9" disabled={qty <= 1} onClick={() => setCartQty(p._id, qty - 1)}>−</button>
                <span className="w-7 text-center text-sm font-medium">{qty}</span>
                <button aria-label="Increase quantity" className="h-9 w-9" disabled={qty >= p.stock} onClick={() => setCartQty(p._id, qty + 1)}>+</button>
              </div>
              <p className="w-24 text-right font-semibold text-walnut">{money(p.salePrice * qty)}</p>
              <button aria-label={`Remove ${p.name}`} className="text-walnut/60 hover:text-red-700" onClick={() => removeFromCart(p._id)}><Trash /></button>
            </li>
          ))}
        </ul>
      </div>
      <aside className="h-fit rounded-2xl bg-beige/70 p-6 lg:sticky lg:top-24">
        <h2 className="text-2xl font-semibold">Order total</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(cartTotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{delivery ? money(delivery) : 'Free'}</dd></div>
          <div className="flex justify-between border-t border-sand pt-3 text-lg font-semibold text-espresso"><dt>Total</dt><dd>{money(cartTotal + delivery)}</dd></div>
        </dl>
        {delivery > 0 && <p className="mt-3 text-xs text-walnut/70">Add {money(FREE_DELIVERY_OVER - cartTotal)} more for free delivery.</p>}
        <button className="btn-primary mt-5 w-full !py-3" disabled={blocked} onClick={() => nav('/checkout')}>Proceed to checkout</button>
        {blocked && <p className="mt-2 text-xs text-red-800">Adjust items that are out of stock before checking out.</p>}
      </aside>
    </div>
  );
}
