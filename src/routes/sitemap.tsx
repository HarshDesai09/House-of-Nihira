import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CATEGORY_LABEL, productPath } from "@/data/products";
import { activeCategories, useProductOverrides, visibleProducts } from "@/data/overrides";
import { liveCollections } from "@/data/content/collections";
import { publishedPagesFn } from "@/rpc";
import { POSTS } from "@/data/content/journal";

export const Route = createFileRoute("/sitemap")({
  component: SitemapPage,
  loader: async () => {
    const pages = (await publishedPagesFn()) as { slug: string; title: string }[];
    return { pages: Array.isArray(pages) ? pages : [] };
  },
  head: () => ({
    meta: [
      { title: "Sitemap, House of Nihira" },
      { name: "description", content: "All pages on the House of Nihira website." },
    ],
  }),
});

type SitemapLink = { label: string; to: string };

/** Fixed sections. Only pages that are switched on (the disabled shop pages
 *  redirect home, so they're left out). Shop and Collections are added at
 *  render time from what's actually visible. */
const SERVICES: SitemapLink[] = [
  { label: "Book an Appointment", to: "/appointment" },
  { label: "Repair & Restoration", to: "/repair" },
  { label: "Buyback & Exchange", to: "/buyback" },
  { label: "Verify Certificate", to: "/verify" },
  { label: "Find Your Style", to: "/stylist" },
  { label: "Birthstone Finder", to: "/birthstone" },
  { label: "Bridal Planner", to: "/bridal-planner" },
];
const HELP: SitemapLink[] = [
  { label: "FAQ", to: "/faq" },
  { label: "Care Guide", to: "/care" },
  { label: "Returns & Exchanges", to: "/returns" },
  { label: "Shipping & Refunds", to: "/shipping-policy" },
  { label: "Visit Our Store", to: "/visit" },
  { label: "Our Stores", to: "/stores" },
];
const COMPANY: SitemapLink[] = [
  { label: "Our Story", to: "/about" },
  { label: "Journal", to: "/journal" },
  { label: "Wishlist", to: "/wishlist" },
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms of Service", to: "/terms" },
];

function sitemapSections(): { title: string; links: SitemapLink[] }[] {
  const shop: SitemapLink[] = [
    { label: "All Jewellery", to: "/collection" },
    ...[...activeCategories()].map((c) => ({
      label: CATEGORY_LABEL[c],
      to: `/collection?c=${c}`,
    })),
    { label: "The Bridal Edit", to: "/bridal" },
    { label: "Shop by Occasion", to: "/occasions" },
    { label: "Ring Builder", to: "/build" },
    { label: "Lookbook", to: "/lookbook" },
  ];
  const collections = liveCollections().map(([slug, m]) => ({
    label: m.name,
    to: `/collections/${slug}`,
  }));
  return [
    { title: "Shop", links: shop },
    ...(collections.length > 0 ? [{ title: "Collections", links: collections }] : []),
    { title: "Services", links: SERVICES },
    { title: "Help", links: HELP },
    { title: "Company", links: COMPANY },
  ];
}

function SitemapPage() {
  useProductOverrides();
  const { pages } = Route.useLoaderData() as { pages: { slug: string; title: string }[] };
  const sections = sitemapSections();
  const products = visibleProducts();
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow">Navigation</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl">Sitemap.</h1>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-10">
            {sections.map((section) => (
              <div key={section.title}>
                <p className="eyebrow mb-6">{section.title}</p>
                <ul className="space-y-3">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to as never}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors link-underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Products */}
          <div className="mt-16 border-t border-border pt-12">
            <p className="eyebrow mb-8">All Products ({products.length})</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-2">
              {products.map((p) => (
                <Link
                  key={p.id}
                  to="/collection/$productId"
                  params={{ productId: productPath(p.id) }}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors py-1 link-underline"
                >
                  {p.name}
                </Link>
              ))}
            </div>
          </div>

          {/* CMS pages */}
          {pages.length > 0 && (
            <div className="mt-12 border-t border-border pt-12">
              <p className="eyebrow mb-8">Pages ({pages.length})</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
                {pages.map((p) => (
                  <a
                    key={p.slug}
                    href={`/pages/${p.slug}`}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors py-1 link-underline"
                  >
                    {p.title}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Journal */}
          <div className="mt-12 border-t border-border pt-12">
            <p className="eyebrow mb-8">Journal ({POSTS.length} articles)</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
              {POSTS.map((p) => (
                <Link
                  key={p.slug}
                  to="/journal/$slug"
                  params={{ slug: p.slug }}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors py-1 link-underline"
                >
                  {p.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
