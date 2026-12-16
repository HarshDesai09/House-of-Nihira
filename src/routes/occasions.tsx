import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, Gift, Heart, Sparkles, Baby, Crown } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PRODUCTS, formatPrice, type Category } from "@/data/products";
import { OCCASIONS, MUHURAT_DATES, type Occasion } from "@/data/content/occasions";
import { SEO } from "@/config/seo";
import { pageHead } from "@/components/site/JsonLd";
const feature = "/img/collection-feature.jpg";

export const Route = createFileRoute("/occasions")({
  component: OccasionsPage,
  head: () =>
    pageHead({
      title: SEO["/occasions"].title,
      description: SEO["/occasions"].description,
      path: "/occasions",
    }),
});

import { useProductOverrides, visibleProducts } from "@/data/overrides";

function OccasionsPage() {
  useProductOverrides();
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative h-[50vh] min-h-[380px] overflow-hidden">
        <img
          src={feature}
          alt="Shop by occasion"
          className="absolute inset-0 h-full w-full object-cover animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(to right, rgba(10,18,13,0.9), rgba(10,18,13,0.5))",
          }}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 h-full flex flex-col justify-center">
          <p className="eyebrow-gold animate-fade-up delay-100">Curated Edits</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-[#F0EDE8] text-balance max-w-2xl animate-fade-up delay-200">
            Shop by <em className="text-gold not-italic">Occasion</em>
          </h1>
          <p className="mt-5 text-[#F0EDE8]/65 max-w-md animate-fade-up delay-300">
            The right jewel for every moment that matters, from weddings to festivals to first
            milestones.
          </p>
        </div>
      </section>

      {/* Muhurat reminder strip */}
      <section className="bg-secondary border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-6">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="h-4 w-4 text-primary" />
            <p className="eyebrow-gold">Upcoming Auspicious Dates</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {MUHURAT_DATES.map((m) => (
              <div key={m.name} className="border-l-2 border-primary pl-4">
                <p className="text-sm font-medium">{m.name}</p>
                <p className="text-xs text-primary mt-0.5">{m.date}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{m.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Occasion tiles */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {OCCASIONS.map((occ) => {
              const products = OCCASIONS_PRODUCTS(occ);
              return (
                <div
                  key={occ.id}
                  className="group border border-border hover:border-primary/40 transition-colors overflow-hidden"
                >
                  <div className="relative h-48 overflow-hidden bg-ink">
                    <div className="grid grid-cols-3 h-full">
                      {products.slice(0, 3).map((p) => (
                        <img
                          key={p.id}
                          src={p.gallery[0]}
                          alt=""
                          className="h-full w-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition-all duration-700"
                        />
                      ))}
                    </div>
                    <div
                      className={`absolute inset-0 bg-gradient-to-t ${occ.accent} to-transparent`}
                    />
                    <div className="absolute bottom-0 left-0 p-5">
                      <occ.icon className="h-6 w-6 text-[#D4AF37] mb-2" />
                      <h3 className="font-display text-2xl text-[#F0EDE8]">{occ.title}</h3>
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-sm text-muted-foreground">{occ.subtitle}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {occ.categories.map((c) => (
                        <Link
                          key={c}
                          to="/collection"
                          search={{ c }}
                          className="text-[10px] uppercase tracking-[0.2em] border border-border px-3 py-1.5 hover:border-primary hover:text-primary transition-colors"
                        >
                          {c}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Gifting concierge CTA */}
      <section className="py-16 lg:py-24 bg-secondary border-t border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
          <Gift className="h-9 w-9 mx-auto text-primary mb-5" />
          <p className="eyebrow-gold">Not Sure What to Choose?</p>
          <h2 className="mt-4 font-display text-4xl lg:text-5xl text-balance">
            Let our Gifting Concierge help
          </h2>
          <p className="mt-5 text-muted-foreground leading-relaxed max-w-lg mx-auto">
            Tell us the occasion, budget, and who it's for, our jewellery experts will personally
            curate a selection just for you, over WhatsApp or a video call.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/consultation"
              className="bg-primary text-primary-foreground px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
            >
              Book Gifting Concierge
            </Link>
            <Link
              to="/gift-cards"
              className="border border-border px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
            >
              Send a Gift Card
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function OCCASIONS_PRODUCTS(occ: Occasion) {
  const visible = visibleProducts();
  const matched = visible.filter((p) => occ.categories.includes(p.category));
  return matched.length >= 3 ? matched : visible.slice(0, 3);
}
