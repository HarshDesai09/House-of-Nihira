import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { goldRatesFn } from "@/rpc";
import { THEMES, DEFAULT_THEME, applyTheme, type Theme } from "@/store/themes";

// ── Currency ──────────────────────────────────────────────────────────────────
export type Currency = "INR" | "USD" | "GBP" | "AED";
const RATES: Record<Currency, number> = { INR: 1, USD: 0.012, GBP: 0.0095, AED: 0.044 };
const SYMBOLS: Record<Currency, string> = { INR: "₹", USD: "$", GBP: "£", AED: "AED " };
const CURRENCY_KEY = "tmk_currency_v1";

interface CurrencyCtx {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  convert: (usd: number) => string;
}

const CurrencyContext = createContext<CurrencyCtx | null>(null);

// ── Dark mode ─────────────────────────────────────────────────────────────────
const DARK_KEY = "tmk_dark_v1";

interface DarkCtx {
  dark: boolean;
  toggle: () => void;
}

const DarkContext = createContext<DarkCtx | null>(null);

// ── Theme ─────────────────────────────────────────────────────────────────────
const THEME_KEY = "hon_theme_v1";

interface ThemeCtx {
  theme: string;
  setTheme: (id: string) => void;
  themes: Theme[];
}

const ThemeContext = createContext<ThemeCtx | null>(null);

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
  const [currency, setCurrencyState] = useState<Currency>("INR");
  const [dark, setDark] = useState(false);
  const [theme, setThemeState] = useState<string>(DEFAULT_THEME);
  const [rates, setRates] = useState<GoldRates>(() => computeRates());

  useEffect(() => {
    const saved = localStorage.getItem(CURRENCY_KEY) as Currency | null;
    if (saved && saved in RATES) setCurrencyState(saved);

    const savedDark = localStorage.getItem(DARK_KEY);
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = savedDark ? savedDark === "1" : prefersDark;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);

    // Apply the saved theme (or default) on first load
    const savedTheme = localStorage.getItem(THEME_KEY) || DEFAULT_THEME;
    setThemeState(savedTheme);
    applyTheme(savedTheme, isDark);

    // Pull real rates from the backend (goldapi.io, server-side cached).
    // Falls back to the local simulation if the call fails.
    const refresh = () => {
      goldRatesFn()
        .then((r) => setRates(r as GoldRates))
        .catch(() => setRates(computeRates()));
    };
    refresh();
    const interval = setInterval(refresh, 5 * 60 * 1000); // re-check every 5 min
    return () => clearInterval(interval);
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    localStorage.setItem(CURRENCY_KEY, c);
  }, []);

  const convert = useCallback(
    (inr: number): string => {
      if (inr <= 0) return "Price on request";
      const amount = inr * RATES[currency];
      if (currency === "INR")
        return "₹" + amount.toLocaleString("en-IN", { maximumFractionDigits: 0 });
      return SYMBOLS[currency] + amount.toLocaleString("en-US", { maximumFractionDigits: 0 });
    },
    [currency],
  );

  const toggle = useCallback(() => {
    setDark((d) => {
      const next = !d;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem(DARK_KEY, next ? "1" : "0");
      applyTheme(localStorage.getItem(THEME_KEY) || DEFAULT_THEME, next);
      return next;
    });
  }, []);

  const setTheme = useCallback((id: string) => {
    setThemeState(id);
    localStorage.setItem(THEME_KEY, id);
    applyTheme(id, document.documentElement.classList.contains("dark"));
  }, []);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, convert }}>
      <DarkContext.Provider value={{ dark, toggle }}>
        <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
          <GoldContext.Provider value={{ rates }}>{children}</GoldContext.Provider>
        </ThemeContext.Provider>
      </DarkContext.Provider>
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency outside UIProvider");
  return ctx;
};

export const useDark = () => {
  const ctx = useContext(DarkContext);
  if (!ctx) throw new Error("useDark outside UIProvider");
  return ctx;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme outside UIProvider");
  return ctx;
};

export const useGoldRates = () => {
  const ctx = useContext(GoldContext);
  if (!ctx) throw new Error("useGoldRates outside UIProvider");
  return ctx.rates;
};

export const CURRENCIES: Currency[] = ["INR", "USD", "GBP", "AED"];
