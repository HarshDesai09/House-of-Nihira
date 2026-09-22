import { useEffect, useState } from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { Gift, Check, ShoppingBag } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PRODUCTS, formatPrice, sellingPrice } from "@/data/products";
import { productPath } from "@/data/products";
import { PriceText } from "@/components/site/PriceTag";
import { getRegistryFn, reserveRegistryItemFn } from "@/rpc";
import type { Registry } from "@/server/db";

export const Route = createFileRoute("/registry_/$code")({
  component: PublicRegistry,
  head: () => ({
    meta: [
      { title: "A Gift Registry, House of Nihira" },
      { name: "description", content: "View and gift from this House of Nihira registry." },
    ],
  }),
});

function PublicRegistry() {
  const { code } = useParams({ from: "/registry_/$code" });
  const [registry, setRegistry] = useState<Registry | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [claiming, setClaiming] = useState<string | null>(null);

  const load = () =>
    getRegistryFn({ data: { code } })
      .then((r) => setRegistry(r.ok ? r.registry : null))
      .catch(() => {})
      .finally(() => setLoaded(true));
  useEffect(() => {
    load();
  }, [code]);

  const claim = async (productId: string) => {
    const byName = window.prompt("Add your name so they know who gifted it (optional):") ?? "";
    setClaiming(productId);
    const res = await reserveRegistryItemFn({ data: { code, productId, byName } });
    setClaiming(null);
    if (res.ok) setRegistry(res.registry);
    else {
      alert(res.error ?? "Could not claim this piece");
      load();
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      {!loaded ? (
        <div className="pt-44 pb-32 text-center text-sm text-muted-foreground">
          Loading registry…
        </div>
      ) : !registry ? (
        <div className="pt-44 pb-32 text-center">
          <p className="eyebrow">Not found</p>
          <h1 className="mt-4 font-display text-4xl">This registry doesn't exist</h1>
          <Link
            to="/collection"
            className="mt-8 inline-block link-underline text-[11px] uppercase tracking-[0.28em]"
          >
            Browse the collection
          </Link>
        </div>
      ) : (
        <>
          <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
            <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
              <Gift className="h-10 w-10 mx-auto text-primary mb-6" />
              <p className="eyebrow-gold capitalize">{registry.eventType} Registry</p>
              <h1 className="mt-4 font-display text-4xl sm:text-5xl text-balance">
                {registry.title}
              </h1>
              <p className="mt-3 text-sm text-muted-foreground">
                by {registry.ownerName}
                {registry.eventDate ? ` · ${registry.eventDate}` : ""}
              </p>
              {registry.message && (
                <p className="mt-6 text-base text-muted-foreground italic max-w-lg mx-auto">
                  “{registry.message}”
                </p>
              )}
            </div>
          </section>

          <section className="py-14 lg:py-20">
            <div className="mx-auto max-w-6xl px-6 lg:px-10">
              <p className="eyebrow mb-8 text-center">
                {registry.items.length} piece{registry.items.length !== 1 ? "s" : ""} on this
                registry
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {registry.items.map((it) => {
                  const p = PRODUCTS.find((x) => x.id === it.productId);
                  if (!p) return null;
                  const reserved = !!it.reservedBy;
                  return (
                    <div
                      key={it.productId}
                      className={`border border-border ${reserved ? "opacity-70" : ""}`}
                    >
                      <Link
                        to="/collection/$productId"
                        params={{ productId: productPath(p.id) }}
                        className="block relative aspect-[3/4] bg-secondary overflow-hidden group"
                      >
                        <img
                          src={p.gallery[0]}
                          alt={p.name}
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        {reserved && (
                          <span className="absolute top-3 left-3 bg-primary text-primary-foreground text-[9px] uppercase tracking-[0.2em] px-2.5 py-1 inline-flex items-center gap-1">
                            <Check className="h-3 w-3" /> Claimed
                          </span>
                        )}
                      </Link>
                      <div className="p-4">
                        <h3 className="font-display text-lg leading-tight truncate">{p.name}</h3>
                        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                          <PriceText amount={sellingPrice(p)} />
                        </p>
                        {reserved ? (
                          <p className="mt-3 text-[11px] text-muted-foreground">
                            Gifted by {it.reservedBy}
                          </p>
                        ) : (
                          <div className="mt-3 flex flex-col gap-2">
                            <Link
                              to="/collection/$productId"
                              params={{ productId: productPath(p.id) }}
                              className="inline-flex items-center justify-center gap-2 bg-foreground text-background py-2.5 text-[10px] uppercase tracking-[0.22em] hover:bg-primary transition-colors"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" /> Shop this gift
                            </Link>
                            <button
                              onClick={() => claim(p.id)}
                              disabled={claiming === p.id}
                              className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
                            >
                              {claiming === p.id ? "…" : "Mark as gifted"}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-10 text-center text-xs text-muted-foreground max-w-md mx-auto">
                Tip: tap “Shop this gift” to purchase the piece, add a gift message at checkout,
                then “Mark as gifted” so others know it's taken.
              </p>
            </div>
          </section>
        </>
      )}
      <Footer />
    </main>
  );
}
