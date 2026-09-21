import { CATEGORY_LABEL, type Category } from "@/data/products";

/** Category order shown in the shop menus (header + footer). */
export const SHOP_CATEGORY_ORDER: Category[] = [
  "rings",
  "earrings",
  "necklaces",
  "bangles",
  "pendants",
  "bracelets",
  "chains",
  "brooches",
  "bridal",
  "mangalsutra",
];

/**
 * Single source for the shop category menu. Labels come from CATEGORY_LABEL so
 * the header, footer, and collection pages never drift. Consumed by both the
 * Header and the Footer.
 */
export const SHOP_NAV: { label: string; c: Category }[] = SHOP_CATEGORY_ORDER.map((c) => ({
  label: CATEGORY_LABEL[c],
  c,
}));
