import { describe, expect, it } from "vitest";
import { META_DESCRIPTION_MAX, metaDescription, pageHead, productMetaDescription } from "./JsonLd";

describe("metaDescription", () => {
  it("leaves short text alone, apart from tidying whitespace", () => {
    expect(metaDescription("  Fine   jewellery,\nhandcrafted. ")).toBe(
      "Fine jewellery, handcrafted.",
    );
  });

  it("cuts long text at a word boundary with an ellipsis", () => {
    const long = "word ".repeat(60);
    const out = metaDescription(long);
    expect(out.length).toBeLessThanOrEqual(META_DESCRIPTION_MAX);
    expect(out.endsWith("word…")).toBe(true);
  });

  it("drops trailing punctuation before the ellipsis", () => {
    const text = "a".repeat(150) + ", and then a long tail of words";
    expect(metaDescription(text)).not.toMatch(/,…$/);
  });
});

describe("productMetaDescription", () => {
  it("uses the product's own description when it has one", () => {
    expect(productMetaDescription({ name: "Ring", description: "A lovely ring." })).toBe(
      "A lovely ring.",
    );
  });

  it("builds one from name, materials and collection when empty", () => {
    const out = productMetaDescription({
      name: "Ruby Blossom Brooch",
      description: "",
      meta: "22K Gold · Burmese Ruby",
      collection: "Heritage",
    });
    expect(out).toContain("Ruby Blossom Brooch by House of Nihira");
    expect(out).toContain("22K Gold · Burmese Ruby");
    expect(out).toContain("Heritage collection");
    expect(out.length).toBeLessThanOrEqual(META_DESCRIPTION_MAX);
  });
});

describe("pageHead", () => {
  it("shortens long descriptions and sets a canonical link", () => {
    const head = pageHead({ title: "T", description: "x ".repeat(200), path: "/journal/a" });
    const desc = head.meta.find((m) => "name" in m && m.name === "description");
    expect((desc as { content: string }).content.length).toBeLessThanOrEqual(META_DESCRIPTION_MAX);
    expect(head.links).toEqual([{ rel: "canonical", href: "https://houseofnihira.com/journal/a" }]);
  });
});
