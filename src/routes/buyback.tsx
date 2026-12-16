import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RefreshCw, TrendingUp, ShieldCheck, ArrowRight, Check } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { submitBuybackFn } from "@/rpc";
import { BUSINESS } from "@/config/businessConfig";
import { SEO } from "@/config/seo";
import { pageHead } from "@/components/site/JsonLd";

export const Route = createFileRoute("/buyback")({
  component: BuybackPage,
  head: () =>
    pageHead({
      title: SEO["/buyback"].title,
      description: SEO["/buyback"].description,
      path: "/buyback",
    }),
});

function BuybackPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
          <RefreshCw className="h-10 w-10 mx-auto text-primary mb-6" />
          <p className="eyebrow-gold">Our Promise</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl text-balance">
            Lifetime Buyback & Exchange
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed">
            Your gold is always worth its weight. Exchange any House of Nihira piece at{" "}
            {BUSINESS.buyback.exchangeGoldPct}% of its gold value, or sell it back to us,
            transparently, anytime, for life.
          </p>
        </div>
      </section>

      {/* Headline rates */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-5xl px-6 lg:px-10 grid md:grid-cols-3 gap-6">
          {[
            {
              value: `${BUSINESS.buyback.exchangeGoldPct}%`,
              label: "Gold value on exchange",
              note: "Upgrade to any new piece",
            },
            {
              value: `${BUSINESS.buyback.buybackGoldPct}%`,
              label: "Gold value on buyback",
              note: "Cash returned to you",
            },
            {
              value: `${BUSINESS.buyback.certifiedDiamondPct}%`,
              label: "Diamond value retained",
              note: "On certified solitaires",
            },
          ].map((r) => (
            <div key={r.label} className="border border-border p-8 text-center">
              <p className="font-display text-5xl text-primary tabular-nums">{r.value}</p>
              <p className="mt-3 text-sm font-medium">{r.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">{r.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 lg:py-24 bg-secondary border-y border-border">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <p className="eyebrow-gold text-center mb-14">How Exchange Works</p>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                n: "01",
                title: "Bring It In",
                body: "Visit our Secunderabad atelier or request a free insured pickup anywhere in India.",
              },
              {
                n: "02",
                title: "Free Valuation",
                body: "We assess purity and weight transparently in front of you, at today's gold rate.",
              },
              {
                n: "03",
                title: "Choose",
                body: "Apply the full value to a new piece, or take a buyback in cash.",
              },
              {
                n: "04",
                title: "Done",
                body: "Walk away with something new, or the value of your gold, instantly.",
              },
            ].map((s) => (
              <div key={s.n} className="border-t-2 border-primary pt-5">
                <span className="font-display text-2xl text-primary">{s.n}</span>
                <h3 className="mt-2 font-display text-xl">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Terms */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <div className="grid md:grid-cols-2 gap-10">
            <div>
              <h3 className="font-display text-2xl mb-5 flex items-center gap-2">
                <Check className="h-5 w-5 text-primary" /> What's Covered
              </h3>
              <ul className="space-y-3">
                {[
                  "All BIS Hallmarked gold purchased from House of Nihira",
                  `Exchange at ${BUSINESS.buyback.exchangeGoldPct}% prevailing gold value, no deductions`,
                  `Certified diamonds bought back at ${BUSINESS.buyback.certifiedDiamondPct}% of invoice value`,
                  "Original invoice & certificate honoured for life",
                  "Free insured pickup across India",
                ].map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-muted-foreground">
                    <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-2xl mb-5 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" /> Good to Know
              </h3>
              <ul className="space-y-3">
                {[
                  `Buyback rate is ${BUSINESS.buyback.buybackGoldPct}% of gold value (${BUSINESS.buyback.refiningPct}% covers refining)`,
                  "Making charges are non-refundable on buyback",
                  "Stones other than certified diamonds valued case-by-case",
                  "Gold rate applied is the live rate on the day of exchange",
                  "Valid only for pieces with original invoice",
                ].map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-muted-foreground">
                    <ArrowRight className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Valuation request */}
      <section id="valuation" className="py-16 lg:py-24 bg-secondary border-t border-border">
        <div className="mx-auto max-w-2xl px-6 lg:px-10">
          <div className="text-center mb-10">
            <TrendingUp className="h-8 w-8 mx-auto text-primary mb-4" />
            <h2 className="font-display text-3xl lg:text-4xl text-balance">
              Request a free valuation
            </h2>
            <p className="mt-4 text-muted-foreground text-sm">
              Tell us about your piece, our team will share an indicative valuation and next steps
              within {BUSINESS.buyback.valuationResponseHours} hours.
            </p>
          </div>
          <BuybackForm />
        </div>
      </section>

      <Footer />
    </main>
  );
}

function BuybackForm() {
  const [f, setF] = useState({
    name: "",
    phone: "",
    email: "",
    itemType: "gold",
    weight: "",
    purity: "22K",
    intent: "exchange",
    description: "",
  });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr("");
    try {
      const res = await submitBuybackFn({
        data: {
          name: f.name.trim(),
          phone: f.phone.trim(),
          email: f.email.trim() || undefined,
          itemType: f.itemType,
          weightGrams: f.weight ? parseFloat(f.weight) : undefined,
          purity: f.purity,
          intent: f.intent,
          description: f.description.trim() || undefined,
        },
      });
      if (res.ok) setDone(true);
      else setErr(res.error ?? "Something went wrong");
    } catch {
      setErr("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="bg-background border border-border p-10 text-center">
        <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
          <Check className="h-6 w-6 text-primary" />
        </div>
        <h3 className="font-display text-2xl">Request received</h3>
        <p className="mt-3 text-sm text-muted-foreground">
          We'll be in touch within 24 hours with an indicative valuation and next steps.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="bg-background border border-border p-6 lg:p-8 space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <input
          required
          value={f.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="Full name"
          className="bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
        />
        <input
          required
          value={f.phone}
          onChange={(e) => set("phone", e.target.value)}
          placeholder="Phone"
          className="bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
        />
      </div>
      <input
        type="email"
        value={f.email}
        onChange={(e) => set("email", e.target.value)}
        placeholder="Email (optional)"
        className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
      />
      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="buyback-item"
            className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5"
          >
            Item
          </label>
          <select
            id="buyback-item"
            value={f.itemType}
            onChange={(e) => set("itemType", e.target.value)}
            className="w-full bg-background border border-border px-3 py-3 text-sm outline-none focus:border-foreground capitalize"
          >
            {["gold", "diamond", "mixed", "other"].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="buyback-purity"
            className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5"
          >
            Purity
          </label>
          <select
            id="buyback-purity"
            value={f.purity}
            onChange={(e) => set("purity", e.target.value)}
            className="w-full bg-background border border-border px-3 py-3 text-sm outline-none focus:border-foreground"
          >
            {["24K", "22K", "18K", "14K", "Not sure"].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="buyback-weight"
            className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5"
          >
            Weight (g)
          </label>
          <input
            id="buyback-weight"
            value={f.weight}
            onChange={(e) => set("weight", e.target.value.replace(/[^0-9.]/g, ""))}
            placeholder="Approx."
            className="w-full bg-background border border-border px-3 py-3 text-sm outline-none focus:border-foreground"
          />
        </div>
      </div>
      <div className="flex gap-3">
        {(["exchange", "cash"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => set("intent", t)}
            className={`flex-1 py-3 text-[11px] uppercase tracking-[0.24em] border-2 transition-colors ${f.intent === t ? "bg-foreground text-background border-foreground" : "border-border hover:border-muted-foreground"}`}
          >
            {t === "exchange" ? "Exchange for new" : "Sell for cash"}
          </button>
        ))}
      </div>
      <textarea
        rows={3}
        value={f.description}
        onChange={(e) => set("description", e.target.value)}
        placeholder="Describe your piece(s), optional"
        className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground resize-none"
      />
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button
        type="submit"
        disabled={busy}
        className="w-full bg-primary text-primary-foreground py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {busy ? "Sending…" : "Request free valuation"}
      </button>
    </form>
  );
}
