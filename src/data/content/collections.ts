// Curated collection landing pages (/collections/<slug>). A product belongs to
// a collection when its `collection` name slugifies to the page's slug.
import type { Product } from "@/data/products";
import { visibleProducts } from "@/data/overrides";

const workshop = "/img/atelier-workshop.jpg";
const feature = "/img/collection-feature.jpg";
const heroRing = "/img/hero-ring-still.jpg";

export interface CollectionMeta {
  name: string;
  headline: string;
  description: string;
  image: string;
}

export const COLLECTION_META: Record<string, CollectionMeta> = {
  "maison-signature": {
    name: "Maison Signature",
    headline: "The signature of the house.",
    description:
      "Our most refined pieces, each one a quiet statement of craft and restraint. The Maison Signature collection represents the highest expression of our atelier.",
    image: heroRing,
  },
  heritage: {
    name: "Heritage",
    headline: "Built to outlive the moment.",
    description:
      "Inspired by centuries of goldsmithing tradition. Heritage pieces draw from Byzantine, Mughal, and Art Deco references, filtered through our modern atelier.",
    image: workshop,
  },
  celestial: {
    name: "Celestial",
    headline: "Light caught in stone.",
    description:
      "Moonstones, opals, and sapphires, the Celestial collection works with stones that seem to hold their own inner light.",
    image: feature,
  },
  "noir-royale": {
    name: "Noir Royale",
    headline: "Authority, quietly worn.",
    description:
      "Deep sapphires, dark settings, maximum diamonds. Noir Royale is for those who prefer their statement pieces to do the speaking.",
    image: feature,
  },
  eternity: {
    name: "Eternity",
    headline: "The symbol, perfected.",
    description:
      "Continuous diamond settings, worn alone or stacked. The Eternity collection is our most enduring category, bands that never age.",
    image: heroRing,
  },
};

export const collectionSlug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");

/** Products shown in a collection: visible ones whose collection matches. */
export const collectionProducts = (slug: string): Product[] =>
  visibleProducts().filter((p) => collectionSlug(p.collection) === slug);

/**
 * Collections that currently have at least one visible product. Only these
 * are linked or listed in the sitemap; an empty one would be a dead end.
 */
export const liveCollections = (): [slug: string, meta: CollectionMeta][] =>
  Object.entries(COLLECTION_META).filter(([slug]) => collectionProducts(slug).length > 0);
