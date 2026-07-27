import { Link } from "@tanstack/react-router";
import { PRODUCTS, sellingPrice } from "@/data/products";
import { isActive, useProductOverrides } from "@/data/overrides";
import { PriceText } from "@/components/site/PriceTag";

/**
 * Homepage strip of admin-picked Featured products. Re-renders when catalog
 * overrides load (featured flag is applied client-side from the admin store).
 */
export function FeaturedProducts() {
  useProductOverrides();
  const featured = PRODUCTS.filter((p) => p.featured && isActive(p)).slice(0, 4);
  if (featured.length === 0) return null;

  return (
    <section className="section-y border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14 lg:mb-16">
          <div>
            <p className="eyebrow-gold">Handpicked</p>
            <h2 className="mt-4 font-display text-3xl lg:text-5xl">Featured pieces</h2>
          </div>
          <Link
            to="/shop"
            className="shrink-0 text-[11px] uppercase tracking-[0.28em] link-underline text-muted-foreground hover:text-foreground"
          >
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-10">
          {featured.map((p) => (
            <Link
              key={p.id}
              to="/shop/$productId"
              params={{ productId: p.id }}
              className="group block"
            >
              <div className="relative overflow-hidden bg-secondary/40 aspect-[4/5] transition-shadow duration-700 group-hover:shadow-luxe">
                <img
                  src={p.gallery[0]}
                  alt={p.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-105"
                />
                {p.gallery[1] && (
                  <img
                    src={p.gallery[1]}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
                  />
                )}
                <span className="absolute top-3 left-3 px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-gold bg-background/80 backdrop-blur-sm border border-gold/30">
                  Featured
                </span>
              </div>
              <div className="mt-5">
                <h3 className="font-display text-lg leading-tight underline-gold">{p.name}</h3>
                <PriceText
                  amount={sellingPrice(p)}
                  className="mt-1.5 block text-sm text-muted-foreground tabular-nums"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
