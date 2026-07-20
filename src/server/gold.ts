/**
 * Live gold & silver rates (INR per gram).
 *
 * Production: fetches from goldapi.io on the SERVER (key stays secret), cached
 * for 10 minutes so we never hammer the API. Set GOLDAPI_KEY to go live.
 * Without a key (or on API failure) it returns realistic simulated rates, so
 * the UI always works.
 *
 * goldapi.io returns per-gram prices per karat directly:
 *   GET https://www.goldapi.io/api/XAU/INR   → price_gram_24k / 22k / 18k, chp
 *   GET https://www.goldapi.io/api/XAG/INR   → silver per gram
 */

import { env } from "./env";

export interface GoldRatesData {
  k24: number;
  k22: number;
  k18: number;
  silver: number;
  updatedAt: string;
  trend: "up" | "down";
  changePct: number;
  source: "live" | "simulated";
}

/** Relevant fields of a goldapi.io per-gram response (XAU/INR or XAG/INR). */
interface GoldApiResponse {
  price_gram_24k?: number;
  price_gram_22k?: number;
  price_gram_18k?: number;
  chp?: number;
}

const BASE_RATES = { k24: 7485, k22: 6862, k18: 5614, silver: 92 };
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const GOLDAPI_KEY = () => env("GOLDAPI_KEY");

let cache: { data: GoldRatesData; at: number } | null = null;

function nowTime() {
  return new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

/** Realistic intraday simulation used in dev / as a fallback. */
function simulate(): GoldRatesData {
  const now = new Date();
  const seed = now.getHours() * 60 + Math.floor(now.getMinutes() / 5) * 5;
  const wobble = Math.sin(seed / 30) * 0.012; // ±1.2%
  const f = 1 + wobble;
  return {
    k24: Math.round(BASE_RATES.k24 * f),
    k22: Math.round(BASE_RATES.k22 * f),
    k18: Math.round(BASE_RATES.k18 * f),
    silver: Math.round(BASE_RATES.silver * f),
    updatedAt: nowTime(),
    trend: wobble >= 0 ? "up" : "down",
    changePct: Math.abs(wobble * 100),
    source: "simulated",
  };
}

/** Build a full rate set from a single admin-set 24k rate (per gram). */
function fromOverride(k24: number): GoldRatesData {
  return {
    k24,
    k22: Math.round(k24 * 0.9167),
    k18: Math.round(k24 * 0.75),
    silver: BASE_RATES.silver,
    updatedAt: nowTime(),
    trend: "up",
    changePct: 0,
    source: "live",
  };
}

export async function getGoldRates(): Promise<GoldRatesData> {
  // An admin-set override (Settings → gold rate) always wins.
  try {
    const { getStore } = await import("./db");
    const ov = (await getStore().listSettings()).find((s) => s.key === "gold_rate_override")?.value;
    const n = ov ? Number(ov) : NaN;
    if (Number.isFinite(n) && n > 0) return fromOverride(Math.round(n));
  } catch {
    /* store unavailable → fall through to live/simulated */
  }

  // Serve from cache if fresh
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.data;

  const key = GOLDAPI_KEY();
  if (!key) {
    const data = simulate();
    cache = { data, at: Date.now() };
    return data;
  }

  try {
    const headers = { "x-access-token": key, "Content-Type": "application/json" };
    const [gold, silver] = await Promise.all([
      fetch("https://www.goldapi.io/api/XAU/INR", { headers }).then(
        (r) => r.json() as Promise<GoldApiResponse>,
      ),
      fetch("https://www.goldapi.io/api/XAG/INR", { headers }).then(
        (r) => r.json() as Promise<GoldApiResponse>,
      ),
    ]);

    if (!gold?.price_gram_24k) throw new Error("bad response");

    const data: GoldRatesData = {
      k24: Math.round(gold.price_gram_24k),
      k22: Math.round(gold.price_gram_22k ?? gold.price_gram_24k * 0.9167),
      k18: Math.round(gold.price_gram_18k ?? gold.price_gram_24k * 0.75),
      silver: Math.round(silver?.price_gram_24k ?? BASE_RATES.silver),
      updatedAt: nowTime(),
      trend: (gold.chp ?? 0) >= 0 ? "up" : "down",
      changePct: Math.abs(gold.chp ?? 0),
      source: "live",
    };
    cache = { data, at: Date.now() };
    return data;
  } catch {
    // API down / quota exceeded → graceful fallback (cached briefly)
    const data = simulate();
    cache = { data, at: Date.now() };
    return data;
  }
}
