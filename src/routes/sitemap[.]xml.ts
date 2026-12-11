/**
 * /sitemap.xml, generated per request from the live catalogue.
 *
 * Built from the same data the pages use (static catalogue + admin overrides
 * + admin-created products), so hidden products and categories drop out and
 * renamed products appear under their current URL, with no manual step.
 */
import { createFileRoute } from "@tanstack/react-router";
import { PRODUCTS, productPath } from "@/data/products";
import { POSTS } from "@/data/content/journal";
import {
  activeCategories,
  addCustomProducts,
  applyProductOverrides,
  isActive,
} from "@/data/overrides";
import { customProductsFn, productOverridesFn } from "@/rpc";

const ORIGIN = "https://houseofnihira.com";

/** Public, indexable pages. Disabled shop pages and private pages are left out. */
const STATIC_PAGES: [path: string, priority: string, freq: string][] = [
  ["/", "1.0", "daily"],
  ["/collection", "0.9", "daily"],
  ["/bridal", "0.7", "weekly"],
  ["/occasions", "0.7", "weekly"],
  ["/journal", "0.7", "weekly"],
  ["/lookbook", "0.6", "weekly"],
  ["/about", "0.6", "monthly"],
  ["/visit", "0.6", "monthly"],
  ["/stores", "0.6", "monthly"],
  ["/appointment", "0.6", "monthly"],
  ["/repair", "0.5", "monthly"],
  ["/buyback", "0.5", "monthly"],
  ["/verify", "0.5", "monthly"],
  ["/build", "0.5", "monthly"],
  ["/stylist", "0.5", "monthly"],
  ["/birthstone", "0.5", "monthly"],
  ["/bridal-planner", "0.5", "monthly"],
  ["/care", "0.5", "monthly"],
  ["/faq", "0.5", "monthly"],
  ["/returns", "0.3", "yearly"],
  ["/shipping-policy", "0.3", "yearly"],
  ["/privacy", "0.3", "yearly"],
  ["/terms", "0.3", "yearly"],
];

const COLLECTION_SLUGS = ["maison-signature", "heritage", "celestial", "noir-royale", "eternity"];

const xmlEscape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const entry = (path: string, priority: string, freq: string) =>
  `  <url>\n    <loc>${xmlEscape(ORIGIN + path)}</loc>\n    <changefreq>${freq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;

export async function buildSitemap(): Promise<string> {
  try {
    const [ov, custom] = await Promise.all([productOverridesFn(), customProductsFn()]);
    addCustomProducts(custom);
    applyProductOverrides(ov);
  } catch {
    /* fall back to the static catalogue */
  }
  const categories = [...activeCategories()];
  const products = PRODUCTS.filter(isActive);
  const urls = [
    ...STATIC_PAGES.map(([p, pr, f]) => entry(p, pr, f)),
    ...categories.map((c) => entry(`/collection?c=${c}`, "0.8", "daily")),
    ...COLLECTION_SLUGS.map((s) => entry(`/collections/${s}`, "0.7", "weekly")),
    ...products.map((p) => entry(`/collection/${productPath(p)}`, "0.8", "weekly")),
    ...POSTS.map((post) => entry(`/journal/${post.slug}`, "0.6", "monthly")),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () =>
        new Response(await buildSitemap(), {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        }),
    },
  },
});
