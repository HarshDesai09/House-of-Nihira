-- Multiple images per product. Stored as a JSON array of image URLs / data URLs.
-- `image` (single) is kept for backward compatibility; `images` wins when present.
ALTER TABLE product_overrides ADD COLUMN images TEXT;
ALTER TABLE custom_products ADD COLUMN images TEXT;
