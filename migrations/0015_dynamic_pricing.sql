-- Gold-rate-linked dynamic pricing config, stored per catalog product override.
-- When dynamic_pricing is on, the product's price override is recomputed from the
-- live gold rate as: weight_grams * (k24 * karat/24) * (1 + making_pct/100) + stone_value.
ALTER TABLE product_overrides ADD COLUMN dynamic_pricing INTEGER;
ALTER TABLE product_overrides ADD COLUMN karat INTEGER;
ALTER TABLE product_overrides ADD COLUMN making_pct REAL;
ALTER TABLE product_overrides ADD COLUMN stone_value INTEGER;
