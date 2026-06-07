import { createFileRoute, Link } from "@tanstack/react-router";
import { Instagram, Heart, Quote } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { STORE } from "@/data/brand";
import heroRing from "@/assets/hero-ring-still.jpg";
import emeraldRing from "@/assets/p-ring-emerald.jpg";
import sapphireRing from "@/assets/p-ring-sapphire.jpg";
import necklace from "@/assets/p-necklace-1.jpg";
import earrings from "@/assets/p-earrings-1.jpg";
import bracelet from "@/assets/p-bracelet-1.jpg";
import pearlEarrings from "@/assets/p-earrings-pearl.jpg";
import feature from "@/assets/collection-feature.jpg";
import workshop from "@/assets/atelier-workshop.jpg";
import hands from "@/assets/atelier-hands.jpg";

export const Route = createFileRoute("/community")({
  component: CommunityPage,
  head: () => ({
    meta: [
      { title: "#MyNihira Community — House of Nihira" },
      {
        name: "description",
        content:
          "Real brides and clients wearing House of Nihira. Share your moment with #MyNihira.",
      },
    ],
  }),
});

const BRIDES = [
  {
    name: "Aanya & Vikram",
    location: "Udaipur Wedding",
    image: feature,
    piece: "Maharani Bridal Set",
    quote:
      "I felt like royalty. Every guest stopped to admire the kundan work — it was the heirloom I'll pass to my daughter.",
  },
  {
    name: "Riya Kapoor",
    location: "Mumbai Reception",
    image: necklace,
    piece: "Diamond Rivière Necklace",
    quote:
      "House of Nihira understood exactly what I wanted. The necklace caught light in every photo.",
  },
  {
    name: "Sneha & Arjun",
    location: "Goa Wedding",
    image: emeraldRing,
    piece: "Royal Emerald Halo Ring",
    quote:
      "He proposed with the emerald halo. Two years later, it still takes my breath away every morning.",
  },
];

const GALLERY = [
  { img: heroRing, user: "@priya.styles" },
  { img: earrings, user: "@the_jewel_diary" },
  { img: sapphireRing, user: "@anjali.k" },
  { img: necklace, user: "@meera_wears" },
  { img: bracelet, user: "@kavya.gold" },
  { img: pearlEarrings, user: "@ritu.shines" },
  { img: emeraldRing, user: "@nidhi.luxe" },
  { img: hands, user: "@sonal.b" },
  { img: workshop, user: "@deepa.jewels" },
  { img: feature, user: "@aditi.bride" },
  { img: heroRing, user: "@simran.k" },
  { img: necklace, user: "@pooja.elegance" },
];

function CommunityPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative h-[55vh] min-h-[420px] overflow-hidden">
        <img
          src={feature}
          alt="#MyNihira community"
          className="absolute inset-0 h-full w-full object-cover animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to top, rgba(10,18,13,0.92), rgba(10,18,13,0.4))" }}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 h-full flex flex-col justify-end pb-14">
          <p className="eyebrow-gold animate-fade-up delay-100">Real Stories</p>
          <h1 className="mt-4 font-display text-5xl sm:text-6xl lg:text-7xl text-[#F0EDE8] text-balance animate-fade-up delay-200">
            The <span className="text-gradient-gold">#MyNihira</span> Family
          </h1>
          <p className="mt-5 text-[#F0EDE8]/70 max-w-lg animate-fade-up delay-300">
            Brides, mothers, daughters and collectors — the people who make our jewellery come
            alive.
          </p>
        </div>
      </section>

      {/* Real brides */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="text-center mb-14">
            <p className="eyebrow-gold">Featured Brides</p>
            <h2 className="mt-3 font-display text-4xl lg:text-5xl">
              Their special day, our jewels
            </h2>
          </div>
          <div className="space-y-16 lg:space-y-24">
            {BRIDES.map((b, i) => (
              <div
                key={b.name}
                className={`grid lg:grid-cols-2 gap-10 lg:gap-16 items-center ${i % 2 === 1 ? "lg:[direction:rtl]" : ""}`}
              >
                <div className="relative [direction:ltr]">
                  <div className="absolute -inset-3 bg-gold-soft -z-10 translate-x-3 translate-y-3" />
                  <img
                    src={b.image}
                    alt={b.name}
                    className="w-full aspect-[4/5] object-cover shadow-luxe"
                  />
                </div>
                <div className="[direction:ltr]">
                  <Quote className="h-8 w-8 text-primary mb-5" />
                  <blockquote className="font-serif italic text-2xl lg:text-3xl leading-snug text-balance">
                    "{b.quote}"
                  </blockquote>
                  <div className="mt-8 border-t border-border pt-6">
                    <p className="font-display text-xl">{b.name}</p>
                    <p className="text-sm text-muted-foreground mt-1">{b.location}</p>
                    <p className="text-[11px] uppercase tracking-[0.22em] text-primary mt-3">
                      Wore the {b.piece}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* UGC gallery */}
      <section className="py-16 lg:py-24 bg-secondary border-y border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="text-center mb-12">
            <Instagram className="h-7 w-7 mx-auto text-primary mb-4" />
            <p className="eyebrow-gold">Tag Us to Be Featured</p>
            <h2 className="mt-3 font-display text-4xl lg:text-5xl">#MyNihira</h2>
            <p className="mt-4 text-muted-foreground max-w-md mx-auto">
              Share your House of Nihira moment on Instagram with #MyNihira for a chance to be
              featured here.
            </p>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 lg:gap-3">
            {GALLERY.map((g, i) => (
              <a
                key={i}
                href={STORE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden bg-background"
              >
                <img
                  src={g.img}
                  alt={g.user}
                  className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5">
                  <Heart className="h-4 w-4 text-white" />
                  <span className="text-[9px] text-white tracking-wide">{g.user}</span>
                </div>
              </a>
            ))}
          </div>

          <div className="mt-10 text-center">
            <a
              href={STORE.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
            >
              <Instagram className="h-4 w-4" /> Follow @house.of.nihira
            </a>
          </div>
        </div>
      </section>

      {/* Share your story CTA */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-2xl px-6 lg:px-10 text-center">
          <p className="eyebrow-gold">Got a Story?</p>
          <h2 className="mt-3 font-display text-4xl text-balance">We'd love to feature you</h2>
          <p className="mt-4 text-muted-foreground">
            Tag <strong className="text-foreground">#MyNihira</strong> or message us your moment —
            wedding, milestone, or everyday sparkle.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a
              href={`https://wa.me/${STORE.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-primary text-primary-foreground px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
            >
              Share via WhatsApp
            </a>
            <Link
              to="/shop"
              search={{ c: "bridal" }}
              className="border border-border px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
            >
              Shop Bridal
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
