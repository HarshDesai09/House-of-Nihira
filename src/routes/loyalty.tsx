import { createFileRoute, Link } from "@tanstack/react-router";
import { Star, Gift, Crown, Sparkles } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import feature from "@/assets/collection-feature.jpg";

export const Route = createFileRoute("/loyalty")({
  component: LoyaltyPage,
  head: () => ({
    meta: [
      { title: "Maison Members — Time Machine Kiosk" },
      {
        name: "description",
        content:
          "Join the Maison Members loyalty programme — earn points, unlock exclusive benefits.",
      },
    ],
  }),
});

const TIERS = [
  {
    icon: Star,
    name: "Atelier",
    threshold: "First purchase",
    color: "border-border",
    labelColor: "text-muted-foreground",
    benefits: [
      "1 point per $10 spent",
      "Birthday gift",
      "Early access to new arrivals",
      "Complimentary gift wrapping",
    ],
  },
  {
    icon: Gift,
    name: "Heritage",
    threshold: "$5,000+ lifetime spend",
    color: "border-primary",
    labelColor: "text-primary",
    benefits: [
      "1.5 points per $10 spent",
      "Priority appointment booking",
      "Annual complimentary cleaning",
      "Exclusive members-only events",
      "Free ring sizing, any time",
    ],
  },
  {
    icon: Crown,
    name: "Maison",
    threshold: "$20,000+ lifetime spend",
    color: "border-gold",
    labelColor: "text-gold",
    benefits: [
      "2 points per $10 spent",
      "Dedicated personal jeweler",
      "First look at custom commissions",
      "Private after-hours viewings",
      "Complimentary annual service",
      "Exclusive Maison gifts",
    ],
  },
];

const HOW = [
  {
    n: "01",
    title: "Shop",
    body: "Earn points on every purchase, in store or online. Points are added within 48 hours of delivery.",
  },
  {
    n: "02",
    title: "Redeem",
    body: "100 points = $10 off your next purchase. No minimum order. Points never expire.",
  },
  {
    n: "03",
    title: "Rise",
    body: "As your lifetime spend grows, you unlock Heritage and Maison tier benefits automatically.",
  },
];

function LoyaltyPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative h-[65vh] min-h-[500px] overflow-hidden text-ivory">
        <img
          src={feature}
          alt="Fine jewelry"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/80" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 h-full flex flex-col justify-end pb-16 lg:pb-24">
          <p className="eyebrow text-ivory/80 animate-fade-up delay-100">Maison Members</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-8xl text-balance max-w-4xl leading-[0.95] animate-fade-up delay-200">
            Loyalty that <em className="text-gold not-italic font-light">lasts</em>.
          </h1>
          <p className="mt-6 max-w-lg text-ivory/80 leading-relaxed animate-fade-up delay-300">
            Our Maison Members programme rewards every purchase with points, exclusive access, and
            the kind of service that can't be quantified.
          </p>
        </div>
      </section>

      {/* Coming soon banner */}
      <div className="bg-primary/10 border-y border-primary/20 py-5 text-center">
        <p className="text-sm text-primary font-medium tracking-wide">
          <Sparkles className="inline h-4 w-4 mr-2" />
          Maison Members launches Summer 2025 — register your interest below.
        </p>
      </div>

      {/* How it works */}
      <section className="py-24 lg:py-36">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="text-center mb-16">
            <p className="eyebrow">How it works</p>
            <h2 className="mt-5 font-display text-4xl lg:text-5xl">Simple. Rewarding. Yours.</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-10 lg:gap-14">
            {HOW.map((h) => (
              <div key={h.n} className="border-t border-border pt-8">
                <span className="font-display text-3xl text-primary">{h.n}</span>
                <h3 className="mt-4 font-display text-2xl">{h.title}</h3>
                <p className="mt-4 text-base text-muted-foreground leading-relaxed">{h.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tiers */}
      <section className="py-20 lg:py-28 bg-secondary/40">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="text-center mb-16">
            <p className="eyebrow">Membership Tiers</p>
            <h2 className="mt-5 font-display text-4xl lg:text-5xl">
              Three tiers. Unlimited rewards.
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {TIERS.map((tier) => (
              <div key={tier.name} className={`bg-background p-8 border-t-2 ${tier.color}`}>
                <tier.icon className={`h-6 w-6 ${tier.labelColor}`} />
                <h3 className={`mt-4 font-display text-3xl ${tier.labelColor}`}>{tier.name}</h3>
                <p className="mt-2 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  {tier.threshold}
                </p>
                <ul className="mt-8 space-y-3">
                  {tier.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-sm text-muted-foreground">
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 bg-current ${tier.labelColor}`}
                      />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Register interest */}
      <section className="py-24 lg:py-32">
        <div className="mx-auto max-w-xl px-6 lg:px-10 text-center">
          <p className="eyebrow">Early Access</p>
          <h2 className="mt-5 font-display text-4xl lg:text-5xl">Be first to join.</h2>
          <p className="mt-5 text-muted-foreground leading-relaxed">
            Register your email and we'll notify you the moment Maison Members launches — with a
            bonus 500 points on your first qualifying purchase.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert("You're on the list. We'll be in touch before launch.");
              (e.target as HTMLFormElement).reset();
            }}
            className="mt-10 flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              required
              placeholder="Your email address"
              className="flex-1 bg-background border border-border px-5 py-4 text-sm outline-none focus:border-foreground"
            />
            <button
              type="submit"
              className="bg-foreground text-background px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500 whitespace-nowrap"
            >
              Notify Me
            </button>
          </form>
          <p className="mt-4 text-xs text-muted-foreground">No spam, ever. Unsubscribe any time.</p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 border-t border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-8">
          <div>
            <h3 className="font-display text-2xl">Start earning today.</h3>
            <p className="mt-2 text-muted-foreground text-sm">
              Every purchase counts toward your Maison tier.
            </p>
          </div>
          <Link
            to="/shop"
            className="shrink-0 bg-foreground text-background px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
          >
            Shop the Collection
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
