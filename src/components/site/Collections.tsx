import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import necklace from "@/assets/p-necklace-1.jpg";
import earrings from "@/assets/p-earrings-1.jpg";
import ring from "@/assets/p-ring-emerald.jpg";
import pendant from "@/assets/product-necklace.jpg";
import bracelet from "@/assets/p-bracelet-1.jpg";
import sapphire from "@/assets/p-ring-sapphire.jpg";
import heroRing from "@/assets/hero-ring-still.jpg";
import feature from "@/assets/collection-feature.jpg";
import workshop from "@/assets/atelier-workshop.jpg";
import hands from "@/assets/atelier-hands.jpg";
import type { Category } from "@/data/products";

const CATEGORIES: { title: string; subtitle: string; image: string; c: Category; span?: string }[] =
  [
    { title: "Rings", subtitle: "Solitaires, halos & navratna", image: ring, c: "rings" },
    { title: "Earrings", subtitle: "Jhumkas, chandbalis & studs", image: earrings, c: "earrings" },
    {
      title: "Necklaces",
      subtitle: "Rivières, haars & chokers",
      image: necklace,
      c: "necklaces",
      span: "md:col-span-2",
    },
    { title: "Bangles", subtitle: "Kadhas, diamond & meenakari", image: bracelet, c: "bangles" },
    { title: "Pendants", subtitle: "Om, Ganesha & solitaire", image: pendant, c: "pendants" },
    {
      title: "Bridal",
      subtitle: "Complete sets for your big day",
      image: feature,
      c: "bridal",
      span: "md:col-span-2",
    },
    {
      title: "Mangalsutra",
      subtitle: "Classic, modern & regional",
      image: heroRing,
      c: "mangalsutra",
    },
    { title: "Chains", subtitle: "Rope, Byzantine & figaro", image: sapphire, c: "chains" },
    { title: "Bracelets", subtitle: "Tennis, kundan & gold kara", image: hands, c: "bracelets" },
    { title: "Brooches", subtitle: "Peacock, lotus & art deco", image: workshop, c: "brooches" },
  ];

export function Collections() {
  return (
    <section id="collections" className="bg-background py-20 sm:py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col items-center text-center mb-14 lg:mb-20">
          <p className="eyebrow-gold">Our Collections</p>
          <h2 className="mt-5 font-display font-normal text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.05] text-balance max-w-2xl text-foreground">
            Ten categories. One <em className="text-gradient-gold not-italic">House</em>.
          </h2>
          <span className="mt-7 block h-px w-16 bg-gold/50" />
          <p className="mt-6 text-muted-foreground max-w-md text-sm leading-relaxed">
            From everyday diamonds to heritage bridal sets — every piece handcrafted in our Mumbai
            atelier.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.title}
              to="/shop"
              search={{ c: cat.c }}
              className={`group relative block overflow-hidden bg-ink aspect-[3/4] ${cat.span ?? ""}`}
            >
              <img
                src={cat.image}
                alt={cat.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-110 opacity-70 group-hover:opacity-85"
              />
              {/* Gold vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
              <div className="absolute inset-x-0 bottom-0 p-5 lg:p-7 text-ivory">
                <p className="text-[9px] uppercase tracking-[0.32em] text-gold/70 mb-2">
                  {cat.subtitle}
                </p>
                <div className="flex items-end justify-between gap-2">
                  <h3 className="font-display text-2xl lg:text-3xl text-ivory">{cat.title}</h3>
                  <ArrowUpRight className="h-5 w-5 text-gold/70 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-gold shrink-0" />
                </div>
              </div>
              {/* Gold border on hover */}
              <div className="absolute inset-0 border border-transparent group-hover:border-gold/30 transition-colors duration-700" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
