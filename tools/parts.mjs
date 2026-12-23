// ALTAVIÑA — piezas compartidas del generador. Nada de copy de página acá:
// sólo estructura, cabecera, pie y capas que se repiten.

import { bottleImg, price, TYPE_LABEL } from "../assets/js/data/wines.js";
import { SITE, NAV, MENU, PAGES } from "../assets/js/data/site.js";
import { PHOTOS } from "../assets/js/data/photos.js";
import { PHOTO_CREDITS } from "../assets/js/data/credits.js";

export const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const money = (v) => "$" + new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(v);

const icon = {
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>`,
  bag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5.5 8.5h13l-1 11.5h-11z"/><path d="M9 8.5V6.8a3 3 0 0 1 6 0v1.7"/></svg>`,
  arrow: `<span aria-hidden="true">→</span>`,
  arrowBack: `<span aria-hidden="true">←</span>`,
};

/* ── fotografía ─────────────────────────────────────────────── */
// Todas las fotos del sitio viven en assets/img/photos/ con varios anchos WebP.
// Son ambientación ilustrativa con licencia CC / dominio público (ver legal).

export function photo(name, opts = {}) {
  const p = PHOTOS[name];
  if (!p) throw new Error(`Foto desconocida: ${name}`);
  const {
    sizes = "100vw",
    alt,
    cls = "",
    pos = "",
    loading = "lazy",
    fetchpriority = "",
    decoding = "async",
    decorative = false,
  } = opts;
  const srcset = p.widths.map((w) => `assets/img/photos/${name}-${w}.webp ${w}w`).join(", ");
  const src = `assets/img/photos/${name}-${p.w}.webp`;
  const altText = decorative ? "" : esc(alt ?? p.alt);
  const fp = fetchpriority ? ` fetchpriority="${fetchpriority}"` : "";
  const style = pos ? ` style="object-position:${pos}"` : "";
  const aria = decorative ? ' aria-hidden="true"' : "";
  return `<img class="photo${cls ? " " + cls : ""}" src="${src}" srcset="${srcset}" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${altText}"${aria} loading="${loading}"${fp} decoding="${decoding}"${style}>`;
}

export function creditFor(name) {
  return (
    PHOTO_CREDITS.find((c) => c.key === name) ??
    PHOTO_CREDITS.find((c) => c.key === name.replace(/-m$/, "")) ??
    PHOTO_CREDITS.find((c) => name.startsWith(c.key))
  );
}

/** Crédito breve y enlazado. `prefix` se antepone (p. ej. «Ambientación»). */
export function photoCredit(name, { prefix = "Ambientación" } = {}) {
  const c = creditFor(name);
  if (!c) return "";
  return `<span class="photo-credit">${prefix ? `${prefix} · ` : ""}Foto: <a href="${c.page}" rel="noopener" target="_blank">${esc(c.author)}</a> · <a href="${c.licenseUrl}" rel="license noopener" target="_blank">${esc(c.license)}</a> · <a href="legal.html#fotografias">Wikimedia Commons</a></span>`;
}

/* ── documento ─────────────────────────────────────────────── */

export function head({
  title,
  description,
  file,
  type = "website",
  jsonLd = null,
  image = "assets/img/og.jpg",
  imageAlt = "Viñedos al atardecer frente a la cordillera de los Andes (fotografía de ambientación)",
  preload = "",
}) {
  const url = `${SITE.url}/${file}`;
  const t = title ? `${title} — Altavina` : "Altavina — Bodega de altura, Valle de Uco";
  const desc =
    description.length > 165 ? description.slice(0, 162).replace(/\s+\S*$/, "") + "…" : description;
  const schema =
    jsonLd ??
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: t,
      description: desc,
      url,
      inLanguage: "es-AR",
      isPartOf: { "@type": "WebSite", name: "Altavina", url: SITE.url },
    };
  return `<!doctype html>
<html lang="es-AR" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(t)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#0a0807">
  <meta name="color-scheme" content="dark">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="Altavina">
  <meta property="og:locale" content="es_AR">
  <meta property="og:title" content="${esc(t)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${/^https?:/i.test(image) ? image : `${SITE.url}/${image}`}">
  <meta property="og:image:alt" content="${esc(imageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  ${preload}
  <link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="favicon.ico" sizes="32x32">
  <link rel="preload" href="assets/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/fraunces-italic-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/instrument-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="assets/css/site.css">
  <script>document.documentElement.classList.replace("no-js","js");</script>
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>`;
}

/* ── cabecera ──────────────────────────────────────────────── */

export function header(active) {
  const link = (item) =>
    `<a href="${item.href}"${active === item.key ? ' aria-current="page"' : ""}>${item.label}</a>`;
  return `<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="hdr">
  <div class="hdr__in">
    <a class="brand" href="index.html">
      <span class="brand__mark">ALTAVIÑA</span>
      <span class="brand__sub">Bodega de altura · Valle de Uco</span>
    </a>
    <nav class="hdr__nav" aria-label="Navegación principal">
      ${NAV.map(link).join("\n      ")}
    </nav>
    <div class="hdr__actions">
      <button class="icon-btn" type="button" data-open-search aria-label="Buscar en el sitio">
        ${icon.search}
      </button>
      <button class="hdr__shop" type="button" data-open-cart aria-label="Abrir tu selección">
        <span class="hdr__shop-icon" aria-hidden="true">${icon.bag}</span>
        <span class="hdr__shop-label">Selección</span>
        <span data-cart-count data-empty="true">0</span>
      </button>
      <button class="menu-btn" type="button" data-menu-open aria-expanded="false" aria-controls="menu">
        Menú
        <span class="menu-btn__bars" aria-hidden="true"><span></span><span></span></span>
      </button>
    </div>
  </div>
</header>`;
}

/* ── pie ───────────────────────────────────────────────────── */

export function footer() {
  const marqueeWords = [
    "Valle de Uco",
    "1.180 m s.n.m.",
    "Cosecha manual",
    "Doce etiquetas",
    "Ocho parcelas",
    "Serie corta",
    "Los Chacayes · Mendoza",
  ];
  const marqueeGroup = `<div class="marquee__group">${marqueeWords.map((w) => `<span>${w}</span>`).join("")}</div>`;
  return `<footer class="ftr">
  <div class="marquee" aria-hidden="true">
    <div class="marquee__track">${marqueeGroup}${marqueeGroup}</div>
  </div>
  <div class="wrap">
    <div class="ftr__top">
      <p class="ftr__word">Alta<em>viña</em></p>
      <p class="ftr__claim">Doce etiquetas de parcela entre 1.180 y 1.210 metros. Cosecha manual, series cortas, una sola idea: que la altura se sienta en la copa.</p>
    </div>
    <div class="ftr__cols">
      <div class="ftr__col">
        <h2>Vinos</h2>
        <ul>
          <li><a href="vinos.html?tipo=tinto">Tintos</a></li>
          <li><a href="vinos.html?tipo=blanco">Blancos</a></li>
          <li><a href="vinos.html?tipo=rosado">Rosados</a></li>
          <li><a href="vinos.html?tipo=espumante">Espumantes</a></li>
          <li><a href="tienda.html">Tienda</a></li>
        </ul>
      </div>
      <div class="ftr__col">
        <h2>La casa</h2>
        <ul>
          <li><a href="bodega.html">La bodega</a></li>
          <li><a href="vinedos.html">Los viñedos</a></li>
          <li><a href="diario.html">Cuaderno de altura</a></li>
          <li><a href="experiencias.html">Experiencias</a></li>
          <li><a href="experiencias.html#reservar">Reservar visita</a></li>
          <li><a href="club.html">Club privado</a></li>
          <li><a href="contacto.html">Cómo llegar</a></li>
        </ul>
      </div>
      <div class="ftr__col">
        <h2>Herramientas</h2>
        <ul>
          <li><a href="cava.html">Mi cava</a></li>
          <li><a href="maridajes.html">Maridajes</a></li>
          <li><a href="comparar.html">Comparar vinos</a></li>
          <li><a href="experiencias.html#preguntas">Preguntas frecuentes</a></li>
          <li><a href="legal.html">Datos y privacidad</a></li>
        </ul>
      </div>
      <div class="ftr__col">
        <h2>Contacto</h2>
        <p>${SITE.address}</p>
        <p style="margin-top:.6rem"><a href="tel:${SITE.phoneHref}">${SITE.phone}</a><br><a href="mailto:${SITE.email}">${SITE.email}</a></p>
        <p style="margin-top:.6rem">${SITE.hours}</p>
      </div>
    </div>
    <div class="ftr__bottom">
      <span>© <span data-year>2026</span> Altavina · Bodega ficticia de demostración</span>
      <span>${SITE.coords} · Arte propio · <a href="legal.html#fotografias">Fotografías de ambientación</a></span>
      <span>Hecho en Mendoza · RagsDigital</span>
    </div>
  </div>
</footer>
<script type="module" src="assets/js/main.js"></script>`;
}

/* ── capas ─────────────────────────────────────────────────── */

export function menuOverlay() {
  return `<div class="menu" id="menu" data-menu aria-hidden="true">
  <div class="menu__head">
    <span class="brand__mark">ALTAVIÑA</span>
    <button class="drawer__close" type="button" data-menu-close aria-label="Cerrar menú">✕</button>
  </div>
  <div class="menu__body">
    <nav class="menu__list" aria-label="Menú completo">
      ${MENU.map(
        (m, i) => `<a href="${m.href}">
        <span class="menu__num">${String(i + 1).padStart(2, "0")}</span>
        <span class="menu__name">${m.label}</span>
        <span class="menu__note">${m.note}</span>
      </a>`
      ).join("")}
    </nav>
    <div class="menu__side">
      <div>
        <h2>Visitas</h2>
        <p class="small muted">Martes a sábado · 10 a 18 h</p>
        <p><a href="tel:${SITE.phoneHref}">${SITE.phone}</a></p>
      </div>
      <div>
        <h2>Herramientas</h2>
        <ul class="stack" style="--flow:.4rem">
          <li><a href="maridajes.html">Motor de maridaje</a></li>
          <li><a href="comparar.html">Comparar vinos</a></li>
          <li><a href="cava.html">Mi cava</a></li>
        </ul>
      </div>
      <div>
        <h2>Información</h2>
        <p class="small muted">${SITE.address}</p>
        <p class="small muted">${SITE.coords}</p>
        <p class="small muted"><a href="legal.html">Legales y privacidad</a></p>
      </div>
    </div>
  </div>
  <div class="menu__foot">
    <span>Bodega ficticia · demostración</span>
    <span>Ruta 92 km 12,5 · Los Chacayes</span>
    <span>1.180 m s.n.m.</span>
  </div>
</div>`;
}

export function cartDrawer() {
  return `<div class="scrim" data-scrim aria-hidden="true"></div>
<aside class="drawer" data-cart-drawer aria-labelledby="cart-title" aria-hidden="true">
  <div class="drawer__head">
    <h2 class="drawer__title" id="cart-title">Tu selección</h2>
    <button class="drawer__close" type="button" data-close-cart aria-label="Cerrar selección">✕</button>
  </div>
  <div class="drawer__body" data-cart-body></div>
  <div class="drawer__foot" data-cart-foot></div>
</aside>`;
}

export function searchDialog() {
  return `<dialog data-search-dialog aria-label="Buscar en Altavina">
  <div class="search__head">
    ${icon.search}
    <input class="search__input" data-search-input type="search" placeholder="Buscá un vino, una página, una experiencia…" aria-label="Buscar" autocomplete="off">
    <button class="drawer__close" type="button" data-close-search aria-label="Cerrar búsqueda">✕</button>
  </div>
  <div class="search__body" data-search-results></div>
  <div class="search__foot">
    <span>Atajo: <kbd>Ctrl</kbd> <kbd>K</kbd> · <kbd>/</kbd></span>
    <span><kbd>↑</kbd><kbd>↓</kbd> mover · <kbd>Enter</kbd> abrir</span>
  </div>
</dialog>`;
}

export function compareTray() {
  return `<div class="compare-tray" data-compare-tray hidden>
  <span class="compare-tray__label" data-compare-label>0 de 3</span>
  <a class="btn btn--sm" data-compare-go href="comparar.html">Comparar</a>
  <button class="compare-tray__clear" type="button" data-compare-clear>Vaciar</button>
</div>`;
}

export const overlays = () => `${cartDrawer()}
${menuOverlay()}
${searchDialog()}
${compareTray()}`;

export function altimeter() {
  return `<aside class="altimeter" data-altimeter aria-hidden="true">
  <span class="altimeter__now" data-alt-now>1.180</span>
  <span class="altimeter__unit">m s.n.m.</span>
  <div class="altimeter__track"><span class="altimeter__dot" data-alt-dot></span></div>
  <span class="altimeter__label" data-alt-label>Cota 1.180</span>
</aside>`;
}

/* ── piezas de página ─────────────────────────────────────── */

export function crumb(file, label) {
  return `<nav class="crumbs" aria-label="Migas de pan">
  <a href="index.html">Inicio</a><span aria-hidden="true">/</span>
  ${file ? `<a href="${file}">${label}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${label}</span>`}
</nav>`;
}

export function pageHead({ eyebrow, title, lead, aside, crumbs, id = "page-title" }) {
  return `<section class="page-head">
  <div class="wrap">
    ${crumbs ?? ""}
    <div class="page-head__grid">
      <div>
        <p class="eyebrow eyebrow--accent">${eyebrow}</p>
        <h1 id="${id}" class="section-title">${title}</h1>
      </div>
      <div class="page-head__aside">
        <p>${lead}</p>
        ${aside ?? ""}
      </div>
    </div>
  </div>
</section>`;
}

export function sectionHead({ eyebrow, title, aside, id }) {
  return `<div class="section-head" data-reveal>
  <div>
    <p class="eyebrow">${eyebrow}</p>
    <h2 class="section-title"${id ? ` id="${id}"` : ""}>${title}</h2>
  </div>
  <div class="section-head__aside" style="--i:1"><p>${aside}</p></div>
</div>`;
}

export function demoNote(text = SITE.demo) {
  return `<p class="demo-note"><b>Demo</b> ${text}</p>`;
}

export function toolsFor(wine) {
  return `<div class="wine-card__tools">
    <button class="icon-action" type="button" data-add-cellar="${wine.id}" aria-label="Guardar ${esc(wine.name)} en mi cava" aria-pressed="false" title="Guardar en mi cava">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4z"/></svg>
    </button>
    <button class="icon-action" type="button" data-compare-toggle="${wine.id}" aria-label="Comparar ${esc(wine.name)}" aria-pressed="false" title="Sumar al comparador">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 6h7M4 12h7M4 18h7M17 4v16M14 8l3-3 3 3"/></svg>
    </button>
  </div>`;
}

export function card(wine, order, { tools = true } = {}) {
  const href = `vino-${wine.id}.html`;
  return `<article class="wine-card" data-wine data-order="${order}" data-type="${wine.type}" data-varietal="${wine.varietalKey}" data-vintage="${wine.vintage}" data-price="${wine.price}" data-name="${esc(wine.name)}">
  <div class="wine-card__frame">
    <a class="wine-card__media" href="${href}">
      ${bottleImg(wine)}
      <span class="sr-only">${esc(wine.name)}, cosecha ${wine.vintage}</span>
      <span class="wine-card__stamp mono" aria-hidden="true">${wine.vintage} · ${wine.altitude} m</span>
    </a>
    ${tools ? toolsFor(wine) : ""}
  </div>
  <div class="wine-card__body">
    <p class="wine-card__meta">${TYPE_LABEL[wine.type]} · ${esc(wine.varietal)}</p>
    <h3><a href="${href}">${esc(wine.name)}</a></h3>
    <p class="wine-card__note">${esc(wine.summary)}</p>
    <div class="wine-card__foot">
      <span class="price">${price(wine.price)}<small>${wine.format} · cosecha ${wine.vintage}</small></span>
      <button class="btn btn--sm" type="button" data-add-to-cart="${wine.id}">Agregar</button>
    </div>
  </div>
</article>`;
}

export function specRows(rows, cls = "spec") {
  return `<dl class="${cls}">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`;
}

export function structureBars(structure) {
  const labels = { cuerpo: "Cuerpo", acidez: "Acidez", tanino: "Tanino", fruta: "Fruta", madera: "Madera", final: "Final" };
  return `<div class="bars" data-reveal>
    ${Object.entries(structure)
      .map(
        ([key, value]) => `<div class="bar">
          <span>${labels[key]}</span>
          <span class="bar__track"><span class="bar__fill" style="--v:${value / 5}"></span></span>
          <output>${String(value).replace(".", ",")}</output>
        </div>`
      )
      .join("")}
  </div>`;
}

export function windowBar(w) {
  const now = new Date().getFullYear();
  const span = Math.max(1, w.to - w.from);
  const clamped = Math.min(w.to, Math.max(w.from, now));
  const pct = ((clamped - w.from) / span) * 100;
  const peak = ((w.peak - w.from) / span) * 100;
  return `<div class="window">
    <div class="window__track" role="img" aria-label="Ventana de guarda de ${w.from} a ${w.to}, pico en ${w.peak}, año actual ${now}">
      <span class="window__span" style="--peak:${peak.toFixed(1)}%"></span>
      <span class="window__peak" style="--peak:${peak.toFixed(1)}%" aria-hidden="true"></span>
      <span class="window__now" style="--now:${pct.toFixed(1)}%" aria-hidden="true"></span>
    </div>
    <div class="window__legend"><span>${w.from}</span><span>pico ${w.peak}</span><span>${w.to}</span></div>
    <p class="window__note">${now < w.from
      ? `Hoy ${now} · abre en ${w.from - now} ${w.from - now === 1 ? "año" : "años"}`
      : now > w.to
        ? `Hoy ${now} · fuera de ventana desde ${w.to}`
        : now === w.peak
          ? `Hoy ${now} · en el pico de guarda`
          : `Hoy ${now} · pico en ${w.peak - now} ${w.peak - now === 1 ? "año" : "años"}`}</p>
  </div>`;
}

export function seal(wine) {
  return `<span class="seal" aria-hidden="true"><svg viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-opacity=".45"/>
    <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-opacity=".2"/>
    <text x="50" y="40" text-anchor="middle">COSECHA</text>
    <text x="50" y="56" text-anchor="middle" class="seal__year">${wine.vintage}</text>
    <text x="50" y="70" text-anchor="middle">${wine.altitude} M</text>
  </svg></span>`;
}

export { PAGES, icon };
