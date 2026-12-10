/**
 * Stateless session tokens, signed with HMAC-SHA256 via Web Crypto.
 * Works identically in Node (vite dev) and Cloudflare Workers.
 * Format:  base64url(payloadJson) + "." + base64url(hmac)
 */

import { env } from "./env";

const IS_PROD = env("NODE_ENV") === "production";
const RAW_SECRET = env("SESSION_SECRET") || "";
// Session tokens (including admin sessions) are only as strong as this key.
// In production refuse to sign or accept tokens with a missing or short
// secret rather than fall back to a value anyone can read in the source.
const MIN_SECRET_LENGTH = 32;
const SECRET_OK = !IS_PROD || RAW_SECRET.length >= MIN_SECRET_LENGTH;
const SECRET = RAW_SECRET || "hon-dev-secret-change-in-production";
if (!SECRET_OK) {
  console.error(
    `SESSION_SECRET is missing or shorter than ${MIN_SECRET_LENGTH} characters; logins are disabled until it is set.`,
  );
}
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export interface TokenPayload {
  sub: string; // user id
  phone: string;
  exp: number; // epoch ms
}

function b64urlEncode(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlDecode(str: string): Uint8Array {
  const pad = str.length % 4 ? "=".repeat(4 - (str.length % 4)) : "";
  const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/") + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function hmac(data: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return new Uint8Array(sig);
}

export async function signToken(sub: string, phone: string): Promise<string> {
  if (!SECRET_OK) throw new Error("Sign-in is temporarily unavailable. Please try again later.");
  const payload: TokenPayload = { sub, phone, exp: Date.now() + TOKEN_TTL_MS };
  const payloadB64 = b64urlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = b64urlEncode(await hmac(payloadB64));
  return `${payloadB64}.${sig}`;
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
  if (!SECRET_OK) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;
  const expected = b64urlEncode(await hmac(payloadB64));
  // constant-time-ish compare
  if (expected.length !== sig.length) return null;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  if (diff !== 0) return null;
  try {
    const payload = JSON.parse(new TextDecoder().decode(b64urlDecode(payloadB64))) as TokenPayload;
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
