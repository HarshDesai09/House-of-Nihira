/**
 * CartDrawer, slide-in cart panel.
 * Triggered by the bag icon in the Header or the `add` action in product pages.
 */
import { Link } from "@tanstack/react-router";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useEffect } from "react";
import { useCart, useCartDrawer, lineProduct } from "@/store/cart";
import { formatPrice, sellingPrice } from "@/data/products";
import { productPath } from "@/data/products";

import { useProductOverrides } from "@/data/overrides";

export function CartDrawer() {
  useProductOverrides();
  const { open, setOpen } = useCartDrawer();
  const { items, setQty, remove, subtotal, count } = useCart();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm transition-opacity duration-500 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden
      />
      {/* Panel */}
      <aside
        role="dialog"
        aria-label="Shopping bag"
        className={`fixed top-0 right-0 z-[70] h-full w-full sm:w-[440px] bg-background text-foreground shadow-luxe transition-transform duration-500 ease-out flex flex-col ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 lg:px-8 h-20 border-b border-border">
          <p className="eyebrow">Your Bag · {count}</p>
          <button
            aria-label="Close bag"
            onClick={() => setOpen(false)}
            className="p-2 -mr-2 hover:opacity-70 transition-opacity"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <ShoppingBag className="h-7 w-7 text-muted-foreground" strokeWidth={1.2} />
            <p className="mt-5 font-display text-2xl">Your bag is empty</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Begin with a piece from the Maison.
            </p>
            <Link
              to="/collection"
              onClick={() => setOpen(false)}
              className="mt-8 bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
            >
              Discover the Collection
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-6 lg:px-8 py-6 divide-y divide-border">
              {items.map((l) => {
                const p = lineProduct(l);
                if (!p) return null;
                return (
                  <li key={p.id + (l.size ?? "")} className="py-5 flex gap-4">
                    <Link
                      to="/collection/$productId"
                      params={{ productId: productPath(p.id) }}
                      onClick={() => setOpen(false)}
                      className="block w-20 h-24 bg-secondary/50 overflow-hidden shrink-0"
                    >
                      <img src={p.gallery[0]} alt={p.name} className="h-full w-full object-cover" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="font-display text-lg leading-tight truncate">{p.name}</h4>
                          <p className="mt-0.5 text-xs text-muted-foreground truncate">
                            {p.collection}
                            {l.size ? ` · Size ${l.size}` : ""}
                          </p>
                          {l.engraving && (
                            <p className="text-[11px] text-primary truncate">
                              Engraving: “{l.engraving}”
                            </p>
                          )}
                        </div>
                        <span className="text-sm tabular-nums shrink-0">
                          {formatPrice(sellingPrice(p) * l.qty)}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-border">
                          <button
                            aria-label="Decrease"
                            onClick={() => setQty(p.id, l.qty - 1, l.size)}
                            className="p-2 hover:bg-secondary transition-colors"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-sm tabular-nums">{l.qty}</span>
                          <button
                            aria-label="Increase"
                            onClick={() => setQty(p.id, l.qty + 1, l.size)}
                            className="p-2 hover:bg-secondary transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          aria-label="Remove"
                          onClick={() => remove(p.id, l.size)}
                          className="p-2 -mr-2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-border px-6 lg:px-8 py-6 space-y-4 bg-secondary/30">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Complimentary insured shipping · Taxes calculated at checkout.
              </p>
              <Link
                to="/checkout"
                onClick={() => setOpen(false)}
                className="block text-center bg-foreground text-background py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
              >
                Secure Checkout
              </Link>
              <Link
                to="/cart"
                onClick={() => setOpen(false)}
                className="block text-center border border-border py-3.5 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
              >
                View Bag
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
