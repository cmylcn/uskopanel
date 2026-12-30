import fs from "node:fs/promises";

const URL = "https://romaelit.com/members/api/gb_fiyat.php";
const NEW_SERVERS = new Set(["Atlas", "Oracle", "Luna", "Carnac"]);

const to100M = (val, isNew) => {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (!isNew) return n;
  if (n < 30) return +(n * 100).toFixed(2);
  if (n < 300) return +(n * 10).toFixed(2);
  return n;
};

const res = await fetch(URL, {
  headers: {
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "accept": "application/json, text/plain, */*",
    "accept-language": "tr-TR,tr;q=0.9,en-US;q=0.8",
    "cache-control": "no-cache",
    "referer": "https://romaelit.com/gb-fiyatlari.html"
  }
});
if (!res.ok) throw new Error(`HTTP ${res.status}`);

const raw = await res.json();
const servers = {};

for (const [name, data] of Object.entries(raw.servers || {})) {
  const isNew = NEW_SERVERS.has(name);

  const offers = (data.offers || []).map((o) => ({
    site: o.site,
    label: o.label,
    buy: to100M(o.buy, isNew),
    sell: to100M(o.sell, isNew),
    stale: Boolean(o.stale)
  }));

  const buyPrice = data.cheapestBuy?.price ?? null;
  const sellPrice = data.bestSell?.price ?? null;

  servers[name] = {
    unit: "1 GB (100M)",
    cheapestBuy: buyPrice == null ? null : { ...data.cheapestBuy, price: to100M(buyPrice, isNew) },
    bestSell: sellPrice == null ? null : { ...data.bestSell, price: to100M(sellPrice, isNew) },
    offers
  };
}

const out = {
  updatedAt: raw.updatedAt || new Date().toISOString(),
  syncedAt: new Date().toISOString(),
  servers
};

await fs.mkdir("public", { recursive: true });
await fs.writeFile("public/prices.json", JSON.stringify(out, null, 2) + "\n");
console.log("OK:", Object.keys(servers).length, "sunucu (100M)");
