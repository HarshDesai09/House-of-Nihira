# House of Nihira — Luxury Indian Jewellery

> **Timeless Elegance. Crafted for Generations.**

A world-class luxury jewellery e-commerce website built for the Indian market, inspired by Cartier, Tiffany & Co., Bulgari, Van Cleef & Arpels, and Tanishq High Jewellery.

---

## Live Preview

![House of Nihira](src/assets/hero-ring-still.jpg)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | TanStack Start (React SSR) |
| Styling | Tailwind CSS v4 |
| Language | TypeScript |
| Build | Vite 7 |
| Deployment | Cloudflare Workers |
| State | React Context + localStorage |
| Fonts | Playfair Display · Cormorant Garamond · Inter |

---

## Theme — Ivory Maison

| Token | Value |
|---|---|
| Background | Warm Ivory `#FAF7F2` |
| Primary | Deep Emerald `#1B4332` |
| Gold Accent | Antique Gold `#B8960C` |
| Surface | Cream `#F2EDE4` |
| Border | Warm Sand `#E5DDD0` |
| Text | Rich Ink `#1A1A1A` |

---

## Product Catalog — 100 Products

10 products across 10 Indian jewellery categories:

| Category | SKU Format | Example |
|---|---|---|
| Rings | `HON-RNG-001` | Eternal Diamond Solitaire Ring |
| Earrings | `HON-EAR-001` | Diamond Drop Jhumka Earrings |
| Necklaces | `HON-NKL-001` | Diamond Rivière Necklace |
| Bangles | `HON-BNG-001` | Diamond Eternity Bangle |
| Pendants | `HON-PND-001` | Classic Diamond Solitaire Pendant |
| Bracelets | `HON-BRC-001` | Diamond Tennis Bracelet |
| Chains | `HON-CHN-001` | Royal Rope Chain 22K Gold |
| Brooches | `HON-BRH-001` | Royal Peacock Diamond Brooch |
| Bridal | `HON-BRD-001` | Maharani Bridal Jewellery Set |
| Mangalsutra | `HON-MNG-001` | Classic Diamond Mangalsutra |

All products include BIS Hallmark / IGI / GIA / GRS certification, gram weight, and Indian sizing.

---

## Pages & Features

### Pages (25+)
- `/` — Homepage with Hero, Collections, Featured, Bridal Banner, Best Sellers, Why Nihira, Testimonials, Instagram Gallery, Press
- `/shop` — Full collection with category filters (10), price range, sort
- `/shop/:productId` — Product detail with gallery, lightbox, zoom, reviews, size guide, WhatsApp inquiry
- `/atelier` — Custom design studio
- `/build` — 4-step Ring Builder (metal → stone → size → add to bag)
- `/about` — Brand heritage & story
- `/journal` — Editorial blog (5 articles)
- `/journal/:slug` — Individual article pages
- `/lookbook` — Editorial photo lookbook
- `/visit` — Store locator with appointment calendar
- `/cart` — Bag with gift wrapping option
- `/checkout` — Secure checkout with promo codes
- `/confirmation` — Order confirmed with printable receipt
- `/wishlist` — Saved pieces with share link
- `/registry` — Gift registry builder
- `/refer` — Refer a friend programme
- `/loyalty` — Maison Members loyalty tiers
- `/gift-cards` — Digital gift cards (₹100–₹1,000+)
- `/track` — Order tracking with status timeline
- `/faq` — Frequently asked questions (accordion)
- `/care` — Jewellery care guide
- `/returns` — Returns & exchanges form
- `/collections/:slug` — Collection landing pages
- `/sitemap` — Full site index

### E-Commerce Features
- Add to bag with toast notifications
- Wishlist with localStorage persistence
- Gift wrapping (+₹25) with personalised message
- Promo code: `NIHIRA10` for 10% off
- Recently viewed products
- Quick view modal on shop grid
- Sticky add-to-bag bar on product pages
- Image lightbox with prev/next navigation
- Star ratings & written reviews (localStorage)
- "Notify me" waitlist per product
- Product bundling — "Complete the Set"
- Engraving option on rings & bracelets (+₹45)

### UX & Design
- Dark mode toggle (Deep Forest `#0A120D` palette)
- Currency switcher — INR / USD / GBP / AED
- Live search with instant results
- Announcement banner (dismissable)
- Cookie consent banner
- WhatsApp chat button (floating)
- WhatsApp inquiry on every product page
- Back to top button
- Appointment calendar with date & time picker

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or bun

### Install & Run

```bash
# Clone the repo
git clone https://github.com/HarshDesai09/House-of-Nihira-.git
cd House-of-Nihira-

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3737](http://localhost:3737)

### Build for Production

```bash
npm run build
```

### Deploy to Cloudflare Workers

```bash
npm run build
npx wrangler deploy
```

---

## Project Structure

```
src/
├── assets/          # Product & hero images
├── components/
│   ├── site/        # Page sections
│   │   ├── Header.tsx         # Nav with megamenu + search
│   │   ├── Hero.tsx           # Full-screen hero
│   │   ├── Collections.tsx    # 10-category grid
│   │   ├── BridalBanner.tsx   # Bridal editorial banner
│   │   ├── BestSellers.tsx    # Top products grid
│   │   ├── WhyNihira.tsx      # 6-pillar trust section
│   │   ├── InstagramGallery.tsx
│   │   ├── Newsletter.tsx     # Email capture
│   │   ├── Footer.tsx         # Full footer
│   │   └── ...
│   └── ui/          # shadcn/ui primitives
├── data/
│   ├── brand.ts     # Store name, address, contact
│   └── products.ts  # 100 products across 10 categories
├── routes/          # One file per page
├── store/
│   ├── cart.tsx     # Cart + Wishlist + Toasts
│   └── ui.tsx       # Dark mode + Currency
└── styles.css       # Ivory Maison design tokens
```

---

## Brand

**House of Nihira**
Fine Jewellery · Mumbai · Est. 2010

- BIS Hallmarked Gold
- IGI & GIA Certified Diamonds
- Handcrafted by master karigars
- Lifetime warranty & service

📍 Shop No. 12, Zaveri Bazaar, Mumbai 400002
📞 +91 98765 43210
📧 hello@houseofnihira.com
📸 [@houseofnihira](https://instagram.com/houseofnihira)

---

## License

© 2026 House of Nihira. All rights reserved.
