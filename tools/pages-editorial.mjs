// ALTAVIÑA — páginas editoriales: los viñedos (mapa interactivo de parcelas),
// el cuaderno de altura (índice) y las cuatro notas.

import { WINES, TYPE_LABEL } from "../assets/js/data/wines.js";
import { ARTICLES } from "../assets/js/data/journal.js";
import { PLOT_MAP, PLOT_BANDS } from "../assets/js/data/plots.js";
import { PHOTOS } from "../assets/js/data/photos.js";
import { SITE } from "../assets/js/data/site.js";
import {
  esc,
  head,
  header,
  footer,
  overlays,
  altimeter,
  pageHead,
  sectionHead,
  demoNote,
  card,
  photo,
  photoCredit,
} from "./parts.mjs";

const px = (n) => new Intl.NumberFormat("es-AR").format(n);
const ha = (n) => String(n).replace(".", ",");

const byId = new Map(WINES.map((w) => [w.id, w]));

function sortedNotes() {
  return [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));
}

function ogPhoto(name) {
  const p = PHOTOS[name];
  if (!p) throw new Error(`Foto desconocida: ${name}`);
  if (p.widths.includes(1400)) return `assets/img/photos/${name}-1400.webp`;
  return `assets/img/photos/${name}-${p.widths[p.widths.length - 1]}.webp`;
}

/* ── viñedos: modelo y mapa ───────────────────────────────── */

function plotModel() {
  return PLOT_MAP.blocks.map((b) => {
    const wine = byId.get(b.wineId);
    if (!wine) throw new Error(`Parcela sin vino: ${b.wineId}`);
    return { ...b, wine, block: wine.plot.name, type: TYPE_LABEL[wine.type] };
  });
}

function plotMap(plots) {
  const active = plots[0]?.wineId;
  const blocks = plots
    .map(
      (p) => `<g class="plot-block${p.wineId === active ? " is-active" : ""}" data-plot-block="${p.wineId}">
        <path class="plot-block__shape" d="${p.d}"/>
        <text class="plot-block__code" x="${p.lx}" y="${p.ly}" text-anchor="middle">${p.code}</text>
        <text class="plot-block__place" x="${p.lx}" y="${p.ly + 17}" text-anchor="middle">${esc(p.place)}</text>
      </g>`
    )
    .join("\n        ");

  return `<svg class="plotmap" viewBox="${PLOT_MAP.viewBox}" role="img" aria-label="Mapa ilustrado de la finca: ocho parcelas entre 1.180 y 1.210 metros, la bodega, el portón y la Ruta 92">
        <defs>
          <pattern id="plot-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0v40" fill="none" stroke="currentColor" stroke-opacity=".07"/>
          </pattern>
        </defs>
        <rect width="800" height="600" fill="url(#plot-grid)"/>
        <g class="plotmap__contours" aria-hidden="true">
          <path d="M-10 86C140 58 304 84 470 62S706 74 812 52"/>
          <path d="M-10 202C150 182 330 208 500 188S720 198 812 182"/>
          <path d="M-10 350C180 328 360 354 540 332S726 344 812 326"/>
          <path d="M-10 506C200 484 380 508 560 486S742 476 812 456"/>
          <path d="M-10 566C220 544 420 566 610 548S752 540 812 524"/>
        </g>
        <g class="plotmap__road" aria-hidden="true">
          <path class="plotmap__road-bed" d="M-20 572C160 558 330 566 470 552S700 540 820 516"/>
          <path class="plotmap__road-line" d="M-20 572C160 558 330 566 470 552S700 540 820 516"/>
          <path class="plotmap__access" d="M612 502C606 520 620 534 648 548"/>
        </g>
        <g class="plotmap__blocks">
        ${blocks}
        </g>
        <g class="plotmap__casa" aria-hidden="true">
          <g transform="translate(576 82)">
            <path d="M0 9 9 1l9 8v11H0z" fill="none" stroke="currentColor" stroke-width="1.2"/>
            <path d="M6.5 20v-6h5v6" fill="none" stroke="currentColor" stroke-width="1.1"/>
          </g>
          <text x="600" y="97">Bodega</text>
        </g>
        <g class="plotmap__gate" aria-hidden="true" transform="translate(612 500)">
          <path d="M-7 0v12M7 0v12M-7 4h14M-7 8h14" fill="none" stroke="currentColor" stroke-width="1.3"/>
        </g>
        <g class="plotmap__north" aria-hidden="true" transform="translate(766 48)">
          <circle r="16" fill="none" stroke="currentColor" stroke-opacity=".4"/>
          <path d="M0 -10 4.5 6 0 3 -4.5 6Z" fill="currentColor" fill-opacity=".8"/>
          <text y="-23" text-anchor="middle">N</text>
        </g>
        <g class="plotmap__notes" aria-hidden="true">
          <text x="30" y="28" class="plotmap__cota">1.210 m · cota alta</text>
          <path d="M30 36H64" class="plotmap__tick"/>
          <text x="770" y="388" text-anchor="end" class="plotmap__cota">1.180 m · cota base</text>
          <path d="M770 396H704" class="plotmap__tick"/>
          <text x="656" y="526">ACCESO · RIPIO 800 M</text>
          <text x="30" y="592">0</text>
          <text x="108" y="592" text-anchor="end">500 m</text>
          <path d="M28 576H108M28 571v10M108 571v10"/>
        </g>
      </svg>`;
}

/* ── viñedos: página ──────────────────────────────────────── */

export function vinedos() {
  const plots = plotModel();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Los viñedos — Altavina",
    description:
      "Mapa interactivo de las ocho parcelas de Altavina en Los Chacayes: altitud, suelo, superficie y el vino que sale de cada bloque. Demostración.",
    url: `${SITE.url}/vinedos.html`,
    inLanguage: "es-AR",
    isPartOf: { "@type": "WebSite", name: "Altavina", url: SITE.url },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: plots.length,
      itemListElement: plots.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${p.block} — ${p.wine.name}`,
        url: `${SITE.url}/vino-${p.wineId}.html`,
      })),
    },
  };

  const tabs = plots
    .map(
      (p, i) => `<button class="plot-tab" type="button" role="tab" id="plot-tab-${p.wineId}" aria-controls="plot-panel-${p.wineId}" aria-selected="${i === 0 ? "true" : "false"}" tabindex="${i === 0 ? 0 : -1}" data-plot-btn="${p.wineId}">
            <span class="plot-tab__code">${p.code}</span>
            <span class="plot-tab__name">${esc(p.place)}</span>
            <span class="plot-tab__alt">${px(p.wine.altitude)} m</span>
          </button>`
    )
    .join("\n          ");

  const panels = plots
    .map((p, i) => {
      const w = p.wine;
      return `<article class="plot-panel" id="plot-panel-${p.wineId}" role="tabpanel" aria-labelledby="plot-tab-${p.wineId}" data-plot-panel="${p.wineId}" tabindex="0"${i === 0 ? "" : " hidden"}>
            <p class="eyebrow eyebrow--accent">${esc(p.block)}</p>
            <div class="plot-panel__head">
              <p class="plot-panel__alt"><span>${px(w.altitude)}</span><small>m s.n.m.</small></p>
              <span class="tag">${p.type} · ${esc(w.varietal)}</span>
            </div>
            <h3 class="plot-panel__wine">${esc(w.name)} <em>${w.vintage}</em></h3>
            <p class="plot-panel__summary">${esc(w.summary)}</p>
            <dl class="plot-panel__facts">
              <div><dt>Superficie</dt><dd>${ha(w.plot.ha)} ha</dd></div>
              <div><dt>Plantada</dt><dd>${w.plot.planted}</dd></div>
              <div><dt>Orientación</dt><dd>${esc(w.plot.orientation)}</dd></div>
              <div><dt>Profundidad</dt><dd>${esc(w.plot.depth)}</dd></div>
              <div><dt>Clon</dt><dd>${esc(w.plot.clone)}</dd></div>
              <div><dt>Rendimiento</dt><dd>${esc(w.plot.yield)}</dd></div>
            </dl>
            <p class="plot-panel__soil"><span class="eyebrow">Suelo</span>${esc(w.soil)}</p>
            <div class="cluster plot-panel__actions">
              <a class="btn btn--solid btn--sm" href="vino-${p.wineId}.html">Ver ficha del vino</a>
              <button class="btn btn--ghost btn--sm" type="button" data-add-cellar="${p.wineId}" aria-pressed="false"><span data-cellar-label>Guardar en mi cava</span></button>
            </div>
          </article>`;
    })
    .join("\n          ");

  const bands = PLOT_BANDS.map((b) => {
    const ws = b.wines.map((id) => byId.get(id)).filter(Boolean);
    return `<article class="banda" data-reveal>
            <p class="banda__range">${b.range}</p>
            <h3>${esc(b.title)}</h3>
            <p>${esc(b.text)}</p>
            <ul class="banda__wines">
              ${ws
                .map(
                  (w) =>
                    `<li><a href="vino-${w.id}.html"><span>${esc(w.name)}</span><small>${esc(TYPE_LABEL[w.type])} · ${px(w.altitude)} m</small></a></li>`
                )
                .join("\n              ")}
            </ul>
          </article>`;
  }).join("\n          ");

  return `${head({
    title: "Los viñedos",
    description:
      "Mapa interactivo de las ocho parcelas de Altavina en Los Chacayes: altitud, suelo, superficie y el vino que sale de cada bloque. Bodega ficticia de demostración.",
    file: "vinedos.html",
    jsonLd,
    image: "assets/img/photos/vinedo-andes-1600.webp",
    imageAlt: "Hileras de viña frente a la cordillera de los Andes (fotografía de ambientación)",
    preload: `<link rel="preload" as="image" type="image/webp" imagesrcset="assets/img/photos/vinedo-andes-640.webp 640w, assets/img/photos/vinedo-andes-1000.webp 1000w, assets/img/photos/vinedo-andes-1600.webp 1600w" imagesizes="100vw" fetchpriority="high">`,
  })}
<body data-page="vinedos">
${header("vinedos")}
${altimeter()}
<main id="contenido">
  ${pageHead({
    eyebrow: "Los viñedos",
    title: "Ocho parcelas.<br>Un solo <em>mapa</em>.",
    lead:
      "84 hectáreas divididas en ocho bloques entre 1.180 y 1.210 metros. Cada uno tiene su suelo, su exposición y su vino. Tocá una parcela del mapa para leer su ficha.",
    crumbs: `<nav class="crumbs" aria-label="Migas de pan"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Viñedos</span></nav>`,
    aside: `<p class="mono muted" style="margin-top:1rem">33°43′S · 69°23′W · 84 ha</p>`,
  })}

  <figure class="photo-band">
    ${photo("vinedo-andes", { sizes: "100vw", loading: "eager", fetchpriority: "high", alt: "Hileras de viña frente a la cordillera de los Andes (fotografía de ambientación)" })}
    <figcaption><span>Hileras frente a los Andes · Los Chacayes</span>${photoCredit("vinedo-andes")}</figcaption>
  </figure>

  <section class="section" id="mapa" data-cota="1210" data-cota-label="El mapa">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "01 — El mapa",
        title: "La finca,<br>bloque por <em>bloque</em>.",
        aside:
          "Un esquema para leer la finca de un vistazo: arriba las parcelas más altas, abajo la cota base y el acceso. Pasá el puntero por el mapa o elegí una parcela en la lista.",
      })}
      <div class="plots" data-plots data-active="${plots[0].wineId}">
        <div class="plots__left">
          <div class="plots__map">${plotMap(plots)}</div>
          <p class="plots__pan mono" aria-hidden="true">← Deslizá el mapa →</p>
          <div class="plot-tabs" role="tablist" aria-label="Elegir una parcela">
          ${tabs}
          </div>
        </div>
        <div class="plots__panel">
          <p class="plots__hint mono">Ficha de la parcela</p>
          ${panels}
        </div>
      </div>
      ${demoNote(
        "El mapa es un esquema ilustrativo y no georreferenciado. Superficies, suelos y coordenadas son datos de demostración; las fotografías son ambientación del paisaje mendocino."
      )}
    </div>
  </section>

  <section class="section section--surface" id="franjas" data-cota="1195" data-cota-label="Tres franjas">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "02 — Tres franjas",
        title: "Treinta metros<br>que se <em>notan</em>.",
        aside:
          "Entre la parcela más alta y la más baja hay 30 metros de desnivel y hasta quince días de diferencia en la maduración. El mapa se lee de arriba hacia abajo.",
      })}
      <div class="bandas">
          ${bands}
      </div>
    </div>
  </section>

  <section class="section" id="suelo" data-cota="1180" data-cota-label="El suelo">
    <div class="wrap">
      <div class="split-photo">
        <figure class="split-photo__media" data-reveal>
          ${photo("camino", { sizes: "(max-width: 940px) 100vw, 680px", alt: "Camino de tierra entre dos hileras de viñedos (fotografía de ambientación)" })}
          <figcaption>Camino de tierra entre viñedos. ${photoCredit("camino")}</figcaption>
        </figure>
        <div class="split-photo__copy" data-reveal>
          <p class="eyebrow">03 — El suelo</p>
          <h2>El suelo decide<br>antes que la <em>mano</em>.</h2>
          <p>Debajo de los 1.180 metros la tierra cambia de bloque en bloque. La planta responde a esa diferencia antes que cualquier decisión nuestra: produce menos, madura más despacio y concentra.</p>
          <ul class="soil-list">
            <li><b>Calcáreo activo</b><span>Retiene poca agua y obliga a la raíz a profundizar. Parcela 9 y sectores de la 1.</span></li>
            <li><b>Canto rodado</b><span>Piedra en superficie que drena rápido y guarda el calor del día. Parcela 1.</span></li>
            <li><b>Arcilla profunda</b><span>Más reserva de agua y madurez temprana. Parcela 7, Piedra Negra.</span></li>
            <li><b>Franco-arenoso</b><span>Suelo suelto y temprano, ideal para blancos y base de espumantes. Parcela 2.</span></li>
          </ul>
          <div class="cluster" style="margin-top:1.5rem">
            <a class="arrow-link" href="bodega.html#suelo">Ver el perfil de suelo <span aria-hidden="true">→</span></a>
            <a class="arrow-link" href="diario-caliza.html">Leer la nota sobre la caliza <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section section--surface section--tight" data-cota="1180" data-cota-label="Caminarlo">
    <div class="wrap">
      <div class="contact-band">
        <div>
          <p class="eyebrow">04 — Caminarlo</p>
          <h2 class="section-title" style="font-size:clamp(2rem,1.5rem+2.8vw,3.8rem);margin-top:1rem">El mapa se entiende<br>mejor <em>caminándolo</em>.</h2>
        </div>
        <div class="manifesto__aside">
          <p>Una degustación dura una hora y ya cambia la forma de leer estas parcelas. Si querés recorrer el viñedo, la cosecha con el enólogo se hace sólo en marzo y abril.</p>
          <div class="cluster"><a class="btn btn--solid" href="experiencias.html#reservar">Reservar una visita</a><a class="btn btn--ghost" href="vinos.html">Ver los nueve vinos</a></div>
        </div>
      </div>
    </div>
  </section>
</main>
${footer()}
${overlays()}
</body>
</html>`;
}

/* ── home: teaser de viñedos y cuaderno ───────────────────── */

export function editorialTeaser() {
  const latest = sortedNotes()[0];
  return `<section class="theme-paper section section--line" data-cota="1080" data-cota-label="El cuaderno">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "06 — Cuaderno y viñedos",
        title: "La finca<br>también se <em>lee</em>.",
        aside:
          "Un mapa interactivo con las ocho parcelas —cota, suelo, superficie y vino— y el cuaderno donde la enóloga y el jefe de viñedo escriben lo que pasa entre cosecha y cosecha.",
      })}
      <div class="explore-grid">
        <a class="explore-card" href="vinedos.html" data-reveal>
          <figure class="explore-card__media">${photo("vinedo-andes", { sizes: "(max-width: 820px) 100vw, 640px", alt: "Hileras de viña frente a la cordillera de los Andes (fotografía de ambientación)" })}</figure>
          <div class="explore-card__body">
            <span class="eyebrow">Mapa interactivo</span>
            <h3>Ocho parcelas,<br>bloque por bloque.</h3>
            <p>De la cota 1.210 de La Alta a la base de 1.180: tocá una parcela y leé su suelo, su clon y el vino que sale de ahí.</p>
            <span class="explore-card__more">Abrir el mapa <span aria-hidden="true">→</span></span>
          </div>
        </a>
        <a class="explore-card" href="diario.html" data-reveal>
          <figure class="explore-card__media">${photo(latest.photo, { sizes: "(max-width: 820px) 100vw, 640px", pos: latest.photoPos, alt: latest.photoAlt })}</figure>
          <div class="explore-card__body">
            <span class="eyebrow">Cuaderno de altura · ${esc(latest.kicker)}</span>
            <h3>${esc(latest.title)}</h3>
            <p>${esc(latest.excerpt)}</p>
            <span class="explore-card__more">Leer el cuaderno <span aria-hidden="true">→</span></span>
          </div>
        </a>
      </div>
    </div>
  </section>`;
}

/* ── cuaderno: piezas compartidas ─────────────────────────── */

function noteCard(a, { sizes = "(max-width: 720px) 100vw, 400px", loading = "lazy", filter = false } = {}) {
  const attrs = filter ? ` data-diario-card data-kicker="${esc(a.kicker)}"` : "";
  return `<a class="diario-card" href="${a.href}"${attrs}>
      <figure class="diario-card__media">${photo(a.photo, { sizes, pos: a.photoPos, alt: a.photoAlt, loading })}</figure>
      <div class="diario-card__body">
        <p class="diario-card__kicker"><span>${esc(a.kicker)}</span><time datetime="${a.date}">${esc(a.dateLabel)}</time></p>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.excerpt)}</p>
        <span class="diario-card__more mono">${a.readMins} min de lectura <span aria-hidden="true">↗</span></span>
      </div>
    </a>`;
}

/* ── cuaderno: índice ─────────────────────────────────────── */

export function diario() {
  const notes = sortedNotes();
  const [featured, ...rest] = notes;
  const kickers = [...new Set(notes.map((a) => a.kicker))];
  const shareImage = ogPhoto("camino");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Cuaderno de altura — Altavina",
    description:
      "Cuatro notas de la enóloga, del jefe de viñedo y del equipo de bodega sobre altura, caliza, cosecha nocturna y guarda. Textos de demostración.",
    url: `${SITE.url}/diario.html`,
    inLanguage: "es-AR",
    publisher: { "@type": "Organization", name: "Altavina", url: SITE.url },
    blogPost: notes.map((a) => ({
      "@type": "BlogPosting",
      headline: a.title,
      url: `${SITE.url}/${a.href}`,
      datePublished: a.date,
      author: { "@type": a.author.name === "Equipo Altavina" ? "Organization" : "Person", name: a.author.name },
    })),
  };

  return `${head({
    title: "Cuaderno de altura",
    description:
      "Cuaderno de altura de Altavina: cuatro notas sobre por qué la altura cambia el vino, cómo trabaja la caliza, la cosecha nocturna y cómo leer una ventana de guarda. Textos de demostración.",
    file: "diario.html",
    jsonLd,
    image: shareImage,
    imageAlt: "Camino de tierra entre dos hileras de viñedos (fotografía de ambientación)",
  })}
<body data-page="diario">
${header("diario")}
<main id="contenido">
  ${pageHead({
    eyebrow: "Cuaderno de altura",
    title: "Notas desde<br>los <em>1.180</em>.",
    lead:
      "Lo que la enóloga, el jefe de viñedo y el equipo de bodega escriben cuando no están vendimiando: por qué la altura cambia el vino, cómo trabaja la caliza, cómo se cosecha de noche y cómo se lee una ventana de guarda.",
    crumbs: `<nav class="crumbs" aria-label="Migas de pan"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Cuaderno de altura</span></nav>`,
    aside: `<p class="mono muted" style="margin-top:1rem">Cuatro notas · textos de demostración</p>`,
  })}

  <section class="section section--tight">
    <div class="wrap">
      <article class="diario-feature" data-reveal>
        <a class="diario-feature__media" href="${featured.href}" tabindex="-1" aria-hidden="true">
          ${photo(featured.photo, { sizes: "(max-width: 940px) 100vw, 760px", loading: "eager", fetchpriority: "high", pos: featured.photoPos, alt: featured.photoAlt })}
        </a>
        <div class="diario-feature__body">
          <p class="eyebrow eyebrow--accent">Última nota · ${esc(featured.kicker)}</p>
          <h2><a href="${featured.href}">${esc(featured.title)}</a></h2>
          <p class="diario-feature__excerpt">${esc(featured.excerpt)}</p>
          <p class="diario-feature__meta mono"><span>${esc(featured.author.name)}</span><span><time datetime="${featured.date}">${esc(featured.dateLabel)}</time></span><span>${featured.readMins} min de lectura</span></p>
          <a class="btn btn--solid" href="${featured.href}">Leer la nota</a>
          <p class="diario-feature__credit">${photoCredit(featured.photo)}</p>
        </div>
      </article>
    </div>
  </section>

  <section class="section section--surface" id="notas">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "Todas las notas",
        title: "Cuatro cuadernos,<br>una misma <em>finca</em>.",
        aside:
          "Filtrá por sección o leé de corrido. Cada nota lleva el tiempo de lectura, la firma de quien la escribió y los vinos que menciona.",
      })}
      <div class="diario-bar">
        <div class="chips" role="group" aria-label="Filtrar notas por sección">
          <button class="chip" type="button" data-diario-filter="todas" aria-pressed="true">Todas</button>
          ${kickers.map((k) => `<button class="chip" type="button" data-diario-filter="${esc(k)}" aria-pressed="false">${esc(k)}</button>`).join("\n          ")}
        </div>
        <span class="catalog-bar__count" data-diario-count aria-live="polite">${notes.length} notas</span>
      </div>
      <div class="diario-grid" data-diario-grid>
        ${notes.map((a) => noteCard(a, { filter: true })).join("\n        ")}
      </div>
      ${demoNote(
        "Las cuatro notas son textos de demostración escritos para este proyecto. Los nombres, viñedos y datos son ficticios."
      )}
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="split-photo split-photo--rev">
        <div class="split-photo__copy" data-reveal>
          <p class="eyebrow">Del archivo</p>
          <h2>Antes de la altura<br>ya había <em>viñedo</em>.</h2>
          <p>Esta placa de linterna muestra un viñedo mendocino a comienzos del siglo XX: hileras regadas por acequias, álamos como cortina y el mismo desierto de montaña alrededor.</p>
          <p>La guardamos como recordatorio de que el vino de Mendoza no nació con una etiqueta de autor. La altura, en todo caso, es la excusa que elegimos para contar lo que pasa hoy.</p>
          <p class="small muted">Fotografía de archivo, sin restricciones conocidas, usada como ambientación. No pertenece a la bodega ficticia Altavina.</p>
          <a class="arrow-link" href="vinedos.html">Volver al mapa de parcelas <span aria-hidden="true">→</span></a>
        </div>
        <figure class="split-photo__media split-photo__media--archivo" data-reveal>
          ${photo("archivo", { sizes: "(max-width: 940px) 100vw, 620px", alt: "Fotografía de archivo en blanco y negro de un viñedo mendocino a comienzos del siglo XX" })}
          <figcaption>Archivo: viñedo mendocino, ppios. s. XX. ${photoCredit("archivo", { prefix: "" })}</figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section class="section section--surface section--tight">
    <div class="wrap">
      <div class="contact-band">
        <div>
          <p class="eyebrow">Seguir leyendo</p>
          <h2 class="section-title" style="font-size:clamp(2rem,1.5rem+2.8vw,3.8rem);margin-top:1rem">Del cuaderno<br>a la <em>copa</em>.</h2>
        </div>
        <div class="manifesto__aside">
          <p>Si una nota te dejó con ganas de probar, las nueve etiquetas están a un clic. Y si querés venir, la reserva se hace en línea con cupo real por franja.</p>
          <div class="cluster"><a class="btn btn--solid" href="vinos.html">Ver los nueve vinos</a><a class="btn btn--ghost" href="experiencias.html#reservar">Reservar una visita</a></div>
        </div>
      </div>
    </div>
  </section>
</main>
${footer()}
${overlays()}
</body>
</html>`;
}

/* ── cuaderno: nota ───────────────────────────────────────── */

function renderBlock(b) {
  if (b.t === "h2") return `<h2>${esc(b.h)}</h2>`;
  if (b.t === "p") return `<p>${esc(b.h)}</p>`;
  if (b.t === "quote") {
    return `<blockquote class="prose__quote"><p>${esc(b.h)}</p>${b.by ? `<cite>${esc(b.by)}</cite>` : ""}</blockquote>`;
  }
  if (b.t === "list") {
    return `<dl class="prose__list">${b.items.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>`;
  }
  if (b.t === "figure") {
    const wide = b.width === "wide";
    const plate = !wide;
    return `<figure class="prose__figure${wide ? " prose__figure--wide" : ""}${plate ? " prose__figure--plate" : ""}">
            ${photo(b.photo, {
              sizes: wide ? "(max-width: 980px) 100vw, 960px" : "(max-width: 560px) 100vw, 460px",
              alt: b.alt,
              pos: b.pos ?? (wide ? "50% 50%" : "50% 50%"),
            })}
            <figcaption>${esc(b.caption)} ${photoCredit(b.photo)}</figcaption>
          </figure>`;
  }
  return "";
}

export function articlePage(article) {
  const a = article;
  const notes = sortedNotes();
  const others = notes.filter((n) => n.slug !== a.slug).slice(0, 3);
  const related = (a.related ?? []).map((id) => byId.get(id)).filter(Boolean);
  const url = `${SITE.url}/${a.href}`;
  const pHero = PHOTOS[a.photo];
  const words = [a.lead, ...a.body.map((b) => (b.t === "list" ? b.items.flat().join(" ") : b.t === "figure" ? b.caption : (b.h ?? "")))]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: a.title,
        description: a.excerpt,
        image: [`${SITE.url}/${ogPhoto(a.photo)}`],
        datePublished: a.date,
        dateModified: a.date,
        inLanguage: "es-AR",
        articleSection: a.kicker,
        wordCount: words,
        timeRequired: `PT${a.readMins}M`,
        author:
          a.author.name === "Equipo Altavina"
            ? { "@type": "Organization", name: a.author.name }
            : { "@type": "Person", name: a.author.name, jobTitle: a.author.role },
        publisher: { "@type": "Organization", name: "Altavina", url: SITE.url },
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        isAccessibleForFree: true,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE.url}/index.html` },
          { "@type": "ListItem", position: 2, name: "Cuaderno de altura", item: `${SITE.url}/diario.html` },
          { "@type": "ListItem", position: 3, name: a.title, item: url },
        ],
      },
    ],
  };

  const preload = `<link rel="preload" as="image" type="image/webp" imagesrcset="${pHero.widths
    .map((w) => `assets/img/photos/${a.photo}-${w}.webp ${w}w`)
    .join(", ")}" imagesizes="(max-width: 1100px) 100vw, 1100px" fetchpriority="high">`;

  const mailto = `mailto:?subject=${encodeURIComponent(`${a.title} — Altavina`)}&body=${encodeURIComponent(
    `${a.excerpt}\n\n${url}`
  )}`;

  return `${head({
    title: a.title,
    description: `${a.excerpt} Nota de demostración del cuaderno de Altavina.`,
    file: a.href,
    type: "article",
    jsonLd,
    image: ogPhoto(a.photo),
    imageAlt: a.photoAlt,
    preload,
  })}
<body data-page="diario">
${header("diario")}
<main id="contenido">
  <div class="readbar" role="progressbar" aria-label="Progreso de lectura" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-readbar-wrap><span data-readbar></span></div>

  <article class="post" data-post>
    <header class="post__head wrap">
      <nav class="crumbs" aria-label="Migas de pan">
        <a href="index.html">Inicio</a><span aria-hidden="true">/</span>
        <a href="diario.html">Cuaderno de altura</a><span aria-hidden="true">/</span>
        <span aria-current="page">${esc(a.title)}</span>
      </nav>
      <p class="eyebrow eyebrow--accent" style="margin-top:1.5rem">${esc(a.kicker)} · Cuaderno de altura</p>
      <h1 class="post__title">${esc(a.title)}</h1>
      <p class="post__excerpt">${esc(a.excerpt)}</p>
      <dl class="post__meta">
        <div><dt>Firma</dt><dd><b>${esc(a.author.name)}</b><small>${esc(a.author.role)}</small></dd></div>
        <div><dt>Publicada</dt><dd><b><time datetime="${a.date}">${esc(a.dateLabel)}</time></b><small>Año de demostración</small></dd></div>
        <div><dt>Lectura</dt><dd><b>${a.readMins} minutos</b><small>${words} palabras</small></dd></div>
      </dl>
    </header>

    <figure class="post__hero">
      ${photo(a.photo, { sizes: "(max-width: 1100px) 100vw, 1100px", loading: "eager", fetchpriority: "high", pos: a.photoPos, alt: a.photoAlt })}
      <figcaption>${photoCredit(a.photo)}</figcaption>
    </figure>

    <div class="post__body wrap">
      <p class="post__lead">${esc(a.lead)}</p>
      <div class="prose" data-prose>
        ${a.body.map(renderBlock).join("\n        ")}
      </div>
      <footer class="post__foot">
        <p class="post__note"><b>Nota de demostración.</b> Este texto fue escrito para el cuaderno de Altavina, una bodega ficticia; personas, parcelas y datos son de muestra.</p>
        <div class="post__share">
          <span class="eyebrow">Compartir esta nota</span>
          <div class="cluster">
            <button class="btn btn--ghost btn--sm" type="button" data-copy-link>Copiar enlace</button>
            <a class="btn btn--ghost btn--sm" href="${mailto}">Enviar por mail</a>
          </div>
          <p class="form-note" data-copy-status role="status" aria-live="polite"></p>
        </div>
      </footer>
    </div>
  </article>

  <section class="section section--surface">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "Los vinos de esta nota",
        title: "Para abrir<br>mientras <em>leés</em>.",
        aside: "Las etiquetas que aparecen en el texto, con su ficha completa: suelo, crianza, guarda y maridaje.",
      })}
      <div class="related">
        ${related.map((w, i) => card(w, i + 1, { tools: false })).join("\n        ")}
      </div>
    </div>
  </section>

  <section class="section" id="seguir">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "Seguir leyendo",
        title: "Otras notas<br>del <em>cuaderno</em>.",
        aside: "La misma finca contada desde el suelo, la cosecha y la cava.",
      })}
      <div class="diario-grid diario-grid--tres">
        ${others.map((n) => noteCard(n)).join("\n        ")}
      </div>
      <div class="cluster" style="margin-top:2rem"><a class="arrow-link" href="diario.html">Ver todas las notas <span aria-hidden="true">→</span></a></div>
    </div>
  </section>
</main>
${footer()}
${overlays()}
</body>
</html>`;
}
