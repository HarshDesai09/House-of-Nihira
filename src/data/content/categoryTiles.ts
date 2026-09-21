import type { Category } from "@/data/products";

// Homepage category grid — the tile image, title and subtitle per category.
// Content data (images map to categories here, not inside the component).
const necklace = "/img/p-necklace-1.jpg";
const earrings = "/img/p-earrings-1.jpg";
const ring = "/img/p-ring-emerald.jpg";
const pendant = "/img/product-necklace.jpg";
const bracelet = "/img/p-bracelet-1.jpg";
const sapphire = "/img/p-ring-sapphire.jpg";
const heroRing = "/img/hero-ring-still.jpg";
const feature = "/img/collection-feature.jpg";
const workshop = "/img/atelier-workshop.jpg";
const hands = "/img/atelier-hands.jpg";

export interface CategoryTile {
  title: string;
  subtitle: string;
  image: string;
  c: Category;
}

export const CATEGORY_TILES: CategoryTile[] = [
  { title: "Rings", subtitle: "Solitaires, halos & navratna", image: ring, c: "rings" },
  { title: "Earrings", subtitle: "Jhumkas, chandbalis & studs", image: earrings, c: "earrings" },
  { title: "Necklaces", subtitle: "Rivières, haars & chokers", image: necklace, c: "necklaces" },
  { title: "Bangles", subtitle: "Kadhas, diamond & meenakari", image: bracelet, c: "bangles" },
  { title: "Pendants", subtitle: "Om, Ganesha & solitaire", image: pendant, c: "pendants" },
  { title: "Bridal", subtitle: "Complete sets for your big day", image: feature, c: "bridal" },
  {
    title: "Mangalsutra",
    subtitle: "Classic, modern & regional",
    image: heroRing,
    c: "mangalsutra",
  },
  { title: "Chains", subtitle: "Rope, Byzantine & figaro", image: sapphire, c: "chains" },
  { title: "Bracelets", subtitle: "Tennis, kundan & gold kara", image: hands, c: "bracelets" },
  { title: "Brooches", subtitle: "Peacock, lotus & art deco", image: workshop, c: "brooches" },
];
