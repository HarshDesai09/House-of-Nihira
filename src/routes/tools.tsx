import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Calculator, Gem, TrendingUp, Info } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { pageHead } from "@/components/site/JsonLd";
import { useGoldRates } from "@/store/ui";
import { usePriceOnRequest } from "@/data/priceMode";
import { EnquiryOnlyNotice } from "@/components/site/EnquiryOnlyNotice";

export const Route = createFileRoute("/tools")({
  component: ToolsPage,
  head: () =>
    pageHead({
      title: "Jewellery Calculators, House of Nihira",
      description:
        "Live gold price estimator and diamond 4C price calculator. Transparent jewellery pricing.",
      path: "/tools",
    }),
});

// ── Gold Estimator ─────────────────────────────────────────────────────────
function GoldEstimator() {
  const rates = useGoldRates();
  const [grams, setGrams] = useState(10);
  const [karat, setKarat] = useState<"k24" | "k22" | "k18">("k22");
  const [making, setMaking] = useState(12); // making charge %

  const ratePerGram = rates[karat];
  const goldValue = ratePerGram * grams;
  const makingCharge = goldValue * (making / 100);
  const subtotal = goldValue + makingCharge;
  const gst = subtotal * 0.03;
  const total = subtotal + gst;

  const KARATS: { id: "k24" | "k22" | "k18"; label: string }[] = [
    { id: "k24", label: "24K" },
    { id: "k22", label: "22K" },
    { id: "k18", label: "18K" },
  ];

  return (
    <div className="border border-border">
      <div className="bg-primary text-primary-foreground p-6 flex items-center gap-3">
        <TrendingUp className="h-5 w-5" />
        <div>
          <h3 className="font-display text-xl">Gold Price Estimator</h3>
          <p className="text-[11px] uppercase tracking-[0.2em] opacity-80 mt-0.5">
            Live rates · Updated {rates.updatedAt}
          </p>
        </div>
      </div>
      <div className="p-6 lg:p-8 space-y-6">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-3">
            Purity
          </label>
          <div className="flex gap-2">
            {KARATS.map((k) => (
              <button
                key={k.id}
                onClick={() => setKarat(k.id)}
                className={`flex-1 py-3 text-sm border transition-colors ${karat === k.id ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground"}`}
              >
                {k.label}
                <span className="block text-[10px] opacity-70 mt-0.5">
                  ₹{rates[k.id].toLocaleString("en-IN")}/g
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-3">
            Weight: <span className="text-foreground">{grams} grams</span>
          </label>
          <input
            type="range"
            min={1}
            max={100}
            value={grams}
            onChange={(e) => setGrams(Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
            <span>1g</span>
            <span>100g</span>
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-3">
            Making Charge: <span className="text-foreground">{making}%</span>
          </label>
          <input
            type="range"
            min={5}
            max={25}
            value={making}
            onChange={(e) => setMaking(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        <dl className="space-y-2.5 pt-4 border-t border-border text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">
              Gold value ({grams}g × ₹{ratePerGram.toLocaleString("en-IN")})
            </dt>
            <dd className="tabular-nums">₹{Math.round(goldValue).toLocaleString("en-IN")}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Making charge ({making}%)</dt>
            <dd className="tabular-nums">₹{Math.round(makingCharge).toLocaleString("en-IN")}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">GST (3%)</dt>
            <dd className="tabular-nums">₹{Math.round(gst).toLocaleString("en-IN")}</dd>
          </div>
        </dl>
        <div className="flex justify-between items-center pt-4 border-t border-border">
          <span className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            Estimated Total
          </span>
          <span className="font-display text-3xl text-primary tabular-nums">
            ₹{Math.round(total).toLocaleString("en-IN")}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Diamond 4C Calculator ──────────────────────────────────────────────────
const CUT = [
  { k: "Excellent", m: 1.0 },
  { k: "Very Good", m: 0.88 },
  { k: "Good", m: 0.75 },
];
const COLOR = [
  { k: "D-F", m: 1.0 },
  { k: "G-H", m: 0.82 },
  { k: "I-J", m: 0.65 },
];
const CLARITY = [
  { k: "VVS", m: 1.0 },
  { k: "VS", m: 0.82 },
  { k: "SI", m: 0.6 },
];
const BASE_PER_CARAT = 380000; // top-grade reference ₹/ct

function DiamondCalculator() {
  const [carat, setCarat] = useState(1);
  const [cut, setCut] = useState(0);
  const [color, setColor] = useState(0);
  const [clarity, setClarity] = useState(0);

  // Price scales non-linearly with carat (bigger = exponentially rarer)
  const caratFactor = Math.pow(carat, 1.6);
  const price = BASE_PER_CARAT * caratFactor * CUT[cut].m * COLOR[color].m * CLARITY[clarity].m;

  const Row = ({
    label,
    options,
    value,
    setValue,
  }: {
    label: string;
    options: typeof CUT;
    value: number;
    setValue: (n: number) => void;
  }) => (
    <div>
      <label className="block text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-3">
        {label}
      </label>
      <div className="flex gap-2">
        {options.map((o, i) => (
          <button
            key={o.k}
            onClick={() => setValue(i)}
            className={`flex-1 py-2.5 text-xs border transition-colors ${value === i ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground"}`}
          >
            {o.k}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="border border-border">
      <div className="bg-foreground text-background p-6 flex items-center gap-3">
        <Gem className="h-5 w-5" />
        <div>
          <h3 className="font-display text-xl">Diamond 4C Calculator</h3>
          <p className="text-[11px] uppercase tracking-[0.2em] opacity-70 mt-0.5">
            Estimate by cut, colour, clarity & carat
          </p>
        </div>
      </div>
      <div className="p-6 lg:p-8 space-y-6">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-3">
            Carat: <span className="text-foreground">{carat.toFixed(2)} ct</span>
          </label>
          <input
            type="range"
            min={0.3}
            max={5}
            step={0.1}
            value={carat}
            onChange={(e) => setCarat(Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
            <span>0.30ct</span>
            <span>5.00ct</span>
          </div>
        </div>
        <Row label="Cut" options={CUT} value={cut} setValue={setCut} />
        <Row label="Colour" options={COLOR} value={color} setValue={setColor} />
        <Row label="Clarity" options={CLARITY} value={clarity} setValue={setClarity} />

        <div className="flex justify-between items-center pt-4 border-t border-border">
          <span className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            Estimated Value
          </span>
          <span className="font-display text-3xl text-primary tabular-nums">
            ₹{Math.round(price).toLocaleString("en-IN")}
          </span>
        </div>
        <div className="flex items-start gap-2 text-[10px] text-muted-foreground">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <p>
            Indicative estimate for a natural, IGI/GIA-certified diamond. Final price depends on
            certification, fluorescence, and market rate.
          </p>
        </div>
      </div>
    </div>
  );
}

function ToolsPage() {
  // Pricing calculators contradict an enquiry-only store — replace with the
  // standard "by enquiry" notice while price-on-request is active.
  const poa = usePriceOnRequest();
  if (poa) return <EnquiryOnlyNotice />;
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-2xl px-6 lg:px-10 text-center">
          <Calculator className="h-10 w-10 mx-auto text-primary mb-6" />
          <p className="eyebrow-gold">Transparent Pricing</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl text-balance">
            Jewellery <em className="text-gold not-italic">Calculators</em>
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed">
            No hidden costs, ever. Estimate gold and diamond prices yourself with our live
            calculators, the same logic we use in store.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-6 lg:px-10 grid lg:grid-cols-2 gap-8">
          <GoldEstimator />
          <DiamondCalculator />
        </div>
        <div className="mx-auto max-w-2xl px-6 lg:px-10 mt-12 text-center">
          <p className="text-sm text-muted-foreground">
            Found a piece you love?{" "}
            <Link to="/collection" className="text-primary link-underline">
              Browse the collection
            </Link>{" "}
            or{" "}
            <Link to="/consultation" className="text-primary link-underline">
              book a consultation
            </Link>{" "}
            for an exact quote.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
