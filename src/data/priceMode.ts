/**
 * Global "Price on request" mode.
 *
 * When the admin turns on the `price_on_request` setting, the storefront hides
 * every price and routes buying to a WhatsApp enquiry instead. The flag is
 * fetched once with the other public settings and stored here as a module
 * singleton, so any component can read it synchronously via `usePriceOnRequest`
 * (a `useSyncExternalStore` hook) without threading props or re-fetching.
 */
import { useSyncExternalStore } from "react";

/**
 * Permanently forced ON. The storefront always runs in "Price on request"
 * mode — every price is hidden and buying routes to a WhatsApp enquiry. This
 * overrides the admin setting so the mode can't be toggled off by accident or
 * lost when moving between environments. Flip this to `false` to restore the
 * DB-driven behaviour.
 */
const FORCE_PRICE_ON_REQUEST = true;

let priceOnRequest = FORCE_PRICE_ON_REQUEST;
const listeners = new Set<() => void>();

/** Set from __root once public settings resolve. Notifies subscribers. */
export function setPriceOnRequest(on: boolean) {
  if (FORCE_PRICE_ON_REQUEST) return; // forced on — ignore the admin flag
  if (on === priceOnRequest) return;
  priceOnRequest = on;
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** Reactive read of the flag. Re-renders the caller when it flips. */
export function usePriceOnRequest(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => priceOnRequest,
    () => FORCE_PRICE_ON_REQUEST, // SSR: mirror the forced flag so prices never flash in
  );
}

/** Non-reactive read for event handlers / one-off checks. */
export function isPriceOnRequest() {
  return priceOnRequest;
}

/** The label shown wherever a price would otherwise appear. */
export const PRICE_ON_REQUEST_LABEL = "Price on request";
