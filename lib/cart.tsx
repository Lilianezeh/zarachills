"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { applyPromoCode } from "@/app/actions/promo";
import { trackAddToCart } from "@/lib/analytics";
import { type AppliedPromo, cartTotals } from "@/lib/pricing";

/**
 * Cart + wishlist + recently viewed kept in localStorage (same keys as the old site:
 * zarachills_cart, zarachills_wishlist, zarachills_recent). Prices here are DISPLAY ONLY:
 * the server recomputes every price, the promo discount and the delivery fee at checkout.
 * The applied promo code lives in memory (as on the old site) and is checked by a server action.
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
  /** False until localStorage has been read (avoids flashing an empty cart). */
  ready: boolean;
  count: number;
  subtotal: number;
  discount: number;
  total: number;
  promo: AppliedPromo | null;
  promoError: string | null;
  wishlist: string[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  /** Replace display prices with the server's (after a "prices changed" response). */
  syncPrices: (prices: { id: string; price: number; name?: string }[]) => void;
  applyPromo: (code: string) => Promise<void>;
  removePromo: () => void;
  toggleWishlist: (id: string) => void;
  recentlyViewed: string[];
  addRecentlyViewed: (id: string) => void;
  isWishlisted: (id: string) => boolean;
};

const CART_KEY = "zarachills_cart";
const WISHLIST_KEY = "zarachills_wishlist";
const RECENT_KEY = "zarachills_recent";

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
  const [recent, setRecent] = useState<string[]>([]);
  const [promo, setPromo] = useState<AppliedPromo | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Load after mount so server and first client render match.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- reading localStorage must wait for mount to keep hydration identical */
    setItems(read<CartItem>(CART_KEY));
    setWishlist(read<string>(WISHLIST_KEY));
    // Merge (not replace): a product page's effect runs before this one and may already have
    // recorded the current product.
    setRecent((prev) => {
      const stored = read<string>(RECENT_KEY).filter((id) => !prev.includes(id));
      return [...prev, ...stored].slice(0, 8);
    });
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
      localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
    } catch {
      /* storage unavailable */
    }
  }, [items, wishlist, recent, loaded]);

  const addItem = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    trackAddToCart({ id: item.id, name: item.name, price: item.price, quantity });
    setItems((prev) =>
      prev.find((i) => i.id === item.id)
        ? prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i))
        : [...prev, { ...item, quantity }],
    );
  }, []);

  const removeItem = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.id !== id)), []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity < 1) return;
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setPromo(null);
    setPromoError(null);
  }, []);

  const syncPrices = useCallback((prices: { id: string; price: number; name?: string }[]) => {
    setItems((prev) =>
      prev.map((i) => {
        const fresh = prices.find((p) => p.id === i.id);
        return fresh ? { ...i, price: fresh.price, name: fresh.name ?? i.name } : i;
      }),
    );
    setPromo(null);
  }, []);

  const applyPromo = useCallback(
    async (code: string) => {
      setPromoError(null);
      const result = await applyPromoCode({
        code,
        items: items.map((i) => ({ id: i.id, type: i.type, quantity: i.quantity })),
      });
      if (result.ok) {
        setPromo(result.promo);
      } else {
        setPromo(null);
        setPromoError(result.message);
      }
    },
    [items],
  );

  const removePromo = useCallback(() => {
    setPromo(null);
    setPromoError(null);
  }, []);

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const addRecentlyViewed = useCallback((id: string) => {
    setRecent((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 8));
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const totals = cartTotals(
      items.map((i) => ({ unit_price: i.price, quantity: i.quantity })),
      promo,
    );
    return {
      items,
      ready: loaded,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      ...totals,
      promo,
      promoError,
      wishlist,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      syncPrices,
      applyPromo,
      removePromo,
      toggleWishlist,
      recentlyViewed: recent,
      addRecentlyViewed,
      isWishlisted: (id: string) => wishlist.includes(id),
    };
  }, [
    items,
    loaded,
    promo,
    promoError,
    wishlist,
    recent,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    syncPrices,
    applyPromo,
    removePromo,
    toggleWishlist,
    addRecentlyViewed,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
