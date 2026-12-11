// Lookbook editorial pieces + editorial features. Content data (images map here).
import type { Category } from "@/data/products";

const heroRing = "/img/hero-ring-still.jpg";
const workshop = "/img/atelier-workshop.jpg";
const hands = "/img/atelier-hands.jpg";
const emeraldRing = "/img/p-ring-emerald.jpg";
const sapphireRing = "/img/p-ring-sapphire.jpg";
const necklace = "/img/p-necklace-1.jpg";
const earrings = "/img/p-earrings-1.jpg";
const bracelet = "/img/p-bracelet-1.jpg";
const pearlEarrings = "/img/p-earrings-pearl.jpg";
const feature = "/img/collection-feature.jpg";

export interface Look {
  /** Catalogue product id, if this look is a real product. */
  id: string;
  /** Category to fall back to when the product is missing or hidden. */
  category: Category;
  title: string;
  caption: string;
  image: string;
  span: string;
}

export const LOOKS: Look[] = [
  {
    id: "celestia-diamond-ring",
    category: "rings",
    title: "Celestia Diamond Ring",
    caption: "The solitaire that says everything without a word.",
    image: heroRing,
    span: "lg:col-span-2 lg:row-span-2",
  },
  {
    id: "vellore-emerald-halo",
    category: "rings",
    title: "Vellore Emerald Halo",
    caption: "Colombia, set in Secunderabad.",
    image: emeraldRing,
    span: "",
  },
  {
    id: "noir-sapphire-signet",
    category: "rings",
    title: "Noir Sapphire Signet",
    caption: "Quiet authority.",
    image: sapphireRing,
    span: "",
  },
  {
    id: "solstice-diamond-necklace",
    category: "necklaces",
    title: "Solstice Rivière",
    caption: "Light, multiplied.",
    image: necklace,
    span: "",
  },
  {
    id: "etoile-diamond-studs",
    category: "earrings",
    title: "Étoile Diamond Studs",
    caption: "The studs you reach for every morning.",
    image: earrings,
    span: "",
  },
  {
    id: "perla-pearl-drops",
    category: "earrings",
    title: "Perla South Sea Drops",
    caption: "Baroque, luminous, unmistakable.",
    image: pearlEarrings,
    span: "",
  },
  {
    id: "noir-royale-bracelet",
    category: "bracelets",
    title: "Noir Royale Tennis",
    caption: "Fifty brilliants, one wrist.",
    image: bracelet,
    span: "",
  },
];

export interface Editorial {
  image: string;
  title: string;
  caption: string;
  tag: string;
}

export const EDITORIALS: Editorial[] = [
  {
    image: workshop,
    title: "The Atelier",
    caption: "Where every piece begins, a quiet room of brass, velvet, and natural light.",
    tag: "Behind the scenes",
  },
  {
    image: hands,
    title: "The Craft",
    caption: "84 hours from sketch to finished ring. Every claw cut by the same pair of hands.",
    tag: "Craftsmanship",
  },
  {
    image: feature,
    title: "The Collection",
    caption: "Each season, a new edit of pieces. Each piece, a considered choice.",
    tag: "New arrivals",
  },
];
