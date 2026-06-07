-- House of Nihira — old-gold buyback / exchange valuation requests
-- Apply to prod:  npx wrangler d1 migrations apply nihira-db --remote

CREATE TABLE IF NOT EXISTS buybacks (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  phone        TEXT NOT NULL,
  email        TEXT,
  item_type    TEXT NOT NULL DEFAULT 'gold',
  weight_grams REAL,
  purity       TEXT,
  intent       TEXT NOT NULL DEFAULT 'exchange',
  description  TEXT,
  status       TEXT NOT NULL DEFAULT 'requested',
  estimate     INTEGER,
  created_at   TEXT NOT NULL
);
