import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { BESTSELLERS, sellingPrice } from "@/data/products";
import { useProductOverrides, isActive } from "@/data/overrides";
import { useWishlist } from "@/store/cart";
import { useCurrency } from "@/store/ui";
import { PriceText } from "@/components/site/PriceTag";

export function BestSellers() {
  const { has, toggle } = useWishlist();
  const { convert } = useCurrency();
  useProductOverrides(); // re-render once admin overrides load
  const items = BESTSELLERS.filter(isActive);

  return (
    <section className="section-y-lg bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex items-end justify-between mb-12 lg:mb-16">
          <div>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl text-foreground">Best Sellers</h2>
          </div>
          <Link
            to="/shop"
            className="hidden sm:block link-underline text-[11px] uppercase tracking-[0.28em] text-muted-foreground hover:text-gold transition-colors"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-8">
          {items.map((p) => (
            <div key={p.id} className="group">
              <div className="relative overflow-hidden bg-secondary aspect-[3/4] transition-shadow duration-700 group-hover:shadow-luxe">
                <Link
                  to="/shop/$productId"
                  params={{ productId: p.id }}
                  className="block absolute inset-0"
                >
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
                </Link>
                {/* Best Seller badge */}
                <span className="absolute top-3 left-3 bg-primary text-primary-foreground px-2.5 py-1 text-[8px] uppercase tracking-[0.26em] font-medium">
                  Best Seller
                </span>
                {/* Wishlist */}
                <button
                  onClick={() => toggle(p.id)}
                  aria-label="Save to wishlist"
                  className="absolute top-3 right-3 min-h-11 min-w-11 inline-flex items-center justify-center bg-black/60 backdrop-blur-sm hover:bg-black/80 transition-colors"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${has(p.id) ? "fill-primary text-primary" : "text-ivory"}`}
                  />
                </button>
                {/* Quick view on hover */}
                <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-400 bg-black/90 backdrop-blur-sm py-3 text-center">
                  <Link
                    to="/shop/$productId"
                    params={{ productId: p.id }}
                    className="text-[10px] uppercase tracking-[0.28em] text-gold"
                  >
                    View Details
                  </Link>
                </div>
              </div>
              <Link to="/shop/$productId" params={{ productId: p.id }} className="block mt-4">
                <p className="text-[9px] uppercase tracking-[0.26em] text-gold-ink mb-1">
                  {p.collection}
                </p>
                <h3 className="font-display text-lg text-foreground leading-tight underline-gold">
                  {p.name}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">{p.meta}</p>
                <PriceText
                  amount={sellingPrice(p)}
                  format={convert}
                  className="mt-2 block text-sm tabular-nums text-gold font-medium"
                />
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center sm:hidden">
          <Link
            to="/shop"
            className="text-[11px] uppercase tracking-[0.28em] text-gold link-underline"
          >
            View All Best Sellers →
          </Link>
        </div>
      </div>
    </section>
  );
}
