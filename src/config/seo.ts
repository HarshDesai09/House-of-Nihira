// Centralized per-page SEO (title + meta description), keyed by route path.
// Product / collection / CMS pages generate their SEO dynamically from data and
// are not listed here. Static content pages read their meta from this map so
// titles/descriptions live in one place.
export interface PageSeo {
  title: string;
  description: string;
}

export const SEO: Record<string, PageSeo> = {
  "/buyback": {
    title: "Lifetime Buyback & Exchange, House of Nihira",
    description:
      "Exchange your House of Nihira gold at 100% value, or sell back anytime. Transparent, lifetime buyback policy.",
  },
  "/shipping-policy": {
    title: "Shipping & Refund Policy, House of Nihira",
    description: "Delivery timelines, shipping charges, returns, and refund policy for House of Nihira.",
  },
  "/care": {
    title: "Jewelry Care Guide, House of Nihira",
    description:
      "How to clean, store, and care for your gold, diamond, pearl, and gemstone jewelry.",
  },
  "/loyalty": {
    title: "Maison Members, House of Nihira",
    description:
      "Join the Maison Members loyalty programme, earn points, unlock exclusive benefits.",
  },
  "/birthstone": {
    title: "Birthstone & Rashi Finder, House of Nihira",
    description:
      "Discover your lucky gemstone by birth month or zodiac sign (rashi). Shop matching fine jewellery.",
  },
  "/stylist": {
    title: "Find Your Style, House of Nihira",
    description: "Take our 60-second jewellery style quiz and discover pieces curated just for you.",
  },
  "/occasions": {
    title: "Shop by Occasion, House of Nihira",
    description:
      "Curated jewellery edits for weddings, Diwali, Karva Chauth, Akshaya Tritiya, anniversaries & more.",
  },
  "/bridal-planner": {
    title: "Bridal Jewellery Planner, House of Nihira",
    description:
      "Plan your complete bridal jewellery, interactive checklist and wedding budget planner.",
  },
  "/journal": {
    title: "Journal, House of Nihira",
    description: "Stories, guides, and editorial from the House of Nihira atelier.",
  },
};
