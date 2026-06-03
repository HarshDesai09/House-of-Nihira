/**
 * Commerce domain logic — coupons, orders, payments (Razorpay), leads, repair.
 */
import { getStore, type Order, type OrderItem } from "./db";
import { getSession } from "./auth";

// ── Coupons ────────────────────────────────────────────────────────────────
interface Coupon { type: "percent" | "flat" | "shipping" | "wrap"; value: number; minOrder?: number; label: string }

const COUPONS: Record<string, Coupon> = {
  NIHIRA10: { type: "percent", value: 10, label: "10% off" },
  NIHIRA5: { type: "percent", value: 5, label: "5% off" },
  NIHIRA2000: { type: "flat", value: 2000, minOrder: 20000, label: "₹2,000 off" },
  NIHIRA5000: { type: "flat", value: 5000, minOrder: 50000, label: "₹5,000 off" },
  SHIPFREE: { type: "shipping", value: 0, label: "Free shipping" },
  WRAPFREE: { type: "wrap", value: 0, label: "Free gift wrap" },
};

export function validateCoupon(code: string, subtotal: number): { ok: boolean; discount: number; label?: string; error?: string } {
  const c = COUPONS[code.trim().toUpperCase()];
  if (!c) return { ok: false, discount: 0, error: "Invalid coupon code" };
  if (c.minOrder && subtotal < c.minOrder) {
    return { ok: false, discount: 0, error: `Minimum order ₹${c.minOrder.toLocaleString("en-IN")} for this code` };
  }
  let discount = 0;
  if (c.type === "percent") discount = Math.round(subtotal * (c.value / 100));
  if (c.type === "flat") discount = c.value;
  return { ok: true, discount, label: c.label };
}

// ── Orders ─────────────────────────────────────────────────────────────────
export interface CreateOrderInput {
  items: OrderItem[];
  couponCode?: string;
  address: Record<string, string>;
  paymentMethod: "razorpay" | "upi" | "cod";
}

const GST_RATE = 0.03; // 3% on jewellery

export async function createOrder(input: CreateOrderInput, token?: string): Promise<{ ok: boolean; order?: Order; razorpay?: RazorpayOrder; error?: string }> {
  if (!input.items?.length) return { ok: false, error: "Cart is empty" };

  const subtotal = input.items.reduce((s, i) => s + i.price * i.qty, 0);
  let discount = 0;
  if (input.couponCode) {
    const c = validateCoupon(input.couponCode, subtotal);
    if (c.ok) discount = c.discount;
  }
  const shipping = 0; // complimentary insured shipping
  const tax = Math.round((subtotal - discount) * GST_RATE);
  const total = subtotal - discount + shipping + tax;

  const session = await getSession(token);

  // Create a Razorpay order (or stub) so the client can open checkout
  const razorpay = await createRazorpayOrder(total);

  const order = await getStore().createOrder({
    userId: session?.id ?? null,
    items: input.items,
    subtotal, discount, shipping, tax, total,
    couponCode: input.couponCode,
    status: "pending",
    payment: { method: input.paymentMethod, reference: razorpay?.id, status: "created" },
    address: input.address,
  });

  return { ok: true, order, razorpay };
}

export async function confirmPayment(orderId: string, reference: string): Promise<{ ok: boolean; order?: Order }> {
  const store = getStore();
  const order = await store.getOrder(orderId);
  if (!order) return { ok: false };
  const updated = await store.updateOrder(orderId, {
    status: "confirmed",
    payment: { ...order.payment, reference, status: "paid" },
  });
  return { ok: true, order: updated ?? order };
}

export async function getOrder(id: string) {
  return getStore().getOrder(id);
}

export async function listMyOrders(token?: string) {
  const session = await getSession(token);
  if (!session) return [];
  return getStore().listOrdersByUser(session.id);
}

// ── Razorpay ─────────────────────────────────────────────────────────────
export interface RazorpayOrder { id: string; amount: number; currency: string; keyId?: string }

async function createRazorpayOrder(amountInr: number): Promise<RazorpayOrder> {
  const keyId = (globalThis as any).process?.env?.RAZORPAY_KEY_ID;
  const keySecret = (globalThis as any).process?.env?.RAZORPAY_KEY_SECRET;
  const amount = amountInr * 100; // paise

  if (keyId && keySecret) {
    // Production: real Razorpay order
    const auth = btoa(`${keyId}:${keySecret}`);
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
      body: JSON.stringify({ amount, currency: "INR", receipt: `rcpt_${Date.now()}` }),
    });
    const data = (await res.json()) as { id: string };
    return { id: data.id, amount, currency: "INR", keyId };
  }
  // Dev stub — mimics a Razorpay order id so the flow is testable end to end
  return { id: "order_DEMO" + Date.now().toString(36).toUpperCase(), amount, currency: "INR" };
}

// ── Leads (spin-to-win / newsletter) ──────────────────────────────────────
export async function captureLead(email: string, source: "spin" | "newsletter" | "waitlist", rewardCode?: string, phone?: string) {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "Invalid email" };
  const lead = await getStore().createLead({ email, source, rewardCode, phone });
  return { ok: true, id: lead.id };
}

// ── Repair requests ────────────────────────────────────────────────────────
export async function submitRepair(input: { name: string; phone: string; email?: string; service: string; description: string; photoName?: string }) {
  if (!input.name?.trim() || !input.phone?.trim() || !input.description?.trim()) {
    return { ok: false, error: "Please fill in the required fields" };
  }
  const rep = await getStore().createRepair(input);
  return { ok: true, id: rep.id };
}

// ── Contact ────────────────────────────────────────────────────────────────
export async function submitContact(input: { name: string; email: string; phone?: string; message: string }) {
  if (!input.name?.trim() || !input.email?.trim() || !input.message?.trim()) {
    return { ok: false, error: "Please fill in all required fields" };
  }
  const msg = await getStore().createContact(input);
  return { ok: true, id: msg.id };
}
