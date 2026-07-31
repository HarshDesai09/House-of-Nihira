import type { Product } from "@/data/products";

/** True when a piece has a known, low stock level worth flagging. */
export const isLowStock = (p: Pick<Product, "stock">) =>
  p.stock !== undefined && p.stock <= 3;

/**
 * A subtle scarcity cue — "Only 2 left" / "Last one" — mirroring the wishlist
 * page. Inline text (not a corner pill) so it never collides with the
 * Sale / New / Best Seller badges already anchored top-left on product cards.
 * Renders nothing when stock is unknown or comfortable.
 */
export function StockNote({
  product,
  className = "",
}: {
  product: Pick<Product, "stock">;
  className?: string;
}) {
  if (!isLowStock(product)) return null;
  const last = product.stock === 1;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] ${
        last ? "text-destructive" : "text-amber-700"
      } ${className}`}
    >
      <span
        className={`inline-block h-1.5 w-1.5 rounded-full ${
          last ? "bg-destructive" : "bg-amber-500"
        }`}
      />
      {last ? "Last one" : `Only ${product.stock} left`}
    </span>
  );
}
