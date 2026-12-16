import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getRecentlyViewed } from "@/store/cart";
import { PRODUCTS, sellingPrice } from "@/data/products";
import { isActive, useProductOverrides } from "@/data/overrides";
import { productPath } from "@/data/products";
import { PriceText } from "@/components/site/PriceTag";
import { CardGallery } from "@/components/site/CardGallery";

export function RecentlyViewed({ excludeId }: { excludeId?: string }) {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    const recent = getRecentlyViewed().filter((id) => id !== excludeId);
    setIds(recent.slice(0, 4));
  }, [excludeId]);

  useProductOverrides();
  const products = ids
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is (typeof PRODUCTS)[number] => !!p && isActive(p));

  if (products.length === 0) return null;

  return (
    <section className="py-14 lg:py-20 border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <p className="eyebrow mb-8">Recently Viewed</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 lg:gap-8">
          {products.map((p) => (
            <div key={p.id} className="group block">
              <div className="relative overflow-hidden bg-secondary/40 aspect-square">
                <CardGallery
                  images={p.gallery}
                  alt={p.name}
                  imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                />
                <Link
                  to="/collection/$productId"
                  params={{ productId: productPath(p.id) }}
                  aria-label={p.name}
                  className="absolute inset-0 z-10"
                />
              </div>
              <Link
                to="/collection/$productId"
                params={{ productId: productPath(p.id) }}
                className="block mt-3"
              >
                <h3 className="font-display text-base leading-tight">{p.name}</h3>
                <PriceText
                  amount={sellingPrice(p)}
                  className="mt-1 block text-xs text-muted-foreground tabular-nums"
                />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
