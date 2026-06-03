# Tests

End-to-end UI test for House of Nihira, driven with **Playwright** (Python).

It exercises every major flow against a running dev server:

- Homepage — hero, gold-rate ticker, theme switcher, Best Sellers, Collections
- Theme switcher — opens dropdown, swaps palette (verifies CSS variables change)
- Shop — 100 products render, category filter
- Product detail — price, EMI calculator, WhatsApp enquiry, certification, add-to-bag
- Search — instant results
- Checkout — real backend order, Razorpay/UPI/COD, 3% GST, coupon (`NIHIRA10`)
- Login — server-generated OTP flow
- Account — gated when logged out
- 9 key content pages load
- No uncaught JS console errors

## Run

```bash
# 1. install Playwright (once)
pip install playwright
playwright install chromium

# 2. start the app (in another terminal)
npm run dev

# 3. run the test, pointing at the dev server URL
BASE_URL=http://localhost:8081 python3 tests/e2e_test.py
```

Screenshots of each step are written to `/tmp/nihira_shots/` (override with
`SHOT_DIR=...`).

### Notes

- The script auto-dismisses the cookie banner and spin-to-win popup (via
  `localStorage`) so they don't intercept clicks.
- If your environment's Playwright Node driver is missing (some Linux distro
  packages ship it broken), set `PLAYWRIGHT_CLI_JS` to a `playwright/cli.js`
  path — the script will otherwise try to locate one automatically.

Expected output: **38 passed, 0 failed**.
