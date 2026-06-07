-- House of Nihira — gifting: order-level gift message
-- (per-item engraving rides inside the orders.items JSON, no column needed)
-- Apply to prod:  npx wrangler d1 migrations apply nihira-db --remote

ALTER TABLE orders ADD COLUMN gift_message TEXT;
