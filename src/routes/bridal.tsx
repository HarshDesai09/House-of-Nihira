import { createFileRoute, Link } from "@tanstack/react-router";
import { PRODUCTS } from "@/data/products";
import { productPath } from "@/data/products";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { JsonLd, breadcrumbSchema, ORIGIN } from "@/components/site/JsonLd";

const heroImg = "/img/collection-feature.jpg";

export const Route = createFileRoute("/bridal")({
  component: BridalPage,
  head: () => ({
    meta: [
      { title: "The Bridal Edit, House of Nihira" },
      {
        name: "description",
        content:
          "The Bridal Edit by House of Nihira — bridal sets, kundan & polki, and mangalsutra, handcrafted in our Secunderabad atelier. Book a bridal consultation.",
      },
      { property: "og:title", content: "The Bridal Edit, House of Nihira" },
      {
        property: "og:description",
        content:
          "Bridal jewellery for the beginning of forever — bridal sets, kundan, polki and mangalsutra.",
      },
    ],
    links: [{ rel: "canonical", href: `${ORIGIN}/bridal` }],
  }),
});

import { useProductOverrides } from "@/data/overrides";

// Computed per render, not at module load: admin overrides (e.g. deactivating
// a product) are applied to PRODUCTS after this module is first evaluated, so a
// module-level list would be stale and mismatch the server-rendered HTML.
const activeIn = (category: string) =>
  PRODUCTS.filter((p) => p.category === category && p.active !== false);

function ProductCard({ p }: { p: (typeof PRODUCTS)[number] }) {
  useProductOverrides();
  return (
    <Link
      to="/collection/$productId"
      params={{ productId: productPath(p.id) }}
      className="group block"
    >
      <div className="aspect-[4/5] overflow-hidden bg-secondary/40">
        <img
          src={p.gallery[0]}
          alt={p.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <p className="mt-4 text-[10px] uppercase tracking-[0.24em] text-gold-ink">{p.collection}</p>
      <h3 className="mt-1.5 font-display text-lg leading-snug">{p.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{p.meta}</p>
    </Link>
  );
}

function BridalPage() {
  useProductOverrides();
  const bridal = activeIn("bridal");
  const mangalsutra = activeIn("mangalsutra");
  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: ORIGIN },
          { name: "Bridal", url: `${ORIGIN}/bridal` },
        ])}
      />
      <Header />

      {/* Hero */}
      <section className="relative h-[78vh] min-h-[560px] overflow-hidden">
        <img
          src={heroImg}
          alt="The Bridal Edit, House of Nihira"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(10,18,13,0.92) 0%, rgba(10,18,13,0.45) 45%, rgba(10,18,13,0.2) 100%)",
          }}
        />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl items-end px-6 pb-20 text-ivory lg:px-10 lg:pb-28">
          <div className="max-w-xl">
            <p className="text-[11px] uppercase tracking-[0.42em] text-gold">The Bridal Edit</p>
            <h1 className="mt-5 font-display text-5xl leading-[0.98] text-balance sm:text-6xl lg:text-7xl">
              Jewellery for the beginning of forever
            </h1>
            <p className="mt-6 max-w-md leading-relaxed text-ivory/80">
              From the sacred mangalsutra to the grandest kundan set, each piece is handcrafted in
              our Secunderabad atelier for the day you'll remember always.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/collection"
                search={{ c: "bridal" }}
                className="bg-ivory px-9 py-4 text-[11px] uppercase tracking-[0.28em] text-ink transition-colors duration-500 hover:bg-gold"
              >
                Explore Bridal
              </Link>
              <Link
                to="/consultation"
                className="border border-ivory/40 px-9 py-4 text-[11px] uppercase tracking-[0.28em] text-ivory transition-colors duration-500 hover:border-ivory"
              >
                Book a Bridal Consultation
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Bridal sets */}
      <section className="section-y-lg">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mb-12 max-w-2xl lg:mb-16">
            <p className="eyebrow-gold">Bridal Sets</p>
            <h2 className="mt-4 font-display text-3xl text-balance sm:text-4xl lg:text-5xl">
              Heirlooms for the wedding day
            </h2>
            <p className="mt-5 leading-relaxed text-muted-foreground">
              Kundan, polki, temple and diamond bridal sets — crafted to be worn, treasured, and
              passed down.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-3 lg:gap-8">
            {bridal.slice(0, 6).map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
          <div className="mt-10">
            <Link
              to="/collection"
              search={{ c: "bridal" }}
              className="link-underline text-[11px] uppercase tracking-[0.28em] text-primary"
            >
              View all bridal
            </Link>
          </div>
        </div>
      </section>

      {/* Mangalsutra */}
      <section className="section-y-lg border-y border-border bg-secondary">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mb-12 max-w-2xl lg:mb-16">
            <p className="eyebrow-gold">Mangalsutra</p>
            <h2 className="mt-4 font-display text-3xl text-balance sm:text-4xl lg:text-5xl">
              The sacred thread, reimagined
            </h2>
            <p className="mt-5 leading-relaxed text-muted-foreground">
              Traditional and contemporary mangalsutra in BIS-hallmarked gold with certified
              diamonds.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-3 lg:gap-8">
            {mangalsutra.slice(0, 6).map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
          <div className="mt-10">
            <Link
              to="/collection"
              search={{ c: "mangalsutra" }}
              className="link-underline text-[11px] uppercase tracking-[0.28em] text-primary"
            >
              View all mangalsutra
            </Link>
          </div>
        </div>
      </section>

      {/* Complete the look */}
      <section className="section-y-lg">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow-gold">Complete the Look</p>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl">
            Pair with the collection
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {(
              [
                { label: "Necklaces", c: "necklaces" },
                { label: "Earrings", c: "earrings" },
                { label: "Bangles", c: "bangles" },
              ] as const
            ).map((cat) => (
              <Link
                key={cat.c}
                to="/collection"
                search={{ c: cat.c }}
                className="group flex items-center justify-between border border-border p-6 transition-colors hover:border-gold/50"
              >
                <span className="font-display text-2xl">{cat.label}</span>
                <span className="text-[11px] uppercase tracking-[0.28em] text-primary">
                  Explore
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bespoke bridal CTA */}
      <section className="section-y-lg text-ivory" style={{ backgroundColor: "#0A120D" }}>
        <div className="mx-auto max-w-3xl px-6 text-center lg:px-10">
          <p className="eyebrow-gold">Bespoke Bridal</p>
          <h2 className="mt-4 font-display text-3xl text-balance sm:text-4xl lg:text-5xl">
            Dreaming of something entirely your own?
          </h2>
          <p className="mt-6 leading-relaxed text-ivory/75">
            Commission a one-of-a-kind bridal set with our design team — from the first sketch to
            the finished heirloom.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              to="/build"
              className="bg-ivory px-9 py-4 text-[11px] uppercase tracking-[0.28em] text-ink transition-colors duration-500 hover:bg-gold"
            >
              Start a Bespoke Piece
            </Link>
            <Link
              to="/consultation"
              className="border border-ivory/40 px-9 py-4 text-[11px] uppercase tracking-[0.28em] text-ivory transition-colors duration-500 hover:border-ivory"
            >
              Book a Consultation
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
