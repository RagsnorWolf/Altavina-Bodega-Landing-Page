// ALTAVIÑA — coherencia entre la CSP de vercel.json y el HTML generado.
// Comprueba que cada <script> ejecutable inline de las 30 páginas esté
// autorizado por su hash sha256 en script-src, y que no haya handlers on*.
// Uso: node qa/csp.mjs
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const conf = JSON.parse(readFileSync(path.join(ROOT, "vercel.json"), "utf8"));
const csp = conf.headers
  .flatMap((h) => h.headers)
  .find((h) => h.key === "Content-Security-Policy")?.value || "";
const scriptSrc = csp.split(";").map((s) => s.trim()).find((s) => s.startsWith("script-src")) || "";
const allowed = new Set([...scriptSrc.matchAll(/'sha256-([^']+)'/g)].map((m) => m[1]));
const files = readdirSync(ROOT).filter((f) => f.endsWith(".html")).sort();

let pages = 0;
let inline = 0;
let fails = 0;
const seen = new Map();

for (const f of files) {
  pages++;
  const html = readFileSync(path.join(ROOT, f), "utf8");
  const re = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[1];
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1] || "text/javascript";
    if (!/^(text\/javascript|application\/javascript|module)$/i.test(type)) continue;
    inline++;
    const hash = createHash("sha256").update(m[2], "utf8").digest("base64");
    seen.set(hash, (seen.get(hash) || 0) + 1);
    if (!allowed.has(hash)) {
      fails++;
      console.log(`FAIL ${f}: script inline sin hash autorizado (sha256-${hash})`);
    }
  }
  if (/<[a-z][^>]*\son[a-z]+\s*=\s*["']/i.test(html)) {
    fails++;
    console.log(`FAIL ${f}: handler on* inline (la CSP no lo permite)`);
  }
}

console.log(`páginas ${pages} · scripts inline ejecutables ${inline} · hashes distintos ${seen.size}`);
for (const [h, n] of seen) console.log(`  ${allowed.has(h) ? "ok  " : "FAIL"} sha256-${h} (${n})`);
for (const h of allowed) if (!seen.has(h)) console.log(`  aviso: hash en CSP sin uso en el HTML (sha256-${h})`);
console.log("CSP", fails ? `FAIL ${fails}` : "ok");
process.exitCode = fails ? 1 : 0;
