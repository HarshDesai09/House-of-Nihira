# House of Nihira — Test Plan

Last run: 11 Dec 2026, against houseofnihira.com (live version `4e4b1bdd`) and
`main` at `da75630` (customer-login pause, not yet deployed).

## 1. What we test, and how

| Area | Risk if broken | Test type | Where | Status |
|---|---|---|---|---|
| Cart totals (GST, coupons) | Wrong amounts | Unit (Vitest) | `src/store/totals.test.ts` | ✅ 6 tests, in CI |
| Admin overrides (rename, hide, revert, custom products) | Wrong catalogue, hydration errors | Unit (Vitest) | `src/data/overrides.test.ts` | ✅ 4 tests, in CI |
| Type safety | Runtime crashes | `tsc --noEmit` | whole repo | ✅ 0 errors, **not in CI** |
| Lint | Hidden bugs | ESLint | whole repo | ⚠️ 136 problems, all style; **not in CI** |
| Production build | Failed deploy | `npm run build` | whole repo | ✅ builds, **not in CI** |
| Every page responds | Dead pages | HTTP smoke | 51 paths × 3 domains | ✅ manual script |
| Internal links and images | Broken links / images | Crawler | all reachable pages | ⚠️ manual script, issues below |
| No JS errors / hydration | Flicker, broken UI | Browser console | 33 pages | ✅ manual |
| Key visitor flows | Lost enquiries | E2E browser | live site | ✅ manual; Playwright suite is stale |
| SEO basics | Lost search traffic | HTML audit | 140 sitemap pages | ⚠️ minor issues |
| Accessibility basics | Excluded visitors | HTML audit | 140 sitemap pages | ✅ alt text, button names, `lang`, one `h1` |
| Mobile layout | Broken on phones | 375 px viewport | 20 pages | ✅ no sideways scroll |
| Admin auth (PIN, sessions) | Takeover of admin | Unit + manual | `commerce.ts`, `crypto.ts` | ⚠️ manual only, needs unit tests |
| Customer login (OTP) | Account takeover / lockout | Unit + manual | `auth.ts`, `sms.ts` | ⚠️ manual only, needs unit tests |
| Forms: appointment, repair, contact, newsletter | Lost leads | E2E on local/staging | — | ❌ not tested (don't submit on live) |

## 2. Results of this run

**Passed**
- Unit tests: 10/10. Types: 0 errors. Build: OK.
- 153 requests across houseofnihira.com, www and workers.dev: 108 pages OK,
  39 intended redirects to home (shop disabled), 3 `/shop` → `/collection`,
  3 correct 404s. No "Something went wrong" pages. Average 0.64 s.
- Browser: no console errors on 33 pages, including `/bridal` (fixed).
- Flows: category filter (Rings → 13 pieces), collection search
  ("flower" → 1), header search ("ring" → results), add to wishlist → shows on
  `/wishlist`, product WhatsApp enquiry link has product name + SKU, cookie
  "Decline" works.
- SEO: all 140 sitemap pages have a title, description and one `h1`;
  `robots.txt` points to the sitemap; 108 pages have structured data.
- Accessibility: no images without `alt`, no unlabeled buttons, `lang="en"`.
- Mobile (375 px): no horizontal scrolling on 20 pages.

**Failed / found**
1. ✅ *Fixed:* **Lookbook linked to 7 products that don't exist** (404): `celestia-diamond-ring`,
   `vellore-emerald-halo`, `noir-sapphire-signet`, `solstice-diamond-necklace`,
   `etoile-diamond-studs`, `perla-pearl-drops`, `noir-royale-bracelet`.
   Looks now link to their product if it exists, else their category, else
   the collection. The Ring Builder now always uses the WhatsApp enquiry.
2. **3 missing images** on "Copy of Temple Motif Antique Ring": its
   custom-product record points to `/assets/*-<hash>.jpg` files from an old
   build. Fix by re-uploading images in admin (or deactivating it).
3. ✅ *Fixed:* **Sitemap listed 5 disabled pages** (`/atelier`, `/loyalty`, `/gift-cards`,
   `/tools`, `/try-on`) that redirect home, so they show as duplicate titles.
   It also used 111 old `/shop/...` URLs. `/sitemap.xml` is now generated
   per request from the live catalogue (`src/routes/sitemap[.]xml.ts`).
4. ✅ *Fixed:* `/visit` and `/faq` canonical links. Open: 4 descriptions
   exceed 170 chars.
5. Footer and nav text links are under 24 px tall on mobile (small tap targets).
6. Customer login is broken on live until `da75630` is deployed (paused page)
   or an SMS key is set.

## 2b. Follow-up run, 16–17 Dec 2026

Content checks (not just status codes) found:

1. ✅ *Fixed:* **Journal articles showed the Journal list.** `journal.$slug.tsx`
   was nested under `journal.tsx`, which never renders `<Outlet />`. Renamed to
   `journal_.$slug.tsx`. This also removed a second, conflicting canonical.
   Guarded by a test: nested pages need a parent that renders `<Outlet />`.
2. ✅ *Fixed:* **Hidden products appeared on the storefront** (header search,
   `/collections/heritage`, Bridal Planner, HTML sitemap, and the Birthstone,
   Occasions, Style quiz and "You may also like" lists). Lists now use
   `visibleProducts()`; a test fails if storefront code lists `PRODUCTS`
   without filtering hidden ones. Hidden products' own pages stay viewable
   (admin's "View on storefront") but are `noindex`.
3. ✅ *Fixed:* **4 of 5 collection pages were empty** but linked and in the
   sitemap. Only collections with visible products are linked or listed;
   empty ones are `noindex`.
4. ✅ *Fixed:* HTML sitemap page linked to disabled pages (gift cards,
   registry, refer, loyalty, track, bag) and the hidden Necklaces category.
5. ✅ *Fixed:* Bridal Planner thumbnail links had no accessible name; 3
   Buyback/Returns dropdowns weren't connected to their labels.
6. Collection pages now wait for admin changes before listing products
   (shared `loadCatalog()`), as product pages already did.

Crawler gap: it followed redirects, so internal links to disabled pages
(which redirect home) counted as OK. Flag internal links that redirect.

## 3. Gaps and what to add (in priority order)

1. **CI runs only unit tests.** Add `npx tsc --noEmit` and `npm run build` to
   `.github/workflows/ci.yml` so type errors and broken builds fail the push.
2. **Auth unit tests** (highest-risk code, currently untested):
   - `adminLogin`: rejects when no PIN configured; rejects wrong PIN; locks
     after 5 failures for 15 min; succeeds with Settings `admin_pin`.
   - `signToken`/`verifyToken`: round-trip; tampered signature rejected;
     expired token rejected; production with short secret refuses both.
   - `requestOtp`: paused without SMS key in production; invalid phone
     rejected; `verifyOtp` locks after 5 wrong codes and expires after 5 min.
3. ✅ *Added:* **Catalogue integrity unit test** (`src/data/catalog.test.ts`):
   unique ids/slugs, valid categories, and no hard-coded product ids that
   don't exist.
4. **Replace the stale Playwright suite** (`tests/e2e_test.py` still tests the
   removed checkout, theme switcher and on-screen OTP). New flows: home →
   collection → filter → product → WhatsApp link; search; wishlist; login
   paused page; admin PIN refusal; each enquiry form submits on a local
   server with the file store.
5. **Post-deploy smoke check**: the HTTP + crawl scripts used for this run,
   run after `npm run deploy`, failing on any non-200 sitemap URL, broken
   internal link or missing image.
6. Lint: run `npx eslint . --fix` once (99 of 136 are auto-fixable
   formatting), then add lint to CI.

## 4. Coverage targets

- Server domain logic (`src/server/*`, `src/data/overrides.ts`,
  `src/store/totals.ts`): 80% lines, 100% of auth branches.
- UI: no line target; cover flows via E2E instead.
- Every deploy: 100% of sitemap URLs return 200; 0 broken internal links/images;
  0 console errors on the key pages.
