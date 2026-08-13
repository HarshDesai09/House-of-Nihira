import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ChevronRight } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { formatPrice } from "@/data/products";
import { useCart } from "@/store/cart";
import { usePriceOnRequest, PRICE_ON_REQUEST_LABEL } from "@/data/priceMode";
import { STORE } from "@/data/brand";
const heroRing = "/img/hero-ring-still.jpg";
const emeraldRing = "/img/p-ring-emerald.jpg";
const sapphireRing = "/img/p-ring-sapphire.jpg";
const productRing = "/img/product-ring.jpg";

export const Route = createFileRoute("/build")({
  component: BuildPage,
  head: () => ({
    meta: [
      { title: "Ring Builder, House of Nihira" },
      {
        name: "description",
        content: "Design your own ring, choose your metal, stone, and size.",
      },
    ],
  }),
});

interface Metal {
  id: string;
  name: string;
  description: string;
  priceAdd: number;
  color: string;
}
interface Stone {
  id: string;
  name: string;
  description: string;
  priceAdd: number;
  image: string;
  color: string;
}

const METALS: Metal[] = [
  {
    id: "platinum",
    name: "Platinum 950",
    description: "The most durable precious metal. Cool white, hypoallergenic.",
    priceAdd: 0,
    color: "#E8E8E8",
  },
  {
    id: "18k-white",
    name: "18k White Gold",
    description: "Classic white gold with rhodium plating.",
    priceAdd: -500,
    color: "#F0F0E8",
  },
  {
    id: "18k-yellow",
    name: "18k Yellow Gold",
    description: "Warm, traditional, timeless.",
    priceAdd: -800,
    color: "#E8C84A",
  },
  {
    id: "18k-rose",
    name: "18k Rose Gold",
    description: "Romantic blush tone. Increasingly popular.",
    priceAdd: -700,
    color: "#E8A898",
  },
];

const STONES: Stone[] = [
  {
    id: "diamond",
    name: "Round Brilliant Diamond",
    description: "1.00 ct, F-VS1, GIA certified. The timeless choice.",
    priceAdd: 0,
    image: heroRing,
    color: "#F8F8FF",
  },
  {
    id: "emerald",
    name: "Colombian Emerald",
    description: "1.20 ct, Muzo-origin. Vivid green with natural character.",
    priceAdd: -1200,
    image: emeraldRing,
    color: "#2D7A4A",
  },
  {
    id: "sapphire",
    name: "Ceylon Sapphire",
    description: "1.50 ct, cornflower blue. Royal and striking.",
    priceAdd: -800,
    image: sapphireRing,
    color: "#1A4480",
  },
  {
    id: "ruby",
    name: "Burmese Ruby",
    description: "0.85 ct, pigeon blood red. The rarest of coloured stones.",
    priceAdd: 1500,
    image: productRing,
    color: "#9B1B30",
  },
];

const SIZES = ["4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9"];
const BASE_PRICE = 6800;

const STEPS = ["Metal", "Stone", "Size", "Review"];

function BuildPage() {
  const [step, setStep] = useState(0);
  const [metal, setMetal] = useState<Metal | null>(null);
  const [stone, setStone] = useState<Stone | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const { add } = useCart();
  const poa = usePriceOnRequest();

  const price = BASE_PRICE + (metal?.priceAdd ?? 0) + (stone?.priceAdd ?? 0);

  const canNext = [!!metal, !!stone, !!size, true];

  const handleAdd = () => {
    add("celestia-diamond-ring", { qty: 1, size: size ?? undefined });
    setAdded(true);
  };

  // In price-on-request mode, custom builds route to a WhatsApp enquiry
  // instead of the (disabled) cart, with the chosen options prefilled.
  const waText =
    `Hello House of Nihira! I'd like to enquire about a custom ring.` +
    (metal ? ` Metal: ${metal.name}.` : "") +
    (stone ? ` Stone: ${stone.name}.` : "") +
    (size ? ` Ring size: ${size}.` : "") +
    ` Could you please share pricing and availability?`;
  const waHref = `https://wa.me/${STORE.whatsapp.replace(/[^\d]/g, "")}?text=${encodeURIComponent(waText)}`;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <div className="pt-36 lg:pt-44 pb-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow">Custom Builder</p>
          <h1 className="mt-4 font-display text-5xl lg:text-6xl">Design your ring.</h1>

          {/* Step indicators */}
          <div className="mt-10 flex items-center gap-2 flex-wrap">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <button
                  onClick={() => i < step && setStep(i)}
                  className={`flex items-center gap-2 px-4 py-2 text-[11px] uppercase tracking-[0.22em] border transition-colors ${
                    i === step
                      ? "bg-foreground text-background border-foreground"
                      : i < step
                        ? "border-primary text-primary cursor-pointer hover:bg-primary/10"
                        : "border-border text-muted-foreground cursor-default"
                  }`}
                >
                  {i < step && <Check className="h-3 w-3" />}
                  {s}
                </button>
                {i < STEPS.length - 1 && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
              </div>
            ))}
          </div>

          <div className="mt-12 grid lg:grid-cols-12 gap-10 lg:gap-16">
            {/* Preview */}
            <div className="lg:col-span-5">
              <div className="sticky top-32 bg-secondary/40 aspect-[4/5] overflow-hidden relative">
                <img
                  src={stone?.image ?? heroRing}
                  alt="Ring preview"
                  className="absolute inset-0 h-full w-full object-cover transition-all duration-700"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6 text-ivory">
                  {metal && stone && (
                    <>
                      <p className="text-[10px] uppercase tracking-[0.28em] text-ivory/70">
                        Your Design
                      </p>
                      <p className="mt-1 font-display text-xl">{stone.name}</p>
                      <p className="text-sm text-ivory/80">in {metal.name}</p>
                      <p className="mt-2 text-xl tabular-nums">
                        {poa ? PRICE_ON_REQUEST_LABEL : formatPrice(price)}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Configurator */}
            <div className="lg:col-span-7">
              {step === 0 && (
                <div>
                  <h2 className="font-display text-3xl mb-2">Choose your metal</h2>
                  <p className="text-muted-foreground text-sm mb-8">
                    The setting defines the character of the piece.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {METALS.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setMetal(m)}
                        className={`text-left p-6 border-2 transition-all ${metal?.id === m.id ? "border-foreground" : "border-border hover:border-muted-foreground"}`}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div
                            className="h-6 w-6 rounded-full border border-border"
                            style={{ background: m.color }}
                          />
                          <span className="font-display text-xl">{m.name}</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {m.description}
                        </p>
                        {!poa && m.priceAdd !== 0 && (
                          <p className="mt-3 text-sm text-primary">
                            {m.priceAdd > 0 ? "+" : ""}
                            {formatPrice(Math.abs(m.priceAdd))} {m.priceAdd > 0 ? "added" : "saved"}
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h2 className="font-display text-3xl mb-2">Choose your stone</h2>
                  <p className="text-muted-foreground text-sm mb-8">
                    Each stone is individually selected for quality and character.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {STONES.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setStone(s)}
                        className={`text-left border-2 transition-all overflow-hidden ${stone?.id === s.id ? "border-foreground" : "border-border hover:border-muted-foreground"}`}
                      >
                        <div className="aspect-video overflow-hidden">
                          <img src={s.image} alt={s.name} className="h-full w-full object-cover" />
                        </div>
                        <div className="p-5">
                          <div className="flex items-center gap-2 mb-1">
                            <div
                              className="h-4 w-4 rounded-full border border-border"
                              style={{ background: s.color }}
                            />
                            <span className="font-display text-lg">{s.name}</span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {s.description}
                          </p>
                          {!poa && s.priceAdd !== 0 && (
                            <p className="mt-2 text-sm text-primary">
                              {s.priceAdd > 0 ? "+" : ""}
                              {formatPrice(Math.abs(s.priceAdd))}{" "}
                              {s.priceAdd > 0 ? "added" : "saved"}
                            </p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="font-display text-3xl mb-2">Choose your size</h2>
                  <p className="text-muted-foreground text-sm mb-8">
                    Not sure? Visit us for a free professional sizing or check our{" "}
                    <Link to="/care" className="underline underline-offset-4">
                      sizing guide
                    </Link>
                    .
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {SIZES.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSize(s)}
                        className={`min-w-[3.5rem] px-4 py-3 text-sm border-2 transition-colors ${size === s ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground"}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="font-display text-3xl mb-8">Review your design</h2>
                  <dl className="divide-y divide-border">
                    {[
                      { label: "Metal", value: metal?.name },
                      { label: "Stone", value: stone?.name },
                      { label: "Ring size", value: size },
                      ...(poa
                        ? [{ label: "Pricing", value: PRICE_ON_REQUEST_LABEL }]
                        : [
                            { label: "Base price", value: formatPrice(BASE_PRICE) },
                            { label: "Total", value: formatPrice(price) },
                          ]),
                    ].map((row) => (
                      <div key={row.label} className="grid grid-cols-2 py-4 gap-4">
                        <dt className="text-sm text-muted-foreground">{row.label}</dt>
                        <dd className="text-sm font-medium">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-6 text-xs text-muted-foreground leading-relaxed">
                    This is a representative piece from our collection. Your jeweler will confirm
                    stone selection and final pricing before production begins. Lead time: 4–6
                    weeks.
                  </p>
                  {poa ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-8 block w-full text-center bg-foreground text-background py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
                    >
                      Enquire on WhatsApp
                    </a>
                  ) : added ? (
                    <div className="mt-8 bg-primary/10 border border-primary/20 px-6 py-4 text-sm text-primary flex items-center gap-2">
                      <Check className="h-4 w-4" />
                      Added to your bag. Our team will confirm your custom order within 24 hours.
                    </div>
                  ) : (
                    <button
                      onClick={handleAdd}
                      className="mt-8 w-full bg-foreground text-background py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500"
                    >
                      Add Custom Ring to Bag, {formatPrice(price)}
                    </button>
                  )}
                </div>
              )}

              {/* Navigation */}
              <div className="mt-10 flex items-center justify-between pt-8 border-t border-border">
                <button
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0}
                  className="px-6 py-3 text-[11px] uppercase tracking-[0.24em] border border-border hover:border-foreground transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Back
                </button>
                {step < 3 && (
                  <button
                    onClick={() => setStep((s) => s + 1)}
                    disabled={!canNext[step]}
                    className="px-8 py-3 bg-foreground text-background text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Continue
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
