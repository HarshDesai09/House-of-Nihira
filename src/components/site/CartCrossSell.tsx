import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { PRODUCTS, sellingPrice, formatPrice, type Product } from "@/data/products";
import { productPath } from "@/data/products";
import { isActive, useProductOverrides } from "@/data/overrides";
import { useCart } from "@/store/cart";

/**
 * "Complete the Look" for the bag. Recommends pieces to pair with what's
 * already in the cart — explicit `bundlesWith` links first, then a fallback of
 * pieces from the same collection or category so the strip is never empty.
 * Anything already in the bag is excluded.
 */
export function CartCrossSell() {
  useProductOverrides();
  const { items, add } = useCart();

  if (items.length === 0) return null;

  const inBag = new Set(items.map((l) => l.id));
  const cartProducts = items
    .map((l) => PRODUCTS.find((p) => p.id === l.id))
    .filter(Boolean) as Product[];

  const seen = new Set<string>();
  const pick = (p?: Product) => {
    if (!p || inBag.has(p.id) || seen.has(p.id) || !isActive(p)) return;
    seen.add(p.id);
  };

  // 1) Explicit bundle partners of what's in the bag.
  for (const p of cartProducts) {
    for (const id of p.bundlesWith ?? []) pick(PRODUCTS.find((x) => x.id === id));
  }
  // 2) Fallback — same collection, then same category, to fill up to 4.
  const collections = new Set(cartProducts.map((p) => p.collection));
  const categories = new Set(cartProducts.map((p) => p.category));
  if (seen.size < 4) {
    for (const p of PRODUCTS) if (collections.has(p.collection)) pick(p);
  }
  if (seen.size < 4) {
    for (const p of PRODUCTS) if (categories.has(p.category)) pick(p);
  }

  const recs = [...seen]
    .map((id) => PRODUCTS.find((p) => p.id === id)!)
    .slice(0, 4);

  if (recs.length === 0) return null;

  return (
    <div className="mt-12 pt-10 border-t border-border">
      <p className="eyebrow-gold">Complete the Look</p>
      <h2 className="mt-3 font-display text-3xl">Pairs beautifully with</h2>
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-5">
        {recs.map((p) => (
          <div key={p.id} className="group">
            <Link
              to="/collection/$productId"
              params={{ productId: productPath(p.id) }}
              className="block aspect-[4/5] bg-secondary/40 overflow-hidden"
            >
              <img
                src={p.gallery[0]}
                alt={p.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
              />
            </Link>
            <p className="mt-3 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              {p.collection}
            </p>
            <Link to="/collection/$productId" params={{ productId: productPath(p.id) }}>
              <h3 className="mt-1 font-display text-lg leading-tight underline-gold">{p.name}</h3>
            </Link>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-sm tabular-nums">{formatPrice(sellingPrice(p))}</span>
              <button
                onClick={() => add(p.id, { qty: 1 })}
                aria-label={`Add ${p.name} to bag`}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] border border-border hover:bg-foreground hover:text-background hover:border-foreground transition-colors"
              >
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
