import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Copy, Check, Trash2, ExternalLink } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PRODUCTS, formatPrice } from "@/data/products";
import { useWishlist } from "@/store/cart";

export const Route = createFileRoute("/registry")({
  component: RegistryPage,
  head: () => ({
    meta: [
      { title: "Gift Registry — Time Machine Kiosk" },
      {
        name: "description",
        content: "Create your fine jewelry registry for weddings, birthdays, or any occasion.",
      },
    ],
  }),
});

const REG_KEY = "tmk_registry_v1";

interface Registry {
  name: string;
  occasion: string;
  date: string;
  code: string;
  productIds: string[];
}

function loadRegistry(): Registry | null {
  try {
    const raw = localStorage.getItem(REG_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveRegistry(r: Registry) {
  localStorage.setItem(REG_KEY, JSON.stringify(r));
}

function generateCode() {
  return "REG-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

function RegistryPage() {
  const { ids } = useWishlist();
  const [registry, setRegistry] = useState<Registry | null>(null);
  const [form, setForm] = useState({ name: "", occasion: "Wedding", date: "" });
  const [copied, setCopied] = useState(false);
  const [created, setCreated] = useState(false);

  useEffect(() => {
    const reg = loadRegistry();
    if (reg) {
      setRegistry(reg);
      setCreated(true);
    }
  }, []);

  const wishlistProducts = ids
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as typeof PRODUCTS;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const reg: Registry = {
      ...form,
      code: generateCode(),
      productIds: ids,
    };
    saveRegistry(reg);
    setRegistry(reg);
    setCreated(true);
  };

  const handleReset = () => {
    localStorage.removeItem(REG_KEY);
    setRegistry(null);
    setCreated(false);
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(
      `${window.location.origin}/registry?code=${registry?.code}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const OCCASIONS = ["Wedding", "Anniversary", "Birthday", "Baby Shower", "Graduation", "Other"];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <p className="eyebrow">Gifting</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance">
            Gift Registry.
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed max-w-lg">
            Save the pieces you love, create a registry, and share it with family and friends. They
            can purchase directly from our collection or in store.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          {created && registry ? (
            <div>
              {/* Registry details */}
              <div className="bg-secondary/40 p-8 lg:p-10 mb-10">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <p className="eyebrow">{registry.occasion}</p>
                    <h2 className="mt-2 font-display text-4xl">{registry.name}'s Registry</h2>
                    {registry.date && (
                      <p className="mt-2 text-muted-foreground text-sm">
                        {new Date(registry.date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    )}
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <code className="bg-background px-4 py-2 text-sm font-mono border border-border">
                        {registry.code}
                      </code>
                      <button
                        onClick={copyLink}
                        className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] hover:text-primary transition-colors"
                      >
                        {copied ? (
                          <Check className="h-3.5 w-3.5 text-primary" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copied ? "Copied" : "Copy link"}
                      </button>
                    </div>
                    <button
                      onClick={handleReset}
                      className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete registry
                    </button>
                  </div>
                </div>
              </div>

              {/* Registry items */}
              {registry.productIds.length === 0 ? (
                <div className="text-center py-16 border border-border">
                  <Heart className="h-8 w-8 mx-auto text-border mb-4" />
                  <p className="text-muted-foreground">No pieces added yet.</p>
                  <Link
                    to="/shop"
                    className="mt-4 inline-block link-underline text-[11px] uppercase tracking-[0.28em]"
                  >
                    Browse the collection
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                  {registry.productIds.map((id) => {
                    const p = PRODUCTS.find((x) => x.id === id);
                    if (!p) return null;
                    return (
                      <div key={id} className="group">
                        <Link
                          to="/shop/$productId"
                          params={{ productId: p.id }}
                          className="block relative overflow-hidden bg-secondary/40 aspect-[4/5]"
                        >
                          <img
                            src={p.gallery[0]}
                            alt={p.name}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <ExternalLink className="h-5 w-5 text-white" />
                          </div>
                        </Link>
                        <div className="mt-3">
                          <h4 className="font-display text-base leading-tight">{p.name}</h4>
                          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                            {formatPrice(p.price)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
              {/* Create form */}
              <div>
                <h2 className="font-display text-3xl mb-8">Create your registry</h2>
                <form onSubmit={handleCreate} className="space-y-5">
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Your name (e.g. Sarah & James)"
                    className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
                  />
                  <select
                    value={form.occasion}
                    onChange={(e) => setForm((f) => ({ ...f, occasion: e.target.value }))}
                    className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
                  >
                    {OCCASIONS.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                    className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
                  />
                  <p className="text-sm text-muted-foreground">
                    {wishlistProducts.length} {wishlistProducts.length === 1 ? "piece" : "pieces"}{" "}
                    from your wishlist will be added.
                    {wishlistProducts.length === 0 && (
                      <Link
                        to="/shop"
                        className="ml-1 underline underline-offset-4 hover:text-foreground transition-colors"
                      >
                        Add some first →
                      </Link>
                    )}
                  </p>
                  <button
                    type="submit"
                    className="w-full bg-foreground text-background py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
                  >
                    Create Registry
                  </button>
                </form>
              </div>

              {/* Wishlist preview */}
              <div>
                <h2 className="font-display text-3xl mb-8">
                  Your wishlist ({wishlistProducts.length})
                </h2>
                {wishlistProducts.length === 0 ? (
                  <div className="border border-border p-8 text-center">
                    <Heart className="h-7 w-7 mx-auto text-border mb-3" />
                    <p className="text-muted-foreground text-sm">
                      Save pieces to your wishlist first.
                    </p>
                    <Link
                      to="/shop"
                      className="mt-4 inline-block text-[11px] uppercase tracking-[0.28em] link-underline"
                    >
                      Browse collection
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    {wishlistProducts.slice(0, 4).map((p) => (
                      <div key={p.id}>
                        <div className="bg-secondary/40 aspect-square overflow-hidden">
                          <img
                            src={p.gallery[0]}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <p className="mt-2 text-sm font-display">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{formatPrice(p.price)}</p>
                      </div>
                    ))}
                    {wishlistProducts.length > 4 && (
                      <p className="text-xs text-muted-foreground col-span-2">
                        +{wishlistProducts.length - 4} more pieces
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
