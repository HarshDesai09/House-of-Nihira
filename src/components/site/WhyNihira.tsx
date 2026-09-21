import { Gem, ShieldCheck, Award, HeartHandshake, Truck, Gift } from "lucide-react";
import { BUSINESS, deliveryWindow } from "@/config/businessConfig";

const PILLARS = [
  {
    icon: Gem,
    title: "IGI & GIA Certified Diamonds",
    body: "Every diamond we sell carries an international grading report, IGI or GIA, so you know exactly what you're getting. No surprises.",
  },
  {
    icon: Award,
    title: "BIS Hallmarked Gold",
    body: `All our gold pieces carry the Bureau of Indian Standards hallmark, guaranteeing purity at every karat, ${BUSINESS.karats[0]}K, ${BUSINESS.karats[1]}K, or ${BUSINESS.karats[2]}K.`,
  },
  {
    icon: ShieldCheck,
    title: "Premium Craftsmanship",
    body: `Our master karigars average ${BUSINESS.craft.masterYears} years of experience. Each piece undergoes ${BUSINESS.craft.inspectionPoints}-point quality inspection before leaving our atelier.`,
  },
  {
    icon: HeartHandshake,
    title: "Lifetime Support",
    body: "Every House of Nihira piece comes with lifetime complimentary cleaning, inspection, and a one-time resize, because a jewel is for life.",
  },
  {
    icon: Truck,
    title: "Insured Home Delivery",
    body: `Free fully-insured delivery anywhere in India. International shipping available. Your piece arrives in ${deliveryWindow}.`,
  },
  {
    icon: Gift,
    title: "Signature Luxury Packaging",
    body: "Presented in our signature black and gold keepsake box, wrapped in gold ribbon, an unboxing experience worthy of the jewel inside.",
  },
];

export function WhyNihira() {
  return (
    <section className="section-y-lg bg-primary text-ivory">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-[0.82fr_1.18fr] gap-12 lg:gap-24">
        {/* Left: the statement */}
        <div className="lg:sticky lg:top-32 self-start">
          <p className="eyebrow-gold">The House of Nihira Promise</p>
          <h2 className="mt-6 font-display text-4xl sm:text-5xl lg:text-[3.25rem] leading-[1.04] tracking-[-0.02em] text-balance">
            Six reasons to choose <em className="text-gold not-italic">Nihira</em>
          </h2>
          <p className="mt-7 max-w-sm text-ivory/70 leading-relaxed">
            Certified diamonds, hallmarked gold, and a lifetime of care come standard on every piece
            we make.
          </p>
          <span className="mt-9 block h-px w-16 bg-gold/50" />
        </div>

        {/* Right: the promises as an editorial list */}
        <div className="divide-y divide-ivory/10 border-t border-ivory/10">
          {PILLARS.map((p) => (
            <div key={p.title} className="group flex gap-5 py-7">
              <div className="mt-1 h-10 w-10 shrink-0 border border-gold/40 flex items-center justify-center transition-colors duration-500 group-hover:border-gold/70 group-hover:bg-gold/10">
                <p.icon className="h-4 w-4 text-gold" />
              </div>
              <div>
                <h3 className="font-display text-xl text-ivory leading-tight underline-gold">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm text-ivory/70 leading-relaxed">{p.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
