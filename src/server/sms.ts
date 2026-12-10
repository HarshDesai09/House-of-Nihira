/**
 * SMS gateway abstraction.
 * Dev: logs the OTP to the server console and returns it (so the UI can show it).
 * Prod: plug in MSG91 / Twilio / Firebase using env credentials — the OTP is
 *       sent over SMS and NEVER returned to the client.
 */
import { env } from "./env";

const isProd = env("NODE_ENV") === "production";
const MSG91_KEY = env("MSG91_AUTH_KEY");

/**
 * Whether customers can sign in. Login codes go out by SMS, so in production
 * login is only available once an SMS gateway key is configured. In dev the
 * code is shown on screen instead.
 */
export const smsConfigured = !isProd || !!MSG91_KEY;

export async function sendSms(phone: string, message: string): Promise<{ delivered: boolean }> {
  if (isProd && MSG91_KEY) {
    // Production: send via MSG91 (example). Replace with your gateway of choice.
    try {
      await fetch("https://control.msg91.com/api/v5/flow/", {
        method: "POST",
        headers: { "Content-Type": "application/json", authkey: MSG91_KEY },
        body: JSON.stringify({ mobiles: `91${phone}`, message }),
      });
      return { delivered: true };
    } catch {
      return { delivered: false };
    }
  }
  // Production without a gateway: nothing can be delivered. Don't log the
  // message either, since it contains a live login code.
  if (isProd) return { delivered: false };
  // Dev: log it
  console.log(`[SMS → +91 ${phone}] ${message}`);
  return { delivered: true };
}

/** Only expose the OTP back to the client outside production (for the demo). */
export const exposeOtpInResponse = !isProd;
