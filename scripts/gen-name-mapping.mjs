// One-off: build a client-facing CSV mapping each product code to its product,
// with a live link, a blank column for the client to supply the real name, and
// the current spec attributes (metal, purity, gross weight, main stone, stone
// weight, clarity, sizes) pre-filled so the client can verify or correct them.
import fs from "node:fs";

const src = fs.readFileSync("src/data/products.ts", "utf8");

const catLabel = {
  rings: "Rings",
  earrings: "Earrings",
  necklaces: "Necklaces",
  bangles: "Bangles",
  pendants: "Pendants",
  bracelets: "Bracelets",
  chains: "Chains",
  brooches: "Brooches",
  bridal: "Bridal",
  mangalsutra: "Mangalsutra",
};

// Resolve the named size arrays declared at the top of products.ts
// (e.g. `const indianSizes = ["4", "5", ...]`) so `sizes: indianSizes`
// references can be expanded into an actual list.
const sizeConsts = {};
for (const m of src.matchAll(/^const (\w+) = (\[[^\]]*\]);/gm)) {
  const [, name, arr] = m;
  if (/sizes|lengths/i.test(name)) {
    // Match whole string literals so inch-mark values like '16"' survive.
    sizeConsts[name] = [...arr.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map(
      (x) => x[1] ?? x[2],
    );
  }
}

const body = src.slice(src.indexOf("export const PRODUCTS"));

// Slice the file into one text block per product, anchored on each `id:`.
const idRe = /\n\s*id:\s*"([^"]+)",/g;
const anchors = [...body.matchAll(idRe)];

const field = (block, key) => {
  const m = block.match(new RegExp(`${key}:\\s*"([^"]*)"`));
  return m ? m[1] : "";
};

// Parse a product's `specs: [{ label, value }, ...]` into an ordered list.
function parseSpecs(block) {
  const start = block.indexOf("specs:");
  if (start === -1) return [];
  const slice = block.slice(start, block.indexOf("]", start) + 1);
  return [...slice.matchAll(/label:\s*"([^"]*)",\s*value:\s*"([^"]*)"/g)].map((m) => ({
    label: m[1],
    value: m[2],
  }));
}

const specGet = (specs, label) =>
  specs.find((s) => s.label.toLowerCase() === label.toLowerCase())?.value || "";

// Ranked labels used to pick the piece's headline gemstone.
const STONE_LABELS = [
  "centre stone",
  "centre stones",
  "stone",
  "stones",
  "diamond",
  "diamonds",
  "polki",
  "ruby",
  "rubies",
  "emerald",
  "emeralds",
  "sapphire",
  "sapphires",
  "pearl",
  "pearls",
];

const caratOf = (v) => {
  const m = v.match(/([\d.]+)\s*ct(\s*tw)?/i);
  return m ? m[0].replace(/\s+/g, " ").trim() : "";
};
const stripCarat = (v) =>
  v
    .replace(/,?\s*[\d.]+\s*ct(\s*tw)?\.?/i, "")
    .replace(/\s{2,}/g, " ")
    .trim();

function deriveSpecs(block, meta) {
  const specs = parseSpecs(block);
  const metaParts = meta.split("·").map((s) => s.trim());

  const metal = specGet(specs, "Metal") || metaParts[0] || "";
  const purityM = metal.match(/(\d{2})\s*K/i);
  const purity = purityM
    ? `${purityM[1]}K`
    : /platinum/i.test(metal)
      ? "Platinum"
      : /silver/i.test(metal)
        ? "Sterling Silver"
        : "";

  const weightM = block.match(/weightGrams:\s*([\d.]+)/);
  const grossWeight = weightM ? `${weightM[1]} g` : specGet(specs, "Weight");

  // Headline stone: the highest-ranked stone spec present, name only.
  let mainStoneSpec = null;
  let best = Infinity;
  for (const s of specs) {
    const rank = STONE_LABELS.indexOf(s.label.toLowerCase());
    if (rank !== -1 && rank < best) {
      best = rank;
      mainStoneSpec = s;
    }
  }
  // Fall back to the meta descriptor only when it actually names a gemstone —
  // otherwise gold-only pieces (chains, kadhas, temple/motif work) would get a
  // craft term wrongly parked in the "main stone" column.
  const STONE_WORDS =
    /diamond|emerald|ruby|rubies|sapphire|pearl|polki|kundan|navratna|sacred stones|solitaire|gemstone|\bct\b/i;
  const mainStone = mainStoneSpec
    ? stripCarat(mainStoneSpec.value)
    : STONE_WORDS.test(metaParts[1] || "")
      ? metaParts[1]
      : "";

  // Stone weight: carat from the headline stone, else any spec, else "Total carats".
  let stoneWeight = mainStoneSpec ? caratOf(mainStoneSpec.value) : "";
  if (!stoneWeight) {
    for (const s of specs) {
      const c = caratOf(s.value);
      if (c) {
        stoneWeight = c;
        break;
      }
    }
  }
  if (!stoneWeight) {
    const total = specGet(specs, "Total carats");
    if (total) stoneWeight = /ct/i.test(total) ? total : `${total} ct`;
  }

  const clarity = specGet(specs, "Clarity");

  const sizeRefM = block.match(/sizes:\s*(\w+)/);
  const sizes = sizeRefM && sizeConsts[sizeRefM[1]] ? sizeConsts[sizeRefM[1]].join(" · ") : "";

  return { metal, purity, grossWeight, mainStone, stoneWeight, clarity, sizes };
}

const rows = [];
for (let i = 0; i < anchors.length; i++) {
  const start = anchors[i].index;
  const end = i + 1 < anchors.length ? anchors[i + 1].index : body.length;
  const block = body.slice(start, end);

  const id = anchors[i][1];
  const sku = field(block, "sku");
  const name = field(block, "name");
  const category = field(block, "category");
  const collection = field(block, "collection");
  const meta = field(block, "meta");
  const priceM = block.match(/price:\s*(\d+)/);

  rows.push({
    code: sku.replace(/^HON-/, ""), // e.g. RNG-001
    name,
    category: catLabel[category] || category,
    collection,
    meta,
    price: priceM ? priceM[1] : "",
    url: "https://houseofnihira.com/shop/" + id,
    ...deriveSpecs(block, meta),
  });
}

const esc = (v) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

const headers = [
  "Code",
  "Placeholder Name (on site)",
  "Category",
  "Collection",
  "Description",
  "Price (INR)",
  "View on site",
  "Metal",
  "Purity",
  "Gross Weight",
  "Main Stone",
  "Stone Weight",
  "Clarity",
  "Sizes",
  "REAL NAME (please fill in)",
  "Notes",
];

const lines = [headers.map(esc).join(",")];
for (const r of rows) {
  lines.push(
    [
      r.code,
      r.name,
      r.category,
      r.collection,
      r.meta,
      r.price,
      r.url,
      r.metal,
      r.purity,
      r.grossWeight,
      r.mainStone,
      r.stoneWeight,
      r.clarity,
      r.sizes,
      "",
      "",
    ]
      .map(esc)
      .join(","),
  );
}

fs.writeFileSync("product-name-mapping.csv", lines.join("\r\n") + "\r\n");
console.log("Rows written:", rows.length);
console.log("Categories:", [...new Set(rows.map((r) => r.category))].join(", "));
