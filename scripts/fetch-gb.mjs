import fs from "node:fs";
import path from "node:path";

const SOURCE_URL = "https://ucuzagb.com/";
const OUT_FILE = path.resolve("public/gb-prices.json");

function cleanText(s = "") {
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function parseNum(s = "") {
  const cleaned = s
    .replace(/TL|₺/gi, "")
    .replace(/\s+/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function extractTableRows(html) {
  const rows = [];
  const trMatches = html.match(/<tr[\s\S]*?<\/tr>/gi) || [];
  for (const tr of trMatches) {
    const cells = [...tr.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => cleanText(m[1]));
    if (cells.length >= 3) {
      rows.push({ cells });
    }
  }
  return rows;
}

const res = await fetch(SOURCE_URL, {
  redirect: "follow",
  headers: {
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "accept-language": "tr-TR,tr;q=0.9,en;q=0.8"
  }
});

const html = await res.text();
const title = cleanText((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]) || "");
const cf = /cf-browser-verification|challenge-platform|__cf_chl|just a moment|attention required! \| cloudflare/i.test(html);
const hasServer = /agartha|pandora|zero|felis|destan|oreads|minark|dryads/i.test(html);
const tableRows = extractTableRows(html);
const scriptSrcs = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((m) => m[1]);

console.log(
  `ucuzagb: finalUrl=${res.url} HTTP=${res.status} len=${html.length} cf=${cf} hasServer=${hasServer} tr=${tableRows.length} title="${title.slice(0, 70)}"`
);
console.log("sampleRows:", JSON.stringify(tableRows.slice(0, 5)));
console.log("scripts:", JSON.stringify(scriptSrcs.slice(0, 8)));

if (res.ok && !cf && tableRows.length > 0) {
  const items = tableRows
    .map(({ cells }) => ({
      server: cells[0],
      buy: parseNum(cells[1]),
      sell: parseNum(cells[2]),
      site: "ucuzagb"
    }))
    .filter((x) => x.server && (x.buy || x.sell));

  if (items.length > 0) {
    fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
    fs.writeFileSync(
      OUT_FILE,
      JSON.stringify({ updatedAt: new Date().toISOString(), source: res.url, items }, null, 2)
    );
    console.log(`Kaydedildi: ${items.length} satir`);
  }
}
