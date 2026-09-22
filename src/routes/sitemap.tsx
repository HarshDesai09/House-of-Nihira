import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PRODUCTS } from "@/data/products";
import { productPath } from "@/data/products";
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

const SECTIONS = [
  {
    title: "Shop",
    links: [
      { label: "All Jewelry", to: "/collection" },
      { label: "Rings", to: "/collection?c=rings" },
      { label: "Chains & Necklaces", to: "/collection?c=necklaces" },
      { label: "Pendants", to: "/collection?c=pendants" },
      { label: "Earrings", to: "/collection?c=earrings" },
      { label: "Bracelets", to: "/collection?c=bracelets" },
      { label: "Ring Builder", to: "/build" },
      { label: "Lookbook", to: "/lookbook" },
    ],
  },
  {
    title: "Collections",
    links: [
      { label: "Maison Signature", to: "/collections/maison-signature" },
      { label: "Heritage", to: "/collections/heritage" },
      { label: "Celestial", to: "/collections/celestial" },
      { label: "Noir Royale", to: "/collections/noir-royale" },
      { label: "Eternity", to: "/collections/eternity" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Custom Design", to: "/atelier" },
      { label: "Gift Cards", to: "/gift-cards" },
      { label: "Gift Registry", to: "/registry" },
      { label: "Refer a Friend", to: "/refer" },
      { label: "Maison Members", to: "/loyalty" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "FAQ", to: "/faq" },
      { label: "Care Guide", to: "/care" },
      { label: "Returns & Exchanges", to: "/returns" },
      { label: "Track Order", to: "/track" },
      { label: "Visit Our Store", to: "/visit" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Our Story", to: "/about" },
      { label: "Journal", to: "/journal" },
      { label: "Wishlist", to: "/wishlist" },
      { label: "Your Bag", to: "/cart" },
    ],
  },
];

function SitemapPage() {
  const { pages } = Route.useLoaderData() as { pages: { slug: string; title: string }[] };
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
            {SECTIONS.map((section) => (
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
            <p className="eyebrow mb-8">All Products ({PRODUCTS.length})</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-2">
              {PRODUCTS.map((p) => (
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
