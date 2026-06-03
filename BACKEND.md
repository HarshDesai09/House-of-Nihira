# House of Nihira — Backend

A real backend built with **TanStack Start server functions** + **Cloudflare D1**
(serverless SQLite). It runs in two modes from the same code:

| Mode | Runtime | Database |
|---|---|---|
| **Development** (`npm run dev`) | Node | FileStore → `.data/db.json` |
| **Production** (Cloudflare Workers) | workerd | Cloudflare D1 |

## Architecture

```
Browser (React)
   │  calls server functions  (src/rpc.ts)
   ▼
TanStack Start RPC  ──►  Domain logic (src/server/)
                              ├─ auth.ts        OTP + HMAC session tokens
                              ├─ commerce.ts    coupons, orders, Razorpay, leads, repair
                              ├─ crypto.ts      Web-Crypto HMAC tokens
                              ├─ sms.ts         OTP delivery (MSG91 in prod)
                              └─ db/            storage abstraction
                                   ├─ file-store.ts  (dev)
                                   ├─ d1-store.ts    (prod, Cloudflare D1)
                                   └─ index.ts       getStore() resolver
```

`src/rpc.ts` lives outside `src/server/` because the framework's
import-protection plugin blocks client code from importing anything under
`src/server/`. The RPC handlers import domain logic **lazily**, so server-only
code (node:fs / D1) never reaches the client bundle.

## What's implemented

- **Live gold rates** — `src/server/gold.ts` fetches 24K/22K/18K + silver
  per-gram INR from **goldapi.io** (server-side, key secret), cached 10 min.
  Without `GOLDAPI_KEY` it serves realistic simulated rates, so the ticker and
  calculators always work. The ticker shows a green "Live Rates" dot when the
  feed is live, amber "Indicative" when simulated.
- **Auth** — server-generated OTP (5-min expiry, max 5 attempts), find-or-create
  user, HMAC-SHA256 session tokens (stateless, tamper-proof, 30-day expiry).
- **Orders** — server-side subtotal, coupon discount, 3% GST, totals; Razorpay
  order creation; payment confirmation; per-user order history (auth-gated).
- **Coupons** — `NIHIRA10`, `NIHIRA5`, `NIHIRA2000`, `NIHIRA5000`, `SHIPFREE`, `WRAPFREE`.
- **Leads** — spin-to-win + newsletter email capture.
- **Repair** — restoration quote requests.
- **Contact** — contact messages.

All verified end-to-end (browser → RPC → server → store): 11/11 passing.

## Go-live on Cloudflare (3 steps)

```bash
# 1. Create the D1 database, paste the id into wrangler.jsonc
npm run db:create

# 2. Apply the schema
npm run db:migrate            # remote (production)
npm run db:migrate:local      # local emulation

# 3. Set secrets
npx wrangler secret put SESSION_SECRET       # random 32+ char string
npx wrangler secret put MSG91_AUTH_KEY       # SMS gateway (OTP delivery)
npx wrangler secret put RAZORPAY_KEY_ID
npx wrangler secret put RAZORPAY_KEY_SECRET
npx wrangler secret put GOLDAPI_KEY          # goldapi.io — live gold/silver rates
```

Then wire the D1 binding once in the server entry / a request middleware:

```ts
import { setD1 } from "@/server/db";
setD1(env.DB); // env.DB is the Cloudflare D1 binding
```

In production the SMS gateway sends the OTP (it is **never** returned to the
client) and Razorpay processes real payments. In development the OTP is returned
in the response and shown on the login screen for convenience.

## Schema

See `migrations/0001_init.sql` — tables: `users`, `otps`, `orders`, `leads`,
`repairs`, `contacts`.
