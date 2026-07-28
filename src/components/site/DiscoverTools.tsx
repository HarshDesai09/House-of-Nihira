import { Link } from "@tanstack/react-router";
import { Sparkles, Camera, Star, Crown, Calculator, ArrowRight } from "lucide-react";

const TOOLS = [
  {
    icon: Sparkles,
    title: "Find Your Style",
    desc: "A 60-second quiz to discover the pieces made for you.",
    to: "/stylist",
  },
  {
    icon: Camera,
    title: "Virtual Try-On",
    desc: "See any piece on you, live, through your camera.",
    to: "/try-on",
  },
  {
    icon: Star,
    title: "Birthstone Finder",
    desc: "Find your lucky gemstone by rashi.",
    to: "/birthstone",
  },
  {
    icon: Crown,
    title: "Bridal Planner",
    desc: "Plan your complete wedding jewellery, set by set.",
    to: "/bridal-planner",
  },
  {
    icon: Calculator,
    title: "Price Calculators",
    desc: "Live gold and diamond estimates, updated by the minute.",
    to: "/tools",
  },
] as const;

export function DiscoverTools() {
  return (
    <section className="section-y bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Intro — asymmetric anchor, not another centered header */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <h2 className="font-display text-4xl lg:text-5xl text-balance leading-[1.1]">
              Find your perfect piece, <em className="text-gold-ink not-italic">your way</em>
            </h2>
            <p className="mt-6 text-muted-foreground leading-relaxed max-w-sm">
              Five ways into the maison, from a quick style quiz to live gold pricing.
            </p>
            <span className="mt-8 block h-px w-16 bg-gold/50" />
          </div>

          {/* Tools as an editorial list — hairline-divided rows, no card boxes */}
          <div className="lg:col-span-8 border-y border-border divide-y divide-border">
            {TOOLS.map((t) => (
              <Link
                key={t.title}
                to={t.to}
                className="group flex items-center gap-5 sm:gap-8 py-6 lg:py-7 transition-colors"
              >
                <span className="shrink-0 h-12 w-12 flex items-center justify-center border border-primary/30 group-hover:border-primary/60 group-hover:bg-primary/5 transition-colors">
                  <t.icon className="h-5 w-5 text-primary" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl sm:text-2xl leading-tight group-hover:text-gold-ink transition-colors">
                    {t.title}
                  </span>
                  <span className="block mt-1 text-sm text-muted-foreground leading-relaxed">
                    {t.desc}
                  </span>
                </span>
                <ArrowRight className="shrink-0 h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
