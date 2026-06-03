/**
 * FileStore — development storage backed by a JSON file (.data/db.json).
 * Runs in the Node context used by `vite dev`. Real persistence across restarts.
 * NOT used in production (Workers has no filesystem) — D1Store is used there.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import type {
  Store, User, OtpRecord, Order, Lead, RepairRequest, ContactMessage,
} from "./types";

interface DB {
  users: User[];
  otps: OtpRecord[];
  orders: Order[];
  leads: Lead[];
  repairs: RepairRequest[];
  contacts: ContactMessage[];
}

const DATA_DIR = path.resolve(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const empty: DB = { users: [], otps: [], orders: [], leads: [], repairs: [], contacts: [] };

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
    const user: User = { ...u, id: uid(), createdAt: now() };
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

  async createContact(c: Omit<ContactMessage, "id" | "createdAt">): Promise<ContactMessage> {
    const db = await read();
    const msg: ContactMessage = { ...c, id: uid(), createdAt: now() };
    db.contacts.push(msg);
    await write(db);
    return msg;
  }
}
