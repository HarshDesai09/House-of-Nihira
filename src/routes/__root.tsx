import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";
import { StoreProvider } from "@/store/cart";
import { UIProvider } from "@/store/ui";
import { AuthProvider } from "@/store/auth";
import { LangProvider } from "@/store/lang";
import { CompareProvider } from "@/store/compare";
import { CookieConsent } from "@/components/site/CookieConsent";
import { BackToTop } from "@/components/site/BackToTop";
import { PwaRegister } from "@/components/site/PwaRegister";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PRODUCTS, formatPrice } from "@/data/products";
import { productPath } from "@/data/products";
import { PriceText } from "@/components/site/PriceTag";
import { applyProductOverrides, addCustomProducts, applyProductMedia } from "@/data/overrides";
import {
  productOverridesFn,
  customProductsFn,
  publicSettingsFn,
  productMediaFn,
  authConfigFn,
} from "@/rpc";
import { setPriceOnRequest } from "@/data/priceMode";
import { useEffect, useState } from "react";

// Analytics IDs are admin-set but still injected into inline scripts, so strip
// anything that isn't a valid id character to remove any code-injection surface.
const sanitizeAnalyticsId = (v?: string) => (v ?? "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40);

/** Inject GA4 / Meta Pixel tags when the store has configured them in Settings. */
function injectAnalytics(raw: { ga4_id?: string; meta_pixel_id?: string }) {
  if (typeof document === "undefined") return;
  const ga4 = sanitizeAnalyticsId(raw.ga4_id);
  const pixel = sanitizeAnalyticsId(raw.meta_pixel_id);
  if (ga4 && !document.getElementById("ga4-src")) {
    const g = document.createElement("script");
    g.id = "ga4-src";
    g.async = true;
    g.src = `https://www.googletagmanager.com/gtag/js?id=${ga4}`;
    document.head.appendChild(g);
    const i = document.createElement("script");
    i.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4}');`;
    document.head.appendChild(i);
  }
  if (pixel && !document.getElementById("meta-pixel")) {
    const m = document.createElement("script");
    m.id = "meta-pixel";
    m.textContent = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`;
    document.head.appendChild(m);
  }
}

const isHex = (v?: string) => !!v && /^#[0-9a-fA-F]{3,8}$/.test(v.trim());

/** Apply admin branding overrides (colours + favicon) on the client. */
function injectBranding(s: {
  brand_primary?: string;
  brand_gold?: string;
  brand_favicon?: string;
}) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (isHex(s.brand_primary)) root.style.setProperty("--primary", s.brand_primary!.trim());
  if (isHex(s.brand_gold)) root.style.setProperty("--gold", s.brand_gold!.trim());
  if (s.brand_favicon && s.brand_favicon.startsWith("data:image")) {
    document
      .querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')
      .forEach((el) => el.parentNode?.removeChild(el));
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = s.brand_favicon;
    document.head.appendChild(link);
  }
}

/** App-start side effects: catalog overrides, referral capture, analytics. */
function ProductOverridesLoader() {
  useEffect(() => {
    // Capture a ?ref= referral code so it's applied on the next sign-up
    try {
      const ref = new URLSearchParams(window.location.search).get("ref");
      if (ref) localStorage.setItem("hon_ref", ref.trim().toUpperCase());
    } catch {
      /* ignore */
    }

    // Custom (admin-created) products first so overrides can also target them.
    // Base64 image uploads are stripped from these bulk payloads and lazy-loaded
    // in small batches via productMediaFn, so the catalog fetch stays light.
    const mediaIds = new Set<string>();
    const loadMedia = async () => {
      const ids = [...mediaIds];
      for (let i = 0; i < ids.length; i += 6) {
        try {
          const media = await productMediaFn({ data: { ids: ids.slice(i, i + 6) } });
          applyProductMedia(media as Record<string, { image?: string; images?: string[] }>);
        } catch {
          /* ignore */
        }
      }
    };
    customProductsFn()
      .then((rows) => {
        addCustomProducts(rows);
        rows.forEach((r) => r.hasMedia && mediaIds.add(r.id));
      })
      .catch(() => {})
      .finally(() => {
        productOverridesFn()
          .then((rows) => {
            applyProductOverrides(rows);
            rows.forEach((r) => r.hasMedia && mediaIds.add(r.productId));
          })
          .catch(() => {})
          .finally(() => {
            void loadMedia();
          });
      });

    // Analytics pixels + branding overrides (only if configured in admin Settings)
    publicSettingsFn()
      .then((s) => {
        injectAnalytics(s);
        injectBranding(s);
        setPriceOnRequest((s as { price_on_request?: string }).price_on_request === "1");
      })
      .catch(() => {});
  }, []);
  return null;
}

function NotFoundComponent() {
  const featured = PRODUCTS.filter((p) => p.badge).slice(0, 4);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="pt-40 pb-20 px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <p className="eyebrow">404</p>
            <h1 className="mt-4 font-display text-6xl lg:text-8xl">Page not found</h1>
            <p className="mt-6 text-base text-muted-foreground max-w-sm mx-auto">
              This page has moved or no longer exists. Here are some pieces you may love instead.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/"
                className="bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors"
              >
                Return Home
              </Link>
              <Link
                to="/collection"
                className="border border-border px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors"
              >
                Browse Collection
              </Link>
            </div>
          </div>
          {featured.length > 0 && (
            <div>
              <p className="eyebrow mb-8 text-center">You May Love</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {featured.map((p) => (
                  <Link
                    key={p.id}
                    to="/collection/$productId"
                    params={{ productId: productPath(p.id) }}
                    className="group block"
                  >
                    <div className="relative overflow-hidden bg-secondary/40 aspect-[4/5]">
                      <img
                        src={p.gallery[0]}
                        alt={p.name}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-4">
                      <h3 className="font-display text-lg leading-tight">{p.name}</h3>
                      <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                        <PriceText amount={p.price} />
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

export const Route = createRootRoute({
  // Apply admin overrides + custom products on the server before anything
  // renders, so the shop menu (and every page) reflects the real catalog on
  // first paint — deactivated/empty categories never flash into the nav.
  //
  // The rows are also returned as loader data, so they are serialized into the
  // SSR payload. The client applies them before its first render (see
  // RootComponent); otherwise it would hydrate against the static catalog and
  // React would throw a hydration mismatch (#418) wherever an override changed
  // a name, price or visibility.
  loader: async () => {
    // Customer login needs an SMS gateway in production; the header and
    // login page read this to show a "paused" notice instead of a dead form.
    const loginEnabled = authConfigFn()
      .then((c) => c.loginEnabled)
      .catch(() => true);
    try {
      const [ov, custom] = await Promise.all([productOverridesFn(), customProductsFn()]);
      addCustomProducts(custom);
      applyProductOverrides(ov);
      return { ov, custom, loginEnabled: await loginEnabled };
    } catch {
      /* fall back to the static catalog */
      return { ov: [], custom: [], loginEnabled: await loginEnabled };
    }
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "House of Nihira, Timeless Elegance. Crafted for Generations." },
      {
        name: "description",
        content:
          "House of Nihira, handcrafted diamond, gold & bridal jewellery. BIS Hallmarked, IGI & GIA certified. Rings, necklaces, mangalsutra, bangles & more.",
      },
      { name: "author", content: "House of Nihira" },
      { property: "og:title", content: "House of Nihira, Luxury Indian Jewellery" },
      {
        property: "og:description",
        content:
          "Timeless Elegance. Crafted for Generations. Fine Indian jewellery, diamonds, gold, bridal sets, mangalsutra & more.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "House of Nihira" },
      { property: "og:image", content: "https://houseofnihira.com/og-image.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "House of Nihira, Fine Jewellery" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://houseofnihira.com/og-image.jpg" },
      // PWA
      { name: "theme-color", content: "#1B4332" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "Nihira" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", type: "image/png", href: "/nihira-icon.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const catalog = Route.useLoaderData();
  // Runs once, during the first render and before any child renders, so the
  // client catalog matches the server-rendered HTML at hydration time. Both
  // calls are idempotent, so repeating them on the server is harmless.
  useState(() => {
    if (catalog) {
      addCustomProducts(catalog.custom);
      applyProductOverrides(catalog.ov);
    }
  });
  return (
    <LangProvider>
      <UIProvider>
        <AuthProvider>
          <StoreProvider>
            <CompareProvider>
              <ProductOverridesLoader />
              <Outlet />
              <BackToTop />
              <PwaRegister />
              <CookieConsent />
              <Toaster
                position="bottom-left"
                toastOptions={{ classNames: { toast: "font-sans text-sm", title: "font-medium" } }}
              />
            </CompareProvider>
          </StoreProvider>
        </AuthProvider>
      </UIProvider>
    </LangProvider>
  );
}
