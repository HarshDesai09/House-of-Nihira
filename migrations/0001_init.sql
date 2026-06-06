-- House of Nihira — Cloudflare D1 schema
-- Apply locally:  npx wrangler d1 migrations apply nihira-db --local
-- Apply to prod:  npx wrangler d1 migrations apply nihira-db --remote

CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL UNIQUE,
  email       TEXT,
  points      INTEGER NOT NULL DEFAULT 0,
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
  tracking    TEXT,                 -- JSON {number, carrier, updatedAt}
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

-- Admin overrides for catalog products (name/price/image/active).
-- NULL columns fall back to the static catalog in src/data/products.ts.
CREATE TABLE IF NOT EXISTS product_overrides (
  product_id  TEXT PRIMARY KEY,
  name        TEXT,
  price       INTEGER,
  image       TEXT,
  active       INTEGER,
  updated_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS gift_cards (
  code        TEXT PRIMARY KEY,
  amount      INTEGER NOT NULL,
  balance     INTEGER NOT NULL,
  recipient   TEXT,
  message     TEXT,
  active      INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS returns (
  id          TEXT PRIMARY KEY,
  order_id    TEXT NOT NULL,
  name        TEXT NOT NULL,
  email       TEXT,
  reason      TEXT NOT NULL,
  type        TEXT NOT NULL DEFAULT 'return',
  notes       TEXT,
  status      TEXT NOT NULL DEFAULT 'requested',
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id          TEXT PRIMARY KEY,
  product_id  TEXT NOT NULL,
  name        TEXT NOT NULL,
  rating      INTEGER NOT NULL,
  text        TEXT NOT NULL,
  hidden      INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);

-- Admin-created products (the static catalog lives in src/data/products.ts).
CREATE TABLE IF NOT EXISTS custom_products (
  id          TEXT PRIMARY KEY,
  sku         TEXT NOT NULL,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL,
  collection  TEXT NOT NULL,
  price       INTEGER NOT NULL,
  image       TEXT NOT NULL,
  description TEXT NOT NULL,
  active      INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL
);

-- Store settings (GST %, free-ship threshold, gold override, admin PIN, …).
CREATE TABLE IF NOT EXISTS settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL
);
