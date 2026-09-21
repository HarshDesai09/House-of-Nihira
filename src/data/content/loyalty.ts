import type { LucideIcon } from "lucide-react";
import { Star, Gift, Crown } from "lucide-react";

// Maison Members loyalty programme (Loyalty page). Content data.
export interface LoyaltyTier {
  icon: LucideIcon;
  name: string;
  threshold: string;
  color: string;
  labelColor: string;
  benefits: string[];
}

export const TIERS: LoyaltyTier[] = [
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

export interface LoyaltyStep {
  n: string;
  title: string;
  body: string;
}

export const HOW: LoyaltyStep[] = [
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
