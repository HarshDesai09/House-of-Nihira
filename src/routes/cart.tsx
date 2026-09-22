import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, ArrowRight, Gift } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useCart, lineProduct, useGift, GIFT_WRAP_PRICE } from "@/store/cart";
import { formatPrice, sellingPrice } from "@/data/products";
import { productPath } from "@/data/products";
import { usePriceOnRequest } from "@/data/priceMode";
import { EnquiryOnlyNotice } from "@/components/site/EnquiryOnlyNotice";
import { CartCrossSell } from "@/components/site/CartCrossSell";

export const Route = createFileRoute("/cart")({
  component: CartPage,
  head: () => ({
    meta: [
      { title: "Your Bag, House of Nihira" },
      { name: "description", content: "Review your selections and proceed to secure checkout." },
    ],
  }),
});

import { useProductOverrides } from "@/data/overrides";

function CartPage() {
  useProductOverrides();
  const { items, setQty, remove, subtotal, count } = useCart();
  const { giftWrap, setGiftWrap, giftNote, setGiftNote } = useGift();
  const poa = usePriceOnRequest();

  const total = subtotal + (giftWrap ? GIFT_WRAP_PRICE : 0);

  if (poa) return <EnquiryOnlyNotice />;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="pt-36 lg:pt-44 pb-20 lg:pb-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow">Bag</p>
          <h1 className="mt-4 font-display text-5xl lg:text-6xl">Your Selections</h1>

          {items.length === 0 ? (
            <div className="mt-16 max-w-md">
              <p className="text-muted-foreground">
                Your bag is empty. Begin with a piece from the Maison.
              </p>
              <Link
                to="/collection"
                className="mt-8 inline-block bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
              >
                Discover the Collection
              </Link>
            </div>
          ) : (
            <div className="mt-12 grid lg:grid-cols-12 gap-12">
              <div className="lg:col-span-8">
              <ul className="divide-y divide-border border-y border-border">
                {items.map((l) => {
                  const p = lineProduct(l);
                  if (!p) return null;
                  return (
                    <li key={p.id + (l.size ?? "")} className="py-8 flex gap-6">
                      <Link
                        to="/collection/$productId"
                        params={{ productId: productPath(p.id) }}
                        className="block w-28 sm:w-36 aspect-[4/5] bg-secondary/40 overflow-hidden shrink-0"
                      >
                        <img
                          src={p.gallery[0]}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 flex flex-col">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                              {p.collection}
                            </p>
                            <h3 className="mt-1 font-display text-2xl lg:text-3xl leading-tight">
                              {p.name}
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {p.meta}
                              {l.size ? ` · Size ${l.size}` : ""}
                            </p>
                            {l.engraving && (
                              <p className="mt-1 text-xs text-primary">
                                Engraving: “{l.engraving}”
                              </p>
                            )}
                          </div>
                          <span className="text-base tabular-nums shrink-0">
                            {formatPrice(sellingPrice(p) * l.qty)}
                          </span>
                        </div>
                        <div className="mt-auto pt-6 flex items-center justify-between">
                          <div className="inline-flex items-center border border-border">
                            <button
                              aria-label="Decrease"
                              onClick={() => setQty(p.id, l.qty - 1, l.size)}
                              className="p-2.5 hover:bg-secondary transition-colors"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-10 text-center text-sm tabular-nums">{l.qty}</span>
                            <button
                              aria-label="Increase"
                              onClick={() => setQty(p.id, l.qty + 1, l.size)}
                              className="p-2.5 hover:bg-secondary transition-colors"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <button
                            onClick={() => remove(p.id, l.size)}
                            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

                <CartCrossSell />
              </div>

              <aside className="lg:col-span-4 lg:sticky lg:top-32 self-start space-y-4">
                {/* Gift wrapping */}
                <div className="bg-secondary/40 p-6">
                  <div className="flex items-start gap-3">
                    <Gift className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-sm font-medium">Luxury gift wrapping</p>
                        <span className="text-sm tabular-nums">{formatPrice(GIFT_WRAP_PRICE)}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                        Premium ivory box, satin ribbon, and a handwritten card on heavyweight
                        paper.
                      </p>
                      <label className="mt-4 flex items-center gap-3 cursor-pointer">
                        <div
                          onClick={() => setGiftWrap(!giftWrap)}
                          className={`relative h-5 w-9 rounded-full transition-colors cursor-pointer ${giftWrap ? "bg-primary" : "bg-border"}`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-background transition-transform ${giftWrap ? "translate-x-4" : ""}`}
                          />
                        </div>
                        <span className="text-sm">{giftWrap ? "Added" : "Add gift wrapping"}</span>
                      </label>
                    </div>
                  </div>
                  {giftWrap && (
                    <div className="mt-4">
                      <textarea
                        value={giftNote}
                        onChange={(e) => setGiftNote(e.target.value)}
                        rows={3}
                        placeholder="Gift message (optional)…"
                        maxLength={200}
                        className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground resize-none"
                      />
                      <p className="mt-1 text-[10px] text-muted-foreground text-right">
                        {giftNote.length}/200
                      </p>
                    </div>
                  )}
                </div>

                {/* Summary */}
                <div className="bg-secondary/40 p-8">
                  <p className="eyebrow">Summary</p>
                  <h3 className="mt-2 font-display text-2xl">Order details</h3>
                  <dl className="mt-6 space-y-3 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Items ({count})</dt>
                      <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
                    </div>
                    {giftWrap && (
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Gift wrapping</dt>
                        <dd className="tabular-nums">{formatPrice(GIFT_WRAP_PRICE)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Shipping</dt>
                      <dd>Complimentary</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Estimated tax</dt>
                      <dd>Calculated at checkout</dd>
                    </div>
                  </dl>
                  <div className="mt-6 pt-6 border-t border-border flex justify-between text-base">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatPrice(total)}</span>
                  </div>
                  <Link
                    to="/checkout"
                    className="mt-8 inline-flex w-full items-center justify-center gap-3 bg-foreground text-background py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
                  >
                    Secure Checkout <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/collection"
                    className="mt-3 block text-center text-[11px] uppercase tracking-[0.24em] link-underline"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}
