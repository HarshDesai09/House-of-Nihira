import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";
import { StoreProvider } from "@/store/cart";
import { UIProvider } from "@/store/ui";
import { CartDrawer } from "@/components/site/CartDrawer";
import { AnnouncementBanner } from "@/components/site/AnnouncementBanner";
import { CookieConsent } from "@/components/site/CookieConsent";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { BackToTop } from "@/components/site/BackToTop";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PRODUCTS, formatPrice } from "@/data/products";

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
              <Link to="/" className="bg-foreground text-background px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:bg-primary transition-colors">Return Home</Link>
              <Link to="/shop" className="border border-border px-7 py-3.5 text-[11px] uppercase tracking-[0.28em] hover:border-foreground transition-colors">Browse Collection</Link>
            </div>
          </div>
          {featured.length > 0 && (
            <div>
              <p className="eyebrow mb-8 text-center">You May Love</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {featured.map((p) => (
                  <Link key={p.id} to="/shop/$productId" params={{ productId: p.id }} className="group block">
                    <div className="relative overflow-hidden bg-secondary/40 aspect-[4/5]">
                      <img src={p.gallery[0]} alt={p.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105" />
                    </div>
                    <div className="mt-4">
                      <h3 className="font-display text-lg leading-tight">{p.name}</h3>
                      <p className="mt-1 text-sm text-muted-foreground tabular-nums">{formatPrice(p.price)}</p>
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
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Time Machine Kiosk — Fine Jewelry, Diamonds & Custom Design · Hanover, MD" },
      { name: "description", content: "Time Machine Kiosk — handcrafted diamond rings, gold chains, pendants, earrings and bespoke custom design. Visit us at Arundel Mills, Hanover, MD." },
      { name: "author", content: "Time Machine Kiosk" },
      { property: "og:title", content: "Time Machine Kiosk — Fine Jewelry" },
      { property: "og:description", content: "Diamonds, gold chains and custom design at Arundel Mills, Hanover, MD." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  return (
    <UIProvider>
      <StoreProvider>
        <AnnouncementBanner />
        <Outlet />
        <CartDrawer />
        <WhatsAppButton />
        <BackToTop />
        <CookieConsent />
        <Toaster position="bottom-left" toastOptions={{ classNames: { toast: "font-sans text-sm", title: "font-medium" } }} />
      </StoreProvider>
    </UIProvider>
  );
}
