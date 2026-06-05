/**
 * Client-side application of admin product overrides.
 *
 * The catalog in products.ts is static and read synchronously in dozens of
 * places. Rather than thread async data through all of them, we fetch the
 * admin overrides once at app start and mutate the shared PRODUCTS objects in
 * place. Because every consumer holds a reference to the same object, the new
 * name/price/image/active value is reflected everywhere on the next render.
 *
 * `useProductOverrides()` (a useSyncExternalStore hook) lets a page re-render
 * once the overrides have been applied.
 */
import { useSyncExternalStore } from "react";
import { PRODUCTS, type Product } from "./products";

export interface RawOverride {
  productId: string;
  name?: string | null;
  price?: number | null;
  image?: string | null;
  active?: boolean | null;
}

let version = 0;
const listeners = new Set<() => void>();

/** Mutate the in-memory catalog with admin overrides, then notify subscribers. */
export function applyProductOverrides(overrides: RawOverride[]) {
  for (const o of overrides) {
    const p = PRODUCTS.find((x) => x.id === o.productId);
    if (!p) continue;
    if (o.name != null && o.name !== "") p.name = o.name;
    if (o.price != null) p.price = o.price;
    if (o.image != null && o.image !== "") p.gallery = [o.image, ...p.gallery.slice(1)];
    if (o.active != null) p.active = o.active;
  }
  version++;
  listeners.forEach((l) => l());
}

/** A product is shown on the storefront unless explicitly deactivated. */
export const isActive = (p: Product) => p.active !== false;

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
const getSnapshot = () => version;

/** Re-render when product overrides are applied. Returns a version counter. */
export function useProductOverrides() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
