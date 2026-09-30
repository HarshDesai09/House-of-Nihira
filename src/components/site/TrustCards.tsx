import { Truck, RotateCcw, ShieldCheck, Gift } from "lucide-react";

/**
 * Post-purchase confidence band, shown just before conversion. Deliberately
 * NOT certifications — those live in the TrustRibbon (credentials scan) and
 * WhyNihira (craft promise). This section owns the "buying and owning is safe"
 * story: checkout, returns, aftercare, packaging. Four signals, one row.
 */
const SIGNALS = [
  { icon: Truck, title: "Insured Delivery", body: "Complimentary, fully insured across India" },
  { icon: RotateCcw, title: "30-Day Returns", body: "Hassle-free, fully refunded" },
  { icon: ShieldCheck, title: "Lifetime Care", body: "Warranty and servicing, always" },
  { icon: Gift, title: "Signature Packaging", body: "Every order in a keepsake box" },
];

export function TrustCards() {
  return (
    <section className="section-y-lg bg-background border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-balance">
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
