-- Inquiry follow-up notes
ALTER TABLE inquiries ADD COLUMN note TEXT;

-- Content pages (CMS) — About, Privacy, Terms, FAQ, and custom pages
CREATE TABLE IF NOT EXISTS pages (
  id              TEXT PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,
  title           TEXT NOT NULL,
  body            TEXT NOT NULL,
  published       INTEGER NOT NULL DEFAULT 0,
  seo_title       TEXT,
  seo_description TEXT,
  show_in_footer  INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pages_slug ON pages(slug);
