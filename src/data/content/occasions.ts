import type { ElementType } from "react";
import { Gift, Heart, Sparkles, Baby, Crown } from "lucide-react";
import type { Category } from "@/data/products";

// Shop-by-occasion edits + upcoming muhurat dates. Content data.
export interface Occasion {
  id: string;
  title: string;
  subtitle: string;
  icon: ElementType;
  categories: Category[];
  accent: string;
}

export const OCCASIONS: Occasion[] = [
  {
    id: "wedding",
    title: "Wedding",
    subtitle: "Bridal sets, mangalsutra & more",
    icon: Crown,
    categories: ["bridal", "mangalsutra", "necklaces"],
    accent: "from-rose-900/40",
  },
  {
    id: "diwali",
    title: "Diwali & Dhanteras",
    subtitle: "Auspicious gold for the festival of lights",
    icon: Sparkles,
    categories: ["chains", "bangles", "pendants"],
    accent: "from-amber-900/40",
  },
  {
    id: "karva-chauth",
    title: "Karva Chauth",
    subtitle: "For the woman who means everything",
    icon: Heart,
    categories: ["mangalsutra", "earrings", "rings"],
    accent: "from-red-900/40",
  },
  {
    id: "anniversary",
    title: "Anniversary",
    subtitle: "Celebrate a lifetime together",
    icon: Gift,
    categories: ["rings", "pendants", "bracelets"],
    accent: "from-emerald-900/40",
  },
  {
    id: "akshaya-tritiya",
    title: "Akshaya Tritiya",
    subtitle: "The most auspicious day to buy gold",
    icon: Sparkles,
    categories: ["chains", "bangles", "necklaces"],
    accent: "from-yellow-900/40",
  },
  {
    id: "baby",
    title: "Baby's First Gold",
    subtitle: "Tiny treasures for new arrivals",
    icon: Baby,
    categories: ["bracelets", "pendants", "chains"],
    accent: "from-sky-900/40",
  },
];

export interface MuhuratDate {
  name: string;
  date: string;
  note: string;
}

// Upcoming auspicious dates (muhurat), sorted for the reminder strip.
export const MUHURAT_DATES: MuhuratDate[] = [
  { name: "Akshaya Tritiya", date: "29 April 2026", note: "Most auspicious gold-buying day" },
  { name: "Karva Chauth", date: "8 October 2026", note: "Gifts for your beloved" },
  { name: "Dhanteras", date: "8 November 2026", note: "Festival of wealth & gold" },
  { name: "Diwali", date: "10 November 2026", note: "The festival of lights" },
];
