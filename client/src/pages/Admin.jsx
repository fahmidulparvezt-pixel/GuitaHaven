import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/Store.jsx';
import { api, money } from '../api.js';
import { ACCESSORY_CATEGORIES, GUITAR_CATEGORIES, ORDER_STATUSES, PAYMENT_STATUSES } from '../constants.js';
import { Pill } from './Account.jsx';
import ProductImage from '../components/ProductImage.jsx';

const empty = { name: '', brand: '', type: 'guitar', category: GUITAR_CATEGORIES[0], price: '', offerPercent: 0, stock: '', description: '', material: '', quality: '', featured: false, recommended: false, imageUrls: '', specs: [{ k: '', v: '' }] };

function ProductForm({ initial, onClose, onSaved }) {
  const { toast } = useStore();
  const editing = !!initial?._id;
  const [f, setF] = useState(() => initial ? { ...empty, ...initial, imageUrls: '', specs: Object.entries(initial.specs || {}).map(([k, v]) => ({ k, v })).concat({ k: '', v: '' }) } : empty);
  const [files, setFiles] = useState([]);
  const [existing, setExisting] = useState(initial?.images || []);
  const [busy, setBusy] = useState(false);
  const cats = f.type === 'guitar' ? GUITAR_CATEGORIES : ACCESSORY_CATEGORIES;
  const up = (k, v) => setF((s) => ({ ...s, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim() || !f.brand.trim() || f.price === '' || f.stock === '') return toast('Name, brand, price and stock are required', 'error');
    const fd = new FormData();
    ['name', 'brand', 'type', 'category', 'price', 'offerPercent', 'stock', 'description', 'material', 'quality', 'featured', 'recommended', 'imageUrls'].forEach((k) => fd.append(k, f[k]));
    fd.append('specs', JSON.stringify(Object.fromEntries(f.specs.filter((s) => s.k.trim()).map((s) => [s.k.trim(), s.v]))));
    if (editing) fd.append('existingImages', existing.join(','));
    files.forEach((x) => fd.append('images', x));
    setBusy(true);
    try { await api(editing ? `/admin/products/${initial._id}` : '/admin/products', { method: editing ? 'PUT' : 'POST', body: fd }); toast(editing ? 'Product updated' : 'Product added'); onSaved(); }
    catch (err) { toast(err.message, 'error'); setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-charcoal/60 p-4">
      <form onSubmit={submit} className="my-6 w-full max-w-3xl space-y-4 rounded-2xl bg-cream p-6">
        <div className="flex items-center justify-between"><h2 className="text-3xl font-semibold">{editing ? 'Edit product' : 'Add product'}</h2><button type="button" onClick={onClose} className="text-sm underline">Close</button></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Name</label><input className="input" value={f.name} onChange={(e) => up('name', e.target.value)} /></div>
          <div><label className="label">Brand</label><input className="input" value={f.brand} onChange={(e) => up('brand', e.target.value)} /></div>
          <div><label className="label">Type</label><select className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value, category: (e.target.value === 'guitar' ? GUITAR_CATEGORIES : ACCESSORY_CATEGORIES)[0] })}><option value="guitar">Guitar</option><option value="accessory">Accessory</option></select></div>
          <div><label className="label">Category</label><select className="input" value={f.category} onChange={(e) => up('category', e.target.value)}>{cats.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="label">Price (৳)</label><input type="number" min="0" className="input" value={f.price} onChange={(e) => up('price', e.target.value)} /></div>
          <div><label className="label">Discount (%)</label><input type="number" min="0" max="90" className="input" value={f.offerPercent} onChange={(e) => up('offerPercent', e.target.value)} /></div>
          <div><label className="label">Stock quantity</label><input type="number" min="0" className="input" value={f.stock} onChange={(e) => up('stock', e.target.value)} /></div>
          <div className="flex items-end gap-5 pb-2 text-sm"><label className="flex gap-2"><input type="checkbox" className="accent-walnut" checked={f.featured} onChange={(e) => up('featured', e.target.checked)} />Featured</label><label className="flex gap-2"><input type="checkbox" className="accent-walnut" checked={f.recommended} onChange={(e) => up('recommended', e.target.checked)} />Recommended</label></div>
          <div className="sm:col-span-2"><label className="label">Description</label><textarea rows="3" className="input" value={f.description} onChange={(e) => up('description', e.target.value)} /></div>
          <div><label className="label">Material</label><input className="input" value={f.material} onChange={(e) => up('material', e.target.value)} /></div>
          <div><label className="label">Build quality</label><input className="input" value={f.quality} onChange={(e) => up('quality', e.target.value)} /></div>
        </div>
        <div>
          <p className="label">Specifications</p>
          {f.specs.map((s, i) => (
            <div key={i} className="mb-2 flex gap-2">
              <input aria-label="Spec name" placeholder="e.g. Body material" className="input" value={s.k} onChange={(e) => up('specs', f.specs.map((x, j) => j === i ? { ...x, k: e.target.value } : x))} />
              <input aria-label="Spec value" placeholder="e.g. Mahogany" className="input" value={s.v} onChange={(e) => up('specs', f.specs.map((x, j) => j === i ? { ...x, v: e.target.value } : x))} />
            </div>
          ))}
          <button type="button" className="text-sm underline" onClick={() => up('specs', [...f.specs, { k: '', v: '' }])}>Add specification</button>
        </div>
        <div>
          <p className="label">Images</p>
          {existing.length > 0 && <div className="mb-2 flex flex-wrap gap-2">{existing.map((s) => <div key={s} className="relative"><ProductImage product={f} src={s} className="h-16 w-16 rounded-lg" /><button type="button" aria-label="Remove image" onClick={() => setExisting(existing.filter((x) => x !== s))} className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-red-800 text-xs text-cream">×</button></div>)}</div>}
          <input type="file" accept="image/*" multiple onChange={(e) => setFiles([...e.target.files])} className="block text-sm" />
          <textarea rows="2" placeholder="Or paste image URLs, one per line" className="input mt-2" value={f.imageUrls} onChange={(e) => up('imageUrls', e.target.value)} />
        </div>
        <div className="flex justify-end gap-3"><button type="button" onClick={onClose} className="btn-outline">Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button></div>
      </form>
    </div>
  );
}

export default function Admin() {
  const { user, toast, logout } = useStore();
  const [tab, setTab] = useState('overview');
  const [data, setData] = useState({});
  const [form, setForm] = useState(null);
  const [filter, setFilter] = useState('');

  const load = useCallback(async (t = tab) => {
    const path = { overview: '/admin/stats', products: '/admin/products', orders: '/admin/orders', customers: '/admin/customers' }[t];
    try { const d = await api(path); setData((s) => ({ ...s, [t]: d })); } catch (e) { toast(e.message, 'error'); }
  }, [tab, toast]);
  useEffect(() => { load(tab); }, [tab, load]);

  const del = async (p) => { if (!window.confirm(`Delete “${p.name}”? This cannot be undone.`)) return; try { await api(`/admin/products/${p._id}`, { method: 'DELETE' }); toast('Product deleted'); load('products'); } catch (e) { toast(e.message, 'error'); } };
  const updateOrder = async (id, patch) => { try { await api(`/admin/orders/${id}`, { method: 'PUT', body: patch }); toast('Order updated'); load('orders'); } catch (e) { toast(e.message, 'error'); } };
  const quickStock = async (p) => {
    const v = window.prompt(`New stock quantity for ${p.name}`, p.stock);
    if (v === null || v === '' || isNaN(Number(v))) return;
    const fd = new FormData(); fd.append('stock', v);
    try { await api(`/admin/products/${p._id}`, { method: 'PUT', body: fd }); toast('Stock updated'); load('products'); } catch (e) { toast(e.message, 'error'); }
  };

  const s = data.overview;
  const th = 'px-3 py-2.5 text-left text-xs font-semibold text-walnut';
  const products = (data.products?.products || []).filter((p) => (p.name + p.brand + p.category).toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-espresso text-cream"><div className="container-x flex h-14 items-center justify-between"><p className="font-display text-xl">Guitar Haven admin</p><div className="flex items-center gap-4 text-sm"><Link to="/" className="hover:text-gold">View store</Link><span className="hidden text-cream/60 sm:inline">{user.email}</span><button onClick={logout} className="hover:text-gold">Log out</button></div></div></header>
      <div className="container-x py-6">
        <div className="mb-6 flex gap-1 overflow-x-auto border-b border-sand">
          {[['overview', 'Overview'], ['products', 'Products'], ['orders', 'Orders'], ['customers', 'Customers']].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold ${tab === k ? 'border-gold text-espresso' : 'border-transparent text-walnut/70'}`}>{l}</button>)}
        </div>

        {tab === 'overview' && (!s ? <div className="skeleton h-40 rounded-2xl" /> : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              {[['Revenue (paid)', money(s.revenue)], ['Orders', s.orders], ['Pending orders', s.pending], ['Products', s.products], ['Customers', s.users]].map(([l, v]) => <div key={l} className="rounded-2xl border border-sand/70 bg-white/60 p-5"><p className="text-sm text-walnut/70">{l}</p><p className="mt-1 font-display text-3xl font-semibold">{v}</p></div>)}
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-sand/70 bg-white/60 p-5"><h2 className="mb-3 text-2xl font-semibold">Recent orders</h2>{s.recent.length ? s.recent.map((o) => <div key={o.orderId} className="flex items-center justify-between border-b border-sand/60 py-2 text-sm last:border-0"><span>{o.orderId}</span><Pill v={o.status} /><span className="font-semibold">{money(o.total)}</span></div>) : <p className="text-sm text-walnut/70">No orders yet.</p>}</div>
              <div className="rounded-2xl border border-sand/70 bg-white/60 p-5"><h2 className="mb-3 text-2xl font-semibold">Low stock</h2>{s.lowStock.length ? s.lowStock.map((p) => <div key={p._id} className="flex justify-between border-b border-sand/60 py-2 text-sm last:border-0"><span>{p.name}</span><span className={p.stock === 0 ? 'font-semibold text-red-800' : 'text-gold'}>{p.stock} left</span></div>) : <p className="text-sm text-walnut/70">Everything is well stocked.</p>}</div>
            </div>
          </div>
        ))}

        {tab === 'products' && (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><input aria-label="Filter products" placeholder="Filter products" className="input !w-64" value={filter} onChange={(e) => setFilter(e.target.value)} /><button className="btn-primary" onClick={() => setForm({})}>Add product</button></div>
            <div className="overflow-x-auto rounded-2xl border border-sand/70 bg-white/60">
              <table className="w-full min-w-[44rem] text-sm"><thead className="bg-beige/60"><tr><th className={th}>Product</th><th className={th}>Category</th><th className={th}>Price</th><th className={th}>Stock</th><th className={th}>Actions</th></tr></thead>
                <tbody>{products.map((p) => <tr key={p._id} className="border-t border-sand/60"><td className="px-3 py-2"><div className="flex items-center gap-3"><ProductImage product={p} className="h-10 w-10 rounded-lg" /><div><p className="font-medium">{p.name}</p><p className="text-xs text-walnut/60">{p.brand}</p></div></div></td><td className="px-3">{p.category}</td><td className="px-3">{money(p.price)}{p.offerPercent > 0 && <span className="ml-1 text-xs text-gold">-{p.offerPercent}%</span>}</td><td className="px-3"><button onClick={() => quickStock(p)} className={`underline ${p.stock < 1 ? 'text-red-800' : ''}`}>{p.stock}</button></td><td className="px-3"><button onClick={() => setForm(p)} className="mr-3 underline">Edit</button><button onClick={() => del(p)} className="text-red-800 underline">Delete</button></td></tr>)}</tbody></table>
              {!products.length && <p className="p-8 text-center text-walnut/70">No products found.</p>}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="overflow-x-auto rounded-2xl border border-sand/70 bg-white/60">
            <table className="w-full min-w-[56rem] text-sm"><thead className="bg-beige/60"><tr><th className={th}>Order</th><th className={th}>Customer</th><th className={th}>Items</th><th className={th}>Total</th><th className={th}>Payment</th><th className={th}>Order status</th><th className={th}>Payment status</th></tr></thead>
              <tbody>{(data.orders?.orders || []).map((o) => <tr key={o.orderId} className="border-t border-sand/60 align-top"><td className="px-3 py-3 font-medium">{o.orderId}<p className="text-xs font-normal text-walnut/60">{new Date(o.createdAt).toLocaleDateString()}</p></td><td className="px-3 py-3">{o.customer.fullName}<p className="text-xs text-walnut/60">{o.customer.phone}<br />{o.customer.address}, {o.customer.city}</p></td><td className="px-3 py-3 text-xs">{o.items.map((i) => <p key={i.product}>{i.name} × {i.qty}</p>)}</td><td className="px-3 py-3 font-semibold">{money(o.total)}</td><td className="px-3 py-3">{o.paymentMethod}</td>
                <td className="px-3 py-3"><select aria-label="Order status" className="input !py-1.5" value={o.status} disabled={o.status === 'Cancelled'} onChange={(e) => updateOrder(o.orderId, { status: e.target.value })}>{ORDER_STATUSES.map((x) => <option key={x}>{x}</option>)}</select></td>
                <td className="px-3 py-3"><select aria-label="Payment status" className="input !py-1.5" value={o.paymentStatus} onChange={(e) => updateOrder(o.orderId, { paymentStatus: e.target.value })}>{PAYMENT_STATUSES.map((x) => <option key={x}>{x}</option>)}</select></td></tr>)}</tbody></table>
            {data.orders && !data.orders.orders.length && <p className="p-8 text-center text-walnut/70">No orders yet.</p>}
          </div>
        )}

        {tab === 'customers' && (
          <div className="overflow-x-auto rounded-2xl border border-sand/70 bg-white/60">
            <table className="w-full min-w-[40rem] text-sm"><thead className="bg-beige/60"><tr><th className={th}>Name</th><th className={th}>Email</th><th className={th}>Phone</th><th className={th}>Joined</th><th className={th}>Orders</th><th className={th}>Spent</th></tr></thead>
              <tbody>{(data.customers?.customers || []).map((c) => <tr key={c._id} className="border-t border-sand/60"><td className="px-3 py-2.5 font-medium">{c.name}</td><td className="px-3">{c.email}</td><td className="px-3">{c.phone || '-'}</td><td className="px-3">{new Date(c.createdAt).toLocaleDateString()}</td><td className="px-3">{c.orders}</td><td className="px-3">{money(c.spent)}</td></tr>)}</tbody></table>
            {data.customers && !data.customers.customers.length && <p className="p-8 text-center text-walnut/70">No customers yet.</p>}
          </div>
        )}
      </div>
      {form && <ProductForm initial={form._id ? form : null} onClose={() => setForm(null)} onSaved={() => { setForm(null); load('products'); }} />}
    </div>
  );
}
