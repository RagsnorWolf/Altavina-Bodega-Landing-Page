#!/usr/bin/env node
// ALTAVIÑA — generador estático v2. Uso: node tools/build.mjs (desde altavina/)
// Renderiza 20 páginas desde datos + partes, concatena el CSS y escribe
// sitemap/robots. Sin dependencias externas.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WINES } from "../assets/js/data/wines.js";
import { ARTICLES } from "../assets/js/data/journal.js";
import { PAGES } from "../assets/js/data/site.js";
import { home, vinos, winePage, bodega, cava, maridajes } from "./pages-core.mjs";
import { experiencias, club, tienda, comparar, contacto, legal, notFound } from "./pages-more.mjs";
import { vinedos, diario, articlePage } from "./pages-editorial.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const p = (...parts) => path.join(ROOT, ...parts);
const SITE = "https://altavina.vercel.app";

/* ── bundle CSS ───────────────────────────────────────────── */

const CSS_ORDER = ["fonts.css", "tokens.css", "base.css", "layout.css", "components.css", "pages.css", "motion.css", "chrome.css"];
const css = CSS_ORDER.map((file) => `/* ── ${file} ─────────────────────────────── */\n` + readFileSync(p("assets/css", file), "utf8")).join("\n");
mkdirSync(p("assets/css"), { recursive: true });
writeFileSync(p("assets/css/site.css"), `/* ALTAVIÑA — bundle generado por tools/build.mjs. No editar a mano. */\n${css}`);

/* ── páginas ──────────────────────────────────────────────── */

const rendered = new Map();
rendered.set("index.html", home());
rendered.set("vinos.html", vinos());
WINES.forEach((wine) => rendered.set(`vino-${wine.id}.html`, winePage(wine)));
rendered.set("bodega.html", bodega());
rendered.set("vinedos.html", vinedos());
rendered.set("diario.html", diario());
ARTICLES.forEach((article) => rendered.set(article.href, articlePage(article)));
rendered.set("cava.html", cava());
rendered.set("maridajes.html", maridajes());
rendered.set("experiencias.html", experiencias());
rendered.set("club.html", club());
rendered.set("tienda.html", tienda());
rendered.set("comparar.html", comparar());
rendered.set("contacto.html", contacto());
rendered.set("legal.html", legal());
rendered.set("404.html", notFound());

/* ── sitemap + robots ─────────────────────────────────────── */

const today = new Date().toISOString().slice(0, 10);
const extra = [
  ["cava.html", "0.5"],
  ["maridajes.html", "0.6"],
  ["comparar.html", "0.5"],
  ["vinedos.html", "0.8"],
  ["diario.html", "0.8"],
  ...ARTICLES.map((a) => [a.href, "0.6"]),
];
const urls = [
  ...PAGES.map((pg) => [pg.href, pg.href === "index.html" ? "1.0" : "0.7"]),
  ...extra,
  ...WINES.map((w) => [`vino-${w.id}.html`, "0.7"]),
];
const seen = new Set();
const sitemap = urls
  .filter(([file]) => (seen.has(file) ? false : seen.add(file)))
  .map(([file, prio]) => `  <url><loc>${SITE}/${file}</loc><lastmod>${today}</lastmod><priority>${prio}</priority></url>`)
  .join("\n");

writeFileSync(
  p("sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap}\n</urlset>\n`
);
writeFileSync(p("robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

/* ── escritura ────────────────────────────────────────────── */

let bytes = 0;
for (const [file, html] of rendered) {
  writeFileSync(p(file), html);
  bytes += Buffer.byteLength(html);
}

const cssSize = readFileSync(p("assets/css/site.css")).length;
console.log(
  `build v2: ${rendered.size} páginas · ${(bytes / 1024).toFixed(0)} KB html · ${(cssSize / 1024).toFixed(0)} KB css · sitemap.xml (${seen.size} urls) · robots.txt`
);
