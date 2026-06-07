import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { goldRatesFn } from "@/rpc";
import { DEFAULT_THEME, applyTheme } from "@/store/themes";

// ── Currency ──────────────────────────────────────────────────────────────────
// The store is INR-only; `convert` is kept so existing price call-sites work.
interface CurrencyCtx {
  convert: (inr: number) => string;
}

const CurrencyContext = createContext<CurrencyCtx | null>(null);

// ── Live Gold Rates (per gram, INR) ───────────────────────────────────────────
export interface GoldRates {
  k24: number;
  k22: number;
  k18: number;
  silver: number;
  updatedAt: string;
  trend: "up" | "down";
  changePct: number;
  source?: "live" | "simulated";
}

// Reference rates for the first paint (SSR). The real values are fetched from
// the backend `goldRatesFn` (goldapi.io, server-side, cached) right after mount.
const BASE_RATES = { k24: 7485, k22: 6862, k18: 5614, silver: 92 };

function computeRates(): GoldRates {
  const now = new Date();
  const seed = now.getHours() * 60 + Math.floor(now.getMinutes() / 5) * 5;
  const wobble = Math.sin(seed / 30) * 0.012; // ±1.2%
  const factor = 1 + wobble;
  return {
    k24: Math.round(BASE_RATES.k24 * factor),
    k22: Math.round(BASE_RATES.k22 * factor),
    k18: Math.round(BASE_RATES.k18 * factor),
    silver: Math.round(BASE_RATES.silver * factor),
    updatedAt: now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    trend: wobble >= 0 ? "up" : "down",
    changePct: Math.abs(wobble * 100),
    source: "simulated",
  };
}

interface GoldCtx {
  rates: GoldRates;
}

const GoldContext = createContext<GoldCtx | null>(null);

// ── Provider ──────────────────────────────────────────────────────────────────
export function UIProvider({ children }: { children: React.ReactNode }) {
  const [rates, setRates] = useState<GoldRates>(() => computeRates());

  useEffect(() => {
    // Lock the storefront to the default (Ivory Maison) theme, light mode.
    document.documentElement.classList.remove("dark");
    applyTheme(DEFAULT_THEME, false);

    // Pull real gold rates from the backend (goldapi.io, server-side cached).
    const refresh = () => {
      goldRatesFn()
        .then((r) => setRates(r as GoldRates))
        .catch(() => setRates(computeRates()));
    };
    refresh();
    const interval = setInterval(refresh, 5 * 60 * 1000); // re-check every 5 min
    return () => clearInterval(interval);
  }, []);

  const convert = useCallback((inr: number): string => {
    if (inr <= 0) return "Price on request";
    return "₹" + inr.toLocaleString("en-IN", { maximumFractionDigits: 0 });
  }, []);

  return (
    <CurrencyContext.Provider value={{ convert }}>
      <GoldContext.Provider value={{ rates }}>{children}</GoldContext.Provider>
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency outside UIProvider");
  return ctx;
};

export const useGoldRates = () => {
  const ctx = useContext(GoldContext);
  if (!ctx) throw new Error("useGoldRates outside UIProvider");
  return ctx.rates;
};
