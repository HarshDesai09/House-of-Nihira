import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CATEGORY_LABEL, PRODUCTS } from "./products";
import { LOOKS } from "./content/lookbook";
import { POSTS } from "./content/journal";

const ids = new Set(PRODUCTS.map((p) => p.id));

/** All .ts/.tsx source files under src, excluding tests. */
function sourceFiles(dir = "src"): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\./.test(name) ? [path] : [];
  });
}

describe("catalogue integrity", () => {
  it("has unique product ids and slugs", () => {
    expect(ids.size).toBe(PRODUCTS.length);
    const slugs = PRODUCTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("gives every product a known category", () => {
    for (const p of PRODUCTS) expect(CATEGORY_LABEL).toHaveProperty(p.category);
  });

  it("gives every lookbook look a known category to fall back to", () => {
    for (const look of LOOKS) expect(CATEGORY_LABEL).toHaveProperty(look.category);
  });

  it("has unique journal slugs", () => {
    const slugs = POSTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  // Catches code that adds or links to a hard-coded product id that was
  // removed from the catalogue (like the Ring Builder's old "celestia" ring).
  it("only references product ids that exist", () => {
    const missing: string[] = [];
    for (const file of sourceFiles()) {
      if (file.endsWith("products.ts")) continue;
      const src = readFileSync(file, "utf8");
      for (const m of src.matchAll(/\b(?:add|getProduct|productPath)\(\s*"([a-z0-9-]+)"/g)) {
        if (!ids.has(m[1])) missing.push(`${file}: ${m[1]}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
