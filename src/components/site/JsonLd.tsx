/**
 * Injects JSON-LD structured data into the SSR'd HTML so Google can show
 * rich results (product price, availability, ratings, store info).
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  );
}

export const ORIGIN = "https://houseofnihira.com";

/** Turn a site-relative asset path into an absolute URL (required by
 *  Open Graph / schema.org — WhatsApp & Google ignore relative image paths). */
export const absoluteUrl = (path?: string | null) => {
  if (!path) return `${ORIGIN}/og-image.jpg`;
  return path.startsWith("http") ? path : `${ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
};

/** Search engines show roughly this many characters of a meta description. */
export const META_DESCRIPTION_MAX = 160;

/**
 * Collapse whitespace and shorten text for a meta description, cutting at a
 * word boundary and adding an ellipsis so search results aren't clipped
 * mid-word.
 */
export function metaDescription(text: string, max = META_DESCRIPTION_MAX): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const atWord = cut.slice(0, cut.lastIndexOf(" ")) || cut;
  return `${atWord.replace(/[\s,;:.–-]+$/, "")}…`;
}

/**
 * A product's meta description: its own description when set, otherwise one
 * built from its name, materials and collection (admin-created products often
 * have no description).
 */
export function productMetaDescription(p: {
  name: string;
  description?: string;
  meta?: string;
  collection?: string;
}): string {
  if (p.description?.trim()) return metaDescription(p.description);
  const parts = [
    `${p.name} by House of Nihira`,
    p.meta?.trim() ? `, ${p.meta.trim()}` : "",
    p.collection?.trim() ? `, from the ${p.collection.trim()} collection` : "",
    ". Handcrafted in our Secunderabad atelier, BIS hallmarked and certified. Enquire on WhatsApp.",
  ];
  return metaDescription(parts.join(""));
}

/**
 * Build a full set of page head tags (title + description + Open Graph + Twitter
 * + canonical) so a shared link shows a page-specific preview card instead of
 * the generic site default. `path` is the site-relative route (e.g. "/about").
 */
export function pageHead(opts: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
}) {
  const url = `${ORIGIN}${opts.path}`;
  const image = absoluteUrl(opts.image || "/og-image.jpg");
  opts = { ...opts, description: metaDescription(opts.description) };
  return {
    meta: [
      { title: opts.title },
      { name: "description", content: opts.description },
      { property: "og:type", content: opts.type ?? "website" },
      { property: "og:title", content: opts.title },
      { property: "og:description", content: opts.description },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: opts.title },
      { name: "twitter:description", content: opts.description },
      { name: "twitter:image", content: image },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export function productSchema(p: {
  id: string;
  slug?: string;
  name: string;
  sku: string;
  description: string;
  price: number;
  gallery: string[];
  certification?: string;
  stock?: number;
  category: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.gallery.slice(0, 3).map(absoluteUrl),
    description: p.description,
    sku: p.sku,
    category: p.category,
    brand: { "@type": "Brand", name: "House of Nihira" },
    ...(p.certification
      ? {
          additionalProperty: {
            "@type": "PropertyValue",
            name: "Certification",
            value: p.certification,
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      url: `${ORIGIN}/collection/${p.slug ?? p.id}`,
      priceCurrency: "INR",
      price: p.price,
      availability:
        (p.stock ?? 1) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: "House of Nihira" },
    },
  };
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: "House of Nihira",
    description:
      "Handcrafted diamond, gold & bridal jewellery. BIS Hallmarked, IGI & GIA certified.",
    url: ORIGIN,
    logo: `${ORIGIN}/icon-512.png`,
    image: `${ORIGIN}/og-image.jpg`,
    telephone: "+91 81253 36696",
    email: "hello@houseofnihira.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Pot Market, Near Monda Market, Old Jail",
      addressLocality: "Secunderabad",
      addressRegion: "Telangana",
      postalCode: "500003",
      addressCountry: "IN",
    },
    sameAs: ["https://www.instagram.com/house.of.nihira", "https://facebook.com/houseofnihira"],
    priceRange: "₹₹₹",
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "10:00",
        closes: "20:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Sunday",
        opens: "11:00",
        closes: "18:00",
      },
    ],
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "House of Nihira",
    url: ORIGIN,
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${ORIGIN}/collection?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

/** Breadcrumb trail for a page, as schema.org BreadcrumbList. */
export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

/** FAQPage schema built from real question/answer pairs. */
export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
