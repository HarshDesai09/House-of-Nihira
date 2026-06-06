import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Package,
  Heart,
  MapPin,
  FileText,
  Award,
  Sparkles,
  User,
  ChevronRight,
  ShieldCheck,
  LogOut,
  Phone,
} from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PRODUCTS, formatPrice } from "@/data/products";
import { useWishlist } from "@/store/cart";
import { useAuth } from "@/store/auth";
import { myOrdersFn, myPointsFn } from "@/rpc";

export const Route = createFileRoute("/account")({
  component: AccountPage,
  head: () => ({
    meta: [
      { title: "My Account — House of Nihira" },
      {
        name: "description",
        content:
          "Your House of Nihira account — orders, wishlist, certificates, loyalty points & saved addresses.",
      },
    ],
  }),
});

type Tab = "overview" | "orders" | "wishlist" | "addresses" | "certificates" | "loyalty";

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "overview", label: "Overview", icon: User },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "certificates", label: "Certificates", icon: FileText },
  { id: "loyalty", label: "Maison Points", icon: Award },
  { id: "addresses", label: "Addresses", icon: MapPin },
];

interface AccountOrder {
  id: string;
  date: string;
  status: string;
  total: number;
  items: string[];
  productId?: string;
}

// Sample orders shown only if the user has no real purchases yet.
const DEMO_ORDERS: AccountOrder[] = [
  {
    id: "HON-2026-0481",
    date: "12 May 2026",
    status: "Delivered",
    total: 125000,
    items: ["Classic Diamond Mangalsutra"],
    productId: "hon-diamond-mangalsutra-classic",
  },
  {
    id: "HON-2026-0322",
    date: "28 Mar 2026",
    status: "Delivered",
    total: 89999,
    items: ["Eternal Diamond Solitaire Ring"],
    productId: "hon-eternal-diamond-solitaire",
  },
];

function AccountPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const { ids } = useWishlist();
  const { user, isLoggedIn, logout, token } = useAuth();
  const [realOrders, setRealOrders] = useState<AccountOrder[] | null>(null);
  const [realPoints, setRealPoints] = useState<number | null>(null);

  // Pull the customer's real loyalty balance from the backend
  useEffect(() => {
    if (!token) return;
    myPointsFn({ data: { token } })
      .then((p) => setRealPoints(p as number))
      .catch(() => {});
  }, [token]);

  // Pull the customer's real orders from the backend
  useEffect(() => {
    if (!token) return;
    myOrdersFn({ data: { token } })
      .then((res) => {
        const mapped: AccountOrder[] = (res as any[]).map((o) => ({
          id: o.id,
          date: new Date(o.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          status: o.status.charAt(0).toUpperCase() + o.status.slice(1),
          total: o.total,
          items: o.items.map((i: any) => i.name),
          productId: o.items[0]?.productId,
        }));
        setRealOrders(mapped);
      })
      .catch(() => setRealOrders([]));
  }, [token]);

  // Use real orders when the customer has any; otherwise show samples.
  const orders: AccountOrder[] = realOrders && realOrders.length > 0 ? realOrders : DEMO_ORDERS;

  const wishlistProducts = PRODUCTS.filter((p) => ids.includes(p.id));
  const loyaltyPoints = realPoints ?? 0;
  const lifetimeSpend = orders.reduce((s, o) => s + o.total, 0);

  // Gate: prompt login if not authenticated
  if (!isLoggedIn) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <Header />
        <section className="pt-40 pb-28 px-6">
          <div className="mx-auto max-w-md text-center">
            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <User className="h-6 w-6 text-primary" />
            </div>
            <p className="eyebrow-gold">My Account</p>
            <h1 className="mt-4 font-display text-4xl">Sign in to continue</h1>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              Login with your mobile number to view orders, certificates, Maison points, and saved
              addresses.
            </p>
            <Link
              to="/login"
              className="mt-8 inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity"
            >
              <Phone className="h-4 w-4" /> Login / Sign Up
            </Link>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  const name = user?.name ?? "Valued Client";

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="pt-36 lg:pt-44 pb-10 border-b border-border">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="eyebrow-gold">My Account</p>
            <h1 className="mt-4 font-display text-4xl lg:text-5xl">Namaste, {name}</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Heritage Member · {loyaltyPoints.toLocaleString("en-IN")} Maison Points · +91{" "}
              {user?.phone}
            </p>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center gap-2 border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground hover:border-foreground transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-12 gap-10">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
            <nav className="space-y-1">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors ${
                    tab === t.id
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <t.icon className="h-4 w-4 shrink-0" />
                  {t.label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <div className="lg:col-span-9">
            {tab === "overview" && (
              <div className="space-y-8">
                <div className="grid sm:grid-cols-3 gap-5">
                  {[
                    { label: "Total Orders", value: orders.length, icon: Package },
                    {
                      label: "Maison Points",
                      value: loyaltyPoints.toLocaleString("en-IN"),
                      icon: Award,
                    },
                    { label: "Lifetime Spend", value: formatPrice(lifetimeSpend), icon: Sparkles },
                  ].map((s) => (
                    <div key={s.label} className="border border-border p-6">
                      <s.icon className="h-5 w-5 text-primary mb-3" />
                      <p className="font-display text-2xl">{s.value}</p>
                      <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mt-1">
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="font-display text-2xl mb-4">Recent Order</h3>
                  {orders.slice(0, 1).map((o) => (
                    <OrderRow key={o.id} order={o} />
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <Link
                    to="/verify"
                    className="group border border-border p-6 hover:border-primary transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="h-5 w-5 text-primary" />
                      <span className="text-sm font-medium">Verify a Certificate</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link
                    to="/savings"
                    className="group border border-border p-6 hover:border-primary transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <Sparkles className="h-5 w-5 text-primary" />
                      <span className="text-sm font-medium">Gold Savings Plan</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            )}

            {tab === "orders" && (
              <div>
                <h3 className="font-display text-2xl mb-6">My Orders</h3>
                <div className="space-y-4">
                  {orders.map((o) => (
                    <OrderRow key={o.id} order={o} />
                  ))}
                </div>
              </div>
            )}

            {tab === "wishlist" && (
              <div>
                <h3 className="font-display text-2xl mb-6">
                  My Wishlist ({wishlistProducts.length})
                </h3>
                {wishlistProducts.length === 0 ? (
                  <EmptyState text="Your wishlist is empty." cta="Browse Collection" />
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
                    {wishlistProducts.map((p) => (
                      <Link
                        key={p.id}
                        to="/shop/$productId"
                        params={{ productId: p.id }}
                        className="group"
                      >
                        <div className="bg-secondary aspect-[3/4] overflow-hidden">
                          <img
                            src={p.gallery[0]}
                            alt={p.name}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                        </div>
                        <p className="mt-3 font-display text-base leading-tight">{p.name}</p>
                        <p className="text-xs text-primary mt-1">{formatPrice(p.price)}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "certificates" && (
              <div>
                <h3 className="font-display text-2xl mb-6">My Certificates</h3>
                <div className="space-y-3">
                  {orders.map((o) => {
                    const product = PRODUCTS.find((p) => p.id === o.productId);
                    return (
                      <div
                        key={o.id}
                        className="border border-border p-5 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <FileText className="h-5 w-5 text-primary shrink-0" />
                          <div>
                            <p className="text-sm font-medium">{o.items[0]}</p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              {product?.sku} · {product?.certification}
                            </p>
                          </div>
                        </div>
                        <Link
                          to="/verify"
                          className="text-[11px] uppercase tracking-[0.22em] text-primary link-underline shrink-0"
                        >
                          Verify →
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === "loyalty" && (
              <div>
                <h3 className="font-display text-2xl mb-6">Maison Points</h3>
                <div className="bg-primary text-primary-foreground p-8">
                  <p className="text-[11px] uppercase tracking-[0.24em] opacity-80">
                    Available Balance
                  </p>
                  <p className="mt-2 font-display text-5xl tabular-nums">
                    {loyaltyPoints.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-2 text-sm opacity-80">
                    Worth ₹{loyaltyPoints.toLocaleString("en-IN")} on your next purchase
                  </p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.2em] opacity-70">
                    Heritage Tier
                  </p>
                </div>
                <div className="mt-6 grid sm:grid-cols-2 gap-4">
                  <div className="border border-border p-5">
                    <p className="text-sm font-medium">Earn 1 point per ₹100 spent</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Plus bonus points on festivals & birthdays
                    </p>
                  </div>
                  <Link
                    to="/loyalty"
                    className="border border-border p-5 hover:border-primary transition-colors flex items-center justify-between"
                  >
                    <span className="text-sm font-medium">View tier benefits</span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                </div>
              </div>
            )}

            {tab === "addresses" && (
              <div>
                <h3 className="font-display text-2xl mb-6">Saved Addresses</h3>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="border border-border p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] uppercase tracking-[0.22em] bg-secondary px-2 py-1">
                        Default
                      </span>
                      <MapPin className="h-4 w-4 text-primary" />
                    </div>
                    <p className="text-sm font-medium">Home</p>
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                      A-1204, Lokhandwala Complex,
                      <br />
                      Andheri West, Mumbai 400053
                      <br />
                      Maharashtra, India
                    </p>
                  </div>
                  <button className="border border-dashed border-border p-6 hover:border-primary transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground min-h-[160px]">
                    <MapPin className="h-5 w-5" />
                    <span className="text-sm">Add new address</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function OrderRow({ order }: { order: AccountOrder }) {
  const product = PRODUCTS.find((p) => p.id === order.productId);
  return (
    <div className="border border-border p-5 flex items-center gap-5">
      {product && (
        <div className="w-16 h-16 bg-secondary overflow-hidden shrink-0">
          <img src={product.gallery[0]} alt="" className="h-full w-full object-cover" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <p className="text-sm font-medium">{order.id}</p>
          <span className="text-[10px] uppercase tracking-[0.2em] bg-primary/10 text-primary px-2 py-0.5">
            {order.status}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-1 truncate">
          {order.items.join(", ")} · {order.date}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm tabular-nums">{formatPrice(order.total)}</p>
        <Link
          to="/track"
          className="text-[10px] uppercase tracking-[0.2em] text-primary link-underline"
        >
          Track
        </Link>
      </div>
    </div>
  );
}

function EmptyState({ text, cta }: { text: string; cta: string }) {
  return (
    <div className="border border-border p-12 text-center">
      <p className="text-muted-foreground">{text}</p>
      <Link
        to="/shop"
        className="mt-4 inline-block text-[11px] uppercase tracking-[0.28em] text-primary link-underline"
      >
        {cta} →
      </Link>
    </div>
  );
}
