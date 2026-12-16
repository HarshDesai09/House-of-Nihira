import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { formatPrice, sellingPrice, type Product } from "@/data/products";
import {
  COLLECTION_META,
  collectionProducts,
  liveCollections,
  type CollectionMeta,
} from "@/data/content/collections";
import { loadCatalog } from "@/data/catalog-loader";
import { productPath } from "@/data/products";
import { PriceText } from "@/components/site/PriceTag";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { pageHead } from "@/components/site/JsonLd";
import { useWishlist } from "@/store/cart";

export const Route = createFileRoute("/collections/$slug")({
  loader: async ({ params }) => {
    const meta = COLLECTION_META[params.slug];
    if (!meta) throw notFound();
    // Admin changes (hidden or added products) must be applied before listing.
    await loadCatalog();
    return { meta, products: collectionProducts(params.slug), slug: params.slug };
  },
  notFoundComponent: () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 font-display text-5xl">Collection not found</h1>
      <Link
        to="/collection"
        className="mt-8 link-underline text-[11px] uppercase tracking-[0.28em]"
      >
        Browse the full collection
      </Link>
    </div>
  ),
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const head = pageHead({
      title: `${loaderData.meta.name} Collection, House of Nihira`,
      description: loaderData.meta.description,
      path: `/collections/${loaderData.slug}`,
      image: loaderData.meta.image,
    });
    // An empty collection is a dead end; keep it out of search results.
    if (loaderData.products.length === 0)
      head.meta.push({ name: "robots", content: "noindex" } as (typeof head.meta)[number]);
    return head;
  },
  component: CollectionPage,
});

import { useProductOverrides } from "@/data/overrides";

function CollectionPage() {
  useProductOverrides();
  const { meta, products } = Route.useLoaderData() as {
    meta: CollectionMeta;
    products: Product[];
    slug: string;
  };
  const { has, toggle } = useWishlist();

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative h-[65vh] min-h-[480px] overflow-hidden">
        <img
          src={meta.image}
          alt={meta.name}
          className="absolute inset-0 h-full w-full object-cover animate-ken-burns"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/75" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 h-full flex flex-col justify-end pb-16 lg:pb-24 text-ivory">
          <p className="eyebrow text-ivory/80">{meta.name}</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance max-w-3xl leading-[0.95]">
            {meta.headline}
          </h1>
        </div>
      </section>

      {/* Description */}
      <section className="py-16 lg:py-20 border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <p className="max-w-xl text-base text-muted-foreground leading-relaxed">
            {meta.description}
          </p>
          <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground shrink-0">
            {products.length} {products.length === 1 ? "piece" : "pieces"}
          </p>
        </div>
      </section>

      {/* Products */}
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {products.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-muted-foreground">No pieces in this collection yet.</p>
              <Link
                to="/collection"
                className="mt-6 inline-block link-underline text-[11px] uppercase tracking-[0.28em]"
              >
                Browse all pieces
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-10">
              {products.map((p) => (
                <div key={p.id} className="group">
                  <Link
                    to="/collection/$productId"
                    params={{ productId: productPath(p.id) }}
                    className="block relative overflow-hidden bg-secondary/40 aspect-[4/5]"
                  >
                    <img
                      src={p.gallery[0]}
                      alt={p.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                    />
                    {p.badge && (
                      <span
                        className={`absolute top-3 left-3 px-2.5 py-1 text-[9px] uppercase tracking-[0.22em] ${p.badge === "new" ? "bg-primary text-primary-foreground" : "bg-foreground text-background"}`}
                      >
                        {p.badge === "new" ? "New" : "Best Seller"}
                      </span>
                    )}
                    <button
                      aria-label="Add to wishlist"
                      onClick={(e) => {
                        e.preventDefault();
                        toggle(p.id);
                      }}
                      className="absolute top-3 right-3 p-2 bg-background/80 backdrop-blur-sm hover:bg-background transition-colors"
                    >
                      <Heart
                        className={`h-4 w-4 ${has(p.id) ? "fill-primary text-primary" : ""}`}
                      />
                    </button>
                  </Link>
                  <Link
                    to="/collection/$productId"
                    params={{ productId: productPath(p.id) }}
                    className="block mt-5"
                  >
                    <div>
                      <h3 className="font-display text-xl lg:text-2xl leading-tight">{p.name}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">{p.meta}</p>
                      <span className="mt-2 block text-sm tabular-nums">
                        <PriceText amount={sellingPrice(p)} />
                      </span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Other collections */}
      <section className="py-14 border-t border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow mb-6">More Collections</p>
          <div className="flex flex-wrap gap-3">
            {liveCollections().map(([slug, m]) => (
              <Link
                key={slug}
                to="/collections/$slug"
                params={{ slug }}
                className="px-5 py-2.5 text-[11px] uppercase tracking-[0.24em] border border-border hover:border-foreground transition-colors"
              >
                {m.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
