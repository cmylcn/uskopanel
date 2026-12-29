import fs from "node:fs";
import path from "node:path";

const SOURCE_URL = "https://enucuzgb.com/";
const OUT_FILE = path.resolve("public/gb-prices.json");

function loadPrev() {
  try {
    return JSON.parse(fs.readFileSync(OUT_FILE, "utf8"));
  } catch {
    return { updatedAt: null, items: [] };
  }
}

function cleanText(s = "") {
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function parseNum(s = "") {
  const n = parseFloat(s.replace(/[^\d,.-]/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function parseRows(html) {
  const rows = [];
  const trMatches = html.match(/<tr[\s\S]*?<\/tr>/gi) || [];
  for (const tr of trMatches) {
    const cells = [...tr.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => cleanText(m[1]));
    if (cells.length < 3) continue;
    const server = cells[0];
    const buy = parseNum(cells[1]);
    const sell = parseNum(cells[2]);
    if (server && buy && sell) {
      rows.push({ server, buy, sell, site: "enucuzgb" });
    }
  }
  return rows;
}

const prev = loadPrev();

try {
  const res = await fetch(SOURCE_URL, {
    headers: {
      "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      "accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "accept-language": "tr-TR,tr;q=0.9,en;q=0.8"
    }
  });

  const html = await res.text();
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? cleanText(titleMatch[1]) : "(title yok)";
  const hasCf = /cf-browser-verification|challenge-platform|__cf_chl|cloudflare/i.test(html);
  const nextDataMatch = html.match(/<script[^>]*id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i);

  console.log(`HTTP=${res.status} len=${html.length} title="${title}" cf=${hasCf} nextData=${Boolean(nextDataMatch)}`);

  const items = parseRows(html);
  if (!items.length) {
    console.warn("Bos veri geldi, eski gb-prices.json korundu.");
    console.warn("Snippet:", cleanText(html).slice(0, 350));
    process.exit(0);
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(
    OUT_FILE,
    JSON.stringify({ updatedAt: new Date().toISOString(), source: SOURCE_URL, items }, null, 2)
  );
  console.log(`Guncellendi: ${items.length} sunucu`);
} catch (err) {
  console.error("Cekim hatasi, eski cache korundu:", err.message);
  process.exit(0);
}
