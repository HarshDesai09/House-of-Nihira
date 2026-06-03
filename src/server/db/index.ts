/**
 * Store resolver — picks the right backend at runtime.
 *
 *   Production (Cloudflare Workers): a D1 binding is provided → D1Store.
 *   Development (vite dev / Node):   no D1 binding → FileStore (.data/db.json).
 *
 * On Cloudflare, wire the binding in the server entry, e.g.:
 *   import { setD1 } from "@/server/db";
 *   setD1(env.DB);
 */
import type { Store } from "./types";
import { FileStore } from "./file-store";
import { D1Store, type D1Database } from "./d1-store";

let d1: D1Database | null = null;
let cached: Store | null = null;

/** Called from the Cloudflare server entry with the env.DB binding. */
export function setD1(db: D1Database) {
  d1 = db;
  cached = null;
}

export function getStore(): Store {
  if (cached) return cached;
  cached = d1 ? new D1Store(d1) : new FileStore();
  return cached;
}

export * from "./types";
