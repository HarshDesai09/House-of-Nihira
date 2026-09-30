import { createFileRoute, redirect } from "@tanstack/react-router";

// Removed for the enquiry-only store. Redirect to home.
export const Route = createFileRoute("/loyalty")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
