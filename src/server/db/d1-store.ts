/**
 * D1Store — production storage backed by Cloudflare D1 (serverless SQLite).
 * Used on Cloudflare Workers. The D1 binding (env.DB) is passed in from the
 * server entry. Schema lives in migrations/0001_init.sql.
 */
import type {
  Store, User, OtpRecord, Order, Lead, RepairRequest, ContactMessage, Coupon, StockRecord,
} from "./types";
import { DEFAULT_COUPONS } from "./coupons";

// Minimal D1 typing so we don't need @cloudflare/workers-types at build time.
export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}

const uid = () => globalThis.crypto.randomUUID();
const now = () => new Date().toISOString();

export class D1Store implements Store {
  constructor(private db: D1Database) {}

  async createUser(u: Omit<User, "id" | "createdAt">): Promise<User> {
    const user: User = { ...u, id: uid(), createdAt: now() };
    await this.db
      .prepare("INSERT INTO users (id, name, phone, email, created_at) VALUES (?, ?, ?, ?, ?)")
      .bind(user.id, user.name, user.phone, user.email ?? null, user.createdAt)
      .run();
    return user;
  }
  async getUserByPhone(phone: string): Promise<User | null> {
    const row = await this.db.prepare("SELECT * FROM users WHERE phone = ?").bind(phone).first<any>();
    return row ? mapUser(row) : null;
  }
  async getUserById(id: string): Promise<User | null> {
    const row = await this.db.prepare("SELECT * FROM users WHERE id = ?").bind(id).first<any>();
    return row ? mapUser(row) : null;
  }
  async updateUser(id: string, patch: Partial<Pick<User, "name" | "email">>): Promise<User | null> {
    const existing = await this.getUserById(id);
    if (!existing) return null;
    const name = patch.name ?? existing.name;
    const email = patch.email ?? existing.email ?? null;
    await this.db.prepare("UPDATE users SET name = ?, email = ? WHERE id = ?").bind(name, email, id).run();
    return { ...existing, name, email: email ?? undefined };
  }

  async setOtp(rec: OtpRecord): Promise<void> {
    await this.db.prepare("DELETE FROM otps WHERE phone = ?").bind(rec.phone).run();
    await this.db
      .prepare("INSERT INTO otps (phone, code, expires_at, attempts) VALUES (?, ?, ?, ?)")
      .bind(rec.phone, rec.code, rec.expiresAt, rec.attempts)
      .run();
  }
  async getOtp(phone: string): Promise<OtpRecord | null> {
    const row = await this.db.prepare("SELECT * FROM otps WHERE phone = ?").bind(phone).first<any>();
    return row ? { phone: row.phone, code: row.code, expiresAt: row.expires_at, attempts: row.attempts } : null;
  }
  async deleteOtp(phone: string): Promise<void> {
    await this.db.prepare("DELETE FROM otps WHERE phone = ?").bind(phone).run();
  }

  async createOrder(o: Omit<Order, "id" | "createdAt">): Promise<Order> {
    const order: Order = { ...o, id: "HON-" + Date.now().toString(36).toUpperCase(), createdAt: now() };
    await this.db
      .prepare(
        `INSERT INTO orders (id, user_id, items, subtotal, discount, shipping, tax, total, coupon_code, status, payment, address, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        order.id, order.userId, JSON.stringify(order.items), order.subtotal, order.discount,
        order.shipping, order.tax, order.total, order.couponCode ?? null, order.status,
        JSON.stringify(order.payment), JSON.stringify(order.address), order.createdAt,
      )
      .run();
    return order;
  }
  async getOrder(id: string): Promise<Order | null> {
    const row = await this.db.prepare("SELECT * FROM orders WHERE id = ?").bind(id).first<any>();
    return row ? mapOrder(row) : null;
  }
  async listOrdersByUser(userId: string): Promise<Order[]> {
    const { results } = await this.db.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC").bind(userId).all<any>();
    return results.map(mapOrder);
  }
  async updateOrder(id: string, patch: Partial<Pick<Order, "status" | "payment">>): Promise<Order | null> {
    if (patch.status) await this.db.prepare("UPDATE orders SET status = ? WHERE id = ?").bind(patch.status, id).run();
    if (patch.payment) await this.db.prepare("UPDATE orders SET payment = ? WHERE id = ?").bind(JSON.stringify(patch.payment), id).run();
    return this.getOrder(id);
  }

  async createLead(l: Omit<Lead, "id" | "createdAt">): Promise<Lead> {
    const lead: Lead = { ...l, id: uid(), createdAt: now() };
    await this.db
      .prepare("INSERT INTO leads (id, email, phone, source, reward_code, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(lead.id, lead.email, lead.phone ?? null, lead.source, lead.rewardCode ?? null, lead.createdAt)
      .run();
    return lead;
  }

  async createRepair(r: Omit<RepairRequest, "id" | "createdAt" | "status">): Promise<RepairRequest> {
    const rep: RepairRequest = { ...r, id: uid(), status: "received", createdAt: now() };
    await this.db
      .prepare("INSERT INTO repairs (id, name, phone, email, service, description, photo_name, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(rep.id, rep.name, rep.phone, rep.email ?? null, rep.service, rep.description, rep.photoName ?? null, rep.status, rep.createdAt)
      .run();
    return rep;
  }

  async updateRepair(id: string, status: RepairRequest["status"]): Promise<RepairRequest | null> {
    await this.db.prepare("UPDATE repairs SET status = ? WHERE id = ?").bind(status, id).run();
    const row = await this.db.prepare("SELECT * FROM repairs WHERE id = ?").bind(id).first<any>();
    return row ? mapRepair(row) : null;
  }

  async createContact(c: Omit<ContactMessage, "id" | "createdAt">): Promise<ContactMessage> {
    const msg: ContactMessage = { ...c, id: uid(), createdAt: now() };
    await this.db
      .prepare("INSERT INTO contacts (id, name, email, phone, message, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(msg.id, msg.name, msg.email, msg.phone ?? null, msg.message, msg.createdAt)
      .run();
    return msg;
  }

  async listAllOrders(): Promise<Order[]> {
    const { results } = await this.db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all<any>();
    return results.map(mapOrder);
  }
  async listUsers(): Promise<User[]> {
    const { results } = await this.db.prepare("SELECT * FROM users ORDER BY created_at DESC").all<any>();
    return results.map(mapUser);
  }
  async listLeads(): Promise<Lead[]> {
    const { results } = await this.db.prepare("SELECT * FROM leads ORDER BY created_at DESC").all<any>();
    return results.map((r: any) => ({ id: r.id, email: r.email, phone: r.phone ?? undefined, source: r.source, rewardCode: r.reward_code ?? undefined, createdAt: r.created_at }));
  }
  async listRepairs(): Promise<RepairRequest[]> {
    const { results } = await this.db.prepare("SELECT * FROM repairs ORDER BY created_at DESC").all<any>();
    return results.map(mapRepair);
  }

  async listCoupons(): Promise<Coupon[]> {
    const { results } = await this.db.prepare("SELECT * FROM coupons").all<any>();
    if (results.length === 0) {
      for (const c of DEFAULT_COUPONS) {
        await this.db.prepare("INSERT OR IGNORE INTO coupons (code, type, value, min_order, label, active) VALUES (?, ?, ?, ?, ?, ?)")
          .bind(c.code, c.type, c.value, c.minOrder ?? null, c.label, c.active ? 1 : 0).run();
      }
      return [...DEFAULT_COUPONS];
    }
    return results.map((r: any) => ({ code: r.code, type: r.type, value: r.value, minOrder: r.min_order ?? undefined, label: r.label, active: !!r.active }));
  }
  async upsertCoupon(c: Coupon): Promise<void> {
    await this.db.prepare("INSERT OR REPLACE INTO coupons (code, type, value, min_order, label, active) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(c.code, c.type, c.value, c.minOrder ?? null, c.label, c.active ? 1 : 0).run();
  }
  async deleteCoupon(code: string): Promise<void> {
    await this.db.prepare("DELETE FROM coupons WHERE code = ?").bind(code).run();
  }

  async getStock(productId: string): Promise<number | null> {
    const row = await this.db.prepare("SELECT stock FROM inventory WHERE product_id = ?").bind(productId).first<any>();
    return row ? row.stock : null;
  }
  async setStock(productId: string, stock: number): Promise<void> {
    await this.db.prepare("INSERT OR REPLACE INTO inventory (product_id, stock) VALUES (?, ?)").bind(productId, stock).run();
  }
  async listStock(): Promise<StockRecord[]> {
    const { results } = await this.db.prepare("SELECT * FROM inventory").all<any>();
    return results.map((r: any) => ({ productId: r.product_id, stock: r.stock }));
  }
}

function mapRepair(r: any): RepairRequest {
  return { id: r.id, name: r.name, phone: r.phone, email: r.email ?? undefined, service: r.service, description: r.description, photoName: r.photo_name ?? undefined, status: r.status, createdAt: r.created_at };
}

function mapUser(row: any): User {
  return { id: row.id, name: row.name, phone: row.phone, email: row.email ?? undefined, createdAt: row.created_at };
}
function mapOrder(row: any): Order {
  return {
    id: row.id, userId: row.user_id, items: JSON.parse(row.items),
    subtotal: row.subtotal, discount: row.discount, shipping: row.shipping, tax: row.tax, total: row.total,
    couponCode: row.coupon_code ?? undefined, status: row.status,
    payment: JSON.parse(row.payment), address: JSON.parse(row.address), createdAt: row.created_at,
  };
}
