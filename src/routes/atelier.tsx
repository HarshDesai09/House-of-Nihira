/**
 * /atelier — brand heritage / craft story page.
 * Editorial long-scroll: hero, mission statement, image essay, values grid.
 */
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import workshop from "@/assets/atelier-workshop.jpg";
import hands from "@/assets/atelier-hands.jpg";
import feature from "@/assets/p-ring-emerald.jpg";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/atelier")({
  // Custom Design deactivated — redirect any direct visits to the homepage.
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
  component: AtelierPage,
  head: () => ({
    meta: [
      { title: "Custom Design Jewelry — Time Machine Kiosk" },
      {
        name: "description",
        content:
          "Create your own unique piece with our custom design service at Time Machine Kiosk, Arundel Mills, Hanover, MD.",
      },
      { property: "og:title", content: "Custom Design — Time Machine Kiosk" },
      {
        property: "og:description",
        content: "From sketch to heirloom — bespoke jewelry, designed with you in store.",
      },
      { property: "og:image", content: workshop },
      { name: "twitter:image", content: workshop },
    ],
  }),
});

const VALUES = [
  {
    n: "01",
    title: "Provenance",
    body: "Every stone is sourced through our long-standing relationships with mines and cutters in Antwerp, Jaipur, and Bogotá. Every piece carries a documented origin.",
  },
  {
    n: "02",
    title: "Hand-Craft",
    body: "Each Lumière piece is set by a single master jeweler from start to finish — averaging 84 hours from rough sketch to final polish.",
  },
  {
    n: "03",
    title: "Patience",
    body: "We do not chase trends. The pieces we made in 1908 remain in our collection today, looking as quietly modern now as they did then.",
  },
  {
    n: "04",
    title: "Guarantee",
    body: "Every Lumière creation is accompanied by a lifetime warranty and complimentary servicing — for as long as the piece exists.",
  },
];

function AtelierPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative h-[80svh] min-h-[600px] w-full overflow-hidden bg-ink text-ivory">
        <img
          src={workshop}
          alt="Custom design jewelry workshop"
          className="absolute inset-0 h-full w-full object-cover animate-ken-burns"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-black/70" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 h-full flex flex-col justify-end pb-16 lg:pb-24 pt-32">
          <p className="eyebrow text-ivory/80 animate-fade-up delay-100">
            Arundel Mills · Hanover, MD
          </p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-8xl leading-[0.95] text-balance animate-fade-up delay-200 max-w-4xl">
            Custom Design <em className="text-gold not-italic font-light">Jewelry</em>.
          </h1>
        </div>
      </section>

      {/* Manifesto */}
      <section className="py-24 lg:py-36">
        <div className="mx-auto max-w-4xl px-6 lg:px-10 text-center">
          <p className="eyebrow">About Time Machine Kiosk</p>
          <p className="mt-8 font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-balance">
            Create your own unique piece
            <span className="text-muted-foreground"> with our custom design service.</span>
          </p>
          <p className="mt-10 text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            From a single sketch to a finished heirloom — work directly with our jewelers to design
            rings, pendants, chains and more, made just for you.
          </p>
        </div>
      </section>

      {/* Image essay — split */}
      <section className="bg-secondary/40 py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <p className="eyebrow">The Setting</p>
            <h2 className="mt-5 font-display text-4xl lg:text-5xl leading-[1.05]">
              84 hours, on average, between a sketch and a finished ring.
            </h2>
            <p className="mt-7 text-base text-muted-foreground leading-relaxed max-w-md">
              The work is unhurried because the result must outlive us. Stones are chosen one by
              one. Every claw is hand-cut. Every polish stroke is measured against the last.
            </p>
          </div>
          <div className="lg:col-span-6 order-1 lg:order-2 relative">
            <div className="absolute -inset-4 bg-gold-soft -z-10 -translate-x-4 translate-y-4" />
            <img
              src={hands}
              alt="Master jeweler setting a stone"
              loading="lazy"
              className="w-full aspect-[4/5] object-cover shadow-luxe"
            />
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 lg:py-36">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="text-center">
            <p className="eyebrow">Our Standards</p>
            <h2 className="mt-5 font-display text-4xl lg:text-5xl">Four quiet promises.</h2>
          </div>
          <div className="mt-16 lg:mt-24 grid md:grid-cols-2 gap-12 lg:gap-x-20 lg:gap-y-16">
            {VALUES.map((v) => (
              <div key={v.n} className="border-t border-border pt-8">
                <div className="flex items-baseline gap-6">
                  <span className="font-display text-2xl text-primary tabular-nums">{v.n}</span>
                  <h3 className="font-display text-2xl lg:text-3xl">{v.title}</h3>
                </div>
                <p className="mt-5 text-base text-muted-foreground leading-relaxed">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA strip */}
      <section className="relative h-[60svh] min-h-[480px] overflow-hidden text-ivory">
        <img
          src={feature}
          alt="A Lumière emerald cocktail ring"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
        <div className="relative z-10 mx-auto max-w-7xl h-full px-6 lg:px-10 flex flex-col justify-center">
          <div className="max-w-2xl">
            <p className="eyebrow text-ivory/80">Visit Our Store</p>
            <h2 className="mt-5 font-display text-4xl lg:text-5xl text-balance">
              7000 Arundel Mills Cir R4, Hanover, MD.
            </h2>
            <p className="mt-5 text-ivory/80 max-w-md">
              Mon–Sat: 10am–7pm · Sun: 12pm–6pm. Walk in or call +1 314-243-5265.
            </p>
            <Link
              to="/shop"
              className="mt-8 self-start bg-ivory text-ink px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-gold transition-colors duration-500"
            >
              Start Design Now
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
