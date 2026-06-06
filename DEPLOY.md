# Deploying House of Nihira to Cloudflare

This site runs on **Cloudflare Workers** with a **D1** database. Everything is
already wired — you just need a (free) Cloudflare account and to run the steps
below once. After that, deploying an update is a single command.

> All commands run from the project folder:
> `cd ~/Downloads/luxe-jewel-display-main`

---

## One-time setup

### 1. Log in to Cloudflare
```bash
npx wrangler login
```
This opens your browser to authorise. If you don't have an account yet, create
a free one at https://dash.cloudflare.com/sign-up first.

> In this terminal you can run it directly with: `! npx wrangler login`

### 2. Create the database
```bash
npm run db:create
```
This prints a block like:
```
[[d1_databases]]
binding = "DB"
database_name = "nihira-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```
Copy the `database_id` value and paste it into **`wrangler.jsonc`**, replacing
`REPLACE_WITH_YOUR_D1_DATABASE_ID`.

### 3. Create the tables
```bash
npm run db:migrate          # applies migrations to the live (remote) D1
```
This runs `migrations/0001_init.sql` — users, orders, coupons, inventory,
gift cards, returns, reviews, and product overrides.

### 4. Set your secrets
```bash
npm run cf:secrets
```
An interactive helper walks through each secret. The important ones:

| Secret | Needed for | Notes |
|---|---|---|
| `SESSION_SECRET` | login security | any long random string |
| `ADMIN_PIN` | the `/admin` login | **change this off the demo PIN** |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | taking payments | from your Razorpay dashboard |
| `MSG91_AUTH_KEY` | OTP login SMS | optional — OTP shows on screen in test mode |
| `RESEND_API_KEY` + `EMAIL_FROM` + `STORE_EMAIL` | order emails | optional |
| `GOLDAPI_KEY` | live gold rates | optional — falls back to a static rate |

You can skip the optional ones and add them later by re-running the command.

### 5. Deploy
```bash
npm run deploy
```
This builds the site and pushes it to Cloudflare. When it finishes it prints
your live URL, e.g. `https://tanstack-start-app.<your-subdomain>.workers.dev`.

---

## Deploying updates later

After the one-time setup, shipping any change is just:
```bash
npm run deploy
```
If you changed the database schema (added a migration), run `npm run db:migrate`
first.

---

## Using your own domain (optional)

1. Add your domain to Cloudflare (Dashboard → Add a site).
2. In the dashboard: **Workers & Pages → your worker → Settings → Domains &
   Routes → Add custom domain**, and enter e.g. `houseofnihira.com`.

Cloudflare handles SSL automatically.

---

## Good to know

- **Dev vs prod storage.** Locally (`npm run dev`) the site uses a JSON file at
  `.data/db.json`. In production it automatically uses D1 — no code change, the
  binding is detected at runtime.
- **Secrets are never in the code.** They live in Cloudflare and are read at
  runtime. To view which are set: `npx wrangler secret list`.
- **Test mode.** Without Razorpay keys, checkout still works end-to-end in a
  test flow; without MSG91, the login OTP is shown on screen. This lets you
  launch and demo before all the paid integrations are connected.
- **Migrations are versioned.** Add new schema as `migrations/0002_*.sql`,
  never by editing `0001_init.sql` after it's been applied remotely.
