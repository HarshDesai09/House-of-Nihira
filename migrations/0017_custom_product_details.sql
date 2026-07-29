-- Detail fields for admin-created (custom) products, mirroring what catalog
-- products already carry via product_overrides: certification, ring/bangle
-- sizes, a spec sheet, a product video, and the homepage "featured" flag.
ALTER TABLE custom_products ADD COLUMN certification TEXT;   -- e.g. "IGI", "GIA", "BIS Hallmarked"
ALTER TABLE custom_products ADD COLUMN sizes TEXT;           -- JSON string array
ALTER TABLE custom_products ADD COLUMN specs TEXT;           -- JSON [{label,value}]
ALTER TABLE custom_products ADD COLUMN video TEXT;           -- product video URL
ALTER TABLE custom_products ADD COLUMN featured INTEGER;     -- 1 = show in homepage Featured
