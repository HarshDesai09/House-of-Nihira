import { useRouterState } from "@tanstack/react-router";

/**
 * Whether customer sign-in is available. The root loader reads it from the
 * server (login needs an SMS gateway in production), so the server-rendered
 * HTML and the first client render agree. Defaults to true if unknown.
 */
export function useLoginEnabled(): boolean {
  return useRouterState({
    select: (s) => {
      const root = s.matches.find((m) => m.routeId === "__root__");
      const data = root?.loaderData as { loginEnabled?: boolean } | undefined;
      return data?.loginEnabled ?? true;
    },
  });
}
