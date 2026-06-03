/**
 * SMS gateway abstraction.
 * Dev: logs the OTP to the server console and returns it (so the UI can show it).
 * Prod: plug in MSG91 / Twilio / Firebase using env credentials — the OTP is
 *       sent over SMS and NEVER returned to the client.
 */
const isProd = (globalThis as any).process?.env?.NODE_ENV === "production";
const MSG91_KEY = (globalThis as any).process?.env?.MSG91_AUTH_KEY;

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
  // Dev: log it
  console.log(`[SMS → +91 ${phone}] ${message}`);
  return { delivered: true };
}

/** Only expose the OTP back to the client outside production (for the demo). */
export const exposeOtpInResponse = !isProd;
