import { Link } from 'react-router-dom';
import { Heart } from './Icons.jsx';
import { useStore } from '../context/Store.jsx';
import { money } from '../api.js';
import ProductImage from './ProductImage.jsx';

export default function ProductCard({ p }) {
  const { toggleWishlist, wished } = useStore();
  const liked = wished(p._id);
  const out = p.stock < 1;
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-sand/70 bg-white/60 transition hover:border-gold hover:shadow-warm">
      <button onClick={() => toggleWishlist(p._id)} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={liked}
        className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-cream/90 shadow transition hover:scale-105 ${liked ? 'text-red-700' : 'text-walnut'}`}>
        <Heart filled={liked} />
      </button>
      {p.offerPercent > 0 && <span className="absolute left-3 top-3 z-10 rounded-full bg-gold px-2.5 py-1 text-xs font-semibold text-espresso">{p.offerPercent}% off</span>}
      <Link to={`/product/${p._id}`} className="block">
        <ProductImage product={p} className="aspect-[4/5] w-full" />
        <div className="space-y-1 p-4">
          <p className="text-xs text-walnut/70">{p.brand} · {p.category}</p>
          <h3 className="line-clamp-2 min-h-[2.8rem] font-display text-xl font-semibold leading-snug">{p.name}</h3>
          <div className="flex items-end justify-between pt-1">
            <p className="font-semibold text-walnut">
              {money(p.salePrice)}
              {p.offerPercent > 0 && <span className="ml-2 text-xs font-normal text-walnut/50 line-through">{money(p.price)}</span>}
            </p>
            <span className={`text-xs font-medium ${out ? 'text-red-700' : p.stock <= 5 ? 'text-gold' : 'text-green-800'}`}>
              {out ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock'}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-sand/70">
      <div className="skeleton aspect-[4/5] w-full" />
      <div className="space-y-2 p-4"><div className="skeleton h-3 w-1/2 rounded" /><div className="skeleton h-5 w-4/5 rounded" /><div className="skeleton h-4 w-1/3 rounded" /></div>
    </div>
  );
}
