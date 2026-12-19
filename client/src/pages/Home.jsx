import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero.jsx';
import ProductCard, { CardSkeleton } from '../components/ProductCard.jsx';
import { api } from '../api.js';
import { ACCESSORY_CATEGORIES, GUITAR_CATEGORIES } from '../constants.js';
import { Star } from '../components/Icons.jsx';

function Row({ title, sub, query, to }) {
  const [items, setItems] = useState(null);
  useEffect(() => {
    let alive = true;
    api(`/products?${query}&limit=4`).then((d) => alive && setItems(d.products)).catch(() => alive && setItems([]));
    return () => { alive = false; };
  }, [query]);
  if (items && !items.length) return null;
  return (
    <section className="container-x mt-20">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div><h2 className="text-3xl font-semibold sm:text-4xl">{title}</h2>{sub && <p className="mt-1 text-walnut/80">{sub}</p>}</div>
        {to && <Link to={to} className="text-sm font-semibold text-walnut underline-offset-4 hover:text-gold hover:underline">See all</Link>}
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        {items ? items.map((p) => <ProductCard key={p._id} p={p} />) : Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
    </section>
  );
}

const REVIEWS = [
  { name: 'Rafiq Ahmed', text: 'My J-45 arrived with the action set perfectly. It sounded better than the shop floor model I tried elsewhere.', stars: 5 },
  { name: 'Nusrat Jahan', text: 'I asked three questions about my first classical guitar and got three thoughtful replies the same day.', stars: 5 },
  { name: 'Tanvir Hasan', text: 'Fast delivery, careful packing, and the strap I ordered is better leather than the photos suggest.', stars: 4 },
];

export default function Home() {
  const [brands, setBrands] = useState([]);
  useEffect(() => { api('/products/meta').then((d) => setBrands(d.brands)).catch(() => {}); }, []);

  return (
    <>
      <Hero />

      <section className="container-x mt-16 grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl bg-beige p-7">
          <h2 className="text-3xl font-semibold">Guitars</h2>
          <div className="mt-4 flex flex-wrap gap-2">{GUITAR_CATEGORIES.map((c) => <Link key={c} to={`/guitars?category=${encodeURIComponent(c)}`} className="rounded-full border border-walnut/30 px-4 py-1.5 text-sm text-walnut transition hover:bg-walnut hover:text-cream">{c}</Link>)}</div>
        </div>
        <div className="rounded-2xl bg-sand/60 p-7">
          <h2 className="text-3xl font-semibold">Accessories</h2>
          <div className="mt-4 flex flex-wrap gap-2">{ACCESSORY_CATEGORIES.map((c) => <Link key={c} to={`/accessories?category=${encodeURIComponent(c)}`} className="rounded-full border border-walnut/30 px-4 py-1.5 text-sm text-walnut transition hover:bg-walnut hover:text-cream">{c}</Link>)}</div>
        </div>
      </section>

      <Row title="Featured guitars" sub="Instruments our luthier would play himself." query="type=guitar&flag=featured" to="/guitars" />
      <Row title="New arrivals" sub="Just unpacked and set up." query="sort=newest" to="/products?sort=newest" />
      <Row title="Best sellers" sub="What players keep coming back for." query="sort=popular" to="/products?sort=popular" />

      <section className="mt-20 bg-espresso py-16 text-cream">
        <div className="container-x grid items-center gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold !text-cream sm:text-4xl">A shop run by people who play</h2>
            <p className="mt-4 max-w-lg text-cream/80">Every guitar is tuned, inspected and set up before it leaves our workshop in Dhaka. We would rather tell you an instrument is not right for you than sell you one you will not pick up again.</p>
            <Link to="/about" className="btn-gold mt-6">Read our story</Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {[['Hand set-up', 'Action, intonation and truss rod checked on every guitar.'], ['Genuine brands', 'Bought from authorised distributors only.'], ['Careful delivery', 'Double-boxed and insured across Bangladesh.'], ['Seven-day returns', 'Unplayed and in original packaging.']].map(([t, d]) => (
              <li key={t} className="rounded-xl border border-cream/15 p-4"><p className="font-display text-xl text-gold-soft">{t}</p><p className="mt-1 text-sm text-cream/75">{d}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <Row title="Popular accessories" sub="The small things that change how a guitar feels." query="type=accessory&sort=popular" to="/accessories" />
      <Row title="Recommended for you" query="flag=recommended" to="/products" />
      <Row title="Special offers" sub="Limited-time prices on selected items." query="flag=offers" to="/products" />

      {brands.length > 0 && (
        <section className="container-x mt-20">
          <h2 className="mb-6 text-center text-3xl font-semibold">Brands we stock</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {brands.map((b) => <Link key={b} to={`/products?brand=${encodeURIComponent(b)}`} className="rounded-full border border-sand bg-white/50 px-6 py-3 font-display text-xl text-walnut transition hover:border-gold hover:text-gold">{b}</Link>)}
          </div>
        </section>
      )}

      <section className="container-x mt-20">
        <h2 className="mb-6 text-3xl font-semibold sm:text-4xl">What our customers say</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="rounded-2xl border border-sand/70 bg-white/60 p-6">
              <div className="flex text-gold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} filled={i < r.stars} />)}</div>
              <blockquote className="mt-3 text-charcoal/85">{r.text}</blockquote>
              <figcaption className="mt-4 font-display text-lg text-walnut">{r.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
