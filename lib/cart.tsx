"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/**
 * Cart + wishlist kept in localStorage (same keys as the old site so existing visitors keep
 * their items). Phase 1 only needs add, wishlist toggle and counts. Totals, promo codes and
 * the cart page come with the cart/checkout phase; prices here are display-only and the
 * server recomputes everything at checkout.
 */
export type CartItem = {
  id: string;
  name: string;
  slug: string;
  price: number;
  image_url: string | null;
  type: "product" | "bundle";
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  wishlist: string[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
};

const CART_KEY = "zarachills_cart";
const WISHLIST_KEY = "zarachills_wishlist";

const CartContext = createContext<CartContextValue | null>(null);

function read<T>(key: string): T[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load after mount so server and first client render match.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- reading localStorage must wait for mount to keep hydration identical */
    setItems(read<CartItem>(CART_KEY));
    setWishlist(read<string>(WISHLIST_KEY));
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      /* storage unavailable */
    }
  }, [items, wishlist, loaded]);

  const addItem = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((prev) =>
      prev.find((i) => i.id === item.id)
        ? prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i))
        : [...prev, { ...item, quantity }],
    );
  }, []);

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      wishlist,
      addItem,
      toggleWishlist,
      isWishlisted: (id: string) => wishlist.includes(id),
    }),
    [items, wishlist, addItem, toggleWishlist],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
