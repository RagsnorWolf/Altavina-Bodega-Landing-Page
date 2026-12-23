// ALTAVIÑA — QA de interacción v6: carrusel del hero (4 vinos), sección de
// íconos, arrastre del turntable, edición limitada, catálogo de 12 vinos,
// fichas con render, visor de Cota 1180, capa de movimiento, móvil 390 px y
// prefers-reduced-motion.
// Uso: node qa/interactions.mjs [http://127.0.0.1:4175]
// Requiere playwright-core y Chrome (CHROME_PATH opcional).
import { chromium } from "playwright-core";

const BASE = (process.argv[2] || "http://127.0.0.1:4175").replace(/\/?$/, "/");
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const log = (...a) => console.log(...a);
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: !!ok });
  log((ok ? "ok   " : "FAIL ") + name + (detail ? " | " + detail : ""));
};

const browser = await chromium.launch({ executablePath: CHROME, headless: true });

/* ── 1. escritorio: hero, arrastre, teclado, dots ─────────── */
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
const page = await ctx.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push("PAGEERR:" + String(e)));
page.on("console", (m) => { if (m.type() === "error") errs.push("CONSOLE:" + m.text()); });
page.on("requestfailed", (r) => errs.push("REQ:" + r.url() + "::" + r.failure()?.errorText));
page.on("response", (r) => { if (r.status() >= 400) errs.push("HTTP" + r.status() + ":" + r.url()); });
page.setDefaultTimeout(12000);

await page.goto(BASE + "index.html", { waitUntil: "load", timeout: 45000 });
await page
  .waitForFunction(
    () => {
      const p = parseFloat(document.querySelector(".hero__dot.is-active")?.style.getPropertyValue("--p") || "0");
      const dds = [...document.querySelectorAll(".hero__meta dd")].map((d) => d.textContent.replace(/\s+/g, " ").trim());
      return p > 0.26 && p < 0.9 && dds.join("|") === "1.180 m|84|12";
    },
    null,
    { timeout: 20000 },
  )
  .catch(() => {});
await page.waitForTimeout(200);
const hero = await page.evaluate(() => {
  const sc = document.querySelector("[data-hero-showcase]");
  return {
    dots: [...document.querySelectorAll("[data-hero-dot]")].map((d) => d.dataset.id),
    active: document.querySelector(".hero__dot.is-active")?.dataset.id,
    meta: [...document.querySelectorAll(".hero__meta dd")].map((d) => d.textContent.replace(/\s+/g, " ").trim()),
    imgs: [...document.querySelectorAll("[data-hero-img]")].map((i) => ({ id: i.dataset.id, ok: i.complete && i.naturalWidth > 0 })),
    showcase: sc ? [Math.round(sc.getBoundingClientRect().width), Math.round(sc.getBoundingClientRect().height)] : null,
    p: document.querySelector(".hero__dot.is-active")?.style.getPropertyValue("--p"),
  };
});
check("hero: 4 vinos destacados", hero.dots.length === 4, hero.dots.join(", "));
check("hero: arranca en Cima 1210", hero.active === "cima-1210");
check("hero: contadores 1.180 / 84 / 12", hero.meta.join("|") === "1.180 m|84|12", hero.meta.join(" | "));
check("hero: 4 renders cargados", hero.imgs.length === 4 && hero.imgs.every((i) => i.ok));
check("hero: autoplay avanza", parseFloat(hero.p) > 0, "p=" + hero.p);
check("hero: escenario visible", hero.showcase && hero.showcase[0] > 300 && hero.showcase[1] > 300, JSON.stringify(hero.showcase));

await page.click("[data-hero-next]");
await page.waitForTimeout(1100);
const afterNext = await page.evaluate(() => ({
  id: document.querySelector(".hero__dot.is-active")?.dataset.id,
  name: document.querySelector("[data-hero-name]")?.textContent,
  link: document.querySelector("[data-hero-link]")?.getAttribute("href"),
  justOne: [...document.querySelectorAll("[data-hero-img]")].filter((i) => i.classList.contains("is-active")).map((i) => i.dataset.id),
}));
check("hero: flecha siguiente → Pedernal", afterNext.id === "pedernal" && afterNext.justOne.join() === "pedernal", JSON.stringify(afterNext));

// arrastre del turntable (Cota 1180: tercer clic en dot desde el inicio)
await page.click('[data-hero-dot][data-id="cota-1180"]');
await page.waitForTimeout(600);
const box = await page.locator("[data-hero-showcase]").boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.down();
await page.mouse.move(box.x + box.width / 2 + 110, box.y + box.height / 2, { steps: 8 });
await page.waitForTimeout(450);
const drag = await page.evaluate(() => {
  const sc = document.querySelector("[data-hero-showcase]");
  const tt = document.querySelector("[data-hero-tt]");
  return {
    turning: sc.classList.contains("is-turning"),
    src: tt.getAttribute("src").split("/").pop(),
    ttOk: tt.complete && tt.naturalWidth > 0,
    ttOpacity: getComputedStyle(tt).opacity,
    bottleOpacity: getComputedStyle(document.querySelector(".hero__bottle.is-active")).opacity,
  };
});
await page.mouse.up();
check("hero: arrastre gira el turntable", drag.turning && drag.ttOk && drag.ttOpacity === "1" && drag.bottleOpacity === "0", JSON.stringify(drag));

await page.keyboard.press("ArrowRight");
await page.waitForTimeout(900);
const afterKey = await page.evaluate(() => document.querySelector(".hero__dot.is-active")?.dataset.id);
check("hero: teclado → vuelve a Cima 1210", afterKey === "cima-1210", afterKey);

await page.click('[data-hero-dot][data-id="noche-alta"]');
await page.waitForTimeout(500);
const afterDot = await page.evaluate(() => document.querySelector(".hero__dot.is-active")?.dataset.id);
check("hero: click en dot → Noche Alta", afterDot === "noche-alta", afterDot);

await page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 500) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 160));
  }
});
await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 12000 }).catch(() => {});
await page.waitForTimeout(400);
const brokenHome = await page.evaluate(() => [...document.images].filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.currentSrc || i.src));
check("home: sin imágenes rotas", brokenHome.length === 0, brokenHome.join(", "));

const edition = await page.evaluate(() => {
  const el = document.querySelector("#edicion-limitada");
  const img = el?.querySelector("img");
  return { ok: !!el && el.textContent.includes("Hormiga Negra"), imgOk: !!img && img.complete && img.naturalWidth > 0, w: img?.naturalWidth };
});
check("home: sección 04 Edición limitada", edition.ok && edition.imgOk, JSON.stringify(edition));

const iconos = await page.evaluate(() => {
  const cards = [...document.querySelectorAll("#iconos .icon-card")];
  return {
    n: cards.length,
    ids: cards.map((c) => c.querySelector("a[href^='vino-']")?.getAttribute("href")),
    imgs: cards.map((c) => c.querySelector("img")).map((i) => ({
      src: i?.currentSrc.split("/").pop(),
      ok: !!i && i.complete && i.naturalWidth > 0,
    })),
    bar: !!document.querySelector(".scroll-progress"),
    p: parseFloat(document.querySelector(".scroll-progress")?.style.getPropertyValue("--p") || "0"),
    marquee: getComputedStyle(document.querySelector(".marquee__track")).animationName,
    tilt: getComputedStyle(cards[0]).transform !== "none" || cards[0].hasAttribute("data-tilt"),
  };
});
check(
  "home: sección Los íconos con 3 renders de escena",
  iconos.n === 3 &&
    iconos.imgs.every((i) => i.ok && /-beauty\.webp$/.test(i.src || "")) &&
    iconos.ids.join(",") === "vino-cima-1210.html,vino-pedernal.html,vino-noche-alta.html",
  JSON.stringify(iconos),
);
check(
  "motion: barra de progreso, marquee y tilt activos",
  iconos.bar && iconos.p > 0.05 && iconos.marquee === "marquee-slide" && iconos.tilt,
  JSON.stringify({ bar: iconos.bar, p: iconos.p, marquee: iconos.marquee, tilt: iconos.tilt }),
);

/* ── 2. catálogo ──────────────────────────────────────────── */
await page.goto(BASE + "vinos.html", { waitUntil: "load", timeout: 45000 });
await page.waitForTimeout(800);
const cat = await page.evaluate(() => ({
  count: document.querySelector("[data-catalog-count]")?.textContent.replace(/\s+/g, " ").trim(),
  cards: document.querySelectorAll(".catalog-grid .wine-card").length,
  h1: document.querySelector("h1")?.textContent.replace(/\s+/g, " ").trim(),
  rendered: [...document.querySelectorAll(".catalog-grid .bottle--render")].map((i) => ({ src: i.currentSrc.split("/").pop(), ok: i.complete && i.naturalWidth > 0 })),
}));
check("catálogo: 12 vinos", cat.cards === 12 && /12/.test(cat.count || ""), JSON.stringify({ count: cat.count, h1: cat.h1 }));
check("catálogo: 6 tarjetas con render", cat.rendered.length === 6 && cat.rendered.every((i) => i.ok), cat.rendered.map((i) => i.src).join(", "));

/* ── 3. fichas ────────────────────────────────────────────── */
const rendered = ["cima-1210", "pedernal", "noche-alta", "hormiga-negra", "cota-1180", "altavina-malbec"];
for (const id of rendered) {
  await page.goto(BASE + `vino-${id}.html`, { waitUntil: "load", timeout: 45000 });
  await page.waitForTimeout(800);
  const info = await page.evaluate(() => {
    const hero = document.querySelector(".wine-media__stage img");
    const beauty = document.querySelector(".wine-render img");
    return {
      hero: !!hero && hero.complete && hero.naturalWidth > 0,
      heroSrc: hero?.currentSrc.split("/").pop(),
      beauty: !!beauty && beauty.complete && beauty.naturalWidth > 0,
      beautySrc: beauty?.currentSrc.split("/").pop(),
      viewerBtn: !!document.querySelector("[data-open-render]"),
      viewer: !!document.querySelector("[data-viewer]"),
    };
  });
  const wantsViewer = id === "cota-1180";
  check(`ficha ${id}: render hero + beauty`, info.hero && info.beauty, `${info.heroSrc} / ${info.beautySrc}`);
  check(`ficha ${id}: visor ${wantsViewer ? "presente" : "ausente"}`, info.viewer === wantsViewer && info.viewerBtn === wantsViewer);
}

await page.goto(BASE + "vino-blanco-de-altura.html", { waitUntil: "load", timeout: 45000 });
await page.waitForTimeout(600);
const plain = await page.evaluate(() => ({
  bottle: !!document.querySelector(".wine-media__stage img")?.complete && document.querySelector(".wine-media__stage img")?.naturalWidth > 0,
  bottleSrc: document.querySelector(".wine-media__stage img")?.currentSrc.split("/").pop(),
  beauty: !!document.querySelector(".wine-render img"),
  viewerBtn: !!document.querySelector("[data-open-render]"),
}));
check("ficha sin render (Blanco de Altura): botella WebP y sin visor", plain.bottle && !plain.beauty && !plain.viewerBtn, JSON.stringify(plain));

// visor de Cota 1180
await page.goto(BASE + "vino-cota-1180.html", { waitUntil: "load", timeout: 45000 });
await page.waitForTimeout(500);
await page.locator("[data-open-render]").first().click();
await page.waitForTimeout(900);
const viewer = await page.evaluate(() => {
  const v = document.querySelector("[data-viewer]");
  const img = document.querySelector("[data-viewer-frame]");
  return { open: v && !v.hidden, frame: img?.currentSrc.split("/").pop(), ok: !!img && img.complete && img.naturalWidth > 0 };
});
// el visor abre en frame-05 y hace un vaivén de 1,5 s (05 → 08 → 05)
await page.waitForTimeout(1100);
const viewerSettled = await page.evaluate(() => document.querySelector("[data-viewer-frame]")?.currentSrc.split("/").pop());
await page.keyboard.press("Escape");
await page.waitForTimeout(250);
const viewerClosed = await page.evaluate(() => document.querySelector("[data-viewer]")?.hidden);
check(
  "visor Cota 1180: abre, vaivén 05→08→05 y cierra con Escape",
  viewer.open && viewer.ok && /frame-0[5-8]\.webp$/.test(viewer.frame || "") && /frame-05\.webp$/.test(viewerSettled || "") && viewerClosed === true,
  JSON.stringify({ ...viewer, settled: viewerSettled, closed: viewerClosed }),
);

/* ── 4. móvil 390 px ──────────────────────────────────────── */
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(BASE + "index.html", { waitUntil: "load", timeout: 45000 });
await page.waitForTimeout(2200);
const mob = await page.evaluate(() => {
  const h = document.querySelector("[data-hero]");
  const sc = document.querySelector("[data-hero-showcase]");
  const s = sc?.getBoundingClientRect();
  return {
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    active: document.querySelector(".hero__dot.is-active")?.dataset.id,
    heroW: Math.round(h?.getBoundingClientRect().width || 0),
    showcase: s ? [Math.round(s.width), Math.round(s.height)] : null,
    stageH: Math.round(document.querySelector(".hero__stage")?.getBoundingClientRect().height || 0),
  };
});
check("móvil 390: sin overflow horizontal", mob.sw <= mob.cw, `${mob.sw} <= ${mob.cw}`);
check("móvil 390: hero y escenario visibles", mob.active === "cima-1210" && mob.showcase && mob.showcase[0] > 100 && mob.showcase[1] > 100, JSON.stringify(mob));

const ignore = /favicon|ERR_ABORTED|googleapis/;
const bad = errs.filter((e) => !ignore.test(e));
check("consola y red limpias (escritorio + móvil)", bad.length === 0, bad.slice(0, 5).join(" | "));
await ctx.close();

/* ── 5. prefers-reduced-motion ────────────────────────────── */
const rmCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
const rm = await rmCtx.newPage();
await rm.goto(BASE + "index.html", { waitUntil: "load", timeout: 45000 });
await rm.waitForTimeout(1600);
const reduced = await rm.evaluate(() => {
  const dot = document.querySelector(".hero__dot.is-active");
  return {
    active: dot?.dataset.id,
    p: dot?.style.getPropertyValue("--p") || "",
    ring: getComputedStyle(document.querySelector(".hero__ring")).animationName,
    wrap: getComputedStyle(document.querySelector(".hero__bottle-wrap")).animationName,
    meta: [...document.querySelectorAll(".hero__meta dd")].map((d) => d.textContent.replace(/\s+/g, " ").trim()),
    bar: getComputedStyle(document.querySelector(".scroll-progress")).display,
    marquee: getComputedStyle(document.querySelector(".marquee__track")).animationName,
  };
});
check(
  "reduced-motion: hero estático, meta final y motion apagado",
  reduced.active === "cima-1210" &&
    reduced.p === "" &&
    reduced.ring === "none" &&
    reduced.wrap === "none" &&
    reduced.meta.join("|") === "1.180 m|84|12" &&
    reduced.bar === "none" &&
    reduced.marquee === "none",
  JSON.stringify(reduced),
);
await rmCtx.close();

await browser.close();
const failed = results.filter((r) => !r.ok);
log("CHECKS", results.length, "FAIL", failed.length);
process.exitCode = failed.length ? 1 : 0;
