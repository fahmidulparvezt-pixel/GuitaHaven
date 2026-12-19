import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../context/Store.jsx';
import { Cart, Chevron, Close, Heart, Menu, Search, User } from './Icons.jsx';
import SoundToggle from './SoundToggle.jsx';
import { ACCESSORY_CATEGORIES, GUITAR_CATEGORIES } from '../constants.js';

export default function Navbar() {
  const { user, logout, cartCount, wishlist } = useStore();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [cat, setCat] = useState(false);
  const [acct, setAcct] = useState(false);
  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (!ref.current?.contains(e.target)) { setCat(false); setAcct(false); } };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const go = (to) => { setCat(false); setOpen(false); setAcct(false); nav(to); };
  const submit = (e) => { e.preventDefault(); if (q.trim()) { nav(`/products?search=${encodeURIComponent(q.trim())}`); setSearchOpen(false); setOpen(false); } };
  const link = ({ isActive }) => `rounded px-1 py-1 text-sm font-medium transition hover:text-gold ${isActive ? 'text-gold' : 'text-cream'}`;

  const badge = (n) => n > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-espresso">{n}</span>;

  return (
    <header ref={ref} className="sticky top-0 z-40 bg-espresso text-cream shadow-lg">
      <div className="container-x flex h-16 items-center gap-6">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl font-semibold tracking-wide">
          <svg viewBox="0 0 24 24" className="h-6 w-6 text-gold" fill="currentColor"><path d="M19 2l3 3-2 1-2.2 2.2c.5 1.5.1 3.1-1 4.2l-.5.5c.2 1.8-.4 3.5-1.8 4.8-1.8 1.8-4.6 2.3-7 1.3l-1.3 1.3-2.5-.4-.4-2.5 1.3-1.3c-1-2.4-.5-5.2 1.3-7 1.3-1.4 3-2 4.8-1.8l.5-.5c1.1-1.1 2.7-1.5 4.2-1L18 4zM9 12a2 2 0 100 4 2 2 0 000-4z" /></svg>
          Guitar Haven
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Main">
          <NavLink to="/" end className={link}>Home</NavLink>
          <NavLink to="/guitars" className={link}>Guitars</NavLink>
          <NavLink to="/accessories" className={link}>Accessories</NavLink>
          <NavLink to="/products" end className={link}>All Products</NavLink>
          <div className="relative">
            <button onClick={() => setCat(!cat)} aria-expanded={cat} className="flex items-center gap-1 text-sm font-medium hover:text-gold">
              Categories <Chevron className={`h-4 w-4 transition ${cat ? 'rotate-180' : ''}`} />
            </button>
            {cat && (
              <div className="absolute left-0 top-9 grid w-[30rem] grid-cols-2 gap-6 rounded-xl bg-cream p-5 text-charcoal shadow-warm">
                <div>
                  <p className="mb-2 font-display text-lg font-semibold">Guitars</p>
                  {GUITAR_CATEGORIES.map((c) => <button key={c} onClick={() => go(`/guitars?category=${encodeURIComponent(c)}`)} className="block w-full rounded px-2 py-1.5 text-left text-sm hover:bg-beige">{c}</button>)}
                </div>
                <div>
                  <p className="mb-2 font-display text-lg font-semibold">Accessories</p>
                  {ACCESSORY_CATEGORIES.map((c) => <button key={c} onClick={() => go(`/accessories?category=${encodeURIComponent(c)}`)} className="block w-full rounded px-2 py-1.5 text-left text-sm hover:bg-beige">{c}</button>)}
                </div>
              </div>
            )}
          </div>
          <NavLink to="/about" className={link}>About Us</NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <form onSubmit={submit} className="hidden xl:block">
            <label className="relative block">
              <span className="sr-only">Search products</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search guitars, strings, amps" className="w-56 rounded-full border border-cream/20 bg-cream/10 py-1.5 pl-4 pr-9 text-sm text-cream placeholder:text-cream/50 focus:border-gold focus:outline-none" />
              <Search className="absolute right-3 top-2 h-4 w-4 text-cream/60" />
            </label>
          </form>
          <button className="xl:hidden" aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}><Search /></button>
          <SoundToggle className="border-cream/30 text-cream hover:bg-cream hover:text-espresso" />
          <Link to="/wishlist" aria-label="Wishlist" className="relative hover:text-gold"><Heart />{badge(wishlist.length)}</Link>
          <Link to="/cart" aria-label="Shopping cart" className="relative hover:text-gold"><Cart />{badge(cartCount)}</Link>
          {user ? (
            <div className="relative hidden sm:block">
              <button onClick={() => setAcct(!acct)} aria-expanded={acct} className="flex items-center gap-1 hover:text-gold"><User /><span className="max-w-[6rem] truncate text-sm">{user.name.split(' ')[0]}</span></button>
              {acct && (
                <div className="absolute right-0 top-9 w-48 rounded-xl bg-cream p-2 text-sm text-charcoal shadow-warm">
                  <button onClick={() => go('/account')} className="block w-full rounded px-3 py-2 text-left hover:bg-beige">My account</button>
                  <button onClick={() => go('/account?tab=orders')} className="block w-full rounded px-3 py-2 text-left hover:bg-beige">My orders</button>
                  {user.role === 'admin' && <button onClick={() => go('/admin')} className="block w-full rounded px-3 py-2 text-left font-semibold text-gold hover:bg-beige">Admin dashboard</button>}
                  <button onClick={() => { logout(); go('/'); }} className="block w-full rounded px-3 py-2 text-left hover:bg-beige">Log out</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-gold hidden !py-1.5 sm:inline-flex">Log in</Link>
          )}
          <button className="lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <Close /> : <Menu />}</button>
        </div>
      </div>

      {searchOpen && (
        <form onSubmit={submit} className="container-x pb-3 xl:hidden">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search guitars, strings, amps" className="w-full rounded-full border border-cream/20 bg-cream/10 px-4 py-2 text-sm text-cream placeholder:text-cream/50 focus:border-gold focus:outline-none" />
        </form>
      )}

      {open && (
        <nav className="container-x space-y-1 border-t border-cream/10 pb-4 pt-2 lg:hidden" aria-label="Mobile">
          {[['/', 'Home'], ['/guitars', 'Guitars'], ['/accessories', 'Accessories'], ['/products', 'All Products'], ['/about', 'About Us'], ['/contact', 'Contact']].map(([to, l]) => (
            <button key={to} onClick={() => go(to)} className="block w-full rounded px-2 py-2 text-left hover:bg-cream/10">{l}</button>
          ))}
          {user ? (
            <>
              <button onClick={() => go('/account')} className="block w-full rounded px-2 py-2 text-left hover:bg-cream/10">My account</button>
              {user.role === 'admin' && <button onClick={() => go('/admin')} className="block w-full rounded px-2 py-2 text-left text-gold hover:bg-cream/10">Admin dashboard</button>}
              <button onClick={() => { logout(); go('/'); }} className="block w-full rounded px-2 py-2 text-left hover:bg-cream/10">Log out</button>
            </>
          ) : (
            <button onClick={() => go('/login')} className="block w-full rounded px-2 py-2 text-left text-gold hover:bg-cream/10">Log in or register</button>
          )}
        </nav>
      )}
    </header>
  );
}
