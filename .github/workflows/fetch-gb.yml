import fs from "node:fs";
import path from "node:path";

const SOURCES = [
  { name: "bynogame", url: "https://www.bynogame.com/tr/oyunlar/knight-online/gold-bar" },
  { name: "oyuneks", url: "https://oyuneks.com/knight-online-world/goldbar" },
  { name: "kopazar", url: "https://www.kopazar.com/knight-online-gold-bar" },
  { name: "klasgame", url: "https://www.klasgame.com/knight-online/gold-bar" },
  { name: "itemsatis", url: "https://www.itemsatis.com/knight-online-gold-bar.html" }
];

const OUT_FILE = path.resolve("public/gb-prices.json");

function cleanText(s = "") {
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

for (const src of SOURCES) {
  try {
    const res = await fetch(src.url, {
      headers: {
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "accept-language": "tr-TR,tr;q=0.9,en;q=0.8"
      }
    });
    const html = await res.text();
    const title = cleanText((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]) || "");
    const cf = /cf-browser-verification|challenge-platform|__cf_chl|just a moment|cloudflare/i.test(html);
    const hasServerName = /agartha|pandora|zero|felis|destan|oreads|minark|dryads/i.test(html);
    console.log(`${src.name}: HTTP=${res.status} len=${html.length} cf=${cf} hasServer=${hasServerName} title="${title.slice(0, 50)}"`);
  } catch (err) {
    console.log(`${src.name}: ERR=${err.message}`);
  }
}
