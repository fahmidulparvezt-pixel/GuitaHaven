import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, setToken, getToken } from '../api.js';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(!!getToken());
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [toasts, setToasts] = useState([]);
  const tid = useRef(0);

  const toast = useCallback((message, type = 'success') => {
    const id = ++tid.current;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const loadUserData = useCallback(async () => {
    const [c, w] = await Promise.all([api('/me/cart'), api('/me/wishlist')]);
    setCart(c.cart);
    setWishlist(w.wishlist);
  }, []);

  useEffect(() => {
    if (!getToken()) return;
    api('/auth/me')
      .then(async ({ user }) => { setUser(user); await loadUserData(); })
      .catch(() => setToken(null))
      .finally(() => setBooting(false));
  }, [loadUserData]);

  const authenticate = async (path, body) => {
    const { token, user } = await api(path, { method: 'POST', body });
    setToken(token);
    setUser(user);
    await loadUserData();
    return user;
  };
  const login = (b) => authenticate('/auth/login', b);
  const googleLogin = (credential) => authenticate('/auth/google', { credential });
  const register = (b) => authenticate('/auth/register', b);
  const logout = () => { setToken(null); setUser(null); setCart([]); setWishlist([]); toast('You have been logged out'); };

  const needLogin = () => { toast('Please log in to continue', 'error'); return false; };

  const addToCart = async (productId, qty = 1) => {
    if (!user) return needLogin();
    try { setCart((await api('/me/cart', { method: 'POST', body: { productId, qty } })).cart); toast('Added to your cart'); return true; }
    catch (e) { toast(e.message, 'error'); return false; }
  };
  const setCartQty = async (id, qty) => {
    try { setCart((await api(`/me/cart/${id}`, { method: 'PUT', body: { qty } })).cart); } catch (e) { toast(e.message, 'error'); }
  };
  const removeFromCart = async (id) => {
    try { setCart((await api(`/me/cart/${id}`, { method: 'DELETE' })).cart); } catch (e) { toast(e.message, 'error'); }
  };
  const wished = (id) => wishlist.some((p) => p._id === id);
  const toggleWishlist = async (id) => {
    if (!user) return needLogin();
    try {
      const has = wished(id);
      setWishlist((await api(`/me/wishlist/${id}`, { method: has ? 'DELETE' : 'POST' })).wishlist);
      toast(has ? 'Removed from wishlist' : 'Saved to wishlist');
    } catch (e) { toast(e.message, 'error'); }
  };

  const value = useMemo(() => ({
    user, setUser, booting, cart, setCart, wishlist, toasts, toast,
    login, register, googleLogin, logout, addToCart, setCartQty, removeFromCart, toggleWishlist, wished, loadUserData,
    cartCount: cart.reduce((s, c) => s + c.qty, 0),
    cartTotal: cart.reduce((s, c) => s + c.product.salePrice * c.qty, 0),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [user, booting, cart, wishlist, toasts]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}