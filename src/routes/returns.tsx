import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, RotateCcw } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { submitReturnFn } from "@/rpc";
import { BUSINESS } from "@/config/businessConfig";

export const Route = createFileRoute("/returns")({
  component: ReturnsPage,
  head: () => ({
    meta: [
      { title: "Returns & Exchanges, House of Nihira" },
      {
        name: "description",
        content: "Start a return or exchange for your House of Nihira order.",
      },
    ],
    links: [{ rel: "canonical", href: "https://houseofnihira.com/returns" }],
  }),
});

function ReturnsPage() {
  const [submitted, setSubmitted] = useState(false);
  const [type, setType] = useState<"return" | "exchange">("return");
  const [reason, setReason] = useState("");
  const [orderId, setOrderId] = useState("");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setErr("");
    try {
      const res = await submitReturnFn({
        data: {
          orderId: orderId.trim(),
          name: `${first.trim()} ${last.trim()}`.trim(),
          email: email.trim() || undefined,
          reason,
          type,
          notes: notes.trim() || undefined,
        },
      });
      if (!res.ok) {
        setErr(res.error ?? "We couldn't find that order. Please check your order number.");
        return;
      }
      setSubmitted(true);
    } catch {
      setErr("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const REASONS = [
    "Changed my mind",
    "Wrong size",
    "Doesn't match description",
    "Received wrong item",
    "Quality issue",
    "Other",
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <p className="eyebrow">After-Sale Service</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance">
            Returns & Exchanges.
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed max-w-lg">
            We accept returns within {BUSINESS.returns.returnDays} days of delivery for unworn,
            unaltered pieces in original packaging. Custom-designed and engraved pieces are final
            sale.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-5xl px-6 lg:px-10 grid lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Policy summary */}
          <div>
            <p className="eyebrow mb-8">Our Policy</p>
            <div className="space-y-6">
              {[
                {
                  title: "14-day return window",
                  body: `Pieces must be returned within ${BUSINESS.returns.returnDays} days of the delivery date, unworn and in original packaging.`,
                },
                {
                  title: "Free return shipping",
                  body: "We provide a prepaid, insured FedEx return label for all eligible returns.",
                },
                {
                  title: "One free size exchange",
                  body: `Rings may be exchanged for a different size within ${BUSINESS.returns.sizeExchangeDays} days, once, at no charge.`,
                },
                {
                  title: "Custom pieces: final sale",
                  body: "Engraved, resized, or bespoke-designed pieces cannot be returned. Contact us to discuss options.",
                },
                {
                  title: "Refund timeline",
                  body: "Refunds are processed within 5–7 business days of receiving the return at our atelier.",
                },
              ].map((p) => (
                <div key={p.title} className="border-t border-border pt-5">
                  <h3 className="font-display text-xl">{p.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{p.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          {submitted ? (
            <div className="flex flex-col items-center justify-center text-center gap-5 py-16">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                <Check className="h-6 w-6 text-primary" />
              </div>
              <p className="eyebrow">Request Received</p>
              <h2 className="font-display text-3xl">
                We'll be in touch within {BUSINESS.returns.responseHours} hours.
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-sm">
                Check your inbox for a confirmation. Your prepaid return label will be attached.
              </p>
              <div className="flex gap-4 mt-4">
                <button
                  onClick={() => setSubmitted(false)}
                  className="link-underline text-[11px] uppercase tracking-[0.24em] text-muted-foreground"
                >
                  Start another
                </button>
                <Link
                  to="/collection"
                  className="text-[11px] uppercase tracking-[0.24em] link-underline"
                >
                  Browse Collection
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <p className="eyebrow">Start a Request</p>

              {/* Return / Exchange toggle */}
              <div className="flex gap-3">
                {(["return", "exchange"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`flex-1 py-3 text-[11px] uppercase tracking-[0.24em] border-2 transition-colors ${type === t ? "bg-foreground text-background border-foreground" : "border-border hover:border-muted-foreground"}`}
                  >
                    {t === "return" ? (
                      <>
                        <RotateCcw className="inline h-3.5 w-3.5 mr-1.5" />
                        Return
                      </>
                    ) : (
                      "Exchange"
                    )}
                  </button>
                ))}
              </div>

              <input
                required
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Order number (e.g. HON-AB1234)"
                className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  value={first}
                  onChange={(e) => setFirst(e.target.value)}
                  placeholder="First name"
                  className="bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
                />
                <input
                  required
                  value={last}
                  onChange={(e) => setLast(e.target.value)}
                  placeholder="Last name"
                  className="bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
                />
              </div>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
              />

              <div>
                <label
                  htmlFor="return-reason"
                  className="block text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-2"
                >
                  Reason
                </label>
                <select
                  id="return-reason"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
                >
                  <option value="">Select a reason</option>
                  {REASONS.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </div>

              {type === "exchange" && (
                <input
                  placeholder="Preferred size or exchange details"
                  className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
                />
              )}

              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional notes (optional)…"
                className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground resize-none"
              />

              {err && <p className="text-sm text-destructive">{err}</p>}

              <button
                type="submit"
                disabled={sending}
                className="w-full bg-foreground text-background py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {sending
                  ? "Submitting…"
                  : `Submit ${type === "return" ? "Return" : "Exchange"} Request`}
              </button>
            </form>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
