-- Merchandising badge for admin-created (custom) products ("new" / "bestseller"),
-- the same badge the storefront already renders on catalog product cards.
ALTER TABLE custom_products ADD COLUMN badge TEXT;
