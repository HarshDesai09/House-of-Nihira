type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

/**
 * Fire a conversion/interaction event to GA4 and Meta Pixel when either is
 * configured (they're injected in __root from admin settings). Safe no-op on
 * the server or when the scripts aren't present, so calling it can never break
 * the page.
 */
export function track(event: string, params: Params = {}): void {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", event, params);
    window.fbq?.("trackCustom", event, params);
  } catch {
    /* analytics must never throw into the UI */
  }
}
