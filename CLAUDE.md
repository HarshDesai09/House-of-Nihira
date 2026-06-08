# Luxe Jewel Display — Cowork + GitHub Workflow

## Repository
**GitHub:** https://github.com/HarshDesai09/House-of-Nihira-

---

## Branch & deployment workflow

We use a **staging → pull request → main** flow:

- **`staging`** — the working branch. All day-to-day changes are committed and pushed here.
- **`main`** — the deployment branch. Merging a PR into `main` triggers deployment.

Never push directly to `main`. Changes reach `main` only through a reviewed pull request from `staging`.

---

## How to pull the latest code from GitHub

At the start of any session, run this in Terminal to get the newest changes:

```bash
cd ~/Downloads/luxe-jewel-display-main
git checkout staging
git pull origin staging
```

---

## How Claude pushes changes to GitHub

When Claude makes changes in this folder, they are committed and pushed to **`staging`**:

```bash
cd ~/Downloads/luxe-jewel-display-main
git add -A
git commit -m "describe what changed"
git push origin staging
```

Or just tell Claude: **"Push my changes to GitHub"** and it will do all three steps automatically (to `staging`).

---

## How to deploy (open a PR from staging to main)

When the changes on `staging` are ready to go live, open a pull request into `main`.
Use the GitHub CLI (`gh`) for all GitHub operations:

```bash
gh pr create --base main --head staging \
  --title "Release: <summary>" \
  --body "<what's included>"
```

Merging that PR into `main` starts the deployment.

Or just tell Claude: **"Open a release PR"** and it will create the staging → main pull request.

---

## Project structure

```
src/
  assets/          # Product + hero images
  components/
    site/          # Page sections (Header, Footer, Hero, CartDrawer, …)
    ui/            # shadcn/ui primitives
  data/
    brand.ts       # Store name, address, hours, contact — edit here
    products.ts    # Full product catalog — edit here to add/change items
  routes/          # One file per page
    index.tsx      # Home (/)
    shop.tsx        # Collection grid (/shop)
    shop.$productId.tsx  # Product detail (/shop/:id)
    atelier.tsx    # Custom design (/atelier)
    cart.tsx       # Bag page (/cart)
    checkout.tsx   # Checkout (/checkout)
    confirmation.tsx  # Order confirmed (/confirmation)
    wishlist.tsx   # Saved pieces (/wishlist)
    visit.tsx      # Store info (/visit)
  store/
    cart.tsx       # Cart + Wishlist + CartDrawer context (localStorage)
  styles.css       # Design tokens (colors, fonts, animations)
```

---

## Common tasks for Claude

| What you want | What to say |
|---|---|
| Change store hours or address | "Update the store hours in brand.ts" |
| Add a new product | "Add a new ring called X to products.ts" |
| Change a color or font | "Update the primary color in styles.css" |
| Pull latest GitHub changes | "Pull the latest from GitHub" |
| Push changes to staging | "Push my changes to GitHub" |
| Deploy (PR staging → main) | "Open a release PR" |
| Fix a bug on a specific page | "Fix the cart page" / "Fix the checkout form" |

---

## Key facts
- **Framework:** TanStack Start (React SSR) + Vite + Tailwind CSS v4
- **Deployment target:** Cloudflare Workers (via `wrangler.jsonc`)
- **Cart/Wishlist:** Client-side only, persisted to `localStorage`
- **No backend:** All product data is in `src/data/products.ts`
- **Git remote auth:** PAT embedded in remote URL (already configured)
