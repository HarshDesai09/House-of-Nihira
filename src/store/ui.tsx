import { createContext, useCallback, useContext, useEffect, useState } from "react";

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

// ── Provider ──────────────────────────────────────────────────────────────────
export function UIProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("INR");
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(CURRENCY_KEY) as Currency | null;
    if (saved && saved in RATES) setCurrencyState(saved);

    const savedDark = localStorage.getItem(DARK_KEY);
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = savedDark ? savedDark === "1" : prefersDark;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    localStorage.setItem(CURRENCY_KEY, c);
  }, []);

  const convert = useCallback((inr: number): string => {
    if (inr <= 0) return "Price on request";
    const amount = inr * RATES[currency];
    if (currency === "INR") return "₹" + amount.toLocaleString("en-IN", { maximumFractionDigits: 0 });
    return SYMBOLS[currency] + amount.toLocaleString("en-US", { maximumFractionDigits: 0 });
  }, [currency]);

  const toggle = useCallback(() => {
    setDark((d) => {
      const next = !d;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem(DARK_KEY, next ? "1" : "0");
      return next;
    });
  }, []);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, convert }}>
      <DarkContext.Provider value={{ dark, toggle }}>
        {children}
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

export const CURRENCIES: Currency[] = ["INR", "USD", "GBP", "AED"];
