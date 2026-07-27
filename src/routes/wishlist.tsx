import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, X, Share2, Check } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useWishlist, useCart } from "@/store/cart";
import { PRODUCTS, sellingPrice } from "@/data/products";
import { PriceText } from "@/components/site/PriceTag";
import { usePriceOnRequest } from "@/data/priceMode";
import { useCurrency } from "@/store/ui";

export const Route = createFileRoute("/wishlist")({
  component: WishlistPage,
  head: () => ({
    meta: [
      { title: "Wishlist, House of Nihira" },
      { name: "description", content: "Pieces you've saved for later." },
    ],
  }),
});

function WishlistPage() {
  const { ids, toggle } = useWishlist();
  const { add } = useCart();
  const { convert } = useCurrency();
  const poa = usePriceOnRequest();
  const [copied, setCopied] = useState(false);
  const items = PRODUCTS.filter((p) => ids.includes(p.id));

  const shareWishlist = async () => {
    const url = `${window.location.origin}/wishlist?shared=${encodeURIComponent(ids.join(","))}`;
    const showCopied = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    };
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        // Fallback for non-HTTPS / older browsers where the Clipboard API is unavailable
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showCopied();
    } catch {
      // Last resort: show the link so the user can copy it manually
      window.prompt("Copy this link", url);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="pt-36 lg:pt-44 pb-20 lg:pb-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex items-end justify-between gap-6 flex-wrap">
            <div>
              <p className="eyebrow">Saved</p>
              <h1 className="mt-4 font-display text-5xl lg:text-6xl">Wishlist</h1>
            </div>
            {items.length > 0 && (
              <button
                onClick={shareWishlist}
                className="flex items-center gap-2 px-6 py-3 border border-border hover:border-foreground transition-colors text-[11px] uppercase tracking-[0.24em]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-primary" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
                {copied ? "Link copied!" : "Share wishlist"}
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="mt-16 max-w-md">
              <Heart className="h-7 w-7 text-muted-foreground" strokeWidth={1.2} />
              <p className="mt-5 text-muted-foreground">
                Save pieces you love by tapping the heart icon. They'll appear here.
              </p>
              <Link
                to="/shop"
                className="mt-8 inline-block bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
              >
                Browse the Collection
              </Link>
            </div>
          ) : (
            <>
              <div className="mt-12 grid grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-10">
                {items.map((p) => (
                  <div key={p.id} className="group">
                    <Link
                      to="/shop/$productId"
                      params={{ productId: p.id }}
                      className="block relative overflow-hidden bg-secondary/40 aspect-[4/5]"
                    >
                      <img
                        src={p.gallery[0]}
                        alt={p.name}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                      />
                      {p.stock !== undefined && p.stock <= 3 && (
                        <span
                          className={`absolute top-3 left-3 px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] ${p.stock === 1 ? "bg-destructive text-destructive-foreground" : "bg-amber-100 text-amber-800"}`}
                        >
                          {p.stock === 1 ? "Last one" : `Only ${p.stock} left`}
                        </span>
                      )}
                      <button
                        aria-label="Remove from wishlist"
                        onClick={(e) => {
                          e.preventDefault();
                          toggle(p.id);
                        }}
                        className="absolute top-3 right-3 p-2 bg-background/85 backdrop-blur-sm hover:bg-background transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </Link>
                    <div className="mt-5">
                      <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                        {p.collection}
                      </p>
                      <div className="mt-1 flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-xl leading-tight">{p.name}</h3>
                          <p className="mt-1 text-xs text-muted-foreground">{p.meta}</p>
                        </div>
                        <span className="text-sm tabular-nums"><PriceText amount={sellingPrice(p)} format={convert} /></span>
                      </div>
                      {poa ? (
                        <Link
                          to="/shop/$productId"
                          params={{ productId: p.id }}
                          className="mt-4 block w-full text-center border border-border py-3 text-[11px] uppercase tracking-[0.24em] hover:bg-foreground hover:text-background hover:border-foreground transition-colors"
                        >
                          View &amp; Enquire
                        </Link>
                      ) : (
                        <button
                          onClick={() => add(p.id)}
                          className="mt-4 w-full border border-border py-3 text-[11px] uppercase tracking-[0.24em] hover:bg-foreground hover:text-background hover:border-foreground transition-colors"
                        >
                          Add to Bag
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-12 pt-8 border-t border-border flex flex-wrap items-center gap-6">
                <p className="text-sm text-muted-foreground">
                  {items.length} {items.length === 1 ? "piece" : "pieces"} saved
                </p>
                <Link
                  to="/registry"
                  className="link-underline text-[11px] uppercase tracking-[0.24em]"
                >
                  Turn into a registry →
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}
