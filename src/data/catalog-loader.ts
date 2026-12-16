/**
 * Loads admin product overrides and admin-created products and applies them to
 * the in-memory catalogue (PRODUCTS).
 *
 * Route loaders run in parallel, so a page loader can't rely on the root
 * loader having applied the admin changes first. Any loader that reads
 * PRODUCTS awaits `loadCatalog()`; concurrent callers share one fetch.
 */
import { customProductsFn, productOverridesFn } from "@/rpc";
import { addCustomProducts, applyProductOverrides } from "./overrides";

type Overrides = Awaited<ReturnType<typeof productOverridesFn>>;
type CustomProducts = Awaited<ReturnType<typeof customProductsFn>>;

export interface CatalogData {
  ov: Overrides;
  custom: CustomProducts;
}

let inflight: Promise<CatalogData> | null = null;
// The last data that was applied. Returned if a fetch fails, so the catalogue
// and the data handed to the client stay the same (no hydration mismatch).
let lastGood: CatalogData = { ov: [] as Overrides, custom: [] as CustomProducts };

export function loadCatalog(): Promise<CatalogData> {
  if (!inflight) {
    inflight = Promise.all([productOverridesFn(), customProductsFn()])
      .then(([ov, custom]) => {
        addCustomProducts(custom);
        applyProductOverrides(ov);
        lastGood = { ov, custom };
        return lastGood;
      })
      .catch(() => lastGood)
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}
