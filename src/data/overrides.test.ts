import { describe, expect, it } from "vitest";
import { PRODUCTS } from "./products";
import {
  addCustomProducts,
  applyProductOverrides,
  visibleProducts,
  type RawCustomProduct,
} from "./overrides";

const ID = "hon-royal-emerald-halo";
const product = () => PRODUCTS.find((p) => p.id === ID)!;

describe("applyProductOverrides", () => {
  it("reverts a cleared name, and its slug, to the original", () => {
    const original = { name: product().name, slug: product().slug };

    applyProductOverrides([{ productId: ID, name: "Eternal Charm Ring" }]);
    expect(product().name).toBe("Eternal Charm Ring");
    expect(product().slug).toBe("eternal-charm-ring");

    applyProductOverrides([{ productId: ID, name: null }]);
    expect(product().name).toBe(original.name);
    expect(product().slug).toBe(original.slug);
  });

  it("reverts every field when an override row is deleted", () => {
    const original = { price: product().price, active: product().active };

    applyProductOverrides([{ productId: ID, price: 1, active: false }]);
    expect(product().price).toBe(1);
    expect(product().active).toBe(false);

    applyProductOverrides([]);
    expect(product().price).toBe(original.price);
    expect(product().active).toBe(original.active);
  });
});

describe("addCustomProducts", () => {
  const row: RawCustomProduct = {
    id: "hon-test-custom",
    sku: "HON-TEST-1",
    name: "Test Piece",
    category: "rings",
    collection: "Bespoke",
    price: 1000,
    image: "/img/test.jpg",
    description: "A test piece",
  };
  const custom = () => PRODUCTS.find((p) => p.id === row.id);

  it("adds, refreshes and removes custom products", () => {
    addCustomProducts([row]);
    expect(custom()?.name).toBe("Test Piece");

    addCustomProducts([{ ...row, name: "Renamed Piece", price: 2000 }]);
    expect(PRODUCTS.filter((p) => p.id === row.id)).toHaveLength(1);
    expect(custom()?.name).toBe("Renamed Piece");
    expect(custom()?.price).toBe(2000);
    expect(custom()?.slug).toBe("renamed-piece");

    addCustomProducts([]);
    expect(custom()).toBeUndefined();
  });

  it("never replaces a static catalog product with the same id", () => {
    const name = product().name;
    addCustomProducts([{ ...row, id: ID, name: "Impostor" }]);
    expect(product().name).toBe(name);
    addCustomProducts([]);
    expect(product()).toBeDefined();
  });
});

describe("visibleProducts", () => {
  it("leaves out products hidden in admin", () => {
    applyProductOverrides([{ productId: ID, active: false }]);
    expect(visibleProducts().some((p) => p.id === ID)).toBe(false);
    applyProductOverrides([]);
    expect(visibleProducts().some((p) => p.id === ID)).toBe(true);
  });
});
