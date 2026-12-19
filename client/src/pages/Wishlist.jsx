import { Link } from 'react-router-dom';
import { useStore } from '../context/Store.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { Heart, Trash } from '../components/Icons.jsx';
import { money } from '../api.js';

export default function Wishlist() {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  if (!wishlist.length)
    return (
      <div className="container-x py-24 text-center">
        <Heart className="mx-auto h-12 w-12 text-gold" />
        <h1 className="mt-4 text-4xl font-semibold">Your wishlist is empty</h1>
        <p className="mt-2 text-walnut/70">Tap the heart on any guitar or accessory to save it here.</p>
        <Link to="/guitars" className="btn-primary mt-6">Browse guitars</Link>
      </div>
    );
  return (
    <div className="container-x py-10">
      <h1 className="mb-6 text-4xl font-semibold">Wishlist ({wishlist.length})</h1>
      <ul className="space-y-4">
        {wishlist.map((p) => (
          <li key={p._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-sand/70 bg-white/60 p-4">
            <Link to={`/product/${p._id}`}><ProductImage product={p} className="h-24 w-24 rounded-xl" /></Link>
            <div className="min-w-0 flex-1">
              <Link to={`/product/${p._id}`} className="font-display text-xl font-semibold hover:text-gold">{p.name}</Link>
              <p className="text-sm text-walnut/70">{p.brand} · {p.category}</p>
              <p className="mt-1 font-semibold text-walnut">{money(p.salePrice)} <span className={`ml-2 text-xs font-medium ${p.stock < 1 ? 'text-red-700' : 'text-green-800'}`}>{p.stock < 1 ? 'Out of stock' : 'In stock'}</span></p>
            </div>
            <div className="flex gap-2">
              <button className="btn-primary" disabled={p.stock < 1} onClick={() => addToCart(p._id, 1)}>Add to cart</button>
              <button className="btn-outline !px-3" aria-label={`Remove ${p.name} from wishlist`} onClick={() => toggleWishlist(p._id)}><Trash className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
