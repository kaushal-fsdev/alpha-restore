import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from './api.js';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export const DEFAULT_SETTINGS = {
  shop_name: 'Alpha Restore',
  tagline: 'Mobile & Laptop Repair | Sales | Accessories',
  phone: '9773062152',
  whatsapp: '919773062152',
  address: 'D-26, Nishan Residency, New Ranip, Ahmedabad - 382470',
  service_areas: 'Repair pickup and visits in Ahmedabad and Gandhinagar. Second-hand device sales across India.',
  delivery_charge: '50',
  free_delivery_above: '1000',
  online_payments: '0',
};

function readCart() {
  try {
    const c = JSON.parse(localStorage.getItem('ar_cart') || '[]');
    return Array.isArray(c) ? c : [];
  } catch {
    return [];
  }
}

export function AppProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [cart, setCart] = useState(readCart);

  useEffect(() => {
    api.get('/settings').then((s) => setSettings({ ...DEFAULT_SETTINGS, ...s })).catch(() => {});
  }, []);

  useEffect(() => {
    if (!getToken()) {
      setAuthReady(true);
      return;
    }
    api
      .get('/auth/me')
      .then((r) => setUser(r.user))
      .catch(() => setToken(null))
      .finally(() => setAuthReady(true));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('ar_cart', JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  const loginWith = useCallback((r) => {
    setToken(r.token);
    setUser(r.user);
  }, []);
  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const addToCart = useCallback((p, qty = 1) => {
    setCart((c) => {
      const found = c.find((i) => i.id === p.id);
      const max = Math.max(p.stock ?? 99, 1);
      if (found) return c.map((i) => (i.id === p.id ? { ...i, stock: p.stock ?? i.stock, price: p.price, qty: Math.min(i.qty + qty, max) } : i));
      return [...c, { id: p.id, slug: p.slug, name: p.name, price: Number(p.price), image: p.image || '', stock: p.stock ?? 99, qty: Math.min(qty, max) }];
    });
  }, []);
  const setQty = useCallback((id, qty) => {
    setCart((c) => c.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(qty, i.stock || 99)) } : i)));
  }, []);
  const removeItem = useCallback((id) => setCart((c) => c.filter((i) => i.id !== id)), []);
  const clearCart = useCallback(() => setCart([]), []);

  const value = useMemo(
    () => ({
      settings,
      user,
      setUser,
      authReady,
      loginWith,
      logout,
      cart,
      addToCart,
      setQty,
      removeItem,
      clearCart,
      cartCount: cart.reduce((n, i) => n + i.qty, 0),
      cartSubtotal: cart.reduce((n, i) => n + i.qty * i.price, 0),
    }),
    [settings, user, authReady, cart, loginWith, logout, addToCart, setQty, removeItem, clearCart]
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
