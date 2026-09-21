import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Package, Truck, CheckCircle, MapPin, Search } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getOrderFn } from "@/rpc";
import { deliveryWindow } from "@/config/businessConfig";

export const Route = createFileRoute("/track")({
  component: TrackPage,
  head: () => ({
    meta: [
      { title: "Track Your Order, House of Nihira" },
      { name: "description", content: "Enter your order number to see your delivery status." },
    ],
  }),
});

type OrderStatus = "processing" | "crafting" | "shipped" | "delivered";

interface OrderStep {
  id: OrderStatus;
  label: string;
  icon: React.ElementType;
  description: string;
}

const STEPS: OrderStep[] = [
  {
    id: "processing",
    label: "Order Confirmed",
    icon: CheckCircle,
    description: "Your order has been received and payment confirmed.",
  },
  {
    id: "crafting",
    label: "In the Atelier",
    icon: Package,
    description: "Our jeweler is preparing and inspecting your piece.",
  },
  {
    id: "shipped",
    label: "Shipped",
    icon: Truck,
    description: "Your piece is on its way, fully insured and tracked.",
  },
  {
    id: "delivered",
    label: "Delivered",
    icon: MapPin,
    description: "Your order has been delivered. Enjoy your piece.",
  },
];

interface TrackResult {
  status: OrderStatus;
  eta: string;
  carrier: string;
  tracking: string;
}

// Map a real backend order status to the timeline status.
function mapStatus(s: string): OrderStatus {
  if (s === "shipped") return "shipped";
  if (s === "delivered") return "delivered";
  if (s === "crafting") return "crafting";
  return "processing"; // pending / confirmed / cancelled
}

// Fallback for demo order numbers not in the database.
function mockLookup(orderNo: string): TrackResult | null {
  if (!orderNo.trim() || orderNo.length < 5) return null;
  const hash = orderNo.split("").reduce((s, c) => s + c.charCodeAt(0), 0);
  const statuses: OrderStatus[] = ["processing", "crafting", "shipped", "delivered"];
  const status = statuses[hash % 4];
  return {
    status,
    eta: status === "delivered" ? "Delivered" : `Est. ${deliveryWindow}`,
    carrier: "FedEx Priority",
    tracking: "7489" + Math.abs(hash).toString().slice(0, 8),
  };
}

function TrackPage() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<TrackResult | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = input.trim();
    setSearched(true);
    // Try the real order first
    try {
      const order = await getOrderFn({ data: { id } });
      if (order) {
        const st = mapStatus(order.status);
        setResult({
          status: st,
          eta: st === "delivered" ? "Delivered" : `Est. ${deliveryWindow}`,
          // Prefer the real tracking number/carrier set by the store team
          carrier:
            order.tracking?.carrier ||
            (order.payment?.method === "cod" ? "Cash on Delivery" : "FedEx Priority · Insured"),
          tracking: order.tracking?.number || order.payment?.reference || order.id,
        });
        return;
      }
    } catch {
      /* fall through to demo lookup */
    }
    // Fallback for sample order numbers
    setResult(mockLookup(id));
  };

  const currentIndex = result ? STEPS.findIndex((s) => s.id === result.status) : -1;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-14 border-b border-border">
        <div className="mx-auto max-w-2xl px-6 lg:px-10">
          <p className="eyebrow">Delivery</p>
          <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl text-balance">
            Track your order.
          </h1>
          <p className="mt-7 text-base text-muted-foreground leading-relaxed">
            Enter your order number from your confirmation email.
          </p>

          <form onSubmit={handleSubmit} className="mt-10 flex gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. TMK-2024-00123"
              className="flex-1 min-w-0 bg-background border border-border px-5 py-4 text-sm outline-none focus:border-foreground"
            />
            <button
              type="submit"
              className="bg-foreground text-background px-6 py-4 hover:bg-primary transition-colors duration-500 flex items-center gap-2 text-[11px] uppercase tracking-[0.24em]"
            >
              <Search className="h-4 w-4" />
              Track
            </button>
          </form>
        </div>
      </section>

      {searched && (
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-2xl px-6 lg:px-10">
            {!result ? (
              <div className="text-center py-12">
                <p className="font-display text-2xl">Order not found</p>
                <p className="mt-3 text-muted-foreground text-sm">
                  Double-check your order number or contact us at{" "}
                  <a href="tel:+918125336696" className="underline underline-offset-4">
                    +91 81253 36696
                  </a>
                  .
                </p>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <p className="eyebrow">Order {input}</p>
                    <h2 className="mt-2 font-display text-3xl">
                      {result.status === "delivered" ? "Delivered" : "On its way"}
                    </h2>
                    <p className="mt-1 text-muted-foreground text-sm">
                      {result.eta} · {result.carrier}
                    </p>
                  </div>
                  <div
                    className={`px-4 py-2 text-[10px] uppercase tracking-[0.24em] ${result.status === "delivered" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}
                  >
                    {STEPS.find((s) => s.id === result.status)?.label}
                  </div>
                </div>

                {/* Timeline */}
                <div className="relative">
                  <div className="absolute left-5 top-5 bottom-5 w-px bg-border" />
                  <div className="space-y-8">
                    {STEPS.map((step, i) => {
                      const done = i <= currentIndex;
                      const active = i === currentIndex;
                      return (
                        <div key={step.id} className="flex gap-6 items-start">
                          <div
                            className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${done ? "bg-primary border-primary text-primary-foreground" : "bg-background border-border text-muted-foreground"}`}
                          >
                            <step.icon className="h-4 w-4" />
                          </div>
                          <div className="pt-2">
                            <p
                              className={`text-sm font-medium ${active ? "text-primary" : done ? "text-foreground" : "text-muted-foreground"}`}
                            >
                              {step.label}
                            </p>
                            {done && (
                              <p className="mt-1 text-xs text-muted-foreground">
                                {step.description}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {result.status === "shipped" && (
                  <div className="mt-8 bg-secondary/40 p-5">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-1">
                      Carrier Tracking
                    </p>
                    <p className="font-display text-xl">
                      {result.carrier} · {result.tracking}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {!searched && (
        <section className="py-16">
          <div className="mx-auto max-w-2xl px-6 lg:px-10">
            <p className="eyebrow mb-6">Questions?</p>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Orders ship within 1–2 business days. Custom pieces take 4–6 weeks. All shipments are
              fully insured and require a signature on delivery. Call us at{" "}
              <a
                href="tel:+918125336696"
                className="underline underline-offset-4 hover:text-foreground transition-colors"
              >
                +91 81253 36696
              </a>{" "}
              with any questions.
            </p>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
