import fs from "node:fs";
import path from "node:path";

const FEED_URL = process.env.GB_FEED_URL;
const OUT_FILE = path.resolve("public/gb-prices.json");

if (!FEED_URL) {
  console.warn("GB_FEED_URL tanimli degil, mevcut gb-prices.json korundu.");
  process.exit(0);
}

const res = await fetch(FEED_URL, { headers: { accept: "application/json" } });
if (!res.ok) {
  throw new Error(`Feed hatasi: HTTP ${res.status}`);
}

const data = await res.json();
const items = Array.isArray(data?.items) ? data.items : [];

if (!items.length) {
  console.warn("Feed bos dondu, mevcut gb-prices.json korundu.");
  process.exit(0);
}

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(
  OUT_FILE,
  JSON.stringify(
    {
      updatedAt: data.updatedAt || new Date().toISOString(),
      source: data.source || "relay",
      items
    },
    null,
    2
  )
);

console.log(`Guncellendi: ${items.length} satir`);
