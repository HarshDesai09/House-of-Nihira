-- Let admin overrides edit the full product detail (not just name/price/image).
-- sizes/specs are JSON; weight_grams is numeric.
ALTER TABLE product_overrides ADD COLUMN description TEXT;
ALTER TABLE product_overrides ADD COLUMN collection TEXT;
ALTER TABLE product_overrides ADD COLUMN certification TEXT;
ALTER TABLE product_overrides ADD COLUMN sizes TEXT;
ALTER TABLE product_overrides ADD COLUMN weight_grams REAL;
ALTER TABLE product_overrides ADD COLUMN specs TEXT;
