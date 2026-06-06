import { createFileRoute, Link } from "@tanstack/react-router";
import { RefreshCw, TrendingUp, ShieldCheck, ArrowRight, Check } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/buyback")({
  component: BuybackPage,
  head: () => ({
    meta: [
      { title: "Lifetime Buyback & Exchange — House of Nihira" },
      {
        name: "description",
        content:
          "Exchange your House of Nihira gold at 100% value, or sell back anytime. Transparent, lifetime buyback policy.",
      },
    ],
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
            Your gold is always worth its weight. Exchange any House of Nihira piece at 100% of its
            gold value, or sell it back to us — transparently, anytime, for life.
          </p>
        </div>
      </section>

      {/* Headline rates */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-5xl px-6 lg:px-10 grid md:grid-cols-3 gap-6">
          {[
            { value: "100%", label: "Gold value on exchange", note: "Upgrade to any new piece" },
            { value: "95%", label: "Gold value on buyback", note: "Cash returned to you" },
            { value: "90%", label: "Diamond value retained", note: "On certified solitaires" },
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
                body: "Visit our Mumbai atelier or request a free insured pickup anywhere in India.",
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
                body: "Walk away with something new — or the value of your gold, instantly.",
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
                  "Exchange at 100% prevailing gold value, no deductions",
                  "Certified diamonds bought back at 90% of invoice value",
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
                  "Buyback rate is 95% of gold value (5% covers refining)",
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

      {/* CTA */}
      <section className="py-16 bg-secondary border-t border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
          <TrendingUp className="h-8 w-8 mx-auto text-primary mb-4" />
          <h2 className="font-display text-3xl lg:text-4xl text-balance">
            Ready to exchange or upgrade?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Book a free valuation — in store or from home.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/consultation"
              className="bg-primary text-primary-foreground px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
            >
              Book Free Valuation
            </Link>
            <Link
              to="/visit"
              className="border border-border px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
            >
              Visit Our Store
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
