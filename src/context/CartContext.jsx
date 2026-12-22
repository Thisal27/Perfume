import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getProductById } from '../data/products';

const STORAGE_KEY = 'aurum-cart-v1';
const MAX_QTY = 20;

const CartContext = createContext(null);

// Only { productId, ml, quantity } is stored. Names and prices are looked
// up from the catalogue at render time, so price edits apply to old carts.
function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [entries, setEntries] = useState(loadCart);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  // Keep carts in sync across open tabs.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setEntries(loadCart());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3200);
    return () => clearTimeout(t);
  }, [notice]);

  const addItem = useCallback((productId, ml, quantity = 1) => {
    setEntries((prev) => {
      const existing = prev.find((e) => e.productId === productId && e.ml === ml);
      if (existing) {
        return prev.map((e) =>
          e === existing ? { ...e, quantity: Math.min(e.quantity + quantity, MAX_QTY) } : e,
        );
      }
      return [...prev, { productId, ml, quantity: Math.min(quantity, MAX_QTY) }];
    });
    const product = getProductById(productId);
    setNotice({ id: Date.now(), text: `${product?.name ?? 'Item'} · ${ml}ml added to your bag` });
  }, []);

  /** Adds several { productId, ml } entries (one of each) with a single notice. */
  const addItems = useCallback((list, label) => {
    setEntries((prev) => {
      let next = prev;
      for (const { productId, ml } of list) {
        const existing = next.find((e) => e.productId === productId && e.ml === ml);
        next = existing
          ? next.map((e) => (e === existing ? { ...e, quantity: Math.min(e.quantity + 1, MAX_QTY) } : e))
          : [...next, { productId, ml, quantity: 1 }];
      }
      return next;
    });
    setNotice({ id: Date.now(), text: label ?? `${list.length} items added to your bag` });
  }, []);

  const updateQuantity = useCallback((productId, ml, quantity) => {
    const q = Math.max(1, Math.min(MAX_QTY, quantity));
    setEntries((prev) =>
      prev.map((e) => (e.productId === productId && e.ml === ml ? { ...e, quantity: q } : e)),
    );
  }, []);

  const removeItem = useCallback((productId, ml) => {
    setEntries((prev) => prev.filter((e) => !(e.productId === productId && e.ml === ml)));
  }, []);

  const clearCart = useCallback(() => setEntries([]), []);

  // Resolve stored entries against the catalogue, dropping anything that
  // no longer exists (removed product or size).
  const items = useMemo(
    () =>
      entries
        .map((e) => {
          const product = getProductById(e.productId);
          const size = product?.sizes.find((s) => s.ml === e.ml);
          if (!product || !size) return null;
          return {
            key: `${e.productId}-${e.ml}`,
            product,
            ml: e.ml,
            unitPrice: size.price,
            quantity: e.quantity,
            lineTotal: size.price * e.quantity,
          };
        })
        .filter(Boolean),
    [entries],
  );

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: items.reduce((n, i) => n + i.lineTotal, 0),
      maxQuantity: MAX_QTY,
      addItem,
      addItems,
      updateQuantity,
      removeItem,
      clearCart,
      notice,
      dismissNotice: () => setNotice(null),
    }),
    [items, addItem, addItems, updateQuantity, removeItem, clearCart, notice],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
