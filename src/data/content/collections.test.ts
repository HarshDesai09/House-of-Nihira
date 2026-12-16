import { describe, expect, it } from "vitest";
import { PRODUCTS } from "../products";
import { applyProductOverrides } from "../overrides";
import { collectionProducts, collectionSlug, liveCollections } from "./collections";

describe("collections", () => {
  it("lists only the collection's visible products", () => {
    const heritage = PRODUCTS.filter((p) => collectionSlug(p.collection) === "heritage");
    expect(heritage.length).toBeGreaterThan(0);
    const hidden = heritage[0].id;

    applyProductOverrides([{ productId: hidden, active: false }]);
    expect(collectionProducts("heritage").map((p) => p.id)).not.toContain(hidden);

    applyProductOverrides([]);
    expect(collectionProducts("heritage").map((p) => p.id)).toContain(hidden);
  });

  it("only offers collections that have products", () => {
    for (const [slug] of liveCollections()) {
      expect(collectionProducts(slug).length).toBeGreaterThan(0);
    }
    // Hiding every piece in a collection takes it off the list.
    const ids = collectionProducts("heritage").map((p) => p.id);
    applyProductOverrides(ids.map((productId) => ({ productId, active: false })));
    expect(liveCollections().map(([slug]) => slug)).not.toContain("heritage");
    applyProductOverrides([]);
  });
});
