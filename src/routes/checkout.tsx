/**
 * /checkout, real backend-wired checkout.
 * Validates address, creates the order server-side (subtotal + coupon + 3% GST),
 * creates a Razorpay order, runs payment (Razorpay widget in prod / simulated in
 * dev), confirms it on the server, then routes to /confirmation with the real id.
 */
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import {
  Lock,
  ShieldCheck,
  Truck,
  Gift,
  CreditCard,
  Smartphone,
  Banknote,
  Check,
} from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useCart, lineProduct, useGift, GIFT_WRAP_PRICE } from "@/store/cart";
import { sellingPrice } from "@/data/products";
import { usePriceOnRequest } from "@/data/priceMode";
import { EnquiryOnlyNotice } from "@/components/site/EnquiryOnlyNotice";
import { useCurrency } from "@/store/ui";
import { useAuth } from "@/store/auth";
import {
  createOrderFn,
  saveAbandonedCartFn,
  validateCouponFn,
  confirmPaymentFn,
  myPointsFn,
  checkGiftCardFn,
} from "@/rpc";
import { useEffect } from "react";
import { Sparkles, CreditCard as Gift2 } from "lucide-react";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
  head: () => ({
    meta: [
      { title: "Secure Checkout, House of Nihira" },
      {
        name: "description",
        content: "Complete your order securely with Razorpay, UPI, or Cash on Delivery.",
      },
    ],
  }),
});

const schema = z.object({
  firstName: z.string().trim().min(1, "Required").max(60),
  lastName: z.string().trim().min(1, "Required").max(60),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "10-digit mobile"),
  address: z.string().trim().min(3, "Required").max(180),
  city: z.string().trim().min(1, "Required").max(80),
  state: z.string().trim().min(1, "Required").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "6-digit PIN"),
});
type Form = z.infer<typeof schema>;
type Errors = Partial<Record<keyof Form, string>>;
type PayMethod = "razorpay" | "upi" | "cod";

const GST_RATE = 0.03;

// Razorpay is loaded from an external script at runtime, so we declare its
// (minimal) shape on the window rather than pulling in the full SDK types.
interface RazorpayOptions {
  key?: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill: { name: string; email?: string; contact: string };
  theme: { color: string };
  handler: (resp: { razorpay_payment_id: string }) => void;
  modal?: { ondismiss: () => void };
}
interface RazorpayInstance {
  open: () => void;
}
declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

import { useProductOverrides } from "@/data/overrides";

function CheckoutPage() {
  useProductOverrides();
  const { items, subtotal, clear } = useCart();
  const { giftWrap, giftNote } = useGift();
  const { convert } = useCurrency();
  const { token } = useAuth();
  const navigate = useNavigate();
  const poa = usePriceOnRequest();

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [payMethod, setPayMethod] = useState<PayMethod>("razorpay");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; label: string } | null>(
    null,
  );
  const [couponMsg, setCouponMsg] = useState("");
  const [orderError, setOrderError] = useState("");

  // Loyalty + gift card
  const [points, setPoints] = useState(0);
  const [usePoints, setUsePoints] = useState(false);
  const [giftCard, setGiftCard] = useState<{ code: string; balance: number } | null>(null);
  const [giftMsg, setGiftMsg] = useState("");

  useEffect(() => {
    if (token)
      myPointsFn({ data: { token } })
        .then((p) => setPoints(p as number))
        .catch(() => {});
  }, [token]);

  const wrapFee = giftWrap ? GIFT_WRAP_PRICE : 0;
  const goods = subtotal + wrapFee;
  const discount = coupon?.discount ?? 0;
  const tax = Math.round((goods - discount) * GST_RATE);
  const afterTax = goods - discount + tax;
  const pointsApplied = usePoints ? Math.min(points, afterTax) : 0;
  const giftApplied = giftCard ? Math.min(giftCard.balance, afterTax - pointsApplied) : 0;
  const total = afterTax - pointsApplied - giftApplied;

  if (poa) return <EnquiryOnlyNotice />;

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <Header />
        <section className="pt-44 pb-28 mx-auto max-w-3xl px-6 text-center">
          <h1 className="font-display text-5xl">Your bag is empty</h1>
          <p className="mt-4 text-muted-foreground">Add a piece before checking out.</p>
          <Link
            to="/collection"
            className="mt-8 inline-block bg-primary text-primary-foreground px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-colors"
          >
            Discover the Collection
          </Link>
        </section>
        <Footer />
      </main>
    );
  }

  const applyGiftCard = async () => {
    const input = document.querySelector<HTMLInputElement>('input[name="giftcard"]');
    const code = input?.value.trim().toUpperCase();
    if (!code) return;
    setGiftMsg("");
    const res = await checkGiftCardFn({ data: { code } });
    if (res.ok) {
      setGiftCard({ code: res.code, balance: res.balance });
      setGiftMsg("");
    } else {
      setGiftCard(null);
      setGiftMsg(res.error ?? "Invalid gift card");
    }
  };

  const applyPromo = async () => {
    const input = document.querySelector<HTMLInputElement>('input[name="promo"]');
    const code = input?.value.trim().toUpperCase();
    if (!code) return;
    setCouponMsg("");
    const res = await validateCouponFn({ data: { code, subtotal: goods } });
    if (res.ok) {
      setCoupon({ code, discount: res.discount, label: res.label ?? "Applied" });
      setCouponMsg("");
    } else {
      setCoupon(null);
      setCouponMsg(res.error ?? "Invalid code");
    }
  };

  const buildItems = () => {
    const list = items
      .map((l) => {
        const p = lineProduct(l);
        if (!p) return null;
        return {
          productId: l.id,
          name: p.name,
          sku: p.sku,
          qty: l.qty,
          size: l.size,
          engraving: l.engraving,
          price: sellingPrice(p),
        };
      })
      .filter(Boolean) as {
      productId: string;
      name: string;
      sku: string;
      qty: number;
      size?: string;
      engraving?: string;
      price: number;
    }[];
    if (giftWrap)
      list.push({
        productId: "gift-wrap",
        name: "Luxury Gift Wrapping",
        sku: "HON-GIFT",
        qty: 1,
        price: GIFT_WRAP_PRICE,
      });
    return list;
  };

  const finishOrder = (orderId: string) => {
    clear();
    navigate({ to: "/confirmation", search: { o: orderId } });
  };

  // When the shopper enters a valid email but hasn't ordered yet, snapshot the
  // cart so the store can follow up if they don't complete checkout.
  const captureAbandonedCart = (e: React.FocusEvent<HTMLFormElement>) => {
    const email = (
      e.currentTarget.elements.namedItem("email") as HTMLInputElement | null
    )?.value?.trim();
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || items.length === 0) return;
    const cartItems = items
      .map((l) => {
        const p = lineProduct(l);
        return p ? { name: p.name, qty: l.qty, price: sellingPrice(p) } : null;
      })
      .filter(Boolean) as { name: string; qty: number; price: number }[];
    saveAbandonedCartFn({
      data: { token: token ?? undefined, email, items: cartItems, total: subtotal },
    }).catch(() => {});
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setOrderError("");
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd) as Record<string, string>;
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      const errs: Errors = {};
      parsed.error.issues.forEach((i) => {
        const k = i.path[0] as keyof Form;
        if (!errs[k]) errs[k] = i.message;
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitting(true);

    try {
      const address = {
        name: `${parsed.data.firstName} ${parsed.data.lastName}`,
        email: parsed.data.email,
        phone: parsed.data.phone,
        line1: parsed.data.address,
        city: parsed.data.city,
        state: parsed.data.state,
        pincode: parsed.data.pincode,
        ...(giftNote ? { giftNote } : {}),
      };

      const res = await createOrderFn({
        data: {
          items: buildItems(),
          couponCode: coupon?.code,
          redeemPoints: usePoints ? points : undefined,
          giftCardCode: giftCard?.code,
          giftMessage: giftNote || undefined,
          address,
          paymentMethod: payMethod,
          token: token ?? undefined,
        },
      });

      if (!res.ok || !res.order) {
        setOrderError(res.error ?? "Could not place order. Please try again.");
        setSubmitting(false);
        return;
      }
      const { order, razorpay } = res;

      // Cash on Delivery, no online payment
      if (payMethod === "cod") {
        finishOrder(order.id);
        return;
      }

      // Razorpay / UPI
      if (razorpay?.keyId) {
        // Production: open the Razorpay checkout widget
        const ready = await loadRazorpay();
        if (!ready) {
          setOrderError("Could not load payment gateway.");
          setSubmitting(false);
          return;
        }
        const rzp = new window.Razorpay({
          key: razorpay.keyId,
          amount: razorpay.amount,
          currency: "INR",
          order_id: razorpay.id,
          name: "House of Nihira",
          description: `Order ${order.id}`,
          prefill: { name: address.name, email: address.email, contact: address.phone },
          theme: { color: "#1B4332" },
          handler: async (resp: { razorpay_payment_id: string }) => {
            await confirmPaymentFn({
              data: { orderId: order.id, reference: resp.razorpay_payment_id },
            });
            finishOrder(order.id);
          },
          modal: { ondismiss: () => setSubmitting(false) },
        });
        rzp.open();
        return;
      }

      // Development (no Razorpay keys): simulate a successful payment
      await new Promise((r) => setTimeout(r, 800));
      await confirmPaymentFn({
        data: { orderId: order.id, reference: "pay_DEMO" + Date.now().toString(36) },
      });
      finishOrder(order.id);
    } catch {
      setOrderError("Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  const PAY_OPTIONS: { id: PayMethod; label: string; sub: string; icon: React.ElementType }[] = [
    {
      id: "razorpay",
      label: "Card / Netbanking",
      sub: "Visa, Mastercard, Rupay, all banks",
      icon: CreditCard,
    },
    { id: "upi", label: "UPI", sub: "GPay, PhonePe, Paytm & more", icon: Smartphone },
    { id: "cod", label: "Cash on Delivery", sub: "Pay when your piece arrives", icon: Banknote },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <section className="pt-32 lg:pt-40 pb-20 lg:pb-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow-gold inline-flex items-center gap-2">
            <Lock className="h-3 w-3" /> Secure Checkout
          </p>
          <h1 className="mt-4 font-display text-4xl lg:text-5xl">Checkout</h1>

          <form
            onSubmit={onSubmit}
            onBlur={captureAbandonedCart}
            className="mt-10 grid lg:grid-cols-12 gap-12"
          >
            <div className="min-w-0 lg:col-span-7 space-y-12">
              <Section title="Contact">
                <div className="grid grid-cols-2 gap-4">
                  <Field name="firstName" label="First name" error={errors.firstName} />
                  <Field name="lastName" label="Last name" error={errors.lastName} />
                </div>
                <Field name="email" label="Email" type="email" error={errors.email} />
                <Field
                  name="phone"
                  label="Mobile number"
                  placeholder="10-digit number"
                  error={errors.phone}
                />
              </Section>

              <Section title="Shipping address">
                <Field
                  name="address"
                  label="Flat / House no., Street, Area"
                  error={errors.address}
                />
                <div className="grid grid-cols-3 gap-4">
                  <Field name="city" label="City" error={errors.city} />
                  <Field name="state" label="State" error={errors.state} />
                  <Field
                    name="pincode"
                    label="PIN code"
                    placeholder="6-digit"
                    error={errors.pincode}
                  />
                </div>
              </Section>

              <Section title="Payment method">
                <div className="space-y-3">
                  {PAY_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setPayMethod(o.id)}
                      className={`flex w-full items-center gap-4 p-4 border text-left transition-colors ${
                        payMethod === o.id
                          ? "border-primary bg-secondary/50"
                          : "border-border hover:border-muted-foreground"
                      }`}
                    >
                      <o.icon
                        className={`h-5 w-5 shrink-0 ${payMethod === o.id ? "text-primary" : "text-muted-foreground"}`}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{o.label}</p>
                        <p className="text-[11px] text-muted-foreground">{o.sub}</p>
                      </div>
                      <span
                        className={`h-4 w-4 rounded-full border flex items-center justify-center ${payMethod === o.id ? "border-primary" : "border-muted-foreground"}`}
                      >
                        {payMethod === o.id && <span className="h-2 w-2 rounded-full bg-primary" />}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground inline-flex items-center gap-2 mt-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Payments secured by Razorpay
                  · 256-bit encryption
                </p>
              </Section>
            </div>

            {/* Order summary */}
            <aside className="min-w-0 lg:col-span-5 lg:sticky lg:top-32 self-start bg-secondary/50 p-8">
              <p className="eyebrow-gold">Order Summary</p>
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
                        <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center tabular-nums">
                          {l.qty}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-base leading-tight truncate">{p.name}</p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {p.collection}
                          {l.size ? ` · Size ${l.size}` : ""}
                        </p>
                        {l.engraving && (
                          <p className="text-[11px] text-primary truncate">
                            Engraving: “{l.engraving}”
                          </p>
                        )}
                      </div>
                      <span className="text-sm tabular-nums">
                        {convert(sellingPrice(p) * l.qty)}
                      </span>
                    </li>
                  );
                })}
                {giftWrap && (
                  <li className="py-4 flex items-center gap-4">
                    <div className="w-16 h-20 bg-background flex items-center justify-center shrink-0">
                      <Gift className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-display text-base">Luxury Gift Wrapping</p>
                      <p className="text-[11px] text-muted-foreground">Ivory box & satin ribbon</p>
                    </div>
                    <span className="text-sm tabular-nums">{convert(GIFT_WRAP_PRICE)}</span>
                  </li>
                )}
              </ul>

              {/* Promo */}
              <div className="mt-6 pt-6 border-t border-border">
                <div className="flex gap-2">
                  <input
                    name="promo"
                    placeholder="Promo code (e.g. NIHIRA10)"
                    className="flex-1 bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    className="px-5 text-[11px] uppercase tracking-[0.22em] border border-border hover:border-primary transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {coupon && (
                  <p className="mt-2 text-xs text-primary inline-flex items-center gap-1">
                    <Check className="h-3.5 w-3.5" /> {coupon.code}, {coupon.label}
                  </p>
                )}
                {couponMsg && <p className="mt-2 text-xs text-destructive">{couponMsg}</p>}
              </div>

              {/* Gift card */}
              <div className="mt-4">
                <div className="flex gap-2">
                  <input
                    name="giftcard"
                    placeholder="Gift card code (HON-XXXX-XXXX)"
                    className="flex-1 bg-background border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={applyGiftCard}
                    className="px-5 text-[11px] uppercase tracking-[0.22em] border border-border hover:border-primary transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {giftCard && (
                  <p className="mt-2 text-xs text-primary inline-flex items-center gap-1">
                    <Gift2 className="h-3.5 w-3.5" /> {giftCard.code}, {convert(giftCard.balance)}{" "}
                    available
                  </p>
                )}
                {giftMsg && <p className="mt-2 text-xs text-destructive">{giftMsg}</p>}
              </div>

              {/* Loyalty points */}
              {token && points > 0 && (
                <label className="mt-4 flex items-center justify-between gap-3 cursor-pointer border border-border p-3">
                  <span className="flex items-center gap-2 text-sm">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Use {points.toLocaleString("en-IN")} Maison Points{" "}
                    <span className="text-muted-foreground">
                      (− {convert(Math.min(points, afterTax))})
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={usePoints}
                    onChange={(e) => setUsePoints(e.target.checked)}
                    className="accent-primary h-4 w-4"
                  />
                </label>
              )}

              <dl className="mt-6 space-y-2 text-sm">
                <Row label="Subtotal" value={convert(goods)} />
                {discount > 0 && <Row label="Discount" value={`− ${convert(discount)}`} />}
                <Row label="Shipping" value="Complimentary" />
                <Row label="GST (3%)" value={convert(tax)} />
                {pointsApplied > 0 && (
                  <Row label="Maison Points" value={`− ${convert(pointsApplied)}`} />
                )}
                {giftApplied > 0 && <Row label="Gift Card" value={`− ${convert(giftApplied)}`} />}
              </dl>
              <div className="mt-4 pt-4 border-t border-border flex justify-between text-base">
                <span>Total</span>
                <span className="tabular-nums text-primary font-medium">{convert(total)}</span>
              </div>

              {orderError && <p className="mt-4 text-xs text-destructive">{orderError}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full bg-primary text-primary-foreground py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity duration-300 disabled:opacity-60"
              >
                {submitting
                  ? "Processing…"
                  : payMethod === "cod"
                    ? `Place Order, ${convert(total)}`
                    : `Pay ${convert(total)}`}
              </button>

              {!token && (
                <p className="mt-3 text-[11px] text-center text-muted-foreground">
                  <Link to="/login" className="underline underline-offset-2 hover:text-foreground">
                    Login
                  </Link>{" "}
                  to save this order to your account
                </p>
              )}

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
        className={`mt-2 w-full bg-background border px-4 py-3 text-sm outline-none transition-colors ${error ? "border-destructive" : "border-border focus:border-primary"}`}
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
