import { formatPrice, sellingPrice, isOnSale, type Product } from "@/data/products";
import { usePriceOnRequest } from "@/data/priceMode";

/**
 * Renders a product's price. When on sale, shows the regular price
 * struck-through next to the discounted price. In price-on-request mode the
 * price is hidden entirely (renders nothing) — the WhatsApp enquiry CTA is the
 * price signal, so no "Price on request" clutter appears on cards.
 */
export function PriceTag({
  product,
  className = "",
  format = formatPrice,
}: {
  product: Pick<Product, "price" | "salePrice">;
  className?: string;
  /** Optional formatter (e.g. currency conversion) applied to each amount. */
  format?: (n: number) => string;
}) {
  const poa = usePriceOnRequest();
  if (poa) return null;
  if (!isOnSale(product)) return <span className={className}>{format(product.price)}</span>;
  return (
    <span className={className}>
      <span className="text-primary">{format(sellingPrice(product))}</span>
      <span className="ml-2 text-muted-foreground line-through decoration-1">
        {format(product.price)}
      </span>
    </span>
  );
}

/**
 * Renders a single already-resolved amount (e.g. a selling price). Renders
 * nothing in price-on-request mode. Drop-in for inline `{formatPrice(...)}` /
 * `{convert(...)}` spans.
 */
export function PriceText({
  amount,
  className = "",
  format = formatPrice,
}: {
  amount: number;
  className?: string;
  format?: (n: number) => string;
}) {
  const poa = usePriceOnRequest();
  if (poa) return null;
  return <span className={className}>{format(amount)}</span>;
}

/** A small "Sale" pill for product cards. Hidden in Price-on-request mode. */
export function SaleBadge({ product }: { product: Pick<Product, "price" | "salePrice"> }) {
  const poa = usePriceOnRequest();
  if (poa || !isOnSale(product)) return null;
  return (
    <span className="absolute top-3 left-3 z-10 bg-primary text-primary-foreground text-[9px] uppercase tracking-[0.18em] px-2 py-1">
      Sale
    </span>
  );
}
