<div align="center">

# House of Nihira

**Timeless Elegance. Crafted for Generations.**

A production luxury-jewellery e-commerce experience — server-rendered, edge-deployed, and built for the Indian market.

[**View Live → houseofnihira.com**](https://houseofnihira.com)

![House of Nihira](docs/screenshot.png)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TanStack Start](https://img.shields.io/badge/TanStack%20Start-FF4154?logo=react-query&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?logo=tailwind-css&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)
![Vitest](https://img.shields.io/badge/tested_with-Vitest-6E9F18?logo=vitest&logoColor=white)

</div>

---

## Overview

House of Nihira is a full storefront for a fine-jewellery house based in Secunderabad, Telangana. It pairs an editorial, boutique-grade interface with a complete shopping flow — catalogue, product detail, bag, wishlist, and checkout — all rendered on the server and served from Cloudflare's edge network.

## Highlights

- **100-piece catalogue** across 10 categories — rings, earrings, necklaces, bangles, pendants, bracelets, chains, brooches, bridal sets, and mangalsutra — each with certification, gram weight, and Indian sizing.
- **Live metal pricing** — gold/silver rates recompute product prices, with an admin-override layer that mutates the catalogue in place and reactively updates every price on screen.
- **Full commerce flow** — add-to-bag, wishlist, gift wrapping, promo codes, and a multi-step checkout, with cart and wishlist persisted client-side.
- **Boutique UX** — currency switcher, live search, quick-view, image lightbox, appointment booking, and a mobile-first responsive layout.
- **Server-side rendering** on TanStack Start, deployed as a Cloudflare Worker with a D1 (SQLite) binding for orders and leads.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | TanStack Start (React SSR) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Build | Vite 7 |
| Runtime / Deploy | Cloudflare Workers + D1 |
| State | React Context + `localStorage` |
| Testing | Vitest |
| Fonts | Playfair Display · Cormorant Garamond · Inter |

## Getting Started

```bash
git clone https://github.com/HarshDesai09/House-of-Nihira-.git
cd House-of-Nihira-
npm install
npm run dev        # start the dev server (URL is printed on launch)
```

### Scripts

```bash
npm run dev        # local dev server
npm test           # run the Vitest suite
npm run build      # production build
npm run deploy     # build + deploy to Cloudflare Workers
```

## Testing

Unit tests run on [Vitest](https://vitest.dev) and execute in CI on every push and pull request (see [`.github/workflows/ci.yml`](.github/workflows/ci.yml)). Example: the cart's pricing arithmetic is covered by a pure, dependency-injected `computeTotals` so it's verifiable without the global catalogue or the browser.

```bash
npm test
```

## Project Structure

```
src/
├── assets/          # Product & hero media
├── components/
│   ├── site/        # Page sections (Header, Hero, Footer, CartDrawer, …)
│   └── ui/          # shadcn/ui primitives
├── data/
│   ├── brand.ts     # Store name, address, hours, contact
│   ├── products.ts  # Catalogue + pricing helpers
│   └── overrides.ts # Live admin/price overrides (in-place catalogue mutation)
├── routes/          # One file per page (/, /shop, /cart, /checkout, …)
├── store/
│   ├── cart.tsx     # Cart + Wishlist context (localStorage)
│   └── totals.ts    # Pure cart arithmetic (unit-tested)
└── styles.css       # "Ivory Maison" design tokens
migrations/          # D1 database migrations
wrangler.jsonc       # Cloudflare Worker + D1 configuration
```

## Deployment

Deploys are manual and edge-hosted:

```bash
npm run deploy       # vite build && wrangler deploy
```

The Worker serves `houseofnihira.com` and `www.houseofnihira.com` (custom domains with Cloudflare-managed DNS + SSL).

## The Maison

**House of Nihira** — Fine Jewellery · Secunderabad, Telangana

BIS-hallmarked gold · IGI & GIA certified diamonds · handcrafted by master karigars.

🌐 [houseofnihira.com](https://houseofnihira.com) · 📸 [@house.of.nihira](https://www.instagram.com/house.of.nihira)

---

<div align="center">

© 2026 House of Nihira. All rights reserved.

</div>
