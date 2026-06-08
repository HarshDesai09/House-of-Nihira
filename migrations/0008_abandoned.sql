-- House of Nihira — abandoned cart recovery
-- Apply to prod:  npx wrangler d1 migrations apply nihira-db --remote

CREATE TABLE IF NOT EXISTS abandoned_carts (
  id          TEXT PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE,
  user_id     TEXT,
  items       TEXT NOT NULL,   -- JSON [{name, qty, price}]
  total       INTEGER NOT NULL,
  recovered   INTEGER NOT NULL DEFAULT 0,
  notified    INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
