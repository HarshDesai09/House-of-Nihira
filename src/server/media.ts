/**
 * R2-backed image storage.
 *
 * Admin image uploads arrive as base64 data URIs. Storing those in D1 bloats
 * the catalog payload, so once R2 is configured we put the bytes in the MEDIA
 * bucket and hand back a public CDN URL instead. Everything degrades safely:
 * if the R2 binding or public base URL isn't present (local dev, or before R2
 * is enabled on the account) `storeImage` returns the data URI unchanged, so
 * uploads keep working exactly as they do today.
 *
 * To activate:
 *   1. Enable R2 on the account, create the bucket, turn on public access.
 *   2. Add the binding to wrangler.jsonc:  { "binding": "MEDIA", "bucket_name": "nihira-media" }
 *   3. Set R2_PUBLIC_BASE to the bucket's public URL (r2.dev or a custom domain).
 */
import { env } from "./env";

interface R2Bucket {
  put(
    key: string,
    value: ArrayBuffer | Uint8Array,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } },
  ): Promise<unknown>;
  delete(key: string): Promise<void>;
}

let bucket: R2Bucket | null = null;

// Resolve the R2 binding from the Workers runtime env, the same dynamic-import
// trick used for the D1 binding so the Node dev build doesn't try to load it.
const CF_ENV = "cloudflare:workers";
const bindingReady = (async () => {
  try {
    const mod = (await import(/* @vite-ignore */ CF_ENV)) as { env?: { MEDIA?: R2Bucket } };
    if (mod?.env?.MEDIA) bucket = mod.env.MEDIA;
  } catch {
    /* Not on Workers, or MEDIA not bound yet — storeImage falls back. */
  }
})();
void bindingReady;

/** Public base URL for the MEDIA bucket, without a trailing slash. */
function publicBase(): string {
  return (env("R2_PUBLIC_BASE") || "").replace(/\/+$/, "");
}

/** True once R2 is bound and a public base URL is configured. */
export function mediaEnabled(): boolean {
  return !!bucket && !!publicBase();
}

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", bytes as BufferSource);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 32);
}

/**
 * Store a base64 image data URI in R2 and return its public URL. Content is
 * addressed by hash, so re-uploading the same image is idempotent. If R2 isn't
 * configured, or the input isn't a data URI, the input is returned unchanged.
 */
export async function storeImage(dataUri: string): Promise<string> {
  await bindingReady;
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s.exec(dataUri);
  if (!match || !mediaEnabled()) return dataUri;

  const [, mime, b64] = match;
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const subtype = mime.split("/")[1].toLowerCase();
  const ext = subtype === "jpeg" ? "jpg" : subtype;
  const key = `products/${await sha256Hex(bytes)}.${ext}`;

  await bucket!.put(key, bytes, {
    httpMetadata: { contentType: mime, cacheControl: "public, max-age=31536000, immutable" },
  });
  return `${publicBase()}/${key}`;
}
