import { useState, useEffect, useCallback, Fragment } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Lock,
  LayoutDashboard,
  Package,
  Users,
  Sparkles,
  Wrench,
  TrendingUp,
  LogOut,
  RefreshCw,
  IndianRupee,
  Mail,
  Tag,
  Boxes,
  Plus,
  Copy,
  Trash2,
  Check,
  RotateCcw,
  Pencil,
  X,
  Eye,
  EyeOff,
  ExternalLink,
  Upload,
  BarChart3,
  Star,
  CreditCard,
  Settings as SettingsIcon,
  Truck,
  Printer,
  Download,
  FileText,
  AlertTriangle,
  CalendarHeart,
  MessageCircleQuestion,
  MessageSquare,
  Bell,
  ShoppingBag,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  adminLoginFn,
  adminRequestOtpFn,
  adminVerifyOtpFn,
  adminDataFn,
  adminSetOrderStatusFn,
  adminSetRepairStatusFn,
  adminListCouponsFn,
  adminUpsertCouponFn,
  adminDeleteCouponFn,
  adminInventoryFn,
  adminSetStockFn,
  adminSetReturnStatusFn,
  adminProductsFn,
  adminSetProductFn,
  adminSetTrackingFn,
  adminCreateOrderFn,
  adminSetReviewHiddenFn,
  adminDeleteReviewFn,
  adminSetGiftCardActiveFn,
  adminAdjustPointsFn,
  adminCreateProductFn,
  adminUpdateProductFn,
  adminDeleteProductFn,
  adminBulkPriceFn,
  adminBulkStockFn,
  adminEnableDynamicAllFn,
  adminRecomputeDynamicFn,
  goldRatesFn,
  adminSetSettingsFn,
  adminSetInquiryStatusFn,
  adminSetInquiryNoteFn,
  adminListPagesFn,
  adminUpsertPageFn,
  adminDeletePageFn,
  issueGiftCardFn,
  adminSetAppointmentStatusFn,
  adminAnswerQuestionFn,
  adminDeleteQuestionFn,
  adminSetBuybackStatusFn,
  adminSetSavingsStatusFn,
  adminNewsletterAudienceFn,
  adminSendNewsletterFn,
  adminSendCartRecoveryFn,
  uploadImageFn,
} from "@/rpc";
import {
  PRODUCTS,
  formatPrice,
  CATEGORY_LABEL,
  type Category,
  type Product,
} from "@/data/products";
import { HOME_SECTIONS } from "@/data/homepage";
import type { Page, Coupon } from "@/server/db";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({
    meta: [{ title: "Admin — House of Nihira" }, { name: "robots", content: "noindex, nofollow" }],
  }),
});

const TOKEN_KEY = "hon_admin_token_v1";
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
const fmtDate = (s: string) =>
  new Date(s).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

type Tab =
  | "overview"
  | "analytics"
  | "orders"
  | "products"
  | "pages"
  | "coupons"
  | "customers"
  | "inquiries"
  | "leads"
  | "repairs"
  | "returns"
  | "reviews"
  | "giftcards"
  | "appointments"
  | "questions"
  | "buybacks"
  | "savings"
  | "abandoned"
  | "settings";
const ORDER_STATUSES = ["pending", "confirmed", "crafting", "shipped", "delivered", "cancelled"];
const REPAIR_STATUSES = ["received", "quoted", "in-progress", "completed"];
const RETURN_STATUSES = ["requested", "approved", "received", "refunded", "rejected"];
const APPT_STATUSES = ["requested", "confirmed", "completed", "cancelled"];
const BUYBACK_STATUSES = ["requested", "quoted", "accepted", "completed", "declined"];
const SAVINGS_STATUSES = ["enrolled", "active", "matured", "cancelled"];
const INQUIRY_STATUSES = ["new", "contacted", "converted", "closed"];
const LOW_STOCK = 3;

/** The admin dashboard payload, derived from the admin-data RPC success result. */
type AdminData = Extract<Awaited<ReturnType<typeof adminDataFn>>, { ok: true }>;

// Element types for each dashboard collection, so child tables/components are typed.
type AdminOrder = AdminData["orders"][number];
type AdminUser = AdminData["users"][number];
type AdminLead = AdminData["leads"][number];
type AdminInquiry = AdminData["inquiries"][number];
type AdminRepair = AdminData["repairs"][number];
type AdminReturn = AdminData["returns"][number];
type AdminReview = AdminData["reviews"][number];
type AdminGiftCard = AdminData["giftCards"][number];
type AdminProduct = AdminData["customProducts"][number];
type AdminQuestion = AdminData["questions"][number];
type AdminBuyback = AdminData["buybacks"][number];
type AdminSavings = AdminData["savingsPlans"][number];
type AdminAppointment = AdminData["appointments"][number];
type AdminAbandoned = AdminData["abandonedCarts"][number];

// Minimal CSV export helper
function downloadCSV(filename: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(esc).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Email OTP login (alternative to the PIN)
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailMsg, setEmailMsg] = useState("");
  const [data, setData] = useState<AdminData | null>(null);
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => {
    const t = sessionStorage.getItem(TOKEN_KEY);
    if (t) setToken(t);
  }, []);

  const load = useCallback(async (t: string) => {
    const res = await adminDataFn({ data: { token: t } });
    if (res.ok) setData(res);
    else {
      setToken(null);
      sessionStorage.removeItem(TOKEN_KEY);
    }
  }, []);

  useEffect(() => {
    if (token) load(token);
  }, [token, load]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await adminLoginFn({ data: { pin } });
    setBusy(false);
    if (res.ok && res.token) {
      sessionStorage.setItem(TOKEN_KEY, res.token);
      setToken(res.token);
    } else setError(res.error ?? "Login failed");
  };

  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailBusy(true);
    setError("");
    setEmailMsg("");
    const res = await adminRequestOtpFn({ data: { email } });
    setEmailBusy(false);
    if (res.ok) {
      setCodeSent(true);
      setEmailMsg("We've emailed you a 6-digit code. It expires in 5 minutes.");
    } else setError(res.error ?? "Could not send code");
  };

  const verifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailBusy(true);
    setError("");
    const res = await adminVerifyOtpFn({ data: { email, code } });
    setEmailBusy(false);
    if (res.ok && res.token) {
      sessionStorage.setItem(TOKEN_KEY, res.token);
      setToken(res.token);
    } else setError(res.error ?? "Invalid code");
  };

  const logout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setData(null);
  };

  const setOrderStatus = async (orderId: string, status: string) => {
    if (!token) return;
    await adminSetOrderStatusFn({ data: { token, orderId, status } });
    load(token);
  };
  const setRepairStatus = async (repairId: string, status: string) => {
    if (!token) return;
    await adminSetRepairStatusFn({ data: { token, repairId, status } });
    load(token);
  };
  const setReturnStatus = async (returnId: string, status: string) => {
    if (!token) return;
    await adminSetReturnStatusFn({ data: { token, returnId, status } });
    load(token);
  };

  // ── Login screen ──────────────────────────────────────────────
  if (!token) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <div className="w-full max-w-sm text-center">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <p className="eyebrow-gold">House of Nihira</p>
          <h1 className="mt-3 font-display text-4xl">Admin</h1>

          {/* Email one-time code */}
          <form onSubmit={codeSent ? verifyCode : sendCode} className="mt-6 text-left">
            <label className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
              Sign in with email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={codeSent}
                autoFocus
                className="w-full bg-card border border-border pl-9 pr-4 py-3 text-sm outline-none focus:border-primary disabled:opacity-60"
              />
            </div>
            {!codeSent ? (
              <button
                type="submit"
                disabled={emailBusy || !email.trim()}
                className="mt-3 w-full bg-primary text-primary-foreground py-3 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {emailBusy ? "Sending…" : "Email me a code"}
              </button>
            ) : (
              <>
                <input
                  inputMode="numeric"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="6-digit code"
                  autoFocus
                  className="mt-3 w-full bg-card border border-border px-4 py-3 text-sm text-center tracking-[0.4em] outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={emailBusy || !code.trim()}
                  className="mt-3 w-full bg-primary text-primary-foreground py-3 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {emailBusy ? "Verifying…" : "Verify & sign in"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCodeSent(false);
                    setCode("");
                    setEmailMsg("");
                    setError("");
                  }}
                  className="mt-2 w-full text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  Use a different email
                </button>
              </>
            )}
            {emailMsg && <p className="mt-2 text-xs text-primary">{emailMsg}</p>}
          </form>

          <div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
          </div>

          {/* Admin PIN */}
          <form onSubmit={login} className="text-left">
            <label className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
              Enter admin PIN
            </label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Admin PIN"
              className="w-full bg-card border border-border px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={busy}
              className="mt-3 w-full bg-primary/90 text-primary-foreground py-3 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {busy ? "Verifying…" : "Enter with PIN"}
            </button>
          </form>

          {error && <p className="mt-4 text-xs text-destructive">{error}</p>}
        </div>
      </div>
    );
  }

  // ── Dashboard ─────────────────────────────────────────────────
  const reload = () => token && load(token);
  const TABS: { id: Tab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "orders", label: "Orders", icon: Package, badge: data?.orders.length },
    { id: "products", label: "Products", icon: Boxes },
    { id: "pages", label: "Pages", icon: FileText },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "customers", label: "Customers", icon: Users, badge: data?.users.length },
    {
      id: "inquiries",
      label: "Inquiries",
      icon: MessageSquare,
      badge: data?.stats.newInquiries,
    },
    { id: "reviews", label: "Reviews", icon: Star, badge: data?.stats.reviews },
    { id: "questions", label: "Q&A", icon: MessageCircleQuestion, badge: data?.stats.questions },
    { id: "giftcards", label: "Gift Cards", icon: CreditCard, badge: data?.stats.giftCards },
    {
      id: "appointments",
      label: "Appointments",
      icon: CalendarHeart,
      badge: data?.stats.appointments,
    },
    { id: "buybacks", label: "Buyback", icon: RefreshCw, badge: data?.stats.buybacks },
    { id: "savings", label: "Savings", icon: TrendingUp, badge: data?.stats.savings },
    { id: "abandoned", label: "Abandoned", icon: ShoppingBag, badge: data?.stats.abandoned },
    { id: "leads", label: "Leads", icon: Sparkles, badge: data?.leads.length },
    { id: "repairs", label: "Repairs", icon: Wrench, badge: data?.stats.pendingRepairs },
    { id: "returns", label: "Returns", icon: RotateCcw, badge: data?.stats.pendingReturns },
    { id: "settings", label: "Settings", icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg tracking-[0.18em] uppercase">
              House of Nihira
            </span>
            <span className="text-[10px] uppercase tracking-[0.24em] bg-primary/10 text-primary px-2 py-1">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => token && load(token)}
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 lg:px-10 py-8 grid lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-2">
          <nav className="space-y-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm transition-colors ${tab === t.id ? "bg-primary text-primary-foreground" : "hover:bg-secondary text-muted-foreground hover:text-foreground"}`}
              >
                <span className="flex items-center gap-2">
                  <t.icon className="h-4 w-4" /> {t.label}
                </span>
                {t.badge ? (
                  <span
                    className={`text-[10px] tabular-nums ${tab === t.id ? "" : "text-primary"}`}
                  >
                    {t.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="lg:col-span-10">
          {!data ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : tab === "overview" ? (
            <Overview data={data} onJump={setTab} />
          ) : tab === "analytics" ? (
            <Analytics data={data} />
          ) : tab === "orders" ? (
            <Orders orders={data.orders} onStatus={setOrderStatus} token={token} reload={reload} />
          ) : tab === "products" ? (
            <Products token={token} customProducts={data.customProducts} reload={reload} />
          ) : tab === "pages" ? (
            <PagesTab token={token} />
          ) : tab === "coupons" ? (
            <Coupons token={token} />
          ) : tab === "customers" ? (
            <Customers users={data.users} orders={data.orders} token={token} reload={reload} />
          ) : tab === "inquiries" ? (
            <InquiriesTab inquiries={data.inquiries} token={token} reload={reload} />
          ) : tab === "reviews" ? (
            <ReviewsTab reviews={data.reviews} token={token} reload={reload} />
          ) : tab === "questions" ? (
            <QuestionsTab questions={data.questions} token={token} reload={reload} />
          ) : tab === "giftcards" ? (
            <GiftCardsTab giftCards={data.giftCards} token={token} reload={reload} />
          ) : tab === "appointments" ? (
            <AppointmentsTab appointments={data.appointments} token={token} reload={reload} />
          ) : tab === "buybacks" ? (
            <BuybacksTab buybacks={data.buybacks} token={token} reload={reload} />
          ) : tab === "savings" ? (
            <SavingsTab plans={data.savingsPlans} token={token} reload={reload} />
          ) : tab === "abandoned" ? (
            <AbandonedTab carts={data.abandonedCarts} token={token} reload={reload} />
          ) : tab === "leads" ? (
            <Leads leads={data.leads} token={token} />
          ) : tab === "repairs" ? (
            <Repairs repairs={data.repairs} onStatus={setRepairStatus} />
          ) : tab === "returns" ? (
            <Returns returns={data.returns} onStatus={setReturnStatus} />
          ) : (
            <Settings settings={data.settings} token={token} reload={reload} />
          )}
        </main>
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="border border-border p-6 bg-card">
      <Icon className="h-5 w-5 text-primary mb-3" />
      <p className="font-display text-3xl tabular-nums">{value}</p>
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mt-1">{label}</p>
    </div>
  );
}

function Overview({ data, onJump }: { data: AdminData; onJump: (t: Tab) => void }) {
  const { stats } = data;
  return (
    <div className="space-y-8">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Stat icon={IndianRupee} label="Revenue (paid)" value={inr(stats.revenue)} />
        <Stat icon={Package} label="Orders" value={String(stats.orders)} />
        <Stat icon={Users} label="Customers" value={String(stats.customers)} />
        <Stat icon={TrendingUp} label="Leads Captured" value={String(stats.leads)} />
        <Stat icon={Wrench} label="Pending Repairs" value={String(stats.pendingRepairs)} />
        <Stat icon={RotateCcw} label="Pending Returns" value={String(stats.pendingReturns)} />
      </div>

      {(stats.pendingRepairs > 0 ||
        stats.pendingReturns > 0 ||
        stats.appointments > 0 ||
        stats.questions > 0) && (
        <div className="flex flex-wrap gap-3">
          {stats.appointments > 0 && (
            <button
              onClick={() => onJump("appointments")}
              className="inline-flex items-center gap-2 text-xs border border-primary/30 text-primary px-3 py-2 hover:bg-primary/5 transition-colors"
            >
              <CalendarHeart className="h-3.5 w-3.5" /> {stats.appointments} appointment
              {stats.appointments > 1 ? "s" : ""} to confirm
            </button>
          )}
          {stats.questions > 0 && (
            <button
              onClick={() => onJump("questions")}
              className="inline-flex items-center gap-2 text-xs border border-primary/30 text-primary px-3 py-2 hover:bg-primary/5 transition-colors"
            >
              <MessageCircleQuestion className="h-3.5 w-3.5" /> {stats.questions} question
              {stats.questions > 1 ? "s" : ""} to answer
            </button>
          )}
          {stats.pendingReturns > 0 && (
            <button
              onClick={() => onJump("returns")}
              className="inline-flex items-center gap-2 text-xs border border-primary/30 text-primary px-3 py-2 hover:bg-primary/5 transition-colors"
            >
              <AlertTriangle className="h-3.5 w-3.5" /> {stats.pendingReturns} return
              {stats.pendingReturns > 1 ? "s" : ""} awaiting action
            </button>
          )}
          {stats.pendingRepairs > 0 && (
            <button
              onClick={() => onJump("repairs")}
              className="inline-flex items-center gap-2 text-xs border border-primary/30 text-primary px-3 py-2 hover:bg-primary/5 transition-colors"
            >
              <AlertTriangle className="h-3.5 w-3.5" /> {stats.pendingRepairs} repair
              {stats.pendingRepairs > 1 ? "s" : ""} to review
            </button>
          )}
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-xl">Latest Orders</h3>
          <button
            onClick={() => onJump("orders")}
            className="text-[11px] uppercase tracking-[0.22em] text-primary hover:underline"
          >
            View all →
          </button>
        </div>
        <Orders orders={data.orders.slice(0, 5)} onStatus={() => {}} compact />
      </div>
    </div>
  );
}

function StatusPill({ s }: { s: string }) {
  const tone =
    s === "delivered" || s === "completed" || s === "confirmed"
      ? "bg-primary/10 text-primary"
      : s === "cancelled"
        ? "bg-destructive/10 text-destructive"
        : "bg-secondary text-muted-foreground";
  return <span className={`text-[9px] uppercase tracking-[0.18em] px-2 py-0.5 ${tone}`}>{s}</span>;
}

function Orders({
  orders,
  onStatus,
  compact,
  token,
  reload,
}: {
  orders: AdminOrder[];
  onStatus: (id: string, s: string) => void;
  compact?: boolean;
  token?: string;
  reload?: () => void;
}) {
  const [detail, setDetail] = useState<AdminOrder | null>(null);
  const [manual, setManual] = useState(false);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const list = orders.filter((o) => {
    if (statusFilter && o.status !== statusFilter) return false;
    if (!q) return true;
    const n = q.toLowerCase();
    return (
      o.id.toLowerCase().includes(n) ||
      (o.address?.name ?? "").toLowerCase().includes(n) ||
      (o.address?.phone ?? "").includes(n)
    );
  });

  const exportCsv = () => {
    const rows: (string | number)[][] = [
      ["Order ID", "Date", "Customer", "Phone", "Status", "Payment", "Total", "Items"],
    ];
    orders.forEach((o) =>
      rows.push([
        o.id,
        new Date(o.createdAt).toLocaleString("en-IN"),
        o.address?.name ?? "Guest",
        o.address?.phone ?? "",
        o.status,
        `${o.payment?.status}/${o.payment?.method}`,
        o.total,
        o.items.map((i) => `${i.name} x${i.qty}`).join("; "),
      ]),
    );
    downloadCSV(`nihira-orders-${Date.now()}.csv`, rows);
  };

  if (orders.length === 0 && !compact)
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-display text-xl">Orders</h3>
          {token && (
            <button
              onClick={() => setManual(true)}
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] border border-border px-3 py-2 hover:border-primary"
            >
              <Plus className="h-3.5 w-3.5" /> Manual order
            </button>
          )}
        </div>
        <Empty text="No orders yet." />
        {manual && token && (
          <ManualOrderModal
            token={token}
            onClose={() => setManual(false)}
            onDone={() => {
              setManual(false);
              reload?.();
            }}
          />
        )}
      </div>
    );
  if (orders.length === 0) return <Empty text="No orders yet." />;

  return (
    <div>
      {!compact && (
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <h3 className="font-display text-xl mr-auto">
            Orders <span className="text-sm text-muted-foreground">({orders.length})</span>
          </h3>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search id / name / phone…"
            className="bg-card border border-border px-3 py-2 text-sm outline-none focus:border-primary w-48"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-card border border-border px-2 py-2 outline-none focus:border-primary capitalize"
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] border border-border px-3 py-2 hover:border-primary"
          >
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
          {token && (
            <button
              onClick={() => setManual(true)}
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] border border-border px-3 py-2 hover:border-primary"
            >
              <Plus className="h-3.5 w-3.5" /> Manual
            </button>
          )}
        </div>
      )}
      <div className="border border-border divide-y divide-border bg-card">
        {list.map((o) => (
          <div key={o.id} className="p-4 flex flex-wrap items-center gap-4">
            <button onClick={() => setDetail(o)} className="min-w-0 flex-1 text-left group">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium tabular-nums group-hover:text-primary transition-colors">
                  {o.id}
                </span>
                <StatusPill s={o.status} />
                <span className="text-[10px] text-muted-foreground">
                  {o.payment?.status === "paid" ? "Paid" : "Unpaid"} · {o.payment?.method}
                </span>
                {o.tracking?.number && (
                  <span className="text-[9px] uppercase tracking-[0.18em] text-primary inline-flex items-center gap-1">
                    <Truck className="h-3 w-3" /> {o.tracking.number}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1 truncate">
                {o.address?.name ?? "Guest"} ·{" "}
                {o.items.map((i) => `${i.name} ×${i.qty}`).join(", ")} · {fmtDate(o.createdAt)}
              </p>
            </button>
            <span className="text-sm tabular-nums shrink-0">{inr(o.total)}</span>
            {!compact && (
              <select
                value={o.status}
                onChange={(e) => onStatus(o.id, e.target.value)}
                className="text-xs bg-background border border-border px-2 py-1.5 outline-none focus:border-primary capitalize"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>
      {detail && (
        <OrderDetailModal
          order={detail}
          token={token}
          onClose={() => setDetail(null)}
          onSaved={() => {
            setDetail(null);
            reload?.();
          }}
        />
      )}
      {manual && token && (
        <ManualOrderModal
          token={token}
          onClose={() => setManual(false)}
          onDone={() => {
            setManual(false);
            reload?.();
          }}
        />
      )}
    </div>
  );
}

function Modal({
  children,
  onClose,
  wide,
}: {
  children: React.ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] bg-black/50 flex items-start justify-center overflow-y-auto p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className={`bg-card border border-border w-full ${wide ? "max-w-3xl" : "max-w-lg"} my-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

function OrderDetailModal({
  order,
  token,
  onClose,
  onSaved,
}: {
  order: AdminOrder;
  token?: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [num, setNum] = useState(order.tracking?.number ?? "");
  const [carrier, setCarrier] = useState(order.tracking?.carrier ?? "");
  const [busy, setBusy] = useState(false);

  const saveTracking = async () => {
    if (!token) return;
    setBusy(true);
    await adminSetTrackingFn({
      data: { token, orderId: order.id, number: num.trim(), carrier: carrier.trim() },
    });
    setBusy(false);
    onSaved();
  };

  return (
    <Modal onClose={onClose} wide>
      <div className="flex items-center justify-between p-5 border-b border-border print:hidden">
        <h3 className="font-display text-xl">Order {order.id}</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] border border-border px-3 py-2 hover:border-primary"
          >
            <Printer className="h-3.5 w-3.5" /> Invoice
          </button>
          <button onClick={onClose} aria-label="Close">
            <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
          </button>
        </div>
      </div>
      <div className="p-6 space-y-6 print:p-0" id="invoice">
        <div className="hidden print:block mb-6">
          <p className="font-display text-2xl tracking-[0.2em] uppercase">House of Nihira</p>
          <p className="text-xs text-muted-foreground">
            Invoice · {order.id} · {new Date(order.createdAt).toLocaleDateString("en-IN")}
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
              Customer
            </p>
            <p>{order.address?.name ?? "Guest"}</p>
            {order.address?.phone && (
              <p className="text-muted-foreground">+91 {order.address.phone}</p>
            )}
            {order.address?.email && <p className="text-muted-foreground">{order.address.email}</p>}
            <p className="text-muted-foreground mt-1">
              {[order.address?.line1, order.address?.city, order.address?.pincode]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
              Order
            </p>
            <p>
              Status: <span className="capitalize">{order.status}</span>
            </p>
            <p>
              Payment: {order.payment?.status} · {order.payment?.method}
            </p>
            {order.payment?.pointsUsed ? (
              <p className="text-muted-foreground">Points used: {order.payment.pointsUsed}</p>
            ) : null}
            {order.payment?.giftUsed ? (
              <p className="text-muted-foreground">
                Gift card: {inr(order.payment.giftUsed)} ({order.payment.giftCode})
              </p>
            ) : null}
          </div>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[10px] uppercase tracking-[0.18em] text-muted-foreground border-b border-border">
              <th className="py-2">Item</th>
              <th>SKU</th>
              <th className="text-center">Qty</th>
              <th className="text-right">Price</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((i, idx: number) => (
              <tr key={idx} className="border-b border-border/60">
                <td className="py-2">
                  {i.name}
                  {i.size ? ` · ${i.size}` : ""}
                  {i.engraving ? (
                    <span className="block text-[11px] text-primary">
                      ✦ Engraving: “{i.engraving}”
                    </span>
                  ) : null}
                </td>
                <td className="text-muted-foreground">{i.sku}</td>
                <td className="text-center tabular-nums">{i.qty}</td>
                <td className="text-right tabular-nums">{inr(i.price * i.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {order.giftMessage && (
          <div className="border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
            <span className="text-[10px] uppercase tracking-[0.2em] text-primary">
              Gift message
            </span>
            <p className="mt-1 italic">“{order.giftMessage}”</p>
          </div>
        )}
        <div className="ml-auto sm:w-56 text-sm space-y-1">
          <Row label="Subtotal" value={inr(order.subtotal)} />
          {order.discount > 0 && <Row label="Discount" value={`− ${inr(order.discount)}`} />}
          <Row label="GST" value={inr(order.tax)} />
          <div className="flex justify-between pt-2 border-t border-border font-medium">
            <span>Total</span>
            <span className="tabular-nums">{inr(order.total)}</span>
          </div>
        </div>

        {token && (
          <div className="border-t border-border pt-5 print:hidden">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-3 inline-flex items-center gap-2">
              <Truck className="h-3.5 w-3.5" /> Shipping tracking
            </p>
            <div className="flex flex-wrap gap-2">
              <input
                value={num}
                onChange={(e) => setNum(e.target.value)}
                placeholder="Tracking number"
                className="flex-1 min-w-[140px] bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <input
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                placeholder="Carrier (e.g. FedEx)"
                className="flex-1 min-w-[140px] bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <button
                onClick={saveTracking}
                disabled={busy}
                className="bg-primary text-primary-foreground px-5 py-2 text-[11px] uppercase tracking-[0.22em] hover:opacity-90 disabled:opacity-50"
              >
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Shows on the customer's Track Order page.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}

function ManualOrderModal({
  token,
  onClose,
  onDone,
}: {
  token: string;
  onClose: () => void;
  onDone: () => void;
}) {
  const [rows, setRows] = useState<{ productId: string; qty: number }[]>([
    { productId: PRODUCTS[0]?.id ?? "", qty: 1 },
  ]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState("cod");
  const [markPaid, setMarkPaid] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const total = rows.reduce((s, r) => {
    const p = PRODUCTS.find((x) => x.id === r.productId);
    return s + (p ? p.price * r.qty : 0);
  }, 0);

  const submit = async () => {
    if (!name.trim()) {
      setErr("Customer name required");
      return;
    }
    setBusy(true);
    setErr("");
    const items = rows.map((r) => {
      const p = PRODUCTS.find((x) => x.id === r.productId)!;
      return { productId: p.id, name: p.name, sku: p.sku, qty: r.qty, price: p.price };
    });
    const res = await adminCreateOrderFn({
      data: {
        token,
        items,
        address: { name: name.trim(), phone: phone.trim() },
        paymentMethod: method,
        markPaid,
      },
    });
    setBusy(false);
    if (res.ok) onDone();
    else setErr(res.error ?? "Could not create order");
  };

  return (
    <Modal onClose={onClose}>
      <div className="flex items-center justify-between p-5 border-b border-border">
        <h3 className="font-display text-xl">Manual order</h3>
        <button onClick={onClose} aria-label="Close">
          <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
        </button>
      </div>
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Customer name"
            className="bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
          />
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone"
            className="bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </div>
        <div className="space-y-2">
          {rows.map((r, idx) => (
            <div key={idx} className="flex gap-2">
              <select
                value={r.productId}
                onChange={(e) =>
                  setRows((rs) =>
                    rs.map((x, i) => (i === idx ? { ...x, productId: e.target.value } : x)),
                  )
                }
                className="flex-1 bg-background border border-border px-2 py-2 text-sm outline-none focus:border-primary"
              >
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {inr(p.price)}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={r.qty}
                onChange={(e) =>
                  setRows((rs) =>
                    rs.map((x, i) =>
                      i === idx ? { ...x, qty: Math.max(1, parseInt(e.target.value) || 1) } : x,
                    ),
                  )
                }
                className="w-16 bg-background border border-border px-2 py-2 text-sm text-center outline-none focus:border-primary"
              />
              {rows.length > 1 && (
                <button
                  onClick={() => setRows((rs) => rs.filter((_, i) => i !== idx))}
                  className="px-2 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
          <button
            onClick={() => setRows((rs) => [...rs, { productId: PRODUCTS[0]?.id ?? "", qty: 1 }])}
            className="text-[11px] uppercase tracking-[0.2em] text-primary inline-flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add item
          </button>
        </div>
        <div className="flex items-center justify-between gap-3">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="bg-background border border-border px-2 py-2 text-sm outline-none focus:border-primary"
          >
            <option value="cod">COD</option>
            <option value="upi">UPI</option>
            <option value="razorpay">Card/Online</option>
          </select>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={markPaid}
              onChange={(e) => setMarkPaid(e.target.checked)}
              className="accent-primary"
            />{" "}
            Mark as paid
          </label>
          <span className="ml-auto text-sm tabular-nums">Total: {inr(total)}</span>
        </div>
        {err && <p className="text-xs text-destructive">{err}</p>}
        <button
          onClick={submit}
          disabled={busy}
          className="w-full bg-primary text-primary-foreground py-3 text-[11px] uppercase tracking-[0.24em] hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "Creating…" : "Create order"}
        </button>
      </div>
    </Modal>
  );
}

function Customers({
  users,
  orders,
  token,
  reload,
}: {
  users: AdminUser[];
  orders: AdminOrder[];
  token: string;
  reload: () => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [adjust, setAdjust] = useState("");
  const [busy, setBusy] = useState(false);

  if (users.length === 0) return <Empty text="No customers yet." />;

  const list = users.filter(
    (u) =>
      !q ||
      u.name?.toLowerCase().includes(q.toLowerCase()) ||
      (u.phone ?? "").includes(q) ||
      (u.email ?? "").toLowerCase().includes(q.toLowerCase()),
  );

  const exportCsv = () => {
    const rows: (string | number)[][] = [["Name", "Phone", "Email", "Points", "Orders", "Joined"]];
    users.forEach((u) => {
      const cnt = orders.filter((o) => o.userId === u.id).length;
      rows.push([
        u.name ?? "",
        u.phone ?? "",
        u.email ?? "",
        u.points ?? 0,
        cnt,
        new Date(u.createdAt).toLocaleDateString("en-IN"),
      ]);
    });
    downloadCSV(`nihira-customers-${Date.now()}.csv`, rows);
  };

  const doAdjust = async (userId: string, sign: number) => {
    const v = parseInt(adjust);
    if (isNaN(v) || v === 0) return;
    setBusy(true);
    await adminAdjustPointsFn({ data: { token, userId, delta: sign * Math.abs(v) } });
    setBusy(false);
    setAdjust("");
    reload();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <h3 className="font-display text-xl mr-auto">
          Customers <span className="text-sm text-muted-foreground">({users.length})</span>
        </h3>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search…"
          className="bg-card border border-border px-3 py-2 text-sm outline-none focus:border-primary w-48"
        />
        <button
          onClick={exportCsv}
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] border border-border px-3 py-2 hover:border-primary"
        >
          <Download className="h-3.5 w-3.5" /> CSV
        </button>
      </div>
      <div className="border border-border divide-y divide-border bg-card">
        {list.map((u) => {
          const myOrders = orders.filter((o) => o.userId === u.id);
          const spent = myOrders
            .filter((o) => o.payment?.status === "paid")
            .reduce((s, o) => s + o.total, 0);
          const isOpen = open === u.id;
          return (
            <div key={u.id} className="p-4">
              <button
                onClick={() => {
                  setOpen(isOpen ? null : u.id);
                  setAdjust("");
                }}
                className="w-full flex items-center justify-between gap-4 text-left"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">{u.name}</p>
                  <p className="text-xs text-muted-foreground">
                    +91 {u.phone}
                    {u.email ? ` · ${u.email}` : ""}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm tabular-nums text-primary">
                    {(u.points ?? 0).toLocaleString("en-IN")} pts
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {myOrders.length} order{myOrders.length !== 1 ? "s" : ""} · {inr(spent)}
                  </p>
                </div>
              </button>
              {isOpen && (
                <div className="mt-4 pl-1 border-l-2 border-primary/30 ml-1 space-y-4">
                  <div className="pl-4">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
                      Order history
                    </p>
                    {myOrders.length === 0 ? (
                      <p className="text-xs text-muted-foreground">No orders yet.</p>
                    ) : (
                      <ul className="space-y-1">
                        {myOrders.map((o) => (
                          <li key={o.id} className="text-xs flex justify-between gap-3">
                            <span className="tabular-nums">
                              {o.id} ·{" "}
                              <span className="capitalize text-muted-foreground">{o.status}</span>
                            </span>
                            <span className="tabular-nums">{inr(o.total)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="pl-4">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
                      Adjust loyalty points
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        value={adjust}
                        onChange={(e) => setAdjust(e.target.value.replace(/\D/g, ""))}
                        placeholder="Amount"
                        className="w-24 bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                      />
                      <button
                        onClick={() => doAdjust(u.id, 1)}
                        disabled={busy}
                        className="px-3 py-2 text-[11px] uppercase tracking-[0.2em] border border-border hover:border-primary disabled:opacity-50"
                      >
                        + Add
                      </button>
                      <button
                        onClick={() => doAdjust(u.id, -1)}
                        disabled={busy}
                        className="px-3 py-2 text-[11px] uppercase tracking-[0.2em] border border-border hover:border-destructive disabled:opacity-50"
                      >
                        − Deduct
                      </button>
                      {u.phone && (
                        <a
                          href={`https://wa.me/91${u.phone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-auto text-[11px] uppercase tracking-[0.2em] text-primary"
                        >
                          WhatsApp →
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Leads({ leads, token }: { leads: AdminLead[]; token: string }) {
  return (
    <div className="space-y-8">
      <NewsletterComposer token={token} />
      <div>
        <h3 className="font-display text-xl mb-4">
          Subscribers <span className="text-sm text-muted-foreground">({leads.length})</span>
        </h3>
        {leads.length === 0 ? <Empty text="No leads captured yet." /> : <LeadsList leads={leads} />}
      </div>
    </div>
  );
}

function NewsletterComposer({ token }: { token: string }) {
  const [audience, setAudience] = useState<number | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    adminNewsletterAudienceFn({ data: { token } }).then((r) => {
      if (r.ok) setAudience(r.count);
    });
  }, [token]);

  const send = async () => {
    if (!subject.trim() || !body.trim()) {
      setMsg("Subject and message are required.");
      return;
    }
    if (!confirm(`Send this email to ${audience ?? 0} subscriber(s)?`)) return;
    setBusy(true);
    setMsg("");
    const res = await adminSendNewsletterFn({
      data: { token, subject: subject.trim(), body: body.trim() },
    });
    setBusy(false);
    if (res.ok) {
      setMsg(`Sent to ${res.sent} subscriber(s).`);
      setSubject("");
      setBody("");
    } else setMsg(res.error ?? "Could not send");
  };

  return (
    <div className="border border-border bg-card p-6">
      <div className="flex items-center justify-between mb-1">
        <h3 className="font-display text-xl inline-flex items-center gap-2">
          <Mail className="h-4 w-4 text-primary" /> Newsletter campaign
        </h3>
        <span className="text-xs text-muted-foreground">{audience ?? "…"} recipients</span>
      </div>
      <p className="text-[11px] text-muted-foreground mb-4">
        Emails every subscriber + customer with an email on file. Requires RESEND_API_KEY to
        actually deliver (otherwise logged).
      </p>
      <input
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        placeholder="Subject"
        className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary mb-3"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={5}
        placeholder="Write your message… (blank lines start new paragraphs)"
        className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary resize-none"
      />
      {msg && <p className="mt-3 text-sm text-primary">{msg}</p>}
      <button
        onClick={send}
        disabled={busy}
        className="mt-4 bg-primary text-primary-foreground px-6 py-3 text-[11px] uppercase tracking-[0.24em] hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Sending…" : "Send campaign"}
      </button>
    </div>
  );
}

function LeadsList({ leads }: { leads: AdminLead[] }) {
  return (
    <div className="border border-border divide-y divide-border bg-card">
      {leads.map((l) => (
        <div key={l.id} className="p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Mail className="h-4 w-4 text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-sm truncate">{l.email}</p>
              <p className="text-xs text-muted-foreground">
                {l.source}
                {l.rewardCode ? ` · ${l.rewardCode}` : ""}
              </p>
            </div>
          </div>
          <span className="text-[10px] text-muted-foreground shrink-0">{fmtDate(l.createdAt)}</span>
        </div>
      ))}
    </div>
  );
}

// ── WhatsApp / product inquiries ────────────────────────────────────────────
const INQUIRY_BADGE: Record<string, string> = {
  new: "bg-primary/15 text-primary",
  contacted: "bg-amber-100 text-amber-700",
  converted: "bg-emerald-100 text-emerald-700",
  closed: "bg-secondary text-muted-foreground",
};

function InquiriesTab({
  inquiries,
  token,
  reload,
}: {
  inquiries: AdminInquiry[];
  token: string;
  reload: () => void;
}) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState<string | null>(null);

  const setStatus = async (id: string, status: string) => {
    setBusy(id);
    await adminSetInquiryStatusFn({ data: { token, id, status } });
    setBusy(null);
    reload();
  };

  const filtered = inquiries.filter((i) => {
    if (filter !== "all" && i.status !== filter) return false;
    if (!q.trim()) return true;
    const hay = `${i.name} ${i.phone} ${i.email ?? ""} ${i.productName ?? ""}`.toLowerCase();
    return hay.includes(q.trim().toLowerCase());
  });

  const exportCSV = () => {
    const rows: (string | number)[][] = [
      ["Date", "Name", "Phone", "Email", "Product", "Message", "Status", "Note"],
      ...inquiries.map((i) => [
        fmtDate(i.createdAt),
        i.name,
        i.phone,
        i.email ?? "",
        i.productName ?? "",
        i.message ?? "",
        i.status,
        i.note ?? "",
      ]),
    ];
    downloadCSV(`nihira-inquiries-${Date.now()}.csv`, rows);
  };

  const counts = INQUIRY_STATUSES.reduce(
    (acc, s) => ({ ...acc, [s]: inquiries.filter((i) => i.status === s).length }),
    {} as Record<string, number>,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl">
            WhatsApp Inquiries{" "}
            <span className="text-sm text-muted-foreground">({inquiries.length})</span>
          </h3>
          <p className="text-[11px] text-muted-foreground mt-1">
            Leads captured when a visitor taps “Connect on WhatsApp” on a product.
          </p>
        </div>
        <button
          onClick={exportCSV}
          disabled={inquiries.length === 0}
          className="inline-flex items-center gap-2 border border-border px-4 py-2.5 text-[11px] uppercase tracking-[0.2em] hover:border-foreground transition-colors disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {["all", ...INQUIRY_STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] border transition-colors ${
              filter === s
                ? "bg-foreground text-background border-foreground"
                : "border-border hover:border-foreground"
            }`}
          >
            {s}
            {s !== "all" && counts[s] ? ` ${counts[s]}` : ""}
          </button>
        ))}
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, phone, product…"
          className="ml-auto bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary min-w-[12rem]"
        />
      </div>

      {filtered.length === 0 ? (
        <Empty text="No inquiries yet." />
      ) : (
        <div className="border border-border divide-y divide-border bg-card">
          {filtered.map((i) => (
            <div key={i.id} className="p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium">{i.name}</p>
                    <span
                      className={`px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] ${INQUIRY_BADGE[i.status] ?? "bg-secondary"}`}
                    >
                      {i.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {i.productName ? `${i.productName} · ` : ""}
                    {i.phone}
                    {i.email ? ` · ${i.email}` : ""}
                  </p>
                  {i.message && (
                    <p className="text-xs text-foreground/70 mt-1 italic">“{i.message}”</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`https://wa.me/${i.phone.replace(/[^\d]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[#25D366]/60 text-[#1a9e4b] px-3 py-2 text-[10px] uppercase tracking-[0.18em] hover:bg-[#25D366] hover:text-white transition-colors"
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> Reply
                  </a>
                  <select
                    value={i.status}
                    disabled={busy === i.id}
                    onChange={(e) => setStatus(i.id, e.target.value)}
                    className="bg-background border border-border px-2.5 py-2 text-xs outline-none focus:border-primary disabled:opacity-50"
                  >
                    {INQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <span className="text-[10px] text-muted-foreground hidden lg:inline">
                    {fmtDate(i.createdAt)}
                  </span>
                </div>
              </div>
              <NoteField token={token} inquiry={i} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Internal follow-up note on an inquiry — saves on blur.
function NoteField({ token, inquiry }: { token: string; inquiry: AdminInquiry }) {
  const [note, setNote] = useState(inquiry.note ?? "");
  const [saved, setSaved] = useState(false);
  const dirty = note !== (inquiry.note ?? "");

  const save = async () => {
    if (!dirty) return;
    await adminSetInquiryNoteFn({ data: { token, id: inquiry.id, note } });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="flex items-center gap-2">
      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        onBlur={save}
        placeholder="Add an internal note (follow-up, quote sent, etc.)"
        className="flex-1 bg-secondary/40 border border-border px-3 py-2 text-xs outline-none focus:border-primary"
      />
      {saved ? (
        <Check className="h-4 w-4 text-primary shrink-0" />
      ) : dirty ? (
        <button
          onClick={save}
          className="text-[10px] uppercase tracking-[0.18em] text-primary shrink-0"
        >
          Save
        </button>
      ) : null}
    </div>
  );
}

// ── Content pages (CMS) ─────────────────────────────────────────────────────
const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const EMPTY_PAGE = {
  id: undefined as string | undefined,
  slug: "",
  title: "",
  body: "",
  published: true,
  seoTitle: "",
  seoDescription: "",
  showInFooter: false,
};

function PagesTab({ token }: { token: string }) {
  const [pages, setPages] = useState<Page[]>([]);
  const [editing, setEditing] = useState<typeof EMPTY_PAGE | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = () =>
    adminListPagesFn({ data: { token } }).then((r) => {
      if (r.ok) setPages(r.pages);
    });
  useEffect(() => {
    load();
  }, [token]);

  const startNew = () => {
    setErr("");
    setSlugTouched(false);
    setEditing({ ...EMPTY_PAGE });
  };
  const startEdit = (p: Page) => {
    setErr("");
    setSlugTouched(true);
    setEditing({
      id: p.id,
      slug: p.slug,
      title: p.title,
      body: p.body,
      published: p.published,
      seoTitle: p.seoTitle ?? "",
      seoDescription: p.seoDescription ?? "",
      showInFooter: p.showInFooter ?? false,
    });
  };

  const save = async () => {
    if (!editing) return;
    setBusy(true);
    setErr("");
    const res = await adminUpsertPageFn({ data: { token, ...editing } });
    setBusy(false);
    if (res.ok) {
      setEditing(null);
      load();
    } else setErr(res.error ?? "Could not save");
  };

  const remove = async (p: Page) => {
    if (!confirm(`Delete page “${p.title}”? This cannot be undone.`)) return;
    await adminDeletePageFn({ data: { token, id: p.id } });
    load();
  };

  if (editing) {
    const set = (k: keyof typeof EMPTY_PAGE, v: string | boolean) =>
      setEditing((e) => (e ? { ...e, [k]: v } : e));
    return (
      <div className="max-w-3xl space-y-5">
        <button
          onClick={() => setEditing(null)}
          className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground hover:text-foreground"
        >
          ← All pages
        </button>
        <h3 className="font-display text-2xl">{editing.id ? "Edit page" : "New page"}</h3>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            Title
          </label>
          <input
            value={editing.title}
            onChange={(e) => {
              set("title", e.target.value);
              if (!slugTouched && !editing.id) set("slug", slugify(e.target.value));
            }}
            className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            URL slug
          </label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">/pages/</span>
            <input
              value={editing.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", slugify(e.target.value));
              }}
              className="flex-1 bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            Content
          </label>
          <textarea
            value={editing.body}
            onChange={(e) => set("body", e.target.value)}
            rows={12}
            placeholder="Write your page content. Leave a blank line between paragraphs. Lines starting with # become headings."
            className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary resize-y leading-relaxed"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
              SEO title
            </label>
            <input
              value={editing.seoTitle}
              onChange={(e) => set("seoTitle", e.target.value)}
              placeholder={editing.title}
              className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
              SEO description
            </label>
            <input
              value={editing.seoDescription}
              onChange={(e) => set("seoDescription", e.target.value)}
              className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={editing.published}
              onChange={(e) => set("published", e.target.checked)}
              className="accent-primary h-4 w-4"
            />
            Published
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={editing.showInFooter}
              onChange={(e) => set("showInFooter", e.target.checked)}
              className="accent-primary h-4 w-4"
            />
            Show link in footer
          </label>
        </div>

        {err && <p className="text-sm text-destructive">{err}</p>}
        <div className="flex items-center gap-3">
          <button
            onClick={save}
            disabled={busy}
            className="bg-primary text-primary-foreground px-8 py-3 text-[11px] uppercase tracking-[0.24em] hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save page"}
          </button>
          {editing.id && editing.published && (
            <a
              href={`/pages/${editing.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
            >
              <Eye className="h-3.5 w-3.5" /> View
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl">
            Pages <span className="text-sm text-muted-foreground">({pages.length})</span>
          </h3>
          <p className="text-[11px] text-muted-foreground mt-1">
            Create and edit content pages — About, Privacy, Terms, FAQ or anything custom.
          </p>
        </div>
        <button
          onClick={startNew}
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 text-[11px] uppercase tracking-[0.24em] hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" /> New page
        </button>
      </div>

      {pages.length === 0 ? (
        <Empty text="No pages yet. Create your first one." />
      ) : (
        <div className="border border-border divide-y divide-border bg-card">
          {pages.map((p) => (
            <div key={p.id} className="p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium truncate">{p.title}</p>
                  <span
                    className={`px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] ${p.published ? "bg-emerald-100 text-emerald-700" : "bg-secondary text-muted-foreground"}`}
                  >
                    {p.published ? "Live" : "Draft"}
                  </span>
                  {p.showInFooter && (
                    <span className="px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] bg-primary/15 text-primary">
                      Footer
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">/pages/{p.slug}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => startEdit(p)}
                  className="p-2 hover:bg-secondary transition-colors"
                  aria-label="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => remove(p)}
                  className="p-2 hover:bg-secondary text-destructive transition-colors"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Repairs({
  repairs,
  onStatus,
}: {
  repairs: AdminRepair[];
  onStatus: (id: string, s: string) => void;
}) {
  if (repairs.length === 0) return <Empty text="No repair requests yet." />;
  return (
    <div className="border border-border divide-y divide-border bg-card">
      {repairs.map((r) => (
        <div key={r.id} className="p-4 flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{r.name}</span>
              <StatusPill s={r.status} />
              <span className="text-[10px] uppercase tracking-[0.18em] text-primary">
                {r.service}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 truncate">
              {r.phone} · {r.description}
            </p>
          </div>
          <select
            value={r.status}
            onChange={(e) => onStatus(r.id, e.target.value)}
            className="text-xs bg-background border border-border px-2 py-1.5 outline-none focus:border-primary capitalize"
          >
            {REPAIR_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}

function Returns({
  returns,
  onStatus,
}: {
  returns: AdminReturn[];
  onStatus: (id: string, s: string) => void;
}) {
  if (returns.length === 0) return <Empty text="No return requests yet." />;
  return (
    <div className="border border-border divide-y divide-border bg-card">
      {returns.map((r) => (
        <div key={r.id} className="p-4 flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{r.name}</span>
              <StatusPill s={r.status} />
              <span className="text-[10px] uppercase tracking-[0.18em] text-primary capitalize">
                {r.type}
              </span>
              <span className="text-[10px] tabular-nums text-muted-foreground">{r.orderId}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 truncate">
              {r.reason}
              {r.notes ? ` · ${r.notes}` : ""}
              {r.email ? ` · ${r.email}` : ""}
            </p>
          </div>
          <select
            value={r.status}
            onChange={(e) => onStatus(r.id, e.target.value)}
            className="text-xs bg-background border border-border px-2 py-1.5 outline-none focus:border-primary capitalize"
          >
            {RETURN_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}

interface Override {
  productId: string;
  name?: string;
  price?: number;
  salePrice?: number;
  image?: string;
  images?: string[];
  description?: string;
  collection?: string;
  certification?: string;
  sizes?: string[];
  weightGrams?: number;
  specs?: { label: string; value: string }[];
  active?: boolean;
  featured?: boolean;
  video?: string;
  dynamicPricing?: boolean;
  karat?: number;
  makingPct?: number;
  stoneValue?: number;
}

/**
 * Read an uploaded image file, downscale it to fit `maxDim`, and return a
 * compressed JPEG data URL. Keeps the stored override small enough for the DB
 * while avoiding any need for a file server (works on Cloudflare Workers).
 */
function fileToDataUrl(file: File, maxDim = 1000, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unsupported"));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Could not read that image"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Could not read that file"));
    reader.readAsDataURL(file);
  });
}

/**
 * Downscale an uploaded image, then store it and return the value to save on the
 * product. Once R2 is configured this is a public CDN URL; until then it's the
 * compressed base64 data URL (unchanged behaviour), so uploads never break.
 */
async function fileToStoredUrl(file: File, maxDim = 1920, quality = 0.85): Promise<string> {
  const dataUri = await fileToDataUrl(file, maxDim, quality);
  try {
    const token = sessionStorage.getItem(TOKEN_KEY) || undefined;
    const res = await uploadImageFn({ data: { token, dataUri } });
    if (res?.ok && res.url) return res.url;
  } catch {
    /* fall back to the inline data URL */
  }
  return dataUri;
}

/** Manage a product's gallery: upload (multi), add by URL, remove, reorder. */
function GalleryUploader({
  images,
  onChange,
  max = 6,
}: {
  images: string[];
  onChange: (imgs: string[]) => void;
  max?: number;
}) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [err, setErr] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const addFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setErr("");
    try {
      const slots = Math.max(0, max - images.length);
      const picked = Array.from(files)
        .filter((f) => f.type.startsWith("image/"))
        .slice(0, slots);
      const urls: string[] = [];
      for (const file of picked) urls.push(await fileToStoredUrl(file));
      if (urls.length) onChange([...images, ...urls].slice(0, max));
    } catch {
      setErr("Could not process one of the images");
    } finally {
      setUploading(false);
    }
  };

  const addUrl = () => {
    const u = urlInput.trim();
    if (!u) return;
    onChange([...images, u].slice(0, max));
    setUrlInput("");
  };

  const removeAt = (i: number) => onChange(images.filter((_, idx) => idx !== i));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const makeMain = (i: number) => {
    if (i === 0) return;
    const next = [...images];
    const [x] = next.splice(i, 1);
    next.unshift(x);
    onChange(next);
  };

  return (
    <div
      onDragOver={(ev) => {
        ev.preventDefault();
        if (images.length < max) setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(ev) => {
        ev.preventDefault();
        setDragOver(false);
        addFiles(ev.dataTransfer.files);
      }}
      className={
        dragOver ? "rounded-sm ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
      }
    >
      <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">
        Images ({images.length}/{max}) — first is the main image, drag files here to add
      </label>
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {images.map((src, i) => (
            <div
              key={i}
              className="relative w-16 h-16 bg-secondary border border-border overflow-hidden group"
            >
              <img
                src={src}
                alt=""
                className="h-full w-full object-cover"
                onError={(ev) => ((ev.target as HTMLImageElement).style.opacity = "0.2")}
              />
              {i === 0 ? (
                <span className="absolute top-0 left-0 bg-primary text-primary-foreground text-[8px] px-1 leading-tight">
                  Main
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makeMain(i)}
                  className="absolute top-0 right-0 bg-black/55 text-white p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Make main image"
                  title="Make main image"
                >
                  <Star className="h-3 w-3" />
                </button>
              )}
              <div className="absolute bottom-0 inset-x-0 flex items-center justify-between bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  className="text-white text-sm px-1 disabled:opacity-30"
                  aria-label="Move left"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => removeAt(i)}
                  className="text-white px-1"
                  aria-label="Remove image"
                >
                  <X className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === images.length - 1}
                  className="text-white text-sm px-1 disabled:opacity-30"
                  aria-label="Move right"
                >
                  ›
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {images.length < max && (
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-2 cursor-pointer bg-background border border-border px-3 py-2 text-[11px] uppercase tracking-[0.2em] hover:border-primary transition-colors shrink-0">
            <Upload className="h-3.5 w-3.5" /> {uploading ? "Processing…" : "Add images"}
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              disabled={uploading}
              onChange={(ev) => {
                addFiles(ev.target.files);
                ev.target.value = "";
              }}
            />
          </label>
          <input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addUrl();
              }
            }}
            placeholder="…or paste an image URL + Enter"
            className="flex-1 min-w-0 bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </div>
      )}
      {err && <p className="text-xs text-destructive mt-1">{err}</p>}
    </div>
  );
}

// ── Gold-linked pricing (client mirror of the server formula) ─────────────────
const KARATS = [24, 22, 18, 14] as const;
const karatRateOf = (k24: number, karat: number) => k24 * (karat / 24);

/** price = weight × karat rate × (1 + making%) + stone value. Null if no weight/karat. */
function computeDynamicOf(
  cfg: { weightGrams?: number; karat?: number; makingPct?: number; stoneValue?: number },
  k24: number,
): number | null {
  const w = cfg.weightGrams ?? 0;
  const k = cfg.karat ?? 0;
  if (w <= 0 || k <= 0) return null;
  const gold = w * karatRateOf(k24, k);
  return Math.max(0, Math.round(gold * (1 + (cfg.makingPct ?? 0) / 100) + (cfg.stoneValue ?? 0)));
}

/** Infer karat from a product's metal spec / meta text; default 22K. */
function inferKarat(p: Product): number {
  const hay = `${p.meta ?? ""} ${(p.specs ?? []).map((s) => `${s.label} ${s.value}`).join(" ")}`;
  const m = hay.match(/(\d{2})\s*k/i);
  const k = m ? parseInt(m[1]) : 22;
  return (KARATS as readonly number[]).includes(k) ? k : 22;
}

/**
 * Back-solve config so the computed price equals the current price at today's rate,
 * then it floats with gold. Making defaults to 12%; the stone value absorbs the
 * non-gold remainder (or making is reduced when gold alone already exceeds price).
 */
function autoConfigOf(price: number, weightGrams: number, karat: number, k24: number) {
  const goldRaw = weightGrams * karatRateOf(k24, karat);
  if (goldRaw <= 0) return { weightGrams, karat, makingPct: 0, stoneValue: price };
  let makingPct = 12;
  let stoneValue = Math.round(price - goldRaw * 1.12);
  // When the listed price sits below gold value (light/demo pricing), a positive
  // making can't preserve it, so back-solve making instead (may go negative).
  if (stoneValue < 0) {
    stoneValue = 0;
    makingPct = Math.round((price / goldRaw - 1) * 10000) / 100;
  }
  return { weightGrams, karat, makingPct, stoneValue };
}

function Products({
  token,
  customProducts = [],
  reload,
}: {
  token: string;
  customProducts?: AdminProduct[];
  reload?: () => void;
}) {
  const [stockMap, setStockMap] = useState<Record<string, number>>({});
  const [overrides, setOverrides] = useState<Record<string, Override>>({});
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<{
    name: string;
    price: string;
    salePrice: string;
    images: string[];
    video: string;
    description: string;
    collection: string;
    certification: string;
    sizes: string;
    weight: string;
    specs: string;
    dynamic: boolean;
    karat: string;
    making: string;
    stone: string;
  }>({
    name: "",
    price: "",
    salePrice: "",
    images: [],
    video: "",
    description: "",
    collection: "",
    certification: "",
    sizes: "",
    weight: "",
    specs: "",
    dynamic: false,
    karat: "22",
    making: "12",
    stone: "0",
  });
  const [formErr, setFormErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [bulk, setBulk] = useState(false);
  const [catFilter, setCatFilter] = useState<"all" | Category>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "sale" | "low" | "hidden" | "featured">(
    "all",
  );
  const [sortBy, setSortBy] = useState<"cat" | "name" | "price-desc" | "price-asc" | "stock">(
    "cat",
  );
  const [editCustom, setEditCustom] = useState<AdminProduct | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [rate24, setRate24] = useState<number | null>(null);

  const applyOverrides = (rows: Override[]) => {
    const m: Record<string, Override> = {};
    rows.forEach((o) => (m[o.productId] = o));
    setOverrides(m);
  };

  useEffect(() => {
    goldRatesFn()
      .then((r) => setRate24(r.k24))
      .catch(() => {});
    adminInventoryFn({ data: { token } }).then((r) => {
      if (r.ok) {
        const m: Record<string, number> = {};
        r.stock.forEach((s) => (m[s.productId] = s.stock));
        setStockMap(m);
      }
    });
    adminProductsFn({ data: { token } }).then((r) => {
      if (r.ok) applyOverrides(r.overrides);
    });
  }, [token]);

  // Effective product values (admin override merged over the catalog default)
  const eff = (p: Product) => {
    const o = overrides[p.id] ?? {};
    const images = o.images && o.images.length ? o.images : p.gallery;
    return {
      name: o.name ?? p.name,
      price: o.price ?? p.price,
      image: o.image ?? images[0],
      images,
      active: o.active ?? true,
      featured: o.featured ?? p.featured ?? false,
      video: o.video ?? p.video ?? "",
      edited: !!(
        o.name !== undefined ||
        o.price !== undefined ||
        o.image !== undefined ||
        (o.images && o.images.length)
      ),
    };
  };

  const toggleFeatured = async (p: Product) => {
    const res = await adminSetProductFn({
      data: { token, productId: p.id, patch: { featured: !eff(p).featured } },
    });
    if (res.ok) applyOverrides(res.overrides);
  };

  const saveStock = async (id: string) => {
    const v = parseInt(edits[id] ?? "");
    if (isNaN(v)) return;
    await adminSetStockFn({ data: { token, productId: id, stock: v } });
    setStockMap((m) => ({ ...m, [id]: Math.max(0, v) }));
    setEdits((e) => {
      const n = { ...e };
      delete n[id];
      return n;
    });
    setSaved(id);
    setTimeout(() => setSaved(null), 1500);
  };

  const openEdit = (p: Product) => {
    const e = eff(p);
    const o = overrides[p.id] ?? {};
    setEditing(p.id);
    setForm({
      name: e.name,
      price: String(e.price),
      salePrice: o.salePrice ? String(o.salePrice) : "",
      images: [...e.images],
      video: e.video,
      description: o.description ?? p.description ?? "",
      collection: o.collection ?? p.collection ?? "",
      certification: o.certification ?? p.certification ?? "",
      sizes: (o.sizes ?? p.sizes ?? []).join(", "),
      weight: String(o.weightGrams ?? p.weightGrams ?? ""),
      specs: (o.specs ?? p.specs ?? []).map((s) => `${s.label}: ${s.value}`).join("\n"),
      dynamic: !!o.dynamicPricing,
      karat: String(o.karat ?? inferKarat(p)),
      making: String(o.makingPct ?? 12),
      stone: String(o.stoneValue ?? 0),
    });
    setFormErr("");
  };

  const saveEdit = async (p: Product) => {
    setBusy(true);
    setFormErr("");
    const res = await adminSetProductFn({
      data: {
        token,
        productId: p.id,
        patch: {
          name: form.name.trim(),
          price: parseInt(form.price) || 0,
          salePrice: parseInt(form.salePrice) || 0,
          images: form.images,
          video: form.video.trim(),
          description: form.description.trim(),
          collection: form.collection.trim(),
          certification: form.certification.trim(),
          sizes: form.sizes
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          weightGrams: parseFloat(form.weight) || 0,
          specs: form.specs
            .split("\n")
            .map((line) => {
              const i = line.indexOf(":");
              return i >= 0
                ? { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() }
                : { label: line.trim(), value: "" };
            })
            .filter((s) => s.label || s.value),
          dynamicPricing: form.dynamic,
          karat: parseInt(form.karat) || 22,
          makingPct: parseFloat(form.making) || 0,
          stoneValue: parseInt(form.stone) || 0,
        },
      },
    });
    setBusy(false);
    if (res.ok) {
      applyOverrides(res.overrides);
      setEditing(null);
    } else setFormErr(res.error ?? "Could not save");
  };

  const toggleActive = async (p: Product) => {
    const next = !eff(p).active;
    const res = await adminSetProductFn({
      data: { token, productId: p.id, patch: { active: next } },
    });
    if (res.ok) applyOverrides(res.overrides);
  };

  const toggleSel = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const clearSel = () => setSelected(new Set());

  // Apply the same override patch to every selected product, sequentially.
  const bulkApply = async (patch: { active?: boolean; featured?: boolean }) => {
    setBulkBusy(true);
    let latest: Override[] | null = null;
    for (const id of selected) {
      const res = await adminSetProductFn({ data: { token, productId: id, patch } });
      if (res.ok) latest = res.overrides;
    }
    if (latest) applyOverrides(latest);
    clearSel();
    setBulkBusy(false);
  };

  // Clone a catalog product into a new editable custom product.
  const duplicate = async (p: Product) => {
    const e = eff(p);
    await adminCreateProductFn({
      data: {
        token,
        name: "Copy of " + e.name,
        category: p.category,
        collection: p.collection,
        price: e.price,
        images: e.images,
        description: p.description,
      },
    });
    reload?.();
  };

  // Clone an existing custom product.
  const duplicateCustom = async (c: AdminProduct) => {
    await adminCreateProductFn({
      data: {
        token,
        name: "Copy of " + c.name,
        category: c.category,
        collection: c.collection,
        price: c.price,
        salePrice: c.salePrice,
        images: c.images && c.images.length ? c.images : c.image ? [c.image] : [],
        description: c.description,
        material: c.material,
        weightGrams: c.weightGrams,
        certification: c.certification,
        sizes: c.sizes,
        specs: c.specs,
        video: c.video,
        featured: c.featured,
        dynamicPricing: c.dynamicPricing,
        karat: c.karat,
        makingPct: c.makingPct,
        stoneValue: c.stoneValue,
      },
    });
    reload?.();
  };

  // On sale = effective sale price (override or catalog) beats the effective price.
  const onSale = (p: Product) => {
    const s = overrides[p.id]?.salePrice ?? p.salePrice ?? 0;
    return s > 0 && s < eff(p).price;
  };
  const isLow = (p: Product) => p.id in stockMap && stockMap[p.id] <= LOW_STOCK;

  const list = PRODUCTS.filter((p) => {
    if (catFilter !== "all" && p.category !== catFilter) return false;
    const e = eff(p);
    if (statusFilter === "sale" && !onSale(p)) return false;
    if (statusFilter === "low" && !isLow(p)) return false;
    if (statusFilter === "hidden" && e.active) return false;
    if (statusFilter === "featured" && !e.featured) return false;
    const needle = q.toLowerCase();
    return !q || e.name.toLowerCase().includes(needle) || p.sku.toLowerCase().includes(needle);
  }).sort((a, b) => {
    switch (sortBy) {
      case "name":
        return eff(a).name.localeCompare(eff(b).name);
      case "price-desc":
        return eff(b).price - eff(a).price;
      case "price-asc":
        return eff(a).price - eff(b).price;
      case "stock":
        return (stockMap[a.id] ?? Infinity) - (stockMap[b.id] ?? Infinity);
      default:
        return a.category.localeCompare(b.category) || eff(a).name.localeCompare(eff(b).name);
    }
  });
  // Category dividers only make sense while grouped by catalogue.
  const groupByCat = sortBy === "cat";

  const lowStock = Object.entries(stockMap).filter(([, v]) => v <= LOW_STOCK);

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <h3 className="font-display text-xl">
          Products & Inventory{" "}
          <span className="text-sm text-muted-foreground">
            ({PRODUCTS.length + customProducts.length})
          </span>
        </h3>
        <div className="flex items-center gap-2 flex-wrap">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name or SKU…"
            className="bg-card border border-border px-3 py-2 text-sm outline-none focus:border-primary w-44"
          />
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as "all" | Category)}
            className="bg-card border border-border px-3 py-2 text-sm outline-none focus:border-primary"
            title="Filter by catalogue"
          >
            <option value="all">All catalogues</option>
            {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="bg-card border border-border px-3 py-2 text-sm outline-none focus:border-primary"
            title="Sort products"
          >
            <option value="cat">Sort: Catalogue</option>
            <option value="name">Sort: Name A–Z</option>
            <option value="price-desc">Sort: Price high to low</option>
            <option value="price-asc">Sort: Price low to high</option>
            <option value="stock">Sort: Stock low to high</option>
          </select>
          <button
            onClick={() => setBulk(true)}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] border border-border px-3 py-2 hover:border-primary"
          >
            <Tag className="h-3.5 w-3.5" /> Bulk
          </button>
          <button
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] bg-primary text-primary-foreground px-3 py-2 hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" /> Add product
          </button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        Edit a product's name, price, or image with the pencil. Toggle the eye to show/hide it on
        the storefront. Set a stock number to enforce it at checkout (blank = unlimited).
      </p>

      <div className="flex items-center gap-1.5 flex-wrap mb-4">
        {(
          [
            ["all", "All"],
            ["sale", "On sale"],
            ["low", "Low stock"],
            ["hidden", "Hidden"],
            ["featured", "Featured"],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            onClick={() => setStatusFilter(val)}
            className={`text-[11px] uppercase tracking-[0.16em] px-2.5 py-1.5 border transition-colors ${
              statusFilter === val
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:border-primary hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
        <span className="ml-auto text-[11px] text-muted-foreground tabular-nums">
          {list.length} shown
        </span>
      </div>

      {lowStock.length > 0 && (
        <div className="mb-4 flex items-center gap-2 text-xs border border-amber-500/30 text-amber-600 bg-amber-500/5 px-3 py-2">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {lowStock.length} product
          {lowStock.length > 1 ? "s" : ""} low on stock (≤ {LOW_STOCK} units).
        </div>
      )}

      {customProducts.length > 0 && (
        <div className="mb-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
            Added products
          </p>
          <div className="border border-border divide-y divide-border bg-card">
            {customProducts.map((c) => (
              <div
                key={c.id}
                className={`p-3 flex items-center gap-4 ${!c.active ? "opacity-55" : ""}`}
              >
                <div className="w-10 h-10 bg-secondary overflow-hidden shrink-0">
                  {c.image ? (
                    <img src={c.image} alt="" className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate flex items-center gap-2">
                    {c.name}
                    <span className="text-[9px] uppercase tracking-[0.16em] text-primary border border-primary/30 px-1.5 py-0.5">
                      Custom
                    </span>
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {c.sku} · {formatPrice(c.price)} · {c.category}
                  </p>
                </div>
                <button
                  onClick={() => setEditCustom(c)}
                  className="p-1.5 text-muted-foreground hover:text-primary hover:bg-secondary"
                  title="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => duplicateCustom(c)}
                  className="p-1.5 text-muted-foreground hover:text-primary hover:bg-secondary"
                  title="Duplicate as a new product"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  onClick={async () => {
                    await adminUpdateProductFn({
                      data: { token, id: c.id, patch: { active: !c.active } },
                    });
                    reload?.();
                  }}
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary"
                  title={c.active ? "Hide" : "Show"}
                >
                  {c.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button
                  onClick={async () => {
                    if (confirm(`Delete "${c.name}"?`)) {
                      await adminDeleteProductFn({ data: { token, id: c.id } });
                      reload?.();
                    }
                  }}
                  className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-secondary"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 mb-2 flex-wrap">
        <label className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={list.length > 0 && list.every((p) => selected.has(p.id))}
            onChange={(e) =>
              setSelected(e.target.checked ? new Set(list.map((p) => p.id)) : new Set())
            }
            className="accent-primary"
          />
          Select all ({list.length})
        </label>
        {selected.size > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-primary">{selected.size} selected</span>
            <button
              disabled={bulkBusy}
              onClick={() => bulkApply({ active: true })}
              className="text-[11px] uppercase tracking-[0.18em] border border-border px-2.5 py-1.5 hover:border-primary disabled:opacity-50"
            >
              Show
            </button>
            <button
              disabled={bulkBusy}
              onClick={() => bulkApply({ active: false })}
              className="text-[11px] uppercase tracking-[0.18em] border border-border px-2.5 py-1.5 hover:border-primary disabled:opacity-50"
            >
              Hide
            </button>
            <button
              disabled={bulkBusy}
              onClick={() => bulkApply({ featured: true })}
              className="text-[11px] uppercase tracking-[0.18em] border border-border px-2.5 py-1.5 hover:border-primary disabled:opacity-50"
            >
              Feature
            </button>
            <button
              disabled={bulkBusy}
              onClick={() => bulkApply({ featured: false })}
              className="text-[11px] uppercase tracking-[0.18em] border border-border px-2.5 py-1.5 hover:border-primary disabled:opacity-50"
            >
              Unfeature
            </button>
            <button
              disabled={bulkBusy}
              onClick={() => setBulk(true)}
              className="text-[11px] uppercase tracking-[0.18em] border border-border px-2.5 py-1.5 hover:border-primary disabled:opacity-50"
            >
              Reprice ±%
            </button>
            <button
              onClick={clearSel}
              className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground px-2 py-1.5 hover:text-foreground"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      <div className="border border-border divide-y divide-border bg-card max-h-[70vh] overflow-y-auto no-scrollbar">
        {list.map((p, idx) => {
          const e = eff(p);
          const tracked = p.id in stockMap;
          const isEditing = editing === p.id;
          const showCat = groupByCat && (idx === 0 || list[idx - 1].category !== p.category);
          return (
            <Fragment key={p.id}>
              {showCat && (
                <div className="px-3 py-1.5 bg-secondary/60 text-[10px] uppercase tracking-[0.2em] text-muted-foreground sticky top-0 z-10">
                  {CATEGORY_LABEL[p.category]}
                </div>
              )}
              <div className={`p-3 ${!e.active ? "opacity-55" : ""}`}>
                <div className="flex items-center gap-4">
                  <input
                    type="checkbox"
                    checked={selected.has(p.id)}
                    onChange={() => toggleSel(p.id)}
                    className="accent-primary shrink-0"
                    aria-label={`Select ${e.name}`}
                  />
                  <div className="w-10 h-10 bg-secondary overflow-hidden shrink-0">
                    <img src={e.image} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate flex items-center gap-2">
                      {e.name}
                      {e.edited && (
                        <span className="text-[9px] uppercase tracking-[0.16em] text-primary border border-primary/30 px-1.5 py-0.5">
                          Edited
                        </span>
                      )}
                      {!e.active && (
                        <span className="text-[9px] uppercase tracking-[0.16em] text-destructive border border-destructive/40 px-1.5 py-0.5">
                          Hidden
                        </span>
                      )}
                      {e.featured && (
                        <span className="text-[9px] uppercase tracking-[0.16em] text-gold border border-gold/40 px-1.5 py-0.5">
                          Featured
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {p.sku} · {formatPrice(e.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => toggleFeatured(p)}
                      className={`p-1.5 hover:bg-secondary transition-colors ${e.featured ? "text-gold" : "text-muted-foreground hover:text-foreground"}`}
                      aria-label={e.featured ? "Unfeature product" : "Feature product"}
                      title={e.featured ? "Remove from Featured" : "Mark as Featured"}
                    >
                      <Star className={`h-4 w-4 ${e.featured ? "fill-gold" : ""}`} />
                    </button>
                    <button
                      onClick={() => toggleActive(p)}
                      className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                      aria-label={e.active ? "Hide product" : "Show product"}
                      title={e.active ? "Hide from storefront" : "Show on storefront"}
                    >
                      {e.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => (isEditing ? setEditing(null) : openEdit(p))}
                      className="p-1.5 text-muted-foreground hover:text-primary hover:bg-secondary transition-colors"
                      aria-label="Edit product"
                    >
                      {isEditing ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => duplicate(p)}
                      className="p-1.5 text-muted-foreground hover:text-primary hover:bg-secondary transition-colors"
                      aria-label="Duplicate product"
                      title="Duplicate as a new product"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <a
                      href={`/collection/${p.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-muted-foreground hover:text-primary hover:bg-secondary transition-colors"
                      aria-label="View on storefront"
                      title="View on storefront"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <span className="ml-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                      Stock
                    </span>
                    <input
                      value={edits[p.id] ?? (tracked ? String(stockMap[p.id]) : "")}
                      onChange={(ev) =>
                        setEdits((s) => ({ ...s, [p.id]: ev.target.value.replace(/\D/g, "") }))
                      }
                      placeholder="—"
                      className={`w-14 text-center text-sm bg-background border px-2 py-1.5 outline-none focus:border-primary ${tracked && stockMap[p.id] === 0 ? "border-destructive text-destructive" : "border-border"}`}
                    />
                    <button
                      onClick={() => saveStock(p.id)}
                      className="p-1.5 text-primary hover:bg-secondary transition-colors"
                      aria-label="Save stock"
                    >
                      <Check className={`h-4 w-4 ${saved === p.id ? "" : "opacity-40"}`} />
                    </button>
                    {tracked && stockMap[p.id] <= LOW_STOCK && (
                      <AlertTriangle
                        className={`h-3.5 w-3.5 ${stockMap[p.id] === 0 ? "text-destructive" : "text-amber-500"}`}
                        aria-label="Low stock"
                      />
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-3 ml-14 border-l-2 border-primary/40 pl-4 grid sm:grid-cols-[1fr_auto] gap-3 items-start">
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">
                          Name
                        </label>
                        <input
                          value={form.name}
                          onChange={(ev) => setForm((f) => ({ ...f, name: ev.target.value }))}
                          className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">
                            Price (₹)
                          </label>
                          <input
                            value={form.price}
                            onChange={(ev) =>
                              setForm((f) => ({ ...f, price: ev.target.value.replace(/\D/g, "") }))
                            }
                            inputMode="numeric"
                            className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">
                            Sale price (₹)
                          </label>
                          <input
                            value={form.salePrice}
                            onChange={(ev) =>
                              setForm((f) => ({
                                ...f,
                                salePrice: ev.target.value.replace(/\D/g, ""),
                              }))
                            }
                            inputMode="numeric"
                            placeholder="blank = no sale"
                            className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary tabular-nums"
                          />
                        </div>
                      </div>

                      {/* Gold-linked pricing */}
                      <div className="border border-border bg-secondary/30 p-3">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.dynamic}
                            onChange={(ev) =>
                              setForm((f) => ({ ...f, dynamic: ev.target.checked }))
                            }
                            className="accent-primary"
                          />
                          Gold-linked pricing (price tracks the live rate)
                        </label>
                        {form.dynamic && (
                          <div className="mt-3 space-y-2.5">
                            <div className="grid grid-cols-3 gap-2">
                              <div>
                                <label className="block text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-1">
                                  Karat
                                </label>
                                <select
                                  value={form.karat}
                                  onChange={(ev) =>
                                    setForm((f) => ({ ...f, karat: ev.target.value }))
                                  }
                                  className="w-full bg-background border border-border px-2 py-2 text-sm outline-none focus:border-primary"
                                >
                                  {KARATS.map((k) => (
                                    <option key={k} value={k}>
                                      {k}K
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-1">
                                  Making %
                                </label>
                                <input
                                  value={form.making}
                                  onChange={(ev) =>
                                    setForm((f) => ({
                                      ...f,
                                      making: ev.target.value.replace(/[^0-9.-]/g, ""),
                                    }))
                                  }
                                  inputMode="decimal"
                                  className="w-full bg-background border border-border px-2 py-2 text-sm outline-none focus:border-primary tabular-nums"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-1">
                                  Stone ₹
                                </label>
                                <input
                                  value={form.stone}
                                  onChange={(ev) =>
                                    setForm((f) => ({
                                      ...f,
                                      stone: ev.target.value.replace(/\D/g, ""),
                                    }))
                                  }
                                  inputMode="numeric"
                                  className="w-full bg-background border border-border px-2 py-2 text-sm outline-none focus:border-primary tabular-nums"
                                />
                              </div>
                            </div>
                            {(() => {
                              if (rate24 == null)
                                return (
                                  <p className="text-xs text-muted-foreground">
                                    Loading gold rate…
                                  </p>
                                );
                              const computed = computeDynamicOf(
                                {
                                  weightGrams: parseFloat(form.weight) || 0,
                                  karat: parseInt(form.karat) || 22,
                                  makingPct: parseFloat(form.making) || 0,
                                  stoneValue: parseInt(form.stone) || 0,
                                },
                                rate24,
                              );
                              return computed == null ? (
                                <p className="text-xs text-amber-600">
                                  Set a weight above to compute a price.
                                </p>
                              ) : (
                                <p className="text-sm tabular-nums">
                                  <span className="text-muted-foreground">Computed price at </span>₹
                                  {rate24.toLocaleString("en-IN")}/g (24K):{" "}
                                  <span className="text-primary font-medium">
                                    {formatPrice(computed)}
                                  </span>
                                </p>
                              );
                            })()}
                            <p className="text-[11px] text-muted-foreground">
                              The manual price above is ignored while this is on, the price is
                              recomputed from weight, karat, making % and stone value.
                            </p>
                          </div>
                        )}
                      </div>

                      <GalleryUploader
                        images={form.images}
                        onChange={(imgs) => setForm((f) => ({ ...f, images: imgs }))}
                      />
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">
                          Video URL (optional)
                        </label>
                        <input
                          value={form.video}
                          onChange={(ev) => setForm((f) => ({ ...f, video: ev.target.value }))}
                          placeholder="https://…/clip.mp4 or a YouTube/Vimeo embed URL"
                          className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">
                            Collection
                          </label>
                          <input
                            value={form.collection}
                            onChange={(ev) =>
                              setForm((f) => ({ ...f, collection: ev.target.value }))
                            }
                            className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">
                            Weight (g)
                          </label>
                          <input
                            value={form.weight}
                            onChange={(ev) =>
                              setForm((f) => ({
                                ...f,
                                weight: ev.target.value.replace(/[^0-9.]/g, ""),
                              }))
                            }
                            inputMode="decimal"
                            className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary tabular-nums"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">
                          Certification
                        </label>
                        <input
                          value={form.certification}
                          onChange={(ev) =>
                            setForm((f) => ({ ...f, certification: ev.target.value }))
                          }
                          placeholder="e.g. IGI / GIA certified"
                          className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">
                          Sizes (comma-separated)
                        </label>
                        <input
                          value={form.sizes}
                          onChange={(ev) => setForm((f) => ({ ...f, sizes: ev.target.value }))}
                          placeholder="e.g. 12, 14, 16, 18"
                          className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">
                          Description
                        </label>
                        <textarea
                          value={form.description}
                          onChange={(ev) =>
                            setForm((f) => ({ ...f, description: ev.target.value }))
                          }
                          rows={3}
                          className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary resize-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">
                          Specs — one “Label: Value” per line
                        </label>
                        <textarea
                          value={form.specs}
                          onChange={(ev) => setForm((f) => ({ ...f, specs: ev.target.value }))}
                          rows={3}
                          placeholder={"Metal: 22K Gold\nDiamond: 0.5ct VS"}
                          className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary resize-none font-mono text-xs"
                        />
                      </div>
                      {formErr && <p className="text-xs text-destructive">{formErr}</p>}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => saveEdit(p)}
                          disabled={busy}
                          className="bg-primary text-primary-foreground px-5 py-2 text-[11px] uppercase tracking-[0.22em] hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                          {busy ? "Saving…" : "Save Changes"}
                        </button>
                        <button
                          onClick={() => setEditing(null)}
                          className="px-4 py-2 text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                    <div className="w-24 h-28 bg-secondary overflow-hidden shrink-0 border border-border">
                      <img
                        src={form.images[0] || e.image}
                        alt=""
                        className="h-full w-full object-cover"
                        onError={(ev) => ((ev.target as HTMLImageElement).style.opacity = "0.2")}
                      />
                    </div>
                  </div>
                )}
              </div>
            </Fragment>
          );
        })}
      </div>
      {adding && (
        <AddProductModal
          token={token}
          onClose={() => setAdding(false)}
          onDone={() => {
            setAdding(false);
            reload?.();
          }}
        />
      )}
      {editCustom && (
        <EditProductModal
          token={token}
          product={editCustom}
          initialStock={stockMap[editCustom.id]}
          onClose={() => setEditCustom(null)}
          onDone={() => {
            setEditCustom(null);
            reload?.();
          }}
        />
      )}
      {bulk && (
        <BulkModal
          token={token}
          overrides={overrides}
          selected={selected}
          rate24={rate24}
          onOverrides={applyOverrides}
          onStock={(rows) => {
            const m: Record<string, number> = {};
            rows.forEach((s) => (m[s.productId] = s.stock));
            setStockMap(m);
          }}
          onClose={() => setBulk(false)}
        />
      )}
    </div>
  );
}

function AddProductModal({
  token,
  onClose,
  onDone,
}: {
  token: string;
  onClose: () => void;
  onDone: () => void;
}) {
  const [f, setF] = useState({
    name: "",
    sku: "",
    category: "rings",
    collection: "",
    price: "",
    salePrice: "",
    material: "",
    weightGrams: "",
    stock: "",
    description: "",
    certification: "",
    sizes: "",
    specs: "",
    video: "",
    featured: false,
    dynamicPricing: false,
    karat: "",
    makingPct: "",
    stoneValue: "",
    badge: "",
    images: [] as string[],
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));

  const submit = async () => {
    if (!f.name.trim()) {
      setErr("Name is required");
      return;
    }
    setBusy(true);
    setErr("");
    const res = await adminCreateProductFn({
      data: {
        token,
        name: f.name.trim(),
        sku: f.sku.trim(),
        category: f.category,
        collection: f.collection.trim(),
        price: parseInt(f.price) || 0,
        salePrice: parseInt(f.salePrice) || 0,
        material: f.material.trim(),
        weightGrams: f.weightGrams ? parseFloat(f.weightGrams) : undefined,
        stock: f.stock ? parseInt(f.stock) : undefined,
        images: f.images,
        description: f.description.trim(),
        certification: f.certification.trim(),
        sizes: parseSizes(f.sizes),
        specs: parseSpecLines(f.specs),
        video: f.video.trim(),
        featured: f.featured,
        dynamicPricing: f.dynamicPricing,
        karat: f.karat ? parseInt(f.karat) : undefined,
        makingPct: f.makingPct ? parseFloat(f.makingPct) : undefined,
        stoneValue: f.stoneValue ? parseInt(f.stoneValue) : undefined,
        badge: f.badge,
      },
    });
    setBusy(false);
    if (res.ok) onDone();
    else setErr(res.error ?? "Could not create product");
  };

  return (
    <Modal onClose={onClose}>
      <div className="flex items-center justify-between p-5 border-b border-border">
        <h3 className="font-display text-xl">Add product</h3>
        <button onClick={onClose} aria-label="Close">
          <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
        </button>
      </div>
      <div className="p-6 space-y-4">
        <input
          value={f.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="Product name"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <div className="grid grid-cols-2 gap-3">
          <select
            value={f.category}
            onChange={(e) => set("category", e.target.value)}
            className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
          >
            {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
          <input
            value={f.price}
            onChange={(e) => set("price", e.target.value.replace(/\D/g, ""))}
            placeholder="Price (₹)"
            className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary tabular-nums"
          />
        </div>
        <input
          value={f.salePrice}
          onChange={(e) => set("salePrice", e.target.value.replace(/\D/g, ""))}
          placeholder="Sale price (₹) — blank = no sale"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary tabular-nums"
        />
        <input
          value={f.collection}
          onChange={(e) => set("collection", e.target.value)}
          placeholder="Collection (optional)"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <input
          value={f.sku}
          onChange={(e) => set("sku", e.target.value)}
          placeholder="SKU / product code (optional — auto-generated if blank)"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <input
          value={f.material}
          onChange={(e) => set("material", e.target.value)}
          placeholder="Material / metal — e.g. 18K Yellow Gold (optional)"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            value={f.weightGrams}
            onChange={(e) => set("weightGrams", e.target.value.replace(/[^\d.]/g, ""))}
            placeholder="Weight (grams)"
            className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary tabular-nums"
          />
          <input
            value={f.stock}
            onChange={(e) => set("stock", e.target.value.replace(/\D/g, ""))}
            placeholder="Stock qty"
            className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary tabular-nums"
          />
        </div>
        <textarea
          value={f.description}
          onChange={(e) => set("description", e.target.value)}
          rows={2}
          placeholder="Description (optional)"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary resize-none"
        />
        <input
          value={f.certification}
          onChange={(e) => set("certification", e.target.value)}
          placeholder="Certification — e.g. IGI, GIA, BIS Hallmarked (optional)"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <input
          value={f.sizes}
          onChange={(e) => set("sizes", e.target.value)}
          placeholder="Sizes, comma-separated — e.g. 6, 7, 8 (optional)"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <textarea
          value={f.specs}
          onChange={(e) => set("specs", e.target.value)}
          rows={3}
          placeholder={"Spec sheet — one per line as Label: Value\ne.g. Diamond: 0.50ct\nMetal: 18K Yellow Gold"}
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary resize-none"
        />
        <input
          value={f.video}
          onChange={(e) => set("video", e.target.value)}
          placeholder="Video URL (optional)"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <select
          value={f.badge}
          onChange={(e) => set("badge", e.target.value)}
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        >
          <option value="">No badge</option>
          <option value="new">Badge: New</option>
          <option value="bestseller">Badge: Bestseller</option>
        </select>
        <label className="flex items-center gap-2 text-sm cursor-pointer py-1">
          <input
            type="checkbox"
            checked={f.featured}
            onChange={(e) => setF((s) => ({ ...s, featured: e.target.checked }))}
          />
          Featured on homepage
        </label>
        <label className="flex items-center gap-2 text-sm cursor-pointer py-1">
          <input
            type="checkbox"
            checked={f.dynamicPricing}
            onChange={(e) => setF((s) => ({ ...s, dynamicPricing: e.target.checked }))}
          />
          Gold-linked (dynamic) pricing
        </label>
        {f.dynamicPricing && (
          <>
            <div className="grid grid-cols-3 gap-3">
              <select
                value={f.karat}
                onChange={(e) => set("karat", e.target.value)}
                className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
              >
                <option value="">Karat</option>
                <option value="14">14K</option>
                <option value="18">18K</option>
                <option value="22">22K</option>
                <option value="24">24K</option>
              </select>
              <input
                value={f.makingPct}
                onChange={(e) => set("makingPct", e.target.value.replace(/[^\d.]/g, ""))}
                placeholder="Making %"
                className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary tabular-nums"
              />
              <input
                value={f.stoneValue}
                onChange={(e) => set("stoneValue", e.target.value.replace(/\D/g, ""))}
                placeholder="Stone value ₹"
                className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary tabular-nums"
              />
            </div>
            <p className="text-[11px] text-muted-foreground -mt-1">
              Price is computed from weight × karat × live gold rate, plus making % and stone value.
            </p>
          </>
        )}
        <GalleryUploader
          images={f.images}
          onChange={(imgs) => setF((s) => ({ ...s, images: imgs }))}
        />
        {err && <p className="text-xs text-destructive">{err}</p>}
        <button
          onClick={submit}
          disabled={busy}
          className="w-full bg-primary text-primary-foreground py-3 text-[11px] uppercase tracking-[0.24em] hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "Creating…" : "Create product"}
        </button>
      </div>
    </Modal>
  );
}

/** Parse a "Label: Value" per line textarea into spec rows. */
function parseSpecLines(text: string): { label: string; value: string }[] {
  return text
    .split("\n")
    .map((line) => {
      const i = line.indexOf(":");
      if (i < 0) return null;
      const label = line.slice(0, i).trim();
      const value = line.slice(i + 1).trim();
      return label && value ? { label, value } : null;
    })
    .filter((x): x is { label: string; value: string } => x !== null);
}

/** Split a comma-separated sizes string into a trimmed array. */
function parseSizes(text: string): string[] {
  return text
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function EditProductModal({
  token,
  product,
  initialStock,
  onClose,
  onDone,
}: {
  token: string;
  product: AdminProduct;
  initialStock?: number;
  onClose: () => void;
  onDone: () => void;
}) {
  const [f, setF] = useState({
    name: product.name,
    sku: product.sku ?? "",
    category: product.category,
    collection: product.collection,
    price: String(product.price),
    salePrice: product.salePrice ? String(product.salePrice) : "",
    material: product.material ?? "",
    weightGrams: product.weightGrams != null ? String(product.weightGrams) : "",
    stock: initialStock != null ? String(initialStock) : "",
    description: product.description,
    certification: product.certification ?? "",
    sizes: (product.sizes ?? []).join(", "),
    specs: (product.specs ?? []).map((s) => `${s.label}: ${s.value}`).join("\n"),
    video: product.video ?? "",
    featured: !!product.featured,
    active: product.active !== false,
    dynamicPricing: !!product.dynamicPricing,
    karat: product.karat != null ? String(product.karat) : "",
    makingPct: product.makingPct != null ? String(product.makingPct) : "",
    stoneValue: product.stoneValue != null ? String(product.stoneValue) : "",
    badge: product.badge ?? "",
    images:
      product.images && product.images.length
        ? [...product.images]
        : product.image
          ? [product.image]
          : [],
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));

  const submit = async () => {
    if (!f.name.trim()) {
      setErr("Name is required");
      return;
    }
    setBusy(true);
    setErr("");
    const res = await adminUpdateProductFn({
      data: {
        token,
        id: product.id,
        patch: {
          name: f.name.trim(),
          sku: f.sku.trim(),
          category: f.category,
          collection: f.collection.trim(),
          price: parseInt(f.price) || 0,
          salePrice: parseInt(f.salePrice) || 0,
          material: f.material.trim(),
          weightGrams: f.weightGrams ? parseFloat(f.weightGrams) : 0,
          stock: f.stock ? parseInt(f.stock) : undefined,
          images: f.images,
          description: f.description.trim(),
          certification: f.certification.trim(),
          sizes: parseSizes(f.sizes),
          specs: parseSpecLines(f.specs),
          video: f.video.trim(),
          featured: f.featured,
          active: f.active,
          dynamicPricing: f.dynamicPricing,
          karat: f.karat ? parseInt(f.karat) : undefined,
          makingPct: f.makingPct ? parseFloat(f.makingPct) : undefined,
          stoneValue: f.stoneValue ? parseInt(f.stoneValue) : undefined,
          badge: f.badge,
        },
      },
    });
    setBusy(false);
    if (res.ok) onDone();
    else setErr(res.error ?? "Could not save changes");
  };

  return (
    <Modal onClose={onClose}>
      <div className="flex items-center justify-between p-5 border-b border-border">
        <h3 className="font-display text-xl">Edit product</h3>
        <button onClick={onClose} aria-label="Close">
          <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
        </button>
      </div>
      <div className="p-6 space-y-4">
        <input
          value={f.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="Product name"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <div className="grid grid-cols-2 gap-3">
          <select
            value={f.category}
            onChange={(e) => set("category", e.target.value)}
            className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
          >
            {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
          <input
            value={f.price}
            onChange={(e) => set("price", e.target.value.replace(/\D/g, ""))}
            placeholder="Price (₹)"
            className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary tabular-nums"
          />
        </div>
        <input
          value={f.salePrice}
          onChange={(e) => set("salePrice", e.target.value.replace(/\D/g, ""))}
          placeholder="Sale price (₹) — blank = no sale"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary tabular-nums"
        />
        <input
          value={f.collection}
          onChange={(e) => set("collection", e.target.value)}
          placeholder="Collection (optional)"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <input
          value={f.sku}
          onChange={(e) => set("sku", e.target.value)}
          placeholder="SKU / product code"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <input
          value={f.material}
          onChange={(e) => set("material", e.target.value)}
          placeholder="Material / metal — e.g. 18K Yellow Gold"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            value={f.weightGrams}
            onChange={(e) => set("weightGrams", e.target.value.replace(/[^\d.]/g, ""))}
            placeholder="Weight (grams)"
            className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary tabular-nums"
          />
          <input
            value={f.stock}
            onChange={(e) => set("stock", e.target.value.replace(/\D/g, ""))}
            placeholder="Stock qty"
            className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary tabular-nums"
          />
        </div>
        <textarea
          value={f.description}
          onChange={(e) => set("description", e.target.value)}
          rows={2}
          placeholder="Description (optional)"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary resize-none"
        />
        <input
          value={f.certification}
          onChange={(e) => set("certification", e.target.value)}
          placeholder="Certification — e.g. IGI, GIA, BIS Hallmarked (optional)"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <input
          value={f.sizes}
          onChange={(e) => set("sizes", e.target.value)}
          placeholder="Sizes, comma-separated — e.g. 6, 7, 8 (optional)"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <textarea
          value={f.specs}
          onChange={(e) => set("specs", e.target.value)}
          rows={3}
          placeholder={"Spec sheet — one per line as Label: Value\ne.g. Diamond: 0.50ct\nMetal: 18K Yellow Gold"}
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary resize-none"
        />
        <input
          value={f.video}
          onChange={(e) => set("video", e.target.value)}
          placeholder="Video URL (optional)"
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <select
          value={f.badge}
          onChange={(e) => set("badge", e.target.value)}
          className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
        >
          <option value="">No badge</option>
          <option value="new">Badge: New</option>
          <option value="bestseller">Badge: Bestseller</option>
        </select>
        <div className="flex items-center gap-6 py-1">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={f.featured}
              onChange={(e) => setF((s) => ({ ...s, featured: e.target.checked }))}
            />
            Featured on homepage
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={f.active}
              onChange={(e) => setF((s) => ({ ...s, active: e.target.checked }))}
            />
            Active (visible)
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm cursor-pointer py-1">
          <input
            type="checkbox"
            checked={f.dynamicPricing}
            onChange={(e) => setF((s) => ({ ...s, dynamicPricing: e.target.checked }))}
          />
          Gold-linked (dynamic) pricing
        </label>
        {f.dynamicPricing && (
          <>
            <div className="grid grid-cols-3 gap-3">
              <select
                value={f.karat}
                onChange={(e) => set("karat", e.target.value)}
                className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
              >
                <option value="">Karat</option>
                <option value="14">14K</option>
                <option value="18">18K</option>
                <option value="22">22K</option>
                <option value="24">24K</option>
              </select>
              <input
                value={f.makingPct}
                onChange={(e) => set("makingPct", e.target.value.replace(/[^\d.]/g, ""))}
                placeholder="Making %"
                className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary tabular-nums"
              />
              <input
                value={f.stoneValue}
                onChange={(e) => set("stoneValue", e.target.value.replace(/\D/g, ""))}
                placeholder="Stone value ₹"
                className="bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary tabular-nums"
              />
            </div>
            <p className="text-[11px] text-muted-foreground -mt-1">
              Price is computed from weight × karat × live gold rate, plus making % and stone value.
            </p>
          </>
        )}
        <GalleryUploader
          images={f.images}
          onChange={(imgs) => setF((s) => ({ ...s, images: imgs }))}
        />
        {err && <p className="text-xs text-destructive">{err}</p>}
        <button
          onClick={submit}
          disabled={busy}
          className="w-full bg-primary text-primary-foreground py-3 text-[11px] uppercase tracking-[0.24em] hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save changes"}
        </button>
      </div>
    </Modal>
  );
}

function BulkModal({
  token,
  overrides,
  selected,
  rate24,
  onOverrides,
  onStock,
  onClose,
}: {
  token: string;
  overrides: Record<string, Override>;
  selected: Set<string>;
  rate24: number | null;
  onOverrides: (rows: Override[]) => void;
  onStock: (rows: { productId: string; stock: number }[]) => void;
  onClose: () => void;
}) {
  const [scope, setScope] = useState<string>(selected.size > 0 ? "selected" : "all");
  const [pct, setPct] = useState("");
  const [roundHundred, setRoundHundred] = useState(true);
  const [stock, setStock] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const dynCount = Object.values(overrides).filter((o) => o.dynamicPricing).length;

  // Enable gold-linked pricing on every product, auto-configured to preserve the
  // current price at today's rate (then it floats with gold).
  const enableAll = async () => {
    if (rate24 == null) return;
    setBusy(true);
    setMsg("");
    const items = PRODUCTS.map((p) => {
      const price = overrides[p.id]?.price ?? p.price;
      const weight = overrides[p.id]?.weightGrams ?? p.weightGrams ?? 0;
      const karat = overrides[p.id]?.karat ?? inferKarat(p);
      const cfg = autoConfigOf(price, weight, karat, rate24);
      return { productId: p.id, ...cfg };
    });
    const res = await adminEnableDynamicAllFn({ data: { token, items } });
    setBusy(false);
    if (res.ok) {
      onOverrides(res.overrides);
      setMsg(`Gold-linked pricing enabled on ${res.count} products.`);
    } else setMsg(res.error ?? "Could not enable");
  };

  const recompute = async () => {
    setBusy(true);
    setMsg("");
    const res = await adminRecomputeDynamicFn({ data: { token } });
    setBusy(false);
    if (res.ok) {
      onOverrides(res.overrides);
      setMsg(
        `Recomputed ${res.count} price${res.count === 1 ? "" : "s"} at ₹${res.rate.toLocaleString("en-IN")}/g (24K).`,
      );
    } else setMsg(res.error ?? "Could not recompute");
  };

  const basePrice = (pr: Product) => overrides[pr.id]?.price ?? pr.price;
  const targets = PRODUCTS.filter((pr) => {
    if (scope === "all") return true;
    if (scope === "selected") return selected.has(pr.id);
    return pr.category === scope;
  });
  const n = targets.length;

  const pctNum = parseFloat(pct);
  const step = roundHundred ? 100 : 1;
  const priceValid = !isNaN(pctNum) && pctNum !== 0 && n > 0;
  // A worked example on the first target so the effect is visible before applying.
  const preview = priceValid
    ? (() => {
        const base = basePrice(targets[0]);
        return { base, next: Math.max(0, Math.round((base * (1 + pctNum / 100)) / step) * step) };
      })()
    : null;

  const applyPrice = async () => {
    if (!priceValid) return;
    setBusy(true);
    setMsg("");
    const items = targets.map((pr) => ({ productId: pr.id, basePrice: basePrice(pr) }));
    const res = await adminBulkPriceFn({ data: { token, items, percent: pctNum, roundTo: step } });
    setBusy(false);
    if (res.ok) {
      onOverrides(res.overrides);
      setMsg(`Repriced ${n} product${n > 1 ? "s" : ""} by ${pctNum > 0 ? "+" : ""}${pctNum}%.`);
    } else setMsg(res.error ?? "Could not reprice");
  };

  const applyStock = async () => {
    const s = parseInt(stock);
    if (isNaN(s) || n === 0) return;
    setBusy(true);
    setMsg("");
    const res = await adminBulkStockFn({
      data: { token, productIds: targets.map((p) => p.id), stock: s },
    });
    setBusy(false);
    if (res.ok) {
      onStock(res.stock);
      setMsg(`Stock set to ${s} for ${n} product${n > 1 ? "s" : ""}.`);
    } else setMsg("Could not set stock");
  };

  return (
    <Modal onClose={onClose}>
      <div className="flex items-center justify-between p-5 border-b border-border">
        <h3 className="font-display text-xl">Bulk actions</h3>
        <button onClick={onClose} aria-label="Close">
          <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
        </button>
      </div>
      <div className="p-6 space-y-6">
        {/* Scope: what the actions below apply to */}
        <div>
          <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
            Apply to
          </label>
          <select
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
          >
            {selected.size > 0 && <option value="selected">Selected ({selected.size})</option>}
            <option value="all">All products ({PRODUCTS.length})</option>
            {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {n} product{n === 1 ? "" : "s"} will be affected.
          </p>
        </div>

        <div className="border-t border-border pt-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
            Reprice by percentage
          </p>
          <p className="text-xs text-muted-foreground mb-3">
            Raise or lower each price by a percentage, handy when the gold rate moves. Use a
            negative number to reduce.
          </p>
          <div className="flex gap-2">
            <input
              value={pct}
              onChange={(e) => setPct(e.target.value.replace(/[^-0-9.]/g, ""))}
              placeholder="e.g. 5 or -3"
              inputMode="decimal"
              className="flex-1 bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary tabular-nums"
            />
            <button
              onClick={applyPrice}
              disabled={busy || !priceValid}
              className="bg-primary text-primary-foreground px-5 py-2 text-[11px] uppercase tracking-[0.22em] hover:opacity-90 disabled:opacity-50"
            >
              Apply %
            </button>
          </div>
          <label className="mt-3 flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={roundHundred}
              onChange={(e) => setRoundHundred(e.target.checked)}
              className="accent-primary"
            />
            Round to the nearest ₹100
          </label>
          {preview && (
            <p className="mt-3 text-sm text-foreground inline-flex items-center gap-2 tabular-nums">
              <span className="text-muted-foreground">e.g.</span>
              {formatPrice(preview.base)}
              <span className="text-muted-foreground">→</span>
              <span className="text-primary font-medium">{formatPrice(preview.next)}</span>
            </p>
          )}
        </div>

        <div className="border-t border-border pt-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
            Set stock
          </p>
          <div className="flex gap-2">
            <input
              value={stock}
              onChange={(e) => setStock(e.target.value.replace(/\D/g, ""))}
              placeholder="Stock count"
              inputMode="numeric"
              className="flex-1 bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary tabular-nums"
            />
            <button
              onClick={applyStock}
              disabled={busy || stock === "" || n === 0}
              className="border border-border px-5 py-2 text-[11px] uppercase tracking-[0.22em] hover:border-primary disabled:opacity-50"
            >
              Set stock
            </button>
          </div>
        </div>

        <div className="border-t border-border pt-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
            Gold-linked pricing
          </p>
          <p className="text-xs text-muted-foreground mb-3">
            Enabling configures every product to keep its current price today, then its price floats
            with the live gold rate. Prices auto-refresh once a day (on the first visit); use
            “Recompute” to update them immediately. {dynCount} product
            {dynCount === 1 ? "" : "s"} currently gold-linked
            {rate24 != null && `, live rate ₹${rate24.toLocaleString("en-IN")}/g (24K)`}.
          </p>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={enableAll}
              disabled={busy || rate24 == null}
              className="bg-primary text-primary-foreground px-5 py-2 text-[11px] uppercase tracking-[0.22em] hover:opacity-90 disabled:opacity-50"
            >
              Enable on all products
            </button>
            <button
              onClick={recompute}
              disabled={busy || dynCount === 0}
              className="border border-border px-5 py-2 text-[11px] uppercase tracking-[0.22em] hover:border-primary disabled:opacity-50"
            >
              Recompute prices now
            </button>
          </div>
        </div>

        {msg && (
          <p className="text-sm text-primary inline-flex items-center gap-2">
            <Check className="h-4 w-4" /> {msg}
          </p>
        )}
      </div>
    </Modal>
  );
}

function Coupons({ token }: { token: string }) {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState({
    code: "",
    type: "percent",
    value: "10",
    minOrder: "",
    label: "",
  });
  const [error, setError] = useState("");

  const load = useCallback(() => {
    adminListCouponsFn({ data: { token } }).then((r) => {
      if (r.ok) setCoupons(r.coupons);
    });
  }, [token]);
  useEffect(() => {
    load();
  }, [load]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const code = form.code.trim().toUpperCase();
    if (!code) {
      setError("Code required");
      return;
    }
    const res = await adminUpsertCouponFn({
      data: {
        token,
        coupon: {
          code,
          type: form.type,
          value: parseInt(form.value) || 0,
          minOrder: form.minOrder ? parseInt(form.minOrder) : undefined,
          label: form.label || `${form.value}${form.type === "percent" ? "%" : ""} off`,
          active: true,
        },
      },
    });
    if (res.ok) {
      setCoupons(res.coupons);
      setForm({ code: "", type: "percent", value: "10", minOrder: "", label: "" });
    } else setError(res.error ?? "Failed");
  };

  const toggle = async (c: Coupon) => {
    const res = await adminUpsertCouponFn({
      data: { token, coupon: { ...c, active: !c.active } },
    });
    if (res.ok) setCoupons(res.coupons);
  };
  const remove = async (code: string) => {
    const res = await adminDeleteCouponFn({ data: { token, code } });
    if (res.ok) setCoupons(res.coupons);
  };

  return (
    <div className="space-y-6">
      <h3 className="font-display text-xl">Coupons & Campaigns</h3>

      {/* Create */}
      <form
        onSubmit={add}
        className="border border-border bg-card p-5 grid sm:grid-cols-6 gap-3 items-end"
      >
        <label className="block sm:col-span-2">
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Code
          </span>
          <input
            value={form.code}
            onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
            placeholder="DIWALI25"
            className="mt-1 w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </label>
        <label className="block">
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Type
          </span>
          <select
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            className="mt-1 w-full bg-background border border-border px-2 py-2 text-sm outline-none focus:border-primary"
          >
            <option value="percent">% off</option>
            <option value="flat">₹ flat</option>
            <option value="shipping">Free ship</option>
            <option value="wrap">Free wrap</option>
          </select>
        </label>
        <label className="block">
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Value
          </span>
          <input
            value={form.value}
            onChange={(e) => setForm((f) => ({ ...f, value: e.target.value.replace(/\D/g, "") }))}
            className="mt-1 w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </label>
        <label className="block">
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Min order
          </span>
          <input
            value={form.minOrder}
            onChange={(e) =>
              setForm((f) => ({ ...f, minOrder: e.target.value.replace(/\D/g, "") }))
            }
            placeholder="—"
            className="mt-1 w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </label>
        <button
          type="submit"
          className="bg-primary text-primary-foreground py-2 text-[11px] uppercase tracking-[0.2em] hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
        {error && <p className="text-xs text-destructive sm:col-span-6">{error}</p>}
      </form>

      {/* List */}
      <div className="border border-border divide-y divide-border bg-card">
        {coupons.map((c) => (
          <div key={c.code} className="p-4 flex items-center gap-4">
            <Tag className="h-4 w-4 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-lg">{c.code}</span>
                {!c.active && (
                  <span className="text-[9px] uppercase tracking-[0.18em] bg-secondary text-muted-foreground px-2 py-0.5">
                    Disabled
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {c.label}
                {c.minOrder ? ` · min ${inr(c.minOrder)}` : ""}
              </p>
            </div>
            <button
              onClick={() => toggle(c)}
              className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground transition-colors"
            >
              {c.active ? "Disable" : "Enable"}
            </button>
            <button
              onClick={() => remove(c.code)}
              className="text-muted-foreground hover:text-destructive transition-colors"
              aria-label="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Analytics ───────────────────────────────────────────────────────────────────
function Analytics({ data }: { data: AdminData }) {
  const paid = data.orders.filter((o) => o.payment?.status === "paid");
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return {
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleString("en-IN", { month: "short" }),
      revenue: 0,
      orders: 0,
    };
  });
  const mk = (s: string) => {
    const d = new Date(s);
    return `${d.getFullYear()}-${d.getMonth()}`;
  };
  paid.forEach((o) => {
    const m = months.find((x) => x.key === mk(o.createdAt));
    if (m) {
      m.revenue += o.total;
      m.orders += 1;
    }
  });

  const aov = paid.length ? Math.round(paid.reduce((s, o) => s + o.total, 0) / paid.length) : 0;
  const prodMap: Record<string, { name: string; qty: number; revenue: number }> = {};
  paid.forEach((o) =>
    o.items.forEach((it) => {
      const p = (prodMap[it.productId] ??= { name: it.name, qty: 0, revenue: 0 });
      p.qty += it.qty;
      p.revenue += it.price * it.qty;
    }),
  );
  const topProducts = Object.values(prodMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  const byUser: Record<string, number> = {};
  paid.forEach((o) => {
    if (o.userId) byUser[o.userId] = (byUser[o.userId] ?? 0) + 1;
  });
  const buyers = Object.keys(byUser).length;
  const repeatRate = buyers
    ? Math.round((Object.values(byUser).filter((n) => n > 1).length / buyers) * 100)
    : 0;

  const catMap: Record<string, number> = {};
  paid.forEach((o) =>
    o.items.forEach((it) => {
      const p = PRODUCTS.find((x) => x.id === it.productId);
      const c = p?.category ?? "other";
      catMap[c] = (catMap[c] ?? 0) + it.price * it.qty;
    }),
  );
  const catData = Object.entries(catMap)
    .map(([k, v]) => ({ name: CATEGORY_LABEL[k as Category] ?? k, value: v }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);
  const GOLD = "#B8960C";

  if (paid.length === 0)
    return <Empty text="No paid orders yet — analytics will appear once sales come in." />;

  return (
    <div className="space-y-8">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Stat icon={IndianRupee} label="Avg order value" value={inr(aov)} />
        <Stat icon={Package} label="Paid orders" value={String(paid.length)} />
        <Stat icon={Users} label="Repeat-buyer rate" value={`${repeatRate}%`} />
        <Stat
          icon={TrendingUp}
          label="Items sold"
          value={String(
            paid.reduce((s, o) => s + o.items.reduce((q: number, i) => q + i.qty, 0), 0),
          )}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="border border-border bg-card p-5">
          <h3 className="font-display text-lg mb-4">Revenue (last 6 months)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={months}>
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11 }}
                stroke="currentColor"
                className="text-muted-foreground"
              />
              <YAxis
                tick={{ fontSize: 11 }}
                stroke="currentColor"
                className="text-muted-foreground"
                width={48}
                tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
              />
              <Tooltip formatter={(v: number | string) => inr(Number(v))} />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke={GOLD}
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="border border-border bg-card p-5">
          <h3 className="font-display text-lg mb-4">Orders per month</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={months}>
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11 }}
                stroke="currentColor"
                className="text-muted-foreground"
              />
              <YAxis
                tick={{ fontSize: 11 }}
                stroke="currentColor"
                className="text-muted-foreground"
                width={32}
                allowDecimals={false}
              />
              <Tooltip />
              <Bar dataKey="orders" fill={GOLD} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="border border-border bg-card p-5">
          <h3 className="font-display text-lg mb-4">Top products</h3>
          {topProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data.</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map((p, i) => {
                const max = topProducts[0].revenue || 1;
                return (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="truncate pr-2">{p.name}</span>
                      <span className="tabular-nums text-muted-foreground shrink-0">
                        {inr(p.revenue)} · {p.qty}×
                      </span>
                    </div>
                    <div className="h-1.5 bg-secondary">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${(p.revenue / max) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="border border-border bg-card p-5">
          <h3 className="font-display text-lg mb-4">Revenue by category</h3>
          {catData.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data.</p>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(160, catData.length * 34)}>
              <BarChart data={catData} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  width={90}
                  stroke="currentColor"
                  className="text-muted-foreground"
                />
                <Tooltip formatter={(v: number | string) => inr(Number(v))} />
                <Bar dataKey="value" radius={[0, 3, 3, 0]}>
                  {catData.map((_, i) => (
                    <Cell key={i} fill={GOLD} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Reviews moderation ──────────────────────────────────────────────────────────
function ReviewsTab({
  reviews,
  token,
  reload,
}: {
  reviews: AdminReview[];
  token: string;
  reload: () => void;
}) {
  const [filter, setFilter] = useState<"all" | "visible" | "hidden">("all");
  const productName = (id: string) => PRODUCTS.find((p) => p.id === id)?.name ?? id;
  const list = reviews.filter(
    (r) => filter === "all" || (filter === "hidden" ? r.hidden : !r.hidden),
  );

  const toggle = async (r: AdminReview) => {
    await adminSetReviewHiddenFn({ data: { token, id: r.id, hidden: !r.hidden } });
    reload();
  };
  const remove = async (r: AdminReview) => {
    if (!confirm("Delete this review permanently?")) return;
    await adminDeleteReviewFn({ data: { token, id: r.id } });
    reload();
  };

  if (reviews.length === 0) return <Empty text="No reviews yet." />;
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <h3 className="font-display text-xl mr-auto">
          Reviews <span className="text-sm text-muted-foreground">({reviews.length})</span>
        </h3>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as "all" | "visible" | "hidden")}
          className="text-xs bg-card border border-border px-2 py-2 outline-none focus:border-primary"
        >
          <option value="all">All</option>
          <option value="visible">Visible</option>
          <option value="hidden">Hidden</option>
        </select>
      </div>
      <div className="border border-border divide-y divide-border bg-card">
        {list.map((r) => (
          <div key={r.id} className={`p-4 flex items-start gap-4 ${r.hidden ? "opacity-55" : ""}`}>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium">{r.name}</span>
                <span className="text-primary text-xs">
                  {"★".repeat(r.rating)}
                  <span className="text-muted-foreground">{"★".repeat(5 - r.rating)}</span>
                </span>
                <span className="text-[10px] text-muted-foreground">
                  on {productName(r.productId)}
                </span>
                {r.hidden && (
                  <span className="text-[9px] uppercase tracking-[0.16em] text-destructive border border-destructive/40 px-1.5 py-0.5">
                    Hidden
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">{r.text}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => toggle(r)}
                className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary"
                title={r.hidden ? "Show" : "Hide"}
              >
                {r.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button
                onClick={() => remove(r)}
                className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-secondary"
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Gift cards ──────────────────────────────────────────────────────────────────
function GiftCardsTab({
  giftCards,
  token,
  reload,
}: {
  giftCards: AdminGiftCard[];
  token: string;
  reload: () => void;
}) {
  const [amount, setAmount] = useState("5000");
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [issued, setIssued] = useState("");

  const issue = async () => {
    const a = parseInt(amount);
    if (isNaN(a) || a < 50) return;
    setBusy(true);
    const res = await issueGiftCardFn({ data: { amount: a, to: to.trim() } });
    setBusy(false);
    if (res.ok) {
      setIssued(res.code);
      setTo("");
      reload();
    }
  };
  const toggle = async (c: AdminGiftCard) => {
    await adminSetGiftCardActiveFn({ data: { token, code: c.code, active: c.active === false } });
    reload();
  };

  return (
    <div className="space-y-6">
      <div className="border border-border bg-card p-5">
        <h3 className="font-display text-lg mb-4">Issue a gift card</h3>
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm text-muted-foreground">₹</span>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            className="w-28 bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary tabular-nums"
          />
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="Recipient (optional)"
            className="flex-1 min-w-[160px] bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
          />
          <button
            onClick={issue}
            disabled={busy}
            className="bg-primary text-primary-foreground px-5 py-2 text-[11px] uppercase tracking-[0.22em] hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Issuing…" : "Issue"}
          </button>
        </div>
        {issued && (
          <p className="mt-3 text-sm text-primary inline-flex items-center gap-2">
            <Check className="h-4 w-4" /> Issued <span className="font-mono">{issued}</span>
          </p>
        )}
      </div>

      <div>
        <h3 className="font-display text-xl mb-4">
          Gift cards <span className="text-sm text-muted-foreground">({giftCards.length})</span>
        </h3>
        {giftCards.length === 0 ? (
          <Empty text="No gift cards issued yet." />
        ) : (
          <div className="border border-border divide-y divide-border bg-card">
            {giftCards.map((c) => (
              <div
                key={c.code}
                className={`p-4 flex items-center gap-4 ${c.active === false ? "opacity-55" : ""}`}
              >
                <CreditCard className="h-4 w-4 text-primary shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-mono">{c.code}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {c.to ? `${c.to} · ` : ""}
                    {fmtDate(c.createdAt)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm tabular-nums">
                    {inr(c.balance)}{" "}
                    <span className="text-muted-foreground">/ {inr(c.amount)}</span>
                  </p>
                  {c.active === false && (
                    <span className="text-[9px] uppercase tracking-[0.16em] text-destructive">
                      Deactivated
                    </span>
                  )}
                </div>
                <button
                  onClick={() => toggle(c)}
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary"
                  title={c.active === false ? "Reactivate" : "Deactivate"}
                >
                  {c.active === false ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Settings ────────────────────────────────────────────────────────────────────
// Image upload field that stores a data URL (logo, favicon, etc.).
function ImageSetting({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const upload = async (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    setBusy(true);
    try {
      onChange(await fileToStoredUrl(file, 512, 0.9));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 border border-border bg-secondary/40 flex items-center justify-center overflow-hidden shrink-0">
          {value ? (
            <img src={value} alt={label} className="h-full w-full object-contain" />
          ) : (
            <Upload className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
        <label className="cursor-pointer border border-border px-3 py-2 text-[10px] uppercase tracking-[0.18em] hover:border-foreground transition-colors">
          {busy ? "…" : value ? "Replace" : "Upload"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => upload(e.target.files?.[0])}
          />
        </label>
        {value && (
          <button
            onClick={() => onChange("")}
            className="text-[10px] uppercase tracking-[0.18em] text-destructive"
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

function Settings({
  settings,
  token,
  reload,
}: {
  settings: Record<string, string>;
  token: string;
  reload: () => void;
}) {
  const [form, setForm] = useState({
    gst_rate: settings.gst_rate ?? "3",
    gold_rate_override: settings.gold_rate_override ?? "",
    gstin: settings.gstin ?? "",
    price_on_request: settings.price_on_request ?? "",
    store_hours: settings.store_hours ?? "",
    store_address: settings.store_address ?? "",
    store_phone: settings.store_phone ?? "",
    store_whatsapp: settings.store_whatsapp ?? "",
    store_email: settings.store_email ?? "",
    brand_primary: settings.brand_primary ?? "",
    brand_gold: settings.brand_gold ?? "",
    brand_logo: settings.brand_logo ?? "",
    brand_favicon: settings.brand_favicon ?? "",
    footer_about: settings.footer_about ?? "",
    social_instagram: settings.social_instagram ?? "",
    social_facebook: settings.social_facebook ?? "",
    social_youtube: settings.social_youtube ?? "",
    social_pinterest: settings.social_pinterest ?? "",
    instagram_feed_url: settings.instagram_feed_url ?? "",
    seo_title: settings.seo_title ?? "",
    seo_description: settings.seo_description ?? "",
    seo_keywords: settings.seo_keywords ?? "",
    ga4_id: settings.ga4_id ?? "",
    meta_pixel_id: settings.meta_pixel_id ?? "",
    home_hero_video: settings.home_hero_video ?? "",
    festival_active: settings.festival_active ?? "",
    festival_title: settings.festival_title ?? "",
    festival_subtitle: settings.festival_subtitle ?? "",
    festival_cta_label: settings.festival_cta_label ?? "",
    festival_cta_link: settings.festival_cta_link ?? "",
    festival_coupon: settings.festival_coupon ?? "",
    admin_emails: settings.admin_emails ?? "",
    admin_pin: "",
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  // Homepage section visibility (checkbox = visible). Stored as home_hide_<key>.
  const [visible, setVisible] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(HOME_SECTIONS.map((s) => [s.key, settings[`home_hide_${s.key}`] !== "1"])),
  );
  // Hero poster image (base64 data-URI or URL). Stored as home_hero_poster.
  const [heroPoster, setHeroPoster] = useState(settings.home_hero_poster ?? "");

  const save = async () => {
    setBusy(true);
    setMsg("");
    setErr("");
    const values: Record<string, string> = {
      gst_rate: form.gst_rate,
      gold_rate_override: form.gold_rate_override,
      gstin: form.gstin,
      price_on_request: form.price_on_request,
      store_hours: form.store_hours,
      store_address: form.store_address,
      store_phone: form.store_phone,
      store_whatsapp: form.store_whatsapp,
      store_email: form.store_email,
      ...Object.fromEntries(
        HOME_SECTIONS.map((s) => [`home_hide_${s.key}`, visible[s.key] ? "" : "1"]),
      ),
      home_hero_poster: heroPoster,
      home_hero_video: form.home_hero_video.trim(),
      brand_primary: form.brand_primary,
      brand_gold: form.brand_gold,
      brand_logo: form.brand_logo,
      brand_favicon: form.brand_favicon,
      footer_about: form.footer_about,
      social_instagram: form.social_instagram,
      social_facebook: form.social_facebook,
      social_youtube: form.social_youtube,
      social_pinterest: form.social_pinterest,
      instagram_feed_url: form.instagram_feed_url,
      seo_title: form.seo_title,
      seo_description: form.seo_description,
      seo_keywords: form.seo_keywords,
      ga4_id: form.ga4_id,
      meta_pixel_id: form.meta_pixel_id,
      festival_active: form.festival_active,
      festival_title: form.festival_title,
      festival_subtitle: form.festival_subtitle,
      festival_cta_label: form.festival_cta_label,
      festival_cta_link: form.festival_cta_link,
      festival_coupon: form.festival_coupon,
      admin_emails: form.admin_emails,
    };
    if (form.admin_pin.trim()) values.admin_pin = form.admin_pin.trim();
    const res = await adminSetSettingsFn({ data: { token, values } });
    setBusy(false);
    if (res.ok) {
      setMsg("Settings saved.");
      setForm((f) => ({ ...f, admin_pin: "" }));
      reload();
    } else setErr(res.error ?? "Could not save");
  };

  const Field = ({
    k,
    label,
    placeholder,
    hint,
  }: {
    k: keyof typeof form;
    label: string;
    placeholder?: string;
    hint?: string;
  }) => (
    <div>
      <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
        {label}
      </label>
      <input
        value={form[k]}
        onChange={(e) => set(k, e.target.value)}
        placeholder={placeholder}
        className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
      />
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );

  return (
    <div className="max-w-2xl space-y-8">
      <div className="border border-border bg-card p-6 space-y-5">
        <h3 className="font-display text-xl">Pricing & tax</h3>
        <Field
          k="gst_rate"
          label="GST rate (%)"
          placeholder="3"
          hint="Applied to every order at checkout."
        />
        <Field
          k="gold_rate_override"
          label="Gold rate override (₹/gram, 24k)"
          placeholder="Leave blank for live rate"
          hint="Forces the gold-rate ticker & calculators to this; 22k/18k are derived automatically."
        />
        <Field k="gstin" label="GSTIN" placeholder="22AAAAA0000A1Z5" hint="Shown on invoices." />
        <label className="flex items-start gap-3 text-sm cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={form.price_on_request === "1"}
            onChange={(e) => set("price_on_request", e.target.checked ? "1" : "")}
            className="accent-primary h-4 w-4 mt-0.5"
          />
          <span>
            <span className="font-medium">Price on request</span>
            <span className="block text-[11px] text-muted-foreground">
              Hide all prices on the storefront (shown as “Price on request”) and route buying to a
              WhatsApp enquiry. The cart and checkout are disabled while this is on.
            </span>
          </span>
        </label>
      </div>

      <div className="border border-border bg-card p-6 space-y-5">
        <h3 className="font-display text-xl">Store information</h3>
        <Field k="store_phone" label="Phone" placeholder="+91 81253 36696" />
        <Field
          k="store_whatsapp"
          label="WhatsApp number"
          placeholder="918125336696"
          hint="Digits only, with country code (no +, spaces or dashes)."
        />
        <Field k="store_email" label="Email" placeholder="hello@houseofnihira.com" />
        <Field k="store_hours" label="Opening hours" placeholder="Mon–Sat, 11am–8pm" />
        <Field k="store_address" label="Address" placeholder="Shop No. 12, Zaveri Bazaar" />
      </div>

      <div className="border border-border bg-card p-6 space-y-5">
        <h3 className="font-display text-xl">Homepage</h3>
        <p className="text-[11px] text-muted-foreground -mt-2">
          Choose which sections appear on the homepage.
        </p>
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-3">
            Visible sections
          </p>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
            {HOME_SECTIONS.map((s) => (
              <label key={s.key} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={visible[s.key] ?? true}
                  onChange={(e) => setVisible((v) => ({ ...v, [s.key]: e.target.checked }))}
                  className="accent-primary h-4 w-4"
                />
                {s.label}
              </label>
            ))}
          </div>
        </div>

        <div className="border-t border-border pt-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            Hero banner
          </p>
          <p className="text-[11px] text-muted-foreground mb-3">
            The full-screen banner at the top of the homepage. Upload a poster image (shown before
            the video loads and as the fallback), and optionally set a background video. Leave the
            video blank to use the built-in default.
          </p>
          <GalleryUploader
            images={heroPoster ? [heroPoster] : []}
            onChange={(imgs) => setHeroPoster(imgs[0] ?? "")}
            max={1}
          />
          <label className="mt-4 block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            Background video URL (mp4)
          </label>
          <input
            value={form.home_hero_video}
            onChange={(e) => set("home_hero_video", e.target.value)}
            placeholder="/hero-ring.mp4 or https://…/hero.mp4"
            className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
          />
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            Blank uses the default /hero-ring.mp4. The video is muted and looped — keep it short and
            compressed for fast loading.
          </p>
        </div>
      </div>

      <div className="border border-border bg-card p-6 space-y-5">
        <h3 className="font-display text-xl">Branding &amp; design</h3>
        <p className="text-[11px] text-muted-foreground -mt-2">
          Logo, favicon, brand colours, footer text and social links.
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
              Primary colour
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.brand_primary || "#1B4332"}
                onChange={(e) => set("brand_primary", e.target.value)}
                className="h-10 w-12 bg-background border border-border cursor-pointer"
              />
              <input
                value={form.brand_primary}
                onChange={(e) => set("brand_primary", e.target.value)}
                placeholder="#1B4332"
                className="flex-1 bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
              Accent (gold)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.brand_gold || "#B8960C"}
                onChange={(e) => set("brand_gold", e.target.value)}
                className="h-10 w-12 bg-background border border-border cursor-pointer"
              />
              <input
                value={form.brand_gold}
                onChange={(e) => set("brand_gold", e.target.value)}
                placeholder="#B8960C"
                className="flex-1 bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <ImageSetting
            label="Logo"
            value={form.brand_logo}
            onChange={(v) => set("brand_logo", v)}
          />
          <ImageSetting
            label="Favicon"
            value={form.brand_favicon}
            onChange={(v) => set("brand_favicon", v)}
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            Footer about text
          </label>
          <textarea
            value={form.footer_about}
            onChange={(e) => set("footer_about", e.target.value)}
            rows={2}
            placeholder="A short line about the brand, shown in the footer."
            className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field k="social_instagram" label="Instagram URL" placeholder="https://instagram.com/…" />
          <Field k="social_facebook" label="Facebook URL" placeholder="https://facebook.com/…" />
          <Field k="social_youtube" label="YouTube URL" placeholder="https://youtube.com/…" />
          <Field k="social_pinterest" label="Pinterest URL" placeholder="https://pinterest.com/…" />
        </div>
        <Field
          k="instagram_feed_url"
          label="Instagram feed URL (Behold JSON feed — powers the homepage gallery)"
          placeholder="https://feeds.behold.so/…"
        />
      </div>

      <div className="border border-border bg-card p-6 space-y-5">
        <h3 className="font-display text-xl">SEO</h3>
        <p className="text-[11px] text-muted-foreground -mt-2">
          Homepage search title, description and keywords. (Each CMS page has its own SEO fields.)
        </p>
        <Field
          k="seo_title"
          label="Homepage title"
          placeholder="House of Nihira — Timeless Elegance"
        />
        <div>
          <label className="block text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-1.5">
            Meta description
          </label>
          <textarea
            value={form.seo_description}
            onChange={(e) => set("seo_description", e.target.value)}
            rows={2}
            className="w-full bg-background border border-border px-3 py-2.5 text-sm outline-none focus:border-primary resize-none"
          />
        </div>
        <Field
          k="seo_keywords"
          label="Keywords"
          placeholder="luxury jewellery, diamond rings, bridal…"
          hint="Comma-separated."
        />
      </div>

      <div className="border border-border bg-card p-6 space-y-5">
        <h3 className="font-display text-xl">Analytics</h3>
        <Field
          k="ga4_id"
          label="Google Analytics 4 ID"
          placeholder="G-XXXXXXX"
          hint="Loads GA4 on the storefront when set."
        />
        <Field
          k="meta_pixel_id"
          label="Meta (Facebook) Pixel ID"
          placeholder="123456789012345"
          hint="Loads the Meta Pixel for ad tracking."
        />
      </div>

      <div className="border border-border bg-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl">Festival campaign</h3>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.festival_active === "1"}
              onChange={(e) => set("festival_active", e.target.checked ? "1" : "")}
              className="accent-primary h-4 w-4"
            />
            Show on homepage
          </label>
        </div>
        <p className="text-[11px] text-muted-foreground -mt-2">
          Tick the box, fill the fields and save to show a festive banner on the homepage (Akshaya
          Tritiya, Dhanteras, Diwali…).
        </p>
        <Field k="festival_title" label="Headline" placeholder="Dhanteras Collection" />
        <Field
          k="festival_subtitle"
          label="Subtitle"
          placeholder="Auspicious gold & diamonds for the festival of prosperity."
        />
        <div className="grid grid-cols-2 gap-3">
          <Field k="festival_cta_label" label="Button text" placeholder="Shop Dhanteras" />
          <Field k="festival_cta_link" label="Button link" placeholder="/collection?c=bridal" />
        </div>
        <Field k="festival_coupon" label="Coupon code (optional)" placeholder="DHAN10" />
      </div>

      <div className="border border-border bg-card p-6 space-y-5">
        <h3 className="font-display text-xl">Security</h3>
        <Field
          k="admin_emails"
          label="Admin login emails"
          placeholder="admin@aishara.in, owner@aishara.in"
          hint="Comma-separated. These addresses can sign in with an emailed code. Requires email delivery (Resend) to be configured."
        />
        <Field
          k="admin_pin"
          label="Change admin PIN"
          placeholder="Leave blank to keep current"
          hint="Minimum 8 characters. You'll use this new PIN next time you log in."
        />
      </div>

      {msg && (
        <p className="text-sm text-primary inline-flex items-center gap-2">
          <Check className="h-4 w-4" /> {msg}
        </p>
      )}
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button
        onClick={save}
        disabled={busy}
        className="bg-primary text-primary-foreground px-8 py-3 text-[11px] uppercase tracking-[0.24em] hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Saving…" : "Save settings"}
      </button>
    </div>
  );
}

// ── Appointments ────────────────────────────────────────────────────────────────
function AbandonedTab({
  carts,
  token,
  reload,
}: {
  carts: AdminAbandoned[];
  token: string;
  reload: () => void;
}) {
  const [sending, setSending] = useState<string | null>(null);
  if (carts.length === 0)
    return <Empty text="No abandoned carts — every shopper is checking out 🎉" />;
  const recover = async (id: string) => {
    setSending(id);
    await adminSendCartRecoveryFn({ data: { token, id } });
    setSending(null);
    reload();
  };
  return (
    <div>
      <h3 className="font-display text-xl mb-1">
        Abandoned carts <span className="text-sm text-muted-foreground">({carts.length})</span>
      </h3>
      <p className="text-xs text-muted-foreground mb-4">
        Shoppers who entered their email at checkout but didn't complete. Send a recovery email
        (needs RESEND_API_KEY to deliver).
      </p>
      <div className="border border-border divide-y divide-border bg-card">
        {carts.map((c) => (
          <div key={c.id} className="p-4 flex flex-wrap items-center gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium">{c.email}</span>
                <span className="text-sm tabular-nums text-primary">{inr(c.total)}</span>
                {c.notified ? (
                  <span className="text-[9px] uppercase tracking-[0.16em] text-muted-foreground border border-border px-1.5 py-0.5">
                    Emailed
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-muted-foreground mt-1 truncate">
                {c.items.map((i) => `${i.name} ×${i.qty}`).join(", ")} · {fmtDate(c.updatedAt)}
              </p>
            </div>
            <button
              onClick={() => recover(c.id)}
              disabled={sending === c.id}
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] border border-border px-3 py-2 hover:border-primary disabled:opacity-50"
            >
              <Mail className="h-3.5 w-3.5" />{" "}
              {sending === c.id ? "Sending…" : c.notified ? "Resend" : "Send recovery"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function SavingsTab({
  plans,
  token,
  reload,
}: {
  plans: AdminSavings[];
  token: string;
  reload: () => void;
}) {
  if (plans.length === 0) return <Empty text="No Gold Savings enrolments yet." />;
  const setStatus = async (id: string, status: string) => {
    await adminSetSavingsStatusFn({ data: { token, id, status } });
    reload();
  };
  return (
    <div>
      <h3 className="font-display text-xl mb-4">
        Gold Savings Scheme <span className="text-sm text-muted-foreground">({plans.length})</span>
      </h3>
      <div className="border border-border divide-y divide-border bg-card">
        {plans.map((p) => (
          <div key={p.id} className="p-4 flex flex-wrap items-center gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium">{p.name}</span>
                <StatusPill s={p.status} />
                <span className="text-sm tabular-nums text-primary">{inr(p.monthlyAmount)}/mo</span>
                <span className="text-[11px] text-muted-foreground">
                  × {p.tenureMonths} mo → {inr(p.monthlyAmount * (p.tenureMonths + 1))}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                +91 {p.phone}
                {p.email ? ` · ${p.email}` : ""} · {fmtDate(p.createdAt)}
              </p>
            </div>
            <a
              href={`https://wa.me/91${p.phone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] uppercase tracking-[0.2em] text-primary shrink-0"
            >
              WhatsApp →
            </a>
            <select
              value={p.status}
              onChange={(e) => setStatus(p.id, e.target.value)}
              className="text-xs bg-background border border-border px-2 py-1.5 outline-none focus:border-primary capitalize"
            >
              {SAVINGS_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

function BuybacksTab({
  buybacks,
  token,
  reload,
}: {
  buybacks: AdminBuyback[];
  token: string;
  reload: () => void;
}) {
  const [est, setEst] = useState<Record<string, string>>({});
  if (buybacks.length === 0) return <Empty text="No buyback / exchange requests yet." />;
  const setStatus = async (id: string, status: string) => {
    const e = parseInt(est[id] ?? "");
    await adminSetBuybackStatusFn({
      data: { token, id, status, estimate: isNaN(e) ? undefined : e },
    });
    reload();
  };
  return (
    <div>
      <h3 className="font-display text-xl mb-4">
        Buyback & Exchange{" "}
        <span className="text-sm text-muted-foreground">({buybacks.length})</span>
      </h3>
      <div className="border border-border divide-y divide-border bg-card">
        {buybacks.map((b) => (
          <div key={b.id} className="p-4 flex flex-wrap items-center gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium">{b.name}</span>
                <StatusPill s={b.status} />
                <span className="text-[10px] uppercase tracking-[0.18em] text-primary">
                  {b.itemType} · {b.intent}
                </span>
                {b.estimate ? (
                  <span className="text-[11px] tabular-nums text-muted-foreground">
                    est. {inr(b.estimate)}
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-muted-foreground mt-1 truncate">
                +91 {b.phone}
                {b.email ? ` · ${b.email}` : ""}
                {b.purity ? ` · ${b.purity}` : ""}
                {b.weightGrams ? ` · ${b.weightGrams}g` : ""}
                {b.description ? ` · ${b.description}` : ""}
              </p>
            </div>
            <input
              value={est[b.id] ?? (b.estimate ? String(b.estimate) : "")}
              onChange={(e) => setEst((s) => ({ ...s, [b.id]: e.target.value.replace(/\D/g, "") }))}
              placeholder="₹ estimate"
              className="w-28 text-sm bg-background border border-border px-2 py-1.5 outline-none focus:border-primary"
            />
            <select
              value={b.status}
              onChange={(e) => setStatus(b.id, e.target.value)}
              className="text-xs bg-background border border-border px-2 py-1.5 outline-none focus:border-primary capitalize"
            >
              {BUYBACK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

function AppointmentsTab({
  appointments,
  token,
  reload,
}: {
  appointments: AdminAppointment[];
  token: string;
  reload: () => void;
}) {
  if (appointments.length === 0) return <Empty text="No appointment requests yet." />;
  const setStatus = async (id: string, status: string) => {
    await adminSetAppointmentStatusFn({ data: { token, id, status } });
    reload();
  };
  return (
    <div>
      <h3 className="font-display text-xl mb-4">
        Appointments <span className="text-sm text-muted-foreground">({appointments.length})</span>
      </h3>
      <div className="border border-border divide-y divide-border bg-card">
        {appointments.map((a) => (
          <div key={a.id} className="p-4 flex flex-wrap items-center gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium">{a.name}</span>
                <StatusPill s={a.status} />
                <span className="text-[10px] uppercase tracking-[0.18em] text-primary">
                  {a.type}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {a.preferredDate} · +91 {a.phone}
                {a.email ? ` · ${a.email}` : ""}
                {a.message ? ` · "${a.message}"` : ""}
              </p>
            </div>
            <a
              href={`https://wa.me/91${a.phone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] uppercase tracking-[0.2em] text-primary shrink-0"
            >
              WhatsApp →
            </a>
            <select
              value={a.status}
              onChange={(e) => setStatus(a.id, e.target.value)}
              className="text-xs bg-background border border-border px-2 py-1.5 outline-none focus:border-primary capitalize"
            >
              {APPT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Product Q&A ─────────────────────────────────────────────────────────────────
function QuestionsTab({
  questions,
  token,
  reload,
}: {
  questions: AdminQuestion[];
  token: string;
  reload: () => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const productName = (id: string) => PRODUCTS.find((p) => p.id === id)?.name ?? id;
  if (questions.length === 0) return <Empty text="No customer questions yet." />;
  const answer = async (id: string) => {
    const a = answers[id]?.trim();
    if (!a) return;
    await adminAnswerQuestionFn({ data: { token, id, answer: a } });
    reload();
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this question?")) return;
    await adminDeleteQuestionFn({ data: { token, id } });
    reload();
  };
  const unanswered = questions.filter((q) => !q.answer);

  return (
    <div>
      <h3 className="font-display text-xl mb-1">
        Questions & Answers{" "}
        <span className="text-sm text-muted-foreground">({questions.length})</span>
      </h3>
      <p className="text-xs text-muted-foreground mb-4">
        {unanswered.length} awaiting an answer. Answered questions appear publicly on the product
        page.
      </p>
      <div className="border border-border divide-y divide-border bg-card">
        {questions.map((q) => (
          <div key={q.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{q.question}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {q.name} · on {productName(q.productId)}
                </p>
              </div>
              <button
                onClick={() => remove(q.id)}
                className="p-1.5 text-muted-foreground hover:text-destructive shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            {q.answer ? (
              <p className="mt-2 text-sm text-muted-foreground pl-3 border-l-2 border-primary/30">
                <span className="text-primary">A:</span> {q.answer}
              </p>
            ) : (
              <div className="mt-3 flex gap-2">
                <input
                  value={answers[q.id] ?? ""}
                  onChange={(e) => setAnswers((s) => ({ ...s, [q.id]: e.target.value }))}
                  placeholder="Type your answer…"
                  className="flex-1 bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <button
                  onClick={() => answer(q.id)}
                  className="bg-primary text-primary-foreground px-4 py-2 text-[11px] uppercase tracking-[0.2em] hover:opacity-90"
                >
                  Answer
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="border border-border p-12 text-center text-muted-foreground text-sm bg-card">
      {text}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
