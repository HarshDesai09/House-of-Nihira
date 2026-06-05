import { useState, useEffect, useCallback } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Lock, LayoutDashboard, Package, Users, Sparkles, Wrench,
  TrendingUp, LogOut, RefreshCw, IndianRupee, Mail, Tag, Boxes, Plus, Trash2, Check, RotateCcw,
  Pencil, X, Eye, EyeOff, Upload,
} from "lucide-react";
import {
  adminLoginFn, adminDataFn, adminSetOrderStatusFn, adminSetRepairStatusFn,
  adminListCouponsFn, adminUpsertCouponFn, adminDeleteCouponFn, adminInventoryFn, adminSetStockFn,
  adminSetReturnStatusFn, adminProductsFn, adminSetProductFn,
} from "@/rpc";
import { PRODUCTS, formatPrice } from "@/data/products";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({
    meta: [
      { title: "Admin — House of Nihira" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

const TOKEN_KEY = "hon_admin_token_v1";
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
const fmtDate = (s: string) => new Date(s).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

type Tab = "overview" | "orders" | "products" | "coupons" | "customers" | "leads" | "repairs" | "returns";
const ORDER_STATUSES = ["pending", "confirmed", "crafting", "shipped", "delivered", "cancelled"];
const REPAIR_STATUSES = ["received", "quoted", "in-progress", "completed"];
const RETURN_STATUSES = ["requested", "approved", "received", "refunded", "rejected"];

interface AdminData {
  stats: { orders: number; revenue: number; customers: number; leads: number; repairs: number; pendingRepairs: number; returns: number; pendingReturns: number };
  orders: any[]; users: any[]; leads: any[]; repairs: any[]; returns: any[];
}

function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState<AdminData | null>(null);
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => {
    const t = sessionStorage.getItem(TOKEN_KEY);
    if (t) setToken(t);
  }, []);

  const load = useCallback(async (t: string) => {
    const res = (await adminDataFn({ data: { token: t } })) as any;
    if (res.ok) setData(res);
    else { setToken(null); sessionStorage.removeItem(TOKEN_KEY); }
  }, []);

  useEffect(() => { if (token) load(token); }, [token, load]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    const res = await adminLoginFn({ data: { pin } });
    setBusy(false);
    if (res.ok && res.token) { sessionStorage.setItem(TOKEN_KEY, res.token); setToken(res.token); }
    else setError(res.error ?? "Login failed");
  };

  const logout = () => { sessionStorage.removeItem(TOKEN_KEY); setToken(null); setData(null); };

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
        <form onSubmit={login} className="w-full max-w-sm text-center">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <p className="eyebrow-gold">House of Nihira</p>
          <h1 className="mt-3 font-display text-4xl">Admin</h1>
          <p className="mt-3 text-sm text-muted-foreground">Enter your admin PIN to continue.</p>
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Admin PIN"
            autoFocus
            className="mt-6 w-full bg-card border border-border px-4 py-3.5 text-sm text-center outline-none focus:border-primary"
          />
          {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
          <button type="submit" disabled={busy} className="mt-4 w-full bg-primary text-primary-foreground py-3.5 text-[11px] uppercase tracking-[0.28em] hover:opacity-90 transition-opacity disabled:opacity-50">
            {busy ? "Verifying…" : "Enter Dashboard"}
          </button>
          <p className="mt-4 text-[11px] text-muted-foreground">Demo PIN: <span className="text-primary">nihira2010</span></p>
        </form>
      </div>
    );
  }

  // ── Dashboard ─────────────────────────────────────────────────
  const TABS: { id: Tab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "Orders", icon: Package, badge: data?.orders.length },
    { id: "products", label: "Products", icon: Boxes },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "customers", label: "Customers", icon: Users, badge: data?.users.length },
    { id: "leads", label: "Leads", icon: Sparkles, badge: data?.leads.length },
    { id: "repairs", label: "Repairs", icon: Wrench, badge: data?.stats.pendingRepairs },
    { id: "returns", label: "Returns", icon: RotateCcw, badge: data?.stats.pendingReturns },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg tracking-[0.18em] uppercase">House of Nihira</span>
            <span className="text-[10px] uppercase tracking-[0.24em] bg-primary/10 text-primary px-2 py-1">Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => token && load(token)} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Refresh">
              <RefreshCw className="h-4 w-4" />
            </button>
            <button onClick={logout} className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors">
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
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm transition-colors ${tab === t.id ? "bg-primary text-primary-foreground" : "hover:bg-secondary text-muted-foreground hover:text-foreground"}`}>
                <span className="flex items-center gap-2"><t.icon className="h-4 w-4" /> {t.label}</span>
                {t.badge ? <span className={`text-[10px] tabular-nums ${tab === t.id ? "" : "text-primary"}`}>{t.badge}</span> : null}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="lg:col-span-10">
          {!data ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : tab === "overview" ? (
            <Overview data={data} />
          ) : tab === "orders" ? (
            <Orders orders={data.orders} onStatus={setOrderStatus} />
          ) : tab === "products" ? (
            <Products token={token} />
          ) : tab === "coupons" ? (
            <Coupons token={token} />
          ) : tab === "customers" ? (
            <Customers users={data.users} />
          ) : tab === "leads" ? (
            <Leads leads={data.leads} />
          ) : tab === "repairs" ? (
            <Repairs repairs={data.repairs} onStatus={setRepairStatus} />
          ) : (
            <Returns returns={data.returns} onStatus={setReturnStatus} />
          )}
        </main>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="border border-border p-6 bg-card">
      <Icon className="h-5 w-5 text-primary mb-3" />
      <p className="font-display text-3xl tabular-nums">{value}</p>
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mt-1">{label}</p>
    </div>
  );
}

function Overview({ data }: { data: AdminData }) {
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
      <div>
        <h3 className="font-display text-xl mb-4">Latest Orders</h3>
        <Orders orders={data.orders.slice(0, 5)} onStatus={() => {}} compact />
      </div>
    </div>
  );
}

function StatusPill({ s }: { s: string }) {
  const tone = s === "delivered" || s === "completed" || s === "confirmed" ? "bg-primary/10 text-primary"
    : s === "cancelled" ? "bg-destructive/10 text-destructive" : "bg-secondary text-muted-foreground";
  return <span className={`text-[9px] uppercase tracking-[0.18em] px-2 py-0.5 ${tone}`}>{s}</span>;
}

function Orders({ orders, onStatus, compact }: { orders: any[]; onStatus: (id: string, s: string) => void; compact?: boolean }) {
  if (orders.length === 0) return <Empty text="No orders yet." />;
  return (
    <div className="border border-border divide-y divide-border bg-card">
      {orders.map((o) => (
        <div key={o.id} className="p-4 flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium tabular-nums">{o.id}</span>
              <StatusPill s={o.status} />
              <span className="text-[10px] text-muted-foreground">{o.payment?.status === "paid" ? "Paid" : "Unpaid"} · {o.payment?.method}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 truncate">
              {o.address?.name ?? "Guest"} · {o.items.map((i: any) => `${i.name} ×${i.qty}`).join(", ")} · {fmtDate(o.createdAt)}
            </p>
          </div>
          <span className="text-sm tabular-nums shrink-0">{inr(o.total)}</span>
          {!compact && (
            <select value={o.status} onChange={(e) => onStatus(o.id, e.target.value)}
              className="text-xs bg-background border border-border px-2 py-1.5 outline-none focus:border-primary capitalize">
              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
        </div>
      ))}
    </div>
  );
}

function Customers({ users }: { users: any[] }) {
  if (users.length === 0) return <Empty text="No customers yet." />;
  return (
    <div className="border border-border divide-y divide-border bg-card">
      {users.map((u) => (
        <div key={u.id} className="p-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">{u.name}</p>
            <p className="text-xs text-muted-foreground">+91 {u.phone}{u.email ? ` · ${u.email}` : ""}</p>
          </div>
          <span className="text-[10px] text-muted-foreground">{fmtDate(u.createdAt)}</span>
        </div>
      ))}
    </div>
  );
}

function Leads({ leads }: { leads: any[] }) {
  if (leads.length === 0) return <Empty text="No leads captured yet." />;
  return (
    <div className="border border-border divide-y divide-border bg-card">
      {leads.map((l) => (
        <div key={l.id} className="p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Mail className="h-4 w-4 text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-sm truncate">{l.email}</p>
              <p className="text-xs text-muted-foreground">{l.source}{l.rewardCode ? ` · ${l.rewardCode}` : ""}</p>
            </div>
          </div>
          <span className="text-[10px] text-muted-foreground shrink-0">{fmtDate(l.createdAt)}</span>
        </div>
      ))}
    </div>
  );
}

function Repairs({ repairs, onStatus }: { repairs: any[]; onStatus: (id: string, s: string) => void }) {
  if (repairs.length === 0) return <Empty text="No repair requests yet." />;
  return (
    <div className="border border-border divide-y divide-border bg-card">
      {repairs.map((r) => (
        <div key={r.id} className="p-4 flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{r.name}</span>
              <StatusPill s={r.status} />
              <span className="text-[10px] uppercase tracking-[0.18em] text-primary">{r.service}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 truncate">{r.phone} · {r.description}</p>
          </div>
          <select value={r.status} onChange={(e) => onStatus(r.id, e.target.value)}
            className="text-xs bg-background border border-border px-2 py-1.5 outline-none focus:border-primary capitalize">
            {REPAIR_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}

function Returns({ returns, onStatus }: { returns: any[]; onStatus: (id: string, s: string) => void }) {
  if (returns.length === 0) return <Empty text="No return requests yet." />;
  return (
    <div className="border border-border divide-y divide-border bg-card">
      {returns.map((r) => (
        <div key={r.id} className="p-4 flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{r.name}</span>
              <StatusPill s={r.status} />
              <span className="text-[10px] uppercase tracking-[0.18em] text-primary capitalize">{r.type}</span>
              <span className="text-[10px] tabular-nums text-muted-foreground">{r.orderId}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 truncate">{r.reason}{r.notes ? ` · ${r.notes}` : ""}{r.email ? ` · ${r.email}` : ""}</p>
          </div>
          <select value={r.status} onChange={(e) => onStatus(r.id, e.target.value)}
            className="text-xs bg-background border border-border px-2 py-1.5 outline-none focus:border-primary capitalize">
            {RETURN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}

interface Override { productId: string; name?: string; price?: number; image?: string; active?: boolean }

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
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) { reject(new Error("Canvas unsupported")); return; }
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

function Products({ token }: { token: string }) {
  const [stockMap, setStockMap] = useState<Record<string, number>>({});
  const [overrides, setOverrides] = useState<Record<string, Override>>({});
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", price: "", image: "" });
  const [formErr, setFormErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setFormErr("Please choose an image file"); return; }
    setUploading(true); setFormErr("");
    try {
      const dataUrl = await fileToDataUrl(file);
      setForm((f) => ({ ...f, image: dataUrl }));
    } catch (e: any) {
      setFormErr(e?.message ?? "Could not process that image");
    } finally {
      setUploading(false);
    }
  };

  const applyOverrides = (rows: Override[]) => {
    const m: Record<string, Override> = {};
    rows.forEach((o) => (m[o.productId] = o));
    setOverrides(m);
  };

  useEffect(() => {
    adminInventoryFn({ data: { token } }).then((r: any) => {
      if (r.ok) { const m: Record<string, number> = {}; r.stock.forEach((s: any) => (m[s.productId] = s.stock)); setStockMap(m); }
    });
    adminProductsFn({ data: { token } }).then((r: any) => { if (r.ok) applyOverrides(r.overrides); });
  }, [token]);

  // Effective product values (admin override merged over the catalog default)
  const eff = (p: any) => {
    const o = overrides[p.id] ?? {};
    return {
      name: o.name ?? p.name,
      price: o.price ?? p.price,
      image: o.image ?? p.gallery[0],
      active: o.active ?? true,
      edited: !!(o.name !== undefined || o.price !== undefined || o.image !== undefined),
    };
  };

  const saveStock = async (id: string) => {
    const v = parseInt(edits[id] ?? "");
    if (isNaN(v)) return;
    await adminSetStockFn({ data: { token, productId: id, stock: v } });
    setStockMap((m) => ({ ...m, [id]: Math.max(0, v) }));
    setEdits((e) => { const n = { ...e }; delete n[id]; return n; });
    setSaved(id); setTimeout(() => setSaved(null), 1500);
  };

  const openEdit = (p: any) => {
    const e = eff(p);
    setEditing(p.id);
    setForm({ name: e.name, price: String(e.price), image: e.image });
    setFormErr("");
  };

  const saveEdit = async (p: any) => {
    setBusy(true); setFormErr("");
    const res = (await adminSetProductFn({ data: { token, productId: p.id, patch: {
      name: form.name.trim(),
      price: parseInt(form.price) || 0,
      image: form.image.trim(),
    } } })) as any;
    setBusy(false);
    if (res.ok) { applyOverrides(res.overrides); setEditing(null); }
    else setFormErr(res.error ?? "Could not save");
  };

  const toggleActive = async (p: any) => {
    const next = !eff(p).active;
    const res = (await adminSetProductFn({ data: { token, productId: p.id, patch: { active: next } } })) as any;
    if (res.ok) applyOverrides(res.overrides);
  };

  const list = PRODUCTS.filter((p) => {
    const e = eff(p);
    const needle = q.toLowerCase();
    return !q || e.name.toLowerCase().includes(needle) || p.sku.toLowerCase().includes(needle);
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
        <h3 className="font-display text-xl">Products & Inventory <span className="text-sm text-muted-foreground">({PRODUCTS.length})</span></h3>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or SKU…" className="bg-card border border-border px-3 py-2 text-sm outline-none focus:border-primary w-56" />
      </div>
      <p className="text-xs text-muted-foreground mb-4">Edit a product's name, price, or image with the pencil. Toggle the eye to show/hide it on the storefront. Set a stock number to enforce it at checkout (blank = unlimited).</p>
      <div className="border border-border divide-y divide-border bg-card max-h-[70vh] overflow-y-auto no-scrollbar">
        {list.map((p) => {
          const e = eff(p);
          const tracked = p.id in stockMap;
          const isEditing = editing === p.id;
          return (
            <div key={p.id} className={`p-3 ${!e.active ? "opacity-55" : ""}`}>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-secondary overflow-hidden shrink-0"><img src={e.image} alt="" className="h-full w-full object-cover" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate flex items-center gap-2">
                    {e.name}
                    {e.edited && <span className="text-[9px] uppercase tracking-[0.16em] text-primary border border-primary/30 px-1.5 py-0.5">Edited</span>}
                    {!e.active && <span className="text-[9px] uppercase tracking-[0.16em] text-destructive border border-destructive/40 px-1.5 py-0.5">Hidden</span>}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{p.sku} · {formatPrice(e.price)}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button onClick={() => toggleActive(p)} className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" aria-label={e.active ? "Hide product" : "Show product"} title={e.active ? "Hide from storefront" : "Show on storefront"}>
                    {e.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                  <button onClick={() => (isEditing ? setEditing(null) : openEdit(p))} className="p-1.5 text-muted-foreground hover:text-primary hover:bg-secondary transition-colors" aria-label="Edit product">
                    {isEditing ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
                  </button>
                  <span className="ml-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Stock</span>
                  <input
                    value={edits[p.id] ?? (tracked ? String(stockMap[p.id]) : "")}
                    onChange={(ev) => setEdits((s) => ({ ...s, [p.id]: ev.target.value.replace(/\D/g, "") }))}
                    placeholder="—"
                    className={`w-14 text-center text-sm bg-background border px-2 py-1.5 outline-none focus:border-primary ${tracked && stockMap[p.id] === 0 ? "border-destructive text-destructive" : "border-border"}`}
                  />
                  <button onClick={() => saveStock(p.id)} className="p-1.5 text-primary hover:bg-secondary transition-colors" aria-label="Save stock">
                    <Check className={`h-4 w-4 ${saved === p.id ? "" : "opacity-40"}`} />
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="mt-3 ml-14 border-l-2 border-primary/40 pl-4 grid sm:grid-cols-[1fr_auto] gap-3 items-start">
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">Name</label>
                      <input value={form.name} onChange={(ev) => setForm((f) => ({ ...f, name: ev.target.value }))} className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">Price (₹)</label>
                      <input value={form.price} onChange={(ev) => setForm((f) => ({ ...f, price: ev.target.value.replace(/\D/g, "") }))} inputMode="numeric" className="w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary tabular-nums" />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-1">Image</label>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-2 cursor-pointer bg-background border border-border px-3 py-2 text-[11px] uppercase tracking-[0.2em] hover:border-primary transition-colors shrink-0">
                          <Upload className="h-3.5 w-3.5" />
                          {uploading ? "Processing…" : "Upload"}
                          <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(ev) => { handleUpload(ev.target.files?.[0]); ev.target.value = ""; }} />
                        </label>
                        {form.image.startsWith("data:") ? (
                          <span className="flex items-center gap-2 text-xs text-primary min-w-0">
                            <Check className="h-3.5 w-3.5 shrink-0" /> Uploaded image
                            <button type="button" onClick={() => setForm((f) => ({ ...f, image: "" }))} className="text-muted-foreground hover:text-destructive" aria-label="Remove uploaded image"><X className="h-3.5 w-3.5" /></button>
                          </span>
                        ) : (
                          <input value={form.image} onChange={(ev) => setForm((f) => ({ ...f, image: ev.target.value }))} placeholder="…or paste an image URL" className="flex-1 min-w-0 bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
                        )}
                      </div>
                    </div>
                    {formErr && <p className="text-xs text-destructive">{formErr}</p>}
                    <div className="flex items-center gap-2 pt-1">
                      <button onClick={() => saveEdit(p)} disabled={busy} className="bg-primary text-primary-foreground px-5 py-2 text-[11px] uppercase tracking-[0.22em] hover:opacity-90 transition-opacity disabled:opacity-50">{busy ? "Saving…" : "Save Changes"}</button>
                      <button onClick={() => setEditing(null)} className="px-4 py-2 text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
                    </div>
                  </div>
                  <div className="w-24 h-28 bg-secondary overflow-hidden shrink-0 border border-border">
                    <img src={form.image || e.image} alt="" className="h-full w-full object-cover" onError={(ev) => ((ev.target as HTMLImageElement).style.opacity = "0.2")} />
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

function Coupons({ token }: { token: string }) {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [form, setForm] = useState({ code: "", type: "percent", value: "10", minOrder: "", label: "" });
  const [error, setError] = useState("");

  const load = useCallback(() => { adminListCouponsFn({ data: { token } }).then((r: any) => { if (r.ok) setCoupons(r.coupons); }); }, [token]);
  useEffect(() => { load(); }, [load]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const code = form.code.trim().toUpperCase();
    if (!code) { setError("Code required"); return; }
    const res = (await adminUpsertCouponFn({ data: { token, coupon: {
      code, type: form.type, value: parseInt(form.value) || 0,
      minOrder: form.minOrder ? parseInt(form.minOrder) : undefined,
      label: form.label || `${form.value}${form.type === "percent" ? "%" : ""} off`, active: true,
    } } })) as any;
    if (res.ok) { setCoupons(res.coupons); setForm({ code: "", type: "percent", value: "10", minOrder: "", label: "" }); }
    else setError(res.error ?? "Failed");
  };

  const toggle = async (c: any) => {
    const res = (await adminUpsertCouponFn({ data: { token, coupon: { ...c, active: !c.active } } })) as any;
    if (res.ok) setCoupons(res.coupons);
  };
  const remove = async (code: string) => {
    const res = (await adminDeleteCouponFn({ data: { token, code } })) as any;
    if (res.ok) setCoupons(res.coupons);
  };

  return (
    <div className="space-y-6">
      <h3 className="font-display text-xl">Coupons & Campaigns</h3>

      {/* Create */}
      <form onSubmit={add} className="border border-border bg-card p-5 grid sm:grid-cols-6 gap-3 items-end">
        <label className="block sm:col-span-2"><span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Code</span>
          <input value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="DIWALI25" className="mt-1 w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary" /></label>
        <label className="block"><span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Type</span>
          <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} className="mt-1 w-full bg-background border border-border px-2 py-2 text-sm outline-none focus:border-primary">
            <option value="percent">% off</option><option value="flat">₹ flat</option><option value="shipping">Free ship</option><option value="wrap">Free wrap</option>
          </select></label>
        <label className="block"><span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Value</span>
          <input value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value.replace(/\D/g, "") }))} className="mt-1 w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary" /></label>
        <label className="block"><span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Min order</span>
          <input value={form.minOrder} onChange={(e) => setForm((f) => ({ ...f, minOrder: e.target.value.replace(/\D/g, "") }))} placeholder="—" className="mt-1 w-full bg-background border border-border px-3 py-2 text-sm outline-none focus:border-primary" /></label>
        <button type="submit" className="bg-primary text-primary-foreground py-2 text-[11px] uppercase tracking-[0.2em] hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1"><Plus className="h-3.5 w-3.5" /> Add</button>
        {error && <p className="text-xs text-destructive sm:col-span-6">{error}</p>}
      </form>

      {/* List */}
      <div className="border border-border divide-y divide-border bg-card">
        {coupons.map((c) => (
          <div key={c.code} className="p-4 flex items-center gap-4">
            <Tag className="h-4 w-4 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2"><span className="font-display text-lg">{c.code}</span>{!c.active && <span className="text-[9px] uppercase tracking-[0.18em] bg-secondary text-muted-foreground px-2 py-0.5">Disabled</span>}</div>
              <p className="text-xs text-muted-foreground">{c.label}{c.minOrder ? ` · min ${inr(c.minOrder)}` : ""}</p>
            </div>
            <button onClick={() => toggle(c)} className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground transition-colors">{c.active ? "Disable" : "Enable"}</button>
            <button onClick={() => remove(c.code)} className="text-muted-foreground hover:text-destructive transition-colors" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="border border-border p-12 text-center text-muted-foreground text-sm bg-card">{text}</div>;
}
