import { describe, it, expect } from "vitest";
import { computeTotals } from "./totals";

// A stub price book — the whole point of injecting `priceOf` is that these
// tests need neither the real catalog nor the in-place-mutation store.
const prices: Record<string, number> = { ring: 1000, band: 2500, gone: 0 };
const priceOf = (id: string) => prices[id] ?? 0;

describe("computeTotals", () => {
  it("returns zeros for an empty cart", () => {
    expect(computeTotals([], priceOf)).toEqual({ subtotal: 0, count: 0 });
  });

  it("prices a single line by qty", () => {
    expect(computeTotals([{ id: "ring", qty: 1 }], priceOf)).toEqual({
      subtotal: 1000,
      count: 1,
    });
  });

  it("multiplies price by quantity", () => {
    expect(computeTotals([{ id: "ring", qty: 3 }], priceOf)).toEqual({
      subtotal: 3000,
      count: 3,
    });
  });

  it("sums across multiple lines", () => {
    const items = [
      { id: "ring", qty: 2 }, // 2000
      { id: "band", qty: 1 }, // 2500
    ];
    expect(computeTotals(items, priceOf)).toEqual({ subtotal: 4500, count: 3 });
  });

  it("still counts a line whose product is gone but adds 0 to subtotal", () => {
    const items = [
      { id: "ring", qty: 1 }, // 1000
      { id: "missing", qty: 2 }, // priceOf -> 0
    ];
    expect(computeTotals(items, priceOf)).toEqual({ subtotal: 1000, count: 3 });
  });

  it("reflects whatever price the injected priceOf reports (e.g. a sale)", () => {
    // Simulate an override dropping the ring to a sale price.
    const onSale = (id: string) => (id === "ring" ? 800 : priceOf(id));
    expect(computeTotals([{ id: "ring", qty: 2 }], onSale)).toEqual({
      subtotal: 1600,
      count: 2,
    });
  });
});
