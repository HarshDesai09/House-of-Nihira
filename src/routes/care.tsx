import { createFileRoute, Link } from "@tanstack/react-router";
import { Gem, Droplets, Sun, Shield, AlertTriangle } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import hands from "@/assets/atelier-hands.jpg";

export const Route = createFileRoute("/care")({
  component: CarePage,
  head: () => ({
    meta: [
      { title: "Jewelry Care Guide — Time Machine Kiosk" },
      {
        name: "description",
        content:
          "How to clean, store, and care for your gold, diamond, pearl, and gemstone jewelry.",
      },
    ],
  }),
});

const GUIDES = [
  {
    icon: Gem,
    title: "Diamonds & Gemstones",
    steps: [
      "Soak in warm (not hot) water with one drop of mild dish soap for 10 minutes.",
      "Gently brush the setting and stone with a soft toothbrush.",
      "Rinse thoroughly under warm running water.",
      "Pat dry with a lint-free or microfibre cloth — never paper towel.",
      "For emeralds, opals, and turquoise: skip the soak — wipe with a damp cloth only.",
    ],
    avoid: "Avoid bleach, chlorine, and ammonia — they damage metal and can loosen prongs.",
  },
  {
    icon: Droplets,
    title: "Gold & Platinum",
    steps: [
      "Warm soapy water with a soft brush is safe for all karat gold and platinum.",
      "Polish with a jeweler's cloth to restore shine after cleaning.",
      "Rhodium-plated white gold may show a slight yellow tint over time — we re-plate for free at your annual inspection.",
      "Store chains flat or hung to prevent kinking.",
    ],
    avoid: "Avoid wearing in pools or hot tubs — chlorine pits gold over time.",
  },
  {
    icon: Sun,
    title: "Pearls",
    steps: [
      "Wipe pearls after every wear with a damp, clean cloth to remove body oils and perfume.",
      "Never soak pearls — water weakens the silk thread and damages the nacre.",
      "Store flat (not hung) in a soft pouch, away from other jewelry that can scratch them.",
      "Have pearl strands re-strung every 2–3 years if worn frequently.",
    ],
    avoid: "Never spray perfume, hairspray, or sunscreen while wearing pearls.",
  },
  {
    icon: Shield,
    title: "Storage",
    steps: [
      "Store each piece separately in its pouch or a lined box to prevent scratching.",
      "Keep jewelry away from direct sunlight and humidity — both cause discoloration.",
      "Remove jewelry before exercise, swimming, sleeping, and household cleaning.",
      "Use anti-tarnish strips in your jewelry box if storing silver pieces.",
    ],
    avoid: "Never store jewelry in a bathroom — steam and humidity accelerate tarnish.",
  },
];

function CarePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="pt-36 lg:pt-44 pb-16 border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-2 gap-12 items-end">
          <div>
            <p className="eyebrow">Aftercare</p>
            <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance leading-[0.95]">
              Care for your <em className="text-primary not-italic font-light">jewels</em>.
            </h1>
            <p className="mt-7 text-base text-muted-foreground leading-relaxed max-w-lg">
              A fine jewel requires only simple, consistent care. Follow these guides and your piece
              will look as alive at fifty years as it does today.
            </p>
          </div>
          <div className="relative hidden lg:block">
            <img src={hands} alt="Jeweler's hands" className="w-full aspect-[4/3] object-cover" />
          </div>
        </div>
      </section>

      {/* Guides */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid md:grid-cols-2 gap-10 lg:gap-14">
          {GUIDES.map((g) => (
            <div key={g.title} className="bg-secondary/40 p-8 lg:p-10">
              <div className="flex items-center gap-4 mb-6">
                <g.icon className="h-6 w-6 text-primary shrink-0" />
                <h2 className="font-display text-2xl lg:text-3xl">{g.title}</h2>
              </div>
              <ol className="space-y-3">
                {g.steps.map((step, i) => (
                  <li key={i} className="flex gap-3 text-sm text-muted-foreground leading-relaxed">
                    <span className="font-display text-primary text-base tabular-nums shrink-0 mt-0.5">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
              <div className="mt-6 flex items-start gap-3 border border-amber-200 bg-amber-50/60 p-4">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800 leading-relaxed">{g.avoid}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Annual service */}
      <section className="py-16 lg:py-24 border-t border-border">
        <div className="mx-auto max-w-4xl px-6 lg:px-10 text-center">
          <p className="eyebrow">Complimentary Service</p>
          <h2 className="mt-5 font-display text-4xl lg:text-5xl text-balance">
            Annual inspection — always free.
          </h2>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed max-w-xl mx-auto">
            Bring any piece purchased from us to our Arundel Mills atelier once a year. We'll
            inspect prongs, clasps, and settings, professionally clean the piece, and re-rhodium
            plate white gold — all at no charge.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              to="/visit"
              className="bg-foreground text-background px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
            >
              Book a Service Visit
            </Link>
            <Link
              to="/faq"
              className="border border-border px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
            >
              More in FAQ
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
