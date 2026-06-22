// Branding & SEO settings managed from the admin panel (stored in settings KV).
export const BRAND_SETTING_KEYS = [
  // Branding
  "brand_primary", // hex, e.g. #1B4332 — maps to CSS --primary
  "brand_gold", // hex, e.g. #B8960C — maps to CSS --gold
  "brand_logo", // data URL
  "brand_favicon", // data URL
  "footer_about", // short paragraph in the footer
  "social_instagram",
  "social_facebook",
  "social_youtube",
  "social_pinterest",
  // SEO (homepage / default)
  "seo_title",
  "seo_description",
  "seo_keywords",
] as const;
