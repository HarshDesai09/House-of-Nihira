-- Optional sale price. When set (and lower than the regular price), it's the
-- amount charged; the regular price shows struck-through with a "Sale" badge.
ALTER TABLE product_overrides ADD COLUMN sale_price INTEGER;
ALTER TABLE custom_products ADD COLUMN sale_price INTEGER;
