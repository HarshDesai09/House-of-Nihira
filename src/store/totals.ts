/**
 * Pure cart arithmetic — the deep, testable core behind the cart's totals.
 *
 * `priceOf` is injected rather than reached for: it returns the live selling
 * price for a product id (0 when the product no longer exists). Keeping this
 * function free of the global catalog and the in-place-mutation store means it
 * is exercised entirely through its interface, and it makes reactive freshness
 * the caller's concern — the provider wires a live `priceOf`, tests wire a stub.
 */
export function computeTotals(
  items: readonly { id: string; qty: number }[],
  priceOf: (id: string) => number,
): { subtotal: number; count: number } {
  let subtotal = 0;
  let count = 0;
  for (const l of items) {
    subtotal += priceOf(l.id) * l.qty;
    count += l.qty;
  }
  return { subtotal, count };
}
