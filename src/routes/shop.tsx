import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

/**
 * Legacy route. The collection listing moved from /shop to /collection.
 * This 301-redirects old links (including previously shared ones and search
 * engine results), preserving the ?c=<category> filter.
 */
const searchSchema = z.object({
  c: z
    .enum([
      "rings",
      "earrings",
      "necklaces",
      "bangles",
      "pendants",
      "bracelets",
      "chains",
      "brooches",
      "bridal",
      "mangalsutra",
    ])
    .optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/shop")({
  validateSearch: searchSchema,
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/collection", search, statusCode: 301 });
  },
});
