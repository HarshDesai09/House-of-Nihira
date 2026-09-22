import { createFileRoute, Link } from "@tanstack/react-router";
import { X, GitCompare, ShoppingBag, Check } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PRODUCTS, sellingPrice, type Product } from "@/data/products";
import { productPath } from "@/data/products";
import { PriceText } from "@/components/site/PriceTag";
import { usePriceOnRequest } from "@/data/priceMode";
import { useCompare } from "@/store/compare";
import { useCart } from "@/store/cart";
import { useCurrency } from "@/store/ui";

export const Route = createFileRoute("/compare")({
  component: ComparePage,
  head: () => ({
    meta: [
      { title: "Compare Jewellery, House of Nihira" },
      {
        name: "description",
        content:
          "Compare House of Nihira pieces side by side, price, metal, stones, certification & more.",
      },
    ],
  }),
});

// Spec rows to compare across products
const SPEC_KEYS = [
  "Metal",
  "Centre stone",
  "Stone",
  "Diamonds",
  "Certification",
  "Weight",
  "Length",
  "Clarity",
  "Colour",
];

import { useProductOverrides } from "@/data/overrides";

function ComparePage() {
  useProductOverrides();
  const { ids, remove, clear } = useCompare();
  const { add } = useCart();
  const { convert } = useCurrency();
  const poa = usePriceOnRequest();

  const items = ids.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean) as Product[];

  const getSpec = (p: Product, key: string) => {
    const found = p.specs.find((s) => s.label.toLowerCase() === key.toLowerCase());
    return found?.value ?? "—";
  };

  // Only show spec rows that at least one product has
  const activeSpecs = SPEC_KEYS.filter((key) => items.some((p) => getSpec(p, key) !== "—"));

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <Header />
        <section className="pt-40 pb-28 text-center px-6">
          <GitCompare className="h-10 w-10 mx-auto text-muted-foreground mb-6" />
          <h1 className="font-display text-4xl lg:text-5xl">Nothing to compare yet</h1>
          <p className="mt-4 text-muted-foreground max-w-sm mx-auto">
            Add pieces to compare using the compare icon on any product, then see them side by side
            here.
          </p>
          <Link
            to="/collection"
            className="mt-8 inline-block bg-primary text-primary-foreground px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
          >
            Browse Collection
          </Link>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-10 border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="eyebrow-gold">Side by Side</p>
            <h1 className="mt-3 font-display text-4xl lg:text-5xl">Compare Pieces</h1>
          </div>
          <button
            onClick={clear}
            className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors"
          >
            Clear All
          </button>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 overflow-x-auto">
          <table className="w-full border-collapse min-w-[640px]">
            <thead>
              <tr>
                <th className="w-32 lg:w-44 text-left align-bottom p-3" />
                {items.map((p) => (
                  <th
                    key={p.id}
                    className="p-3 align-top text-left"
                    style={{ width: `${100 / items.length}%` }}
                  >
                    <div className="relative">
                      <button
                        onClick={() => remove(p.id)}
                        className="absolute top-2 right-2 z-10 p-1.5 bg-background/80 backdrop-blur-sm hover:bg-background transition-colors"
                        aria-label="Remove"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <Link
                        to="/collection/$productId"
                        params={{ productId: productPath(p.id) }}
                        className="block aspect-[3/4] bg-secondary overflow-hidden group"
                      >
                        <img
                          src={p.gallery[0]}
                          alt={p.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      </Link>
                      <Link
                        to="/collection/$productId"
                        params={{ productId: productPath(p.id) }}
                        className="block mt-3"
                      >
                        <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                          {p.collection}
                        </p>
                        <p className="font-display text-base lg:text-lg leading-tight mt-1">
                          {p.name}
                        </p>
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-sm">
              <CompareRow label="Price">
                {items.map((p) => (
                  <td key={p.id} className="p-3 align-top border-t border-border">
                    <span className="text-primary font-medium tabular-nums">
                      <PriceText amount={sellingPrice(p)} format={convert} />
                    </span>
                  </td>
                ))}
              </CompareRow>
              <CompareRow label="SKU">
                {items.map((p) => (
                  <td
                    key={p.id}
                    className="p-3 align-top border-t border-border text-muted-foreground text-xs"
                  >
                    {p.sku}
                  </td>
                ))}
              </CompareRow>
              <CompareRow label="Category">
                {items.map((p) => (
                  <td key={p.id} className="p-3 align-top border-t border-border capitalize">
                    {p.category}
                  </td>
                ))}
              </CompareRow>
              {activeSpecs.map((key) => (
                <CompareRow key={key} label={key}>
                  {items.map((p) => {
                    const v = getSpec(p, key);
                    return (
                      <td
                        key={p.id}
                        className={`p-3 align-top border-t border-border ${v === "—" ? "text-muted-foreground/40" : ""}`}
                      >
                        {v}
                      </td>
                    );
                  })}
                </CompareRow>
              ))}
              <CompareRow label="Certified">
                {items.map((p) => (
                  <td key={p.id} className="p-3 align-top border-t border-border">
                    {p.certification ? (
                      <span className="inline-flex items-center gap-1 text-primary text-xs">
                        <Check className="h-3.5 w-3.5" /> {p.certification}
                      </span>
                    ) : (
                      <span className="text-muted-foreground/40">—</span>
                    )}
                  </td>
                ))}
              </CompareRow>
              <tr>
                <td className="p-3" />
                {items.map((p) => (
                  <td key={p.id} className="p-3 align-top border-t border-border">
                    {poa ? (
                      <Link
                        to="/collection/$productId"
                        params={{ productId: productPath(p.id) }}
                        className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3 text-[10px] uppercase tracking-[0.2em] hover:opacity-90 transition-opacity"
                      >
                        View &amp; Enquire
                      </Link>
                    ) : (
                      <button
                        onClick={() => add(p.id, { qty: 1 })}
                        className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3 text-[10px] uppercase tracking-[0.2em] hover:opacity-90 transition-opacity"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" /> Add to Bag
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {items.length < 3 && (
          <div className="mx-auto max-w-7xl px-6 lg:px-10 mt-8">
            <Link
              to="/collection"
              className="inline-block link-underline text-[11px] uppercase tracking-[0.28em] text-primary"
            >
              + Add more pieces to compare
            </Link>
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}

function CompareRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr>
      <td className="p-3 align-top border-t border-border text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-medium">
        {label}
      </td>
      {children}
    </tr>
  );
}
