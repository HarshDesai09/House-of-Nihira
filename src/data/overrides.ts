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
import { PRODUCTS, assignSlug, type Product, type Category } from "./products";

export interface RawOverride {
  productId: string;
  name?: string | null;
  price?: number | null;
  salePrice?: number | null;
  image?: string | null;
  images?: string[] | null;
  description?: string | null;
  collection?: string | null;
  certification?: string | null;
  sizes?: string[] | null;
  weightGrams?: number | null;
  specs?: { label: string; value: string }[] | null;
  active?: boolean | null;
  featured?: boolean | null;
  video?: string | null;
  dynamicPricing?: boolean | null;
  karat?: number | null;
  makingPct?: number | null;
  stoneValue?: number | null;
  /** True when base64 image data was stripped from the bulk payload and must be
   *  lazy-loaded via applyProductMedia. */
  hasMedia?: boolean;
}

let version = 0;
const listeners = new Set<() => void>();

/** Fields an admin override can change. */
const OVERRIDABLE = [
  "name",
  "price",
  "salePrice",
  "gallery",
  "description",
  "collection",
  "certification",
  "sizes",
  "weightGrams",
  "specs",
  "active",
  "featured",
  "video",
  "dynamicPricing",
  "karat",
  "makingPct",
  "stoneValue",
] as const;
type Overridable = Pick<Product, (typeof OVERRIDABLE)[number]>;

/**
 * Each product's values before any override touched it. `overrides` is always
 * the full current set, so every apply first restores these and then
 * re-applies. Without this, a cleared field (or a deleted override row) would
 * keep its old value in a long-lived server process until it restarted.
 */
const baseline = new Map<string, Overridable>();

function snapshot(p: Product): Overridable {
  const s = {} as Record<string, unknown>;
  for (const k of OVERRIDABLE) s[k] = p[k];
  return s as Overridable;
}

/** Mutate the in-memory catalog with admin overrides, then notify subscribers. */
export function applyProductOverrides(overrides: RawOverride[]) {
  for (const [id, base] of baseline) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) continue;
    const renamed = p.name !== base.name;
    Object.assign(p, base);
    if (renamed) assignSlug(p);
  }
  for (const o of overrides) {
    const p = PRODUCTS.find((x) => x.id === o.productId);
    if (!p) continue;
    if (!baseline.has(p.id)) baseline.set(p.id, snapshot(p));
    // A name change must refresh the URL slug so the link tracks the new name.
    if (o.name != null && o.name !== "" && o.name !== p.name) {
      p.name = o.name;
      assignSlug(p);
    }
    if (o.price != null) p.price = o.price;
    if (o.salePrice != null) p.salePrice = o.salePrice > 0 ? o.salePrice : undefined;
    // A full gallery override wins; otherwise a single image replaces the first.
    if (o.images != null && o.images.length > 0) p.gallery = o.images;
    else if (o.image != null && o.image !== "") p.gallery = [o.image, ...p.gallery.slice(1)];
    if (o.description != null && o.description !== "") p.description = o.description;
    if (o.collection != null && o.collection !== "") p.collection = o.collection;
    if (o.certification != null && o.certification !== "") p.certification = o.certification;
    if (o.sizes != null && o.sizes.length > 0) p.sizes = o.sizes;
    if (o.weightGrams != null) p.weightGrams = o.weightGrams;
    if (o.specs != null && o.specs.length > 0) p.specs = o.specs;
    if (o.active != null) p.active = o.active;
    if (o.featured != null) p.featured = o.featured;
    if (o.video != null && o.video !== "") p.video = o.video;
    if (o.dynamicPricing != null) p.dynamicPricing = o.dynamicPricing;
    if (o.karat != null) p.karat = o.karat;
    if (o.makingPct != null) p.makingPct = o.makingPct;
    if (o.stoneValue != null) p.stoneValue = o.stoneValue;
  }
  version++;
  listeners.forEach((l) => l());
}

/**
 * Apply lazily-loaded image data (base64 or URL) fetched per product for rows
 * flagged `hasMedia`. Mutates the in-memory gallery and re-renders subscribers,
 * so images fill in progressively without bloating the initial catalog fetch.
 */
export function applyProductMedia(media: Record<string, { image?: string; images?: string[] }>) {
  let changed = false;
  for (const [id, m] of Object.entries(media)) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) continue;
    if (m.images && m.images.length > 0) p.gallery = m.images;
    else if (m.image) p.gallery = [m.image, ...p.gallery.slice(1)];
    else continue;
    changed = true;
  }
  if (changed) {
    version++;
    listeners.forEach((l) => l());
  }
}

export interface RawCustomProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  collection: string;
  price: number;
  salePrice?: number;
  image: string;
  images?: string[];
  description: string;
  weightGrams?: number;
  material?: string;
  certification?: string;
  sizes?: string[];
  specs?: { label: string; value: string }[];
  video?: string;
  featured?: boolean;
  dynamicPricing?: boolean;
  karat?: number;
  makingPct?: number;
  stoneValue?: number;
  badge?: string;
  active?: boolean;
  /** True when base64 image data was stripped from the bulk payload. */
  hasMedia?: boolean;
}

/** Append admin-created products to the in-memory catalog (idempotent). */
export function addCustomProducts(items: RawCustomProduct[]) {
  let changed = false;
  // `items` is the full current list. Drop custom products that were deleted
  // in admin since the last call, so a long-lived server process stops
  // showing them.
  const current = new Set(items.map((c) => c.id));
  for (const id of [...customIds]) {
    if (current.has(id)) continue;
    const i = PRODUCTS.findIndex((p) => p.id === id);
    if (i >= 0) PRODUCTS.splice(i, 1);
    customIds.delete(id);
    baseline.delete(id);
    changed = true;
  }
  for (const c of items) {
    const existing = PRODUCTS.findIndex((p) => p.id === c.id);
    // A static catalog product with the same id always wins.
    if (existing >= 0 && !customIds.has(c.id)) continue;
    const built = buildCustomProduct(c);
    if (existing >= 0) {
      // Refresh an already-added custom product with its latest admin edits.
      const p = PRODUCTS[existing];
      const renamed = p.name !== built.name;
      Object.assign(p, built, { slug: p.slug });
      baseline.delete(p.id);
      if (renamed) assignSlug(p);
      changed = true;
      continue;
    }
    PRODUCTS.push(built);
    customIds.add(c.id);
    assignSlug(built);
    changed = true;
  }
  if (changed) {
    version++;
    listeners.forEach((l) => l());
  }
}

/** Ids of products added by addCustomProducts (as opposed to the static catalog). */
const customIds = new Set<string>();

function buildCustomProduct(c: RawCustomProduct): Product {
  return {
    id: c.id,
    sku: c.sku,
    name: c.name,
    category: (c.category as Category) || "rings",
    collection: c.collection || "Bespoke",
    meta: c.material?.trim() || "Bespoke creation",
    price: c.price,
    salePrice: c.salePrice && c.salePrice > 0 ? c.salePrice : undefined,
    gallery: c.images && c.images.length > 0 ? c.images : c.image ? [c.image] : [],
    description: c.description || "",
    details: [
      "Handcrafted in our Secunderabad atelier",
      "BIS Hallmarked gold",
      "Certificate of authenticity included",
    ],
    weightGrams: c.weightGrams != null && c.weightGrams > 0 ? c.weightGrams : undefined,
    certification: c.certification?.trim() || undefined,
    sizes: c.sizes && c.sizes.length > 0 ? c.sizes : undefined,
    video: c.video?.trim() || undefined,
    featured: c.featured || undefined,
    dynamicPricing: c.dynamicPricing || undefined,
    karat: c.karat ?? undefined,
    makingPct: c.makingPct ?? undefined,
    stoneValue: c.stoneValue ?? undefined,
    badge: c.badge === "new" || c.badge === "bestseller" ? c.badge : undefined,
    // Admin-provided spec rows win; otherwise derive a basic sheet.
    specs:
      c.specs && c.specs.length > 0
        ? c.specs
        : [
            ...(c.material?.trim() ? [{ label: "Metal", value: c.material.trim() }] : []),
            ...(c.weightGrams != null && c.weightGrams > 0
              ? [{ label: "Weight", value: `${c.weightGrams} g` }]
              : []),
            ...(c.sku ? [{ label: "SKU", value: c.sku }] : []),
          ],
    active: c.active ?? true,
  };
}

/** A product is shown on the storefront unless explicitly deactivated. */
export const isActive = (p: Product) => p.active !== false;

/**
 * Products shown on the storefront: everything except those hidden in admin.
 * Use this, not PRODUCTS, for any list a visitor sees (search, suggestions,
 * collections, related pieces). PRODUCTS is only for lookups by id/slug and
 * admin. Call `useProductOverrides()` in the component so it re-renders when
 * admin changes load.
 */
export const visibleProducts = (): Product[] => PRODUCTS.filter(isActive);

/**
 * Categories that currently have at least one active product. Used to hide
 * empty categories (all products deactivated) from the shop menus. Reactive —
 * call `useProductOverrides()` in the component so it recomputes once overrides
 * load (e.g. a category reappears when a real product is added to it).
 */
export function activeCategories(): Set<Category> {
  const s = new Set<Category>();
  for (const p of PRODUCTS) if (isActive(p)) s.add(p.category);
  return s;
}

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
