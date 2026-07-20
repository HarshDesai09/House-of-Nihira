/**
 * FileStore — development storage backed by a JSON file (.data/db.json).
 * Runs in the Node context used by `vite dev`. Real persistence across restarts.
 * NOT used in production (Workers has no filesystem) — D1Store is used there.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import type {
  Store,
  User,
  OtpRecord,
  Order,
  Lead,
  Inquiry,
  Page,
  RepairRequest,
  ContactMessage,
  Coupon,
  StockRecord,
  GiftCard,
  ReturnRequest,
  Review,
  ProductOverride,
  CustomProduct,
  Setting,
  Appointment,
  StockAlert,
  Question,
  Registry,
  BuybackRequest,
  SavingsPlan,
  AbandonedCart,
} from "./types";
import { DEFAULT_COUPONS } from "./coupons";

interface DB {
  users: User[];
  otps: OtpRecord[];
  orders: Order[];
  leads: Lead[];
  inquiries: Inquiry[];
  pages: Page[];
  repairs: RepairRequest[];
  contacts: ContactMessage[];
  coupons: Coupon[];
  stock: StockRecord[];
  productOverrides: ProductOverride[];
  giftCards: GiftCard[];
  returns: ReturnRequest[];
  reviews: Review[];
  customProducts: CustomProduct[];
  settings: Setting[];
  appointments: Appointment[];
  stockAlerts: StockAlert[];
  questions: Question[];
  registries: Registry[];
  buybacks: BuybackRequest[];
  savingsPlans: SavingsPlan[];
  abandonedCarts: AbandonedCart[];
}

const DATA_DIR = path.resolve(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const empty: DB = {
  users: [],
  otps: [],
  orders: [],
  leads: [],
  inquiries: [],
  pages: [],
  repairs: [],
  contacts: [],
  coupons: [],
  stock: [],
  productOverrides: [],
  giftCards: [],
  returns: [],
  reviews: [],
  customProducts: [],
  settings: [],
  appointments: [],
  stockAlerts: [],
  questions: [],
  registries: [],
  buybacks: [],
  savingsPlans: [],
  abandonedCarts: [],
};

async function read(): Promise<DB> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    return { ...empty, ...JSON.parse(raw) };
  } catch {
    return structuredClone(empty);
  }
}

async function write(db: DB): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

const uid = () => globalThis.crypto.randomUUID();
const now = () => new Date().toISOString();

export class FileStore implements Store {
  async createUser(u: Omit<User, "id" | "createdAt">): Promise<User> {
    const db = await read();
    const user: User = { ...u, points: u.points ?? 0, id: uid(), createdAt: now() };
    db.users.push(user);
    await write(db);
    return user;
  }
  async getUserByPhone(phone: string): Promise<User | null> {
    const db = await read();
    return db.users.find((u) => u.phone === phone) ?? null;
  }
  async getUserById(id: string): Promise<User | null> {
    const db = await read();
    return db.users.find((u) => u.id === id) ?? null;
  }
  async getUserByReferralCode(code: string): Promise<User | null> {
    const db = await read();
    return db.users.find((u) => u.referralCode === code) ?? null;
  }
  async updateUser(
    id: string,
    patch: Partial<Pick<User, "name" | "email" | "referralCode">>,
  ): Promise<User | null> {
    const db = await read();
    const u = db.users.find((x) => x.id === id);
    if (!u) return null;
    Object.assign(u, patch);
    await write(db);
    return u;
  }

  async setOtp(rec: OtpRecord): Promise<void> {
    const db = await read();
    db.otps = db.otps.filter((o) => o.phone !== rec.phone);
    db.otps.push(rec);
    await write(db);
  }
  async getOtp(phone: string): Promise<OtpRecord | null> {
    const db = await read();
    return db.otps.find((o) => o.phone === phone) ?? null;
  }
  async deleteOtp(phone: string): Promise<void> {
    const db = await read();
    db.otps = db.otps.filter((o) => o.phone !== phone);
    await write(db);
  }

  async createOrder(o: Omit<Order, "id" | "createdAt">): Promise<Order> {
    const db = await read();
    const order: Order = {
      ...o,
      id: "HON-" + Date.now().toString(36).toUpperCase(),
      createdAt: now(),
    };
    db.orders.push(order);
    await write(db);
    return order;
  }
  async getOrder(id: string): Promise<Order | null> {
    const db = await read();
    return db.orders.find((o) => o.id === id) ?? null;
  }
  async listOrdersByUser(userId: string): Promise<Order[]> {
    const db = await read();
    return db.orders.filter((o) => o.userId === userId).reverse();
  }
  async updateOrder(
    id: string,
    patch: Partial<Pick<Order, "status" | "payment">>,
  ): Promise<Order | null> {
    const db = await read();
    const o = db.orders.find((x) => x.id === id);
    if (!o) return null;
    if (patch.status) o.status = patch.status;
    if (patch.payment) o.payment = patch.payment;
    await write(db);
    return o;
  }

  async createLead(l: Omit<Lead, "id" | "createdAt">): Promise<Lead> {
    const db = await read();
    const lead: Lead = { ...l, id: uid(), createdAt: now() };
    db.leads.push(lead);
    await write(db);
    return lead;
  }

  async createInquiry(i: Omit<Inquiry, "id" | "createdAt" | "status">): Promise<Inquiry> {
    const db = await read();
    const inquiry: Inquiry = { ...i, id: uid(), status: "new", createdAt: now() };
    db.inquiries.push(inquiry);
    await write(db);
    return inquiry;
  }
  async listInquiries(): Promise<Inquiry[]> {
    const db = await read();
    return [...db.inquiries].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }
  async updateInquiry(
    id: string,
    patch: Partial<Pick<Inquiry, "status" | "note">>,
  ): Promise<Inquiry | null> {
    const db = await read();
    const found = db.inquiries.find((x) => x.id === id);
    if (!found) return null;
    if (patch.status !== undefined) found.status = patch.status;
    if (patch.note !== undefined) found.note = patch.note;
    await write(db);
    return found;
  }

  async createPage(p: Omit<Page, "id" | "createdAt" | "updatedAt">): Promise<Page> {
    const db = await read();
    const ts = now();
    const page: Page = { ...p, id: uid(), createdAt: ts, updatedAt: ts };
    db.pages.push(page);
    await write(db);
    return page;
  }
  async listPages(): Promise<Page[]> {
    const db = await read();
    return [...db.pages].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  }
  async getPageBySlug(slug: string): Promise<Page | null> {
    const db = await read();
    return db.pages.find((p) => p.slug === slug) ?? null;
  }
  async updatePage(
    id: string,
    patch: Partial<Omit<Page, "id" | "createdAt">>,
  ): Promise<Page | null> {
    const db = await read();
    const found = db.pages.find((p) => p.id === id);
    if (!found) return null;
    Object.assign(found, patch, { updatedAt: now() });
    await write(db);
    return found;
  }
  async deletePage(id: string): Promise<void> {
    const db = await read();
    db.pages = db.pages.filter((p) => p.id !== id);
    await write(db);
  }

  async createRepair(
    r: Omit<RepairRequest, "id" | "createdAt" | "status">,
  ): Promise<RepairRequest> {
    const db = await read();
    const rep: RepairRequest = { ...r, id: uid(), status: "received", createdAt: now() };
    db.repairs.push(rep);
    await write(db);
    return rep;
  }
  async updateRepair(id: string, status: RepairRequest["status"]): Promise<RepairRequest | null> {
    const db = await read();
    const r = db.repairs.find((x) => x.id === id);
    if (!r) return null;
    r.status = status;
    await write(db);
    return r;
  }

  async createContact(c: Omit<ContactMessage, "id" | "createdAt">): Promise<ContactMessage> {
    const db = await read();
    const msg: ContactMessage = { ...c, id: uid(), createdAt: now() };
    db.contacts.push(msg);
    await write(db);
    return msg;
  }

  async listAllOrders(): Promise<Order[]> {
    const db = await read();
    return [...db.orders].reverse();
  }
  async listUsers(): Promise<User[]> {
    const db = await read();
    return [...db.users].reverse();
  }
  async listLeads(): Promise<Lead[]> {
    const db = await read();
    return [...db.leads].reverse();
  }
  async listRepairs(): Promise<RepairRequest[]> {
    const db = await read();
    return [...db.repairs].reverse();
  }

  async listCoupons(): Promise<Coupon[]> {
    const db = await read();
    if (db.coupons.length === 0) {
      db.coupons = [...DEFAULT_COUPONS];
      await write(db);
    }
    return db.coupons;
  }
  async upsertCoupon(c: Coupon): Promise<void> {
    const db = await read();
    if (db.coupons.length === 0) db.coupons = [...DEFAULT_COUPONS];
    const i = db.coupons.findIndex((x) => x.code === c.code);
    if (i >= 0) db.coupons[i] = c;
    else db.coupons.push(c);
    await write(db);
  }
  async deleteCoupon(code: string): Promise<void> {
    const db = await read();
    db.coupons = db.coupons.filter((c) => c.code !== code);
    await write(db);
  }

  async getStock(productId: string): Promise<number | null> {
    const db = await read();
    return db.stock.find((s) => s.productId === productId)?.stock ?? null;
  }
  async setStock(productId: string, stock: number): Promise<void> {
    const db = await read();
    const rec = db.stock.find((s) => s.productId === productId);
    if (rec) rec.stock = stock;
    else db.stock.push({ productId, stock });
    await write(db);
  }
  async listStock(): Promise<StockRecord[]> {
    const db = await read();
    return db.stock;
  }

  async listProductOverrides(): Promise<ProductOverride[]> {
    const db = await read();
    return db.productOverrides;
  }
  async setProductOverride(
    productId: string,
    patch: Partial<Omit<ProductOverride, "productId" | "updatedAt">>,
  ): Promise<ProductOverride> {
    const db = await read();
    let rec = db.productOverrides.find((o) => o.productId === productId);
    if (!rec) {
      rec = { productId, updatedAt: now() };
      db.productOverrides.push(rec);
    }
    Object.assign(rec, patch, { updatedAt: now() });
    await write(db);
    return rec;
  }

  async addPoints(userId: string, delta: number): Promise<number> {
    const db = await read();
    const u = db.users.find((x) => x.id === userId);
    if (!u) return 0;
    u.points = Math.max(0, (u.points ?? 0) + delta);
    await write(db);
    return u.points;
  }

  async createGiftCard(g: Omit<GiftCard, "createdAt">): Promise<GiftCard> {
    const db = await read();
    const card: GiftCard = { ...g, createdAt: now() };
    db.giftCards.push(card);
    await write(db);
    return card;
  }
  async getGiftCard(code: string): Promise<GiftCard | null> {
    const db = await read();
    return db.giftCards.find((c) => c.code === code) ?? null;
  }
  async setGiftCardBalance(code: string, balance: number): Promise<void> {
    const db = await read();
    const c = db.giftCards.find((x) => x.code === code);
    if (c) {
      c.balance = Math.max(0, balance);
      await write(db);
    }
  }

  async createReturn(
    r: Omit<ReturnRequest, "id" | "createdAt" | "status">,
  ): Promise<ReturnRequest> {
    const db = await read();
    const ret: ReturnRequest = { ...r, id: uid(), status: "requested", createdAt: now() };
    db.returns.push(ret);
    await write(db);
    return ret;
  }
  async listReturns(): Promise<ReturnRequest[]> {
    const db = await read();
    return [...db.returns].reverse();
  }
  async updateReturn(id: string, status: ReturnRequest["status"]): Promise<ReturnRequest | null> {
    const db = await read();
    const r = db.returns.find((x) => x.id === id);
    if (!r) return null;
    r.status = status;
    await write(db);
    return r;
  }

  async createReview(r: Omit<Review, "id" | "createdAt">): Promise<Review> {
    const db = await read();
    const rev: Review = { ...r, id: uid(), createdAt: now() };
    db.reviews.push(rev);
    await write(db);
    return rev;
  }
  async listReviews(productId: string): Promise<Review[]> {
    const db = await read();
    return db.reviews.filter((r) => r.productId === productId).reverse();
  }
  async listAllReviews(): Promise<Review[]> {
    const db = await read();
    return [...db.reviews].reverse();
  }
  async setReviewHidden(id: string, hidden: boolean): Promise<void> {
    const db = await read();
    const r = db.reviews.find((x) => x.id === id);
    if (r) {
      r.hidden = hidden;
      await write(db);
    }
  }
  async deleteReview(id: string): Promise<void> {
    const db = await read();
    db.reviews = db.reviews.filter((x) => x.id !== id);
    await write(db);
  }

  async setOrderTracking(id: string, tracking: Order["tracking"]): Promise<Order | null> {
    const db = await read();
    const o = db.orders.find((x) => x.id === id);
    if (!o) return null;
    o.tracking = tracking;
    await write(db);
    return o;
  }

  async listGiftCards(): Promise<GiftCard[]> {
    const db = await read();
    return [...db.giftCards].reverse();
  }
  async setGiftCardActive(code: string, active: boolean): Promise<void> {
    const db = await read();
    const c = db.giftCards.find((x) => x.code === code);
    if (c) {
      c.active = active;
      await write(db);
    }
  }

  async listCustomProducts(): Promise<CustomProduct[]> {
    const db = await read();
    return [...db.customProducts].reverse();
  }
  async createCustomProduct(p: Omit<CustomProduct, "createdAt">): Promise<CustomProduct> {
    const db = await read();
    const cp: CustomProduct = { ...p, createdAt: now() };
    db.customProducts.push(cp);
    await write(db);
    return cp;
  }
  async updateCustomProduct(
    id: string,
    patch: Partial<Omit<CustomProduct, "id" | "createdAt">>,
  ): Promise<CustomProduct | null> {
    const db = await read();
    const cp = db.customProducts.find((x) => x.id === id);
    if (!cp) return null;
    Object.assign(cp, patch);
    await write(db);
    return cp;
  }
  async deleteCustomProduct(id: string): Promise<void> {
    const db = await read();
    db.customProducts = db.customProducts.filter((x) => x.id !== id);
    await write(db);
  }

  async listSettings(): Promise<Setting[]> {
    const db = await read();
    return db.settings;
  }
  async setSetting(key: string, value: string): Promise<void> {
    const db = await read();
    const s = db.settings.find((x) => x.key === key);
    if (s) s.value = value;
    else db.settings.push({ key, value });
    await write(db);
  }

  async createAppointment(
    a: Omit<Appointment, "id" | "createdAt" | "status">,
  ): Promise<Appointment> {
    const db = await read();
    const appt: Appointment = { ...a, id: uid(), status: "requested", createdAt: now() };
    db.appointments.push(appt);
    await write(db);
    return appt;
  }
  async listAppointments(): Promise<Appointment[]> {
    const db = await read();
    return [...db.appointments].reverse();
  }
  async updateAppointment(id: string, status: Appointment["status"]): Promise<Appointment | null> {
    const db = await read();
    const a = db.appointments.find((x) => x.id === id);
    if (!a) return null;
    a.status = status;
    await write(db);
    return a;
  }

  async createStockAlert(
    a: Omit<StockAlert, "id" | "createdAt" | "notified">,
  ): Promise<StockAlert> {
    const db = await read();
    const al: StockAlert = { ...a, id: uid(), createdAt: now() };
    db.stockAlerts.push(al);
    await write(db);
    return al;
  }
  async listStockAlerts(): Promise<StockAlert[]> {
    const db = await read();
    return [...db.stockAlerts].reverse();
  }

  async createQuestion(q: Omit<Question, "id" | "createdAt" | "answer">): Promise<Question> {
    const db = await read();
    const qq: Question = { ...q, id: uid(), createdAt: now() };
    db.questions.push(qq);
    await write(db);
    return qq;
  }
  async listQuestions(productId: string): Promise<Question[]> {
    const db = await read();
    return db.questions.filter((x) => x.productId === productId).reverse();
  }
  async listAllQuestions(): Promise<Question[]> {
    const db = await read();
    return [...db.questions].reverse();
  }
  async answerQuestion(id: string, answer: string): Promise<Question | null> {
    const db = await read();
    const q = db.questions.find((x) => x.id === id);
    if (!q) return null;
    q.answer = answer;
    await write(db);
    return q;
  }
  async deleteQuestion(id: string): Promise<void> {
    const db = await read();
    db.questions = db.questions.filter((x) => x.id !== id);
    await write(db);
  }

  async createRegistry(r: Omit<Registry, "id" | "createdAt">): Promise<Registry> {
    const db = await read();
    const reg: Registry = { ...r, id: uid(), createdAt: now() };
    db.registries.push(reg);
    await write(db);
    return reg;
  }
  async getRegistryByCode(code: string): Promise<Registry | null> {
    const db = await read();
    return db.registries.find((x) => x.code === code) ?? null;
  }
  async getRegistryByOwner(ownerId: string): Promise<Registry | null> {
    const db = await read();
    return db.registries.find((x) => x.ownerId === ownerId) ?? null;
  }
  async updateRegistry(
    id: string,
    patch: Partial<Pick<Registry, "title" | "eventType" | "eventDate" | "message" | "items">>,
  ): Promise<Registry | null> {
    const db = await read();
    const reg = db.registries.find((x) => x.id === id);
    if (!reg) return null;
    Object.assign(reg, patch);
    await write(db);
    return reg;
  }

  async createBuyback(
    b: Omit<BuybackRequest, "id" | "createdAt" | "status" | "estimate">,
  ): Promise<BuybackRequest> {
    const db = await read();
    const bb: BuybackRequest = { ...b, id: uid(), status: "requested", createdAt: now() };
    db.buybacks.push(bb);
    await write(db);
    return bb;
  }
  async listBuybacks(): Promise<BuybackRequest[]> {
    const db = await read();
    return [...db.buybacks].reverse();
  }
  async updateBuyback(
    id: string,
    patch: Partial<Pick<BuybackRequest, "status" | "estimate">>,
  ): Promise<BuybackRequest | null> {
    const db = await read();
    const bb = db.buybacks.find((x) => x.id === id);
    if (!bb) return null;
    Object.assign(bb, patch);
    await write(db);
    return bb;
  }

  async createSavingsPlan(
    p: Omit<SavingsPlan, "id" | "createdAt" | "status">,
  ): Promise<SavingsPlan> {
    const db = await read();
    const plan: SavingsPlan = { ...p, id: uid(), status: "enrolled", createdAt: now() };
    db.savingsPlans.push(plan);
    await write(db);
    return plan;
  }
  async listSavingsPlans(): Promise<SavingsPlan[]> {
    const db = await read();
    return [...db.savingsPlans].reverse();
  }
  async getSavingsPlanByUser(userId: string): Promise<SavingsPlan | null> {
    const db = await read();
    return [...db.savingsPlans].reverse().find((x) => x.userId === userId) ?? null;
  }
  async updateSavingsPlan(id: string, status: SavingsPlan["status"]): Promise<SavingsPlan | null> {
    const db = await read();
    const plan = db.savingsPlans.find((x) => x.id === id);
    if (!plan) return null;
    plan.status = status;
    await write(db);
    return plan;
  }

  async upsertAbandonedCart(
    email: string,
    data: { userId?: string; items: AbandonedCart["items"]; total: number },
  ): Promise<AbandonedCart> {
    const db = await read();
    const key = email.trim().toLowerCase();
    let c = db.abandonedCarts.find((x) => x.email === key);
    if (c) {
      c.items = data.items;
      c.total = data.total;
      c.userId = data.userId ?? c.userId;
      c.recovered = false;
      c.notified = false;
      c.updatedAt = now();
    } else {
      c = {
        id: uid(),
        email: key,
        userId: data.userId,
        items: data.items,
        total: data.total,
        createdAt: now(),
        updatedAt: now(),
      };
      db.abandonedCarts.push(c);
    }
    await write(db);
    return c;
  }
  async listAbandonedCarts(): Promise<AbandonedCart[]> {
    const db = await read();
    return [...db.abandonedCarts].reverse();
  }
  async getAbandonedCart(id: string): Promise<AbandonedCart | null> {
    const db = await read();
    return db.abandonedCarts.find((x) => x.id === id) ?? null;
  }
  async markAbandonedCart(
    id: string,
    patch: Partial<Pick<AbandonedCart, "recovered" | "notified">>,
  ): Promise<void> {
    const db = await read();
    const c = db.abandonedCarts.find((x) => x.id === id);
    if (c) {
      Object.assign(c, patch, { updatedAt: now() });
      await write(db);
    }
  }
  async clearAbandonedCartByEmail(email: string): Promise<void> {
    const db = await read();
    const key = email.trim().toLowerCase();
    const c = db.abandonedCarts.find((x) => x.email === key);
    if (c) {
      c.recovered = true;
      c.updatedAt = now();
      await write(db);
    }
  }
}
