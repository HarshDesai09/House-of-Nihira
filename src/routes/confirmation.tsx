import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Check, Truck, Gift, Mail, Printer } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { BRAND, STORE } from "@/data/brand";

export const Route = createFileRoute("/confirmation")({
  validateSearch: z.object({ o: z.string().optional() }),
  component: ConfirmPage,
  head: () => ({
    meta: [
      { title: "Order Confirmed — Time Machine Kiosk" },
      { name: "description", content: "Thank you for your order." },
    ],
  }),
});

function ConfirmPage() {
  const { o } = Route.useSearch();
  const orderId = o ?? "TMK-XXXXXX";
  const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  const handlePrint = () => window.print();

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="pt-36 lg:pt-44 pb-24 lg:pb-32">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Check className="h-7 w-7" strokeWidth={1.5} />
          </div>
          <p className="eyebrow mt-8">Order Confirmed</p>
          <h1 className="mt-4 font-display text-5xl lg:text-6xl">Thank you.</h1>
          <p className="mt-5 text-muted-foreground leading-relaxed">
            Your piece is being prepared with care in our Hanover atelier. A confirmation has been
            sent to your inbox.
          </p>
          <div className="mt-10 inline-flex items-center gap-3 px-6 py-3 border border-border">
            <span className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">Order</span>
            <span className="font-display text-xl tabular-nums">{orderId}</span>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            {[
              { icon: Mail, t: "Confirmation sent", b: "Check your inbox for full details." },
              { icon: Gift, t: "Signature packaging", b: "Wrapped in our ivory keepsake box." },
              { icon: Truck, t: "Insured delivery", b: "Arrives in 3–5 business days." },
            ].map((s) => (
              <div key={s.t} className="p-5 bg-secondary/40">
                <s.icon className="h-4 w-4 text-primary" />
                <p className="mt-3 text-sm font-medium">{s.t}</p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{s.b}</p>
              </div>
            ))}
          </div>

          {/* Receipt / invoice block */}
          <div className="mt-12 border border-border p-8 text-left print:border-0" id="receipt">
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="font-display text-xl tracking-[0.2em] uppercase">{BRAND.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{STORE.addressLine1}, {STORE.addressLine2}</p>
              </div>
              <div className="text-right">
                <p className="eyebrow">Receipt</p>
                <p className="font-display text-lg mt-1">{orderId}</p>
                <p className="text-xs text-muted-foreground">{date}</p>
              </div>
            </div>
            <div className="border-t border-border pt-5 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Status</span><span className="text-primary font-medium">Confirmed</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>Complimentary · FedEx Priority</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Packaging</span><span>Signature ivory box & ribbon</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Warranty</span><span>Lifetime — {STORE.email}</span></div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 border border-border px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
            >
              <Printer className="h-3.5 w-3.5" /> Print Receipt
            </button>
            <Link
              to="/track"
              className="inline-flex items-center gap-2 bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
            >
              Track Order
            </Link>
            <Link to="/shop" className="link-underline text-[11px] uppercase tracking-[0.24em]">
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
