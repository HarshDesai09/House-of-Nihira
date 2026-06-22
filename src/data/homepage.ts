// Homepage sections that can be shown/hidden from the admin panel.
// Stored as settings keys `home_hide_<key>` ("1" = hidden). Default = shown.
export const HOME_SECTIONS: { key: string; label: string }[] = [
  { key: "featuredproducts", label: "Featured products strip" },
  { key: "collections", label: "Collections" },
  { key: "featured", label: "Featured (Master Karigars)" },
  { key: "bridal", label: "Bridal banner" },
  { key: "bestsellers", label: "Best Sellers" },
  { key: "discover", label: "Discover tools" },
  { key: "why", label: "Why Nihira" },
  { key: "testimonials", label: "Testimonials" },
  { key: "instagram", label: "Instagram gallery" },
  { key: "press", label: "Press" },
  { key: "newsletter", label: "Newsletter" },
  { key: "visit", label: "Visit store" },
];

// Editable hero text keys (settings).
export const HOME_TEXT_KEYS = [
  "home_hero_tagline",
  "home_hero_intro",
  "home_cta_primary",
  "home_cta_secondary",
] as const;

export const HOME_SETTING_KEYS = [
  ...HOME_TEXT_KEYS,
  ...HOME_SECTIONS.map((s) => `home_hide_${s.key}`),
];
