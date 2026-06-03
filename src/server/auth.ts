/**
 * Authentication domain logic — server-side OTP + session tokens.
 * OTP is generated and verified on the server (never trusts the client).
 */
import { getStore } from "./db";
import { signToken, verifyToken } from "./crypto";
import { sendSms, exposeOtpInResponse } from "./sms";

const OTP_TTL_MS = 1000 * 60 * 5; // 5 minutes
const MAX_ATTEMPTS = 5;

function genOtp(): string {
  // 4-digit, cryptographically random
  const n = (globalThis.crypto.getRandomValues(new Uint32Array(1))[0] % 9000) + 1000;
  return String(n);
}

export async function requestOtp(phone: string): Promise<{ ok: boolean; devOtp?: string; error?: string }> {
  if (!/^\d{10}$/.test(phone)) return { ok: false, error: "Invalid phone number" };
  const store = getStore();
  const code = genOtp();
  await store.setOtp({ phone, code, expiresAt: Date.now() + OTP_TTL_MS, attempts: 0 });
  await sendSms(phone, `Your House of Nihira verification code is ${code}. Valid for 5 minutes.`);
  return { ok: true, ...(exposeOtpInResponse ? { devOtp: code } : {}) };
}

export async function verifyOtp(
  phone: string,
  code: string,
  name?: string,
): Promise<{ ok: boolean; token?: string; user?: { id: string; name: string; phone: string }; error?: string }> {
  const store = getStore();
  const rec = await store.getOtp(phone);
  if (!rec) return { ok: false, error: "No OTP requested. Please try again." };
  if (rec.expiresAt < Date.now()) {
    await store.deleteOtp(phone);
    return { ok: false, error: "OTP expired. Please request a new one." };
  }
  if (rec.attempts >= MAX_ATTEMPTS) {
    await store.deleteOtp(phone);
    return { ok: false, error: "Too many attempts. Please request a new OTP." };
  }
  if (rec.code !== code.trim()) {
    await store.setOtp({ ...rec, attempts: rec.attempts + 1 });
    return { ok: false, error: "Incorrect OTP." };
  }

  // Success — consume the OTP, find or create the user
  await store.deleteOtp(phone);
  let user = await store.getUserByPhone(phone);
  if (!user) {
    user = await store.createUser({ name: name?.trim() || "Valued Client", phone });
  } else if (name && name.trim() && user.name === "Valued Client") {
    user = (await store.updateUser(user.id, { name: name.trim() })) ?? user;
  }

  const token = await signToken(user.id, user.phone);
  return { ok: true, token, user: { id: user.id, name: user.name, phone: user.phone } };
}

/** Resolve a session token back to the current user. */
export async function getSession(token: string | undefined) {
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload) return null;
  const user = await getStore().getUserById(payload.sub);
  return user ? { id: user.id, name: user.name, phone: user.phone, email: user.email } : null;
}
