import { ShieldCheck, Gem, Hammer, CalendarHeart } from "lucide-react";

// Craft & certification assurances (verifiable). The post-purchase promises —
// secure checkout, returns, aftercare, packaging — live in TrustCards, so this
// block stays focused on how the jewellery is made and certified.
const SIGNALS = [
  {
    icon: ShieldCheck,
    title: "BIS Hallmarked Gold",
    body: "Every gold piece carries the BIS hallmark certifying its stated purity.",
  },
  {
    icon: Gem,
    title: "Certified Diamonds",
    body: "Diamonds come with their grading details, with certification noted per piece.",
  },
  {
    icon: Hammer,
    title: "Handcrafted by Karigars",
    body: "Each piece is shaped by hand in our Secunderabad atelier by master karigars.",
  },
  {
    icon: CalendarHeart,
    title: "Personal Consultation",
    body: "One-to-one guidance in the atelier, by video, or on WhatsApp before you decide.",
  },
];

export function Testimonials() {
  return (
    <section className="bg-secondary section-y-lg border-y border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col items-center text-center mb-16 lg:mb-20">
          <p className="eyebrow-gold">Crafted with Care</p>
          <h2 className="mt-5 font-display text-4xl sm:text-5xl lg:text-[3.25rem] text-balance max-w-2xl text-foreground">
            Assurance in <em className="text-gold-ink not-italic">every detail</em>.
          </h2>
          <span className="mt-6 block h-px w-16 bg-gold/50" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {SIGNALS.map((s) => (
            <div
              key={s.title}
              className="bg-background border border-border hover:border-gold/40 hover:shadow-soft transition-all duration-500 p-8 flex flex-col items-center text-center"
            >
              <s.icon className="h-7 w-7 text-primary" strokeWidth={1.5} />
              <p className="mt-5 font-medium text-sm text-foreground">{s.title}</p>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
