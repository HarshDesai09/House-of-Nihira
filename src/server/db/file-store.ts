/**
 * FileStore — development storage backed by a JSON file (.data/db.json).
 * Runs in the Node context used by `vite dev`. Real persistence across restarts.
 * NOT used in production (Workers has no filesystem) — D1Store is used there.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import type {
  Store, User, OtpRecord, Order, Lead, RepairRequest, ContactMessage, Coupon, StockRecord,
  GiftCard, ReturnRequest, Review, ProductOverride,
} from "./types";
import { DEFAULT_COUPONS } from "./coupons";

interface DB {
  users: User[];
  otps: OtpRecord[];
  orders: Order[];
  leads: Lead[];
  repairs: RepairRequest[];
  contacts: ContactMessage[];
  coupons: Coupon[];
  stock: StockRecord[];
  productOverrides: ProductOverride[];
  giftCards: GiftCard[];
  returns: ReturnRequest[];
  reviews: Review[];
}

const DATA_DIR = path.resolve(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const empty: DB = { users: [], otps: [], orders: [], leads: [], repairs: [], contacts: [], coupons: [], stock: [], productOverrides: [], giftCards: [], returns: [], reviews: [] };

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
  async updateUser(id: string, patch: Partial<Pick<User, "name" | "email">>): Promise<User | null> {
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
    const order: Order = { ...o, id: "HON-" + Date.now().toString(36).toUpperCase(), createdAt: now() };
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
  async updateOrder(id: string, patch: Partial<Pick<Order, "status" | "payment">>): Promise<Order | null> {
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

  async createRepair(r: Omit<RepairRequest, "id" | "createdAt" | "status">): Promise<RepairRequest> {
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
  async setProductOverride(productId: string, patch: Partial<Omit<ProductOverride, "productId" | "updatedAt">>): Promise<ProductOverride> {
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
    if (c) { c.balance = Math.max(0, balance); await write(db); }
  }

  async createReturn(r: Omit<ReturnRequest, "id" | "createdAt" | "status">): Promise<ReturnRequest> {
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
}
