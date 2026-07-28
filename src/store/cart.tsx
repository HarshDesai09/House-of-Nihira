/**
 * Cart + Wishlist global store.
 *
 * Plain React context + localStorage — no backend required.
 * Exposes:
 *   const { items, add, remove, setQty, clear, subtotal, count } = useCart();
 *   const { ids, toggle, has } = useWishlist();
 *   const { open, setOpen } = useCartDrawer();
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PRODUCTS, sellingPrice, type Product } from "@/data/products";
import { useProductOverrides } from "@/data/overrides";
import { computeTotals } from "./totals";

export interface CartLine {
  id: string;
  qty: number;
  size?: string;
  engraving?: string;
}

interface CartCtx {
  items: CartLine[];
  add: (id: string, opts?: { qty?: number; size?: string; engraving?: string }) => void;
  remove: (id: string, size?: string) => void;
  setQty: (id: string, qty: number, size?: string) => void;
  clear: () => void;
  subtotal: number;
  count: number;
}

interface WishlistCtx {
  ids: string[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
}

interface DrawerCtx {
  open: boolean;
  setOpen: (v: boolean) => void;
}

interface GiftCtx {
  giftWrap: boolean;
  setGiftWrap: (v: boolean) => void;
  giftNote: string;
  setGiftNote: (v: string) => void;
}

const CartContext = createContext<CartCtx | null>(null);
const WishlistContext = createContext<WishlistCtx | null>(null);
const DrawerContext = createContext<DrawerCtx | null>(null);
const GiftContext = createContext<GiftCtx | null>(null);

const CART_KEY = "tmk_cart_v1";
const WISH_KEY = "tmk_wish_v1";
const RECENT_KEY = "tmk_recent_v1";

export function trackRecentlyViewed(productId: string) {
  if (typeof window === "undefined") return;
  try {
    const prev = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]") as string[];
    const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 8);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {}
}

export function getRecentlyViewed(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

const safeRead = <T,>(k: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(k);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [ids, setIds] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftNote, setGiftNote] = useState("");

  useEffect(() => {
    setItems(safeRead<CartLine[]>(CART_KEY, []));
    setIds(safeRead<string[]>(WISH_KEY, []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem(WISH_KEY, JSON.stringify(ids));
  }, [ids, hydrated]);

  const add = useCallback<CartCtx["add"]>((id, opts) => {
    const qty = opts?.qty ?? 1;
    const size = opts?.size;
    const engraving = opts?.engraving?.trim() || undefined;
    const product = PRODUCTS.find((p) => p.id === id);
    setItems((prev) => {
      const i = prev.findIndex((l) => l.id === id && l.size === size && l.engraving === engraving);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], qty: next[i].qty + qty };
        return next;
      }
      return [...prev, { id, qty, size, engraving }];
    });
    setOpen(true);
    if (product) toast.success(`${product.name} added to bag`, { duration: 2500 });
  }, []);

  const remove = useCallback<CartCtx["remove"]>((id, size) => {
    setItems((prev) => prev.filter((l) => !(l.id === id && l.size === size)));
  }, []);

  const setQty = useCallback<CartCtx["setQty"]>((id, qty, size) => {
    setItems((prev) =>
      prev
        .map((l) => (l.id === id && l.size === size ? { ...l, qty: Math.max(0, qty) } : l))
        .filter((l) => l.qty > 0),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  // Re-run when catalog prices change (admin overrides / daily gold recompute
  // mutate PRODUCTS in place), so the subtotal stays in sync with line items.
  // The arithmetic lives in computeTotals; here we inject the *live* price so
  // reactive freshness is guaranteed at the one place totals are derived.
  const overridesVersion = useProductOverrides();
  const { subtotal, count } = useMemo(
    () =>
      computeTotals(items, (id) => {
        const p = PRODUCTS.find((x) => x.id === id);
        return p ? sellingPrice(p) : 0;
      }),
    [items, overridesVersion],
  );

  const toggle = useCallback((id: string) => {
    setIds((prev) => {
      const removing = prev.includes(id);
      const product = PRODUCTS.find((p) => p.id === id);
      if (product) {
        if (removing) toast(`Removed from wishlist`, { duration: 1800 });
        else toast.success(`${product.name} saved to wishlist`, { duration: 2000 });
      }
      return removing ? prev.filter((x) => x !== id) : [...prev, id];
    });
  }, []);
  const has = useCallback((id: string) => ids.includes(id), [ids]);

  return (
    <CartContext.Provider value={{ items, add, remove, setQty, clear, subtotal, count }}>
      <WishlistContext.Provider value={{ ids, toggle, has }}>
        <DrawerContext.Provider value={{ open, setOpen }}>
          <GiftContext.Provider value={{ giftWrap, setGiftWrap, giftNote, setGiftNote }}>
            {children}
          </GiftContext.Provider>
        </DrawerContext.Provider>
      </WishlistContext.Provider>
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart outside StoreProvider");
  return ctx;
};
export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist outside StoreProvider");
  return ctx;
};
export const useCartDrawer = () => {
  const ctx = useContext(DrawerContext);
  if (!ctx) throw new Error("useCartDrawer outside StoreProvider");
  return ctx;
};

export const useGift = () => {
  const ctx = useContext(GiftContext);
  if (!ctx) throw new Error("useGift outside StoreProvider");
  return ctx;
};

export const lineProduct = (l: CartLine): Product | undefined =>
  PRODUCTS.find((p) => p.id === l.id);

/** Luxury gift-wrapping fee (INR) — shared by cart & checkout. */
export const GIFT_WRAP_PRICE = 1500;
