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
  payment: { method: string; reference?: string; status: "created" | "paid" | "failed" };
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

export interface Store {
  // Users
  createUser(u: Omit<User, "id" | "createdAt">): Promise<User>;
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

  // Contact
  createContact(c: Omit<ContactMessage, "id" | "createdAt">): Promise<ContactMessage>;
}
