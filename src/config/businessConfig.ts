/**
 * Central business / policy values — the single source of truth for figures
 * that are shown across multiple pages. Change them here, never inline in a
 * component. (Live gold pricing lives in the pricing engine; these are the
 * fixed policy numbers and timelines.)
 */
export const BUSINESS = {
  /** Buyback & exchange policy (see /buyback). */
  buyback: {
    exchangeGoldPct: 100, // exchange gold toward a new piece, no deductions
    buybackGoldPct: 95, // cash buyback of gold value
    refiningPct: 5, // deducted on cash buyback (covers refining)
    certifiedDiamondPct: 90, // retained on certified solitaires
    valuationResponseHours: 24,
  },
  /** Insured delivery window. */
  delivery: { minDays: 3, maxDays: 5 },
  /** Returns & exchange windows (see /returns). */
  returns: { returnDays: 14, sizeExchangeDays: 30, responseHours: 24 },
  /** Bespoke commission turnaround (see /atelier, /about). */
  bespoke: { turnaroundHours: 84 },
  /** Craftsmanship figures shown across the site. */
  craft: { masterYears: 30, inspectionPoints: 48 },
  /** Gold purities (karat) offered. */
  karats: [22, 18, 14],
} as const;

/** "3–5 business days" — reuse everywhere delivery time is shown. */
export const deliveryWindow = `${BUSINESS.delivery.minDays}–${BUSINESS.delivery.maxDays} business days`;
