-- Featured flag + optional video on product overrides
ALTER TABLE product_overrides ADD COLUMN featured INTEGER;
ALTER TABLE product_overrides ADD COLUMN video TEXT;
