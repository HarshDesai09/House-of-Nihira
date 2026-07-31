import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Gem, Star, Sparkles } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PRODUCTS, formatPrice, sellingPrice } from "@/data/products";
import { PriceText } from "@/components/site/PriceTag";

export const Route = createFileRoute("/birthstone")({
  component: BirthstonePage,
  head: () => ({
    meta: [
      { title: "Birthstone & Rashi Finder, House of Nihira" },
      {
        name: "description",
        content:
          "Discover your lucky gemstone by birth month or zodiac sign (rashi). Shop matching fine jewellery.",
      },
    ],
  }),
});

interface Rashi {
  sign: string;
  hindi: string;
  dates: string;
  stone: string;
  hindiStone: string;
  benefit: string;
  keyword: string;
}

const RASHIS: Rashi[] = [
  {
    sign: "Aries",
    hindi: "Mesh",
    dates: "Mar 21 – Apr 19",
    stone: "Red Coral",
    hindiStone: "Moonga",
    benefit: "Courage, energy & confidence",
    keyword: "ruby",
  },
  {
    sign: "Taurus",
    hindi: "Vrishabha",
    dates: "Apr 20 – May 20",
    stone: "Diamond",
    hindiStone: "Heera",
    benefit: "Luxury, love & prosperity",
    keyword: "diamond",
  },
  {
    sign: "Gemini",
    hindi: "Mithun",
    dates: "May 21 – Jun 20",
    stone: "Emerald",
    hindiStone: "Panna",
    benefit: "Wisdom & communication",
    keyword: "emerald",
  },
  {
    sign: "Cancer",
    hindi: "Karka",
    dates: "Jun 21 – Jul 22",
    stone: "Pearl",
    hindiStone: "Moti",
    benefit: "Calm, intuition & emotional balance",
    keyword: "pearl",
  },
  {
    sign: "Leo",
    hindi: "Simha",
    dates: "Jul 23 – Aug 22",
    stone: "Ruby",
    hindiStone: "Manik",
    benefit: "Power, vitality & leadership",
    keyword: "ruby",
  },
  {
    sign: "Virgo",
    hindi: "Kanya",
    dates: "Aug 23 – Sep 22",
    stone: "Emerald",
    hindiStone: "Panna",
    benefit: "Clarity & intellect",
    keyword: "emerald",
  },
  {
    sign: "Libra",
    hindi: "Tula",
    dates: "Sep 23 – Oct 22",
    stone: "Diamond",
    hindiStone: "Heera",
    benefit: "Harmony, beauty & balance",
    keyword: "diamond",
  },
  {
    sign: "Scorpio",
    hindi: "Vrishchik",
    dates: "Oct 23 – Nov 21",
    stone: "Red Coral",
    hindiStone: "Moonga",
    benefit: "Passion & transformation",
    keyword: "ruby",
  },
  {
    sign: "Sagittarius",
    hindi: "Dhanu",
    dates: "Nov 22 – Dec 21",
    stone: "Yellow Sapphire",
    hindiStone: "Pukhraj",
    benefit: "Wisdom, fortune & growth",
    keyword: "gold",
  },
  {
    sign: "Capricorn",
    hindi: "Makar",
    dates: "Dec 22 – Jan 19",
    stone: "Blue Sapphire",
    hindiStone: "Neelam",
    benefit: "Discipline & protection",
    keyword: "sapphire",
  },
  {
    sign: "Aquarius",
    hindi: "Kumbha",
    dates: "Jan 20 – Feb 18",
    stone: "Blue Sapphire",
    hindiStone: "Neelam",
    benefit: "Innovation & insight",
    keyword: "sapphire",
  },
  {
    sign: "Pisces",
    hindi: "Meena",
    dates: "Feb 19 – Mar 20",
    stone: "Yellow Sapphire",
    hindiStone: "Pukhraj",
    benefit: "Spirituality & compassion",
    keyword: "gold",
  },
];

function BirthstonePage() {
  const [selected, setSelected] = useState<Rashi | null>(null);

  const matches = selected
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(selected.keyword) ||
          p.meta.toLowerCase().includes(selected.keyword) ||
          p.description.toLowerCase().includes(selected.keyword),
      ).slice(0, 4)
    : [];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-2xl px-6 lg:px-10 text-center">
          <Star className="h-10 w-10 mx-auto text-primary mb-6" />
          <p className="eyebrow-gold">Astrology Meets Jewellery</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl text-balance">
            Find Your Lucky <em className="text-gold not-italic">Gemstone</em>
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed">
            In Vedic tradition, each zodiac sign (rashi) has an auspicious gemstone that brings
            fortune and balance. Select your sign to discover yours.
          </p>
        </div>
      </section>

      {/* Rashi grid */}
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {RASHIS.map((r) => (
              <button
                key={r.sign}
                onClick={() => {
                  setSelected(r);
                  window.scrollTo({ top: 400, behavior: "smooth" });
                }}
                className={`border p-5 text-left transition-all ${
                  selected?.sign === r.sign
                    ? "border-primary bg-secondary/50"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Gem
                    className={`h-4 w-4 ${selected?.sign === r.sign ? "text-primary" : "text-muted-foreground"}`}
                  />
                  <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    {r.dates}
                  </span>
                </div>
                <p className="font-display text-xl">{r.sign}</p>
                <p className="text-xs text-muted-foreground">
                  {r.hindi} · {r.hindiStone}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Result */}
      {selected && (
        <section className="py-14 lg:py-20 bg-secondary border-y border-border">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center mb-14">
              <div>
                <p className="eyebrow-gold">
                  {selected.sign} · {selected.hindi}
                </p>
                <h2 className="mt-4 font-display text-4xl lg:text-5xl">
                  Your stone is <em className="text-gold not-italic">{selected.stone}</em>
                </h2>
                <p className="mt-2 text-lg text-muted-foreground">({selected.hindiStone})</p>
                <p className="mt-6 text-base text-muted-foreground leading-relaxed max-w-md">
                  The {selected.stone} is believed to bring{" "}
                  <strong className="text-foreground">{selected.benefit.toLowerCase()}</strong> to
                  those born under {selected.sign}. Wear it close to your heart, or consult our
                  astrology team for a personalised recommendation.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    to="/consultation"
                    className="bg-primary text-primary-foreground px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
                  >
                    Book Gemstone Consultation
                  </Link>
                </div>
              </div>
              <div className="bg-background border border-border p-8">
                <Sparkles className="h-6 w-6 text-primary mb-4" />
                <p className="eyebrow-gold mb-4">Gemstone Benefits</p>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between border-b border-border pb-3">
                    <dt className="text-muted-foreground">Sign</dt>
                    <dd>
                      {selected.sign} ({selected.hindi})
                    </dd>
                  </div>
                  <div className="flex justify-between border-b border-border pb-3">
                    <dt className="text-muted-foreground">Dates</dt>
                    <dd>{selected.dates}</dd>
                  </div>
                  <div className="flex justify-between border-b border-border pb-3">
                    <dt className="text-muted-foreground">Gemstone</dt>
                    <dd className="text-primary font-medium">
                      {selected.stone} / {selected.hindiStone}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Brings</dt>
                    <dd className="text-right max-w-[55%]">{selected.benefit}</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Matching products */}
            {matches.length > 0 && (
              <div>
                <p className="eyebrow-gold mb-6">Pieces Featuring Your Stone</p>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                  {matches.map((p) => (
                    <Link
                      key={p.id}
                      to="/collection/$productId"
                      params={{ productId: p.id }}
                      className="group"
                    >
                      <div className="bg-background aspect-[3/4] overflow-hidden">
                        <img
                          src={p.gallery[0]}
                          alt={p.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                      <p className="mt-3 font-display text-base leading-tight">{p.name}</p>
                      <p className="text-xs text-primary mt-1"><PriceText amount={sellingPrice(p)} /></p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
