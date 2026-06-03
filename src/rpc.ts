/**
 * RPC boundary — TanStack Start server functions the frontend calls.
 *
 * Lives OUTSIDE the src/server folder so client modules may import it (the
 * import-protection plugin denies any client import of the server folder).
 * Domain logic is imported LAZILY inside each handler, so the server-only code
 * (node:fs / Cloudflare D1) never enters the client bundle — handler bodies are
 * stripped client-side and replaced by an RPC fetch.
 */
import { createServerFn } from "@tanstack/react-start";
import type { CreateOrderInput } from "@/server/commerce";

// ── Live gold rates ────────────────────────────────────────────────────────
export const goldRatesFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("@/server/gold")).getGoldRates());

// ── Auth ─────────────────────────────────────────────────────────────────
export const sendOtpFn = createServerFn({ method: "POST" })
  .inputValidator((d: { phone: string }) => d)
  .handler(async ({ data }) => (await import("@/server/auth")).requestOtp(data.phone));

export const verifyOtpFn = createServerFn({ method: "POST" })
  .inputValidator((d: { phone: string; code: string; name?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/auth")).verifyOtp(data.phone, data.code, data.name));

export const sessionFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/auth")).getSession(data.token));

// ── Commerce ───────────────────────────────────────────────────────────────
export const validateCouponFn = createServerFn({ method: "POST" })
  .inputValidator((d: { code: string; subtotal: number }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).validateCoupon(data.code, data.subtotal));

export const createOrderFn = createServerFn({ method: "POST" })
  .inputValidator((d: CreateOrderInput & { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).createOrder(data, data.token));

export const confirmPaymentFn = createServerFn({ method: "POST" })
  .inputValidator((d: { orderId: string; reference: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).confirmPayment(data.orderId, data.reference));

export const getOrderFn = createServerFn({ method: "POST" })
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).getOrder(data.id));

export const myOrdersFn = createServerFn({ method: "POST" })
  .inputValidator((d: { token?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).listMyOrders(data.token));

// ── Leads / forms ────────────────────────────────────────────────────────
export const captureLeadFn = createServerFn({ method: "POST" })
  .inputValidator((d: { email: string; source: "spin" | "newsletter" | "waitlist"; rewardCode?: string; phone?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).captureLead(data.email, data.source, data.rewardCode, data.phone));

export const submitRepairFn = createServerFn({ method: "POST" })
  .inputValidator((d: { name: string; phone: string; email?: string; service: string; description: string; photoName?: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).submitRepair(data));

export const submitContactFn = createServerFn({ method: "POST" })
  .inputValidator((d: { name: string; email: string; phone?: string; message: string }) => d)
  .handler(async ({ data }) => (await import("@/server/commerce")).submitContact(data));
