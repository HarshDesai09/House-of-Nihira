import { useState } from "react";
import { CreditCard, ChevronDown } from "lucide-react";

/**
 * EMI / Pay-in-instalments calculator, shown on product pages.
 * Critical for high-ticket Indian jewellery (₹50k+) to lift conversion.
 */
import { EMI_TENURES as TENURES } from "@/config/formOptions";
const INTEREST_RATE = 0; // 0%, no-cost EMI on featured partners

function computeEmi(principal: number, months: number, annualRate: number) {
  if (annualRate === 0) return Math.round(principal / months);
  const r = annualRate / 12 / 100;
  const emi = (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  return Math.round(emi);
}

export function EmiCalculator({ price }: { price: number }) {
  const [open, setOpen] = useState(false);
  const [tenure, setTenure] = useState(6);

  if (price < 10000) return null;

  const emi = computeEmi(price, tenure, INTEREST_RATE);

  return (
    <div className="mt-6 border border-border">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-secondary/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <CreditCard className="h-4 w-4 text-primary shrink-0" />
          <div>
            <p className="text-sm font-medium">
              EMI from ₹{computeEmi(price, 24, INTEREST_RATE).toLocaleString("en-IN")}/month
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              No-cost EMI available · Tap to calculate
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="px-4 pb-5 pt-1 border-t border-border">
          <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground mt-4 mb-3">
            Select Tenure
          </p>
          <div className="flex flex-wrap gap-2">
            {TENURES.map((t) => (
              <button
                key={t}
                onClick={() => setTenure(t)}
                className={`px-4 py-2 text-sm border transition-colors ${
                  tenure === t
                    ? "bg-foreground text-background border-foreground"
                    : "border-border hover:border-foreground"
                }`}
              >
                {t}m
              </button>
            ))}
          </div>

          <div className="mt-5 bg-secondary/50 p-4 flex items-end justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                Monthly EMI
              </p>
              <p className="mt-1 font-display text-3xl text-primary tabular-nums">
                ₹{emi.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                {tenure} months
              </p>
              <p className="mt-1 text-sm tabular-nums">
                Total ₹{(emi * tenure).toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <p className="mt-3 text-[10px] text-muted-foreground leading-relaxed">
            0% interest no-cost EMI on HDFC, ICICI, Axis & SBI credit cards. Final EMI options shown
            at checkout. Subject to bank approval.
          </p>
        </div>
      )}
    </div>
  );
}
