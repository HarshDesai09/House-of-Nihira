import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Gift, Copy, Check, Heart } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/store/auth";
import { useWishlist } from "@/store/cart";
import { PRODUCTS, formatPrice, sellingPrice } from "@/data/products";
import { PriceText } from "@/components/site/PriceTag";
import { getMyRegistryFn, saveMyRegistryFn } from "@/rpc";
import { copyToClipboard } from "@/lib/clipboard";
import type { Registry } from "@/server/db";

export const Route = createFileRoute("/registry")({
  component: RegistryPage,
  head: () => ({
    meta: [
      { title: "Gift Registry, House of Nihira" },
      {
        name: "description",
        content: "Create a House of Nihira gift registry and share it with loved ones.",
      },
    ],
  }),
});

import { REGISTRY_EVENTS as EVENTS } from "@/config/formOptions";

import { useProductOverrides } from "@/data/overrides";

function RegistryPage() {
  useProductOverrides();
  const { token, isLoggedIn, user } = useAuth();
  const { ids } = useWishlist();
  const [registry, setRegistry] = useState<Registry | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [title, setTitle] = useState("");
  const [eventType, setEventType] = useState("wedding");
  const [eventDate, setEventDate] = useState("");
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!token) return;
    getMyRegistryFn({ data: { token } })
      .then((r) => {
        if (r.ok && r.registry) {
          const reg = r.registry;
          setRegistry(reg);
          setTitle(reg.title);
          setEventType(reg.eventType);
          setEventDate(reg.eventDate ?? "");
          setMessage(reg.message ?? "");
          setSelected(reg.items.map((i) => i.productId));
        } else if (user) {
          setTitle(`${user.name}'s Registry`);
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [token, user]);

  const choosable = [
    ...new Set([...(registry?.items.map((i) => i.productId) ?? []), ...ids]),
  ] as string[];
  const products = choosable
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as typeof PRODUCTS;

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const save = async () => {
    if (!title.trim()) {
      setErr("Give your registry a title");
      return;
    }
    if (selected.length === 0) {
      setErr("Add at least one piece from your wishlist");
      return;
    }
    setBusy(true);
    setErr("");
    const res = await saveMyRegistryFn({
      data: {
        token: token ?? undefined,
        title,
        eventType,
        eventDate,
        message,
        productIds: selected,
      },
    });
    setBusy(false);
    if (res.ok) setRegistry(res.registry);
    else setErr(res.error ?? "Could not save");
  };

  const link = registry
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/registry/${registry.code}`
    : "";
  const copy = async () => {
    await copyToClipboard(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
          <Gift className="h-10 w-10 mx-auto text-primary mb-6" />
          <p className="eyebrow-gold">Share the Joy</p>
          <h1 className="mt-4 font-display text-5xl sm:text-6xl">Gift Registry.</h1>
          <p className="mt-6 text-base text-muted-foreground leading-relaxed">
            Curate the House of Nihira pieces you're hoping for, then share a single link, loved
            ones can gift you exactly what you'll treasure.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          {!isLoggedIn ? (
            <div className="text-center border border-border bg-card p-10">
              <h2 className="font-display text-3xl">Sign in to start</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Your registry is tied to your Maison account.
              </p>
              <Link
                to="/account"
                className="mt-6 inline-block bg-foreground text-background px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
              >
                Sign in
              </Link>
            </div>
          ) : !loaded ? (
            <p className="text-center text-sm text-muted-foreground">Loading…</p>
          ) : (
            <div className="space-y-8">
              {registry && (
                <div className="bg-secondary/40 p-6">
                  <p className="eyebrow mb-2">Your shareable link</p>
                  <div className="flex items-center gap-2">
                    <input
                      readOnly
                      value={link}
                      className="flex-1 bg-background border border-border px-4 py-3 text-sm outline-none truncate"
                    />
                    <button
                      onClick={copy}
                      className="inline-flex items-center gap-2 bg-foreground text-background px-5 py-3 text-[11px] uppercase tracking-[0.22em] hover:bg-primary transition-colors shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {registry.items.filter((i) => i.reservedBy).length} of {registry.items.length}{" "}
                    pieces claimed by guests.
                  </p>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
                    Registry title
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
                    Occasion
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary capitalize"
                  >
                    {EVENTS.map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
                    Date (optional)
                  </label>
                  <input
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    placeholder="e.g. 12 Dec 2026"
                    className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
                    A note to your guests (optional)
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={2}
                    className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary resize-none"
                  />
                </div>
              </div>

              <div>
                <p className="eyebrow mb-3">Choose your pieces</p>
                {products.length === 0 ? (
                  <div className="border border-border p-8 text-center text-sm text-muted-foreground">
                    Your registry is built from your saved pieces.{" "}
                    <Link to="/collection" className="text-primary link-underline">
                      Browse the collection
                    </Link>{" "}
                    and tap the heart on pieces you love, then come back.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {products.map((p) => {
                      const on = selected.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => toggle(p.id)}
                          className={`text-left border p-2 transition-colors ${on ? "border-primary" : "border-border hover:border-muted-foreground"}`}
                        >
                          <div className="relative aspect-[3/4] bg-secondary overflow-hidden">
                            <img
                              src={p.gallery[0]}
                              alt={p.name}
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                            {on && (
                              <span className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                          </div>
                          <p className="mt-2 text-xs font-medium truncate">{p.name}</p>
                          <p className="text-[11px] text-muted-foreground">
                            <PriceText amount={sellingPrice(p)} />
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {err && <p className="text-sm text-destructive">{err}</p>}
              <button
                onClick={save}
                disabled={busy}
                className="bg-primary text-primary-foreground px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2"
              >
                <Heart className="h-4 w-4" />{" "}
                {busy ? "Saving…" : registry ? "Update registry" : "Create registry"}
              </button>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}
