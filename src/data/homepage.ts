// Homepage sections that can be shown/hidden from the admin panel.
// Stored as settings keys `home_hide_<key>` ("1" = hidden). Default = shown.
export const HOME_SECTIONS: { key: string; label: string }[] = [
  { key: "collections", label: "Collections" },
  { key: "featuredproducts", label: "Signature pieces" },
  { key: "why", label: "Brand story" },
  { key: "bridal", label: "Bridal banner" },
  { key: "testimonials", label: "Crafted with care (trust)" },
  { key: "trust", label: "Confidence band" },
  { key: "discover", label: "Discover tools" },
  { key: "journal", label: "Journal preview" },
  { key: "visit", label: "Visit / consultation" },
  { key: "instagram", label: "Instagram gallery" },
];

// Hero banner media, editable from the admin Homepage panel.
//   home_hero_poster — base64 data-URI (or URL) shown before the video loads.
//   home_hero_video  — URL to a background .mp4 (blank = default /hero-ring.mp4).
export const HOME_HERO_KEYS = ["home_hero_poster", "home_hero_video"] as const;

export const HOME_SETTING_KEYS = [
  ...HOME_SECTIONS.map((s) => `home_hide_${s.key}`),
  ...HOME_HERO_KEYS,
];
