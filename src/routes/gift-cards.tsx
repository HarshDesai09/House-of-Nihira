import { createFileRoute, redirect } from "@tanstack/react-router";

// Removed: gift cards need pricing/payment. Redirect to home.
export const Route = createFileRoute("/gift-cards")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
