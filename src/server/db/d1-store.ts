/**
 * D1Store — production storage backed by Cloudflare D1 (serverless SQLite).
 * Used on Cloudflare Workers. The D1 binding (env.DB) is passed in from the
 * server entry. Schema lives in migrations/0001_init.sql.
 */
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

/**
 * A raw row read from D1 (dynamic snake_case columns). Values are typed loosely
 * on purpose: each `map*` helper below converts a row into a strongly-typed
 * domain object, which is where column types are actually enforced.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

const uid = () => globalThis.crypto.randomUUID();
const now = () => new Date().toISOString();

export class D1Store implements Store {
  constructor(private db: D1Database) {}

  async createUser(
    u: Omit<User, "id" | "createdAt" | "points"> & { points?: number },
  ): Promise<User> {
    const user: User = { ...u, points: u.points ?? 0, id: uid(), createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO users (id, name, phone, email, points, referral_code, referred_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        user.id,
        user.name,
        user.phone,
        user.email ?? null,
        user.points,
        user.referralCode ?? null,
        user.referredBy ?? null,
        user.createdAt,
      )
      .run();
    return user;
  }
  async getUserByPhone(phone: string): Promise<User | null> {
    const row = await this.db
      .prepare("SELECT * FROM users WHERE phone = ?")
      .bind(phone)
      .first<Row>();
    return row ? mapUser(row) : null;
  }
  async getUserById(id: string): Promise<User | null> {
    const row = await this.db.prepare("SELECT * FROM users WHERE id = ?").bind(id).first<Row>();
    return row ? mapUser(row) : null;
  }
  async getUserByReferralCode(code: string): Promise<User | null> {
    const row = await this.db
      .prepare("SELECT * FROM users WHERE referral_code = ?")
      .bind(code)
      .first<Row>();
    return row ? mapUser(row) : null;
  }
  async updateUser(
    id: string,
    patch: Partial<Pick<User, "name" | "email" | "referralCode" | "birthday" | "anniversary">>,
  ): Promise<User | null> {
    const existing = await this.getUserById(id);
    if (!existing) return null;
    const name = patch.name ?? existing.name;
    const email = patch.email ?? existing.email ?? null;
    const referralCode = patch.referralCode ?? existing.referralCode ?? null;
    const birthday = patch.birthday ?? existing.birthday ?? null;
    const anniversary = patch.anniversary ?? existing.anniversary ?? null;
    await this.db
      .prepare(
        "UPDATE users SET name = ?, email = ?, referral_code = ?, birthday = ?, anniversary = ? WHERE id = ?",
      )
      .bind(name, email, referralCode, birthday, anniversary, id)
      .run();
    return {
      ...existing,
      name,
      email: email ?? undefined,
      referralCode: referralCode ?? undefined,
      birthday: birthday ?? undefined,
      anniversary: anniversary ?? undefined,
    };
  }

  async setOtp(rec: OtpRecord): Promise<void> {
    await this.db.prepare("DELETE FROM otps WHERE phone = ?").bind(rec.phone).run();
    await this.db
      .prepare("INSERT INTO otps (phone, code, expires_at, attempts) VALUES (?, ?, ?, ?)")
      .bind(rec.phone, rec.code, rec.expiresAt, rec.attempts)
      .run();
  }
  async getOtp(phone: string): Promise<OtpRecord | null> {
    const row = await this.db
      .prepare("SELECT * FROM otps WHERE phone = ?")
      .bind(phone)
      .first<Row>();
    return row
      ? { phone: row.phone, code: row.code, expiresAt: row.expires_at, attempts: row.attempts }
      : null;
  }
  async deleteOtp(phone: string): Promise<void> {
    await this.db.prepare("DELETE FROM otps WHERE phone = ?").bind(phone).run();
  }

  async createOrder(o: Omit<Order, "id" | "createdAt">): Promise<Order> {
    const order: Order = {
      ...o,
      id: "HON-" + Date.now().toString(36).toUpperCase(),
      createdAt: now(),
    };
    await this.db
      .prepare(
        `INSERT INTO orders (id, user_id, items, subtotal, discount, shipping, tax, total, coupon_code, status, payment, address, gift_message, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        order.id,
        order.userId,
        JSON.stringify(order.items),
        order.subtotal,
        order.discount,
        order.shipping,
        order.tax,
        order.total,
        order.couponCode ?? null,
        order.status,
        JSON.stringify(order.payment),
        JSON.stringify(order.address),
        order.giftMessage ?? null,
        order.createdAt,
      )
      .run();
    return order;
  }
  async getOrder(id: string): Promise<Order | null> {
    const row = await this.db.prepare("SELECT * FROM orders WHERE id = ?").bind(id).first<Row>();
    return row ? mapOrder(row) : null;
  }
  async listOrdersByUser(userId: string): Promise<Order[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC")
      .bind(userId)
      .all<Row>();
    return results.map(mapOrder);
  }
  async updateOrder(
    id: string,
    patch: Partial<Pick<Order, "status" | "payment">>,
  ): Promise<Order | null> {
    if (patch.status)
      await this.db
        .prepare("UPDATE orders SET status = ? WHERE id = ?")
        .bind(patch.status, id)
        .run();
    if (patch.payment)
      await this.db
        .prepare("UPDATE orders SET payment = ? WHERE id = ?")
        .bind(JSON.stringify(patch.payment), id)
        .run();
    return this.getOrder(id);
  }

  async createLead(l: Omit<Lead, "id" | "createdAt">): Promise<Lead> {
    const lead: Lead = { ...l, id: uid(), createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO leads (id, email, phone, source, reward_code, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .bind(
        lead.id,
        lead.email,
        lead.phone ?? null,
        lead.source,
        lead.rewardCode ?? null,
        lead.createdAt,
      )
      .run();
    return lead;
  }

  async createRepair(
    r: Omit<RepairRequest, "id" | "createdAt" | "status">,
  ): Promise<RepairRequest> {
    const rep: RepairRequest = { ...r, id: uid(), status: "received", createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO repairs (id, name, phone, email, service, description, photo_name, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        rep.id,
        rep.name,
        rep.phone,
        rep.email ?? null,
        rep.service,
        rep.description,
        rep.photoName ?? null,
        rep.status,
        rep.createdAt,
      )
      .run();
    return rep;
  }

  async updateRepair(id: string, status: RepairRequest["status"]): Promise<RepairRequest | null> {
    await this.db.prepare("UPDATE repairs SET status = ? WHERE id = ?").bind(status, id).run();
    const row = await this.db.prepare("SELECT * FROM repairs WHERE id = ?").bind(id).first<Row>();
    return row ? mapRepair(row) : null;
  }

  async createContact(c: Omit<ContactMessage, "id" | "createdAt">): Promise<ContactMessage> {
    const msg: ContactMessage = { ...c, id: uid(), createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO contacts (id, name, email, phone, message, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .bind(msg.id, msg.name, msg.email, msg.phone ?? null, msg.message, msg.createdAt)
      .run();
    return msg;
  }

  async listAllOrders(): Promise<Order[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM orders ORDER BY created_at DESC")
      .all<Row>();
    return results.map(mapOrder);
  }
  async listUsers(): Promise<User[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM users ORDER BY created_at DESC")
      .all<Row>();
    return results.map(mapUser);
  }
  async listLeads(): Promise<Lead[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM leads ORDER BY created_at DESC")
      .all<Row>();
    return results.map((r: Row) => ({
      id: r.id,
      email: r.email,
      phone: r.phone ?? undefined,
      source: r.source,
      rewardCode: r.reward_code ?? undefined,
      createdAt: r.created_at,
    }));
  }

  async createInquiry(i: Omit<Inquiry, "id" | "createdAt" | "status">): Promise<Inquiry> {
    const inquiry: Inquiry = { ...i, id: uid(), status: "new", createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO inquiries (id, name, phone, email, product_id, product_name, message, note, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        inquiry.id,
        inquiry.name,
        inquiry.phone,
        inquiry.email ?? null,
        inquiry.productId ?? null,
        inquiry.productName ?? null,
        inquiry.message ?? null,
        inquiry.note ?? null,
        inquiry.status,
        inquiry.createdAt,
      )
      .run();
    return inquiry;
  }
  async listInquiries(): Promise<Inquiry[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM inquiries ORDER BY created_at DESC")
      .all<Row>();
    return results.map(mapInquiry);
  }
  async updateInquiry(
    id: string,
    patch: Partial<Pick<Inquiry, "status" | "note">>,
  ): Promise<Inquiry | null> {
    if (patch.status !== undefined)
      await this.db
        .prepare("UPDATE inquiries SET status = ? WHERE id = ?")
        .bind(patch.status, id)
        .run();
    if (patch.note !== undefined)
      await this.db
        .prepare("UPDATE inquiries SET note = ? WHERE id = ?")
        .bind(patch.note, id)
        .run();
    const row = await this.db.prepare("SELECT * FROM inquiries WHERE id = ?").bind(id).first<Row>();
    return row ? mapInquiry(row) : null;
  }

  async createPage(p: Omit<Page, "id" | "createdAt" | "updatedAt">): Promise<Page> {
    const ts = now();
    const page: Page = { ...p, id: uid(), createdAt: ts, updatedAt: ts };
    await this.db
      .prepare(
        "INSERT INTO pages (id, slug, title, body, published, seo_title, seo_description, show_in_footer, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        page.id,
        page.slug,
        page.title,
        page.body,
        page.published ? 1 : 0,
        page.seoTitle ?? null,
        page.seoDescription ?? null,
        page.showInFooter ? 1 : 0,
        page.createdAt,
        page.updatedAt,
      )
      .run();
    return page;
  }
  async listPages(): Promise<Page[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM pages ORDER BY updated_at DESC")
      .all<Row>();
    return results.map(mapPage);
  }
  async getPageBySlug(slug: string): Promise<Page | null> {
    const row = await this.db.prepare("SELECT * FROM pages WHERE slug = ?").bind(slug).first<Row>();
    return row ? mapPage(row) : null;
  }
  async updatePage(
    id: string,
    patch: Partial<Omit<Page, "id" | "createdAt">>,
  ): Promise<Page | null> {
    const cur = await this.db.prepare("SELECT * FROM pages WHERE id = ?").bind(id).first<Row>();
    if (!cur) return null;
    const next = { ...mapPage(cur), ...patch, updatedAt: now() };
    await this.db
      .prepare(
        "UPDATE pages SET slug = ?, title = ?, body = ?, published = ?, seo_title = ?, seo_description = ?, show_in_footer = ?, updated_at = ? WHERE id = ?",
      )
      .bind(
        next.slug,
        next.title,
        next.body,
        next.published ? 1 : 0,
        next.seoTitle ?? null,
        next.seoDescription ?? null,
        next.showInFooter ? 1 : 0,
        next.updatedAt,
        id,
      )
      .run();
    return next;
  }
  async deletePage(id: string): Promise<void> {
    await this.db.prepare("DELETE FROM pages WHERE id = ?").bind(id).run();
  }

  async listRepairs(): Promise<RepairRequest[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM repairs ORDER BY created_at DESC")
      .all<Row>();
    return results.map(mapRepair);
  }

  async listCoupons(): Promise<Coupon[]> {
    const { results } = await this.db.prepare("SELECT * FROM coupons").all<Row>();
    if (results.length === 0) {
      for (const c of DEFAULT_COUPONS) {
        await this.db
          .prepare(
            "INSERT OR IGNORE INTO coupons (code, type, value, min_order, label, active) VALUES (?, ?, ?, ?, ?, ?)",
          )
          .bind(c.code, c.type, c.value, c.minOrder ?? null, c.label, c.active ? 1 : 0)
          .run();
      }
      return [...DEFAULT_COUPONS];
    }
    return results.map((r: Row) => ({
      code: r.code,
      type: r.type,
      value: r.value,
      minOrder: r.min_order ?? undefined,
      label: r.label,
      active: !!r.active,
    }));
  }
  async upsertCoupon(c: Coupon): Promise<void> {
    await this.db
      .prepare(
        "INSERT OR REPLACE INTO coupons (code, type, value, min_order, label, active) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .bind(c.code, c.type, c.value, c.minOrder ?? null, c.label, c.active ? 1 : 0)
      .run();
  }
  async deleteCoupon(code: string): Promise<void> {
    await this.db.prepare("DELETE FROM coupons WHERE code = ?").bind(code).run();
  }

  async getStock(productId: string): Promise<number | null> {
    const row = await this.db
      .prepare("SELECT stock FROM inventory WHERE product_id = ?")
      .bind(productId)
      .first<Row>();
    return row ? row.stock : null;
  }
  async setStock(productId: string, stock: number): Promise<void> {
    await this.db
      .prepare("INSERT OR REPLACE INTO inventory (product_id, stock) VALUES (?, ?)")
      .bind(productId, stock)
      .run();
  }
  async listStock(): Promise<StockRecord[]> {
    const { results } = await this.db.prepare("SELECT * FROM inventory").all<Row>();
    return results.map((r: Row) => ({ productId: r.product_id, stock: r.stock }));
  }

  async listProductOverrides(): Promise<ProductOverride[]> {
    const { results } = await this.db.prepare("SELECT * FROM product_overrides").all<Row>();
    return results.map(mapOverride);
  }
  async setProductOverride(
    productId: string,
    patch: Partial<Omit<ProductOverride, "productId" | "updatedAt">>,
  ): Promise<ProductOverride> {
    const existing = await this.db
      .prepare("SELECT * FROM product_overrides WHERE product_id = ?")
      .bind(productId)
      .first<Row>();
    const cur = existing ? mapOverride(existing) : { productId, updatedAt: "" };
    const merged: ProductOverride = {
      ...cur,
      ...patch,
      productId,
      updatedAt: new Date().toISOString(),
    };
    await this.db
      .prepare(
        "INSERT OR REPLACE INTO product_overrides (product_id, name, price, sale_price, image, images, description, collection, certification, sizes, weight_grams, specs, active, featured, video, dynamic_pricing, karat, making_pct, stone_value, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        productId,
        merged.name ?? null,
        merged.price ?? null,
        merged.salePrice && merged.salePrice > 0 ? merged.salePrice : null,
        merged.image ?? null,
        merged.images && merged.images.length ? JSON.stringify(merged.images) : null,
        merged.description ?? null,
        merged.collection ?? null,
        merged.certification ?? null,
        merged.sizes && merged.sizes.length ? JSON.stringify(merged.sizes) : null,
        merged.weightGrams ?? null,
        merged.specs && merged.specs.length ? JSON.stringify(merged.specs) : null,
        merged.active === undefined ? null : merged.active ? 1 : 0,
        merged.featured === undefined ? null : merged.featured ? 1 : 0,
        merged.video ?? null,
        merged.dynamicPricing === undefined ? null : merged.dynamicPricing ? 1 : 0,
        merged.karat ?? null,
        merged.makingPct ?? null,
        merged.stoneValue ?? null,
        merged.updatedAt,
      )
      .run();
    return merged;
  }

  async addPoints(userId: string, delta: number): Promise<number> {
    await this.db
      .prepare("UPDATE users SET points = MAX(0, points + ?) WHERE id = ?")
      .bind(delta, userId)
      .run();
    const row = await this.db
      .prepare("SELECT points FROM users WHERE id = ?")
      .bind(userId)
      .first<Row>();
    return row ? row.points : 0;
  }

  async createGiftCard(g: Omit<GiftCard, "createdAt">): Promise<GiftCard> {
    const card: GiftCard = { ...g, createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO gift_cards (code, amount, balance, recipient, message, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .bind(
        card.code,
        card.amount,
        card.balance,
        card.to ?? null,
        card.message ?? null,
        card.createdAt,
      )
      .run();
    return card;
  }
  async getGiftCard(code: string): Promise<GiftCard | null> {
    const r = await this.db
      .prepare("SELECT * FROM gift_cards WHERE code = ?")
      .bind(code)
      .first<Row>();
    return r ? mapGiftCard(r) : null;
  }
  async setGiftCardBalance(code: string, balance: number): Promise<void> {
    await this.db
      .prepare("UPDATE gift_cards SET balance = ? WHERE code = ?")
      .bind(Math.max(0, balance), code)
      .run();
  }
  async listGiftCards(): Promise<GiftCard[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM gift_cards ORDER BY created_at DESC")
      .all<Row>();
    return results.map(mapGiftCard);
  }
  async setGiftCardActive(code: string, active: boolean): Promise<void> {
    await this.db
      .prepare("UPDATE gift_cards SET active = ? WHERE code = ?")
      .bind(active ? 1 : 0, code)
      .run();
  }

  async createReturn(
    r: Omit<ReturnRequest, "id" | "createdAt" | "status">,
  ): Promise<ReturnRequest> {
    const ret: ReturnRequest = { ...r, id: uid(), status: "requested", createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO returns (id, order_id, name, email, reason, type, notes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        ret.id,
        ret.orderId,
        ret.name,
        ret.email ?? null,
        ret.reason,
        ret.type,
        ret.notes ?? null,
        ret.status,
        ret.createdAt,
      )
      .run();
    return ret;
  }
  async listReturns(): Promise<ReturnRequest[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM returns ORDER BY created_at DESC")
      .all<Row>();
    return results.map(mapReturn);
  }
  async updateReturn(id: string, status: ReturnRequest["status"]): Promise<ReturnRequest | null> {
    await this.db.prepare("UPDATE returns SET status = ? WHERE id = ?").bind(status, id).run();
    const r = await this.db.prepare("SELECT * FROM returns WHERE id = ?").bind(id).first<Row>();
    return r ? mapReturn(r) : null;
  }

  async createReview(r: Omit<Review, "id" | "createdAt">): Promise<Review> {
    const rev: Review = { ...r, id: uid(), createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO reviews (id, product_id, name, rating, text, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .bind(rev.id, rev.productId, rev.name, rev.rating, rev.text, rev.createdAt)
      .run();
    return rev;
  }
  async listReviews(productId: string): Promise<Review[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC")
      .bind(productId)
      .all<Row>();
    return results.map(mapReview);
  }
  async listAllReviews(): Promise<Review[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM reviews ORDER BY created_at DESC")
      .all<Row>();
    return results.map(mapReview);
  }
  async setReviewHidden(id: string, hidden: boolean): Promise<void> {
    await this.db
      .prepare("UPDATE reviews SET hidden = ? WHERE id = ?")
      .bind(hidden ? 1 : 0, id)
      .run();
  }
  async deleteReview(id: string): Promise<void> {
    await this.db.prepare("DELETE FROM reviews WHERE id = ?").bind(id).run();
  }

  async setOrderTracking(id: string, tracking: Order["tracking"]): Promise<Order | null> {
    await this.db
      .prepare("UPDATE orders SET tracking = ? WHERE id = ?")
      .bind(tracking ? JSON.stringify(tracking) : null, id)
      .run();
    return this.getOrder(id);
  }

  async listCustomProducts(): Promise<CustomProduct[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM custom_products ORDER BY created_at DESC")
      .all<Row>();
    return results.map(mapCustomProduct);
  }
  async createCustomProduct(p: Omit<CustomProduct, "createdAt">): Promise<CustomProduct> {
    const cp: CustomProduct = { ...p, createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO custom_products (id, sku, name, category, collection, price, sale_price, image, images, description, weight_grams, material, certification, sizes, specs, video, featured, dynamic_pricing, karat, making_pct, stone_value, badge, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        cp.id,
        cp.sku,
        cp.name,
        cp.category,
        cp.collection,
        cp.price,
        cp.salePrice && cp.salePrice > 0 ? cp.salePrice : null,
        cp.image,
        cp.images && cp.images.length ? JSON.stringify(cp.images) : null,
        cp.description,
        cp.weightGrams != null ? cp.weightGrams : null,
        cp.material || null,
        cp.certification || null,
        cp.sizes && cp.sizes.length ? JSON.stringify(cp.sizes) : null,
        cp.specs && cp.specs.length ? JSON.stringify(cp.specs) : null,
        cp.video || null,
        cp.featured ? 1 : 0,
        cp.dynamicPricing ? 1 : 0,
        cp.karat != null ? cp.karat : null,
        cp.makingPct != null ? cp.makingPct : null,
        cp.stoneValue != null ? cp.stoneValue : null,
        cp.badge || null,
        cp.active ? 1 : 0,
        cp.createdAt,
      )
      .run();
    return cp;
  }
  async updateCustomProduct(
    id: string,
    patch: Partial<Omit<CustomProduct, "id" | "createdAt">>,
  ): Promise<CustomProduct | null> {
    const existing = await this.db
      .prepare("SELECT * FROM custom_products WHERE id = ?")
      .bind(id)
      .first<Row>();
    if (!existing) return null;
    const cur = mapCustomProduct(existing);
    const m = { ...cur, ...patch };
    await this.db
      .prepare(
        "UPDATE custom_products SET sku=?, name=?, category=?, collection=?, price=?, sale_price=?, image=?, images=?, description=?, weight_grams=?, material=?, certification=?, sizes=?, specs=?, video=?, featured=?, dynamic_pricing=?, karat=?, making_pct=?, stone_value=?, badge=?, active=? WHERE id=?",
      )
      .bind(
        m.sku,
        m.name,
        m.category,
        m.collection,
        m.price,
        m.salePrice && m.salePrice > 0 ? m.salePrice : null,
        m.image,
        m.images && m.images.length ? JSON.stringify(m.images) : null,
        m.description,
        m.weightGrams != null ? m.weightGrams : null,
        m.material || null,
        m.certification || null,
        m.sizes && m.sizes.length ? JSON.stringify(m.sizes) : null,
        m.specs && m.specs.length ? JSON.stringify(m.specs) : null,
        m.video || null,
        m.featured ? 1 : 0,
        m.dynamicPricing ? 1 : 0,
        m.karat != null ? m.karat : null,
        m.makingPct != null ? m.makingPct : null,
        m.stoneValue != null ? m.stoneValue : null,
        m.badge || null,
        m.active ? 1 : 0,
        id,
      )
      .run();
    return m;
  }
  async deleteCustomProduct(id: string): Promise<void> {
    await this.db.prepare("DELETE FROM custom_products WHERE id = ?").bind(id).run();
  }

  async listSettings(): Promise<Setting[]> {
    const { results } = await this.db.prepare("SELECT * FROM settings").all<Row>();
    return results.map((r: Row) => ({ key: r.key, value: r.value }));
  }
  async setSetting(key: string, value: string): Promise<void> {
    await this.db
      .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)")
      .bind(key, value)
      .run();
  }

  async createAppointment(
    a: Omit<Appointment, "id" | "createdAt" | "status">,
  ): Promise<Appointment> {
    const appt: Appointment = { ...a, id: uid(), status: "requested", createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO appointments (id, name, phone, email, type, preferred_date, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        appt.id,
        appt.name,
        appt.phone,
        appt.email ?? null,
        appt.type,
        appt.preferredDate,
        appt.message ?? null,
        appt.status,
        appt.createdAt,
      )
      .run();
    return appt;
  }
  async listAppointments(): Promise<Appointment[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM appointments ORDER BY created_at DESC")
      .all<Row>();
    return results.map(mapAppointment);
  }
  async updateAppointment(id: string, status: Appointment["status"]): Promise<Appointment | null> {
    await this.db.prepare("UPDATE appointments SET status = ? WHERE id = ?").bind(status, id).run();
    const r = await this.db
      .prepare("SELECT * FROM appointments WHERE id = ?")
      .bind(id)
      .first<Row>();
    return r ? mapAppointment(r) : null;
  }

  async createStockAlert(
    a: Omit<StockAlert, "id" | "createdAt" | "notified">,
  ): Promise<StockAlert> {
    const al: StockAlert = { ...a, id: uid(), createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO stock_alerts (id, product_id, email, notified, created_at) VALUES (?, ?, ?, 0, ?)",
      )
      .bind(al.id, al.productId, al.email, al.createdAt)
      .run();
    return al;
  }
  async listStockAlerts(): Promise<StockAlert[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM stock_alerts ORDER BY created_at DESC")
      .all<Row>();
    return results.map((r: Row) => ({
      id: r.id,
      productId: r.product_id,
      email: r.email,
      notified: !!r.notified,
      createdAt: r.created_at,
    }));
  }

  async createQuestion(q: Omit<Question, "id" | "createdAt" | "answer">): Promise<Question> {
    const qq: Question = { ...q, id: uid(), createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO questions (id, product_id, name, question, answer, created_at) VALUES (?, ?, ?, ?, NULL, ?)",
      )
      .bind(qq.id, qq.productId, qq.name, qq.question, qq.createdAt)
      .run();
    return qq;
  }
  async listQuestions(productId: string): Promise<Question[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM questions WHERE product_id = ? ORDER BY created_at DESC")
      .bind(productId)
      .all<Row>();
    return results.map(mapQuestion);
  }
  async listAllQuestions(): Promise<Question[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM questions ORDER BY created_at DESC")
      .all<Row>();
    return results.map(mapQuestion);
  }
  async answerQuestion(id: string, answer: string): Promise<Question | null> {
    await this.db.prepare("UPDATE questions SET answer = ? WHERE id = ?").bind(answer, id).run();
    const r = await this.db.prepare("SELECT * FROM questions WHERE id = ?").bind(id).first<Row>();
    return r ? mapQuestion(r) : null;
  }
  async deleteQuestion(id: string): Promise<void> {
    await this.db.prepare("DELETE FROM questions WHERE id = ?").bind(id).run();
  }

  async createRegistry(r: Omit<Registry, "id" | "createdAt">): Promise<Registry> {
    const reg: Registry = { ...r, id: uid(), createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO registries (id, code, owner_id, owner_name, title, event_type, event_date, message, items, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        reg.id,
        reg.code,
        reg.ownerId,
        reg.ownerName,
        reg.title,
        reg.eventType,
        reg.eventDate ?? null,
        reg.message ?? null,
        JSON.stringify(reg.items),
        reg.createdAt,
      )
      .run();
    return reg;
  }
  async getRegistryByCode(code: string): Promise<Registry | null> {
    const r = await this.db
      .prepare("SELECT * FROM registries WHERE code = ?")
      .bind(code)
      .first<Row>();
    return r ? mapRegistry(r) : null;
  }
  async getRegistryByOwner(ownerId: string): Promise<Registry | null> {
    const r = await this.db
      .prepare("SELECT * FROM registries WHERE owner_id = ? ORDER BY created_at DESC LIMIT 1")
      .bind(ownerId)
      .first<Row>();
    return r ? mapRegistry(r) : null;
  }
  async updateRegistry(
    id: string,
    patch: Partial<Pick<Registry, "title" | "eventType" | "eventDate" | "message" | "items">>,
  ): Promise<Registry | null> {
    const existing = await this.db
      .prepare("SELECT * FROM registries WHERE id = ?")
      .bind(id)
      .first<Row>();
    if (!existing) return null;
    const cur = mapRegistry(existing);
    const m = { ...cur, ...patch };
    await this.db
      .prepare(
        "UPDATE registries SET title=?, event_type=?, event_date=?, message=?, items=? WHERE id=?",
      )
      .bind(
        m.title,
        m.eventType,
        m.eventDate ?? null,
        m.message ?? null,
        JSON.stringify(m.items),
        id,
      )
      .run();
    return m;
  }

  async createBuyback(
    b: Omit<BuybackRequest, "id" | "createdAt" | "status" | "estimate">,
  ): Promise<BuybackRequest> {
    const bb: BuybackRequest = { ...b, id: uid(), status: "requested", createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO buybacks (id, name, phone, email, item_type, weight_grams, purity, intent, description, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        bb.id,
        bb.name,
        bb.phone,
        bb.email ?? null,
        bb.itemType,
        bb.weightGrams ?? null,
        bb.purity ?? null,
        bb.intent,
        bb.description ?? null,
        bb.status,
        bb.createdAt,
      )
      .run();
    return bb;
  }
  async listBuybacks(): Promise<BuybackRequest[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM buybacks ORDER BY created_at DESC")
      .all<Row>();
    return results.map(mapBuyback);
  }
  async updateBuyback(
    id: string,
    patch: Partial<Pick<BuybackRequest, "status" | "estimate">>,
  ): Promise<BuybackRequest | null> {
    const existing = await this.db
      .prepare("SELECT * FROM buybacks WHERE id = ?")
      .bind(id)
      .first<Row>();
    if (!existing) return null;
    const cur = mapBuyback(existing);
    const m = { ...cur, ...patch };
    await this.db
      .prepare("UPDATE buybacks SET status=?, estimate=? WHERE id=?")
      .bind(m.status, m.estimate ?? null, id)
      .run();
    return m;
  }

  async createSavingsPlan(
    p: Omit<SavingsPlan, "id" | "createdAt" | "status">,
  ): Promise<SavingsPlan> {
    const plan: SavingsPlan = { ...p, id: uid(), status: "enrolled", createdAt: now() };
    await this.db
      .prepare(
        "INSERT INTO savings_plans (id, user_id, name, phone, email, monthly_amount, tenure_months, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        plan.id,
        plan.userId ?? null,
        plan.name,
        plan.phone,
        plan.email ?? null,
        plan.monthlyAmount,
        plan.tenureMonths,
        plan.status,
        plan.createdAt,
      )
      .run();
    return plan;
  }
  async listSavingsPlans(): Promise<SavingsPlan[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM savings_plans ORDER BY created_at DESC")
      .all<Row>();
    return results.map(mapSavings);
  }
  async getSavingsPlanByUser(userId: string): Promise<SavingsPlan | null> {
    const r = await this.db
      .prepare("SELECT * FROM savings_plans WHERE user_id = ? ORDER BY created_at DESC LIMIT 1")
      .bind(userId)
      .first<Row>();
    return r ? mapSavings(r) : null;
  }
  async updateSavingsPlan(id: string, status: SavingsPlan["status"]): Promise<SavingsPlan | null> {
    await this.db.prepare("UPDATE savings_plans SET status=? WHERE id=?").bind(status, id).run();
    const r = await this.db
      .prepare("SELECT * FROM savings_plans WHERE id = ?")
      .bind(id)
      .first<Row>();
    return r ? mapSavings(r) : null;
  }

  async upsertAbandonedCart(
    email: string,
    data: { userId?: string; items: AbandonedCart["items"]; total: number },
  ): Promise<AbandonedCart> {
    const key = email.trim().toLowerCase();
    const existing = await this.db
      .prepare("SELECT * FROM abandoned_carts WHERE email = ?")
      .bind(key)
      .first<Row>();
    const t = now();
    if (existing) {
      await this.db
        .prepare(
          "UPDATE abandoned_carts SET user_id=?, items=?, total=?, recovered=0, notified=0, updated_at=? WHERE email=?",
        )
        .bind(
          data.userId ?? existing.user_id ?? null,
          JSON.stringify(data.items),
          data.total,
          t,
          key,
        )
        .run();
      return mapAbandoned({
        ...existing,
        user_id: data.userId ?? existing.user_id,
        items: JSON.stringify(data.items),
        total: data.total,
        recovered: 0,
        notified: 0,
        updated_at: t,
      });
    }
    const c: AbandonedCart = {
      id: uid(),
      email: key,
      userId: data.userId,
      items: data.items,
      total: data.total,
      createdAt: t,
      updatedAt: t,
    };
    await this.db
      .prepare(
        "INSERT INTO abandoned_carts (id, email, user_id, items, total, recovered, notified, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 0, 0, ?, ?)",
      )
      .bind(
        c.id,
        c.email,
        c.userId ?? null,
        JSON.stringify(c.items),
        c.total,
        c.createdAt,
        c.updatedAt,
      )
      .run();
    return c;
  }
  async listAbandonedCarts(): Promise<AbandonedCart[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM abandoned_carts ORDER BY updated_at DESC")
      .all<Row>();
    return results.map(mapAbandoned);
  }
  async getAbandonedCart(id: string): Promise<AbandonedCart | null> {
    const r = await this.db
      .prepare("SELECT * FROM abandoned_carts WHERE id = ?")
      .bind(id)
      .first<Row>();
    return r ? mapAbandoned(r) : null;
  }
  async markAbandonedCart(
    id: string,
    patch: Partial<Pick<AbandonedCart, "recovered" | "notified">>,
  ): Promise<void> {
    const sets: string[] = [];
    const vals: (string | number)[] = [];
    if (patch.recovered !== undefined) {
      sets.push("recovered=?");
      vals.push(patch.recovered ? 1 : 0);
    }
    if (patch.notified !== undefined) {
      sets.push("notified=?");
      vals.push(patch.notified ? 1 : 0);
    }
    if (sets.length === 0) return;
    sets.push("updated_at=?");
    vals.push(now());
    vals.push(id);
    await this.db
      .prepare(`UPDATE abandoned_carts SET ${sets.join(", ")} WHERE id=?`)
      .bind(...vals)
      .run();
  }
  async clearAbandonedCartByEmail(email: string): Promise<void> {
    await this.db
      .prepare("UPDATE abandoned_carts SET recovered=1, updated_at=? WHERE email=?")
      .bind(now(), email.trim().toLowerCase())
      .run();
  }
}

function mapAbandoned(r: Row): AbandonedCart {
  return {
    id: r.id,
    email: r.email,
    userId: r.user_id ?? undefined,
    items: JSON.parse(r.items || "[]"),
    total: r.total,
    recovered: !!r.recovered,
    notified: !!r.notified,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function mapSavings(r: Row): SavingsPlan {
  return {
    id: r.id,
    userId: r.user_id ?? undefined,
    name: r.name,
    phone: r.phone,
    email: r.email ?? undefined,
    monthlyAmount: r.monthly_amount,
    tenureMonths: r.tenure_months,
    status: r.status,
    createdAt: r.created_at,
  };
}

function mapBuyback(r: Row): BuybackRequest {
  return {
    id: r.id,
    name: r.name,
    phone: r.phone,
    email: r.email ?? undefined,
    itemType: r.item_type,
    weightGrams: r.weight_grams ?? undefined,
    purity: r.purity ?? undefined,
    intent: r.intent,
    description: r.description ?? undefined,
    status: r.status,
    estimate: r.estimate ?? undefined,
    createdAt: r.created_at,
  };
}

function mapRegistry(r: Row): Registry {
  return {
    id: r.id,
    code: r.code,
    ownerId: r.owner_id,
    ownerName: r.owner_name,
    title: r.title,
    eventType: r.event_type,
    eventDate: r.event_date ?? undefined,
    message: r.message ?? undefined,
    items: JSON.parse(r.items || "[]"),
    createdAt: r.created_at,
  };
}

function mapAppointment(r: Row): Appointment {
  return {
    id: r.id,
    name: r.name,
    phone: r.phone,
    email: r.email ?? undefined,
    type: r.type,
    preferredDate: r.preferred_date,
    message: r.message ?? undefined,
    status: r.status,
    createdAt: r.created_at,
  };
}
function mapQuestion(r: Row): Question {
  return {
    id: r.id,
    productId: r.product_id,
    name: r.name,
    question: r.question,
    answer: r.answer ?? undefined,
    createdAt: r.created_at,
  };
}

function mapGiftCard(r: Row): GiftCard {
  return {
    code: r.code,
    amount: r.amount,
    balance: r.balance,
    to: r.recipient ?? undefined,
    message: r.message ?? undefined,
    active: r.active === null || r.active === undefined ? true : !!r.active,
    createdAt: r.created_at,
  };
}

function mapReview(r: Row): Review {
  return {
    id: r.id,
    productId: r.product_id,
    name: r.name,
    rating: r.rating,
    text: r.text,
    hidden: !!r.hidden,
    createdAt: r.created_at,
  };
}

/** Parse a JSON-encoded string array column; undefined when empty/malformed. */
function parseImages(v: unknown): string[] | undefined {
  if (typeof v !== "string" || !v) return undefined;
  try {
    const a = JSON.parse(v);
    return Array.isArray(a) && a.length ? a : undefined;
  } catch {
    return undefined;
  }
}

/** Parse a JSON column into a typed value; undefined when empty/malformed. */
function safeJson<T>(v: unknown): T | undefined {
  if (typeof v !== "string" || !v) return undefined;
  try {
    return JSON.parse(v) as T;
  } catch {
    return undefined;
  }
}

function mapCustomProduct(r: Row): CustomProduct {
  return {
    id: r.id,
    sku: r.sku,
    name: r.name,
    category: r.category,
    collection: r.collection,
    price: r.price,
    salePrice: r.sale_price ?? undefined,
    image: r.image,
    images: parseImages(r.images),
    description: r.description,
    weightGrams: r.weight_grams ?? undefined,
    material: r.material ?? undefined,
    certification: r.certification ?? undefined,
    sizes: parseImages(r.sizes),
    specs: safeJson<{ label: string; value: string }[]>(r.specs),
    video: r.video ?? undefined,
    featured: r.featured === null || r.featured === undefined ? undefined : !!r.featured,
    dynamicPricing:
      r.dynamic_pricing === null || r.dynamic_pricing === undefined ? undefined : !!r.dynamic_pricing,
    karat: r.karat ?? undefined,
    makingPct: r.making_pct ?? undefined,
    stoneValue: r.stone_value ?? undefined,
    badge: r.badge ?? undefined,
    active: !!r.active,
    createdAt: r.created_at,
  };
}

function mapReturn(r: Row): ReturnRequest {
  return {
    id: r.id,
    orderId: r.order_id,
    name: r.name,
    email: r.email ?? undefined,
    reason: r.reason,
    type: r.type,
    notes: r.notes ?? undefined,
    status: r.status,
    createdAt: r.created_at,
  };
}

function mapOverride(r: Row): ProductOverride {
  return {
    productId: r.product_id,
    name: r.name ?? undefined,
    price: r.price ?? undefined,
    salePrice: r.sale_price ?? undefined,
    image: r.image ?? undefined,
    images: parseImages(r.images),
    description: r.description ?? undefined,
    collection: r.collection ?? undefined,
    certification: r.certification ?? undefined,
    sizes: parseImages(r.sizes),
    weightGrams: r.weight_grams ?? undefined,
    specs: safeJson<{ label: string; value: string }[]>(r.specs),
    active: r.active === null || r.active === undefined ? undefined : !!r.active,
    featured: r.featured === null || r.featured === undefined ? undefined : !!r.featured,
    video: r.video ?? undefined,
    dynamicPricing:
      r.dynamic_pricing === null || r.dynamic_pricing === undefined
        ? undefined
        : !!r.dynamic_pricing,
    karat: r.karat ?? undefined,
    makingPct: r.making_pct ?? undefined,
    stoneValue: r.stone_value ?? undefined,
    updatedAt: r.updated_at,
  };
}

function mapRepair(r: Row): RepairRequest {
  return {
    id: r.id,
    name: r.name,
    phone: r.phone,
    email: r.email ?? undefined,
    service: r.service,
    description: r.description,
    photoName: r.photo_name ?? undefined,
    status: r.status,
    createdAt: r.created_at,
  };
}

function mapInquiry(r: Row): Inquiry {
  return {
    id: r.id,
    name: r.name,
    phone: r.phone,
    email: r.email ?? undefined,
    productId: r.product_id ?? undefined,
    productName: r.product_name ?? undefined,
    message: r.message ?? undefined,
    note: r.note ?? undefined,
    status: r.status,
    createdAt: r.created_at,
  };
}

function mapPage(r: Row): Page {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    body: r.body,
    published: !!r.published,
    seoTitle: r.seo_title ?? undefined,
    seoDescription: r.seo_description ?? undefined,
    showInFooter: !!r.show_in_footer,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function mapUser(row: Row): User {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email ?? undefined,
    points: row.points ?? 0,
    referralCode: row.referral_code ?? undefined,
    referredBy: row.referred_by ?? undefined,
    birthday: row.birthday ?? undefined,
    anniversary: row.anniversary ?? undefined,
    createdAt: row.created_at,
  };
}
function mapOrder(row: Row): Order {
  return {
    id: row.id,
    userId: row.user_id,
    items: JSON.parse(row.items),
    subtotal: row.subtotal,
    discount: row.discount,
    shipping: row.shipping,
    tax: row.tax,
    total: row.total,
    couponCode: row.coupon_code ?? undefined,
    status: row.status,
    payment: JSON.parse(row.payment),
    address: JSON.parse(row.address),
    tracking: row.tracking ? JSON.parse(row.tracking) : undefined,
    giftMessage: row.gift_message ?? undefined,
    createdAt: row.created_at,
  };
}
