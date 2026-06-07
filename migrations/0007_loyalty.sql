-- House of Nihira — loyalty: customer important dates
-- Apply to prod:  npx wrangler d1 migrations apply nihira-db --remote

ALTER TABLE users ADD COLUMN birthday TEXT;
ALTER TABLE users ADD COLUMN anniversary TEXT;
