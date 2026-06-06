import type { Coupon } from "./types";

/** Seeded into the store on first use; editable from the admin afterwards. */
export const DEFAULT_COUPONS: Coupon[] = [
  { code: "NIHIRA10", type: "percent", value: 10, label: "10% off", active: true },
  { code: "NIHIRA5", type: "percent", value: 5, label: "5% off", active: true },
  {
    code: "NIHIRA2000",
    type: "flat",
    value: 2000,
    minOrder: 20000,
    label: "₹2,000 off",
    active: true,
  },
  {
    code: "NIHIRA5000",
    type: "flat",
    value: 5000,
    minOrder: 50000,
    label: "₹5,000 off",
    active: true,
  },
  { code: "SHIPFREE", type: "shipping", value: 0, label: "Free shipping", active: true },
  { code: "WRAPFREE", type: "wrap", value: 0, label: "Free gift wrap", active: true },
];
