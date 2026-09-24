import { useState, useRef, useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { Heart, ChevronDown, X, ShoppingBag, Search } from "lucide-react";
import {
  PRODUCTS,
  formatPrice,
  isOnSale,
  CATEGORY_LABEL,
  CATEGORY_DESCRIPTION,
  type Category,
  type Product,
} from "@/data/products";
import { productPath } from "@/data/products";
import { absoluteUrl } from "@/components/site/JsonLd";
import {
  useProductOverrides,
  isActive,
  activeCategories,
  applyProductOverrides,
  addCustomProducts,
} from "@/data/overrides";
import { productOverridesFn, customProductsFn } from "@/rpc";
import { usePriceOnRequest } from "@/data/priceMode";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PriceTag, SaleBadge } from "@/components/site/PriceTag";
import { CardGallery } from "@/components/site/CardGallery";
import { ShareButtons } from "@/components/site/ShareButtons";
import { RecentlyViewed } from "@/components/site/RecentlyViewed";
import { useWishlist, useCart, useCartDrawer } from "@/store/cart";
import { track } from "@/lib/analytics";

const searchSchema = z.object({
  c: z
    .enum([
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
    ])
    .optional(),
  // Search term lives in the URL so a searched view is shareable and survives a refresh.
  q: z.string().optional(),
});

const COLLECTION_URL = "https://houseofnihira.com/collection";

export const Route = createFileRoute("/collection")({
  validateSearch: searchSchema,
  component: ShopPage,
  // Expose the active category to the loader so a shared category link gets its
  // own preview (title/description/image) instead of the generic homepage card.
  loaderDeps: ({ search }) => ({ c: search.c }),
  loader: async ({ deps }) => {
    // Apply admin overrides + custom products on the server so the grid is
    // rendered from the real catalog on first paint — deactivated placeholder
    // products (and their old stock images) never flash in before hydration.
    try {
      const [ov, custom] = await Promise.all([productOverridesFn(), customProductsFn()]);
      addCustomProducts(custom);
      applyProductOverrides(ov);
    } catch {
      /* fall back to the static catalog */
    }
    const c = deps.c;
    if (!c) return { c: undefined as Category | undefined, image: undefined as string | undefined };
    const rep = PRODUCTS.find((p) => p.category === c && isActive(p) && p.gallery[0]);
    return { c, image: rep?.gallery[0] };
  },
  head: ({ loaderData }) => {
    const c = loaderData?.c;
    if (!c) {
      return {
        meta: [
          { title: "Fine Jewellery, House of Nihira" },
          {
            name: "description",
            content:
              "Browse rings, chains, pendants, earrings and bracelets, handcrafted at House of Nihira, Secunderabad, Telangana.",
          },
        ],
        links: [{ rel: "canonical", href: COLLECTION_URL }],
      };
    }
    const label = CATEGORY_LABEL[c];
    const title = `${label}, House of Nihira`;
    const description = `${CATEGORY_DESCRIPTION[c]}. Handcrafted fine jewellery at House of Nihira.`;
    const url = `${COLLECTION_URL}?c=${c}`;
    const image = absoluteUrl(loaderData?.image || "/og-image.jpg");
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:image", content: image },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: image },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
});

const FILTERS: { label: string; value: Category | undefined }[] = [
  { label: "All", value: undefined },
  { label: "Rings", value: "rings" },
  { label: "Earrings", value: "earrings" },
  { label: "Necklaces", value: "necklaces" },
  { label: "Bangles", value: "bangles" },
  { label: "Pendants", value: "pendants" },
  { label: "Bracelets", value: "bracelets" },
  { label: "Chains", value: "chains" },
  { label: "Brooches", value: "brooches" },
  { label: "Bridal", value: "bridal" },
  { label: "Mangalsutra", value: "mangalsutra" },
];

type SortKey = "featured" | "price-asc" | "price-desc" | "name-asc";
const SORT_OPTIONS: { label: string; value: SortKey }[] = [
  { label: "Featured", value: "featured" },
  { label: "Price: Low → High", value: "price-asc" },
  { label: "Price: High → Low", value: "price-desc" },
  { label: "Name: A → Z", value: "name-asc" },
];

const METAL_OPTIONS: { label: string; value: string }[] = [
  { label: "All Metals", value: "" },
  { label: "Yellow Gold", value: "yellow gold" },
  { label: "White Gold", value: "white gold" },
  { label: "Rose Gold", value: "rose gold" },
  { label: "22K Gold", value: "22k" },
  { label: "18K Gold", value: "18k" },
];

function sortProducts(items: Product[], sort: SortKey) {
  const clone = [...items];
  if (sort === "price-asc") return clone.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") return clone.sort((a, b) => b.price - a.price);
  if (sort === "name-asc") return clone.sort((a, b) => a.name.localeCompare(b.name));
  return clone;
}

// ── Quick View Modal ──────────────────────────────────────────────────────────
function QuickViewModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const { add } = useCart();
  const { setOpen } = useCartDrawer();
  const { has, toggle } = useWishlist();
  const [size, setSize] = useState<string | undefined>(
    product.sizes?.[Math.floor((product.sizes.length - 1) / 2)],
  );
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const poa = usePriceOnRequest();
  const handleAdd = () => {
    add(product.id, { qty: 1, size });
    onClose();
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div className="bg-background w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-luxe">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <p className="eyebrow">{product.collection}</p>
          <button onClick={onClose} className="p-2 hover:bg-secondary transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="grid sm:grid-cols-2 gap-0">
          <div className="relative bg-secondary/40 aspect-square overflow-hidden group">
            <CardGallery images={product.gallery} alt={product.name} />
          </div>
          <div className="p-6 flex flex-col">
            <h2 className="font-display text-3xl leading-tight">{product.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{product.meta}</p>
            <p className="mt-4 text-2xl tabular-nums">
              <PriceTag product={product} />
            </p>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed line-clamp-3">
              {product.description}
            </p>

            {product.sizes && (
              <div className="mt-5">
                <p className="text-[11px] uppercase tracking-[0.24em] mb-2">
                  {product.category === "rings" ? "Ring Size" : "Length"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`px-3 py-2 text-xs border transition-colors ${
                        size === s
                          ? "bg-foreground text-background border-foreground"
                          : "border-border hover:border-foreground"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-auto pt-5 flex flex-col gap-2">
              {poa ? (
                <Link
                  to="/collection/$productId"
                  params={{ productId: productPath(product.id) }}
                  onClick={onClose}
                  className="flex items-center justify-center gap-2 bg-foreground text-background py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
                >
                  View &amp; Enquire
                </Link>
              ) : (
                <button
                  onClick={handleAdd}
                  className="flex items-center justify-center gap-2 bg-foreground text-background py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Add to Bag
                </button>
              )}
              <button
                onClick={() => toggle(product.id)}
                className="flex items-center justify-center gap-2 border border-border py-3.5 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
              >
                <Heart
                  className={`h-3.5 w-3.5 ${has(product.id) ? "fill-primary text-primary" : ""}`}
                />
                {has(product.id) ? "Saved" : "Wishlist"}
              </button>
              <Link
                to="/collection/$productId"
                params={{ productId: productPath(product.id) }}
                onClick={onClose}
                className="text-center text-[11px] uppercase tracking-[0.24em] text-muted-foreground hover:text-foreground transition-colors py-2"
              >
                Full details →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShopPage() {
  const { c, q: qParam } = Route.useSearch() as { c?: Category; q?: string };
  const navigate = useNavigate();
  const { has, toggle } = useWishlist();
  const [sort, setSort] = useState<SortKey>("featured");
  const [sortOpen, setSortOpen] = useState(false);
  const [metal, setMetal] = useState("");
  const [metalOpen, setMetalOpen] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [query, setQuery] = useState(qParam ?? "");
  const [visibleCount, setVisibleCount] = useState(12);
  const poa = usePriceOnRequest();
  useProductOverrides(); // re-render once admin overrides load

  // Prices are hidden in price-on-request mode, so drop the price sort options.
  const sortOptions = poa
    ? SORT_OPTIONS.filter((o) => !o.value.startsWith("price"))
    : SORT_OPTIONS;
  useEffect(() => {
    if (poa && sort.startsWith("price")) setSort("featured");
  }, [poa, sort]);
  // Reset the lazy-load window whenever the filters change.
  useEffect(() => {
    setVisibleCount(12);
  }, [c, query, metal, sort]);

  // Keep the input in step with the URL (back/forward, refresh, category change
  // that drops ?q). Local state stays the source of truth for instant filtering.
  useEffect(() => {
    setQuery(qParam ?? "");
  }, [qParam]);

  // Report searches to analytics once typing settles (not on every keystroke).
  useEffect(() => {
    const t = query.trim();
    if (t.length < 2) return;
    const id = setTimeout(() => track("search", { search_term: t }), 800);
    return () => clearTimeout(id);
  }, [query]);

  const updateQuery = (v: string) => {
    setQuery(v);
    navigate({
      to: "/collection",
      search: (prev) => ({ ...prev, q: v.trim() ? v : undefined }),
      replace: true,
    });
  };

  const q = query.trim().toLowerCase();
  const filtered = (c ? PRODUCTS.filter((p) => p.category === c) : PRODUCTS).filter((p) => {
    if (!isActive(p)) return false;
    if (
      q &&
      !`${p.name} ${p.collection} ${p.meta} ${CATEGORY_LABEL[p.category]}`
        .toLowerCase()
        .includes(q)
    )
      return false;
    if (metal) {
      const metalStr =
        `${p.meta} ${p.specs.find((s) => s.label === "Metal")?.value ?? ""}`.toLowerCase();
      if (!metalStr.includes(metal)) return false;
    }
    return true;
  });
  const items = sortProducts(filtered, sort);
  const heading = c ? CATEGORY_LABEL[c] : "The Collection";
  // Hide empty categories (all products deactivated) from the filter pills.
  const shownCats = activeCategories();
  const visibleFilters = FILTERS.filter((f) => f.value === undefined || shownCats.has(f.value));

  return (
    <main className="min-h-screen bg-background text-foreground">
      {quickView && <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />}
      <Header />

      <section className="pt-36 lg:pt-44 pb-8 lg:pb-10">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow">{c ? "Category" : "The Maison"}</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance max-w-3xl">
            {heading}
          </h1>
          <p className="mt-7 max-w-xl text-base text-muted-foreground leading-relaxed">
            Each piece is hand-finished in our atelier at Secunderabad. Browse the full collection
            or refine by category.
          </p>

          {/* Share the current view (respects the active category / search filter). */}
          <ShareButtons
            title={heading}
            text={`Discover ${heading} at House of Nihira`}
            className="mt-7"
          />
        </div>
      </section>

      {/* Sticky browse bar — filters, search, metal & sort stay reachable while scrolling. */}
      <div className="sticky top-16 lg:top-[72px] z-40 bg-background/95 backdrop-blur-md border-y border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {visibleFilters.map((f) => {
                const active = f.value === c;
                return (
                  <Link
                    key={f.label}
                    to="/collection"
                    search={{ c: f.value }}
                    className={`px-5 py-2.5 text-[11px] uppercase tracking-[0.24em] border transition-colors ${
                      active
                        ? "bg-foreground text-background border-foreground"
                        : "border-border hover:border-foreground"
                    }`}
                  >
                    {f.label}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {/* Search across name, collection, category */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => updateQuery(e.target.value)}
                  placeholder="Search pieces"
                  aria-label="Search pieces"
                  className="w-40 sm:w-52 border border-border pl-9 pr-3 py-2.5 text-sm outline-none focus:border-foreground bg-background"
                />
              </div>

              {/* Metal filter */}
              <div className="relative">
                <button
                  onClick={() => setMetalOpen(!metalOpen)}
                  className="flex items-center gap-2 px-5 py-2.5 text-[11px] uppercase tracking-[0.24em] border border-border hover:border-foreground transition-colors"
                >
                  {METAL_OPTIONS.find((o) => o.value === metal)?.label}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${metalOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {metalOpen && (
                  <div className="absolute right-0 top-full mt-1 bg-background border border-border shadow-soft z-20 min-w-[180px]">
                    {METAL_OPTIONS.map((o) => (
                      <button
                        key={o.value}
                        onClick={() => {
                          setMetal(o.value);
                          setMetalOpen(false);
                        }}
                        className={`block w-full text-left px-5 py-3 text-[11px] uppercase tracking-[0.24em] hover:bg-secondary transition-colors ${metal === o.value ? "text-primary" : ""}`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Sort */}
              <div className="relative">
                <button
                  onClick={() => setSortOpen(!sortOpen)}
                  className="flex items-center gap-2 px-5 py-2.5 text-[11px] uppercase tracking-[0.24em] border border-border hover:border-foreground transition-colors"
                >
                  {SORT_OPTIONS.find((o) => o.value === sort)?.label}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${sortOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {sortOpen && (
                  <div className="absolute right-0 top-full mt-1 bg-background border border-border shadow-soft z-20 min-w-[200px]">
                    {sortOptions.map((o) => (
                      <button
                        key={o.value}
                        onClick={() => {
                          setSort(o.value);
                          setSortOpen(false);
                        }}
                        className={`block w-full text-left px-5 py-3 text-[11px] uppercase tracking-[0.24em] hover:bg-secondary transition-colors ${sort === o.value ? "text-primary" : ""}`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {/* Result count + active-filter chips */}
          <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
              {items.length} {items.length === 1 ? "piece" : "pieces"}
            </p>
            {(c || query.trim() || metal) && (
              <div className="flex flex-wrap items-center gap-2">
                {c && (
                  <Link
                    to="/collection"
                    search={(prev) => ({ ...prev, c: undefined })}
                    className="inline-flex items-center gap-1.5 border border-border px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground hover:border-foreground hover:text-foreground transition-colors"
                  >
                    {CATEGORY_LABEL[c]} <X className="h-3 w-3" />
                  </Link>
                )}
                {query.trim() && (
                  <button
                    onClick={() => updateQuery("")}
                    className="inline-flex items-center gap-1.5 border border-border px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground hover:border-foreground hover:text-foreground transition-colors"
                  >
                    "{query.trim()}" <X className="h-3 w-3" />
                  </button>
                )}
                {metal && (
                  <button
                    onClick={() => setMetal("")}
                    className="inline-flex items-center gap-1.5 border border-border px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground hover:border-foreground hover:text-foreground transition-colors"
                  >
                    {METAL_OPTIONS.find((o) => o.value === metal)?.label} <X className="h-3 w-3" />
                  </button>
                )}
                <Link
                  to="/collection"
                  search={{ c: undefined }}
                  onClick={() => {
                    setQuery("");
                    setMetal("");
                  }}
                  className="text-[10px] uppercase tracking-[0.2em] text-primary hover:opacity-70 transition-opacity"
                >
                  Clear all
                </Link>
              </div>
            )}
          </div>
          {items.length === 0 ? (
            <div className="max-w-md py-4">
              <p className="font-display text-2xl lg:text-3xl">Nothing matches just yet.</p>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                {query.trim()
                  ? `We couldn't find a piece for “${query.trim()}”. Try another term, or browse the full collection.`
                  : "No pieces in this category at the moment. Browse the full collection, or speak with our atelier for a bespoke commission."}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                {query.trim() && (
                  <button
                    onClick={() => updateQuery("")}
                    className="inline-flex items-center bg-foreground text-background px-6 py-3 text-[11px] uppercase tracking-[0.24em] hover:bg-primary transition-colors duration-500"
                  >
                    Clear search
                  </button>
                )}
                <Link
                  to="/collection"
                  search={{ c: undefined }}
                  onClick={() => setQuery("")}
                  className="link-underline text-[11px] uppercase tracking-[0.24em]"
                >
                  View all pieces
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-10">
              {items.slice(0, visibleCount).map((p, i) => {
                // On the full, unfiltered, Featured-sorted view, lead with one
                // piece as a wide hero tile so the grid reads editorial, not
                // catalogued. Gated to the default sort so the hero is an
                // editorial lead, not whatever happens to sort first.
                const featured = !c && !q && sort === "featured" && i === 0;
                return (
                <div
                  key={p.id}
                  className={`group ${featured ? "col-span-2 lg:col-span-2" : ""}`}
                >
                  <div
                    className={`relative overflow-hidden bg-secondary/40 ${featured ? "aspect-[16/11]" : "aspect-[4/5]"} transition-shadow duration-700 group-hover:shadow-luxe`}
                  >
                    <CardGallery
                      images={p.gallery}
                      alt={p.name}
                      imgClassName="transition-transform duration-[1600ms] ease-out group-hover:scale-105"
                    />
                    <Link
                      to="/collection/$productId"
                      params={{ productId: productPath(p.id) }}
                      aria-label={p.name}
                      className="absolute inset-0 z-10"
                    />
                    {isOnSale(p) ? (
                      <SaleBadge product={p} />
                    ) : (
                      p.badge && (
                        <span
                          className={`absolute top-3 left-3 z-30 px-2.5 py-1 text-[9px] uppercase tracking-[0.22em] pointer-events-none ${p.badge === "new" ? "bg-primary text-primary-foreground" : "bg-foreground text-background"}`}
                        >
                          {p.badge === "new" ? "New" : "Best Seller"}
                        </span>
                      )
                    )}
                    <button
                      aria-label={has(p.id) ? "Remove from wishlist" : "Add to wishlist"}
                      aria-pressed={has(p.id)}
                      onClick={() => toggle(p.id)}
                      className="absolute top-2.5 right-2.5 z-30 flex min-h-[2.75rem] min-w-[2.75rem] items-center justify-center bg-background/80 backdrop-blur-sm hover:bg-background transition-colors"
                    >
                      <Heart
                        className={`h-4 w-4 ${has(p.id) ? "fill-primary text-primary" : ""}`}
                      />
                    </button>
                    {/* Quick view — sits above the gallery dots */}
                    <button
                      onClick={() => setQuickView(p)}
                      className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 px-5 py-2.5 bg-background/90 backdrop-blur-sm text-[10px] uppercase tracking-[0.26em] opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 whitespace-nowrap hover:bg-background"
                    >
                      Quick View
                    </button>
                  </div>
                  <Link to="/collection/$productId" params={{ productId: productPath(p.id) }} className="block mt-5">
                    <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                      {p.collection}
                    </p>
                    <div className="mt-1">
                      <h3
                        className={`font-display leading-tight underline-gold ${featured ? "text-2xl lg:text-4xl" : "text-xl lg:text-2xl"}`}
                      >
                        {p.name}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">{p.meta}</p>
                      <PriceTag product={p} className="mt-2 block text-sm tabular-nums" />
                    </div>
                  </Link>
                </div>
                );
              })}
            </div>
          )}
          {items.length > visibleCount && (
            <div className="mt-14 flex flex-col items-center gap-4">
              <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
                Showing {Math.min(visibleCount, items.length)} of {items.length}
              </p>
              <button
                onClick={() => setVisibleCount((n) => n + 12)}
                className="border border-foreground px-10 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-foreground hover:text-background transition-colors duration-500"
              >
                Load more
              </button>
            </div>
          )}
        </div>
      </section>

      <RecentlyViewed />
      <Footer />
    </main>
  );
}
