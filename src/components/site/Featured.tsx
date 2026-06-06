import { Link } from "@tanstack/react-router";
import hands from "@/assets/atelier-hands.jpg";
import { NEW_ARRIVALS } from "@/data/products";
import { useProductOverrides, isActive } from "@/data/overrides";
import { useCurrency } from "@/store/ui";

export function Featured() {
  const { convert } = useCurrency();
  useProductOverrides(); // re-render once admin overrides load
  const items = NEW_ARRIVALS.filter(isActive);
  return (
    <section id="featured" className="bg-secondary py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Editorial split */}
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center mb-20 lg:mb-28">
          <div className="relative">
            <div className="absolute -inset-3 bg-gold-soft -z-10 translate-x-3 translate-y-3" />
            <img
              src={hands}
              alt="House of Nihira karigars at work"
              loading="lazy"
              className="w-full aspect-[4/5] object-cover shadow-luxe"
            />
          </div>
          <div>
            <p className="eyebrow-gold">Master Karigars</p>
            <h2 className="mt-5 font-display text-4xl sm:text-5xl lg:text-[3.25rem] leading-[1.05] text-balance text-foreground">
              84 hours from sketch to heirloom.
            </h2>
            <p className="mt-7 text-base text-muted-foreground leading-relaxed max-w-md">
              Every House of Nihira piece is crafted by hand in our Mumbai atelier. Our master
              karigars — some from families that have crafted jewellery for three generations —
              spend days on a single piece so that you have it for a lifetime.
            </p>
            <div className="mt-8 flex flex-wrap gap-6">
              <Link
                to="/atelier"
                className="inline-block link-underline text-[11px] uppercase tracking-[0.28em] text-gold"
              >
                Our Craft →
              </Link>
              <Link
                to="/about"
                className="inline-block link-underline text-[11px] uppercase tracking-[0.28em] text-muted-foreground hover:text-gold transition-colors"
              >
                Our Heritage →
              </Link>
            </div>
          </div>
        </div>

        {/* New arrivals */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="eyebrow-gold">Just Arrived</p>
            <h3 className="mt-3 font-display text-3xl lg:text-4xl text-foreground">New Arrivals</h3>
          </div>
          <Link
            to="/shop"
            className="hidden sm:block link-underline text-[11px] uppercase tracking-[0.28em] text-muted-foreground hover:text-gold transition-colors"
          >
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-7">
          {items.map((p) => (
            <Link
              key={p.id}
              to="/shop/$productId"
              params={{ productId: p.id }}
              className="group block"
            >
              <div className="relative overflow-hidden bg-background/20 aspect-[3/4]">
                <img
                  src={p.gallery[0]}
                  alt={p.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105 opacity-80 group-hover:opacity-100"
                />
                <span className="absolute top-3 left-3 bg-gold text-black px-2.5 py-1 text-[8px] uppercase tracking-[0.26em] font-medium">
                  New
                </span>
              </div>
              <div className="mt-4 flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-lg text-foreground leading-tight">{p.name}</h4>
                  <p className="mt-0.5 text-xs text-muted-foreground">{p.meta}</p>
                </div>
                <span className="text-sm tabular-nums text-gold font-medium shrink-0">
                  {convert(p.price)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
