import { Gem, Sparkles, Award, ShieldCheck, Truck, RotateCcw, Lock, Gift } from "lucide-react";

/**
 * Premium trust-signal grid — eight assurances as luxury cards with subtle
 * hover motion. Distinct from the editorial WhyNihira "promise" section: this
 * is the quick, scannable reassurance band shown before conversion.
 */
const SIGNALS = [
  { icon: Gem, title: "IGI Certified", body: "Independently graded diamonds" },
  { icon: Sparkles, title: "GIA Diamonds", body: "The world's diamond authority" },
  { icon: Award, title: "BIS Hallmarked Gold", body: "Certified purity, every karat" },
  { icon: ShieldCheck, title: "Lifetime Warranty", body: "We stand behind every piece" },
  { icon: Truck, title: "Free Insured Shipping", body: "Fully insured, across India" },
  { icon: RotateCcw, title: "Easy Returns", body: "30-day hassle-free returns" },
  { icon: Lock, title: "Secure Payments", body: "Encrypted, trusted checkout" },
  { icon: Gift, title: "Premium Packaging", body: "Signature keepsake box" },
];

export function TrustCards() {
  return (
    <section className="section-y-lg bg-background border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto">
          <p className="eyebrow-gold">Our Assurance</p>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl text-balance">
            Bought with <em className="text-gold not-italic">complete confidence</em>
          </h2>
          <span className="mt-6 mx-auto block h-px w-16 bg-gold/50" />
        </div>

        <div className="mt-14 lg:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border">
          {SIGNALS.map((s) => (
            <div
              key={s.title}
              className="group bg-background p-8 lg:p-10 flex flex-col items-center text-center transition-colors duration-500 hover:bg-secondary/50"
            >
              <div className="h-14 w-14 flex items-center justify-center border border-gold/40 rounded-full transition-all duration-500 group-hover:border-gold/70 group-hover:bg-gold/10">
                <s.icon className="h-5 w-5 text-gold transition-transform duration-500 group-hover:scale-110" />
              </div>
              <h3 className="mt-6 font-display text-lg leading-tight">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
