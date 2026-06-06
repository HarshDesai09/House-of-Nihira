// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// `nitro: true` force-enables the Nitro deploy plugin (cloudflare-module preset)
// outside the Lovable cloud, so `vite build` emits a deployable Cloudflare
// Worker bundle + generated deploy config. Without it the build is SSR-only and
// `wrangler deploy` has nothing to ship.
export default defineConfig({ nitro: true });
