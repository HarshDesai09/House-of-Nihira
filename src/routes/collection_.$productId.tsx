import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import {
  ArrowLeft,
  ShieldCheck,
  Truck,
  Gem,
  Heart,
  Minus,
  Plus,
  Gift,
  Sparkles,
  Star,
  X,
  Bell,
  ChevronDown,
  Share2,
  Pencil,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  GitCompare,
} from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { getProduct, PRODUCTS, sellingPrice, CATEGORY_LABEL, type Product } from "@/data/products";
import { productPath } from "@/data/products";
import { PriceTag, PriceText } from "@/components/site/PriceTag";
import { usePriceOnRequest } from "@/data/priceMode";
import { STORE } from "@/data/brand";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { RecentlyViewed } from "@/components/site/RecentlyViewed";
import { EmiCalculator } from "@/components/site/EmiCalculator";
import {
  JsonLd,
  productSchema,
  breadcrumbSchema,
  ORIGIN,
  absoluteUrl,
  productMetaDescription,
} from "@/components/site/JsonLd";
import { track } from "@/lib/analytics";
import { loadCatalog } from "@/data/catalog-loader";
import {
  submitReviewFn,
  listReviewsFn,
  submitStockAlertFn,
  submitQuestionFn,
  listQuestionsFn,
  publicSettingsFn,
} from "@/rpc";
import { useProductOverrides, visibleProducts } from "@/data/overrides";
import { useWishlist, useCartDrawer, trackRecentlyViewed } from "@/store/cart";
import { useCurrency } from "@/store/ui";
import { useCompare } from "@/store/compare";
import type { Review as DbReview } from "@/server/db";
import { deliveryWindow } from "@/config/businessConfig";

export const Route = createFileRoute("/collection_/$productId")({
  loader: async ({ params }) => {
    // Apply admin overrides + custom products on the server too. Otherwise a
    // renamed product (slug derived from its name) or an admin-created product
    // would 404 on a direct load, and the canonical/redirect slug would be stale.
    const { ov: overrides } = await loadCatalog();

    const product = getProduct(params.productId);
    if (!product) throw notFound();
    // Canonicalise to the name-based slug. Old id-based links (and any shared
    // /collection/hon-… URLs, or a previous slug after a rename) redirect to
    // /collection/<current-slug> before any further work.
    if (product.slug && params.productId !== product.slug) {
      throw redirect({
        to: "/collection/$productId",
        params: { productId: product.slug },
        replace: true,
      });
    }
    // Link-preview (og:image) must match the admin-uploaded photo, not the stock
    // catalog image. Fall back to the site card when a product has no image.
    let shareImage = product.gallery[0] || "/og-image.jpg";
    const o = overrides.find((x) => x.productId === product.id);
    const img = o?.images && o.images.length > 0 ? o.images[0] : o?.image;
    if (img && !img.startsWith("data:")) shareImage = img;
    return { product, shareImage };
  },
  notFoundComponent: () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 font-display text-5xl">Piece not found</h1>
      <Link
        to="/collection"
        className="mt-8 link-underline text-[11px] uppercase tracking-[0.28em]"
      >
        Return to the collection
      </Link>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="min-h-screen flex items-center justify-center p-6 text-center">
      <p>{error.message}</p>
    </div>
  ),
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.product.name}, House of Nihira` },
          // Products hidden in admin stay viewable by direct link (admin's
          // "View on storefront", old shared links) but shouldn't be indexed.
          ...(loaderData.product.active === false ? [{ name: "robots", content: "noindex" }] : []),
          { name: "description", content: productMetaDescription(loaderData.product) },
          { property: "og:type", content: "product" },
          { property: "og:title", content: loaderData.product.name },
          { property: "og:description", content: productMetaDescription(loaderData.product) },
          // Absolute URLs — WhatsApp/Facebook ignore relative image/url paths,
          // which is why shared product links showed no preview card.
          { property: "og:image", content: absoluteUrl(loaderData.shareImage) },
          {
            property: "og:url",
            content: `${ORIGIN}/collection/${loaderData.product.slug ?? loaderData.product.id}`,
          },
          { name: "twitter:card", content: "summary_large_image" },
          { name: "twitter:title", content: loaderData.product.name },
          { name: "twitter:description", content: productMetaDescription(loaderData.product) },
          { name: "twitter:image", content: absoluteUrl(loaderData.shareImage) },
        ]
      : [],
    links: loaderData
      ? [
          {
            rel: "canonical",
            href: `${ORIGIN}/collection/${loaderData.product.slug ?? loaderData.product.id}`,
          },
        ]
      : [],
  }),
  component: ProductPage,
});

// ── Review types & localStorage helpers ──────────────────────────────────────
interface Review {
  id: string;
  name: string;
  rating: number;
  text: string;
  date: string;
}

const NOTIFY_KEY = "tmk_notify_v1";

// Map a backend review (createdAt) to the UI shape (human date)
function mapReview(r: DbReview): Review {
  return {
    id: r.id,
    name: r.name,
    rating: r.rating,
    text: r.text,
    date: new Date(r.createdAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
  };
}

function isNotified(productId: string, email: string): boolean {
  try {
    const all = JSON.parse(localStorage.getItem(NOTIFY_KEY) ?? "{}") as Record<string, string[]>;
    return (all[productId] ?? []).includes(email);
  } catch {
    return false;
  }
}

function saveNotify(productId: string, email: string) {
  try {
    const all = JSON.parse(localStorage.getItem(NOTIFY_KEY) ?? "{}") as Record<string, string[]>;
    all[productId] = [...new Set([...(all[productId] ?? []), email])];
    localStorage.setItem(NOTIFY_KEY, JSON.stringify(all));
  } catch {}
}

// ── Size Guide Modal ──────────────────────────────────────────────────────────
const RING_SIZES = [
  { us: "4", mm: "14.9", circumference: "46.8" },
  { us: "4.5", mm: "15.3", circumference: "48.0" },
  { us: "5", mm: "15.7", circumference: "49.3" },
  { us: "5.5", mm: "16.1", circumference: "50.6" },
  { us: "6", mm: "16.5", circumference: "51.9" },
  { us: "6.5", mm: "16.9", circumference: "53.1" },
  { us: "7", mm: "17.3", circumference: "54.4" },
  { us: "7.5", mm: "17.7", circumference: "55.7" },
  { us: "8", mm: "18.2", circumference: "57.2" },
  { us: "8.5", mm: "18.6", circumference: "58.5" },
  { us: "9", mm: "19.0", circumference: "59.7" },
];

function SizeGuideModal({ onClose }: { onClose: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div className="bg-background w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-luxe">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <p className="eyebrow">Sizing</p>
            <h2 className="mt-1 font-display text-2xl">Ring Size Guide</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-sm text-muted-foreground leading-relaxed mb-6">
            Wrap a thin strip of paper around the base of your finger. Mark where it overlaps, then
            measure the length in mm. That is your circumference, find it in the table below.
          </p>

          <div className="border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-secondary/40">
                  <th className="py-3 px-4 text-left text-[10px] uppercase tracking-[0.22em] font-medium">
                    US Size
                  </th>
                  <th className="py-3 px-4 text-left text-[10px] uppercase tracking-[0.22em] font-medium">
                    Diameter (mm)
                  </th>
                  <th className="py-3 px-4 text-left text-[10px] uppercase tracking-[0.22em] font-medium">
                    Circumference (mm)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {RING_SIZES.map((row) => (
                  <tr key={row.us} className="hover:bg-secondary/20 transition-colors">
                    <td className="py-3 px-4 font-medium">{row.us}</td>
                    <td className="py-3 px-4 text-muted-foreground">{row.mm}</td>
                    <td className="py-3 px-4 text-muted-foreground">{row.circumference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-6 text-xs text-muted-foreground leading-relaxed">
            If you're between sizes, we recommend sizing up. Fingers swell slightly in heat. Come in
            to our Secunderabad atelier for a professional fitting at any time.
          </p>

          <Link
            to="/visit"
            onClick={onClose}
            className="mt-6 block w-full text-center bg-foreground text-background py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
          >
            Book a Free Sizing
          </Link>
        </div>
      </div>
    </div>
  );
}

// ── Star Rating component ─────────────────────────────────────────────────────
function StarRating({
  value,
  onChange,
  readonly = false,
  size = "md",
}: {
  value: number;
  onChange?: (v: number) => void;
  readonly?: boolean;
  size?: "sm" | "md";
}) {
  const [hover, setHover] = useState(0);
  const cls = size === "sm" ? "h-3.5 w-3.5" : "h-5 w-5";
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(n)}
          onMouseEnter={() => !readonly && setHover(n)}
          onMouseLeave={() => !readonly && setHover(0)}
          className={readonly ? "cursor-default" : "cursor-pointer"}
        >
          <Star
            className={`${cls} ${(hover || value) >= n ? "fill-gold text-gold" : "text-border"}`}
          />
        </button>
      ))}
    </div>
  );
}

// ── Reviews section ───────────────────────────────────────────────────────────
function ReviewsSection({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const loadReviews = () => {
    listReviewsFn({ data: { productId } })
      .then((rows) => setReviews(rows.map(mapReview)))
      .catch(() => {});
  };

  useEffect(() => {
    loadReviews();
  }, [productId]);

  const avgRating = reviews.length
    ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await submitReviewFn({
      data: { productId, name: name.trim(), rating, text: text.trim() },
    });
    if (res.ok) {
      setReviews((prev) => [mapReview(res.review), ...prev]);
    } else {
      loadReviews();
    }
    setShowForm(false);
    setSubmitted(true);
    setName("");
    setText("");
    setRating(5);
  };

  return (
    <section className="mt-0 py-20 lg:py-24 border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="font-display text-3xl lg:text-4xl">
              {reviews.length > 0
                ? `${avgRating} out of 5 · ${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}`
                : "Be the first to review"}
            </h2>
            {reviews.length > 0 && (
              <div className="mt-3">
                <StarRating value={avgRating} readonly size="sm" />
              </div>
            )}
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="shrink-0 bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
          >
            Write a Review
          </button>
        </div>

        {submitted && (
          <div className="mb-8 bg-primary/10 border border-primary/20 px-6 py-4 text-sm text-primary">
            Thank you, your review has been posted.
          </div>
        )}

        {showForm && (
          <form onSubmit={handleSubmit} className="mb-12 bg-secondary/40 p-8 space-y-5">
            <h3 className="font-display text-2xl">Your review</h3>
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] mb-3">Rating</p>
              <StarRating value={rating} onChange={setRating} />
            </div>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
            />
            <textarea
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              placeholder="Tell us about your experience…"
              className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground resize-none"
            />
            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-foreground text-background px-8 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
              >
                Post Review
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border border-border px-8 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {reviews.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((r) => (
              <figure key={r.id} className="bg-secondary/40 p-6">
                <StarRating value={r.rating} readonly size="sm" />
                <blockquote className="mt-4 text-sm leading-relaxed text-foreground/85">
                  "{r.text}"
                </blockquote>
                <figcaption className="mt-5 flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                    {r.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{r.date}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border border-border">
            <Star className="h-8 w-8 mx-auto text-border mb-4" />
            <p className="text-muted-foreground">No reviews yet. Yours could be the first.</p>
          </div>
        )}
      </div>
    </section>
  );
}

// ── Product Q&A ───────────────────────────────────────────────────────────────
function QASection({ productId }: { productId: string }) {
  const [questions, setQuestions] = useState<
    { id: string; name: string; question: string; answer?: string }[]
  >([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);

  const load = () => {
    listQuestionsFn({ data: { productId } })
      .then((r) => setQuestions(r))
      .catch(() => {});
  };
  useEffect(() => {
    load();
  }, [productId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;
    await submitQuestionFn({ data: { productId, name: name.trim(), question: text.trim() } });
    setSent(true);
    setShowForm(false);
    setName("");
    setText("");
  };

  return (
    <section className="py-16 lg:py-20 border-t border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-display text-3xl lg:text-4xl">
              {questions.length > 0 ? `${questions.length} answered` : "Ask us anything"}
            </h2>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="shrink-0 border border-border px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
          >
            Ask a question
          </button>
        </div>

        {sent && (
          <div className="mb-8 bg-primary/10 border border-primary/20 px-6 py-4 text-sm text-primary">
            Thank you, we'll answer your question shortly.
          </div>
        )}

        {showForm && (
          <form onSubmit={submit} className="mb-10 bg-secondary/40 p-8 space-y-4 max-w-2xl">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
            />
            <textarea
              required
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What would you like to know?"
              className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground resize-none"
            />
            <button
              type="submit"
              className="bg-foreground text-background px-7 py-3 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
            >
              Submit question
            </button>
          </form>
        )}

        {questions.length > 0 ? (
          <div className="space-y-6 max-w-3xl">
            {questions.map((q) => (
              <div key={q.id} className="border-b border-border pb-6">
                <p className="text-sm font-medium">Q. {q.question}</p>
                <p className="text-[11px] text-muted-foreground mt-1">Asked by {q.name}</p>
                {q.answer && (
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed pl-4">
                    <span className="text-primary font-medium">A.</span> {q.answer}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">No questions yet, be the first to ask.</p>
        )}
      </div>
    </section>
  );
}

// ── Notify Me ────────────────────────────────────────────────────────────────
function NotifyMe({ productId }: { productId: string }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    saveNotify(productId, email.trim()); // keep a local record
    try {
      await submitStockAlertFn({ data: { productId, email: email.trim() } });
    } catch {
      /* non-blocking */
    }
    setDone(true);
  };

  if (done) {
    return (
      <div className="flex items-center gap-2 text-sm text-primary">
        <Bell className="h-4 w-4" />
        You're on the waitlist, we'll notify you.
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-muted-foreground hover:text-foreground transition-colors"
      >
        <Bell className="h-3.5 w-3.5" />
        Notify me when available
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            className="flex-1 bg-background border border-border px-4 py-2.5 text-sm outline-none focus:border-foreground"
          />
          <button
            type="submit"
            className="bg-foreground text-background px-5 py-2.5 text-[11px] uppercase tracking-[0.24em] hover:bg-primary transition-colors"
          >
            Notify
          </button>
        </form>
      )}
    </div>
  );
}

// ── Image Lightbox ────────────────────────────────────────────────────────────
function Lightbox({
  images,
  startIndex,
  onClose,
}: {
  images: string[];
  startIndex: number;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(startIndex);
  const prev = () => setIdx((i) => (i - 1 + images.length) % images.length);
  const next = () => setIdx((i) => (i + 1) % images.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/95 flex items-center justify-center"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-5 right-5 p-2 text-white/70 hover:text-white transition-colors"
      >
        <X className="h-6 w-6" />
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          prev();
        }}
        className="absolute left-4 p-3 text-white/70 hover:text-white transition-colors"
      >
        <ChevronLeft className="h-7 w-7" />
      </button>
      <img
        src={images[idx]}
        alt=""
        className="max-h-[90vh] max-w-[90vw] object-contain"
        onClick={(e) => e.stopPropagation()}
      />
      <button
        onClick={(e) => {
          e.stopPropagation();
          next();
        }}
        className="absolute right-4 p-3 text-white/70 hover:text-white transition-colors"
      >
        <ChevronRight className="h-7 w-7" />
      </button>
      <div className="absolute bottom-5 flex gap-2">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={(e) => {
              e.stopPropagation();
              setIdx(i);
            }}
            className={`h-1.5 w-6 transition-colors ${i === idx ? "bg-white" : "bg-white/30"}`}
          />
        ))}
      </div>
    </div>
  );
}

// ── Complete the Set (Bundles) ────────────────────────────────────────────────
function BundleSection({ product }: { product: Product }) {
  const { convert } = useCurrency();
  const poa = usePriceOnRequest();
  const bundleProducts = (product.bundlesWith ?? [])
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as Product[];

  if (bundleProducts.length === 0) return null;

  return (
    <div className="mt-10 pt-8 border-t border-border">
      <p className="text-[11px] uppercase tracking-[0.24em] mb-5">Complete the Set</p>
      <div className="space-y-3">
        {bundleProducts.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-4 p-4 border border-border hover:border-muted-foreground transition-colors"
          >
            <div className="w-14 h-14 bg-secondary/40 overflow-hidden shrink-0">
              <img src={p.gallery[0]} alt={p.name} className="h-full w-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-display leading-tight truncate">{p.name}</p>
              {!poa && (
                <PriceText
                  amount={sellingPrice(p)}
                  format={convert}
                  className="text-xs text-muted-foreground mt-0.5 block"
                />
              )}
            </div>
            <Link
              to="/collection/$productId"
              params={{ productId: productPath(p.id) }}
              className="shrink-0 px-4 py-2 text-[10px] uppercase tracking-[0.22em] border border-border hover:bg-foreground hover:text-background hover:border-foreground transition-colors"
            >
              View
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Sticky Add-to-Bag bar ────────────────────────────────────────────────────
// WhatsApp icon (shared)
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.136.562 4.14 1.543 5.875L0 24l6.293-1.52A11.947 11.947 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.017-1.372l-.36-.214-3.733.902.938-3.636-.235-.374A9.818 9.818 0 012.182 12C2.182 6.577 6.577 2.182 12 2.182S21.818 6.577 21.818 12 17.423 21.818 12 21.818z" />
    </svg>
  );
}

// Sticky WhatsApp bar, primary mobile lead-capture CTA, thumb-reachable
function StickyWhatsAppBar({
  product,
  waHref,
  triggerRef,
}: {
  product: Product;
  waHref: string;
  triggerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), {
      threshold: 0,
    });
    if (triggerRef.current) observer.observe(triggerRef.current);
    return () => observer.disconnect();
  }, [triggerRef]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-[80] bg-background/95 backdrop-blur-xl border-t border-border shadow-luxe pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-3 flex items-center gap-3 sm:gap-6">
        <div className="hidden sm:flex items-center gap-4 min-w-0 flex-1">
          <div className="w-12 h-12 bg-secondary/40 overflow-hidden shrink-0">
            <img
              src={product.gallery[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="font-display text-lg truncate">{product.name}</p>
            <p className="text-xs text-muted-foreground">Interested? Let's talk on WhatsApp.</p>
          </div>
        </div>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 sm:flex-none flex items-center justify-center gap-2.5 bg-foreground text-gold px-6 py-4 min-h-[3.25rem] text-[11px] uppercase tracking-[0.24em] font-medium hover:opacity-90 transition-opacity"
        >
          <WhatsAppIcon className="h-4 w-4 fill-current" />
          Connect on WhatsApp
        </a>
      </div>
    </div>
  );
}

// ── Share button ─────────────────────────────────────────────────────────────
function ShareButton({ product }: { product: Product }) {
  const [copied, setCopied] = useState(false);

  const copyLink = async (url: string) => {
    await copyToClipboard(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Share the product image itself so recipients (e.g. on WhatsApp) see the
  // piece directly, not just a link. Falls back to sharing/copying the link
  // where the Web Share Files API isn't available or the image can't be read.
  const share = async () => {
    const url = window.location.href;
    const imageUrl = product.gallery?.[0];

    if (imageUrl && typeof navigator.canShare === "function") {
      try {
        const res = await fetch(imageUrl);
        const blob = await res.blob();
        const ext = (blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
        const file = new File([blob], `${product.id}.${ext}`, { type: blob.type });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: product.name, text: product.description });
          return;
        }
      } catch (err) {
        // User dismissing the share sheet throws AbortError — stop, don't fall
        // through (that would re-open a second share). Any other failure (image
        // fetch/CORS, unsupported) falls back to the link below.
        if ((err as Error)?.name === "AbortError") return;
      }
    }

    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text: product.description, url });
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          await copyLink(url);
        }
      }
    } else {
      await copyLink(url);
    }
  };

  return (
    <button
      onClick={share}
      className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-muted-foreground hover:text-foreground transition-colors"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Share2 className="h-3.5 w-3.5" />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}

// ── Engraving option ─────────────────────────────────────────────────────────
function EngravingOption({
  eligible,
  value,
  onChange,
}: {
  eligible: boolean;
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  if (!eligible) return null;
  const MAX = 20;

  return (
    <div className="mt-5 border border-border p-4">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <div className="flex items-center gap-2">
          <Pencil className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">Add engraving</span>
          <span className="text-xs text-primary uppercase tracking-[0.18em]">Complimentary</span>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="mt-4">
          <input
            value={value}
            onChange={(e) => onChange(e.target.value.slice(0, MAX))}
            placeholder="Your text (max 20 characters)"
            className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
          />
          <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
            <span>Personalised inside the band</span>
            <span>
              {value.length}/{MAX}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Product video (mp4 file or YouTube/Vimeo embed) ──────────────────────────
function ProductVideo({ url }: { url: string }) {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  const embed = yt
    ? `https://www.youtube.com/embed/${yt[1]}`
    : vimeo
      ? `https://player.vimeo.com/video/${vimeo[1]}`
      : null;
  return (
    <div className="mt-4 aspect-video w-full overflow-hidden bg-black">
      {embed ? (
        <iframe
          src={embed}
          title="Product video"
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video src={url} controls playsInline className="h-full w-full object-cover" />
      )}
    </div>
  );
}

// ── Collapsible accordion + grouped specs ─────────────────────────────────────
function Accordion({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-border">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
      >
        <span className="eyebrow-gold">{title}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="pb-6">{children}</div>}
    </div>
  );
}

function SpecList({ specs }: { specs: { label: string; value: string }[] }) {
  return (
    <dl className="divide-y divide-border">
      {specs.map((s) => (
        <div key={s.label} className="grid grid-cols-2 gap-4 py-3">
          <dt className="text-sm text-muted-foreground">{s.label}</dt>
          <dd className="text-sm">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// Split a product's flat spec list into the named accordion sections. Anything
// gemstone-related goes under "Diamond Details"; certification/hallmark lines go
// under "Certification"; everything else (metal, weight, dimensions, craft) under
// "Specifications".
const GEM_SPEC_KEYS = [
  "diamond",
  "stone",
  "clarity",
  "colour",
  "color",
  "carat",
  "accent",
  "halo",
  "sapphire",
  "ruby",
  "emerald",
  "pearl",
  "centre",
  "center",
];
function groupSpecs(specs: { label: string; value: string }[]) {
  const cert = specs.filter((s) => /certification|hallmark/i.test(s.label));
  const gem = specs.filter(
    (s) => !cert.includes(s) && GEM_SPEC_KEYS.some((k) => s.label.toLowerCase().includes(k)),
  );
  const other = specs.filter((s) => !cert.includes(s) && !gem.includes(s));
  return { gem, other, cert };
}

// ── Main product page ─────────────────────────────────────────────────────────
function ProductPage() {
  const { product: loaded } = Route.useLoaderData() as { product: Product };
  useProductOverrides(); // re-render once admin overrides (and lazy media) load
  // Render from the live catalog entry, which has client-applied admin overrides
  // and lazy-loaded images merged in, rather than the SSR loader snapshot. This
  // is why edited images/names/prices now show on the detail page (previously
  // only `video` was read live). Falls back to the loader data on the server and
  // before overrides load.
  const product = getProduct(loaded.id) ?? loaded;
  const liveVideo = product.video;
  const unavailable = product.active === false;
  const poa = usePriceOnRequest();
  const { has, toggle } = useWishlist();

  const [active, setActive] = useState(0);
  const [size, setSize] = useState<string | undefined>(
    product.sizes?.[Math.floor(product.sizes.length / 2)],
  );
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [engraving, setEngraving] = useState("");
  const [waNumber, setWaNumber] = useState(STORE.whatsapp);
  const buyBtnRef = useRef<HTMLDivElement>(null);
  const mobileGalleryRef = useRef<HTMLDivElement>(null);

  // Track recently viewed
  useEffect(() => {
    trackRecentlyViewed(product.id);
  }, [product.id]);

  // Use the admin-configured WhatsApp number when set (Settings → Store info).
  useEffect(() => {
    publicSettingsFn()
      .then((s) => {
        if (s?.store_whatsapp) setWaNumber(String(s.store_whatsapp).replace(/[^\d]/g, ""));
      })
      .catch(() => {});
  }, []);

  // Same category first, then others; computed each render (cheap) so it
  // follows admin changes such as newly hidden products.
  const others = visibleProducts().filter((p) => p.id !== product.id);
  const related = others
    .filter((p) => p.category === product.category)
    .concat(others.filter((p) => p.category !== product.category))
    .slice(0, 3);

  const { gem: gemSpecs, other: otherSpecs, cert: certSpecs } = groupSpecs(product.specs);

  const engravingEligible =
    product.category === "rings" ||
    product.category === "bracelets" ||
    product.category === "pendants" ||
    product.category === "bangles";

  // Pre-filled WhatsApp inquiry, the single primary call-to-action.
  const productUrl = `https://houseofnihira.com/collection/${product.slug ?? product.id}`;
  const inquiryText =
    `Hello House of Nihira! I'm interested in the *${product.name}* (${product.sku}).` +
    (size ? ` Size: ${size}.` : "") +
    (engravingEligible && engraving ? ` Engraving: "${engraving}".` : "") +
    ` Could you please share more details, pricing and availability?` +
    ` ${productUrl}`;
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(inquiryText)}`;

  useEffect(() => {
    track("view_item", {
      item_id: product.sku,
      item_name: product.name,
      item_category: product.category,
    });
  }, [product.id, product.sku, product.name, product.category]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd data={productSchema(product)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: ORIGIN },
          { name: "Collection", url: `${ORIGIN}/collection` },
          {
            name: CATEGORY_LABEL[product.category],
            url: `${ORIGIN}/collection?c=${product.category}`,
          },
          { name: product.name, url: `${ORIGIN}/collection/${product.slug ?? product.id}` },
        ])}
      />
      <Header />
      <StickyWhatsAppBar product={product} waHref={waHref} triggerRef={buyBtnRef} />

      {sizeGuideOpen && <SizeGuideModal onClose={() => setSizeGuideOpen(false)} />}
      {lightboxOpen && (
        <Lightbox
          images={product.gallery}
          startIndex={active}
          onClose={() => setLightboxOpen(false)}
        />
      )}

      <div className="pt-28 lg:pt-32">
        {unavailable && (
          <div className="mx-auto max-w-7xl px-6 lg:px-10 mb-6">
            <div className="border border-border bg-secondary/50 px-5 py-4 text-sm text-muted-foreground">
              This piece is currently unavailable. Explore the rest of{" "}
              <Link to="/collection" className="text-primary link-underline">
                the collection
              </Link>
              .
            </div>
          </div>
        )}
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Link
            to="/collection"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Collection
          </Link>
        </div>

        <div className="mx-auto max-w-7xl px-6 lg:px-10 mt-10 grid lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Gallery — pinned on desktop so the (shorter) column doesn't leave
              the left half blank while the longer buy column scrolls. */}
          <div className="lg:col-span-7 lg:sticky lg:top-28 lg:self-start">
            {/* Mobile: swipeable snap carousel */}
            <div className="lg:hidden">
              <div
                ref={mobileGalleryRef}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  const idx = Math.round(el.scrollLeft / el.clientWidth);
                  if (idx !== active) setActive(idx);
                }}
                className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
              >
                {product.gallery.map((src, i) => (
                  <button
                    key={src + i}
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`View image ${i + 1} of ${product.name} full screen`}
                    className="relative shrink-0 w-full snap-start aspect-[4/5] bg-secondary/40 overflow-hidden"
                  >
                    <img
                      src={src}
                      alt={i === 0 ? product.name : ""}
                      className="absolute inset-0 h-full w-full object-cover"
                      fetchPriority={i === 0 ? "high" : undefined}
                    />
                    {i === 0 && product.badge && (
                      <span
                        className={`absolute top-4 left-4 px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] ${product.badge === "new" ? "bg-primary text-primary-foreground" : "bg-foreground text-background"}`}
                      >
                        {product.badge === "new" ? "New Arrival" : "Best Seller"}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {product.gallery.length > 1 && (
                <div className="mt-4 flex justify-center gap-2">
                  {product.gallery.map((_, i) => (
                    <button
                      key={i}
                      onClick={() =>
                        mobileGalleryRef.current?.scrollTo({
                          left: i * mobileGalleryRef.current.clientWidth,
                          behavior: "smooth",
                        })
                      }
                      aria-label={`Go to image ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-gold" : "w-1.5 bg-border"}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Desktop: hover-zoom single image */}
            <div
              className="hidden lg:block bg-secondary/40 aspect-[4/5] relative overflow-hidden cursor-zoom-in group/gallery"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setZoom({
                  x: ((e.clientX - rect.left) / rect.width) * 100,
                  y: ((e.clientY - rect.top) / rect.height) * 100,
                });
              }}
              onMouseLeave={() => setZoom(null)}
            >
              <img
                src={product.gallery[active]}
                alt={product.name}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500"
                style={
                  zoom
                    ? {
                        transformOrigin: `${zoom.x}% ${zoom.y}%`,
                        transform: "scale(2)",
                      }
                    : undefined
                }
                fetchPriority="high"
              />
              {product.badge && (
                <span
                  className={`absolute top-4 left-4 px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] ${product.badge === "new" ? "bg-primary text-primary-foreground" : "bg-foreground text-background"}`}
                >
                  {product.badge === "new" ? "New Arrival" : "Best Seller"}
                </span>
              )}
              <button
                onClick={() => setLightboxOpen(true)}
                aria-label="View full screen"
                className="absolute bottom-4 right-4 p-2 bg-background/80 backdrop-blur-sm opacity-0 group-hover/gallery:opacity-100 transition-opacity hover:bg-background"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>
            {product.gallery.length > 1 && (
              <div className="mt-4 hidden lg:grid grid-cols-4 gap-3">
                {product.gallery.map((src, i) => (
                  <button
                    key={src + i}
                    onClick={() => setActive(i)}
                    aria-label={`View image ${i + 1} of ${product.name}`}
                    aria-pressed={i === active}
                    className={`aspect-square overflow-hidden bg-secondary/40 border transition-colors ${
                      i === active ? "border-foreground" : "border-transparent hover:border-border"
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            {liveVideo && <ProductVideo url={liveVideo} />}
          </div>

          {/* Info */}
          <div className="lg:col-span-5 lg:sticky lg:top-32 self-start">
            <p className="eyebrow-gold">{product.collection}</p>
            <h1 className="mt-4 font-display text-4xl lg:text-5xl leading-[1.05]">
              {product.name}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">{product.meta}</p>

            {!poa && (
              <>
                <p className="mt-6 font-display text-3xl tabular-nums text-foreground">
                  <PriceTag product={product} />
                </p>
                <p className="mt-1.5 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  Inclusive of taxes · Free insured delivery
                </p>
              </>
            )}

            <hr className="hairline-gold mt-7" />

            <p className="mt-7 text-base text-muted-foreground leading-relaxed">
              {product.description}
            </p>

            {/* Size selector */}
            {product.sizes && (
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-[0.24em]">
                    {product.category === "rings" ? "Ring Size" : "Length"}
                  </p>
                  <button
                    onClick={() => setSizeGuideOpen(true)}
                    className="text-[11px] underline underline-offset-4 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Sizing guide
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`min-w-[3.25rem] min-h-[3rem] px-4 py-3 text-sm border transition-colors ${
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

            {/* Engraving */}
            <EngravingOption
              eligible={engravingEligible}
              value={engraving}
              onChange={setEngraving}
            />

            {/* Primary CTA, WhatsApp only (lead generation, no online checkout) */}
            <div ref={buyBtnRef} className="mt-8">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  track("whatsapp_click", { item_id: product.sku, item_name: product.name })
                }
                className="flex items-center justify-center gap-3 w-full bg-foreground text-gold px-8 py-5 min-h-[3.5rem] text-xs uppercase tracking-[0.24em] font-medium shadow-luxe hover:opacity-90 active:scale-[0.99] transition-all duration-300"
              >
                <WhatsAppIcon className="h-5 w-5 fill-current" />
                Connect on WhatsApp
              </a>
              <p className="mt-3 text-center text-xs text-muted-foreground leading-relaxed">
                Loved this piece? Message us on WhatsApp for pricing, availability and a personal
                consultation, our atelier will help you make it yours.
              </p>
              <p className="mt-3 text-center text-[11px] uppercase tracking-[0.22em]">
                <Link
                  to="/consultation"
                  onClick={() => track("consultation_click", { source: "product" })}
                  className="link-underline text-primary"
                >
                  Or book a private consultation
                </Link>
              </p>

              {/* Secondary, non-purchase actions */}
              <div className="mt-6 flex items-center justify-center gap-6">
                <button
                  onClick={() => toggle(product.id)}
                  className="inline-flex items-center gap-2 min-h-[2.75rem] text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Heart
                    className={`h-4 w-4 ${has(product.id) ? "fill-primary text-primary" : ""}`}
                  />
                  {has(product.id) ? "Saved" : "Save"}
                </button>
                <span className="h-4 w-px bg-border" />
                <ShareButton product={product} />
              </div>
            </div>

            {/* Shipping / packaging */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start gap-3 p-4 border border-border">
                <Truck className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium">Complimentary delivery</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Insured · Arrives in {deliveryWindow}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 border border-border">
                <Gift className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium">Signature packaging</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Ivory keepsake box & ribbon
                  </p>
                </div>
              </div>
            </div>

            {/* Complete the Set — curated bundle partners */}
            <BundleSection product={product} />

            {/* Trust strip */}
            <div className="mt-10 grid grid-cols-3 gap-4 pt-8 border-t border-border">
              {[
                { icon: Gem, label: product.certification ?? "Certified Authentic" },
                { icon: Truck, label: "Free Shipping" },
                { icon: ShieldCheck, label: "Lifetime Warranty" },
              ].map((b) => (
                <div key={b.label} className="text-center">
                  <b.icon className="h-5 w-5 mx-auto text-primary" />
                  <p className="mt-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    {b.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Product information — grouped into collapsible sections so the
                essentials stay up top and the detail is one tap away. */}
            <div className="mt-10 border-b border-border">
              {gemSpecs.length > 0 && (
                <Accordion title="Diamond Details" defaultOpen>
                  <SpecList specs={gemSpecs} />
                </Accordion>
              )}

              {(otherSpecs.length > 0 || product.details.length > 0) && (
                <Accordion title="Specifications" defaultOpen={gemSpecs.length === 0}>
                  {otherSpecs.length > 0 && <SpecList specs={otherSpecs} />}
                  {product.details.length > 0 && (
                    <ul
                      className={`space-y-3 ${otherSpecs.length > 0 ? "mt-5 pt-5 border-t border-border" : ""}`}
                    >
                      {product.details.map((d) => (
                        <li
                          key={d}
                          className="flex items-start gap-3 text-sm text-muted-foreground"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-primary mt-1 shrink-0" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  )}
                </Accordion>
              )}

              {(product.certification || certSpecs.length > 0) && (
                <Accordion title="Certification">
                  {product.certification && (
                    <p className="flex items-center gap-2 text-sm">
                      <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                      {product.certification}
                    </p>
                  )}
                  {certSpecs.length > 0 && (
                    <div className={product.certification ? "mt-4" : ""}>
                      <SpecList specs={certSpecs} />
                    </div>
                  )}
                  <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                    Every piece ships with its certificate of authenticity, which you can confirm
                    online any time.
                  </p>
                  <Link
                    to="/verify"
                    className="mt-3 inline-block text-[11px] uppercase tracking-[0.22em] underline underline-offset-4 hover:text-foreground transition-colors"
                  >
                    Verify a certificate →
                  </Link>
                </Accordion>
              )}

              <Accordion title="Care">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Store each piece separately in its pouch, keep it away from perfume and moisture,
                  and bring it to our atelier for complimentary lifetime cleaning and inspection.
                </p>
                <Link
                  to="/care"
                  className="mt-3 inline-block text-[11px] uppercase tracking-[0.22em] underline underline-offset-4 hover:text-foreground transition-colors"
                >
                  Read the full care guide →
                </Link>
              </Accordion>

              <Accordion title="Shipping & Returns">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Complimentary insured delivery across India, arriving in {deliveryWindow}. Each
                  order is presented in our signature packaging.
                </p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  <Link
                    to="/shipping-policy"
                    className="text-[11px] uppercase tracking-[0.22em] underline underline-offset-4 hover:text-foreground transition-colors"
                  >
                    Shipping policy →
                  </Link>
                  <Link
                    to="/returns"
                    className="text-[11px] uppercase tracking-[0.22em] underline underline-offset-4 hover:text-foreground transition-colors"
                  >
                    Returns →
                  </Link>
                </div>
              </Accordion>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-24 lg:mt-32">
          <ReviewsSection productId={product.id} />
        </div>

        <QASection productId={product.id} />

        {/* Related */}
        <section className="section-y border-t border-border">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <h2 className="font-display text-3xl lg:text-4xl">You may also love</h2>
            <div className="mt-12 lg:mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10">
              {related.map((p) => (
                <Link
                  key={p.id}
                  to="/collection/$productId"
                  params={{ productId: productPath(p.id) }}
                  className="group block"
                >
                  <div className="relative overflow-hidden bg-secondary/40 aspect-[4/5] transition-shadow duration-700 group-hover:shadow-luxe">
                    <img
                      src={p.gallery[0]}
                      alt={p.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-105"
                    />
                    {p.gallery[1] && (
                      <img
                        src={p.gallery[1]}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
                      />
                    )}
                    {p.badge && (
                      <span
                        className={`absolute top-3 left-3 px-2.5 py-1 text-[9px] uppercase tracking-[0.22em] ${
                          p.badge === "new"
                            ? "bg-primary text-primary-foreground"
                            : "bg-foreground text-background"
                        }`}
                      >
                        {p.badge === "new" ? "New" : "Best Seller"}
                      </span>
                    )}
                  </div>
                  <div className="mt-5">
                    <h3 className="font-display text-xl underline-gold">{p.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{p.meta}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      <RecentlyViewed excludeId={product.id} />
      <Footer />
    </main>
  );
}
