import type { Category } from "@/data/products";

// Bridal jewellery checklist + budget presets (Bridal Planner). Content data.
export interface ChecklistItem {
  id: string;
  label: string;
  desc: string;
  category: Category;
  essential: boolean;
}

export const CHECKLIST: ChecklistItem[] = [
  {
    id: "mangalsutra",
    label: "Mangalsutra",
    desc: "The sacred symbol of marriage",
    category: "mangalsutra",
    essential: true,
  },
  {
    id: "necklace",
    label: "Bridal Necklace / Haar",
    desc: "Statement neckpiece for the ceremony",
    category: "necklaces",
    essential: true,
  },
  {
    id: "earrings",
    label: "Jhumka / Chandbali Earrings",
    desc: "Traditional bridal earrings",
    category: "earrings",
    essential: true,
  },
  {
    id: "bangles",
    label: "Bangles / Kada Set",
    desc: "Stacked bangles or a statement kada",
    category: "bangles",
    essential: true,
  },
  {
    id: "ring",
    label: "Engagement / Wedding Ring",
    desc: "The ring that says forever",
    category: "rings",
    essential: true,
  },
  {
    id: "bridal-set",
    label: "Complete Bridal Set",
    desc: "Matched necklace, earrings & tikka",
    category: "bridal",
    essential: false,
  },
  {
    id: "bracelet",
    label: "Bracelet",
    desc: "An elegant finishing touch",
    category: "bracelets",
    essential: false,
  },
  {
    id: "pendant",
    label: "Pendant & Chain",
    desc: "For the reception or sangeet",
    category: "pendants",
    essential: false,
  },
  {
    id: "brooch",
    label: "Saree Brooch",
    desc: "To drape the bridal saree",
    category: "brooches",
    essential: false,
  },
  {
    id: "chain",
    label: "Gold Chain",
    desc: "A timeless heirloom piece",
    category: "chains",
    essential: false,
  },
];

export const BUDGETS = [200000, 500000, 1000000, 2500000];
