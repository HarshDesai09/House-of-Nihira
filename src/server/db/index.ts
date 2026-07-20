/**
 * Store resolver — picks the right backend at runtime.
 *
 *   Production (Cloudflare Workers): the D1 binding is read from the
 *     `cloudflare:workers` env module → D1Store.
 *   Development (vite dev / Node):   that module doesn't exist → FileStore
 *     (.data/db.json).
 *
 * The binding is resolved once at module load. On Workers the dynamic import
 * resolves before the first request is handled; in Node it throws and we fall
 * back to the file store. `setD1` remains available for a custom server entry.
 */
import type { Store } from "./types";
import { FileStore } from "./file-store";
import { D1Store, type D1Database } from "./d1-store";

let d1: D1Database | null = null;
let cached: Store | null = null;

/** Manually wire the D1 binding (e.g. from a custom Cloudflare server entry). */
export function setD1(db: D1Database) {
  d1 = db;
  cached = null;
}

// On Cloudflare Workers, grab the D1 binding from the runtime env. The module
// specifier is held in a variable so the bundler can't statically resolve it —
// it stays a runtime import that workerd satisfies, and that simply throws in
// the Node dev build (where we fall back to FileStore).
const CF_ENV = "cloudflare:workers";
const bindingReady = (async () => {
  try {
    const mod = (await import(/* @vite-ignore */ CF_ENV)) as { env?: { DB?: D1Database } };
    const db = mod?.env?.DB;
    if (db) {
      d1 = db;
      cached = null;
    }
  } catch {
    /* Not on Workers (Node dev) — FileStore is used. */
  }
})();
void bindingReady; // resolved before first request; errors handled above

export function getStore(): Store {
  if (cached) return cached;
  cached = d1 ? new D1Store(d1) : new FileStore();
  return cached;
}

export * from "./types";
