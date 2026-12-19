import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard, { CardSkeleton } from '../components/ProductCard.jsx';
import Breadcrumb from '../components/Breadcrumb.jsx';
import { api } from '../api.js';
import { ACCESSORY_CATEGORIES, GUITAR_CATEGORIES } from '../constants.js';

const TITLES = { guitar: 'Guitars', accessory: 'Accessories' };

export default function Products({ type }) {
  const [sp, setSp] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [meta, setMeta] = useState({ brands: [] });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [price, setPrice] = useState({ min: sp.get('minPrice') || '', max: sp.get('maxPrice') || '' });

  const get = (k, d = '') => sp.get(k) || d;
  const activeType = type || get('type');
  const categories = activeType === 'guitar' ? GUITAR_CATEGORIES : activeType === 'accessory' ? ACCESSORY_CATEGORIES : [...GUITAR_CATEGORIES, ...ACCESSORY_CATEGORIES];

  const set = (patch) => {
    const next = new URLSearchParams(sp);
    Object.entries({ page: '1', ...patch }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setSp(next);
  };

  useEffect(() => {
    api(`/products/meta${activeType ? `?type=${activeType}` : ''}`).then(setMeta).catch(() => {});
  }, [activeType]);

  const key = sp.toString() + activeType;
  useEffect(() => {
    setData(null); setError('');
    const q = new URLSearchParams(sp);
    if (activeType) q.set('type', activeType);
    q.set('limit', '12');
    api(`/products?${q}`).then(setData).catch((e) => setError(e.message));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const clear = () => { setPrice({ min: '', max: '' }); setSp(type ? {} : {}); };
  const search = get('search');
  const title = search ? `Results for “${search}”` : get('category') || TITLES[activeType] || 'All products';

  const filters = (
    <div className="space-y-5">
      {!type && (
        <div><label className="label" htmlFor="f-type">Product type</label>
          <select id="f-type" className="input" value={get('type')} onChange={(e) => set({ type: e.target.value, category: '' })}>
            <option value="">Guitars and accessories</option><option value="guitar">Guitars</option><option value="accessory">Accessories</option>
          </select></div>
      )}
      <div><label className="label" htmlFor="f-cat">Category</label>
        <select id="f-cat" className="input" value={get('category')} onChange={(e) => set({ category: e.target.value })}>
          <option value="">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}
        </select></div>
      <div><label className="label" htmlFor="f-brand">Brand</label>
        <select id="f-brand" className="input" value={get('brand')} onChange={(e) => set({ brand: e.target.value })}>
          <option value="">All brands</option>{meta.brands.map((b) => <option key={b}>{b}</option>)}
        </select></div>
      <div><span className="label">Price (৳)</span>
        <div className="flex gap-2">
          <input aria-label="Minimum price" className="input" type="number" min="0" placeholder="Min" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} />
          <input aria-label="Maximum price" className="input" type="number" min="0" placeholder="Max" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} />
        </div>
        <button className="btn-outline mt-2 w-full !py-1.5" onClick={() => set({ minPrice: price.min, maxPrice: price.max })}>Apply price</button></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-walnut" checked={get('inStock') === 'true'} onChange={(e) => set({ inStock: e.target.checked ? 'true' : '' })} /> In stock only</label>
      <button onClick={clear} className="text-sm font-medium text-walnut underline underline-offset-4 hover:text-gold">Clear all filters</button>
    </div>
  );

  const page = Number(get('page', 1));
  return (
    <div className="container-x py-8">
      <Breadcrumb items={[{ label: TITLES[activeType] || 'All products', to: type ? `/${type === 'guitar' ? 'guitars' : 'accessories'}` : '/products' }, ...(get('category') ? [{ label: get('category') }] : [])]} />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-4xl font-semibold">{title}</h1>{data && <p className="mt-1 text-sm text-walnut/70">{data.total} {data.total === 1 ? 'product' : 'products'}</p>}</div>
        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={(e) => { e.preventDefault(); set({ search: new FormData(e.target).get('q').trim() }); }}>
            <label className="sr-only" htmlFor="q">Search products</label>
            <input id="q" name="q" key={search} defaultValue={search} placeholder="Search products" className="input !w-52" />
          </form>
          <label className="sr-only" htmlFor="sort">Sort by</label>
          <select id="sort" className="input !w-48" value={get('sort', 'newest')} onChange={(e) => set({ sort: e.target.value })}>
            <option value="newest">Newest arrivals</option><option value="popular">Most popular</option>
            <option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option>
          </select>
          <button className="btn-outline lg:hidden" onClick={() => setFiltersOpen(!filtersOpen)} aria-expanded={filtersOpen}>Filters</button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className={`${filtersOpen ? 'block' : 'hidden'} h-fit rounded-2xl border border-sand/70 bg-white/50 p-5 lg:sticky lg:top-24 lg:block`}>{filters}</aside>
        <div>
          {error && <div className="rounded-xl bg-red-100 p-4 text-red-900">{error}</div>}
          {!error && !data && <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}</div>}
          {data && !data.products.length && (
            <div className="rounded-2xl border border-dashed border-sand py-16 text-center">
              <p className="font-display text-2xl">No products match these filters</p>
              <p className="mt-1 text-walnut/70">Try removing a filter or searching for something broader.</p>
              <button className="btn-primary mt-5" onClick={clear}>Clear filters</button>
            </div>
          )}
          {data && data.products.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">{data.products.map((p) => <ProductCard key={p._id} p={p} />)}</div>
              {data.pages > 1 && (
                <nav className="mt-10 flex flex-wrap justify-center gap-2" aria-label="Pagination">
                  <button className="btn-outline !px-4 !py-1.5" disabled={page <= 1} onClick={() => set({ page: String(page - 1) })}>Previous</button>
                  {Array.from({ length: data.pages }).map((_, i) => (
                    <button key={i} onClick={() => set({ page: String(i + 1) })} aria-current={page === i + 1} className={`h-9 w-9 rounded-full text-sm font-medium ${page === i + 1 ? 'bg-espresso text-cream' : 'border border-sand hover:border-gold'}`}>{i + 1}</button>
                  ))}
                  <button className="btn-outline !px-4 !py-1.5" disabled={page >= data.pages} onClick={() => set({ page: String(page + 1) })}>Next</button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
