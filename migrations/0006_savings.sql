-- House of Nihira — Gold Savings Scheme enrolments
-- Apply to prod:  npx wrangler d1 migrations apply nihira-db --remote

CREATE TABLE IF NOT EXISTS savings_plans (
  id             TEXT PRIMARY KEY,
  user_id        TEXT,
  name           TEXT NOT NULL,
  phone          TEXT NOT NULL,
  email          TEXT,
  monthly_amount INTEGER NOT NULL,
  tenure_months  INTEGER NOT NULL DEFAULT 11,
  status         TEXT NOT NULL DEFAULT 'enrolled',
  created_at     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_savings_user ON savings_plans(user_id);
