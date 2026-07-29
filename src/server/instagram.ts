/**
 * Instagram feed via a third-party JSON feed (e.g. behold.so). The feed URL is
 * stored as the `instagram_feed_url` setting (editable in the admin). We fetch
 * it on the server and keep a short in-memory cache so homepage visits don't
 * hammer the feed. On any failure we return the last good posts (or none, and
 * the gallery falls back to its built-in images).
 */
import { getStore } from "./db";

export interface InstaPost {
  id: string;
  image: string;
  permalink: string;
  isVideo: boolean;
}

const TTL = 60 * 60 * 1000; // 1 hour
let cache: { posts: InstaPost[]; at: number } | null = null;

/** Best image URL for a feed item, preferring a sized thumbnail. */
function pickImage(p: Record<string, unknown>): string {
  const sizes = (p.sizes ?? {}) as Record<string, { mediaUrl?: string }>;
  return (
    sizes.medium?.mediaUrl ||
    sizes.small?.mediaUrl ||
    sizes.large?.mediaUrl ||
    (p.thumbnailUrl as string) ||
    (p.mediaUrl as string) ||
    (p.media_url as string) ||
    ""
  );
}

export async function getInstagramPosts(): Promise<InstaPost[]> {
  if (cache && Date.now() - cache.at < TTL) return cache.posts;

  const url = (await getStore().listSettings())
    .find((s) => s.key === "instagram_feed_url")
    ?.value?.trim();
  if (!url) return cache?.posts ?? [];

  try {
    const res = await fetch(url, { headers: { accept: "application/json" } });
    if (!res.ok) return cache?.posts ?? [];
    const data = (await res.json()) as Record<string, unknown>;
    // Behold returns { posts: [...] }; be tolerant of a bare array or { data }.
    const raw = (Array.isArray(data) ? data : (data.posts ?? data.data ?? [])) as Record<
      string,
      unknown
    >[];
    const posts: InstaPost[] = raw
      .slice(0, 12)
      .map((p) => ({
        id: String(p.id ?? p.permalink ?? pickImage(p)),
        image: pickImage(p),
        permalink:
          (p.permalink as string) ||
          (p.permalink_url as string) ||
          "https://www.instagram.com/house.of.nihira",
        isVideo: String(p.mediaType ?? p.media_type ?? "")
          .toUpperCase()
          .includes("VIDEO"),
      }))
      .filter((p) => p.image);
    if (posts.length) cache = { posts, at: Date.now() };
    return posts;
  } catch {
    return cache?.posts ?? [];
  }
}
