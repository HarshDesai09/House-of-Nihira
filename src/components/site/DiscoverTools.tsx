import { Link } from "@tanstack/react-router";
import { Sparkles, Camera, Star, Crown, Calculator, ArrowRight } from "lucide-react";

const TOOLS = [
  {
    icon: Sparkles,
    title: "Find Your Style",
    desc: "60-second quiz to discover your perfect pieces",
    to: "/stylist",
  },
  {
    icon: Camera,
    title: "Virtual Try-On",
    desc: "See jewellery on you with your camera",
    to: "/try-on",
  },
  {
    icon: Star,
    title: "Birthstone Finder",
    desc: "Discover your lucky gemstone by rashi",
    to: "/birthstone",
  },
  {
    icon: Crown,
    title: "Bridal Planner",
    desc: "Plan your complete wedding jewellery",
    to: "/bridal-planner",
  },
  {
    icon: Calculator,
    title: "Price Calculators",
    desc: "Live gold & diamond price estimators",
    to: "/tools",
  },
] as const;

export function DiscoverTools() {
  return (
    <section className="py-20 lg:py-28 bg-background">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="text-center mb-14">
          <p className="eyebrow-gold">Tools & Discovery</p>
          <h2 className="mt-4 font-display text-4xl lg:text-5xl text-balance">
            Find your perfect piece, <em className="text-gradient-gold not-italic">your way</em>
          </h2>
          <span className="mt-6 block h-px w-16 bg-gold/50 mx-auto" />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {TOOLS.map((t) => (
            <Link
              key={t.title}
              to={t.to}
              className="group border border-border hover:border-primary/50 p-6 transition-colors flex flex-col"
            >
              <div className="h-11 w-11 border border-primary/30 flex items-center justify-center mb-5 group-hover:border-primary/60 transition-colors">
                <t.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display text-xl leading-tight">{t.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed flex-1">{t.desc}</p>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all mt-4" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
