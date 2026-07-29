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
  referralCode?: string;
  referredBy?: string;
  birthday?: string;
  anniversary?: string;
  createdAt: string;
}

/** A booked consultation (virtual or in-store). */
export interface Appointment {
  id: string;
  name: string;
  phone: string;
  email?: string;
  type: "virtual" | "in-store";
  preferredDate: string;
  message?: string;
  status: "requested" | "confirmed" | "completed" | "cancelled";
  createdAt: string;
}

/** A back-in-stock waitlist entry for an out-of-stock product. */
export interface StockAlert {
  id: string;
  productId: string;
  email: string;
  notified?: boolean;
  createdAt: string;
}

/** A customer question on a product (admin answers it). */
export interface Question {
  id: string;
  productId: string;
  name: string;
  question: string;
  answer?: string;
  createdAt: string;
}

/** A cart left behind at checkout, for recovery outreach. */
export interface AbandonedCart {
  id: string;
  email: string;
  userId?: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  recovered?: boolean;
  notified?: boolean;
  createdAt: string;
  updatedAt: string;
}

/** A Gold Savings Scheme enrolment. */
export interface SavingsPlan {
  id: string;
  userId?: string;
  name: string;
  phone: string;
  email?: string;
  monthlyAmount: number;
  tenureMonths: number;
  status: "enrolled" | "active" | "matured" | "cancelled";
  createdAt: string;
}

/** An old-gold / jewellery buyback or exchange valuation request. */
export interface BuybackRequest {
  id: string;
  name: string;
  phone: string;
  email?: string;
  itemType: string; // gold | diamond | mixed | other
  weightGrams?: number;
  purity?: string; // 22K / 24K / 18K …
  intent: string; // exchange | cash
  description?: string;
  status: "requested" | "quoted" | "accepted" | "completed" | "declined";
  estimate?: number;
  createdAt: string;
}

/** A shareable gift registry of products a customer is hoping to receive. */
export interface Registry {
  id: string;
  code: string; // short shareable code used in the URL
  ownerId: string;
  ownerName: string;
  title: string;
  eventType: string; // wedding | anniversary | birthday | other
  eventDate?: string;
  message?: string;
  items: { productId: string; reservedBy?: string }[];
  createdAt: string;
}

export interface GiftCard {
  code: string;
  amount: number; // original value
  balance: number; // remaining value
  to?: string;
  message?: string;
  active?: boolean; // false = deactivated by admin (can't be redeemed)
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
  hidden?: boolean;
  createdAt: string;
}

/** An admin-created product that lives only in the database (not in products.ts). */
export interface CustomProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  collection: string;
  price: number;
  salePrice?: number;
  image: string;
  /** Additional gallery images. `image` remains the primary/first image. */
  images?: string[];
  description: string;
  /** Gold/metal weight in grams. */
  weightGrams?: number;
  /** Material / metal, e.g. "18K Yellow Gold". */
  material?: string;
  /** Certification body, e.g. "IGI", "GIA", "BIS Hallmarked". */
  certification?: string;
  /** Available sizes (rings/bangles). */
  sizes?: string[];
  /** Spec rows shown on the product page. */
  specs?: { label: string; value: string }[];
  /** Product video URL. */
  video?: string;
  /** Show in the homepage Featured section. */
  featured?: boolean;
  /** Gold-rate-linked pricing enabled. */
  dynamicPricing?: boolean;
  /** Metal purity for the gold portion (24/22/18/14). */
  karat?: number;
  /** Making charge, percent of gold value. */
  makingPct?: number;
  /** Fixed stone/other value added on top of the gold portion (₹). */
  stoneValue?: number;
  /** Merchandising badge: "new" or "bestseller". */
  badge?: string;
  active: boolean;
  createdAt: string;
}

/** A single store-settings value, addressed by key (GST %, gold override, etc.). */
export interface Setting {
  key: string;
  value: string;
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
  engraving?: string;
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
  payment: {
    method: string;
    reference?: string;
    status: "created" | "paid" | "failed";
    pointsUsed?: number;
    giftUsed?: number;
    giftCode?: string;
  };
  address: Record<string, string>;
  tracking?: { number: string; carrier?: string; updatedAt: string };
  giftMessage?: string;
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

export type InquiryStatus = "new" | "contacted" | "converted" | "closed";

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  productId?: string;
  productName?: string;
  message?: string;
  note?: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface Page {
  id: string;
  slug: string;
  title: string;
  body: string;
  published: boolean;
  seoTitle?: string;
  seoDescription?: string;
  showInFooter?: boolean;
  createdAt: string;
  updatedAt: string;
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
  salePrice?: number;
  image?: string;
  /** Full gallery override. When set, replaces the catalog product's gallery. */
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
  /** Gold-linked pricing: when true, `price` is recomputed from the live gold rate. */
  dynamicPricing?: boolean;
  /** Metal purity used for the gold portion (24/22/18/14). */
  karat?: number;
  /** Making charge, percent of gold value. */
  makingPct?: number;
  /** Fixed value (diamonds/gemstones/labour) added on top of the gold portion, in ₹. */
  stoneValue?: number;
  updatedAt: string;
}

export interface Store {
  // Users
  createUser(u: Omit<User, "id" | "createdAt" | "points"> & { points?: number }): Promise<User>;
  getUserByPhone(phone: string): Promise<User | null>;
  getUserById(id: string): Promise<User | null>;
  getUserByReferralCode(code: string): Promise<User | null>;
  updateUser(
    id: string,
    patch: Partial<Pick<User, "name" | "email" | "referralCode" | "birthday" | "anniversary">>,
  ): Promise<User | null>;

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

  // Inquiries (WhatsApp / product enquiries)
  createInquiry(i: Omit<Inquiry, "id" | "createdAt" | "status">): Promise<Inquiry>;
  listInquiries(): Promise<Inquiry[]>;
  updateInquiry(
    id: string,
    patch: Partial<Pick<Inquiry, "status" | "note">>,
  ): Promise<Inquiry | null>;

  // Content pages (CMS)
  createPage(p: Omit<Page, "id" | "createdAt" | "updatedAt">): Promise<Page>;
  listPages(): Promise<Page[]>;
  getPageBySlug(slug: string): Promise<Page | null>;
  updatePage(id: string, patch: Partial<Omit<Page, "id" | "createdAt">>): Promise<Page | null>;
  deletePage(id: string): Promise<void>;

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
  setProductOverride(
    productId: string,
    patch: Partial<Omit<ProductOverride, "productId" | "updatedAt">>,
  ): Promise<ProductOverride>;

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
  listAllReviews(): Promise<Review[]>;
  setReviewHidden(id: string, hidden: boolean): Promise<void>;
  deleteReview(id: string): Promise<void>;

  // Order fulfilment
  setOrderTracking(id: string, tracking: Order["tracking"]): Promise<Order | null>;

  // Gift card management
  listGiftCards(): Promise<GiftCard[]>;
  setGiftCardActive(code: string, active: boolean): Promise<void>;

  // Custom (admin-created) products
  listCustomProducts(): Promise<CustomProduct[]>;
  createCustomProduct(p: Omit<CustomProduct, "createdAt">): Promise<CustomProduct>;
  updateCustomProduct(
    id: string,
    patch: Partial<Omit<CustomProduct, "id" | "createdAt">>,
  ): Promise<CustomProduct | null>;
  deleteCustomProduct(id: string): Promise<void>;

  // Settings (key/value)
  listSettings(): Promise<Setting[]>;
  setSetting(key: string, value: string): Promise<void>;

  // Appointments
  createAppointment(a: Omit<Appointment, "id" | "createdAt" | "status">): Promise<Appointment>;
  listAppointments(): Promise<Appointment[]>;
  updateAppointment(id: string, status: Appointment["status"]): Promise<Appointment | null>;

  // Back-in-stock alerts
  createStockAlert(a: Omit<StockAlert, "id" | "createdAt" | "notified">): Promise<StockAlert>;
  listStockAlerts(): Promise<StockAlert[]>;

  // Product questions
  createQuestion(q: Omit<Question, "id" | "createdAt" | "answer">): Promise<Question>;
  listQuestions(productId: string): Promise<Question[]>;
  listAllQuestions(): Promise<Question[]>;
  answerQuestion(id: string, answer: string): Promise<Question | null>;
  deleteQuestion(id: string): Promise<void>;

  // Abandoned carts
  upsertAbandonedCart(
    email: string,
    data: { userId?: string; items: AbandonedCart["items"]; total: number },
  ): Promise<AbandonedCart>;
  listAbandonedCarts(): Promise<AbandonedCart[]>;
  getAbandonedCart(id: string): Promise<AbandonedCart | null>;
  markAbandonedCart(
    id: string,
    patch: Partial<Pick<AbandonedCart, "recovered" | "notified">>,
  ): Promise<void>;
  clearAbandonedCartByEmail(email: string): Promise<void>;

  // Gold Savings Scheme
  createSavingsPlan(p: Omit<SavingsPlan, "id" | "createdAt" | "status">): Promise<SavingsPlan>;
  listSavingsPlans(): Promise<SavingsPlan[]>;
  getSavingsPlanByUser(userId: string): Promise<SavingsPlan | null>;
  updateSavingsPlan(id: string, status: SavingsPlan["status"]): Promise<SavingsPlan | null>;

  // Buyback / exchange valuations
  createBuyback(
    b: Omit<BuybackRequest, "id" | "createdAt" | "status" | "estimate">,
  ): Promise<BuybackRequest>;
  listBuybacks(): Promise<BuybackRequest[]>;
  updateBuyback(
    id: string,
    patch: Partial<Pick<BuybackRequest, "status" | "estimate">>,
  ): Promise<BuybackRequest | null>;

  // Gift registries
  createRegistry(r: Omit<Registry, "id" | "createdAt">): Promise<Registry>;
  getRegistryByCode(code: string): Promise<Registry | null>;
  getRegistryByOwner(ownerId: string): Promise<Registry | null>;
  updateRegistry(
    id: string,
    patch: Partial<Pick<Registry, "title" | "eventType" | "eventDate" | "message" | "items">>,
  ): Promise<Registry | null>;
}
