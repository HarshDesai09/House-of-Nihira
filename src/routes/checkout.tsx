/**
 * /checkout — premium checkout flow with shipping, billing, payment.
 * Mock submission: validates with Zod, then routes to /confirmation.
 */
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { Lock, ShieldCheck, Truck, Gift } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useCart, lineProduct } from "@/store/cart";
import { formatPrice } from "@/data/products";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
  head: () => ({
    meta: [
      { title: "Secure Checkout — Time Machine Kiosk" },
      { name: "description", content: "Complete your order securely." },
    ],
  }),
});

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  firstName: z.string().trim().min(1, "Required").max(60),
  lastName: z.string().trim().min(1, "Required").max(60),
  address: z.string().trim().min(3, "Required").max(180),
  city: z.string().trim().min(1, "Required").max(80),
  state: z.string().trim().min(1, "Required").max(80),
  zip: z.string().trim().min(3, "Required").max(12),
  phone: z.string().trim().min(7, "Required").max(20),
  cardName: z.string().trim().min(2, "Required").max(80),
  cardNumber: z
    .string()
    .trim()
    .regex(/^[\d\s]{12,23}$/, "Enter a valid card number"),
  expiry: z
    .string()
    .trim()
    .regex(/^(0[1-9]|1[0-2])\/(\d{2})$/, "MM/YY"),
  cvc: z
    .string()
    .trim()
    .regex(/^\d{3,4}$/, "3–4 digits"),
  promo: z.string().optional(),
});

type Form = z.infer<typeof schema>;
type Errors = Partial<Record<keyof Form, string>>;

function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [promoApplied, setPromoApplied] = useState(false);

  const shipping = 0;
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const tax = Math.round((subtotal - discount) * 0.06);
  const total = subtotal - discount + shipping + tax;

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <Header />
        <section className="pt-44 pb-28 mx-auto max-w-3xl px-6 text-center">
          <h1 className="font-display text-5xl">Your bag is empty</h1>
          <p className="mt-4 text-muted-foreground">Add a piece before checking out.</p>
          <Link
            to="/shop"
            className="mt-8 inline-block bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
          >
            Discover the Collection
          </Link>
        </section>
        <Footer />
      </main>
    );
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData) as Record<string, string>;
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      const errs: Errors = {};
      parsed.error.issues.forEach((i) => {
        const k = i.path[0] as keyof Form;
        if (!errs[k]) errs[k] = i.message;
      });
      setErrors(errs);
      setSubmitting(false);
      return;
    }
    setErrors({});
    const orderId = "TMK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    await new Promise((r) => setTimeout(r, 700));
    clear();
    navigate({ to: "/confirmation", search: { o: orderId } });
  };

  const applyPromo = () => {
    const input = document.querySelector<HTMLInputElement>('input[name="promo"]');
    if (input?.value.trim().toUpperCase() === "LUMIERE10") setPromoApplied(true);
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="pt-32 lg:pt-40 pb-20 lg:pb-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow inline-flex items-center gap-2">
            <Lock className="h-3 w-3" /> Secure Checkout
          </p>
          <h1 className="mt-4 font-display text-4xl lg:text-5xl">Checkout</h1>

          <form onSubmit={onSubmit} className="mt-10 grid lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7 space-y-12">
              <Section title="Contact">
                <Field name="email" label="Email" type="email" error={errors.email} />
                <Field name="phone" label="Phone" error={errors.phone} />
              </Section>

              <Section title="Shipping address">
                <div className="grid grid-cols-2 gap-4">
                  <Field name="firstName" label="First name" error={errors.firstName} />
                  <Field name="lastName" label="Last name" error={errors.lastName} />
                </div>
                <Field name="address" label="Address" error={errors.address} />
                <div className="grid grid-cols-3 gap-4">
                  <Field name="city" label="City" error={errors.city} />
                  <Field name="state" label="State" error={errors.state} />
                  <Field name="zip" label="ZIP" error={errors.zip} />
                </div>
              </Section>

              <Section title="Payment">
                <Field name="cardName" label="Cardholder name" error={errors.cardName} />
                <Field
                  name="cardNumber"
                  label="Card number"
                  placeholder="1234 5678 9012 3456"
                  error={errors.cardNumber}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Field
                    name="expiry"
                    label="Expiry (MM/YY)"
                    placeholder="08/27"
                    error={errors.expiry}
                  />
                  <Field name="cvc" label="CVC" placeholder="123" error={errors.cvc} />
                </div>
                <p className="text-[11px] text-muted-foreground inline-flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" /> 256-bit SSL encryption · Demo
                  checkout — no real charge.
                </p>
              </Section>
            </div>

            {/* Order summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-32 self-start bg-secondary/40 p-8">
              <p className="eyebrow">Order Summary</p>
              <ul className="mt-6 divide-y divide-border">
                {items.map((l) => {
                  const p = lineProduct(l);
                  if (!p) return null;
                  return (
                    <li key={p.id + (l.size ?? "")} className="py-4 flex gap-4">
                      <div className="relative w-16 h-20 bg-background overflow-hidden shrink-0">
                        <img
                          src={p.gallery[0]}
                          alt={p.name}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                        <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-foreground text-background text-[10px] flex items-center justify-center tabular-nums">
                          {l.qty}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-base leading-tight truncate">{p.name}</p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {p.collection}
                          {l.size ? ` · Size ${l.size}` : ""}
                        </p>
                      </div>
                      <span className="text-sm tabular-nums">{formatPrice(p.price * l.qty)}</span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 pt-6 border-t border-border">
                <div className="flex gap-2">
                  <input
                    name="promo"
                    placeholder="Promo code"
                    className="flex-1 bg-background border border-border px-4 py-3 text-sm outline-none focus:border-foreground"
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    className="px-5 text-[11px] uppercase tracking-[0.22em] border border-border hover:border-foreground transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {promoApplied && (
                  <p className="mt-2 text-xs text-primary">LUMIERE10 applied — 10% off</p>
                )}
              </div>

              <dl className="mt-6 space-y-2 text-sm">
                <Row label="Subtotal" value={formatPrice(subtotal)} />
                {promoApplied && <Row label="Discount" value={`−${formatPrice(discount)}`} />}
                <Row label="Shipping" value="Complimentary" />
                <Row label="Estimated tax" value={formatPrice(tax)} />
              </dl>
              <div className="mt-4 pt-4 border-t border-border flex justify-between text-base">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(total)}</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full bg-foreground text-background py-4 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors duration-500 disabled:opacity-60"
              >
                {submitting ? "Processing…" : `Place Order — ${formatPrice(total)}`}
              </button>

              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                {[
                  { icon: Truck, label: "Insured Shipping" },
                  { icon: Gift, label: "Signature Box" },
                  { icon: ShieldCheck, label: "Lifetime Care" },
                ].map((b) => (
                  <div key={b.label}>
                    <b.icon className="h-4 w-4 mx-auto text-primary" />
                    <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      {b.label}
                    </p>
                  </div>
                ))}
              </div>
            </aside>
          </form>
        </div>
      </section>
      <Footer />
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-2xl">{title}</h2>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function Field({
  name,
  label,
  type = "text",
  placeholder,
  error,
}: {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  error?: string;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
        {label}
      </span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete="on"
        className={`mt-2 w-full bg-background border px-4 py-3 text-sm outline-none transition-colors ${
          error ? "border-destructive" : "border-border focus:border-foreground"
        }`}
      />
      {error && <span className="mt-1 block text-xs text-destructive">{error}</span>}
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
