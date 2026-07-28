import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getRecentlyViewed } from "@/store/cart";
import { PRODUCTS, sellingPrice } from "@/data/products";
import { PriceText } from "@/components/site/PriceTag";

export function RecentlyViewed({ excludeId }: { excludeId?: string }) {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    const recent = getRecentlyViewed().filter((id) => id !== excludeId);
    setIds(recent.slice(0, 4));
  }, [excludeId]);

  const products = ids
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as typeof PRODUCTS;

  if (products.length === 0) return null;

  return (
    <section className="py-14 lg:py-20 border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <p className="eyebrow mb-8">Recently Viewed</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 lg:gap-8">
          {products.map((p) => (
            <Link
              key={p.id}
              to="/shop/$productId"
              params={{ productId: p.id }}
              className="group block"
            >
              <div className="relative overflow-hidden bg-secondary/40 aspect-square">
                <img
                  src={p.gallery[0]}
                  alt={p.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                />
              </div>
              <div className="mt-3">
                <h3 className="font-display text-base leading-tight">{p.name}</h3>
                <PriceText
                  amount={sellingPrice(p)}
                  className="mt-1 block text-xs text-muted-foreground tabular-nums"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
