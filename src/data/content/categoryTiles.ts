import type { Category } from "@/data/products";

// Homepage category grid — the tile image, title and subtitle per category.
// Content data (images map to categories here, not inside the component).
// Shown categories use real uploaded product photos.
const ring = "/img/uploads/hon-royal-emerald-halo-0.jpg";
const earrings = "/img/uploads/hon-diamond-drop-earrings-0.jpg";
const pendant = "/img/uploads/hon-classic-diamond-pendant-0.jpg";
const bracelet = "/img/uploads/hon-diamond-tennis-bracelet-0.jpg";
// Hidden categories (no active products yet) — images unused until repopulated.
const necklace = "/img/p-necklace-1.jpg";
const sapphire = "/img/p-ring-sapphire.jpg";
const heroRing = "/img/hero-ring-still.jpg";
const feature = "/img/collection-feature.jpg";
const workshop = "/img/atelier-workshop.jpg";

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
  { title: "Bracelets", subtitle: "Tennis, kundan & gold kara", image: bracelet, c: "bracelets" },
  { title: "Brooches", subtitle: "Peacock, lotus & art deco", image: workshop, c: "brooches" },
];
