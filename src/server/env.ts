/**
 * Runtime environment access that works in both Node (vite dev) and Cloudflare
 * Workers. `process.env` isn't statically present on the Workers global, so we
 * read it defensively off `globalThis` instead of referencing `process`.
 */
export function env(key: string): string | undefined {
  return (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[
    key
  ];
}
