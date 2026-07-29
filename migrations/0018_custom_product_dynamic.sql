-- Gold-rate-linked (dynamic) pricing for admin-created (custom) products,
-- mirroring product_overrides. When dynamic_pricing is on, price is recomputed
-- as weight × karatRate × (1 + making%) + stone_value from the live gold rate.
ALTER TABLE custom_products ADD COLUMN dynamic_pricing INTEGER;  -- 1 = gold-linked
ALTER TABLE custom_products ADD COLUMN karat INTEGER;            -- 14/18/22/24
ALTER TABLE custom_products ADD COLUMN making_pct REAL;          -- making charge %
ALTER TABLE custom_products ADD COLUMN stone_value INTEGER;      -- fixed stone/other value (₹)
