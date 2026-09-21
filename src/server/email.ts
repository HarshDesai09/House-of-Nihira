/**
 * Transactional email.
 * Prod: sends via Resend (set RESEND_API_KEY). Dev: logs to the server console.
 * Used for order confirmations (to customer) and store alerts (new lead / repair).
 */
import type { Order } from "./db";
import { env } from "./env";

const RESEND_KEY = () => env("RESEND_API_KEY");
const FROM = env("EMAIL_FROM") || "House of Nihira <orders@houseofnihira.com>";
const STORE_EMAIL = env("STORE_EMAIL") || "hello@houseofnihira.com";

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

/**
 * Result of an email send attempt.
 *  - ok: delivered to Resend successfully
 *  - reason "not_configured": no RESEND_API_KEY, so nothing was sent (dev logs to console)
 *  - reason "failed": a send was attempted but Resend rejected it or the network failed
 */
export type SendResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "failed"; error?: string };

async function send(to: string, subject: string, html: string): Promise<SendResult> {
  const key = RESEND_KEY();
  if (!key) {
    // No provider configured — log so the code is visible in dev; report it wasn't sent.
    console.log(`[EMAIL → ${to}] ${subject}`);
    return { ok: false, reason: "not_configured" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ from: FROM, to, subject, html }),
    });
    if (!res.ok) {
      // fetch does NOT throw on 4xx/5xx — inspect the status so rejects surface.
      const body = await res.text().catch(() => "");
      console.error("[email] send rejected", res.status, body);
      return { ok: false, reason: "failed", error: `Resend ${res.status}: ${body.slice(0, 180)}` };
    }
    return { ok: true };
  } catch (e) {
    console.error("[email] send failed", e);
    return { ok: false, reason: "failed", error: e instanceof Error ? e.message : String(e) };
  }
}

export async function sendOrderConfirmation(order: Order): Promise<void> {
  const to = order.address.email;
  if (!to) return;
  const rows = order.items
    .map(
      (i) =>
        `<tr><td>${i.name}${i.qty > 1 ? ` × ${i.qty}` : ""}</td><td align="right">${inr(i.price * i.qty)}</td></tr>`,
    )
    .join("");
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:auto;color:#1a1a1a">
      <h1 style="font-family:Georgia,serif;color:#1B4332">Thank you for your order</h1>
      <p>Your House of Nihira order <strong>${order.id}</strong> is confirmed and being prepared in our Secunderabad atelier.</p>
      <table width="100%" style="border-collapse:collapse;margin:16px 0">
        ${rows}
        <tr><td style="border-top:1px solid #eee;padding-top:8px">Subtotal</td><td align="right" style="border-top:1px solid #eee;padding-top:8px">${inr(order.subtotal)}</td></tr>
        ${order.discount ? `<tr><td>Discount</td><td align="right">− ${inr(order.discount)}</td></tr>` : ""}
        <tr><td>GST (3%)</td><td align="right">${inr(order.tax)}</td></tr>
        <tr><td><strong>Total</strong></td><td align="right"><strong>${inr(order.total)}</strong></td></tr>
      </table>
      <p style="color:#6b6358;font-size:13px">Free insured delivery · Lifetime warranty · ${STORE_EMAIL}</p>
    </div>`;
  await send(to, `Order Confirmed — ${order.id} · House of Nihira`, html);
}

/** Send a branded marketing campaign email to one recipient. */
export async function sendCampaign(to: string, subject: string, bodyText: string): Promise<void> {
  const paragraphs = bodyText
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px;line-height:1.6">${p.replace(/\n/g, "<br/>")}</p>`)
    .join("");
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:auto;color:#1a1a1a">
      <p style="font-family:Georgia,serif;font-size:22px;letter-spacing:2px;text-transform:uppercase;color:#1B4332">House of Nihira</p>
      <div style="font-size:15px;color:#1a1a1a">${paragraphs}</div>
      <p style="margin-top:24px"><a href="https://houseofnihira.com/collection" style="background:#1B4332;color:#fff;padding:12px 22px;text-decoration:none;font-size:12px;letter-spacing:2px;text-transform:uppercase">Shop the Collection</a></p>
      <p style="color:#6b6358;font-size:12px;margin-top:24px">House of Nihira · Secunderabad · ${STORE_EMAIL}</p>
    </div>`;
  await send(to, subject, html);
}

/** Tell the customer their order has shipped, with the tracking number. */
export async function sendShippingNotification(order: Order): Promise<void> {
  const to = order.address.email;
  if (!to || !order.tracking?.number) return;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:auto;color:#1a1a1a">
      <h1 style="font-family:Georgia,serif;color:#1B4332">Your order is on its way</h1>
      <p>Good news — your House of Nihira order <strong>${order.id}</strong> has shipped.</p>
      <p style="font-size:15px"><strong>Tracking:</strong> ${order.tracking.number}${order.tracking.carrier ? ` · ${order.tracking.carrier}` : ""}</p>
      <p>Track it any time at our <a href="https://house-of-nihira.harshds689.workers.dev/track" style="color:#B8960C">Track Order</a> page.</p>
      <p style="color:#6b6358;font-size:13px">Free insured delivery · Lifetime warranty · ${STORE_EMAIL}</p>
    </div>`;
  await send(to, `Shipped — ${order.id} · House of Nihira`, html);
}

/** Alert the store team to a new lead or repair request. */
export async function notifyStore(subject: string, lines: Record<string, string>): Promise<void> {
  const body = Object.entries(lines)
    .map(([k, v]) => `<p style="margin:4px 0"><strong>${k}:</strong> ${v}</p>`)
    .join("");
  await send(STORE_EMAIL, subject, `<div style="font-family:Inter,Arial,sans-serif">${body}</div>`);
}

/** Email a one-time admin login code (6 digits, valid 5 minutes). */
export async function sendAdminOtp(to: string, code: string): Promise<SendResult> {
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:460px;margin:auto;color:#1a1a1a">
      <p style="font-family:Georgia,serif;font-size:20px;letter-spacing:2px;text-transform:uppercase;color:#1B4332">House of Nihira</p>
      <p style="font-size:15px">Your admin sign-in code is:</p>
      <p style="font-size:34px;letter-spacing:8px;font-weight:600;color:#1B4332;margin:12px 0">${code}</p>
      <p style="color:#6b6358;font-size:13px">This code expires in 5 minutes. If you didn't request it, you can ignore this email.</p>
    </div>`;
  return send(to, `Your House of Nihira admin code: ${code}`, html);
}
