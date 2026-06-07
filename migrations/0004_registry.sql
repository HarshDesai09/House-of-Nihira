-- House of Nihira — gift registries
-- Apply to prod:  npx wrangler d1 migrations apply nihira-db --remote

CREATE TABLE IF NOT EXISTS registries (
  id          TEXT PRIMARY KEY,
  code        TEXT NOT NULL UNIQUE,
  owner_id    TEXT NOT NULL,
  owner_name  TEXT NOT NULL,
  title       TEXT NOT NULL,
  event_type  TEXT NOT NULL DEFAULT 'wedding',
  event_date  TEXT,
  message     TEXT,
  items       TEXT NOT NULL,   -- JSON [{productId, reservedBy?}]
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_registry_code ON registries(code);
CREATE INDEX IF NOT EXISTS idx_registry_owner ON registries(owner_id);
