-- Weight (grams) and material/metal for admin-created (custom) products.
-- Stock is tracked separately in the stock table, keyed by product id.
ALTER TABLE custom_products ADD COLUMN weight_grams REAL;
ALTER TABLE custom_products ADD COLUMN material TEXT;
