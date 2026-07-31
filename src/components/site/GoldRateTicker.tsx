import { useGoldRates } from "@/store/ui";

/**
 * Today's gold rate — a quiet Indian provenance signal, not a market ticker.
 * Deliberately omits the intraday trend %, the up/down arrow, the pulsing
 * "live" blink and the clock: those read as a commodities desk and signal
 * volatility, which cuts against the maison's "quiet confidence, never
 * urgency" principle. The day's reference rate is stated calmly, on brand
 * champagne, and left to reassure rather than to pressure.
 */
export function GoldRateTicker() {
  const rates = useGoldRates();

  const items = [
    { label: "22K", value: rates.k22 },
    { label: "24K", value: rates.k24 },
    { label: "18K", value: rates.k18 },
    { label: "Silver", value: rates.silver },
  ];

  return (
    <div className="bg-ink text-ivory border-b border-primary-foreground/10">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 h-9 flex items-center justify-center gap-6 lg:gap-8 overflow-hidden">
        <span className="hidden sm:inline text-[9px] uppercase tracking-[0.28em] text-ivory/50 shrink-0">
          Today's Rates
        </span>

        <div className="flex items-center gap-5 lg:gap-8 overflow-x-auto no-scrollbar">
          {items.map((item) => (
            <div key={item.label} className="flex items-baseline gap-1.5 shrink-0">
              <span className="text-[9px] lg:text-[10px] uppercase tracking-[0.2em] text-ivory/50">
                {item.label}
              </span>
              <span className="text-[10px] lg:text-[11px] tabular-nums text-champagne/90">
                ₹{item.value.toLocaleString("en-IN")}/g
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
