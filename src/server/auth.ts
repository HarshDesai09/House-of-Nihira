/**
 * Authentication domain logic — server-side OTP + session tokens.
 * OTP is generated and verified on the server (never trusts the client).
 */
import { getStore } from "./db";
import { signToken, verifyToken } from "./crypto";
import { sendSms, exposeOtpInResponse, smsConfigured } from "./sms";

export const LOGIN_PAUSED_MESSAGE =
  "Account sign-in is paused for now. Please message us on WhatsApp and we'll help right away.";

/** Public auth config for the storefront (no secrets). */
export function getAuthConfig(): { loginEnabled: boolean } {
  return { loginEnabled: smsConfigured };
}

const OTP_TTL_MS = 1000 * 60 * 5; // 5 minutes
const MAX_ATTEMPTS = 5;

function genOtp(): string {
  // 4-digit, cryptographically random
  const n = (globalThis.crypto.getRandomValues(new Uint32Array(1))[0] % 9000) + 1000;
  return String(n);
}

export async function requestOtp(
  phone: string,
): Promise<{ ok: boolean; devOtp?: string; error?: string }> {
  if (!smsConfigured) return { ok: false, error: LOGIN_PAUSED_MESSAGE };
  if (!/^\d{10}$/.test(phone)) return { ok: false, error: "Invalid phone number" };
  const store = getStore();
  const code = genOtp();
  await store.setOtp({ phone, code, expiresAt: Date.now() + OTP_TTL_MS, attempts: 0 });
  const sent = await sendSms(
    phone,
    `Your House of Nihira verification code is ${code}. Valid for 5 minutes.`,
  );
  if (!sent.delivered) {
    await store.deleteOtp(phone);
    return { ok: false, error: "We couldn't send the code. Please try again in a moment." };
  }
  return { ok: true, ...(exposeOtpInResponse ? { devOtp: code } : {}) };
}

const REFERRAL_REWARD = 500; // Maison Points to referrer + new customer

function genReferralCode(): string {
  return "NIHIRA-" + Math.random().toString(36).slice(2, 7).toUpperCase();
}

export async function verifyOtp(
  phone: string,
  code: string,
  name?: string,
  refCode?: string,
): Promise<{
  ok: boolean;
  token?: string;
  user?: { id: string; name: string; phone: string };
  error?: string;
}> {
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
    // Resolve a referrer (if a valid code was supplied and isn't the new user's own)
    let referredBy: string | undefined;
    if (refCode) {
      const referrer = await store.getUserByReferralCode(refCode.trim().toUpperCase());
      if (referrer) referredBy = referrer.id;
    }
    user = await store.createUser({
      name: name?.trim() || "Valued Client",
      phone,
      referralCode: genReferralCode(),
      referredBy,
    });
    // Reward both sides once the referred customer joins
    if (referredBy) {
      await store.addPoints(referredBy, REFERRAL_REWARD);
      await store.addPoints(user.id, REFERRAL_REWARD);
    }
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

/** Maison loyalty tier from the points balance. */
export function loyaltyTier(points: number): { name: string; next?: string; toNext?: number } {
  if (points >= 5000) return { name: "Platinum" };
  if (points >= 1000) return { name: "Gold", next: "Platinum", toNext: 5000 - points };
  return { name: "Silver", next: "Gold", toNext: 1000 - points };
}

/** The signed-in customer's profile, points, tier and important dates. */
export async function getMyProfile(token: string | undefined) {
  if (!token) return { ok: false as const, error: "Not signed in" };
  const payload = await verifyToken(token);
  if (!payload) return { ok: false as const, error: "Not signed in" };
  const user = await getStore().getUserById(payload.sub);
  if (!user) return { ok: false as const, error: "Not signed in" };
  return {
    ok: true as const,
    profile: {
      name: user.name,
      email: user.email,
      phone: user.phone,
      points: user.points,
      birthday: user.birthday,
      anniversary: user.anniversary,
      tier: loyaltyTier(user.points),
    },
  };
}

/** Update the signed-in customer's profile + important dates. */
export async function updateMyProfile(
  token: string | undefined,
  patch: { name?: string; email?: string; birthday?: string; anniversary?: string },
) {
  if (!token) return { ok: false as const, error: "Not signed in" };
  const payload = await verifyToken(token);
  if (!payload) return { ok: false as const, error: "Not signed in" };
  const clean: typeof patch = {};
  if (patch.name !== undefined && patch.name.trim()) clean.name = patch.name.trim().slice(0, 80);
  if (patch.email !== undefined) clean.email = patch.email.trim() || undefined;
  if (patch.birthday !== undefined) clean.birthday = patch.birthday.trim() || undefined;
  if (patch.anniversary !== undefined) clean.anniversary = patch.anniversary.trim() || undefined;
  const user = await getStore().updateUser(payload.sub, clean);
  if (!user) return { ok: false as const, error: "Could not update" };
  return {
    ok: true as const,
    profile: {
      name: user.name,
      email: user.email,
      birthday: user.birthday,
      anniversary: user.anniversary,
      tier: loyaltyTier(user.points),
    },
  };
}

/** The signed-in customer's referral code (created on demand) + how many joined. */
export async function getMyReferral(token: string | undefined) {
  if (!token) return { ok: false as const, error: "Not signed in" };
  const payload = await verifyToken(token);
  if (!payload) return { ok: false as const, error: "Not signed in" };
  const store = getStore();
  let user = await store.getUserById(payload.sub);
  if (!user) return { ok: false as const, error: "Not signed in" };
  if (!user.referralCode) {
    user = (await store.updateUser(user.id, { referralCode: genReferralCode() })) ?? user;
  }
  const referred = (await store.listUsers()).filter((u) => u.referredBy === user!.id).length;
  return { ok: true as const, code: user.referralCode!, referred, reward: REFERRAL_REWARD };
}
