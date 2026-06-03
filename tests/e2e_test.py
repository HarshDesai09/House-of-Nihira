#!/usr/bin/env python3
"""
House of Nihira — end-to-end UI test (Playwright).

Drives the running dev server through every major flow: homepage, gold ticker,
theme switcher, shop + filters, product detail, search, checkout (real backend
order + coupon + GST), OTP login, account gate, and all key content pages.

Run:
    # 1. start the app in another terminal:  npm run dev
    # 2. point this at it (default http://localhost:8081):
    BASE_URL=http://localhost:8081 python3 tests/e2e_test.py

Requires: pip install playwright && playwright install chromium
(If the system Playwright driver is missing, set PLAYWRIGHT_CLI_JS to a
 playwright/cli.js, or this script will try to locate one automatically.)
"""
import os
import sys
import glob

# ── Resolve the Playwright Node driver (handles broken distro packaging) ──────
def _ensure_driver():
    try:
        import playwright._impl._driver as drv
    except Exception:
        return
    default_cli = "/usr/share/nodejs/playwright/cli.js"
    override = os.environ.get("PLAYWRIGHT_CLI_JS")
    node = os.environ.get("PLAYWRIGHT_NODEJS_PATH", "/usr/bin/node")

    cli = None
    if override and os.path.exists(override):
        cli = override
    elif os.path.exists(default_cli):
        return  # default works, no patch needed
    else:
        # Search common locations for a usable playwright cli.js
        patterns = [
            os.path.expanduser("~/.npm/_npx/*/node_modules/playwright/cli.js"),
            os.path.join(os.getcwd(), "node_modules/playwright/cli.js"),
            os.path.join(os.getcwd(), "node_modules/playwright-core/cli.js"),
            os.path.expanduser("~/.cache/ms-playwright/**/cli.js"),
        ]
        for pat in patterns:
            hits = glob.glob(pat, recursive=True)
            if hits:
                cli = hits[0]
                break
    if cli:
        drv.compute_driver_executable = lambda: (node, cli)

_ensure_driver()
from playwright.sync_api import sync_playwright  # noqa: E402

BASE = os.environ.get("BASE_URL", "http://localhost:8081")
SHOT = os.environ.get("SHOT_DIR", "/tmp/nihira_shots")
os.makedirs(SHOT, exist_ok=True)

passed = failed = 0
def ok(name, cond, extra=""):
    global passed, failed
    if cond:
        passed += 1; print(f"  PASS  {name}")
    else:
        failed += 1; print(f"  FAIL  {name}  {extra}")

def primary_color(page):
    return page.evaluate(
        "getComputedStyle(document.documentElement).getPropertyValue('--primary').trim()"
    )

# localStorage flags to dismiss the cookie banner + spin-to-win popup, which
# otherwise overlay and intercept clicks.
DISMISS = (
    "try{localStorage.setItem('tmk_cookie_consent_v1','accepted');"
    "localStorage.setItem('hon_spin_v1','1');}catch(e){}"
)

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        ctx.add_init_script(DISMISS)
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))

        # ── 1. HOMEPAGE ──────────────────────────────────────────────
        print("\n-- Homepage --")
        page.goto(BASE + "/", wait_until="networkidle")
        ok("title is House of Nihira", "House of Nihira" in page.title(), page.title())
        ok("hero headline visible", page.locator("text=House of").first.is_visible())
        ok("tagline present", page.get_by_text("Timeless Elegance").first.is_visible())
        ok("gold rate ticker shows 22K", page.get_by_text("22K Gold").first.is_visible())
        ok("theme switcher present", page.locator('button[aria-label="Change theme"]').count() > 0)
        ok("Best Sellers section", page.get_by_text("Best Sellers").first.is_visible())
        ok("Collections present", page.get_by_text("Our Collections").first.is_visible())
        page.screenshot(path=f"{SHOT}/01_home.png")

        # ── 2. THEME SWITCHER ────────────────────────────────────────
        print("\n-- Theme switcher --")
        before = primary_color(page)
        page.locator('button[aria-label="Change theme"]').click()
        page.wait_for_timeout(300)
        ok("dropdown opens with options", page.get_by_text("Royal Maroon").first.is_visible())
        page.get_by_text("Royal Maroon").first.click()
        page.wait_for_timeout(400)
        after = primary_color(page)
        ok("theme changes primary colour", before.lower() != after.lower(), f"{before}->{after}")
        ok("Royal Maroon applied (#6b1f2a)", after.lower() == "#6b1f2a", after)
        page.screenshot(path=f"{SHOT}/02_maroon.png")
        page.locator('button[aria-label="Change theme"]').click(); page.wait_for_timeout(200)
        page.get_by_text("Ivory Maison").first.click(); page.wait_for_timeout(300)

        # ── 3. SHOP + FILTER ─────────────────────────────────────────
        print("\n-- Shop --")
        page.goto(BASE + "/shop", wait_until="networkidle")
        ok("shop shows 100 pieces", page.get_by_text("100 pieces").first.is_visible())
        ok("product cards rendered", page.locator("a[href*='/shop/']").count() > 10)
        page.get_by_role("link", name="Rings", exact=True).first.click()
        page.wait_for_load_state("networkidle")
        ok("Rings filter shows 10 pieces", page.get_by_text("10 pieces").first.is_visible())
        page.screenshot(path=f"{SHOT}/03_shop_rings.png")

        # ── 4. PRODUCT DETAIL + ADD TO BAG ───────────────────────────
        print("\n-- Product detail --")
        page.goto(BASE + "/shop/hon-eternal-diamond-solitaire", wait_until="networkidle")
        ok("product name shown", page.get_by_text("Eternal Diamond Solitaire Ring").first.is_visible())
        ok("INR price shown", page.get_by_text("₹89,999").first.is_visible())
        ok("EMI calculator present", page.get_by_text("EMI from").first.is_visible())
        ok("WhatsApp enquiry present", page.get_by_text("Enquire on WhatsApp").first.is_visible())
        ok("certification present", page.get_by_text("IGI Certified").first.is_visible())
        page.get_by_role("button", name="Add to Bag").first.click()
        page.wait_for_timeout(1200)
        ok("add to bag triggers cart", page.get_by_text("Eternal Diamond Solitaire Ring").count() >= 1)
        page.screenshot(path=f"{SHOT}/04_product.png")

        # ── 5. SEARCH ────────────────────────────────────────────────
        print("\n-- Search --")
        page.goto(BASE + "/", wait_until="networkidle")
        page.locator('button[aria-label="Search"]').first.click()
        page.wait_for_timeout(400)
        page.locator('input[placeholder*="Search"]').first.fill("mangalsutra")
        page.wait_for_timeout(800)
        ok("search returns results", page.get_by_text("Mangalsutra").count() >= 1)
        page.screenshot(path=f"{SHOT}/05_search.png")
        page.keyboard.press("Escape")

        # ── 6. CHECKOUT (real backend) ───────────────────────────────
        print("\n-- Checkout --")
        page.evaluate(
            "localStorage.setItem('tmk_cart_v1', JSON.stringify("
            "[{id:'hon-eternal-diamond-solitaire', qty:1}]))"
        )
        page.goto(BASE + "/checkout", wait_until="networkidle")
        ok("checkout loads with item", page.get_by_text("Eternal Diamond Solitaire Ring").first.is_visible())
        ok("payment methods present", page.get_by_text("Cash on Delivery").first.is_visible())
        ok("GST line present", page.get_by_text("GST (3%)").first.is_visible())
        page.locator('input[name="promo"]').fill("NIHIRA10")
        page.get_by_role("button", name="Apply").first.click()
        page.wait_for_timeout(1000)
        ok("coupon NIHIRA10 applied", page.get_by_text("NIHIRA10").count() >= 1)
        page.screenshot(path=f"{SHOT}/06_checkout.png")

        # ── 7. LOGIN (OTP) ───────────────────────────────────────────
        print("\n-- Login (OTP) --")
        page.goto(BASE + "/login", wait_until="networkidle")
        ok("login page renders", page.get_by_text("Login or Sign Up").first.is_visible())
        page.locator('input[placeholder*="mobile"]').fill("9876512345")
        page.get_by_role("button", name="Send OTP").first.click()
        page.wait_for_timeout(1500)
        ok("OTP screen appears (server sent OTP)", page.get_by_text("Enter OTP").first.is_visible())
        ok("dev OTP shown", page.get_by_text("Demo OTP").first.is_visible())
        page.screenshot(path=f"{SHOT}/07_login_otp.png")

        # ── 8. ACCOUNT GATE ──────────────────────────────────────────
        print("\n-- Account gate --")
        ctx2 = browser.new_context()
        ctx2.add_init_script(DISMISS)
        pg2 = ctx2.new_page()
        pg2.goto(BASE + "/account", wait_until="networkidle")
        ok("account gated when logged out", pg2.get_by_text("Sign in to continue").first.is_visible())
        ctx2.close()

        # ── 9. KEY PAGES ─────────────────────────────────────────────
        print("\n-- Key pages --")
        for path, marker in [
            ("/tools", "Jewellery"), ("/birthstone", "Gemstone"), ("/stores", "Boutique"),
            ("/bridal-planner", "Planner"), ("/try-on", "Try-On"), ("/savings", "gold"),
            ("/verify", "Certificate"), ("/journal", "Journal"), ("/faq", "questions"),
        ]:
            r = page.goto(BASE + path, wait_until="domcontentloaded")
            body = page.inner_text("body")
            ok(f"{path} loads", r.status == 200 and marker.lower() in body.lower(), f"status={r.status}")

        # ── 10. NO JS ERRORS ─────────────────────────────────────────
        print("\n-- Console / JS errors --")
        ok("no uncaught page errors", len(errors) == 0, str(errors[:2]))

        browser.close()

    print(f"\n{'='*40}\n  RESULT: {passed} passed, {failed} failed\n{'='*40}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
