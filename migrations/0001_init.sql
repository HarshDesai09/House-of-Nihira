-- House of Nihira — Cloudflare D1 schema
-- Apply locally:  npx wrangler d1 migrations apply nihira-db --local
-- Apply to prod:  npx wrangler d1 migrations apply nihira-db --remote

CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL UNIQUE,
  email       TEXT,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

CREATE TABLE IF NOT EXISTS otps (
  phone       TEXT PRIMARY KEY,
  code        TEXT NOT NULL,
  expires_at  INTEGER NOT NULL,
  attempts    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS orders (
  id          TEXT PRIMARY KEY,
  user_id     TEXT,
  items       TEXT NOT NULL,        -- JSON
  subtotal    INTEGER NOT NULL,
  discount    INTEGER NOT NULL DEFAULT 0,
  shipping    INTEGER NOT NULL DEFAULT 0,
  tax         INTEGER NOT NULL DEFAULT 0,
  total       INTEGER NOT NULL,
  coupon_code TEXT,
  status      TEXT NOT NULL DEFAULT 'pending',
  payment     TEXT NOT NULL,        -- JSON {method, reference, status}
  address     TEXT NOT NULL,        -- JSON
  created_at  TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);

CREATE TABLE IF NOT EXISTS leads (
  id          TEXT PRIMARY KEY,
  email       TEXT NOT NULL,
  phone       TEXT,
  source      TEXT NOT NULL,        -- spin | newsletter | waitlist
  reward_code TEXT,
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS repairs (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL,
  email       TEXT,
  service     TEXT NOT NULL,
  description TEXT NOT NULL,
  photo_name  TEXT,
  status      TEXT NOT NULL DEFAULT 'received',
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contacts (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT,
  message     TEXT NOT NULL,
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS coupons (
  code        TEXT PRIMARY KEY,
  type        TEXT NOT NULL,        -- percent | flat | shipping | wrap
  value       INTEGER NOT NULL DEFAULT 0,
  min_order   INTEGER,
  label       TEXT NOT NULL,
  active      INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS inventory (
  product_id  TEXT PRIMARY KEY,
  stock       INTEGER NOT NULL DEFAULT 0
);
