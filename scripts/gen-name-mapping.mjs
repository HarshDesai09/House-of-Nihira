// One-off: build a client-facing CSV mapping each product code to its product,
// with a live link and a blank column for the client to supply the real name.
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

const body = src.slice(src.indexOf("export const PRODUCTS"));

const re =
  /id:\s*"([^"]+)",\s*\n\s*sku:\s*"([^"]+)",\s*\n\s*name:\s*"([^"]+)",\s*\n\s*category:\s*"([^"]+)",\s*\n\s*collection:\s*"([^"]+)",\s*\n\s*meta:\s*"([^"]+)",\s*\n\s*price:\s*(\d+)/g;

const rows = [];
let m;
while ((m = re.exec(body))) {
  const [, id, sku, name, category, collection, meta, price] = m;
  rows.push({
    code: sku.replace(/^HON-/, ""), // e.g. RNG-001
    name,
    category: catLabel[category] || category,
    collection,
    meta,
    price,
    url: "https://houseofnihira.com/shop/" + id,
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
  "REAL NAME (please fill in)",
  "Notes",
];

const lines = [headers.map(esc).join(",")];
for (const r of rows) {
  lines.push(
    [r.code, r.name, r.category, r.collection, r.meta, r.price, r.url, "", ""].map(esc).join(","),
  );
}

fs.writeFileSync("product-name-mapping.csv", lines.join("\r\n") + "\r\n");
console.log("Rows written:", rows.length);
console.log("Categories:", [...new Set(rows.map((r) => r.category))].join(", "));
