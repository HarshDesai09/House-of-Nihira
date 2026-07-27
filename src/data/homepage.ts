// Homepage sections that can be shown/hidden from the admin panel.
// Stored as settings keys `home_hide_<key>` ("1" = hidden). Default = shown.
export const HOME_SECTIONS: { key: string; label: string }[] = [
  { key: "featuredproducts", label: "Featured products strip" },
  { key: "collections", label: "Collections" },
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

// Hero banner media, editable from the admin Homepage panel.
//   home_hero_poster — base64 data-URI (or URL) shown before the video loads.
//   home_hero_video  — URL to a background .mp4 (blank = default /hero-ring.mp4).
export const HOME_HERO_KEYS = ["home_hero_poster", "home_hero_video"] as const;

export const HOME_SETTING_KEYS = [
  ...HOME_SECTIONS.map((s) => `home_hide_${s.key}`),
  ...HOME_HERO_KEYS,
];
