import { formatPrice, sellingPrice, isOnSale, type Product } from "@/data/products";

/**
 * Renders a product's price. When on sale, shows the regular price
 * struck-through next to the discounted price.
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

/** A small "Sale" pill for product cards. */
export function SaleBadge({ product }: { product: Pick<Product, "price" | "salePrice"> }) {
  if (!isOnSale(product)) return null;
  return (
    <span className="absolute top-3 left-3 z-10 bg-primary text-primary-foreground text-[9px] uppercase tracking-[0.18em] px-2 py-1">
      Sale
    </span>
  );
}
