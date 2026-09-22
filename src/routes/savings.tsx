import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, Check, TrendingUp, Calendar, Gift, ShieldCheck } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { pageHead } from "@/components/site/JsonLd";
import { useAuth } from "@/store/auth";
import { enrollSavingsFn } from "@/rpc";
import { usePriceOnRequest } from "@/data/priceMode";
import { EnquiryOnlyNotice } from "@/components/site/EnquiryOnlyNotice";

export const Route = createFileRoute("/savings")({
  component: SavingsPage,
  head: () =>
    pageHead({
      title: "Gold Savings Plan, House of Nihira",
      description:
        "Save monthly, redeem in gold jewellery. The House of Nihira Golden Future savings plan with bonus instalment.",
      path: "/savings",
    }),
});

import { SAVINGS_MONTHLY_OPTIONS as MONTHLY_OPTIONS } from "@/config/formOptions";
const TENURE = 11; // pay 11, get 12th as bonus

function SavingsPage() {
  const { token, user } = useAuth();
  const [monthly, setMonthly] = useState(5000);
  const [enrolled, setEnrolled] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const poa = usePriceOnRequest();

  // The savings plan is built around ₹ deposit tiers — replace it with the
  // standard enquiry notice while price-on-request is active.
  if (poa) return <EnquiryOnlyNotice />;

  const enroll = async () => {
    if (!name.trim() || !phone.trim()) {
      setErr("Please enter your name and phone");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const res = await enrollSavingsFn({
        data: {
          token: token ?? undefined,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          monthlyAmount: monthly,
          tenureMonths: TENURE,
        },
      });
      if (res.ok) setEnrolled(true);
      else setErr(res.error ?? "Could not enrol");
    } catch {
      setErr("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const totalPaid = monthly * TENURE;
  const bonus = monthly; // one month free
  const redeemValue = totalPaid + bonus;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
          <Sparkles className="h-10 w-10 mx-auto text-primary mb-6" />
          <p className="eyebrow-gold">Golden Future Plan</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl text-balance">
            Save monthly. <em className="text-gold not-italic">Own gold.</em>
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed">
            Deposit a fixed amount every month for 11 months. We add the 12th month free, then
            redeem the full value against any jewellery in our collection.
          </p>
        </div>
      </section>

      {/* Calculator */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          {!enrolled ? (
            <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
              <div>
                <h2 className="font-display text-3xl mb-2">Choose your monthly amount</h2>
                <p className="text-sm text-muted-foreground mb-8">
                  Pay 11 instalments, we gift the 12th.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {MONTHLY_OPTIONS.map((m) => (
                    <button
                      key={m}
                      onClick={() => setMonthly(m)}
                      className={`py-4 text-lg font-display border transition-colors ${
                        monthly === m
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border hover:border-foreground"
                      }`}
                    >
                      ₹{m.toLocaleString("en-IN")}
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">Custom:</span>
                  <div className="flex items-center border border-border focus-within:border-primary">
                    <span className="px-3 text-muted-foreground">₹</span>
                    <input
                      type="number"
                      min={1000}
                      value={monthly}
                      onChange={(e) => setMonthly(Math.max(1000, parseInt(e.target.value) || 0))}
                      className="bg-transparent py-2.5 pr-3 text-sm outline-none w-32"
                    />
                  </div>
                </div>
              </div>

              {/* Summary card */}
              <div className="bg-secondary p-8 border border-border">
                <p className="eyebrow-gold mb-6">Your Plan</p>
                <dl className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <dt className="text-muted-foreground">Monthly instalment</dt>
                    <dd className="tabular-nums font-medium">₹{monthly.toLocaleString("en-IN")}</dd>
                  </div>
                  <div className="flex justify-between text-sm">
                    <dt className="text-muted-foreground">You pay (11 months)</dt>
                    <dd className="tabular-nums">₹{totalPaid.toLocaleString("en-IN")}</dd>
                  </div>
                  <div className="flex justify-between text-sm text-primary">
                    <dt>House of Nihira bonus</dt>
                    <dd className="tabular-nums">+ ₹{bonus.toLocaleString("en-IN")}</dd>
                  </div>
                </dl>
                <div className="mt-6 pt-6 border-t border-border">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                    Redemption Value
                  </p>
                  <p className="mt-1 font-display text-4xl text-primary tabular-nums">
                    ₹{redeemValue.toLocaleString("en-IN")}
                  </p>
                </div>
                {!showForm ? (
                  <button
                    onClick={() => setShowForm(true)}
                    className="mt-8 w-full bg-primary text-primary-foreground py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
                  >
                    Enrol Now
                  </button>
                ) : (
                  <div className="mt-8 space-y-3">
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                    />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone"
                      className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email (optional)"
                      className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                    />
                    {err && <p className="text-xs text-destructive">{err}</p>}
                    <button
                      onClick={enroll}
                      disabled={busy}
                      className="w-full bg-primary text-primary-foreground py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                      {busy
                        ? "Enrolling…"
                        : `Confirm ₹${monthly.toLocaleString("en-IN")}/month plan`}
                    </button>
                  </div>
                )}
                <p className="mt-3 text-[10px] text-muted-foreground text-center">
                  No hidden charges · Cancel anytime
                </p>
              </div>
            </div>
          ) : (
            <div className="max-w-lg mx-auto text-center border border-primary/30 bg-secondary/40 p-10">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
                <Check className="h-6 w-6 text-primary" />
              </div>
              <p className="eyebrow-gold">Enrolment Started</p>
              <h2 className="mt-4 font-display text-3xl">Welcome to Golden Future</h2>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                Your ₹{monthly.toLocaleString("en-IN")}/month plan is ready. Our team will call you
                within 24 hours to complete your enrolment and set up auto-pay.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link
                  to="/account"
                  className="bg-primary text-primary-foreground px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
                >
                  View in My Account
                </Link>
                <button
                  onClick={() => setEnrolled(false)}
                  className="border border-border px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
                >
                  Change Plan
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 lg:py-24 bg-secondary border-t border-border">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <p className="eyebrow-gold text-center mb-12">Why Save With Us</p>
          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                icon: Gift,
                title: "12th Month Free",
                body: "Pay 11 instalments and we add the final month entirely on us, instant value.",
              },
              {
                icon: TrendingUp,
                title: "Beat Gold Inflation",
                body: "Lock today's value and redeem later. Your savings grow with the gold rate.",
              },
              {
                icon: Calendar,
                title: "Flexible & Automatic",
                body: "Set up auto-pay and forget it. Pause or modify your plan anytime, no penalty.",
              },
              {
                icon: ShieldCheck,
                title: "100% Secure",
                body: "Your deposits are fully protected. Redeem against any piece, or take a full refund.",
              },
            ].map((b) => (
              <div key={b.title} className="flex gap-4">
                <div className="h-11 w-11 border border-primary/30 flex items-center justify-center shrink-0">
                  <b.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-xl">{b.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{b.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
