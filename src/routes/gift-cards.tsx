import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Gift, Copy, Check } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { pageHead } from "@/components/site/JsonLd";
import { issueGiftCardFn } from "@/rpc";
import { copyToClipboard } from "@/lib/clipboard";

export const Route = createFileRoute("/gift-cards")({
  component: GiftCardsPage,
  head: () =>
    pageHead({
      title: "Gift Cards, House of Nihira",
      description: "Give the gift of fine jewelry. Digital gift cards from $100 to $1,000.",
      path: "/gift-cards",
    }),
});

import { GIFT_CARD_AMOUNTS as AMOUNTS } from "@/config/formOptions";
const CUSTOM_MAX = 5000;

const GC_KEY = "tmk_gift_cards_v1";

function generateCode() {
  return (
    "TMK-" +
    Math.random().toString(36).slice(2, 6).toUpperCase() +
    "-" +
    Math.random().toString(36).slice(2, 6).toUpperCase()
  );
}

interface GiftCard {
  code: string;
  amount: number;
  to: string;
  message: string;
  date: string;
}

function saveGiftCard(gc: GiftCard) {
  try {
    const prev = JSON.parse(localStorage.getItem(GC_KEY) ?? "[]") as GiftCard[];
    localStorage.setItem(GC_KEY, JSON.stringify([gc, ...prev]));
  } catch {}
}

function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await copyToClipboard(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-2 text-sm hover:text-primary transition-colors"
    >
      {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
      {copied ? "Copied!" : "Copy code"}
    </button>
  );
}

function GiftCardsPage() {
  const [amount, setAmount] = useState<number>(250);
  const [custom, setCustom] = useState("");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");
  const [issued, setIssued] = useState<GiftCard | null>(null);

  const [issuing, setIssuing] = useState(false);
  const [issueErr, setIssueErr] = useState("");
  const finalAmount = custom ? Math.min(parseInt(custom) || 0, CUSTOM_MAX) : amount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (finalAmount < 50 || issuing) return;
    setIssuing(true);
    setIssueErr("");
    try {
      const res = await issueGiftCardFn({
        data: { amount: finalAmount, to: to.trim(), message: message.trim() },
      });
      if (!res.ok) {
        setIssueErr(res.error ?? "Could not issue gift card. Please try again.");
        return;
      }
      const gc: GiftCard = {
        code: res.code,
        amount: finalAmount,
        to: to.trim(),
        message: message.trim(),
        date: new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      };
      saveGiftCard(gc);
      setIssued(gc);
    } catch {
      setIssueErr("Could not issue gift card. Please try again.");
    } finally {
      setIssuing(false);
    }
  };

  if (issued) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <Header />
        <section className="pt-40 pb-24">
          <div className="mx-auto max-w-lg px-6 lg:px-10 text-center">
            <Gift className="h-10 w-10 mx-auto text-primary mb-6" />
            <p className="eyebrow">Gift Card Issued</p>
            <h1 className="mt-4 font-display text-5xl">It's ready to give.</h1>
            <p className="mt-5 text-muted-foreground">
              ${issued.amount.toLocaleString()} gift card for {issued.to || "your recipient"}.
            </p>
            <div className="mt-8 bg-secondary/40 p-8 text-center">
              <p className="eyebrow mb-3">Gift Card Code</p>
              <p className="font-display text-3xl tracking-[0.15em] text-primary">{issued.code}</p>
              <div className="mt-4">
                <CopyCode code={issued.code} />
              </div>
            </div>
            {issued.message && (
              <div className="mt-6 border border-border p-5 text-left">
                <p className="eyebrow mb-2">Your message</p>
                <p className="text-sm text-muted-foreground italic">"{issued.message}"</p>
              </div>
            )}
            <p className="mt-6 text-xs text-muted-foreground">
              Share this code with your recipient, they can use it at checkout or in store.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button
                onClick={() => {
                  setIssued(null);
                  setTo("");
                  setMessage("");
                  setCustom("");
                }}
                className="bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
              >
                Issue Another
              </button>
              <Link
                to="/collection"
                className="border border-border px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
              >
                Shop the Collection
              </Link>
            </div>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <p className="eyebrow">Gifting</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance">
            Give fine jewelry.
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed max-w-lg">
            A House of Nihira gift card lets your recipient choose exactly what they love, in store
            or online. Codes never expire.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Amount */}
            <div>
              <p className="eyebrow mb-5">Select Amount</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {AMOUNTS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => {
                      setAmount(a);
                      setCustom("");
                    }}
                    className={`py-4 text-lg font-display border transition-colors ${!custom && amount === a ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground"}`}
                  >
                    ${a.toLocaleString()}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-3">
                <span className="text-sm text-muted-foreground">Custom amount:</span>
                <div className="flex items-center border border-border focus-within:border-foreground">
                  <span className="px-3 text-muted-foreground">$</span>
                  <input
                    type="number"
                    min={50}
                    max={CUSTOM_MAX}
                    value={custom}
                    onChange={(e) => setCustom(e.target.value)}
                    placeholder="e.g. 350"
                    className="bg-transparent py-2.5 pr-3 text-sm outline-none w-28"
                  />
                </div>
                <span className="text-xs text-muted-foreground">min $50</span>
              </div>
            </div>

            {/* Recipient */}
            <div className="space-y-4">
              <p className="eyebrow">Recipient Details</p>
              <input
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="Recipient's name"
                className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
              />
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                maxLength={300}
                placeholder="A personal message (optional)…"
                className="w-full bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground resize-none"
              />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div>
                <p className="text-sm text-muted-foreground">Gift card value</p>
                <p className="font-display text-3xl">${finalAmount.toLocaleString()}</p>
              </div>
              <button
                type="submit"
                disabled={finalAmount < 50 || issuing}
                className="bg-foreground text-background px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {issuing ? "Issuing…" : "Issue Gift Card"}
              </button>
            </div>
            {issueErr && <p className="mt-4 text-sm text-destructive">{issueErr}</p>}
          </form>

          <div className="mt-16 grid sm:grid-cols-3 gap-6">
            {[
              { title: "Never expires", body: "Gift card codes are valid indefinitely." },
              {
                title: "In store or online",
                body: "Redeem at our Secunderabad atelier or at checkout.",
              },
              {
                title: "Any occasion",
                body: "Birthdays, anniversaries, milestones, a gift that fits perfectly.",
              },
            ].map((f) => (
              <div key={f.title} className="border-t border-border pt-6">
                <h3 className="font-display text-xl">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
