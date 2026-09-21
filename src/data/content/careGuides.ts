import type { LucideIcon } from "lucide-react";
import { Gem, Droplets, Sun, Shield } from "lucide-react";

// Jewellery care instructions (Care page). Content data.
export interface CareGuide {
  icon: LucideIcon;
  title: string;
  steps: string[];
  avoid: string;
}

export const GUIDES: CareGuide[] = [
  {
    icon: Gem,
    title: "Diamonds & Gemstones",
    steps: [
      "Soak in warm (not hot) water with one drop of mild dish soap for 10 minutes.",
      "Gently brush the setting and stone with a soft toothbrush.",
      "Rinse thoroughly under warm running water.",
      "Pat dry with a lint-free or microfibre cloth, never paper towel.",
      "For emeralds, opals, and turquoise: skip the soak, wipe with a damp cloth only.",
    ],
    avoid: "Avoid bleach, chlorine, and ammonia, they damage metal and can loosen prongs.",
  },
  {
    icon: Droplets,
    title: "Gold & Platinum",
    steps: [
      "Warm soapy water with a soft brush is safe for all karat gold and platinum.",
      "Polish with a jeweler's cloth to restore shine after cleaning.",
      "Rhodium-plated white gold may show a slight yellow tint over time, we re-plate for free at your annual inspection.",
      "Store chains flat or hung to prevent kinking.",
    ],
    avoid: "Avoid wearing in pools or hot tubs, chlorine pits gold over time.",
  },
  {
    icon: Sun,
    title: "Pearls",
    steps: [
      "Wipe pearls after every wear with a damp, clean cloth to remove body oils and perfume.",
      "Never soak pearls, water weakens the silk thread and damages the nacre.",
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
      "Keep jewelry away from direct sunlight and humidity, both cause discoloration.",
      "Remove jewelry before exercise, swimming, sleeping, and household cleaning.",
      "Use anti-tarnish strips in your jewelry box if storing silver pieces.",
    ],
    avoid: "Never store jewelry in a bathroom, steam and humidity accelerate tarnish.",
  },
];
