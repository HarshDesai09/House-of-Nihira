import { createFileRoute, redirect } from "@tanstack/react-router";

// Removed: price calculators are moot in price-on-request mode. Redirect to home.
export const Route = createFileRoute("/tools")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
