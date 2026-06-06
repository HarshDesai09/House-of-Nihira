-- House of Nihira — feature additions (appointments, alerts, Q&A, referrals)
-- Apply to prod:  npx wrangler d1 migrations apply nihira-db --remote

ALTER TABLE users ADD COLUMN referral_code TEXT;
ALTER TABLE users ADD COLUMN referred_by TEXT;

CREATE TABLE IF NOT EXISTS appointments (
  id             TEXT PRIMARY KEY,
  name           TEXT NOT NULL,
  phone          TEXT NOT NULL,
  email          TEXT,
  type           TEXT NOT NULL DEFAULT 'virtual',
  preferred_date TEXT NOT NULL,
  message        TEXT,
  status         TEXT NOT NULL DEFAULT 'requested',
  created_at     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS stock_alerts (
  id          TEXT PRIMARY KEY,
  product_id  TEXT NOT NULL,
  email       TEXT NOT NULL,
  notified    INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_alerts_product ON stock_alerts(product_id);

CREATE TABLE IF NOT EXISTS questions (
  id          TEXT PRIMARY KEY,
  product_id  TEXT NOT NULL,
  name        TEXT NOT NULL,
  question    TEXT NOT NULL,
  answer      TEXT,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_questions_product ON questions(product_id);
