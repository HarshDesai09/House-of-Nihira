import { createFileRoute, redirect } from "@tanstack/react-router";

// Removed: gold savings plan needs pricing/payment. Redirect to home.
export const Route = createFileRoute("/savings")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
