-- WhatsApp / product inquiries (lead-generation enquiries from the storefront)
CREATE TABLE IF NOT EXISTS inquiries (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  phone        TEXT NOT NULL,
  email        TEXT,
  product_id   TEXT,
  product_name TEXT,
  message      TEXT,
  status       TEXT NOT NULL DEFAULT 'new',   -- new | contacted | converted | closed
  created_at   TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_inquiries_created ON inquiries(created_at);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
