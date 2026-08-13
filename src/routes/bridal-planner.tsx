import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Crown, Wallet, Sparkles } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PRODUCTS, formatPrice, sellingPrice, type Category } from "@/data/products";
import { usePriceOnRequest } from "@/data/priceMode";

export const Route = createFileRoute("/bridal-planner")({
  component: BridalPlannerPage,
  head: () => ({
    meta: [
      { title: "Bridal Jewellery Planner, House of Nihira" },
      {
        name: "description",
        content:
          "Plan your complete bridal jewellery, interactive checklist and wedding budget planner.",
      },
    ],
  }),
});

const CHECKLIST_KEY = "hon_bridal_checklist_v1";

interface ChecklistItem {
  id: string;
  label: string;
  desc: string;
  category: Category;
  essential: boolean;
}

const CHECKLIST: ChecklistItem[] = [
  {
    id: "mangalsutra",
    label: "Mangalsutra",
    desc: "The sacred symbol of marriage",
    category: "mangalsutra",
    essential: true,
  },
  {
    id: "necklace",
    label: "Bridal Necklace / Haar",
    desc: "Statement neckpiece for the ceremony",
    category: "necklaces",
    essential: true,
  },
  {
    id: "earrings",
    label: "Jhumka / Chandbali Earrings",
    desc: "Traditional bridal earrings",
    category: "earrings",
    essential: true,
  },
  {
    id: "bangles",
    label: "Bangles / Kada Set",
    desc: "Stacked bangles or a statement kada",
    category: "bangles",
    essential: true,
  },
  {
    id: "ring",
    label: "Engagement / Wedding Ring",
    desc: "The ring that says forever",
    category: "rings",
    essential: true,
  },
  {
    id: "bridal-set",
    label: "Complete Bridal Set",
    desc: "Matched necklace, earrings & tikka",
    category: "bridal",
    essential: false,
  },
  {
    id: "bracelet",
    label: "Bracelet",
    desc: "An elegant finishing touch",
    category: "bracelets",
    essential: false,
  },
  {
    id: "pendant",
    label: "Pendant & Chain",
    desc: "For the reception or sangeet",
    category: "pendants",
    essential: false,
  },
  {
    id: "brooch",
    label: "Saree Brooch",
    desc: "To drape the bridal saree",
    category: "brooches",
    essential: false,
  },
  {
    id: "chain",
    label: "Gold Chain",
    desc: "A timeless heirloom piece",
    category: "chains",
    essential: false,
  },
];

const BUDGETS = [200000, 500000, 1000000, 2500000];

function BridalPlannerPage() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [budget, setBudget] = useState(500000);
  const poa = usePriceOnRequest();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_KEY);
      if (saved) setChecked(JSON.parse(saved));
    } catch {}
  }, []);

  const toggle = (id: string) => {
    const next = { ...checked, [id]: !checked[id] };
    setChecked(next);
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next));
  };

  const completedCount = Object.values(checked).filter(Boolean).length;
  const essentialCount = CHECKLIST.filter((c) => c.essential).length;
  const essentialDone = CHECKLIST.filter((c) => c.essential && checked[c.id]).length;

  // Budget allocation, suggest one piece per essential category within budget
  const perCategory = budget / essentialCount;
  const suggestions = CHECKLIST.filter((c) => c.essential).map((item) => {
    const inCategory = PRODUCTS.filter((p) => p.category === item.category);
    const best =
      inCategory.filter((p) => p.price <= perCategory * 1.5).sort((a, b) => b.price - a.price)[0] ||
      inCategory.sort((a, b) => a.price - b.price)[0];
    return { item, product: best };
  });
  const totalSuggested = suggestions.reduce((s, x) => s + (x.product?.price ?? 0), 0);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-2xl px-6 lg:px-10 text-center">
          <Crown className="h-10 w-10 mx-auto text-primary mb-6" />
          <p className="eyebrow-gold">For the Bride-to-Be</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl text-balance">
            Bridal Jewellery <em className="text-gold not-italic">Planner</em>
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed">
            Plan every piece for your big day. Tick off your checklist and let us build a budget
            that covers it all, beautifully.
          </p>
        </div>
      </section>

      {/* Checklist */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
            <div>
              <p className="eyebrow-gold">Your Checklist</p>
              <h2 className="mt-2 font-display text-3xl">What you'll need</h2>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">
                {completedCount} of {CHECKLIST.length} selected
              </p>
              <p className="text-xs text-primary mt-0.5">
                {essentialDone}/{essentialCount} essentials done
              </p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1.5 bg-border mb-8 relative overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-primary transition-all duration-500"
              style={{ width: `${(completedCount / CHECKLIST.length) * 100}%` }}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {CHECKLIST.map((item) => (
              <button
                key={item.id}
                onClick={() => toggle(item.id)}
                className={`flex items-start gap-4 p-5 border text-left transition-colors ${
                  checked[item.id]
                    ? "border-primary bg-secondary/40"
                    : "border-border hover:border-muted-foreground"
                }`}
              >
                <div
                  className={`mt-0.5 h-5 w-5 border flex items-center justify-center shrink-0 transition-colors ${
                    checked[item.id] ? "bg-primary border-primary" : "border-muted-foreground"
                  }`}
                >
                  {checked[item.id] && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">{item.label}</p>
                    {item.essential && (
                      <span className="text-[8px] uppercase tracking-[0.2em] bg-primary/10 text-primary px-1.5 py-0.5">
                        Essential
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Budget planner */}
      <section className="py-16 lg:py-24 bg-secondary border-y border-border">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <div className="text-center mb-12">
            <Wallet className="h-8 w-8 mx-auto text-primary mb-4" />
            <p className="eyebrow-gold">{poa ? "Bridal Edit" : "Budget Planner"}</p>
            <h2 className="mt-3 font-display text-4xl">
              {poa ? "Your bridal edit" : "Plan your spend"}
            </h2>
            <p className="mt-3 text-muted-foreground">
              {poa
                ? "A curated set of essential pieces for your big day. Enquire for pricing on any piece."
                : "Set a total budget, we'll suggest pieces that fit beautifully."}
            </p>
          </div>

          {!poa && (
            <div className="flex flex-wrap justify-center gap-3 mb-10">
              {BUDGETS.map((b) => (
                <button
                  key={b}
                  onClick={() => setBudget(b)}
                  className={`px-6 py-3 text-sm border transition-colors ${budget === b ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-foreground bg-background"}`}
                >
                  {formatPrice(b)}
                </button>
              ))}
            </div>
          )}

          <div className="bg-background border border-border">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <p className="font-display text-xl">Suggested Bridal Edit</p>
              {!poa && (
                <p className="text-sm text-muted-foreground">
                  Total{" "}
                  <span className="text-primary font-medium tabular-nums">
                    {formatPrice(totalSuggested)}
                  </span>
                </p>
              )}
            </div>
            <ul className="divide-y divide-border">
              {suggestions.map(
                ({ item, product }) =>
                  product && (
                    <li key={item.id} className="p-4 flex items-center gap-4">
                      <Link
                        to="/collection/$productId"
                        params={{ productId: product.id }}
                        className="w-14 h-14 bg-secondary overflow-hidden shrink-0"
                      >
                        <img
                          src={product.gallery[0]}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                          {item.label}
                        </p>
                        <Link
                          to="/collection/$productId"
                          params={{ productId: product.id }}
                          className="text-sm font-medium hover:text-primary transition-colors truncate block"
                        >
                          {product.name}
                        </Link>
                      </div>
                      {!poa && (
                        <span className="text-sm tabular-nums shrink-0">
                          {formatPrice(sellingPrice(product))}
                        </span>
                      )}
                    </li>
                  ),
              )}
            </ul>
            <div className="p-6 flex items-center justify-between border-t border-border">
              {poa ? (
                <p className="text-sm text-muted-foreground">
                  Pricing shared personally on enquiry.
                </p>
              ) : (
                <div>
                  <p className="text-xs text-muted-foreground">Budget remaining</p>
                  <p
                    className={`font-display text-2xl tabular-nums ${budget - totalSuggested >= 0 ? "text-primary" : "text-destructive"}`}
                  >
                    {formatPrice(Math.abs(budget - totalSuggested))}{" "}
                    {budget - totalSuggested < 0 ? "over" : "left"}
                  </p>
                </div>
              )}
              <Link
                to="/collection"
                search={{ c: "bridal" }}
                className="bg-primary text-primary-foreground px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
              >
                Shop Bridal
              </Link>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Sparkles className="h-5 w-5 mx-auto text-primary mb-3" />
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Want help planning in person? Book a free bridal consultation, we'll curate your
              entire trousseau within budget.
            </p>
            <Link
              to="/consultation"
              className="mt-4 inline-block link-underline text-[11px] uppercase tracking-[0.28em] text-primary"
            >
              Book Bridal Consultation →
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
