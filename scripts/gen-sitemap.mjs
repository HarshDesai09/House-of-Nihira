/**
 * Generates public/sitemap.xml from the product catalog + journal + static pages.
 * Run: node scripts/gen-sitemap.mjs   (or: npm run gen:sitemap)
 * Re-run whenever you add products or journal articles.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dir = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dir, "..");
const ORIGIN = process.env.SITE_ORIGIN || "https://houseofnihira.com";

// Extract product ids from the data file (no TS runtime needed)
const products = readFileSync(resolve(root, "src/data/products.ts"), "utf8");
const productIds = [...products.matchAll(/id:\s*"(hon-[a-z0-9-]+)"/g)].map((m) => m[1]);

// Journal slugs
let journalSlugs = [];
try {
  const journal = readFileSync(resolve(root, "src/routes/journal.tsx"), "utf8");
  journalSlugs = [...journal.matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);
} catch {}

const categories = [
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
const collections = ["maison-signature", "heritage", "celestial", "noir-royale", "eternity"];

const staticPages = [
  ["/", "1.0", "daily"],
  ["/shop", "0.9", "daily"],
  ["/occasions", "0.7", "weekly"],
  ["/about", "0.6", "monthly"],
  ["/atelier", "0.6", "monthly"],
  ["/visit", "0.6", "monthly"],
  ["/stores", "0.6", "monthly"],
  ["/journal", "0.7", "weekly"],
  ["/lookbook", "0.6", "weekly"],
  ["/care", "0.5", "monthly"],
  ["/faq", "0.5", "monthly"],
  ["/buyback", "0.5", "monthly"],
  ["/loyalty", "0.5", "monthly"],
  ["/gift-cards", "0.5", "monthly"],
  ["/birthstone", "0.5", "monthly"],
  ["/stylist", "0.5", "monthly"],
  ["/bridal-planner", "0.5", "monthly"],
  ["/tools", "0.5", "monthly"],
  ["/try-on", "0.5", "monthly"],
];

const today = new Date().toISOString().slice(0, 10);
const url = (loc, priority = "0.6", freq = "weekly") =>
  `  <url>\n    <loc>${ORIGIN}${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;

const urls = [
  ...staticPages.map(([loc, p, f]) => url(loc, p, f)),
  ...categories.map((c) => url(`/shop?c=${c}`, "0.8", "daily")),
  ...collections.map((c) => url(`/collections/${c}`, "0.7", "weekly")),
  ...productIds.map((id) => url(`/shop/${id}`, "0.8", "weekly")),
  ...journalSlugs.map((s) => url(`/journal/${s}`, "0.6", "monthly")),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>\n`;

writeFileSync(resolve(root, "public/sitemap.xml"), xml);
console.log(
  `sitemap.xml written: ${urls.length} URLs (${productIds.length} products, ${journalSlugs.length} articles)`,
);
