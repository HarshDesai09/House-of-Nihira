import { TrendingUp, TrendingDown } from "lucide-react";
import { useGoldRates } from "@/store/ui";
import { ThemeSwitcher } from "@/components/site/ThemeSwitcher";

/**
 * Live gold rate ticker — a uniquely Indian trust signal.
 * Shows today's 22K / 24K / 18K gold rate per gram with intraday trend.
 */
export function GoldRateTicker() {
  const rates = useGoldRates();
  const TrendIcon = rates.trend === "up" ? TrendingUp : TrendingDown;
  const trendColor = rates.trend === "up" ? "text-emerald-300" : "text-rose-300";

  const items = [
    { label: "22K Gold", value: rates.k22 },
    { label: "24K Gold", value: rates.k24 },
    { label: "18K Gold", value: rates.k18 },
    { label: "Silver", value: rates.silver },
  ];

  return (
    <div className="bg-ink text-ivory border-b border-primary-foreground/10">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 h-9 flex items-center justify-between gap-4 overflow-hidden">
        <div className="flex items-center gap-3 shrink-0">
          {/* Top-left: live theme switcher */}
          <ThemeSwitcher />
          <span className="h-3 w-px bg-ivory/15 hidden sm:block" />
          <span className="flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full animate-pulse ${rates.source === "live" ? "bg-emerald-400" : "bg-amber-400"}`}
            />
            <span className="text-[9px] uppercase tracking-[0.28em] text-ivory/50 hidden lg:inline">
              {rates.source === "live" ? "Live Rates" : "Indicative"}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-5 lg:gap-8 overflow-x-auto no-scrollbar">
          {items.map((item) => (
            <div key={item.label} className="flex items-center gap-2 shrink-0">
              <span className="text-[9px] lg:text-[10px] uppercase tracking-[0.18em] text-ivory/45">
                {item.label}
              </span>
              <span className="text-[10px] lg:text-[11px] tabular-nums text-[#D4AF37] font-medium">
                ₹{item.value.toLocaleString("en-IN")}/g
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <TrendIcon className={`h-3 w-3 ${trendColor}`} />
          <span className={`text-[10px] tabular-nums ${trendColor}`}>
            {rates.changePct.toFixed(2)}%
          </span>
          <span className="text-[9px] text-ivory/35 hidden lg:inline ml-1">{rates.updatedAt}</span>
        </div>
      </div>
    </div>
  );
}
