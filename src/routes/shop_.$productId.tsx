import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * Legacy product route. Detail pages moved from /shop/:id to /collection/:id.
 * This 301-redirects old links (including ones shared via the share button)
 * so they keep resolving to the piece.
 */
export const Route = createFileRoute("/shop_/$productId")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/collection/$productId", params, statusCode: 301 });
  },
});
