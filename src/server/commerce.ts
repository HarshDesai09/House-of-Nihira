/**
 * Commerce domain logic — coupons, orders, payments (Razorpay), leads, repair.
 */
import { getStore, type Order, type OrderItem, type Coupon, type BuybackRequest } from "./db";
import { getGoldRates } from "./gold";
import { env } from "./env";
import { HOME_SETTING_KEYS } from "@/data/homepage";
import { BRAND_SETTING_KEYS } from "@/data/branding";
import { getSession } from "./auth";
import {
  sendOrderConfirmation,
  sendShippingNotification,
  sendCampaign,
  notifyStore,
  sendAdminOtp,
} from "./email";

// ── Coupons (store-backed, editable from admin) ──────────────────────────────
export async function validateCoupon(
  code: string,
  subtotal: number,
): Promise<{ ok: boolean; discount: number; label?: string; error?: string }> {
  const coupons = await getStore().listCoupons();
  const c = coupons.find((x) => x.code === code.trim().toUpperCase());
  if (!c || !c.active) return { ok: false, discount: 0, error: "Invalid coupon code" };
  if (c.minOrder && subtotal < c.minOrder) {
    return {
      ok: false,
      discount: 0,
      error: `Minimum order ₹${c.minOrder.toLocaleString("en-IN")} for this code`,
    };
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
  redeemPoints?: number;
  giftCardCode?: string;
  giftMessage?: string;
  address: Record<string, string>;
  paymentMethod: "razorpay" | "upi" | "cod";
}

const GST_RATE = 0.03; // 3% on jewellery
const POINTS_PER_RUPEE = 1 / 100; // earn 1 point per ₹100 spent

/** Read all store settings into a plain key→value map. */
async function settingsMap(): Promise<Record<string, string>> {
  const list = await getStore().listSettings();
  const m: Record<string, string> = {};
  for (const s of list) m[s.key] = s.value;
  return m;
}

export async function createOrder(
  input: CreateOrderInput,
  token?: string,
): Promise<{ ok: boolean; order?: Order; razorpay?: RazorpayOrder; error?: string }> {
  if (!input.items?.length) return { ok: false, error: "Cart is empty" };

  const store = getStore();

  // Inventory enforcement — block items whose tracked stock is insufficient.
  for (const item of input.items) {
    const stock = await store.getStock(item.productId);
    if (stock !== null && stock < item.qty) {
      return {
        ok: false,
        error: `Sorry, "${item.name}" is ${stock === 0 ? "out of stock" : `down to ${stock} left`}.`,
      };
    }
  }

  const subtotal = input.items.reduce((s, i) => s + i.price * i.qty, 0);
  let discount = 0;
  if (input.couponCode) {
    const c = await validateCoupon(input.couponCode, subtotal);
    if (c.ok) discount = c.discount;
  }
  const shipping = 0; // complimentary insured shipping
  const settings = await settingsMap();
  const gstRate = settings.gst_rate ? Number(settings.gst_rate) / 100 : GST_RATE;
  const tax = Math.round((subtotal - discount) * gstRate);
  let payable = subtotal - discount + shipping + tax;

  const session = await getSession(token);

  // Loyalty points redemption (1 point = ₹1), capped at the user's balance.
  let pointsUsed = 0;
  if (input.redeemPoints && session) {
    const user = await store.getUserById(session.id);
    const avail = user?.points ?? 0;
    pointsUsed = Math.min(Math.floor(input.redeemPoints), avail, payable);
    if (pointsUsed > 0) {
      await store.addPoints(session.id, -pointsUsed);
      payable -= pointsUsed;
    }
  }

  // Gift-card redemption, capped at remaining balance and what's still payable.
  let giftUsed = 0;
  let giftCode: string | undefined;
  if (input.giftCardCode) {
    const card = await store.getGiftCard(input.giftCardCode.trim().toUpperCase());
    if (card && card.balance > 0 && card.active !== false) {
      giftUsed = Math.min(card.balance, payable);
      if (giftUsed > 0) {
        await store.setGiftCardBalance(card.code, card.balance - giftUsed);
        payable -= giftUsed;
        giftCode = card.code;
      }
    }
  }

  const total = payable;

  // Create a Razorpay order (or stub) so the client can open checkout
  const razorpay = await createRazorpayOrder(total);

  const order = await store.createOrder({
    userId: session?.id ?? null,
    items: input.items,
    subtotal,
    discount,
    shipping,
    tax,
    total,
    couponCode: input.couponCode,
    status: "pending",
    payment: {
      method: input.paymentMethod,
      reference: razorpay?.id,
      status: "created",
      pointsUsed: pointsUsed || undefined,
      giftUsed: giftUsed || undefined,
      giftCode,
    },
    address: input.address,
    giftMessage: input.giftMessage?.trim() || undefined,
  });

  // Decrement tracked inventory for ordered items
  for (const item of input.items) {
    const stock = await store.getStock(item.productId);
    if (stock !== null) await store.setStock(item.productId, Math.max(0, stock - item.qty));
  }

  // This cart converted — clear any abandoned-cart record for the buyer
  if (input.address.email) {
    try {
      await store.clearAbandonedCartByEmail(input.address.email);
    } catch {
      /* best effort */
    }
  }

  // Notify the store of the new order (fire-and-forget)
  notifyStore(`New order ${order.id} · ${inrFmt(order.total)}`, {
    Order: order.id,
    Customer: order.address.name ?? "—",
    Phone: order.address.phone ?? "—",
    Total: inrFmt(order.total),
    Payment: order.payment.method,
    Items: order.items.map((i) => `${i.name} ×${i.qty}`).join(", "),
  }).catch(() => {});

  return { ok: true, order, razorpay };
}

const inrFmt = (n: number) => "₹" + n.toLocaleString("en-IN");

export async function confirmPayment(
  orderId: string,
  reference: string,
): Promise<{ ok: boolean; order?: Order }> {
  const store = getStore();
  const order = await store.getOrder(orderId);
  if (!order) return { ok: false };
  const updated = await store.updateOrder(orderId, {
    status: "confirmed",
    payment: { ...order.payment, reference, status: "paid" },
  });
  // Award loyalty points (1 per ₹100 paid) to the customer
  if (order.userId) {
    const earned = Math.floor(order.total * POINTS_PER_RUPEE);
    if (earned > 0) await store.addPoints(order.userId, earned);
  }
  // Email the customer their confirmation once payment is captured
  if (updated) sendOrderConfirmation(updated).catch(() => {});
  return { ok: true, order: updated ?? order };
}

/** Read a customer's loyalty balance. */
export async function getMyPoints(token?: string): Promise<number> {
  const session = await getSession(token);
  if (!session) return 0;
  const user = await getStore().getUserById(session.id);
  return user?.points ?? 0;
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
export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  keyId?: string;
}

async function createRazorpayOrder(amountInr: number): Promise<RazorpayOrder> {
  const keyId = env("RAZORPAY_KEY_ID");
  const keySecret = env("RAZORPAY_KEY_SECRET");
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
export async function captureLead(
  email: string,
  source: "spin" | "newsletter" | "waitlist",
  rewardCode?: string,
  phone?: string,
) {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "Invalid email" };
  const lead = await getStore().createLead({ email, source, rewardCode, phone });
  notifyStore(`New ${source} lead`, {
    Email: email,
    Source: source,
    Reward: rewardCode ?? "—",
  }).catch(() => {});
  return { ok: true, id: lead.id };
}

// ── Inquiries (WhatsApp / product enquiries) ────────────────────────────────
export async function submitInquiry(input: {
  name: string;
  phone: string;
  email?: string;
  productId?: string;
  productName?: string;
  message?: string;
}) {
  const name = input.name?.trim();
  const phone = input.phone?.trim();
  if (!name || !phone) return { ok: false as const, error: "Name and phone are required" };
  if (!/^[+\d][\d\s-]{6,}$/.test(phone))
    return { ok: false as const, error: "Enter a valid phone number" };
  const inquiry = await getStore().createInquiry({
    name,
    phone,
    email: input.email?.trim() || undefined,
    productId: input.productId,
    productName: input.productName,
    message: input.message?.trim() || undefined,
  });
  notifyStore("New product inquiry", {
    Name: name,
    Phone: phone,
    Product: input.productName ?? "—",
  }).catch(() => {});
  return { ok: true as const, id: inquiry.id };
}

export async function adminSetInquiryStatus(
  token: string | undefined,
  id: string,
  status: "new" | "contacted" | "converted" | "closed",
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const inquiry = await getStore().updateInquiry(id, { status });
  return { ok: true as const, inquiry };
}

export async function adminSetInquiryNote(token: string | undefined, id: string, note: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const inquiry = await getStore().updateInquiry(id, { note });
  return { ok: true as const, inquiry };
}

// ── Content pages (CMS) ─────────────────────────────────────────────────────
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RESERVED_SLUGS = new Set([
  "shop",
  "cart",
  "checkout",
  "admin",
  "account",
  "wishlist",
  "confirmation",
]);

export async function adminListPages(token?: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  return { ok: true as const, pages: await getStore().listPages() };
}

export async function adminUpsertPage(
  token: string | undefined,
  input: {
    id?: string;
    slug: string;
    title: string;
    body: string;
    published?: boolean;
    seoTitle?: string;
    seoDescription?: string;
    showInFooter?: boolean;
  },
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const slug = input.slug?.trim().toLowerCase();
  const title = input.title?.trim();
  if (!slug || !SLUG_RE.test(slug))
    return { ok: false as const, error: "Invalid slug (use lowercase-words-with-dashes)" };
  if (RESERVED_SLUGS.has(slug)) return { ok: false as const, error: "That slug is reserved" };
  if (!title) return { ok: false as const, error: "Title is required" };
  const store = getStore();
  const clash = await store.getPageBySlug(slug);
  if (clash && clash.id !== input.id)
    return { ok: false as const, error: "A page with that slug already exists" };
  const data = {
    slug,
    title,
    body: input.body ?? "",
    published: input.published ?? false,
    seoTitle: input.seoTitle?.trim() || undefined,
    seoDescription: input.seoDescription?.trim() || undefined,
    showInFooter: input.showInFooter ?? false,
  };
  const page = input.id ? await store.updatePage(input.id, data) : await store.createPage(data);
  return { ok: true as const, page };
}

export async function adminDeletePage(token: string | undefined, id: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  await getStore().deletePage(id);
  return { ok: true as const };
}

/** Public: fetch a single published page by slug (for the storefront). */
export async function getPublicPage(slug: string) {
  const page = await getStore().getPageBySlug(slug);
  if (!page || !page.published) return { ok: false as const };
  return { ok: true as const, page };
}

/** Public: list published pages flagged for the footer (slug + title). */
export async function getFooterPages() {
  const pages = await getStore().listPages();
  return pages
    .filter((p) => p.published && p.showInFooter)
    .map((p) => ({ slug: p.slug, title: p.title }));
}

/** Public: all published pages (for the sitemap). */
export async function getPublishedPages() {
  const pages = await getStore().listPages();
  return pages.filter((p) => p.published).map((p) => ({ slug: p.slug, title: p.title }));
}

// ── Repair requests ────────────────────────────────────────────────────────
export async function submitRepair(input: {
  name: string;
  phone: string;
  email?: string;
  service: string;
  description: string;
  photoName?: string;
}) {
  if (!input.name?.trim() || !input.phone?.trim() || !input.description?.trim()) {
    return { ok: false, error: "Please fill in the required fields" };
  }
  const rep = await getStore().createRepair(input);
  notifyStore(`New repair request · ${input.service}`, {
    Name: input.name,
    Phone: input.phone,
    Service: input.service,
    Details: input.description,
  }).catch(() => {});
  return { ok: true, id: rep.id };
}

// ── Contact ────────────────────────────────────────────────────────────────
export async function submitContact(input: {
  name: string;
  email: string;
  phone?: string;
  message: string;
}) {
  if (!input.name?.trim() || !input.email?.trim() || !input.message?.trim()) {
    return { ok: false, error: "Please fill in all required fields" };
  }
  const msg = await getStore().createContact(input);
  notifyStore("New contact message", {
    Name: input.name,
    Email: input.email,
    Message: input.message,
  }).catch(() => {});
  return { ok: true, id: msg.id };
}

// ── Gift cards ───────────────────────────────────────────────────────────────
function giftCode(): string {
  const part = () =>
    [...crypto.getRandomValues(new Uint8Array(2))]
      .map((b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 31])
      .join("");
  return `HON-${part()}-${part()}`;
}

export async function issueGiftCard(amount: number, to?: string, message?: string) {
  if (!amount || amount < 500)
    return { ok: false as const, error: "Minimum gift card value is ₹500" };
  const card = await getStore().createGiftCard({
    code: giftCode(),
    amount,
    balance: amount,
    to,
    message,
  });
  return { ok: true as const, code: card.code, amount: card.amount };
}

export async function checkGiftCard(code: string) {
  const card = await getStore().getGiftCard(code.trim().toUpperCase());
  if (!card) return { ok: false as const, error: "Invalid gift card code" };
  if (card.active === false)
    return { ok: false as const, error: "This gift card has been deactivated" };
  if (card.balance <= 0) return { ok: false as const, error: "This gift card has no balance left" };
  return { ok: true as const, code: card.code, balance: card.balance, amount: card.amount };
}

// ── Returns ──────────────────────────────────────────────────────────────────
export async function submitReturn(input: {
  orderId: string;
  name: string;
  email?: string;
  reason: string;
  type: "return" | "exchange";
  notes?: string;
}) {
  if (!input.orderId?.trim() || !input.name?.trim() || !input.reason?.trim()) {
    return { ok: false as const, error: "Please fill in the required fields" };
  }
  const ret = await getStore().createReturn(input);
  notifyStore(`New ${input.type} request · ${input.orderId}`, {
    Order: input.orderId,
    Name: input.name,
    Reason: input.reason,
  }).catch(() => {});
  return { ok: true as const, id: ret.id };
}

// ── Reviews ──────────────────────────────────────────────────────────────────
export async function submitReview(input: {
  productId: string;
  name: string;
  rating: number;
  text: string;
}) {
  if (!input.productId || !input.name?.trim() || !input.text?.trim())
    return { ok: false as const, error: "Please complete your review" };
  const rating = Math.max(1, Math.min(5, Math.round(input.rating)));
  const rev = await getStore().createReview({
    productId: input.productId,
    name: input.name.trim(),
    rating,
    text: input.text.trim(),
  });
  return { ok: true as const, review: rev };
}

export async function listReviews(productId: string) {
  const all = await getStore().listReviews(productId);
  return all.filter((r) => !r.hidden);
}

// ── Admin ────────────────────────────────────────────────────────────────────
import { signToken, verifyToken } from "./crypto";

// The admin PIN comes from Settings → admin_pin or the ADMIN_PIN secret. There
// is deliberately no built-in fallback in production: a default written in the
// source is not a secret, so with neither set, PIN login is disabled.
const DEV_ADMIN_PIN = "dev-admin-pin";
const ENV_ADMIN_PIN = () =>
  env("ADMIN_PIN") || (env("NODE_ENV") === "production" ? "" : DEV_ADMIN_PIN);

/** Current admin PIN, or "" when none is configured (PIN login disabled). */
async function currentAdminPin(): Promise<string> {
  const s = await settingsMap();
  return s.admin_pin || ENV_ADMIN_PIN();
}

// Brute-force throttle for the shared admin PIN, persisted in the store (D1 in
// prod, file store in dev) so it survives across Workers isolates and redeploys.
// State is kept in the otps table under a reserved, non-phone key: `attempts`
// counts consecutive failures and `expiresAt` bounds the rolling window that
// both counts failures and, once the limit is hit, acts as the lockout.
const ADMIN_MAX_ATTEMPTS = 5;
const ADMIN_LOCK_MS = 15 * 60 * 1000; // 15 minutes
const ADMIN_THROTTLE_KEY = "admin-login"; // not a valid 10-digit phone → no collision

export async function adminLogin(
  pin: string,
): Promise<{ ok: boolean; token?: string; error?: string }> {
  const store = getStore();
  const now = Date.now();
  const rec = await store.getOtp(ADMIN_THROTTLE_KEY);
  // A record past its expiresAt is stale → treat as a fresh start.
  const active = rec && rec.expiresAt > now ? rec : null;

  if (active && active.attempts >= ADMIN_MAX_ATTEMPTS) {
    const mins = Math.ceil((active.expiresAt - now) / 60000);
    return { ok: false, error: `Too many attempts. Try again in ${mins} min.` };
  }

  const expectedPin = await currentAdminPin();
  if (!expectedPin) {
    return { ok: false, error: "Admin PIN login isn't configured. Set the ADMIN_PIN secret." };
  }
  if (pin !== expectedPin) {
    const attempts = (active?.attempts ?? 0) + 1;
    await store.setOtp({
      phone: ADMIN_THROTTLE_KEY,
      code: "",
      attempts,
      expiresAt: now + ADMIN_LOCK_MS,
    });
    return { ok: false, error: "Incorrect PIN" };
  }

  // Success — clear any throttle state and issue the session token.
  await store.deleteOtp(ADMIN_THROTTLE_KEY);
  const token = await signToken("admin", "admin");
  return { ok: true, token };
}

// ── Admin email login (passwordless OTP) ─────────────────────────────────────
// Emails allowed to sign in. Priority: Settings `admin_emails` > ADMIN_EMAILS
// env > default. Comma-separated. Emails aren't secret — the code is delivered
// to the inbox, so only whoever controls that inbox can complete the login.
async function adminEmailAllowlist(): Promise<string[]> {
  const s = await settingsMap();
  const raw = s.admin_emails || env("ADMIN_EMAILS") || "admin@aishara.in";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

const ADMIN_OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const ADMIN_OTP_MAX_ATTEMPTS = 5;
const adminOtpKey = (email: string) => `admin-otp:${email}`; // reserved otps-table key

function genAdminCode(): string {
  // 6-digit, cryptographically random
  const n = (globalThis.crypto.getRandomValues(new Uint32Array(1))[0] % 900000) + 100000;
  return String(n);
}

/** Email a one-time admin login code to an allow-listed address. */
export async function requestAdminOtp(email: string): Promise<{ ok: boolean; error?: string }> {
  const addr = email.trim().toLowerCase();
  if (!(await adminEmailAllowlist()).includes(addr))
    return { ok: false, error: "That email is not authorised for admin access." };
  const code = genAdminCode();
  await getStore().setOtp({
    phone: adminOtpKey(addr),
    code,
    expiresAt: Date.now() + ADMIN_OTP_TTL_MS,
    attempts: 0,
  });

  const sent = await sendAdminOtp(addr, code);
  if (!sent.ok) {
    const isProd = env("NODE_ENV") === "production";
    if (sent.reason === "not_configured") {
      // In dev the code is printed to the server console, so let the flow proceed.
      // In production this is a real misconfiguration the admin needs to fix.
      if (!isProd) return { ok: true };
      return {
        ok: false,
        error: "Email delivery isn't configured (missing RESEND_API_KEY). Use the PIN to sign in.",
      };
    }
    // A send was attempted but rejected/failed — surface why (e.g. unverified sender).
    return {
      ok: false,
      error: `Couldn't send the email${sent.error ? ` (${sent.error})` : ""}. Check RESEND_API_KEY / EMAIL_FROM, then try again.`,
    };
  }
  return { ok: true };
}

/** Verify an emailed admin code and, on success, issue an admin session token. */
export async function verifyAdminOtp(
  email: string,
  code: string,
): Promise<{ ok: boolean; token?: string; error?: string }> {
  const addr = email.trim().toLowerCase();
  if (!(await adminEmailAllowlist()).includes(addr))
    return { ok: false, error: "That email is not authorised for admin access." };
  const store = getStore();
  const key = adminOtpKey(addr);
  const rec = await store.getOtp(key);
  if (!rec) return { ok: false, error: "No code requested. Please request a new one." };
  if (rec.expiresAt < Date.now()) {
    await store.deleteOtp(key);
    return { ok: false, error: "Code expired. Please request a new one." };
  }
  if (rec.attempts >= ADMIN_OTP_MAX_ATTEMPTS) {
    await store.deleteOtp(key);
    return { ok: false, error: "Too many attempts. Please request a new code." };
  }
  if (rec.code !== code.trim()) {
    await store.setOtp({ ...rec, attempts: rec.attempts + 1 });
    return { ok: false, error: "Incorrect code." };
  }
  await store.deleteOtp(key);
  const token = await signToken("admin", "admin");
  return { ok: true, token };
}

async function requireAdmin(token?: string): Promise<boolean> {
  if (!token) return false;
  const payload = await verifyToken(token);
  return payload?.sub === "admin";
}

export async function adminData(token?: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const store = getStore();
  const [
    orders,
    users,
    leads,
    inquiries,
    repairs,
    returns,
    reviews,
    giftCards,
    customProducts,
    settingsList,
    appointments,
    stockAlerts,
    questions,
  ] = await Promise.all([
    store.listAllOrders(),
    store.listUsers(),
    store.listLeads(),
    store.listInquiries(),
    store.listRepairs(),
    store.listReturns(),
    store.listAllReviews(),
    store.listGiftCards(),
    store.listCustomProducts(),
    store.listSettings(),
    store.listAppointments(),
    store.listStockAlerts(),
    store.listAllQuestions(),
  ]);
  const buybacks = await store.listBuybacks();
  const savingsPlans = await store.listSavingsPlans();
  const abandonedCarts = (await store.listAbandonedCarts()).filter((c) => !c.recovered);
  const revenue = orders
    .filter((o) => o.payment.status === "paid")
    .reduce((s, o) => s + o.total, 0);
  const settings: Record<string, string> = {};
  for (const s of settingsList) settings[s.key] = s.value;
  const stats = {
    orders: orders.length,
    revenue,
    customers: users.length,
    leads: leads.length,
    inquiries: inquiries.length,
    newInquiries: inquiries.filter((i) => i.status === "new").length,
    repairs: repairs.length,
    pendingRepairs: repairs.filter((r) => r.status === "received").length,
    returns: returns.length,
    pendingReturns: returns.filter((r) => r.status === "requested").length,
    reviews: reviews.length,
    giftCards: giftCards.length,
    appointments: appointments.filter((a) => a.status === "requested").length,
    questions: questions.filter((q) => !q.answer).length,
    stockAlerts: stockAlerts.length,
    buybacks: buybacks.filter((b) => b.status === "requested").length,
    savings: savingsPlans.filter((p) => p.status === "enrolled").length,
    abandoned: abandonedCarts.length,
  };
  return {
    ok: true as const,
    stats,
    orders,
    users,
    leads,
    inquiries,
    repairs,
    returns,
    reviews,
    giftCards,
    customProducts,
    settings,
    appointments,
    stockAlerts,
    questions,
    buybacks,
    savingsPlans,
    abandonedCarts,
  };
}

export async function adminSetReturnStatus(
  token: string | undefined,
  returnId: string,
  status: "requested" | "approved" | "received" | "refunded" | "rejected",
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const ret = await getStore().updateReturn(returnId, status);
  return { ok: true as const, ret };
}

export async function adminSetOrderStatus(
  token: string | undefined,
  orderId: string,
  status: Order["status"],
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const order = await getStore().updateOrder(orderId, { status });
  return { ok: true as const, order };
}

export async function adminSetRepairStatus(
  token: string | undefined,
  repairId: string,
  status: "received" | "quoted" | "in-progress" | "completed",
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const repair = await getStore().updateRepair(repairId, status);
  return { ok: true as const, repair };
}

// ── Admin: coupons ───────────────────────────────────────────────────────────
export async function adminListCoupons(token?: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  return { ok: true as const, coupons: await getStore().listCoupons() };
}

export async function adminUpsertCoupon(
  token: string | undefined,
  coupon: {
    code: string;
    type: string;
    value: number;
    minOrder?: number;
    label: string;
    active: boolean;
  },
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const code = coupon.code.trim().toUpperCase();
  if (!code) return { ok: false as const, error: "Code required" };
  await getStore().upsertCoupon({ ...coupon, code, type: coupon.type as Coupon["type"] });
  return { ok: true as const, coupons: await getStore().listCoupons() };
}

export async function adminDeleteCoupon(token: string | undefined, code: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  await getStore().deleteCoupon(code);
  return { ok: true as const, coupons: await getStore().listCoupons() };
}

// ── Admin: inventory ─────────────────────────────────────────────────────────
export async function adminInventory(token?: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  return { ok: true as const, stock: await getStore().listStock() };
}

export async function adminSetStock(token: string | undefined, productId: string, stock: number) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  await getStore().setStock(productId, Math.max(0, Math.floor(stock)));
  return { ok: true as const };
}

/** Public: live stock for a product (null = unlimited / not tracked). */
export async function getProductStock(productId: string) {
  return getStore().getStock(productId);
}

// ── Product overrides (admin edits name/price/image/active) ───────────────────

/** Admin: all product overrides, keyed by productId on the client. */
export async function adminListProducts(token?: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  return { ok: true as const, overrides: await getStore().listProductOverrides() };
}

/**
 * Admin: upsert an override for one product. Pass only the fields you want to
 * change; omitted fields keep their current override (or the catalog default).
 */
const MAX_PRODUCT_IMAGES = 6;

/** Validate a product gallery: trim, drop empties, cap count + per-image size. */
function sanitizeImages(images: string[]): string[] | string {
  if (!Array.isArray(images)) return "Invalid images";
  const cleaned = images.map((s) => (typeof s === "string" ? s.trim() : "")).filter(Boolean);
  if (cleaned.length > MAX_PRODUCT_IMAGES)
    return `Please use at most ${MAX_PRODUCT_IMAGES} images per product`;
  for (const img of cleaned) {
    if (img.length > 3_000_000) return "One of the images is too large — please use a smaller file";
  }
  return cleaned;
}

export async function adminSetProduct(
  token: string | undefined,
  productId: string,
  patch: {
    name?: string;
    price?: number;
    salePrice?: number;
    image?: string;
    images?: string[];
    description?: string;
    collection?: string;
    certification?: string;
    sizes?: string[];
    weightGrams?: number;
    specs?: { label: string; value: string }[];
    active?: boolean;
    featured?: boolean;
    video?: string;
    dynamicPricing?: boolean;
    karat?: number;
    makingPct?: number;
    stoneValue?: number;
  },
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  if (!productId) return { ok: false as const, error: "Missing product" };
  const clean: {
    name?: string;
    price?: number;
    salePrice?: number;
    image?: string;
    images?: string[];
    description?: string;
    collection?: string;
    certification?: string;
    sizes?: string[];
    weightGrams?: number;
    specs?: { label: string; value: string }[];
    active?: boolean;
    featured?: boolean;
    video?: string;
    dynamicPricing?: boolean;
    karat?: number;
    makingPct?: number;
    stoneValue?: number;
  } = {};
  if (patch.name !== undefined) {
    const n = patch.name.trim();
    if (!n) return { ok: false as const, error: "Name cannot be empty" };
    clean.name = n.slice(0, 120);
  }
  if (patch.price !== undefined) {
    const p = Math.round(patch.price);
    if (!Number.isFinite(p) || p < 0)
      return { ok: false as const, error: "Price must be a positive number" };
    clean.price = p;
  }
  if (patch.salePrice !== undefined) {
    const sp = Math.round(patch.salePrice);
    if (!Number.isFinite(sp) || sp < 0)
      return { ok: false as const, error: "Sale price must be a positive number" };
    clean.salePrice = sp; // 0 clears the sale
  }
  if (patch.image !== undefined) {
    const img = patch.image.trim();
    if (img.length > 3_000_000)
      return { ok: false as const, error: "Image is too large — please use a smaller file" };
    clean.image = img;
  }
  if (patch.images !== undefined) {
    const imgs = sanitizeImages(patch.images);
    if (typeof imgs === "string") return { ok: false as const, error: imgs };
    clean.images = imgs;
    // Keep the single image in sync with the gallery's first image.
    clean.image = imgs[0] ?? "";
  }
  if (patch.description !== undefined) clean.description = patch.description.trim().slice(0, 4000);
  if (patch.collection !== undefined) clean.collection = patch.collection.trim().slice(0, 120);
  if (patch.certification !== undefined)
    clean.certification = patch.certification.trim().slice(0, 200);
  if (patch.sizes !== undefined)
    clean.sizes = patch.sizes
      .map((s) => String(s).trim())
      .filter(Boolean)
      .slice(0, 30);
  if (patch.weightGrams !== undefined) {
    const w = Number(patch.weightGrams);
    if (!Number.isFinite(w) || w < 0)
      return { ok: false as const, error: "Weight must be a positive number" };
    clean.weightGrams = w;
  }
  if (patch.specs !== undefined)
    clean.specs = patch.specs
      .map((s) => ({ label: String(s.label ?? "").trim(), value: String(s.value ?? "").trim() }))
      .filter((s) => s.label || s.value)
      .slice(0, 30);
  if (patch.active !== undefined) clean.active = !!patch.active;
  if (patch.featured !== undefined) clean.featured = !!patch.featured;
  if (patch.video !== undefined) {
    const v = patch.video.trim();
    if (v.length > 2000) return { ok: false as const, error: "Video URL is too long" };
    clean.video = v;
  }
  if (patch.dynamicPricing !== undefined) clean.dynamicPricing = !!patch.dynamicPricing;
  if (patch.karat !== undefined) {
    const k = Math.round(Number(patch.karat));
    if (![14, 18, 22, 24].includes(k))
      return { ok: false as const, error: "Karat must be 14, 18, 22 or 24" };
    clean.karat = k;
  }
  if (patch.makingPct !== undefined) {
    const m = Number(patch.makingPct);
    // Negative is allowed: it back-solves a price that sits below gold value.
    if (!Number.isFinite(m) || m < -100 || m > 1000)
      return { ok: false as const, error: "Making charge is out of range" };
    clean.makingPct = Math.round(m * 100) / 100;
  }
  if (patch.stoneValue !== undefined) {
    const sv = Math.round(Number(patch.stoneValue));
    if (!Number.isFinite(sv) || sv < 0)
      return { ok: false as const, error: "Stone value must be a positive number" };
    clean.stoneValue = sv;
  }
  await getStore().setProductOverride(productId, clean);
  // If this product is (or is becoming) dynamically priced, recompute its price
  // now from the current config + live gold rate so display and charge stay in sync.
  const merged = (await getStore().listProductOverrides()).find((o) => o.productId === productId);
  if (merged?.dynamicPricing) {
    const rates = await getGoldRates();
    const price = computeDynamicPrice(merged, rates);
    if (price != null && price !== merged.price) {
      await getStore().setProductOverride(productId, { price });
    }
  }
  return { ok: true as const, overrides: await getStore().listProductOverrides() };
}

/** Per-gram INR rate for a given karat, derived from the 24K rate by purity. */
function karatRate(rates: { k24: number }, karat: number) {
  return rates.k24 * (karat / 24);
}

/**
 * Compute a dynamically-priced product's price from its stored config and the
 * current gold rate: weight × karatRate × (1 + making%) + stone value.
 * Returns null when the config is incomplete (no weight/karat).
 */
export function computeDynamicPrice(
  cfg: { weightGrams?: number; karat?: number; makingPct?: number; stoneValue?: number },
  rates: { k24: number },
): number | null {
  const weight = cfg.weightGrams ?? 0;
  const karat = cfg.karat ?? 0;
  if (weight <= 0 || karat <= 0) return null;
  const gold = weight * karatRate(rates, karat);
  const withMaking = gold * (1 + (cfg.makingPct ?? 0) / 100);
  return Math.max(0, Math.round(withMaking + (cfg.stoneValue ?? 0)));
}

/**
 * Admin: enable gold-linked pricing on many products at once. The client sends
 * per-product config (already back-solved to preserve the current price at the
 * live rate), which we validate and store, then compute + write each price.
 */
export async function adminEnableDynamicAll(
  token: string | undefined,
  items: {
    productId: string;
    weightGrams: number;
    karat: number;
    makingPct: number;
    stoneValue: number;
  }[],
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const rates = await getGoldRates();
  const store = getStore();
  let count = 0;
  for (const it of items) {
    const karat = [14, 18, 22, 24].includes(Math.round(it.karat)) ? Math.round(it.karat) : 22;
    const cfg = {
      dynamicPricing: true,
      weightGrams: Math.max(0, Number(it.weightGrams) || 0),
      karat,
      makingPct: Math.min(1000, Math.max(-100, Number(it.makingPct) || 0)),
      stoneValue: Math.max(0, Math.round(Number(it.stoneValue) || 0)),
    };
    const price = computeDynamicPrice(cfg, rates);
    await store.setProductOverride(it.productId, price != null ? { ...cfg, price } : cfg);
    count++;
  }
  return {
    ok: true as const,
    count,
    rate: rates.k24,
    overrides: await store.listProductOverrides(),
  };
}

/** Admin: recompute prices for every dynamically-priced product from the live rate. */
export async function adminRecomputeDynamicPrices(token: string | undefined) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const store = getStore();
  const rates = await getGoldRates();
  let count = 0;
  for (const o of await store.listProductOverrides()) {
    if (!o.dynamicPricing) continue;
    const price = computeDynamicPrice(o, rates);
    if (price != null && price !== o.price) {
      await store.setProductOverride(o.productId, { price });
      count++;
    }
  }
  // Admin-created (custom) products with gold-linked pricing recompute too.
  for (const c of await store.listCustomProducts()) {
    if (!c.dynamicPricing) continue;
    const price = computeDynamicPrice(c, rates);
    if (price != null && price !== c.price) {
      await store.updateCustomProduct(c.id, { price });
      count++;
    }
  }
  // Stamp the day so the lazy auto-recompute doesn't run again today.
  await store.setSetting("dynamic_recomputed_on", istDateKey());
  return {
    ok: true as const,
    count,
    rate: rates.k24,
    overrides: await store.listProductOverrides(),
  };
}

/** Today's date in IST (YYYY-MM-DD), the once-per-day key for the auto-recompute. */
function istDateKey() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

/**
 * Recompute every dynamically-priced product from the live gold rate at most
 * once per IST day, triggered lazily by the first storefront request of the day.
 * On every other call it's a single settings read. Never throws: a price refresh
 * must never break a page load.
 */
export async function maybeDailyRecompute() {
  try {
    const store = getStore();
    const today = istDateKey();
    const last = (await store.listSettings()).find((s) => s.key === "dynamic_recomputed_on")?.value;
    if (last === today) return;
    // Claim the day up front so concurrent first-requests don't double-run.
    await store.setSetting("dynamic_recomputed_on", today);
    const overrides = await store.listProductOverrides();
    if (!overrides.some((o) => o.dynamicPricing)) return;
    const rates = await getGoldRates();
    for (const o of overrides) {
      if (!o.dynamicPricing) continue;
      const price = computeDynamicPrice(o, rates);
      if (price != null && price !== o.price) {
        await store.setProductOverride(o.productId, { price });
      }
    }
  } catch {
    /* ignore: a pricing refresh must never break a page load */
  }
}

/** Public: all product overrides, applied to the static catalog on the client. */
const isDataUri = (s?: string | null): s is string => !!s && s.startsWith("data:");

/**
 * Strip heavy base64 image data out of a product row for the bulk public
 * payload, keeping any URL images. Admin uploads store images as base64 in D1;
 * shipping them all in one response is too large to load, so we flag rows that
 * carry base64 (`hasMedia`) and let the client lazy-load the real image per
 * product via getProductMedia. URL-based images (already migrated) pass through.
 */
function stripMedia<T extends { image?: string | null; images?: string[] | null }>(o: T) {
  const hadB64 = isDataUri(o.image) || (o.images?.some(isDataUri) ?? false);
  if (!hadB64) return o as T & { hasMedia?: boolean };
  const images = o.images?.filter((s) => !isDataUri(s)) ?? undefined;
  return {
    ...o,
    image: isDataUri(o.image) ? undefined : o.image,
    images: images && images.length ? images : undefined,
    hasMedia: true,
  } as T & { hasMedia?: boolean };
}

export async function getProductOverrides() {
  // Piggyback the daily price refresh on the first visitor of the day.
  await maybeDailyRecompute();
  return (await getStore().listProductOverrides()).map(stripMedia);
}

/** Public: admin-created products to append to the catalog (active only). */
export async function getCustomProducts() {
  const all = await getStore().listCustomProducts();
  return all.filter((p) => p.active).map(stripMedia);
}

/**
 * Lazy media loader. Returns the full image data (base64 or URL) for the given
 * product ids, drawn from overrides and custom products. Called per-batch by
 * the client for products flagged `hasMedia`, so the catalog payload stays light.
 */
export async function getProductMedia(ids: string[]) {
  const want = new Set(ids);
  if (want.size === 0) return {} as Record<string, { image?: string; images?: string[] }>;
  const store = getStore();
  const [overrides, custom] = await Promise.all([
    store.listProductOverrides(),
    store.listCustomProducts(),
  ]);
  const out: Record<string, { image?: string; images?: string[] }> = {};
  for (const o of overrides) {
    if (want.has(o.productId) && (o.image || o.images?.length))
      out[o.productId] = { image: o.image, images: o.images };
  }
  for (const c of custom) {
    if (want.has(c.id) && (c.image || c.images?.length))
      out[c.id] = { image: c.image, images: c.images };
  }
  return out;
}

/**
 * Admin: store an uploaded image and return a value to save on the product.
 * With R2 configured this is a public CDN URL; otherwise it's the base64 data
 * URI unchanged (the storefront's lazy-media path keeps that out of the bulk
 * payload). Either way the caller stores whatever string comes back.
 */
export async function uploadProductImage(token: string | undefined, dataUri: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  if (typeof dataUri !== "string" || !dataUri) return { ok: false as const, error: "No image" };
  const { storeImage } = await import("./media");
  return { ok: true as const, url: await storeImage(dataUri) };
}

/** Public: settings safe to expose to the browser (analytics + store info). */
export async function getPublicSettings() {
  const s = await settingsMap();
  const pub: Record<string, string> = {
    ga4_id: s.ga4_id ?? "",
    meta_pixel_id: s.meta_pixel_id ?? "",
    gstin: s.gstin ?? "",
    price_on_request: s.price_on_request ?? "",
    store_hours: s.store_hours ?? "",
    store_address: s.store_address ?? "",
    store_phone: s.store_phone ?? "",
    store_whatsapp: s.store_whatsapp ?? "",
    store_email: s.store_email ?? "",
    festival_active: s.festival_active ?? "",
    festival_title: s.festival_title ?? "",
    festival_subtitle: s.festival_subtitle ?? "",
    festival_cta_label: s.festival_cta_label ?? "",
    festival_cta_link: s.festival_cta_link ?? "",
    festival_coupon: s.festival_coupon ?? "",
  };
  // Homepage management keys (hero text + section visibility).
  for (const k of HOME_SETTING_KEYS) pub[k] = s[k] ?? "";
  // Branding & SEO keys.
  for (const k of BRAND_SETTING_KEYS) pub[k] = s[k] ?? "";
  return pub;
}

// ── Appointments ─────────────────────────────────────────────────────────────
export async function submitAppointment(input: {
  name: string;
  phone: string;
  email?: string;
  type: "virtual" | "in-store";
  preferredDate: string;
  message?: string;
}) {
  if (!input.name?.trim() || !input.phone?.trim() || !input.preferredDate?.trim()) {
    return { ok: false as const, error: "Please fill in your name, phone and a preferred date" };
  }
  const appt = await getStore().createAppointment({
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email?.trim() || undefined,
    type: input.type === "in-store" ? "in-store" : "virtual",
    preferredDate: input.preferredDate.trim(),
    message: input.message?.trim() || undefined,
  });
  notifyStore(`New ${appt.type} appointment · ${appt.preferredDate}`, {
    Name: appt.name,
    Phone: appt.phone,
    When: appt.preferredDate,
    Type: appt.type,
  }).catch(() => {});
  return { ok: true as const, id: appt.id };
}
export async function adminSetAppointmentStatus(
  token: string | undefined,
  id: string,
  status: "requested" | "confirmed" | "completed" | "cancelled",
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const appt = await getStore().updateAppointment(id, status);
  return { ok: true as const, appt };
}

// ── Back-in-stock alerts ─────────────────────────────────────────────────────
export async function submitStockAlert(input: { productId: string; email: string }) {
  const email = input.email?.trim();
  if (!input.productId || !email || !email.includes("@"))
    return { ok: false as const, error: "Please enter a valid email" };
  await getStore().createStockAlert({ productId: input.productId, email });
  return { ok: true as const };
}

// ── Product Q&A ──────────────────────────────────────────────────────────────
export async function submitQuestion(input: { productId: string; name: string; question: string }) {
  if (!input.productId || !input.name?.trim() || !input.question?.trim())
    return { ok: false as const, error: "Please complete your question" };
  const q = await getStore().createQuestion({
    productId: input.productId,
    name: input.name.trim(),
    question: input.question.trim(),
  });
  notifyStore(`New product question`, {
    Product: input.productId,
    From: input.name,
    Question: input.question,
  }).catch(() => {});
  return { ok: true as const, question: q };
}
/** Public: answered questions for a product. */
export async function listQuestions(productId: string) {
  const all = await getStore().listQuestions(productId);
  return all.filter((q) => q.answer);
}
export async function adminAnswerQuestion(token: string | undefined, id: string, answer: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  if (!answer?.trim()) return { ok: false as const, error: "Answer cannot be empty" };
  await getStore().answerQuestion(id, answer.trim());
  return { ok: true as const, questions: await getStore().listAllQuestions() };
}
export async function adminDeleteQuestion(token: string | undefined, id: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  await getStore().deleteQuestion(id);
  return { ok: true as const, questions: await getStore().listAllQuestions() };
}

// ── Abandoned cart recovery ───────────────────────────────────────────────────
export async function saveAbandonedCart(
  token: string | undefined,
  input: { email: string; items: { name: string; qty: number; price: number }[]; total: number },
) {
  const email = input.email?.trim().toLowerCase();
  if (!email || !email.includes("@") || !input.items?.length) return { ok: false as const };
  const session = await getSession(token);
  await getStore().upsertAbandonedCart(email, {
    userId: session?.id,
    items: input.items.slice(0, 30),
    total: Math.round(input.total) || 0,
  });
  return { ok: true as const };
}
export async function adminSendCartRecovery(token: string | undefined, id: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const cart = await getStore().getAbandonedCart(id);
  if (!cart) return { ok: false as const, error: "Cart not found" };
  const list = cart.items.map((i) => `• ${i.name} ×${i.qty}`).join("\n");
  const body = `Your selections are waiting.\n\nYou left these beautiful pieces in your bag:\n\n${list}\n\nComplete your order before they're gone — we've kept them safe for you.`;
  await sendCampaign(cart.email, "You left something beautiful behind ✨", body);
  await getStore().markAbandonedCart(id, { notified: true });
  return { ok: true as const };
}

// ── Newsletter campaigns ──────────────────────────────────────────────────────
/** Admin: distinct opted-in email count, for the compose screen. */
export async function adminNewsletterAudience(token?: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const store = getStore();
  const [leads, users] = await Promise.all([store.listLeads(), store.listUsers()]);
  const emails = new Set<string>();
  for (const l of leads) if (l.email?.includes("@")) emails.add(l.email.trim().toLowerCase());
  for (const u of users) if (u.email?.includes("@")) emails.add(u.email.trim().toLowerCase());
  return { ok: true as const, count: emails.size };
}

/** Admin: send a campaign email to every opted-in subscriber + customer. */
export async function adminSendNewsletter(
  token: string | undefined,
  subject: string,
  body: string,
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  if (!subject?.trim() || !body?.trim())
    return { ok: false as const, error: "Subject and message are required" };
  const store = getStore();
  const [leads, users] = await Promise.all([store.listLeads(), store.listUsers()]);
  const emails = new Set<string>();
  for (const l of leads) if (l.email?.includes("@")) emails.add(l.email.trim().toLowerCase());
  for (const u of users) if (u.email?.includes("@")) emails.add(u.email.trim().toLowerCase());
  const list = [...emails].slice(0, 500); // safety cap per send
  await Promise.allSettled(list.map((to) => sendCampaign(to, subject.trim(), body.trim())));
  return { ok: true as const, sent: list.length };
}

// ── Gold Savings Scheme ───────────────────────────────────────────────────────
export async function enrollSavings(
  token: string | undefined,
  input: {
    name: string;
    phone: string;
    email?: string;
    monthlyAmount: number;
    tenureMonths?: number;
  },
) {
  if (!input.name?.trim() || !input.phone?.trim())
    return { ok: false as const, error: "Please share your name and phone number" };
  const amount = Math.round(input.monthlyAmount);
  if (!Number.isFinite(amount) || amount < 500)
    return { ok: false as const, error: "Minimum monthly amount is ₹500" };
  const session = await getSession(token);
  const plan = await getStore().createSavingsPlan({
    userId: session?.id,
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email?.trim() || undefined,
    monthlyAmount: amount,
    tenureMonths:
      input.tenureMonths && input.tenureMonths > 0 ? Math.round(input.tenureMonths) : 11,
  });
  notifyStore(`New Gold Savings enrolment · ₹${amount}/mo`, {
    Name: plan.name,
    Phone: plan.phone,
    Monthly: `₹${amount}`,
    Tenure: `${plan.tenureMonths} months`,
  }).catch(() => {});
  return { ok: true as const, plan };
}
export async function getMySavings(token: string | undefined) {
  const session = await getSession(token);
  if (!session) return { ok: false as const, error: "Not signed in" };
  return { ok: true as const, plan: await getStore().getSavingsPlanByUser(session.id) };
}
export async function adminSetSavingsStatus(
  token: string | undefined,
  id: string,
  status: "enrolled" | "active" | "matured" | "cancelled",
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const plan = await getStore().updateSavingsPlan(id, status);
  return { ok: true as const, plan };
}

// ── Buyback / exchange valuation ──────────────────────────────────────────────
export async function submitBuyback(input: {
  name: string;
  phone: string;
  email?: string;
  itemType: string;
  weightGrams?: number;
  purity?: string;
  intent: string;
  description?: string;
}) {
  if (!input.name?.trim() || !input.phone?.trim())
    return { ok: false as const, error: "Please share your name and phone number" };
  const bb = await getStore().createBuyback({
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email?.trim() || undefined,
    itemType: input.itemType || "gold",
    weightGrams:
      typeof input.weightGrams === "number" && input.weightGrams > 0
        ? input.weightGrams
        : undefined,
    purity: input.purity?.trim() || undefined,
    intent: input.intent === "cash" ? "cash" : "exchange",
    description: input.description?.trim() || undefined,
  });
  notifyStore(`New buyback request · ${bb.itemType}`, {
    Name: bb.name,
    Phone: bb.phone,
    Item: bb.itemType,
    Intent: bb.intent,
  }).catch(() => {});
  return { ok: true as const, id: bb.id };
}
export async function adminSetBuybackStatus(
  token: string | undefined,
  id: string,
  status: "requested" | "quoted" | "accepted" | "completed" | "declined",
  estimate?: number,
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const patch: Partial<Pick<BuybackRequest, "status" | "estimate">> = { status };
  if (estimate !== undefined) patch.estimate = Math.max(0, Math.round(estimate)) || undefined;
  const bb = await getStore().updateBuyback(id, patch);
  return { ok: true as const, buyback: bb };
}

// ── Gift registry ────────────────────────────────────────────────────────────
function registryCode(name: string) {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z]/g, "")
      .slice(0, 8) || "nihira";
  return base + "-" + Math.random().toString(36).slice(2, 6);
}

/** Create or update the signed-in customer's gift registry. */
export async function saveMyRegistry(
  token: string | undefined,
  input: {
    title: string;
    eventType: string;
    eventDate?: string;
    message?: string;
    productIds: string[];
  },
) {
  const session = await getSession(token);
  if (!session) return { ok: false as const, error: "Please sign in to create a registry" };
  if (!input.title?.trim()) return { ok: false as const, error: "Give your registry a title" };
  const store = getStore();
  const ids = [...new Set((input.productIds || []).filter(Boolean))].slice(0, 60);
  const existing = await store.getRegistryByOwner(session.id);
  if (existing) {
    // Preserve any existing reservations for items that remain
    const items = ids.map((pid) => ({
      productId: pid,
      reservedBy: existing.items.find((i) => i.productId === pid)?.reservedBy,
    }));
    const updated = await store.updateRegistry(existing.id, {
      title: input.title.trim(),
      eventType: input.eventType || "wedding",
      eventDate: input.eventDate?.trim() || undefined,
      message: input.message?.trim() || undefined,
      items,
    });
    return { ok: true as const, registry: updated };
  }
  const reg = await store.createRegistry({
    code: registryCode(session.name || "nihira"),
    ownerId: session.id,
    ownerName: session.name || "A House of Nihira customer",
    title: input.title.trim(),
    eventType: input.eventType || "wedding",
    eventDate: input.eventDate?.trim() || undefined,
    message: input.message?.trim() || undefined,
    items: ids.map((pid) => ({ productId: pid })),
  });
  return { ok: true as const, registry: reg };
}

/** The signed-in customer's own registry (for managing/sharing). */
export async function getMyRegistry(token: string | undefined) {
  const session = await getSession(token);
  if (!session) return { ok: false as const, error: "Not signed in" };
  const reg = await getStore().getRegistryByOwner(session.id);
  return { ok: true as const, registry: reg };
}

/** Public: a registry by its shareable code. */
export async function getRegistry(code: string) {
  const reg = await getStore().getRegistryByCode(code.trim());
  if (!reg) return { ok: false as const, error: "Registry not found" };
  return { ok: true as const, registry: reg };
}

/** Public: a guest marks an item as the one they're gifting. */
export async function reserveRegistryItem(code: string, productId: string, byName?: string) {
  const store = getStore();
  const reg = await store.getRegistryByCode(code.trim());
  if (!reg) return { ok: false as const, error: "Registry not found" };
  const item = reg.items.find((i) => i.productId === productId);
  if (!item) return { ok: false as const, error: "That piece isn't on this registry" };
  if (item.reservedBy)
    return { ok: false as const, error: "Someone has already claimed this piece" };
  item.reservedBy = (byName?.trim() || "A guest").slice(0, 60);
  const updated = await store.updateRegistry(reg.id, { items: reg.items });
  return { ok: true as const, registry: updated };
}

// ── Order fulfilment ──────────────────────────────────────────────────────────

export async function adminSetTracking(
  token: string | undefined,
  orderId: string,
  number: string,
  carrier?: string,
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const trimmed = number.trim();
  const tracking = trimmed
    ? {
        number: trimmed,
        carrier: carrier?.trim() || undefined,
        updatedAt: new Date().toISOString(),
      }
    : undefined;
  const order = await getStore().setOrderTracking(orderId, tracking);
  // Notify the customer their order has shipped (fire-and-forget)
  if (order && tracking) sendShippingNotification(order).catch(() => {});
  return { ok: true as const, order };
}

/** Admin: record a manual (phone/WhatsApp) order. Marked paid for COD/cash. */
export async function adminCreateOrder(
  token: string | undefined,
  input: {
    items: OrderItem[];
    address: Record<string, string>;
    paymentMethod: string;
    markPaid?: boolean;
  },
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  if (!input.items?.length) return { ok: false as const, error: "Add at least one item" };
  const res = await createOrder({
    items: input.items,
    address: input.address,
    paymentMethod: input.paymentMethod as "razorpay" | "upi" | "cod",
  });
  if (!res.ok || !res.order)
    return { ok: false as const, error: res.error ?? "Could not create order" };
  if (input.markPaid) await confirmPayment(res.order.id, "manual-" + Date.now());
  return { ok: true as const, order: res.order };
}

// ── Review moderation ──────────────────────────────────────────────────────────

export async function adminSetReviewHidden(token: string | undefined, id: string, hidden: boolean) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  await getStore().setReviewHidden(id, hidden);
  return { ok: true as const, reviews: await getStore().listAllReviews() };
}
export async function adminDeleteReview(token: string | undefined, id: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  await getStore().deleteReview(id);
  return { ok: true as const, reviews: await getStore().listAllReviews() };
}

// ── Gift-card management ────────────────────────────────────────────────────────

export async function adminSetGiftCardActive(
  token: string | undefined,
  code: string,
  active: boolean,
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  await getStore().setGiftCardActive(code, active);
  return { ok: true as const, giftCards: await getStore().listGiftCards() };
}

// ── Loyalty points ──────────────────────────────────────────────────────────────

export async function adminAdjustPoints(token: string | undefined, userId: string, delta: number) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const d = Math.round(delta);
  if (!Number.isFinite(d) || d === 0)
    return { ok: false as const, error: "Enter a non-zero amount" };
  const balance = await getStore().addPoints(userId, d);
  return { ok: true as const, balance };
}

// ── Custom products (admin-created) ──────────────────────────────────────────────

function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "product"
  );
}

export async function adminCreateProduct(
  token: string | undefined,
  input: {
    name: string;
    category: string;
    collection?: string;
    price: number;
    salePrice?: number;
    image?: string;
    images?: string[];
    description?: string;
    sku?: string;
    weightGrams?: number;
    material?: string;
    certification?: string;
    sizes?: string[];
    specs?: { label: string; value: string }[];
    video?: string;
    featured?: boolean;
    dynamicPricing?: boolean;
    karat?: number;
    makingPct?: number;
    stoneValue?: number;
    badge?: string;
    stock?: number;
  },
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const name = input.name?.trim();
  if (!name) return { ok: false as const, error: "Name is required" };
  let price = Math.round(input.price);
  if (!Number.isFinite(price) || price < 0)
    return { ok: false as const, error: "Price must be a positive number" };
  const salePrice =
    input.salePrice !== undefined ? Math.max(0, Math.round(input.salePrice)) : undefined;
  // Gallery wins if provided; otherwise fall back to the single image.
  let images: string[] | undefined;
  if (input.images !== undefined) {
    const s = sanitizeImages(input.images);
    if (typeof s === "string") return { ok: false as const, error: s };
    images = s;
  }
  if (!images && input.image && input.image.length > 3_000_000)
    return { ok: false as const, error: "Image is too large" };
  const primary = images?.[0] ?? input.image?.trim() ?? "";
  const id = "hon-" + slugify(name) + "-" + Math.random().toString(36).slice(2, 6);
  const sku =
    input.sku?.trim().toUpperCase() ||
    "HON-" +
      (input.category || "GEN").slice(0, 3).toUpperCase() +
      "-" +
      Math.floor(100 + Math.random() * 900);
  const weightGrams =
    input.weightGrams != null && Number.isFinite(input.weightGrams) && input.weightGrams > 0
      ? input.weightGrams
      : undefined;
  // Dynamic (gold-linked) pricing: when on with a weight + karat, the stored
  // price is computed from the live gold rate, same engine as catalog products.
  const dynamicPricing = !!input.dynamicPricing;
  const karat =
    input.karat != null && [14, 18, 22, 24].includes(Math.round(input.karat))
      ? Math.round(input.karat)
      : undefined;
  const makingPct = input.makingPct != null ? Number(input.makingPct) : undefined;
  const stoneValue =
    input.stoneValue != null ? Math.max(0, Math.round(input.stoneValue)) : undefined;
  if (dynamicPricing && weightGrams && karat) {
    const dyn = computeDynamicPrice(
      { weightGrams, karat, makingPct, stoneValue },
      await getGoldRates(),
    );
    if (dyn != null) price = dyn;
  }
  await getStore().createCustomProduct({
    id,
    sku,
    name,
    category: input.category || "rings",
    collection: input.collection?.trim() || "Bespoke",
    price,
    salePrice: salePrice && salePrice > 0 ? salePrice : undefined,
    image: primary,
    images: images && images.length ? images : undefined,
    description: input.description?.trim() || "",
    weightGrams,
    material: input.material?.trim() || undefined,
    certification: input.certification?.trim() || undefined,
    sizes: input.sizes?.map((s) => s.trim()).filter(Boolean),
    specs: input.specs?.filter((s) => s.label?.trim() && s.value?.trim()),
    video: input.video?.trim() || undefined,
    featured: !!input.featured,
    dynamicPricing,
    karat,
    makingPct,
    stoneValue,
    badge: input.badge?.trim() || undefined,
    active: true,
  });
  if (input.stock != null && Number.isFinite(input.stock))
    await getStore().setStock(id, Math.max(0, Math.round(input.stock)));
  return { ok: true as const, products: await getStore().listCustomProducts() };
}

export async function adminUpdateProduct(
  token: string | undefined,
  id: string,
  patch: {
    name?: string;
    category?: string;
    collection?: string;
    price?: number;
    salePrice?: number;
    image?: string;
    images?: string[];
    description?: string;
    sku?: string;
    weightGrams?: number;
    material?: string;
    certification?: string;
    sizes?: string[];
    specs?: { label: string; value: string }[];
    video?: string;
    featured?: boolean;
    dynamicPricing?: boolean;
    karat?: number;
    makingPct?: number;
    stoneValue?: number;
    badge?: string;
    stock?: number;
    active?: boolean;
  },
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const stock = patch.stock;
  const clean: Omit<typeof patch, "stock"> = {};
  if (patch.name !== undefined) {
    const n = patch.name.trim();
    if (!n) return { ok: false as const, error: "Name cannot be empty" };
    clean.name = n;
  }
  if (patch.price !== undefined) {
    const p = Math.round(patch.price);
    if (!Number.isFinite(p) || p < 0) return { ok: false as const, error: "Invalid price" };
    clean.price = p;
  }
  if (patch.salePrice !== undefined) {
    const sp = Math.round(patch.salePrice);
    if (!Number.isFinite(sp) || sp < 0) return { ok: false as const, error: "Invalid sale price" };
    clean.salePrice = sp; // 0 clears
  }
  if (patch.images !== undefined) {
    const s = sanitizeImages(patch.images);
    if (typeof s === "string") return { ok: false as const, error: s };
    clean.images = s;
    clean.image = s[0] ?? ""; // keep primary image in sync with the gallery
  } else if (patch.image !== undefined) {
    if (patch.image.length > 3_000_000) return { ok: false as const, error: "Image too large" };
    clean.image = patch.image.trim();
  }
  if (patch.category !== undefined) clean.category = patch.category;
  if (patch.collection !== undefined) clean.collection = patch.collection.trim();
  if (patch.description !== undefined) clean.description = patch.description.trim();
  if (patch.sku !== undefined && patch.sku.trim()) clean.sku = patch.sku.trim().toUpperCase(); // blank keeps the existing SKU
  if (patch.weightGrams !== undefined) {
    const w = Number(patch.weightGrams);
    clean.weightGrams = Number.isFinite(w) && w > 0 ? w : undefined; // 0/blank clears
  }
  if (patch.material !== undefined) clean.material = patch.material.trim() || undefined;
  if (patch.certification !== undefined)
    clean.certification = patch.certification.trim() || undefined;
  if (patch.sizes !== undefined) clean.sizes = patch.sizes.map((s) => s.trim()).filter(Boolean);
  if (patch.specs !== undefined)
    clean.specs = patch.specs.filter((s) => s.label?.trim() && s.value?.trim());
  if (patch.video !== undefined) clean.video = patch.video.trim() || undefined;
  if (patch.featured !== undefined) clean.featured = !!patch.featured;
  if (patch.dynamicPricing !== undefined) clean.dynamicPricing = !!patch.dynamicPricing;
  if (patch.karat !== undefined) {
    const k = Math.round(Number(patch.karat));
    clean.karat = [14, 18, 22, 24].includes(k) ? k : undefined;
  }
  if (patch.makingPct !== undefined) clean.makingPct = Number(patch.makingPct) || 0;
  if (patch.stoneValue !== undefined)
    clean.stoneValue = Math.max(0, Math.round(Number(patch.stoneValue) || 0));
  if (patch.badge !== undefined) clean.badge = patch.badge.trim() || undefined;
  if (patch.active !== undefined) clean.active = !!patch.active;
  const updated = await getStore().updateCustomProduct(id, clean);
  // When gold-linked pricing is on, recompute the price from the merged config.
  if (updated && updated.dynamicPricing && updated.weightGrams && updated.karat) {
    const dyn = computeDynamicPrice(updated, await getGoldRates());
    if (dyn != null && dyn !== updated.price)
      await getStore().updateCustomProduct(id, { price: dyn });
  }
  if (stock != null && Number.isFinite(stock))
    await getStore().setStock(id, Math.max(0, Math.round(stock)));
  return { ok: true as const, products: await getStore().listCustomProducts() };
}

export async function adminDeleteProduct(token: string | undefined, id: string) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  await getStore().deleteCustomProduct(id);
  return { ok: true as const, products: await getStore().listCustomProducts() };
}

/** Admin: bump the price of many catalog products by a percentage (via overrides). */
export async function adminBulkPrice(
  token: string | undefined,
  items: { productId: string; basePrice: number }[],
  percent: number,
  roundTo?: number,
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const factor = 1 + percent / 100;
  if (!Number.isFinite(factor)) return { ok: false as const, error: "Invalid percentage" };
  const step = Math.max(1, Math.floor(roundTo ?? 1));
  const store = getStore();
  for (const it of items) {
    const next = Math.max(0, Math.round((it.basePrice * factor) / step) * step);
    await store.setProductOverride(it.productId, { price: next });
  }
  return { ok: true as const, overrides: await store.listProductOverrides() };
}

/** Admin: set stock for many products at once. */
export async function adminBulkStock(
  token: string | undefined,
  productIds: string[],
  stock: number,
) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const s = Math.max(0, Math.floor(stock));
  const store = getStore();
  for (const id of productIds) await store.setStock(id, s);
  return { ok: true as const, stock: await store.listStock() };
}

// ── Store settings ──────────────────────────────────────────────────────────────

const SETTING_KEYS = [
  "gst_rate",
  "free_ship_threshold",
  "gold_rate_override",
  "store_hours",
  "store_address",
  "store_phone",
  "store_whatsapp",
  "store_email",
  "admin_pin",
  "admin_emails",
  "ga4_id",
  "meta_pixel_id",
  "gstin",
  "price_on_request",
  "festival_active",
  "festival_title",
  "festival_subtitle",
  "festival_cta_label",
  "festival_cta_link",
  "festival_coupon",
  "instagram_feed_url",
  ...HOME_SETTING_KEYS,
  ...BRAND_SETTING_KEYS,
] as const;

export async function adminSetSettings(token: string | undefined, values: Record<string, string>) {
  if (!(await requireAdmin(token))) return { ok: false as const, error: "Unauthorized" };
  const store = getStore();
  for (const [k, v] of Object.entries(values)) {
    if (!(SETTING_KEYS as readonly string[]).includes(k)) continue;
    if (k === "admin_pin" && v.trim() && v.trim().length < 8)
      return { ok: false as const, error: "PIN must be at least 8 characters" };
    await store.setSetting(k, v.trim());
  }
  return { ok: true as const, settings: await settingsMap() };
}

// ── Razorpay webhook ─────────────────────────────────────────────────────────
/**
 * Verifies a Razorpay webhook signature (HMAC-SHA256 of the raw body with the
 * webhook secret) and confirms the order server-side. In production, point your
 * Razorpay webhook at a Worker route that calls this. Far more robust than
 * trusting the browser's payment callback.
 */
export async function handleRazorpayWebhook(
  rawBody: string,
  signature: string,
): Promise<{ ok: boolean; error?: string }> {
  const secret = env("RAZORPAY_WEBHOOK_SECRET");
  if (!secret) return { ok: false, error: "Webhook secret not configured" };

  // HMAC-SHA256 verify
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody));
  const expected = [...new Uint8Array(sigBuf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (expected !== signature) return { ok: false, error: "Invalid signature" };

  try {
    const event = JSON.parse(rawBody);
    if (event.event === "payment.captured" || event.event === "order.paid") {
      const rzpOrderId =
        event.payload?.payment?.entity?.order_id ?? event.payload?.order?.entity?.id;
      const paymentId = event.payload?.payment?.entity?.id ?? "webhook";
      // Find our order by the stored razorpay reference
      const orders = await getStore().listAllOrders();
      const order = orders.find((o) => o.payment.reference === rzpOrderId);
      if (order) await confirmPayment(order.id, paymentId);
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Bad payload" };
  }
}
