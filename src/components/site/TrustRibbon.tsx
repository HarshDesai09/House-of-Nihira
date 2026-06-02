import { Gem, Truck, ShieldCheck, Award, Star, HeartHandshake } from "lucide-react";

const ITEMS = [
  { icon: Gem, text: "IGI & GIA Certified Diamonds" },
  { icon: Award, text: "BIS Hallmarked Gold" },
  { icon: ShieldCheck, text: "Lifetime Warranty" },
  { icon: Truck, text: "Free Insured Delivery Across India" },
  { icon: Star, text: "30-Day Easy Returns" },
  { icon: HeartHandshake, text: "Complimentary Lifetime Service" },
];

export function TrustRibbon() {
  const list = [...ITEMS, ...ITEMS];
  return (
    <div className="border-y border-border bg-secondary overflow-hidden">
      <div className="flex animate-marquee py-4 whitespace-nowrap">
        {list.map((item, i) => (
          <div
            key={i}
            className="flex items-center gap-3 px-10 text-[10px] uppercase tracking-[0.32em] text-muted-foreground"
          >
            <item.icon className="h-3 w-3 text-gold shrink-0" />
            {item.text}
            <span className="ml-6 text-gold/30">✦</span>
          </div>
        ))}
      </div>
    </div>
  );
}
