#!/usr/bin/env node
/**
 * Interactive helper to set Cloudflare Worker secrets for House of Nihira.
 *
 * Run after `wrangler login`:
 *   npm run cf:secrets
 *
 * For each secret it asks whether you want to set it; if yes, it hands off to
 * `wrangler secret put <NAME>`, which prompts for the value (hidden input) and
 * uploads it. Press Enter to skip any you don't have yet — you can re-run this
 * script any time to add or change them.
 */
import { spawnSync } from "node:child_process";
import readline from "node:readline";

const SECRETS = [
  ["SESSION_SECRET", "HMAC key that signs login sessions. Use a long random string."],
  ["ADMIN_PIN", "Passphrase for the /admin dashboard (replaces the demo PIN)."],
  ["RAZORPAY_KEY_ID", "Razorpay public key id (rzp_live_… or rzp_test_…)."],
  ["RAZORPAY_KEY_SECRET", "Razorpay secret key."],
  ["RAZORPAY_WEBHOOK_SECRET", "Secret you set on the Razorpay webhook (optional)."],
  ["MSG91_AUTH_KEY", "MSG91 auth key for sending OTP SMS (optional in test mode)."],
  ["GOLDAPI_KEY", "goldapi.io key for live gold/silver rates (optional)."],
  ["RESEND_API_KEY", "Resend API key for order/confirmation emails (optional)."],
  ["EMAIL_FROM", 'Sender, e.g. "House of Nihira <orders@yourdomain.com>" (optional).'],
  ["STORE_EMAIL", "Inbox that receives new-order / lead / repair alerts (optional)."],
];

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((res) => rl.question(q, res));

console.log("\n  House of Nihira — Cloudflare secrets setup");
console.log("  Make sure you ran `npx wrangler login` first.\n");

for (const [name, desc] of SECRETS) {
  console.log(`  • ${name}\n    ${desc}`);
  const a = (await ask(`    Set this now? [y/N] `)).trim().toLowerCase();
  if (a === "y" || a === "yes") {
    rl.pause();
    const r = spawnSync("npx", ["wrangler", "secret", "put", name], { stdio: "inherit" });
    rl.resume();
    if (r.status !== 0) console.log(`    ⚠️  Skipped/failed for ${name}.\n`);
    else console.log(`    ✓ ${name} saved.\n`);
  } else {
    console.log("    — skipped\n");
  }
}

rl.close();
console.log("  Done. Re-run `npm run cf:secrets` any time to add or change secrets.\n");
