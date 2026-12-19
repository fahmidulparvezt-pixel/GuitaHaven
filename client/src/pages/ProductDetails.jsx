import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumb from '../components/Breadcrumb.jsx';
import ProductImage from '../components/ProductImage.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { Heart, Star } from '../components/Icons.jsx';
import { useStore } from '../context/Store.jsx';
import { api, money } from '../api.js';

const Stars = ({ value }) => <span className="flex text-gold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} filled={i < Math.round(value)} />)}</span>;

export default function ProductDetails() {
  const { id } = useParams();
  const { user, addToCart, toggleWishlist, wished, toast } = useStore();
  const [state, setState] = useState({ loading: true });
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('description');
  const [review, setReview] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    setState({ loading: true }); setImg(0); setQty(1); setTab('description');
    api(`/products/${id}`).then((d) => setState({ ...d })).catch((e) => setState({ error: e.message }));
  }, [id]);

  if (state.loading) return <div className="container-x grid gap-10 py-10 md:grid-cols-2"><div className="skeleton aspect-square rounded-2xl" /><div className="space-y-4"><div className="skeleton h-8 w-3/4 rounded" /><div className="skeleton h-5 w-1/3 rounded" /><div className="skeleton h-32 rounded" /></div></div>;
  if (state.error) return <div className="container-x py-24 text-center"><h1 className="text-3xl">Product not found</h1><p className="mt-2 text-walnut/70">{state.error}</p><Link to="/products" className="btn-primary mt-6">Browse all products</Link></div>;

  const { product: p, related } = state;
  const out = p.stock < 1;
  const specs = Object.entries(p.specs || {});
  const images = p.images?.length ? p.images : [null];

  const submitReview = async (e) => {
    e.preventDefault();
    try { const d = await api(`/products/${p._id}/reviews`, { method: 'POST', body: review }); setState({ ...state, product: d.product }); setReview({ rating: 5, comment: '' }); toast('Thanks, your review is live'); }
    catch (err) { toast(err.message, 'error'); }
  };

  const tabs = ['description', 'specifications', 'delivery', 'returns', 'reviews'];
  return (
    <div className="container-x py-8">
      <Breadcrumb items={[{ label: p.type === 'guitar' ? 'Guitars' : 'Accessories', to: p.type === 'guitar' ? '/guitars' : '/accessories' }, { label: p.category, to: `/${p.type === 'guitar' ? 'guitars' : 'accessories'}?category=${encodeURIComponent(p.category)}` }, { label: p.name }]} />
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <ProductImage product={p} src={images[img]} className="aspect-square w-full rounded-2xl" />
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((s, i) => <button key={i} onClick={() => setImg(i)} aria-label={`Image ${i + 1}`} className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${i === img ? 'border-gold' : 'border-transparent'}`}><ProductImage product={p} src={s} className="h-full w-full" /></button>)}
            </div>
          )}
        </div>
        <div>
          <p className="text-sm text-walnut/70">{p.brand} · {p.category}</p>
          <h1 className="mt-1 text-4xl font-semibold leading-tight">{p.name}</h1>
          <div className="mt-2 flex items-center gap-2 text-sm text-walnut/70"><Stars value={p.rating} />{p.numReviews ? `${p.rating.toFixed(1)} (${p.numReviews} reviews)` : 'No reviews yet'}</div>
          <p className="mt-4 text-3xl font-semibold text-walnut">{money(p.salePrice)}{p.offerPercent > 0 && <span className="ml-3 text-base font-normal text-walnut/50 line-through">{money(p.price)}</span>}</p>
          <p className={`mt-2 text-sm font-medium ${out ? 'text-red-700' : p.stock <= 5 ? 'text-gold' : 'text-green-800'}`}>{out ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left in stock` : `In stock (${p.stock} available)`}</p>
          <dl className="mt-5 space-y-2 text-sm">
            {p.material && <div className="flex gap-3"><dt className="w-24 shrink-0 font-semibold text-walnut">Material</dt><dd>{p.material}</dd></div>}
            {p.quality && <div className="flex gap-3"><dt className="w-24 shrink-0 font-semibold text-walnut">Build quality</dt><dd>{p.quality}</dd></div>}
          </dl>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-sand bg-white/60">
              <button aria-label="Decrease quantity" className="h-10 w-10 text-lg" onClick={() => setQty(Math.max(1, qty - 1))} disabled={out}>−</button>
              <span className="w-8 text-center font-medium" aria-live="polite">{qty}</span>
              <button aria-label="Increase quantity" className="h-10 w-10 text-lg" onClick={() => setQty(Math.min(p.stock, qty + 1))} disabled={out || qty >= p.stock}>+</button>
            </div>
            <button className="btn-primary !px-8 !py-3" disabled={out} onClick={() => addToCart(p._id, qty)}>Add to cart</button>
            <button onClick={() => toggleWishlist(p._id)} aria-pressed={wished(p._id)} className={`btn-outline !py-3 ${wished(p._id) ? '!border-red-700 !text-red-700' : ''}`}><Heart filled={wished(p._id)} className="h-4 w-4" />{wished(p._id) ? 'Saved' : 'Add to wishlist'}</button>
          </div>
        </div>
      </div>

      <section className="mt-14">
        <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-sand">
          {tabs.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold capitalize ${tab === t ? 'border-gold text-espresso' : 'border-transparent text-walnut/70 hover:text-espresso'}`}>{t === 'reviews' ? `Reviews (${p.numReviews})` : t}</button>)}
        </div>
        <div className="max-w-3xl py-6">
          {tab === 'description' && <p className="leading-relaxed text-charcoal/90">{p.description || 'No description yet.'}</p>}
          {tab === 'specifications' && (specs.length ? <table className="w-full text-sm"><tbody>{specs.map(([k, v]) => <tr key={k} className="border-b border-sand/70"><th className="w-1/3 py-2.5 pr-4 text-left font-semibold text-walnut">{k}</th><td>{v}</td></tr>)}</tbody></table> : <p>No specifications listed.</p>)}
          {tab === 'delivery' && <p className="leading-relaxed">Delivery inside Dhaka takes 1–2 working days and 3–5 days elsewhere in Bangladesh. Orders above ৳50,000 ship free; smaller orders pay a ৳120 delivery charge. You can follow your order status from your account page.</p>}
          {tab === 'returns' && <p className="leading-relaxed">Return unplayed items in original packaging within 7 days of delivery for an exchange or refund. Strings and picks are not returnable once opened. See our <Link to="/returns" className="text-gold underline">full return policy</Link>.</p>}
          {tab === 'reviews' && (
            <div className="space-y-6">
              {p.reviews?.length ? p.reviews.map((r) => <div key={r._id} className="border-b border-sand/70 pb-4"><div className="flex items-center gap-3"><Stars value={r.rating} /><span className="font-semibold text-walnut">{r.name}</span></div><p className="mt-2">{r.comment}</p></div>) : <p>No reviews yet. Be the first to share how it plays.</p>}
              {user ? (
                <form onSubmit={submitReview} className="space-y-3 rounded-xl bg-beige/60 p-5">
                  <p className="font-display text-xl">Write a review</p>
                  <select aria-label="Rating" className="input !w-40" value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select>
                  <textarea aria-label="Your review" required rows="3" className="input" placeholder="How does it sound and feel?" value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
                  <button className="btn-primary">Post review</button>
                </form>
              ) : <p><Link to="/login" className="text-gold underline">Log in</Link> to write a review.</p>}
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-5 text-3xl font-semibold">Related products</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">{related.map((r) => <ProductCard key={r._id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
