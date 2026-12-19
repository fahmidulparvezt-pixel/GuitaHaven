import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/Store.jsx';
import { ACCESSORY_CATEGORIES, GUITAR_CATEGORIES } from '../constants.js';

export default function Footer() {
  const { toast } = useStore();
  const [email, setEmail] = useState('');
  const subscribe = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast('Enter a valid email address', 'error');
    toast('You are subscribed. Watch your inbox for new arrivals.');
    setEmail('');
  };
  const col = 'space-y-2 text-sm text-cream/75 [&_a:hover]:text-gold';
  return (
    <footer className="mt-24 bg-espresso text-cream">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="font-display text-3xl font-semibold">Guitar Haven</p>
          <p className="mt-3 max-w-sm text-sm text-cream/75">Handpicked guitars and accessories, set up by people who play. We ship across Bangladesh and answer every question about tone, fit and care.</p>
          <form onSubmit={subscribe} className="mt-5 flex max-w-sm gap-2">
            <label className="sr-only" htmlFor="nl">Email address</label>
            <input id="nl" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" className="flex-1 rounded-full border border-cream/20 bg-cream/10 px-4 py-2 text-sm placeholder:text-cream/50 focus:border-gold focus:outline-none" />
            <button className="btn-gold">Subscribe</button>
          </form>
        </div>
        <div>
          <p className="mb-3 font-display text-xl text-gold-soft">Explore</p>
          <ul className={col}>
            <li><Link to="/guitars">Guitars</Link></li><li><Link to="/accessories">Accessories</Link></li>
            <li><Link to="/products">All products</Link></li><li><Link to="/about">About us</Link></li><li><Link to="/faq">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 font-display text-xl text-gold-soft">Shop by category</p>
          <ul className={col}>
            {GUITAR_CATEGORIES.slice(0, 4).map((c) => <li key={c}><Link to={`/guitars?category=${encodeURIComponent(c)}`}>{c}</Link></li>)}
            {ACCESSORY_CATEGORIES.slice(0, 3).map((c) => <li key={c}><Link to={`/accessories?category=${encodeURIComponent(c)}`}>{c}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className="mb-3 font-display text-xl text-gold-soft">Support</p>
          <ul className={col}>
            <li><Link to="/contact">Contact us</Link></li><li><Link to="/shipping">Shipping information</Link></li>
            <li><Link to="/returns">Return and refund policy</Link></li><li><Link to="/privacy">Privacy policy</Link></li><li><Link to="/terms">Terms and conditions</Link></li>
          </ul>
          <p className="mt-4 text-sm text-cream/75">support@guitarhaven.com<br />+880 1700-000000<br />Dhaka, Bangladesh</p>
          <div className="mt-3 flex gap-4 text-sm text-cream/75">
            {['Facebook', 'Instagram', 'YouTube'].map((s) => <a key={s} href="#" onClick={(e) => e.preventDefault()} className="hover:text-gold">{s}</a>)}
          </div>
        </div>
      </div>
      <div className="border-t border-cream/10 py-4 text-center text-xs text-cream/60">© {new Date().getFullYear()} Guitar Haven. All rights reserved.</div>
    </footer>
  );
}
