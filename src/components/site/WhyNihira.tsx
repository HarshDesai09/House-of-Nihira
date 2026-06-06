import { Gem, ShieldCheck, Award, HeartHandshake, Truck, Gift } from "lucide-react";

const PILLARS = [
  {
    icon: Gem,
    title: "IGI & GIA Certified Diamonds",
    body: "Every diamond we sell carries an international grading report — IGI or GIA — so you know exactly what you're getting. No surprises.",
  },
  {
    icon: Award,
    title: "BIS Hallmarked Gold",
    body: "All our gold pieces carry the Bureau of Indian Standards hallmark, guaranteeing purity at every karat — 22K, 18K, or 14K.",
  },
  {
    icon: ShieldCheck,
    title: "Premium Craftsmanship",
    body: "Our master karigars average 30 years of experience. Each piece undergoes 48-point quality inspection before leaving our Mumbai atelier.",
  },
  {
    icon: HeartHandshake,
    title: "Lifetime Support",
    body: "Every House of Nihira piece comes with lifetime complimentary cleaning, inspection, and a one-time resize — because a jewel is for life.",
  },
  {
    icon: Truck,
    title: "Insured Home Delivery",
    body: "Free fully-insured delivery anywhere in India. International shipping available. Your piece arrives in 3–5 business days.",
  },
  {
    icon: Gift,
    title: "Signature Luxury Packaging",
    body: "Presented in our signature black and gold keepsake box, wrapped in gold ribbon — an unboxing experience worthy of the jewel inside.",
  },
];

export function WhyNihira() {
  return (
    <section className="py-24 lg:py-36 bg-secondary/40 border-y border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="text-center mb-16 lg:mb-24">
          <p className="eyebrow-gold">The House of Nihira Promise</p>
          <h2 className="mt-5 font-display text-4xl sm:text-5xl lg:text-[3.25rem] text-foreground text-balance max-w-2xl mx-auto">
            Six reasons to choose <em className="text-gradient-gold not-italic">Nihira</em>
          </h2>
          <span className="mt-6 block h-px w-16 bg-gold/50 mx-auto" />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          {PILLARS.map((p) => (
            <div
              key={p.title}
              className="group border border-border hover:border-gold/40 p-8 transition-colors duration-500"
            >
              <div className="flex items-center gap-4 mb-5">
                <div className="h-12 w-12 border border-gold/30 flex items-center justify-center group-hover:border-gold/60 transition-colors">
                  <p.icon className="h-5 w-5 text-gold" />
                </div>
                <h3 className="font-display text-xl text-foreground leading-tight">{p.title}</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
