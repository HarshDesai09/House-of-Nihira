import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, ArrowRight, RotateCcw, Heart } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PRODUCTS, formatPrice, sellingPrice, type Category } from "@/data/products";
import { PriceText } from "@/components/site/PriceTag";
import { useWishlist } from "@/store/cart";

export const Route = createFileRoute("/stylist")({
  component: StylistPage,
  head: () => ({
    meta: [
      { title: "Find Your Style, House of Nihira" },
      {
        name: "description",
        content:
          "Take our 60-second jewellery style quiz and discover pieces curated just for you.",
      },
    ],
  }),
});

interface QOption {
  label: string;
  value: string;
  categories?: Category[];
}
interface Question {
  id: string;
  title: string;
  subtitle: string;
  options: QOption[];
}

const QUESTIONS: Question[] = [
  {
    id: "who",
    title: "Who are we styling for?",
    subtitle: "Help us understand the occasion",
    options: [
      { label: "Myself", value: "self" },
      { label: "My partner / spouse", value: "partner" },
      { label: "A gift for someone", value: "gift" },
      { label: "A bride-to-be", value: "bride", categories: ["bridal", "mangalsutra"] },
    ],
  },
  {
    id: "occasion",
    title: "What's the occasion?",
    subtitle: "Every moment deserves the right jewel",
    options: [
      {
        label: "Wedding / Engagement",
        value: "wedding",
        categories: ["bridal", "rings", "mangalsutra"],
      },
      {
        label: "Festival / Celebration",
        value: "festival",
        categories: ["chains", "bangles", "necklaces"],
      },
      {
        label: "Everyday Elegance",
        value: "everyday",
        categories: ["pendants", "earrings", "chains"],
      },
      { label: "A Special Gift", value: "gift", categories: ["pendants", "earrings", "bracelets"] },
    ],
  },
  {
    id: "style",
    title: "Which style speaks to you?",
    subtitle: "Your aesthetic guides our picks",
    options: [
      {
        label: "Timeless & Classic",
        value: "classic",
        categories: ["rings", "pendants", "earrings"],
      },
      {
        label: "Traditional & Heritage",
        value: "heritage",
        categories: ["bangles", "necklaces", "brooches"],
      },
      {
        label: "Modern & Minimal",
        value: "modern",
        categories: ["chains", "pendants", "bracelets"],
      },
      {
        label: "Bold & Statement",
        value: "bold",
        categories: ["necklaces", "brooches", "bangles"],
      },
    ],
  },
  {
    id: "metal",
    title: "Your metal of choice?",
    subtitle: "",
    options: [
      { label: "Yellow Gold", value: "yellow" },
      { label: "White Gold / Platinum", value: "white" },
      { label: "Rose Gold", value: "rose" },
      { label: "Surprise me", value: "any" },
    ],
  },
  {
    id: "budget",
    title: "What's your budget?",
    subtitle: "We'll find the perfect piece in range",
    options: [
      { label: "Under ₹50,000", value: "0-50000" },
      { label: "₹50,000 – ₹1,50,000", value: "50000-150000" },
      { label: "₹1,50,000 – ₹3,00,000", value: "150000-300000" },
      { label: "₹3,00,000 +", value: "300000-99999999" },
    ],
  },
];

function StylistPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const { has, toggle } = useWishlist();

  const choose = (qid: string, value: string) => {
    const next = { ...answers, [qid]: value };
    setAnswers(next);
    if (step < QUESTIONS.length - 1) setStep(step + 1);
    else setDone(true);
  };

  const results = computeResults(answers);
  const progress = ((step + (done ? 1 : 0)) / QUESTIONS.length) * 100;

  const reset = () => {
    setStep(0);
    setAnswers({});
    setDone(false);
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-20">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          {!done ? (
            <>
              {/* Progress */}
              <div className="mb-12">
                <div className="flex items-center justify-between mb-4">
                  <p className="eyebrow-gold">Style Quiz</p>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
                    {step + 1} / {QUESTIONS.length}
                  </p>
                </div>
                <div className="h-px bg-border relative">
                  <div
                    className="absolute inset-y-0 left-0 bg-primary transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="text-center mb-12">
                <Sparkles className="h-8 w-8 mx-auto text-primary mb-6" />
                <h1 className="font-display text-4xl lg:text-5xl text-balance">
                  {QUESTIONS[step].title}
                </h1>
                {QUESTIONS[step].subtitle && (
                  <p className="mt-4 text-muted-foreground">{QUESTIONS[step].subtitle}</p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {QUESTIONS[step].options.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => choose(QUESTIONS[step].id, opt.value)}
                    className="group border border-border hover:border-primary p-6 text-left transition-colors flex items-center justify-between"
                  >
                    <span className="font-display text-xl">{opt.label}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>

              {step > 0 && (
                <button
                  onClick={() => setStep(step - 1)}
                  className="mt-8 text-[11px] uppercase tracking-[0.24em] text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Back
                </button>
              )}
            </>
          ) : (
            <>
              <div className="text-center mb-12">
                <Sparkles className="h-9 w-9 mx-auto text-primary mb-5" />
                <p className="eyebrow-gold">Your Curated Edit</p>
                <h1 className="mt-4 font-display text-4xl lg:text-5xl text-balance">
                  Styled just for you
                </h1>
                <p className="mt-4 text-muted-foreground max-w-md mx-auto">
                  Based on your answers, here are the pieces we think you'll love.
                </p>
              </div>

              <div className="grid sm:grid-cols-3 gap-6">
                {results.map((p) => (
                  <div key={p.id} className="group">
                    <div className="relative overflow-hidden bg-secondary aspect-[3/4]">
                      <Link
                        to="/collection/$productId"
                        params={{ productId: p.id }}
                        className="block absolute inset-0"
                      >
                        <img
                          src={p.gallery[0]}
                          alt={p.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      </Link>
                      <button
                        onClick={() => toggle(p.id)}
                        className="absolute top-3 right-3 p-2 bg-black/50 backdrop-blur-sm hover:bg-black/70 transition-colors"
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${has(p.id) ? "fill-primary text-primary" : "text-white"}`}
                        />
                      </button>
                    </div>
                    <Link to="/collection/$productId" params={{ productId: p.id }} className="block mt-3">
                      <p className="font-display text-base leading-tight">{p.name}</p>
                      <p className="text-xs text-primary mt-1"><PriceText amount={sellingPrice(p)} /></p>
                    </Link>
                  </div>
                ))}
              </div>

              <div className="mt-12 flex flex-wrap justify-center gap-4">
                <Link
                  to="/collection"
                  className="bg-primary text-primary-foreground px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
                >
                  Explore Full Collection
                </Link>
                <button
                  onClick={reset}
                  className="flex items-center gap-2 border border-border px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Retake Quiz
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}

function computeResults(answers: Record<string, string>) {
  // Collect category preferences
  const cats = new Set<Category>();
  for (const q of QUESTIONS) {
    const val = answers[q.id];
    const opt = q.options.find((o) => o.value === val);
    opt?.categories?.forEach((c) => cats.add(c));
  }

  // Budget filter
  let min = 0,
    max = Infinity;
  if (answers.budget) {
    const [lo, hi] = answers.budget.split("-").map(Number);
    min = lo;
    max = hi;
  }

  let pool = PRODUCTS.filter((p) => p.price >= min && p.price <= max);
  if (cats.size > 0) {
    const preferred = pool.filter((p) => cats.has(p.category));
    if (preferred.length >= 3) pool = preferred;
  }

  // Prefer bestsellers, then fill
  const sorted = [...pool].sort(
    (a, b) => (b.badge === "bestseller" ? 1 : 0) - (a.badge === "bestseller" ? 1 : 0),
  );
  return sorted.slice(0, 3).length >= 3 ? sorted.slice(0, 3) : PRODUCTS.slice(0, 3);
}
