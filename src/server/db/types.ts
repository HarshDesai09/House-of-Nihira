/**
 * Backend data model + storage interface.
 * One interface, two implementations:
 *   - FileStore (dev)  — JSON file via node:fs, used during `vite dev`
 *   - D1Store (prod)   — Cloudflare D1 (serverless SQLite), used on Workers
 */

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  points: number;
  createdAt: string;
}

export interface GiftCard {
  code: string;
  amount: number;   // original value
  balance: number;  // remaining value
  to?: string;
  message?: string;
  createdAt: string;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  name: string;
  email?: string;
  reason: string;
  type: "return" | "exchange";
  notes?: string;
  status: "requested" | "approved" | "received" | "refunded" | "rejected";
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  name: string;
  rating: number;
  text: string;
  createdAt: string;
}

export interface OtpRecord {
  phone: string;
  code: string;
  expiresAt: number; // epoch ms
  attempts: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  qty: number;
  size?: string;
  price: number;
}

export interface Order {
  id: string;
  userId: string | null;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  couponCode?: string;
  status: "pending" | "confirmed" | "crafting" | "shipped" | "delivered" | "cancelled";
  payment: { method: string; reference?: string; status: "created" | "paid" | "failed"; pointsUsed?: number; giftUsed?: number; giftCode?: string };
  address: Record<string, string>;
  createdAt: string;
}

export interface Lead {
  id: string;
  email: string;
  phone?: string;
  source: "spin" | "newsletter" | "waitlist";
  rewardCode?: string;
  createdAt: string;
}

export interface RepairRequest {
  id: string;
  name: string;
  phone: string;
  email?: string;
  service: string;
  description: string;
  photoName?: string;
  status: "received" | "quoted" | "in-progress" | "completed";
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  createdAt: string;
}

export interface Coupon {
  code: string;
  type: "percent" | "flat" | "shipping" | "wrap";
  value: number;
  minOrder?: number;
  label: string;
  active: boolean;
}

/** Per-product inventory override. If a product has no record, it's unlimited. */
export interface StockRecord {
  productId: string;
  stock: number;
}

/**
 * Admin-editable overrides for a catalog product. Any field left undefined
 * falls back to the static value in src/data/products.ts. `active: false`
 * hides the product from the storefront.
 */
export interface ProductOverride {
  productId: string;
  name?: string;
  price?: number;
  image?: string;
  active?: boolean;
  updatedAt: string;
}

export interface Store {
  // Users
  createUser(u: Omit<User, "id" | "createdAt" | "points"> & { points?: number }): Promise<User>;
  getUserByPhone(phone: string): Promise<User | null>;
  getUserById(id: string): Promise<User | null>;
  updateUser(id: string, patch: Partial<Pick<User, "name" | "email">>): Promise<User | null>;

  // OTP
  setOtp(rec: OtpRecord): Promise<void>;
  getOtp(phone: string): Promise<OtpRecord | null>;
  deleteOtp(phone: string): Promise<void>;

  // Orders
  createOrder(o: Omit<Order, "id" | "createdAt">): Promise<Order>;
  getOrder(id: string): Promise<Order | null>;
  listOrdersByUser(userId: string): Promise<Order[]>;
  updateOrder(id: string, patch: Partial<Pick<Order, "status" | "payment">>): Promise<Order | null>;

  // Leads
  createLead(l: Omit<Lead, "id" | "createdAt">): Promise<Lead>;

  // Repair
  createRepair(r: Omit<RepairRequest, "id" | "createdAt" | "status">): Promise<RepairRequest>;
  updateRepair(id: string, status: RepairRequest["status"]): Promise<RepairRequest | null>;

  // Contact
  createContact(c: Omit<ContactMessage, "id" | "createdAt">): Promise<ContactMessage>;

  // Admin — list everything
  listAllOrders(): Promise<Order[]>;
  listUsers(): Promise<User[]>;
  listLeads(): Promise<Lead[]>;
  listRepairs(): Promise<RepairRequest[]>;

  // Coupons
  listCoupons(): Promise<Coupon[]>;
  upsertCoupon(c: Coupon): Promise<void>;
  deleteCoupon(code: string): Promise<void>;

  // Inventory
  getStock(productId: string): Promise<number | null>;
  setStock(productId: string, stock: number): Promise<void>;
  listStock(): Promise<StockRecord[]>;

  // Product overrides (admin-edited name/price/image/active)
  listProductOverrides(): Promise<ProductOverride[]>;
  setProductOverride(productId: string, patch: Partial<Omit<ProductOverride, "productId" | "updatedAt">>): Promise<ProductOverride>;

  // Loyalty points
  addPoints(userId: string, delta: number): Promise<number>;

  // Gift cards
  createGiftCard(g: Omit<GiftCard, "createdAt">): Promise<GiftCard>;
  getGiftCard(code: string): Promise<GiftCard | null>;
  setGiftCardBalance(code: string, balance: number): Promise<void>;

  // Returns
  createReturn(r: Omit<ReturnRequest, "id" | "createdAt" | "status">): Promise<ReturnRequest>;
  listReturns(): Promise<ReturnRequest[]>;
  updateReturn(id: string, status: ReturnRequest["status"]): Promise<ReturnRequest | null>;

  // Reviews
  createReview(r: Omit<Review, "id" | "createdAt">): Promise<Review>;
  listReviews(productId: string): Promise<Review[]>;
}
