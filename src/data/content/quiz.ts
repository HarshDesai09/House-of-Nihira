import type { Category } from "@/data/products";

// Style Quiz questions & answer→category mappings (Find Your Style). Content data.
export interface QOption {
  label: string;
  value: string;
  categories?: Category[];
}
export interface Question {
  id: string;
  title: string;
  subtitle: string;
  options: QOption[];
}

export const QUESTIONS: Question[] = [
  {
    id: "who",
    title: "Who are we styling for?",
    subtitle: "Help us understand the occasion",
    options: [
      { label: "Myself", value: "self" },
      { label: "My partner / spouse", value: "partner" },
      { label: "A gift for someone", value: "gift" },
      { label: "A bride-to-be", value: "bride", categories: ["bridal", "mangalsutra"] },
    ],
  },
  {
    id: "occasion",
    title: "What's the occasion?",
    subtitle: "Every moment deserves the right jewel",
    options: [
      {
        label: "Wedding / Engagement",
        value: "wedding",
        categories: ["bridal", "rings", "mangalsutra"],
      },
      {
        label: "Festival / Celebration",
        value: "festival",
        categories: ["chains", "bangles", "necklaces"],
      },
      {
        label: "Everyday Elegance",
        value: "everyday",
        categories: ["pendants", "earrings", "chains"],
      },
      { label: "A Special Gift", value: "gift", categories: ["pendants", "earrings", "bracelets"] },
    ],
  },
  {
    id: "style",
    title: "Which style speaks to you?",
    subtitle: "Your aesthetic guides our picks",
    options: [
      {
        label: "Timeless & Classic",
        value: "classic",
        categories: ["rings", "pendants", "earrings"],
      },
      {
        label: "Traditional & Heritage",
        value: "heritage",
        categories: ["bangles", "necklaces", "brooches"],
      },
      {
        label: "Modern & Minimal",
        value: "modern",
        categories: ["chains", "pendants", "bracelets"],
      },
      {
        label: "Bold & Statement",
        value: "bold",
        categories: ["necklaces", "brooches", "bangles"],
      },
    ],
  },
  {
    id: "metal",
    title: "Your metal of choice?",
    subtitle: "",
    options: [
      { label: "Yellow Gold", value: "yellow" },
      { label: "White Gold / Platinum", value: "white" },
      { label: "Rose Gold", value: "rose" },
      { label: "Surprise me", value: "any" },
    ],
  },
  {
    id: "budget",
    title: "What's your budget?",
    subtitle: "We'll find the perfect piece in range",
    options: [
      { label: "Under ₹50,000", value: "0-50000" },
      { label: "₹50,000 – ₹1,50,000", value: "50000-150000" },
      { label: "₹1,50,000 – ₹3,00,000", value: "150000-300000" },
      { label: "₹3,00,000 +", value: "300000-99999999" },
    ],
  },
];
