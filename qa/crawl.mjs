// ALTAVIÑA — crawl de las 27 páginas: título, h1, imágenes rotas, overflow
// horizontal, errores de consola y respuestas HTTP >= 400.
// Uso: node qa/crawl.mjs [http://127.0.0.1:4175]
// Requiere playwright-core y Chrome (CHROME_PATH opcional).
import { chromium } from "playwright-core";
import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = (process.argv[2] || "http://127.0.0.1:4175").replace(/\/?$/, "/");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const files = readdirSync(ROOT).filter((f) => f.endsWith(".html")).sort();

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const results = [];

for (const f of files) {
  const errs = [];
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errs.push("PAGEERR:" + String(e).slice(0, 160)));
  p.on("console", (m) => { if (m.type() === "error") errs.push("CONSOLE:" + m.text().slice(0, 160)); });
  p.on("response", (r) => { if (r.status() >= 400) errs.push("HTTP" + r.status() + ":" + r.url().split("/").pop()); });
  await p.goto(BASE + f, { waitUntil: "load", timeout: 45000 }).catch((e) => errs.push("NAV:" + e.message.slice(0, 80)));
  await p.waitForTimeout(450);
  await p.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 900) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    await new Promise((r) => setTimeout(r, 350));
  }).catch(() => {});
  const info = await p.evaluate(() => {
    const h1 = document.querySelector("h1")?.textContent.replace(/\s+/g, " ").trim() || "";
    const broken = [...document.images]
      .filter((i) => i.complete && i.naturalWidth === 0)
      .map((i) => (i.currentSrc || i.src).split("/").slice(-2).join("/"));
    const odd = (document.body.innerText.match(/\w\?\w/g) || []).slice(0, 3);
    return {
      t: document.title,
      h1: h1.slice(0, 60),
      broken,
      odd,
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
      canonical: document.querySelector('link[rel="canonical"]')?.href || "",
    };
  });
  const bad = errs.filter((e) => !/favicon|ERR_ABORTED/.test(e));
  results.push({ f, ...info, bad });
  await p.close();
}

let fails = 0;
for (const r of results) {
  const flags = [];
  if (r.bad.length) flags.push("ERR:" + r.bad.join("|"));
  if (r.broken.length) flags.push("BROKEN:" + r.broken.join(","));
  if (r.odd.length) flags.push("ODD:" + r.odd.join(","));
  if (r.sw > r.cw) flags.push(`OVERFLOW:${r.sw}>${r.cw}`);
  if (flags.length) fails++;
  console.log((flags.length ? "FAIL " : "ok   ") + r.f + " | " + r.h1 + (flags.length ? " | " + flags.join(" ; ") : ""));
}
console.log("TOTAL", results.length, "FAIL", fails);
await browser.close();
process.exitCode = fails ? 1 : 0;
