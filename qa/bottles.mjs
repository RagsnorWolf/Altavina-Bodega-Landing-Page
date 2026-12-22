// Genera los PNG de botella (2x, fondo transparente) desde bottleSvg para
// convertirlos a WebP con tools/bottles_webp.py → assets/img/bottles/.
// Uso: node qa/bottles.mjs [http://127.0.0.1:4175]  &&  python tools/bottles_webp.py
// Requiere playwright-core, Chrome y el servidor local levantado (fuentes del sitio cargadas).
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = (process.argv[2] || "http://127.0.0.1:4175").replace(/\/?$/, "/");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "assets", "img", "bottles");
fs.mkdirSync(OUT, { recursive: true });

const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 400, height: 1200 }, deviceScaleFactor: 2 });
await page.goto(BASE + "legal.html", { waitUntil: "domcontentloaded" });
const svgs = await page.evaluate(async () => {
  await document.fonts.ready;
  const m = await import("../assets/js/data/wines.js");
  return m.WINES.map((w) => ({ id: w.id, svg: m.bottleSvg(w, { decorative: true }) }));
});
for (const { id, svg } of svgs) {
  await page.evaluate((markup) => {
    // html/body del sitio pintan fondo: forzar transparente para que
    // omitBackground deje alfa real alrededor de la botella.
    document.documentElement.style.setProperty("background", "transparent", "important");
    document.body.style.setProperty("background", "transparent", "important");
    document.body.style.setProperty("margin", "0", "important");
    document.body.innerHTML = `<div id="shot" style="width:160px;height:520px;background:transparent">${markup}</div>`;
    const s = document.querySelector("#shot svg");
    s.style.width = "160px";
    s.style.height = "520px";
    s.style.display = "block";
  }, svg);
  const buf = await page.locator("#shot").screenshot({ omitBackground: true });
  fs.writeFileSync(path.join(OUT, `${id}.png`), buf);
  console.log(id, buf.length, "B png");
}
await browser.close();
console.log("PNG en", OUT, "→ correr python tools/bottles_webp.py y borrar los PNG de esa carpeta");
