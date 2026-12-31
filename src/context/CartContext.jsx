import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../constants/catalog.js';

const CartContext = createContext(null);
const CART_KEY = 'upnexa_cart';
const MAX_QUANTITY = 99;

function readStoredCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && item.productId && item.quantity > 0);
  } catch {
    return [];
  }
}

function snapshot(product) {
  return {
    productId: product._id,
    slug: product.slug,
    title: product.title,
    imageUrl: product.image?.url || '',
    price: Number(product.price) || 0,
    stock: Number.parseInt(product.stock, 10) || 0,
    sellerName: product.seller?.shopName || product.seller?.name || 'UpNexa seller',
  };
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // Storage can be unavailable in private modes; the cart still works in memory.
    }
  }, [items]);

  const addItem = useCallback((product, quantity = 1) => {
    const stock = Number.parseInt(product.stock, 10) || 0;
    if (stock <= 0) return;

    setItems((current) => {
      const existing = current.find((item) => item.productId === product._id);
      const base = snapshot(product);

      if (existing) {
        return current.map((item) =>
          item.productId === product._id
            ? {
                ...item,
                ...base,
                quantity: Math.min(stock, MAX_QUANTITY, item.quantity + quantity),
              }
            : item
        );
      }

      return [
        ...current,
        { ...base, quantity: Math.min(stock, MAX_QUANTITY, Math.max(1, quantity)) },
      ];
    });
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    setItems((current) =>
      current.map((item) => {
        if (item.productId !== productId) return item;
        const upper = Math.max(1, Math.min(item.stock || 1, MAX_QUANTITY));
        return { ...item, quantity: Math.max(1, Math.min(upper, quantity)) };
      })
    );
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const summary = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingFee =
      items.length === 0 || itemsTotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - itemsTotal);

    return {
      count,
      itemsTotal,
      shippingFee,
      total: itemsTotal + shippingFee,
      amountToFreeShipping,
    };
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      ...summary,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, summary, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return context;
}
