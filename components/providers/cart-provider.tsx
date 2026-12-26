'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem } from '@/lib/types';

interface CartContextValue {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
  subtotal: number;
  count: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = 'cloudy_cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  // Persist
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  const value = useMemo<CartContextValue>(() => {
    const addItem = (item: CartItem) => {
      setItems((prev) => {
        const existing = prev.find((p) => p.product.id === item.product.id);
        if (existing) {
          return prev.map((p) =>
            p.product.id === item.product.id
              ? { ...p, quantity: p.quantity + item.quantity }
              : p
          );
        }
        return [...prev, item];
      });
    };

    const removeItem = (productId: string) => {
      setItems((prev) => prev.filter((p) => p.product.id !== productId));
    };

    const updateQuantity = (productId: string, quantity: number) => {
      setItems((prev) =>
        quantity <= 0
          ? prev.filter((p) => p.product.id !== productId)
          : prev.map((p) => (p.product.id === productId ? { ...p, quantity } : p))
      );
    };

    const clear = () => setItems([]);

    const subtotal = items.reduce((sum, item) => {
      const price =
        item.product.discountPrice != null && item.product.discountPrice > 0
          ? item.product.discountPrice
          : item.product.price;
      return sum + price * item.quantity;
    }, 0);

    const count = items.reduce((sum, item) => sum + item.quantity, 0);

    return { items, addItem, removeItem, updateQuantity, clear, subtotal, count };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
