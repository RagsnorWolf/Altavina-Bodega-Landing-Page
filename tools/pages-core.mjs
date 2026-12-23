// ALTAVIÑA — páginas núcleo: inicio, catálogo, ficha, bodega, cava, maridajes.

import { WINES, getWine, bottleImg, RENDERED, price, TYPE_LABEL, drinkState, STRUCTURE_LABELS } from "../assets/js/data/wines.js";
import { EXPERIENCES } from "../assets/js/data/experiences.js";
import { DISHES, DISH_GROUPS } from "../assets/js/data/pairings.js";
import { SITE } from "../assets/js/data/site.js";
import { PHOTOS } from "../assets/js/data/photos.js";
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
  toolsFor,
  specRows,
  structureBars,
  windowBar,
  seal,
  photo,
  photoCredit,
} from "./parts.mjs";
import { editorialTeaser } from "./pages-editorial.mjs";

const px = (n) => new Intl.NumberFormat("es-AR").format(n);

const PLOT_PHOTO = {
  tinto: { name: "racimo", alt: "Racimo de uvas Malbec oscuras entre hojas de vid (fotografía de ambientación)" },
  blanco: { name: "vinedo-andes", alt: "Hileras de viña frente a la cordillera de los Andes (fotografía de ambientación)" },
  rosado: { name: "atardecer", alt: "Viñedo al anochecer bajo un cielo cálido (fotografía de ambientación)" },
  espumante: { name: "cava-cafayate", alt: "Barricas apiladas en una cava, iluminadas desde arriba (fotografía de ambientación)" },
};

/** Imagen social: el ancho más grande que no pase de 1600 px (o 1400 si existe). */
function ogPhoto(name) {
  const p = PHOTOS[name];
  if (!p) throw new Error(`Foto desconocida: ${name}`);
  if (p.widths.includes(1400)) return `assets/img/photos/${name}-1400.webp`;
  return `assets/img/photos/${name}-${p.widths[p.widths.length - 1]}.webp`;
}

/** Chip corto de crianza: el detalle completo vive en la tabla de la ficha. */
function agingTag(text) {
  const m = /^(\d+)\s*meses/i.exec(text);
  if (!m) return text;
  const wood = /roble|foudre|barrica/i.test(text) ? "roble" : /lías|lias/i.test(text) ? "lías" : "";
  return wood ? `${m[1]} meses · ${wood}` : `${m[1]} meses`;
}

function contours() {
  return `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="1">
      <path class="cota-line" d="M-40 620c210-40 320-140 470-150s260 92 430 60 300-150 620-96"/>
      <path class="cota-line" style="animation-delay:.75s" d="M-40 690c220-52 330-150 500-158s250 92 420 58 320-142 600-92"/>
      <path class="cota-line" style="animation-delay:.95s" d="M-40 760c230-56 350-158 520-164s260 94 430 60 330-140 590-90"/>
    </g>
    <g fill="none" stroke="var(--accent-text)" stroke-opacity=".55" stroke-width="1">
      <path d="M1136 560v-92h58v-64" stroke-dasharray="3 5"/>
      <circle cx="1136" cy="468" r="3" fill="var(--accent-text)" stroke="none"/>
    </g>
    <text x="1204" y="404" fill="currentColor" fill-opacity=".62" font-family="ui-monospace, monospace" font-size="10" letter-spacing="2">COTA 1180</text>
  </svg>`;
}

function soilSvg() {
  return `<svg class="soil-svg" viewBox="0 0 560 420" role="img" aria-label="Perfil de suelo: 30 cm de suelo franco-arenoso, 90 cm de calcáreo activo, 140 cm hasta roca madre">
  <rect x="0" y="0" width="560" height="420" fill="none"/>
  <rect x="40" y="40" width="480" height="60" fill="#c9b48d" fill-opacity=".55"/>
  <rect x="40" y="100" width="480" height="120" fill="#b99a6a" fill-opacity=".3"/>
  <rect x="40" y="220" width="480" height="120" fill="#8c7452" fill-opacity=".22"/>
  <rect x="40" y="340" width="480" height="40" fill="#4b3d2e" fill-opacity=".25"/>
  <g stroke="currentColor" stroke-opacity=".45" stroke-width="1" fill="none">
    <path d="M40 40h480M40 100h480M40 220h480M40 340h480M40 380h480"/>
    <path d="M40 40v340M520 40v340"/>
  </g>
  <g stroke="currentColor" stroke-opacity=".5" fill="none">
    <path d="M120 100c-4 46 14 92 8 150s8 70 4 90" stroke-width="1.4"/>
    <path d="M160 100c2 52-10 84-4 132s-8 66-2 96" stroke-width="1.2"/>
    <path d="M220 100c6 42-8 78-2 128s-6 60 0 92" stroke-width="1.4"/>
    <path d="M300 100c-2 40 10 82 2 130s4 62 0 90" stroke-width="1.2"/>
    <path d="M360 100c4 48-12 76-4 126s-6 64 2 94" stroke-width="1.4"/>
    <path d="M140 240c10 8 22 8 32 0M250 280c12 9 24 9 36 0M320 210c10 8 24 8 34 0"/>
  </g>
  <g fill="currentColor" fill-opacity=".55">
    <circle cx="182" cy="86" r="2.4"/><circle cx="238" cy="118" r="2"/><circle cx="290" cy="80" r="2.6"/>
    <circle cx="330" cy="146" r="2.2"/><circle cx="404" cy="104" r="2"/><circle cx="126" cy="128" r="2.2"/>
  </g>
  <text x="44" y="28">0 cm · superficie</text>
  <text x="524" y="28" text-anchor="end">franco-arenoso</text>
  <text x="44" y="88">30 cm</text>
  <text x="524" y="88" text-anchor="end">calcáreo activo</text>
  <text x="44" y="208">90 cm</text>
  <text x="524" y="208" text-anchor="end">canto rodado</text>
  <text x="44" y="330">140 cm</text>
  <text x="524" y="330" text-anchor="end">roca madre</text>
</svg>`;
}

const HERO_PROMISE = {
  "cima-1210": "El gran vino de la casa: Malbec de la hilera superior de La Alta, veinte meses en foudre y 1.200 botellas numeradas.",
  "pedernal": "Cabernet Franc de una sola parcela: pimienta negra, mora y un filo de sílex que corta como piedra.",
  "noche-alta": "El gran espumante de la casa: extra brut, cuarenta y ocho meses sobre lías y una mousse que no se apura.",
  "cota-1180": "La parcela que le da nombre a la bodega: doce meses en foudre y una mineralidad que no se olvida.",
  "hormiga-negra": "El Malbec de la hilera más alta: 1.210 metros, edición limitada de 3.200 botellas.",
  "altavina-malbec": "El Malbec de todos los días: fruta roja, piedra y una acidez que refresca la mesa.",
};

/** Hero de portada: carrusel de vinos con render real, anillo y progreso. */
function homeHero(wines) {
  const first = wines[0];
  const shortPlot = (w) => String(w.plot.name).split("·")[0].trim();
  return `<section class="hero" data-hero data-cota="1210" data-cota-label="Cordillera" aria-roledescription="carrusel" aria-label="Vinos destacados de Altavina">
    <div class="hero__media" data-hero-media>
      <picture>
        <source media="(max-width: 760px)" type="image/avif" srcset="assets/img/photos/hero-valle-m-480.avif 480w, assets/img/photos/hero-valle-m-900.avif 900w, assets/img/photos/hero-valle-m-1200.avif 1200w" sizes="100vw">
        <source type="image/avif" srcset="assets/img/photos/hero-valle-960.avif 960w, assets/img/photos/hero-valle-1600.avif 1600w, assets/img/photos/hero-valle-2400.avif 2400w" sizes="100vw">
        <source media="(max-width: 760px)" type="image/webp" srcset="assets/img/photos/hero-valle-m-480.webp 480w, assets/img/photos/hero-valle-m-900.webp 900w, assets/img/photos/hero-valle-m-1200.webp 1200w" sizes="100vw">
        <source type="image/webp" srcset="assets/img/photos/hero-valle-960.webp 960w, assets/img/photos/hero-valle-1600.webp 1600w, assets/img/photos/hero-valle-2400.webp 2400w" sizes="100vw">
        <img src="assets/img/photos/hero-valle-960.webp" width="1600" height="900" alt="Viñedo al atardecer en el valle, frente a la cordillera de los Andes (fotografía de ambientación)" fetchpriority="high" decoding="async">
      </picture>
    </div>
    <div class="hero__veil" aria-hidden="true"></div>
    <canvas class="hero__canvas" data-hero-canvas aria-hidden="true"></canvas>
    <div class="hero__contours" aria-hidden="true">${contours()}</div>
    <div class="hero__inner">
      <div class="hero__copy">
        <div class="hero__top">
          <span>Los Chacayes · Valle de Uco</span>
          <span>33°43′S · 69°23′W</span>
          <span>Desde 1998</span>
        </div>
        <h1 class="hero__title"><span>La altura</span><span>tiene su <em>medida</em></span></h1>
        <p class="hero__promise" data-hero-promise>${esc(HERO_PROMISE[first.id])}</p>
        <div class="hero__actions">
          <a class="btn btn--solid" href="experiencias.html#reservar">Reservar una visita</a>
          <a class="btn" href="vinos.html">Ver los doce vinos</a>
        </div>
        <dl class="hero__meta">
          <div><dt>Altitud</dt><dd><span data-count="1180" data-format="es">1.180</span> <small>m</small></dd></div>
          <div><dt>Hectáreas</dt><dd><span data-count="84">84</span></dd></div>
          <div><dt>Etiquetas</dt><dd><span data-count="12" data-pad="2">12</span></dd></div>
        </dl>
      </div>
      <div class="hero__stage" data-hero-stage data-active-id="${first.id}">
        <div class="hero__showcase" data-hero-showcase>
          <span class="hero__ghost" data-hero-ghost aria-hidden="true">01</span>
          <div class="hero__ring" aria-hidden="true">
            <svg viewBox="0 0 200 200" focusable="false">
              <defs><path id="hero-ring-path" d="M100,100 m-84,0 a84,84 0 1,1 168,0 a84,84 0 1,1 -168,0"/></defs>
              <text><textPath href="#hero-ring-path" startOffset="0">COSECHA MANUAL · VALLE DE UCO · 1.210 M · LOS CHACAYES · SERIE CORTA · </textPath></text>
            </svg>
          </div>
          <div class="hero__glow" aria-hidden="true"></div>
          <div class="hero__bottle-wrap" data-hero-tilt>
            ${wines
              .map((w, i) => {
                const base = `assets/img/render/${w.id}-hero`;
                return `<img class="hero__bottle${i === 0 ? " is-active" : ""}" data-hero-img data-id="${w.id}" src="${base}-640.webp" srcset="${base}-480.webp 480w, ${base}-640.webp 640w" sizes="(max-width: 1040px) 38vw, 200px" width="640" height="1920" alt="${i === 0 ? `Botella de ${esc(w.name)} ${w.vintage}, render fotorrealista de estudio` : ""}"${i === 0 ? "" : ' aria-hidden="true"'} loading="${i === 0 ? "eager" : "lazy"}"${i === 0 ? ' fetchpriority="high"' : ""} decoding="async" draggable="false">`;
              })
              .join("\n            ")}
            <img class="hero__tt" data-hero-tt src="assets/img/render/turntable/frame-05.webp" width="330" height="990" alt="" aria-hidden="true" draggable="false" decoding="async">
          </div>
          <span class="hero__drag" data-hero-drag-hint aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" focusable="false"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>
            Girá la botella <em>· arrastrá</em>
          </span>
        </div>
        <div class="hero__caption">
          <div class="hero__caption-main">
            <span class="hero__caption-name" data-hero-name>${esc(first.name)} · ${first.vintage}</span>
            <span class="hero__caption-meta" data-hero-meta>${px(first.altitude)} m · ${esc(shortPlot(first))} · ${esc(first.varietal)}</span>
          </div>
          <a class="hero__caption-link" data-hero-link href="vino-${first.id}.html">Ver ficha <span aria-hidden="true">↗</span></a>
        </div>
        <div class="hero__controls">
          <button class="hero__arrow" type="button" data-hero-prev aria-label="Vino anterior">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>
          </button>
          <div class="hero__dots" role="group" aria-label="Elegir vino destacado">
            ${wines
              .map(
                (w, i) => `<button class="hero__dot${i === 0 ? " is-active" : ""}" type="button" data-hero-dot data-id="${w.id}" data-name="${esc(w.name)}" data-vintage="${w.vintage}" data-meta="${px(w.altitude)} m · ${esc(shortPlot(w))} · ${esc(w.varietal)}" data-promise="${esc(HERO_PROMISE[w.id])}" data-href="vino-${w.id}.html" data-turntable="${w.id === "cota-1180" ? "1" : "0"}" aria-current="${i === 0 ? "true" : "false"}">
              <span class="hero__dot-head"><span class="hero__dot-num">${String(i + 1).padStart(2, "0")}</span><span class="hero__dot-name">${esc(w.name)}</span></span>
              <span class="hero__dot-bar" aria-hidden="true"><i></i></span>
            </button>`
              )
              .join("\n            ")}
          </div>
          <button class="hero__arrow" type="button" data-hero-next aria-label="Vino siguiente">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m9.5 5 7 7-7 7"/></svg>
          </button>
        </div>
        <p class="sr-only" data-hero-live aria-live="polite"></p>
      </div>
    </div>
    <a class="hero__scroll" href="#manifiesto"><span>Descender</span><i aria-hidden="true"></i></a>
  </section>`;
}

/* ── inicio ───────────────────────────────────────────────── */

/** Tarjeta grande de la selección de íconos: render de escena + ficha. */
function iconCard(wine, i) {
  const href = `vino-${wine.id}.html`;
  return `<article class="icon-card" data-reveal data-tilt style="--i:${i}">
  <a class="icon-card__media" href="${href}" aria-label="${esc(wine.name)} ${wine.vintage}: ver ficha">
    <img src="assets/img/render/${wine.id}-beauty.webp" width="780" height="1040" alt="Render de escena de la botella ${esc(wine.name)} ${wine.vintage} junto a una copa de vino, sobre mesa de madera con jardín al atardecer" loading="lazy" decoding="async">
    <span class="icon-card__index mono" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
    <span class="icon-card__tag mono" aria-hidden="true">${esc(wine.varietal)} · ${wine.vintage}</span>
  </a>
  <div class="icon-card__body">
    <p class="eyebrow eyebrow--accent">${esc(wine.plot.name)} · ${px(wine.altitude)} m</p>
    <h3><a href="${href}">${esc(wine.name)}</a></h3>
    <p class="icon-card__note">${esc(wine.summary)}</p>
    <div class="icon-card__foot">
      <span class="price">${price(wine.price)}<small>${wine.format} · cosecha ${wine.vintage}</small></span>
      <a class="arrow-link" href="${href}">Ver ficha <span aria-hidden="true">→</span></a>
    </div>
  </div>
</article>`;
}

export function home() {
  const featured = WINES.filter((w) => w.featured).slice(0, 3);
  const icons = WINES.filter((w) => w.icon);
  const keep = ["gran-altavina", "reserva-de-familia", "metodo-tradicional"].map(getWine).filter(Boolean);
  const heroWines = ["cima-1210", "pedernal", "noche-alta", "cota-1180"].map(getWine).filter(Boolean);
  const hormiga = getWine("hormiga-negra");
  const hormigaRender = RENDERED[hormiga.id]?.beauty;
  const descentWines = ["gran-altavina", "piedra-negra", "cota-1180"]
    .map((id) => WINES.find((w) => w.id === id))
    .filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Winery",
    name: "Altavina",
    description:
      "Bodega ficticia de altura en Los Chacayes, Valle de Uco. Doce etiquetas de parcela a 1.180–1.210 m s.n.m.",
    url: SITE.url,
    image: `${SITE.url}/assets/img/og.jpg`,
    telephone: SITE.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Ruta 92 km 12,5",
      addressLocality: "Los Chacayes",
      addressRegion: "Mendoza",
      addressCountry: "AR",
    },
    geo: { "@type": "GeoCoordinates", latitude: -33.72, longitude: -69.39 },
    foundingDate: "1998",
    priceRange: "$$",
    openingHours: "Tu-Sa 10:00-18:00",
    disclaimer: SITE.demo,
  };

  return `${head({
    title: "",
    description:
      "Altavina: bodega ficticia de altura en Los Chacayes, Valle de Uco. Doce vinos de parcela entre 1.180 y 1.210 m, cosecha manual y series cortas. Sitio de demostración.",
    file: "index.html",
    jsonLd,
    imageAlt: "Viñedo al atardecer en el Valle de Uco, frente a la cordillera de los Andes (fotografía de ambientación)",
    preload: `<link rel="preload" as="image" type="image/avif" media="(min-width: 761px)" imagesrcset="assets/img/photos/hero-valle-960.avif 960w, assets/img/photos/hero-valle-1600.avif 1600w, assets/img/photos/hero-valle-2400.avif 2400w" imagesizes="100vw" fetchpriority="high">
  <link rel="preload" as="image" type="image/avif" media="(max-width: 760px)" imagesrcset="assets/img/photos/hero-valle-m-480.avif 480w, assets/img/photos/hero-valle-m-900.avif 900w, assets/img/photos/hero-valle-m-1200.avif 1200w" imagesizes="100vw" fetchpriority="high">`,
  })}
<body data-page="home">
${header("home")}
${altimeter()}

<main id="contenido">
  ${homeHero(heroWines)}

  <div class="demo-strip"><div class="wrap"><p><b>Demo</b> Bodega, vinos, precios y disponibilidad son ficticios. El sitio funciona de punta a punta sin servidor.</p></div></div>

  <section class="section" id="manifiesto" data-cota="1200" data-cota-label="El valle">
    <div class="wrap">
      <div class="manifesto" data-reveal>
        <div>
          <p class="eyebrow">01 — La casa</p>
          <h2 class="section-title">No hacemos vino de valle. Hacemos vino de <em>un punto</em> del valle.</h2>
        </div>
        <div class="manifesto__aside">
          <p>El Valle de Uco es una franja de tierra entre la cordillera y el desierto. En Los Chacayes el suelo es calcáreo, el agua se cuenta y la diferencia entre el día y la noche supera los 18 grados. Ahí plantamos ocho parcelas chicas y las trabajamos por separado.</p>
          <p class="mono muted">33°43′S · 69°23′W · 1.180 m s.n.m.</p>
          <a class="arrow-link" href="bodega.html">Conocer la bodega <span>→</span></a>
        </div>
      </div>
      <div class="stat-row" style="margin-top:clamp(2.5rem,5vw,4rem)" data-reveal>
        <div class="stat"><span class="stat__value"><span data-count="1180" data-format="es">1.180</span><span class="stat__unit">m</span></span><span class="stat__label">Altitud de la finca</span></div>
        <div class="stat"><span class="stat__value"><span data-count="84">84</span><span class="stat__unit">ha</span></span><span class="stat__label">Hectáreas plantadas</span></div>
        <div class="stat"><span class="stat__value"><span data-count="12">12</span><span class="stat__unit">etq.</span></span><span class="stat__label">Etiquetas embotelladas</span></div>
        <div class="stat"><span class="stat__value"><span data-count="1998">1998</span><span class="stat__unit">·</span></span><span class="stat__label">Primera cosecha</span></div>
      </div>
    </div>
  </section>

  <section class="descent" data-descent data-cota="1195" data-cota-label="El descenso">
    <div class="descent__stage">
      <div class="descent__glow" aria-hidden="true"></div>
      <div class="descent__inner">
        <div class="descent__copy">
          <p class="eyebrow eyebrow--accent">El descenso · Cota a cota</p>
          <p class="descent__num" aria-hidden="true"><span data-descent-num>${px(descentWines[0]?.altitude ?? 1210)}</span><small>m s.n.m.</small></p>
          <p class="descent__sub">Treinta metros separan la parcela más alta de la más baja. La misma mano, el mismo valle, tres suelos distintos. Bajá con el scroll y mirá cómo cambia el vino.</p>
          <div class="descent__rail" aria-hidden="true">
            <div class="descent__rail-track"><div class="descent__rail-fill" data-descent-rail></div></div>
            <span class="descent__rail-label">1.210 → 1.180</span>
          </div>
        </div>
        <div class="descent__steps">
          ${descentWines
            .map(
              (w, i) => `<article class="descent__step${i === 0 ? " is-active" : ""}" data-descent-step="${i}" data-altitude="${w.altitude}">
            <div class="descent__bottle">${bottleImg(w)}</div>
            <div>
              <p class="descent__meta">Cota ${px(w.altitude)}</p>
              <h3>${esc(w.name)}</h3>
              <p>${esc(w.summary)}</p>
              <dl class="descent__facts">
                <div><dt>Varietal</dt><dd>${esc(w.varietal)} · ${w.vintage}</dd></div>
                <div><dt>Parcela</dt><dd>${esc(String(w.plot.name).split("·")[0].trim())} · ${String(w.plot.ha).replace(".", ",")} ha</dd></div>
                <div><dt>Suelo</dt><dd>${esc(w.soil)}</dd></div>
              </dl>
            </div>
          </article>`
            )
            .join("")}
        </div>
      </div>
    </div>
  </section>

  <section class="theme-paper section section--line" data-cota="1184" data-cota-label="La finca">
    <figure class="finca__band">
      ${photo("valle-banda", { sizes: "100vw", alt: "Viñedos extensos con un camino central y la cordillera rosada bajo nubes al atardecer (fotografía de ambientación)" })}
      <figcaption><span>Los Chacayes · frente oeste · 1.184 m</span>${photoCredit("valle-banda")}</figcaption>
    </figure>
    <div class="wrap" style="padding-top:clamp(2.5rem,5vw,4.5rem)">
      <div class="finca__grid">
        <div class="finca__copy" data-reveal>
          <p class="eyebrow">02 — Cota 1.184</p>
          <h2>Piedra, altura y <em>poca agua</em>.</h2>
          <p>El perfil calcáreo obliga a la raíz a buscar agua y minerales por su cuenta. Nosotros no la ayudamos: la planta produce poco y madura concentrada. Rendimientos de 5.500 kilos por hectárea, la mitad del promedio mendocino.</p>
          <p>La noche de altura hace el resto. Dieciocho grados de amplitud térmica preservan acidez y aromas que abajo, con el calor quieto, no aparecen.</p>
          <a class="arrow-link" href="bodega.html#suelo" style="margin-top:1.5rem">Ver el perfil de suelo <span>→</span></a>
        </div>
        <figure class="finca__figure" data-reveal>
          ${soilSvg()}
          <figcaption>Perfil esquemático de la parcela 4. Profundidad efectiva: 140 cm hasta roca madre. Diagrama de demostración.</figcaption>
        </figure>
      </div>
      <dl class="plot-note" style="margin-top:clamp(2rem,4vw,3rem)">
        <div><dt>Suelo</dt><dd><b>Calcáreo activo</b></dd></div>
        <div><dt>Amplitud térmica</dt><dd><b>18 °C</b></dd></div>
        <div><dt>Riego</dt><dd><b>Goteo, concesión propia</b></dd></div>
        <div><dt>Cosecha</dt><dd><b>Manual, de noche</b></dd></div>
      </dl>
    </div>
  </section>

  <section class="section icons" id="iconos" data-cota="1205" data-cota-label="Los íconos">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "Selección de la casa",
        title: "Los íconos.<br>Tres botellas, <em>tres alturas</em>.",
        aside:
          "Lo que la casa guarda para las mejores añadas: Malbec de la hilera superior de La Alta, Cabernet Franc del bloque de piedra y un extra brut de 48 meses sobre lías. Tiradas cortas, numeradas una por una.",
      })}
      <div class="icon-grid" data-icons>
        ${icons.map((w, i) => iconCard(w, i)).join("\n")}
      </div>
      <p class="form-note" style="margin-top:1.75rem">Renders de escena hechos en Blender 5.3 (Cycles). Bodega, vinos, precios y disponibilidad son ficticios.</p>
    </div>
  </section>

  <section class="section" data-cota="1150" data-cota-label="El catálogo">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "03 — Catálogo",
        title: "Doce etiquetas.<br>Ninguna de más.",
        aside:
          "Cada vino sale de una parcela identificada. La añada, la altitud y el suelo están en la ficha, sin letra chica. Empezá por los tres que definen la casa.",
      })}
      <div class="home-wines">
        ${featured.map((w, i) => card(w, i + 1)).join("\n")}
        <a class="home-wines__all" href="vinos.html">
          <span>
            <span class="eyebrow">Catálogo completo</span>
            <span class="big-arrow" aria-hidden="true">↗</span>
          </span>
          <span>
            <strong class="serif" style="font-size:1.5rem;display:block;margin-bottom:.4rem">Las ocho parcelas</strong>
            <p>Tintos, blancos, rosado y espumante. Filtros por varietal, cosecha y precio; ficha con guarda y maridaje.</p>
          </span>
          <span class="arrow-link">Ver el catálogo <span>→</span></span>
        </a>
      </div>
    </div>
  </section>

  <section class="section edition" id="edicion-limitada" data-cota="1210" data-cota-label="La hilera más alta">
    <span class="edition__ghost" aria-hidden="true">3.200</span>
    <div class="wrap">
      <div class="edition__grid">
        <div class="edition__copy" data-reveal>
          <p class="eyebrow eyebrow--accent">04 — Edición limitada</p>
          <h2 class="section-title edition__title">Hormiga Negra.<br>Lo que crece en la <em>hilera</em> más alta.</h2>
          <p class="edition__lead">${esc(hormiga.summary)}</p>
          <p>En la hilera superior de la parcela 9 «La Alta», a 1.210 metros, el viento corre más fuerte y la noche pesa más. Ahí nace el Malbec más vertical de la casa: dieciséis meses en foudre de roble francés, doce meses en botella y una acidez que sostiene el trago.</p>
          <dl class="edition__facts">
            <div><dt>Botellas</dt><dd>3.200 <small>numeradas</small></dd></div>
            <div><dt>Altitud</dt><dd>1.210 <small>m s.n.m.</small></dd></div>
            <div><dt>Crianza</dt><dd>16 <small>meses en foudre</small></dd></div>
            <div><dt>Parcela</dt><dd>9 <small>La Alta · hilera superior</small></dd></div>
          </dl>
          <div class="edition__actions">
            <a class="btn btn--solid" href="vino-${hormiga.id}.html">Conocer Hormiga Negra</a>
            <span class="edition__price">${price(hormiga.price)} <small>· ${hormiga.format} · cosecha ${hormiga.vintage}</small></span>
          </div>
          <p class="form-note">Edición de demostración: vino, bodega y disponibilidad son ficticios.</p>
        </div>
        <figure class="edition__media" data-reveal>
          ${
            hormigaRender
              ? `<img src="assets/img/render/${hormiga.id}-beauty.webp" width="780" height="1040" alt="Render de escena de la botella Hormiga Negra ${hormiga.vintage} junto a una copa de vino, sobre mesa de madera con jardín al atardecer" loading="lazy" decoding="async">`
              : ""
          }
          <figcaption>
            <span class="eyebrow eyebrow--accent">Render de escena</span>
            <span class="mono">Hormiga Negra ${hormiga.vintage} · Malbec de 1.210 m · Blender Cycles</span>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section class="section section--surface" data-cota="1100" data-cota-label="El proceso">
    <div class="wrap">
      <div class="process">
        <div class="process__sticky" data-reveal>
          <p class="eyebrow">05 — El proceso</p>
          <h2>Del suelo a la botella, <em>sin atajos</em>.</h2>
          <p>Cinco decisiones que repetimos cada año. Ninguna se puede apurar y ninguna se toma por costumbre: cada parcela tiene su propio calendario.</p>
          <a class="arrow-link" href="bodega.html#proceso" style="margin-top:1.5rem">Ver el proceso completo <span>→</span></a>
        </div>
        <div class="process__list">
          <div class="process-step" data-reveal>
            <span class="process-step__num">01</span>
            <div><h3>Cobertura viva</h3><p>Trébol entre hileras, sin herbicidas. La planta compite con la cobertura, produce menos racimos y madura más concentrada.</p><div class="process-step__meta"><span class="tag">Invierno</span><span class="tag">Sin labranza profunda</span></div></div>
          </div>
          <div class="process-step" data-reveal>
            <span class="process-step__num">02</span>
            <div><h3>Riego deficitario</h3><p>Concesión propia y sensores de suelo bloque por bloque. Regamos la mitad de lo que pide el viñedo; el estrés se mide, no se adivina.</p><div class="process-step__meta"><span class="tag">Sensores por parcela</span><span class="tag">Concesión de agua</span></div></div>
          </div>
          <div class="process-step" data-reveal>
            <span class="process-step__num">03</span>
            <div><h3>Cosecha nocturna</h3><p>Cortamos de noche, a mano, en cajas de 12 kilos. La uva entra a 12 °C y se selecciona racimo por racimo antes de fermentar.</p><div class="process-step__meta"><span class="tag">Marzo–abril</span><span class="tag">Manual</span></div></div>
          </div>
          <div class="process-step" data-reveal>
            <span class="process-step__num">04</span>
            <div><h3>Fermentación lenta</h3><p>Levaduras indígenas en hormigón y huevo de hormigón, entre 22 y 24 °C. Temperatura baja para preservar aromas y acidez.</p><div class="process-step__meta"><span class="tag">22–24 °C</span><span class="tag">Levaduras propias</span></div></div>
          </div>
          <div class="process-step" data-reveal>
            <span class="process-step__num">05</span>
            <div><h3>Crianza medida</h3><p>Barricas de 400 litros de roble francés de segundo y tercer uso, u hormigón para los vinos que no deben saber a madera. De 8 a 24 meses.</p><div class="process-step__meta"><span class="tag">Roble francés</span><span class="tag">Hormigón</span></div></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  ${editorialTeaser()}

  <section class="section" data-cota="1050" data-cota-label="La cava">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "07 — Guarda",
        title: "Cada botella tiene<br>una <em>ventana</em>.",
        aside:
          "No todo se abre hoy. La cava calcula el estado de guarda de cada etiqueta y te dice cuál conviene descorchar primero.",
      })}
      <div class="cava-band" data-reveal>
        <div class="cava-band__copy">
          <p class="eyebrow">Herramienta real</p>
          <h2>Tu cava, con fecha de apertura.</h2>
          <p>Guardá etiquetas y el sitio cruza la añada con la ventana de guarda de cada vino: joven, en su punto, para beber ahora o fuera de ventana.</p>
          <div class="cluster" style="margin-top:.5rem">
            <a class="btn btn--solid" href="cava.html">Abrir mi cava</a>
            <a class="arrow-link" href="comparar.html">Comparar vinos <span>→</span></a>
          </div>
        </div>
        <div class="cava-band__list">
          ${keep
            .map((w) => {
              const st = drinkState(w);
              const cls = ["optimo", "beber"].includes(st.key) ? "pill--now" : st.key === "joven" ? "pill--keep" : "pill--past";
              return `<div class="cava-mini">
                <div><p class="cava-mini__name">${esc(w.name)}</p><p class="cava-mini__meta">${w.vintage} · ventana ${w.window.from}–${w.window.to} · pico ${w.window.peak}</p></div>
                <span class="pill ${cls}">${st.label}</span>
              </div>`;
            })
            .join("")}
        </div>
      </div>
    </div>
  </section>

  <section class="section section--surface" data-cota="980" data-cota-label="La visita">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "08 — Experiencias",
        title: "Venir es la mejor forma<br>de entender <em>el vino</em>.",
        aside:
          "Cuatro propuestas, de una hora a una mañana entera de cosecha. Grupos chicos, cupo real por franja y reserva con código.",
      })}
      <div class="exp-grid">
        ${EXPERIENCES.slice(0, 3)
          .map(
            (e, i) => `<a class="exp-card" href="experiencias.html#reservar" data-reveal>
          <div class="exp-card__top"><span>${String(i + 1).padStart(2, "0")}</span><span>${e.duration} min</span></div>
          <h3>${esc(e.name)}</h3>
          <p>${esc(e.summary)}</p>
          <div class="exp-card__foot"><span class="mono">${price(e.price)} /persona</span><span class="eyebrow">Reservar ↗</span></div>
        </a>`
          )
          .join("")}
      </div>
      <div class="cluster" style="margin-top:2rem"><a class="arrow-link" href="experiencias.html">Ver las cuatro experiencias <span>→</span></a></div>
    </div>
  </section>

  <section class="section" data-cota="950" data-cota-label="El club">
    <div class="wrap">
      <div class="club-band" data-reveal>
        <div>
          <p class="eyebrow">09 — Club privado</p>
          <h2>Cada añada, <em>antes</em> que el resto.</h2>
        </div>
        <div class="club-band__aside">
          <p>Asignación anual de botellas, prioridad en visitas y acceso a vinos de tirada mínima. Tres niveles, cupo limitado a 300 socios.</p>
          <div class="stat-row" style="grid-template-columns:repeat(2,1fr);margin-top:1.5rem">
            <div class="stat" style="border-right:1px solid var(--line)"><span class="stat__value">271</span><span class="stat__label">Socios actuales</span></div>
            <div class="stat" style="border-right:0;padding-left:1.5rem"><span class="stat__value">300</span><span class="stat__label">Cupo total</span></div>
          </div>
          <div class="cluster" style="margin-top:1.5rem"><a class="btn btn--solid" href="club.html#solicitud">Solicitar ingreso</a><a class="arrow-link" href="club.html">Los tres niveles <span>→</span></a></div>
        </div>
      </div>
    </div>
  </section>

  <section class="section section--tight" data-cota="920" data-cota-label="El acceso">
    <div class="wrap">
      <div class="contact-band">
        <div>
          <p class="eyebrow">10 — Visitanos</p>
          <h2 class="section-title" style="font-size:clamp(2.1rem,1.6rem+3vw,4.2rem);margin-top:1rem">Ruta 92 km 12,5.<br>Los Chacayes.</h2>
          <a class="contact-band__mail" href="mailto:${SITE.email}" style="margin-top:1.5rem">${SITE.email}</a>
        </div>
        <dl class="contact-band__data">
          <div><dt>Reservas</dt><dd><a href="tel:${SITE.phoneHref}">${SITE.phone}</a></dd></div>
          <div><dt>Horario</dt><dd>${SITE.hours}</dd></div>
          <div><dt>Distancia</dt><dd>45 min de Tunuyán · 1 h 20 de Mendoza</dd></div>
          <div><dt>Traslados</dt><dd>Privados, coordinados al reservar</dd></div>
        </dl>
      </div>
      <div class="cluster" style="margin-top:2rem"><a class="btn btn--solid" href="experiencias.html#reservar">Reservar visita</a><a class="btn btn--ghost" href="contacto.html">Cómo llegar</a></div>
    </div>
  </section>
</main>

${footer()}
${overlays()}
</body>
</html>`;
}

/* ── catálogo ─────────────────────────────────────────────── */

export function vinos() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Catálogo de vinos Altavina",
    numberOfItems: WINES.length,
    itemListElement: WINES.map((w, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE.url}/vino-${w.id}.html`,
      name: `${w.name} ${w.vintage}`,
    })),
  };

  return `${head({
    title: "Vinos",
    description:
      "Catálogo de Altavina: doce vinos de parcela entre 1.180 y 1.210 metros en Los Chacayes, Valle de Uco. Fichas con suelo, crianza, guarda y maridaje. Demostración.",
    file: "vinos.html",
    jsonLd,
  })}
<body data-page="vinos">
${header("vinos")}
<main id="contenido">
  ${pageHead({
    eyebrow: "Catálogo",
    title: "Doce vinos.<br>Ocho parcelas.",
    lead:
      "Cada etiqueta viene de un bloque identificado de la finca. Filtrá por tipo, varietal, cosecha o precio, y entrá a la ficha con notas de cata, guarda y maridaje.",
    crumbs: `<nav class="crumbs" aria-label="Migas de pan"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Vinos</span></nav>`,
    aside: `<p class="mono muted" style="margin-top:1rem">1.180–1.210 m s.n.m. · Los Chacayes</p>`,
  })}

  <div class="catalog-bar">
    <div class="wrap catalog-bar__row">
      <div class="catalog-bar__filters">
        <div class="chips" role="group" aria-label="Filtrar por tipo">
          <button class="chip" type="button" data-filter-type="todos" aria-pressed="true">Todos</button>
          <button class="chip" type="button" data-filter-type="tinto" aria-pressed="false">Tintos</button>
          <button class="chip" type="button" data-filter-type="blanco" aria-pressed="false">Blancos</button>
          <button class="chip" type="button" data-filter-type="rosado" aria-pressed="false">Rosados</button>
          <button class="chip" type="button" data-filter-type="espumante" aria-pressed="false">Espumantes</button>
        </div>
        <select data-filter-varietal aria-label="Filtrar por varietal">
          <option value="todos">Varietal: todos</option>
          <option value="malbec">Malbec</option>
          <option value="franc">Cabernet Franc</option>
          <option value="corte">Cortes</option>
          <option value="chardonnay">Chardonnay</option>
        </select>
        <select data-filter-vintage aria-label="Filtrar por cosecha">
          <option value="todos">Cosecha: todas</option>
          ${[...new Set(WINES.map((w) => w.vintage))].sort((a, b) => b - a).map((y) => `<option value="${y}">${y}</option>`).join("")}
        </select>
        <select data-filter-price aria-label="Filtrar por precio">
          <option value="todos">Precio: todos</option>
          <option value="bajo">Hasta $30.000</option>
          <option value="medio">$30.000 a $60.000</option>
          <option value="alto">Más de $60.000</option>
        </select>
        <button class="chip" type="button" data-filter-reset>Limpiar</button>
      </div>
      <div class="catalog-bar__filters">
        <span class="catalog-bar__count" data-catalog-count>${WINES.length} vinos</span>
        <select data-sort aria-label="Ordenar">
          <option value="curaduria">Orden: curaduría</option>
          <option value="precio-asc">Precio: menor a mayor</option>
          <option value="precio-desc">Precio: mayor a menor</option>
          <option value="cosecha">Cosecha: más reciente</option>
        </select>
      </div>
    </div>
  </div>

  <section class="section">
    <div class="wrap">
      <h2 class="sr-only">Los doce vinos</h2>
      <div class="catalog-grid" data-catalog-grid>
        ${WINES.map((w, i) => card(w, i + 1)).join("\n")}
      </div>
      <div class="empty" data-catalog-empty hidden style="margin-top:2rem">
        <h2>No hay vinos con esa combinación.</h2>
        <p>Probá quitando un filtro o volviendo al catálogo completo. Hay doce etiquetas disponibles.</p>
        <button class="btn" type="button" data-filter-reset>Ver todos</button>
      </div>
      <p class="form-note" style="margin-top:2rem">Precios en pesos argentinos, botella de 750 ml. Stock y disponibilidad de demostración: nada se procesa ni se envía.</p>
    </div>
  </section>

  <section class="section section--surface section--tight">
    <div class="wrap">
      <div class="manifesto">
        <div><p class="eyebrow">Antes de comprar</p><h2 class="section-title" style="font-size:clamp(2rem,1.5rem+2.6vw,3.4rem)">Probalos <em>en la bodega</em>.</h2></div>
        <div class="manifesto__aside">
          <p>Una hora alcanza para entender por qué la altura cambia todo. Reservá una degustación y después elegí tus botellas con criterio.</p>
          <div class="cluster"><a class="btn btn--solid" href="experiencias.html#reservar">Reservar degustación</a><a class="arrow-link" href="club.html">Ver el club <span>→</span></a></div>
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

/* ── ficha ────────────────────────────────────────────────── */

export function winePage(wine) {
  const index = WINES.findIndex((w) => w.id === wine.id);
  const prev = WINES[(index - 1 + WINES.length) % WINES.length];
  const next = WINES[(index + 1) % WINES.length];
  const related = [prev, next, WINES[(index + 3) % WINES.length]].filter((w) => w.id !== wine.id).slice(0, 3);
  const st = drinkState(wine);
  const ph = PLOT_PHOTO[wine.type] ?? PLOT_PHOTO.tinto;
  // Renders fotorrealistas de Blender por etiqueta (ver RENDERED en wines.js).
  // Sólo Cota 1180 tiene, además, giro de 11 fotogramas y visor propio.
  const render = RENDERED[wine.id] ?? null;
  const isRendered = !!(render && (render.hero || render.beauty));
  const hasTT = !!render?.turntable;

  const rows = [
    ["Varietal", esc(wine.varietal)],
    ["Cosecha", String(wine.vintage)],
    ["Altitud", `${px(wine.altitude)} m s.n.m.`],
    ["Parcela", esc(wine.plot.name)],
    ["Suelo", esc(wine.soil)],
    ["Crianza", esc(wine.aging)],
    ["Servicio", wine.serving],
    ["Guarda", wine.cellar],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${wine.name} ${wine.vintage}`,
    brand: { "@type": "Brand", name: "Altavina" },
    category: "Vino",
    description: wine.summary,
    image: `${SITE.url}/${ogPhoto(ph.name)}`,
    offers: {
      "@type": "Offer",
      price: wine.price,
      priceCurrency: "ARS",
      availability: "https://schema.org/InStock",
      url: `${SITE.url}/vino-${wine.id}.html`,
    },
    additionalProperty: [
      { "@type": "PropertyValue", name: "Varietal", value: wine.varietal },
      { "@type": "PropertyValue", name: "Cosecha", value: String(wine.vintage) },
      { "@type": "PropertyValue", name: "Altitud", value: `${wine.altitude} m s.n.m.` },
      { "@type": "PropertyValue", name: "Suelo", value: wine.soil },
    ],
  };

  return `${head({
    title: `${wine.name} ${wine.vintage}`,
    description: `${wine.name} ${wine.vintage}: ${wine.varietal.toLowerCase()} de ${wine.altitude} m en Los Chacayes. ${wine.summary} Ficha de demostración.`,
    file: `vino-${wine.id}.html`,
    type: "product",
    jsonLd,
    image: ogPhoto(ph.name),
    imageAlt: ph.alt,
  })}
<body data-page="vino">
${header("vinos")}
<main id="contenido">
  <div class="wrap" style="padding-top:clamp(1.5rem,3vw,2.5rem)">
    <nav class="crumbs" aria-label="Migas de pan">
      <a href="index.html">Inicio</a><span aria-hidden="true">/</span>
      <a href="vinos.html">Vinos</a><span aria-hidden="true">/</span>
      <span aria-current="page">${esc(wine.name)}</span>
    </nav>
  </div>

  <section class="section" style="padding-top:clamp(1.5rem,3vw,2.5rem)">
    <div class="wrap">
      <div class="wine-hero">
        <div class="wine-media">
          <div class="wine-media__stage" data-reveal>
            ${bottleImg(wine, { decorative: false, title: `Botella de ${wine.name} ${wine.vintage}${isRendered ? ", render fotorrealista" : ""}`, lazy: false })}
            ${seal(wine)}
          </div>
          <div class="wine-media__tools">
            ${
              isRendered
                ? `<span class="mono muted">Render de escena · ${wine.format}</span>
            ${hasTT ? `<button class="btn btn--ghost btn--sm" type="button" data-open-render>Ver render</button>` : ""}`
                : `<span class="mono muted">Etiqueta ilustrada · ${wine.format}</span>`
            }
          </div>
          ${
            isRendered
              ? `<p class="form-note">Render fotorrealista hecho en Blender 5.3 (Cycles, CPU) con botella, etiqueta y cápsula propias. ${
                  hasTT
                    ? "El visor recorre 11 fotogramas reales: no es 3D en tiempo real."
                    : "Es una imagen ilustrativa del proyecto, no una fotografía del producto."
                }</p>`
              : ""
          }
        </div>

        <div class="wine-panel">
          <div class="wine-panel__head">
            <p class="eyebrow">${TYPE_LABEL[wine.type]} · ${esc(wine.varietal)} · ${esc(wine.plot.name)}</p>
            <h1>${esc(wine.name)}</h1>
            <div class="wine-panel__sub">
              <span class="tag">Cosecha ${wine.vintage}</span>
              <span class="tag">${px(wine.altitude)} m</span>
              <span class="tag">${esc(agingTag(wine.aging))}</span>
              <span class="pill ${["optimo", "beber"].includes(st.key) ? "pill--now" : st.key === "joven" ? "pill--keep" : "pill--past"}">${st.label}</span>
            </div>
          </div>
          <p class="wine-panel__summary">${esc(wine.summary)}</p>

          <div class="buybox" data-buybox="${wine.id}" data-stock="${wine.stock}">
            <div class="buybox__price">
              <strong>${price(wine.price)}</strong>
              <span class="mono muted" data-stock-note>${wine.stock} botellas en esta demostración</span>
            </div>
            <div class="buybox__row">
              <div class="qty" role="group" aria-label="Cantidad">
                <button type="button" data-wq-dec aria-label="Restar una botella">−</button>
                <output data-wq aria-live="polite">1</output>
                <button type="button" data-wq-inc aria-label="Sumar una botella">+</button>
              </div>
              <button class="btn btn--solid" type="button" data-wine-add>Agregar a la selección</button>
            </div>
            <div class="buybox__meta"><span>Envío sin cargo desde $120.000</span><span>Compra de demostración</span><span>${wine.format}</span></div>
            <div class="cluster">
              <button class="btn btn--ghost btn--sm" type="button" data-add-cellar="${wine.id}" aria-pressed="false">
                <span data-cellar-label>Guardar en mi cava</span>
              </button>
              <button class="btn btn--ghost btn--sm" type="button" data-compare-toggle="${wine.id}" aria-pressed="false">Comparar</button>
            </div>
          </div>

          ${specRows(rows)}

          <div class="notice" style="margin-top:1rem">
            <p><b>Guarda:</b> ${st.label}. Ventana ${wine.window.from}–${wine.window.to}, pico en ${wine.window.peak}.${wine.decant ? ` Decantar ${wine.decant}.` : " No necesita decantado."}</p>
          </div>
        </div>
      </div>

      <div class="wine-body">
        <div class="wine-block">
          <h2>En la copa</h2>
          <dl class="spec">
            <dt>Nariz</dt><dd>${esc(wine.nose)}</dd>
            <dt>Boca</dt><dd>${esc(wine.palate)}</dd>
            <dt>Final</dt><dd>${esc(wine.finish)}</dd>
          </dl>
        </div>

        <div class="wine-block">
          <h2>La parcela</h2>
          <p>${esc(wine.plot.name)}, ${wine.plot.ha} hectáreas plantadas en ${wine.plot.planted}. Clon ${esc(wine.plot.clone)}, orientación ${esc(wine.plot.orientation.toLowerCase())} y rendimiento de ${esc(wine.plot.yield)}.</p>
          <dl class="spec" style="margin-top:1rem">
            <dt>Profundidad</dt><dd>${esc(wine.plot.depth)}</dd>
            <dt>Suelo</dt><dd>${esc(wine.soil)}</dd>
            <dt>Altitud</dt><dd>${px(wine.altitude)} m s.n.m.</dd>
          </dl>
        </div>

        ${
          render?.beauty
            ? `<figure class="wine-render" data-reveal>
          <img src="assets/img/render/${wine.id}-beauty.webp" width="780" height="1040" alt="Render de la botella ${esc(wine.name)} ${wine.vintage} junto a una copa de vino, sobre mesa de madera con jardín al atardecer" loading="lazy" decoding="async">
          <figcaption>
            <span class="eyebrow eyebrow--accent">Render de escena</span>
            <strong>${esc(wine.name)} en la mesa.</strong>
            <span>Botella, etiqueta, cápsula, copa y set modelados por código y renderizados en <b>Blender 5.3 · Cycles</b> (CPU, denoise OIDN). La escena es un set de demostración con jardín y bokeh al atardecer; no es una fotografía del producto.</span>
            ${hasTT ? `<button class="btn btn--ghost btn--sm" type="button" data-open-render>Ver giro de 11 fotogramas</button>` : ""}
          </figcaption>
        </figure>`
            : ""
        }

        <figure class="wine-photo wine-photo--wide">
          ${photo(ph.name, { sizes: "(max-width: 980px) 100vw, 1240px", alt: ph.alt })}
          <figcaption>Ambientación: la foto ilustra el paisaje o el oficio, no esta botella ni la finca. ${photoCredit(ph.name, { prefix: "" })}</figcaption>
        </figure>

        <div class="wine-block">
          <h2>Ventana de guarda</h2>
          ${windowBar(wine.window)}
          <p class="small muted" style="margin-top:.75rem">Estado calculado con el año en curso. Guarda declarada: ${wine.cellar}.</p>
        </div>

        <div class="wine-block">
          <h2>Estructura</h2>
          ${structureBars(wine.structure)}
          <p class="small muted" style="margin-top:.75rem">Escala de 1 a 5, medida por el equipo de bodega. Datos de demostración coherentes entre ficha, comparador y motor de maridaje.</p>
        </div>

        <div class="wine-block wine-block--wide">
          <h2>En la mesa</h2>
          <dl class="pair-list">
            ${wine.pairs
              .map((p) => `<div class="pair-item"><dt>${esc(p.dish)}</dt><dd>${esc(p.why)}</dd></div>`)
              .join("")}
          </dl>
          <div class="cluster" style="margin-top:1.25rem"><a class="arrow-link" href="maridajes.html">Probar otro plato en el motor <span>→</span></a></div>
        </div>
      </div>

      <div style="margin-top:clamp(3rem,6vw,5rem)">
        ${sectionHead({ eyebrow: "Seguir leyendo", title: "Otras parcelas.", aside: "La misma finca, otras exposiciones y otros tiempos de crianza." })}
        <div class="related">${related.map((w, i) => card(w, i + 1, { tools: false })).join("")}</div>
      </div>

      <nav class="cluster" style="justify-content:space-between;width:100%;margin-top:clamp(2.5rem,5vw,4rem);border-top:1px solid var(--line);padding-top:1.5rem" aria-label="Otros vinos">
        <a class="arrow-link" href="vino-${prev.id}.html" rel="prev"><span aria-hidden="true">←</span> ${esc(prev.name)}</a>
        <a class="arrow-link" href="vino-${next.id}.html" rel="next">${esc(next.name)} <span aria-hidden="true">→</span></a>
      </nav>
    </div>
  </section>
</main>
${footer()}
${overlays()}
${hasTT ? renderViewer() : ""}
</body>
</html>`;
}

/**
 * Visor del render de Cota 1180 (sólo esa etiqueta): 11 fotogramas reales de
 * Blender que se recorren arrastrando, con flechas, botones o el slider.
 * Sin WebGL ni Three.js: ver assets/js/modules/viewer.js.
 */
function renderViewer() {
  return `<div class="viewer" data-viewer hidden>
  <div class="viewer__stage" data-viewer-stage tabindex="0" role="group" aria-label="Render de Cota 1180: arrastrá para girar la botella">
    <img class="viewer__frame" data-viewer-frame src="assets/img/render/turntable/frame-05.webp" width="330" height="990" alt="Botella de Cota 1180 2021, render fotorrealista en Blender; vista frontal" draggable="false">
  </div>
  <button class="viewer__close drawer__close" type="button" data-close-render aria-label="Cerrar visor del render">✕</button>
  <div class="viewer__bar">
    <div class="viewer__meta">
      <span class="viewer__hint">Render Blender Cycles · 11 fotogramas · arrastrá para girar o usá ← →</span>
      <span class="viewer__angle" data-viewer-angle aria-live="polite">Vista frontal</span>
    </div>
    <div class="viewer__controls">
      <button class="btn btn--sm" type="button" data-viewer-step="-1" aria-label="Girar a la izquierda">←</button>
      <input class="viewer__range" type="range" min="0" max="10" step="1" value="5" data-viewer-range aria-label="Ángulo de giro de la botella" aria-valuetext="Vista frontal">
      <button class="btn btn--sm" type="button" data-viewer-step="1" aria-label="Girar a la derecha">→</button>
      <button class="btn btn--sm" type="button" data-close-render>Cerrar</button>
    </div>
  </div>
</div>`;
}

/* ── bodega ───────────────────────────────────────────────── */

export function bodega() {
  const timeline = [
    ["1998", "Doce hectáreas y una idea", "La familia compra el primer lote en Los Chacayes y planta Malbec en hileras orientadas al oeste. Primera cosecha: 3.200 botellas que no salieron a la venta."],
    ["2006", "La parcela 4", "Se identifica el bloque calcáreo que hoy da origen a Cota 1180. La decisión de embotellar por parcela y no por volumen cambia el rumbo de la bodega."],
    ["2012", "Llega Isabel Arroyo", "Después de diez cosechas en Salta, la enóloga toma la dirección técnica. Baja la intervención, suma hormigón y reduce el uso de madera nueva."],
    ["2019", "Gran Altavina", "La cosecha permite la primera edición de Gran Altavina, sólo de la parcela más alta. Se producen 4.800 botellas con etiqueta ilustrada."],
    ["2024", "Nueve etiquetas, ocho parcelas", "El catálogo suma Hormiga Negra, de la hilera superior de La Alta, y queda en nueve vinos. Ninguna etiqueta supera las 12.000 botellas. La bodega trabaja con el 100 % de energía de origen solar."],
    ["2026", "Tres íconos, doce etiquetas", "Llegan Cima 1210, Pedernal y Noche Alta: la selección de autor de la casa. Tres tiradas cortas y numeradas —1.200, 900 y 850 botellas— que llevan el catálogo a doce vinos sobre las mismas ocho parcelas."],
  ];

  const steps = [
    ["Podas y cobertura", "Cobertura de trébol entre hileras, sin herbicidas. La planta compite con el cover crop, produce menos racimos y madura más concentrada.", ["Invierno", "Sin labranza profunda"]],
    ["Riego por goteo", "Concesión de agua propia y riego deficitario controlado: la mitad de lo que pide el viñedo. Estrés hídrico medido con sensores de suelo, bloque por bloque.", ["Sensores por parcela", "Riego deficitario"]],
    ["Cosecha nocturna", "De noche, a mano, en cajas de 12 kilos. La uva llega a bodega a 12 °C y se selecciona racimo por racimo en mesa.", ["Marzo–abril", "Cajas de 12 kg"]],
    ["Fermentación", "Levaduras indígenas en hormigón y huevo de hormigón. Temperaturas bajas (22–24 °C) para preservar aromas y acidez.", ["22–24 °C", "Levaduras propias"]],
    ["Crianza", "Barricas de 400 litros de roble francés de segundo y tercer uso. Hormigón para los vinos que no deben saber a madera.", ["8 a 24 meses", "Roble francés"]],
    ["Embotellado", "Sin filtrado estéril. Sulfuroso mínimo y ajustado por análisis. Cada botella lleva número de parcela y añada en la etiqueta.", ["Sin frío", "Tirada limitada"]],
  ];

  return `${head({
    title: "La bodega",
    description:
      "Altavina: 84 hectáreas de parcela a 1.180 metros en Los Chacayes, Valle de Uco. Suelo calcáreo, riego deficitario, cosecha nocturna y crianza medida. Bodega ficticia de demostración.",
    file: "bodega.html",
    image: "assets/img/photos/bodega-piedra-1100.webp",
    imageAlt: "Ala de piedra de una bodega al caer la tarde, con la cordillera nevada de fondo (fotografía de ambientación)",
    preload: `<link rel="preload" as="image" type="image/webp" imagesrcset="assets/img/photos/bodega-piedra-640.webp 640w, assets/img/photos/bodega-piedra-800.webp 800w, assets/img/photos/bodega-piedra-1100.webp 1100w" imagesizes="100vw" fetchpriority="high">`,
  })}
<body data-page="bodega">
${header("bodega")}
${altimeter()}
<main id="contenido">
  ${pageHead({
    eyebrow: "La bodega",
    title: "Un lugar.<br>Ocho parcelas.<br>Una sola idea.",
    lead:
      "Altavina nació en 1998 con 12 hectáreas de Malbec en Los Chacayes. Hoy son 84 hectáreas trabajadas por parcela, a 1.180 metros sobre el nivel del mar.",
    crumbs: `<nav class="crumbs" aria-label="Migas de pan"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Bodega</span></nav>`,
    aside: `<p class="mono muted" style="margin-top:1rem">Los Chacayes · 1.180 m s.n.m.</p>`,
  })}

  <figure class="photo-band">
    ${photo("bodega-piedra", { sizes: "100vw", alt: "Ala de piedra de una bodega al caer la tarde, con la cordillera nevada de fondo (fotografía de ambientación)", loading: "eager", fetchpriority: "high", pos: "50% 60%" })}
    <figcaption><span>Ala de piedra · ambientación, no es la bodega Altavina</span>${photoCredit("bodega-piedra")}</figcaption>
  </figure>

  <section class="theme-paper section section--line" id="suelo" data-cota="1210" data-cota-label="El lugar">
    <div class="wrap">
      <div class="finca__grid">
        <div class="finca__copy" data-reveal>
          <p class="eyebrow">01 — El lugar</p>
          <h2>Piedra, altura<br>y <em>poca agua</em>.</h2>
          <p>El Valle de Uco es una franja de tierra entre la cordillera y el desierto. En Los Chacayes el suelo es calcáreo con canto rodado en superficie, el agua es un bien contado y la diferencia entre el día y la noche puede superar los 18 grados.</p>
          <p>Eso hace que la uva madure despacio. La planta sufre lo justo y produce poco: rendimientos de 5.500 kilos por hectárea, la mitad del promedio mendocino. Nosotros no lo compensamos. Lo embotellamos.</p>
          <p class="small muted">A 45 minutos de Tunuyán y a 1 h 20 de la ciudad de Mendoza. El camino de ripio de 800 m hasta el portón es parte de la visita.</p>
        </div>
        <figure class="finca__figure" data-reveal>
          ${soilSvg()}
          <figcaption>Perfil de la parcela 4: 30 cm de suelo franco-arenoso, calcáreo activo hasta los 90 cm, canto rodado y roca madre a 140 cm. Diagrama de demostración.</figcaption>
        </figure>
      </div>
      <div class="stat-row" style="margin-top:clamp(2rem,4vw,3rem)">
        <div class="stat"><span class="stat__value">84<span class="stat__unit">ha</span></span><span class="stat__label">Hectáreas</span></div>
        <div class="stat"><span class="stat__value">08<span class="stat__unit">parc.</span></span><span class="stat__label">Bloques identificados</span></div>
        <div class="stat"><span class="stat__value">5.500<span class="stat__unit">kg/ha</span></span><span class="stat__label">Rendimiento</span></div>
        <div class="stat"><span class="stat__value">18<span class="stat__unit">°C</span></span><span class="stat__label">Amplitud térmica</span></div>
      </div>
    </div>
  </section>

  <section class="section" data-cota="1150" data-cota-label="La historia">
    <div class="wrap">
      <div class="process">
        <div class="process__sticky" data-reveal>
          <p class="eyebrow">02 — Historia</p>
          <h2>Veintiocho cosechas. <em>Sin apuro</em>.</h2>
          <p>Una finca chica que creció por decisión, no por inercia. Cada hito cambió una regla de la casa.</p>
        </div>
        <div class="process__list">
          ${timeline
            .map(
              ([year, title, text]) => `<div class="process-step" data-reveal>
            <span class="process-step__num">${year}</span>
            <div><h3>${title}</h3><p>${text}</p></div>
          </div>`
            )
            .join("")}
        </div>
      </div>
      <p class="form-note" style="margin-top:1.5rem">Cronología de demostración. Altavina es una bodega ficticia creada para este proyecto.</p>
    </div>
  </section>

  <section class="section section--surface" id="proceso" data-cota="1080" data-cota-label="El proceso">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "03 — El proceso",
        title: "De la uva<br>a la botella.",
        aside:
          "Cada paso tiene una razón técnica y una consecuencia en la copa. Ninguno se puede saltear ni apurar: el calendario lo pone la parcela.",
      })}
      <div class="process" style="grid-template-columns:1fr">
        <div class="process__list">
          ${steps
            .map(
              ([title, text, tags], i) => `<div class="process-step" data-reveal>
            <span class="process-step__num">${String(i + 1).padStart(2, "0")}</span>
            <div><h3>${title}</h3><p>${text}</p><div class="process-step__meta">${tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div></div>
          </div>`
            )
            .join("")}
        </div>
      </div>
      <div class="photo-duo">
        <figure>
          ${photo("barricas", { sizes: "(max-width: 820px) 100vw, 640px", alt: "Sala de barricas de roble en una bodega, con luz cálida (fotografía de ambientación)" })}
          <figcaption>Barricas de guarda: ambientación del oficio, no de la bodega Altavina. ${photoCredit("barricas", { prefix: "" })}</figcaption>
        </figure>
        <figure>
          ${photo("vinedo-andes", { sizes: "(max-width: 820px) 100vw, 640px", alt: "Hileras de viña frente a la cordillera de los Andes (fotografía de ambientación)" })}
          <figcaption>Hileras frente a los Andes: una postal del paisaje mendocino. ${photoCredit("vinedo-andes", { prefix: "" })}</figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section class="section" data-cota="1010" data-cota-label="El equipo">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "04 — Equipo",
        title: "Dos nombres<br>detrás de cada botella.",
        aside:
          "Un equipo de bodega pequeño: dirección técnica, manejo del viñedo y trabajo de campo por parcela. Los nombres son parte de la demostración.",
      })}
      <div class="related" style="grid-template-columns:repeat(2,minmax(0,1fr))">
        <div class="card" data-reveal>
          <span class="eyebrow">Enóloga · Dirección técnica</span>
          <h3>Isabel Arroyo</h3>
          <p>Diez cosechas en Salta antes de volver a Mendoza. Trabaja con levaduras indígenas y baja madera nueva. Su regla: si el vino sabe a barrica, se perdió la parcela.</p>
        </div>
        <div class="card" data-reveal>
          <span class="eyebrow">Jefe de viñedo</span>
          <h3>Tomás Reyes</h3>
          <p>Nació en Tunuyán y conoce cada bloque de memoria. Maneja el riego deficitario y la fenología con los datos de los sensores en la mano.</p>
        </div>
      </div>
      ${demoNote("Nombres, biografías y cifras son contenido de muestra. No hay personas ni producción real detrás de esta bodega.")}
    </div>
  </section>

  <section class="section section--tight section--line" data-cota="950" data-cota-label="La visita">
    <div class="wrap">
      <div class="contact-band">
        <div>
          <p class="eyebrow">05 — Visitas</p>
          <h2 class="section-title" style="font-size:clamp(2rem,1.5rem+2.8vw,3.8rem);margin-top:1rem">La próxima cosecha<br>podés verla de cerca.</h2>
        </div>
        <div class="manifesto__aside">
          <p>Reservá una degustación, una cata o la cosecha completa con la enóloga. De martes a sábado, con cupo real por franja.</p>
          <div class="cluster"><a class="btn btn--solid" href="experiencias.html#reservar">Reservar experiencia</a><a class="arrow-link" href="vinos.html">Ver los vinos <span>→</span></a></div>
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

/* ── cava ─────────────────────────────────────────────────── */

export function cava() {
  return `${head({
    title: "Mi cava",
    description:
      "Cava personal de Altavina: guardá etiquetas y el sitio calcula su estado de guarda, la ventana de apertura y cuál conviene descorchar primero. Demostración local.",
    file: "cava.html",
    image: "assets/img/photos/cava-corredor-1100.webp",
    imageAlt: "Corredor subterráneo de cava con estanterías de botellas y una luz cálida al fondo (fotografía de ambientación)",
  })}
<body data-page="cava">
${header("cava")}
<main id="contenido">
  ${pageHead({
    eyebrow: "Herramienta",
    title: "Tu cava,<br>con <em>fecha</em>.",
    lead:
      "Guardá las etiquetas que tenés en casa. El sitio cruza la añada con la ventana de guarda de cada vino y te dice cuál conviene abrir primero. Todo queda en este dispositivo.",
    crumbs: `<nav class="crumbs" aria-label="Migas de pan"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Mi cava</span></nav>`,
  })}

  <figure class="photo-band">
    ${photo("cava-corredor", { sizes: "100vw", alt: "Corredor subterráneo de cava con estanterías de botellas y una luz cálida al fondo (fotografía de ambientación)", loading: "eager", pos: "50% 55%" })}
    <figcaption><span>Corredor de guarda · ambientación, no es la cava Altavina</span>${photoCredit("cava-corredor")}</figcaption>
  </figure>

  <section class="section">
    <div class="wrap">
      <div class="cellar-summary" data-cellar-summary hidden></div>
      <div class="cellar-pick" data-cellar-pick hidden></div>

      <div class="empty" data-cellar-empty>
        <p class="eyebrow">Cava vacía</p>
        <h2>Empezá por una botella.</h2>
        <p>En cada ficha hay un botón para guardar el vino en tu cava. Cuando lo hagas, acá aparece su ventana de guarda calculada.</p>
        <div class="cluster"><a class="btn btn--solid" href="vinos.html">Ver el catálogo</a><a class="btn btn--ghost" href="comparar.html">Comparar vinos</a></div>
      </div>

      <div data-cellar-body hidden>
        <div class="cellar-head">
          <div>
            <p class="eyebrow">Biblioteca</p>
            <h2>Etiquetas guardadas</h2>
          </div>
          <a class="arrow-link" href="vinos.html">Sumar otra <span>→</span></a>
        </div>
        <ul class="cellar-list" data-cellar-list></ul>
      </div>

      <div class="wine-body" style="margin-top:clamp(3rem,6vw,5rem)">
        <div class="wine-block">
          <h2>Cómo se calcula</h2>
          <p>Cada vino declara una ventana de guarda: año de entrada, pico y año límite. La cava compara ese rango con el año en curso y devuelve cuatro estados posibles: guardar, en su punto, beber ahora o fuera de ventana.</p>
          <p>No hay cuenta atrás inventada: los años y el pico salen de los mismos datos que muestra la ficha.</p>
        </div>
        <div class="wine-block">
          <h2>Qué hacer con cada estado</h2>
          <dl class="spec">
            <dt>Guardar</dt><dd>Todavía no: la botella gana con el tiempo. Dejala en oscuridad y 14–16 °C.</dd>
            <dt>En su punto</dt><dd>Ventana ideal. Abrir y decantar si la ficha lo indica.</dd>
            <dt>Beber ahora</dt><dd>Ya pasó el pico: abrir esta temporada, no guardar más.</dd>
            <dt>Fuera de ventana</dt><dd>Puede estar pasado. Revisar antes de servir.</dd>
          </dl>
        </div>
        <div class="wine-block wine-block--wide">
          <h2>Nota de demostración</h2>
          <p>La cava guarda ids de vino y fechas en localStorage. No hay cuenta, no hay servidor y no se envía nada. Podés borrar todo desde <a href="legal.html">Legales</a>.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section section--surface">
    <div class="wrap">
      <div class="split-photo split-photo--rev">
        <div class="split-photo__copy" data-reveal>
          <p class="eyebrow">Del cuaderno</p>
          <h2>La guarda no se <em>apura</em>.</h2>
          <p>Una botella sigue cambiando aunque no la veas. En el cuaderno explicamos cómo leer la barra de ventana de cada ficha: desde cuándo abrir, cuándo llega el pico y cómo guardar en casa sin cava subterránea.</p>
          <p class="small muted">Nota de demostración del cuaderno de altura.</p>
          <a class="arrow-link" href="diario-ventana-de-guarda.html">Leer «Cómo leer una ventana de guarda» <span aria-hidden="true">→</span></a>
        </div>
        <figure class="split-photo__media" data-reveal>
          ${photo("cava-cafayate", { sizes: "(max-width: 820px) 100vw, 620px", alt: "Pila de barricas de roble dentro de una cava, iluminada desde arriba (fotografía de ambientación)" })}
          <figcaption>Barricas apiladas en una cava: ambientación, no es la cava Altavina. ${photoCredit("cava-cafayate", { prefix: "" })}</figcaption>
        </figure>
      </div>
    </div>
  </section>
</main>
${footer()}
${overlays()}
</body>
</html>`;
}

/* ── maridajes ────────────────────────────────────────────── */

export function maridajes() {
  return `${head({
    title: "Maridajes",
    description:
      "Motor de maridaje de Altavina: elegí un plato y el sitio puntúa los doce vinos por peso, grasa, sal, dulzor, picante y humo, con la regla que explica cada resultado.",
    file: "maridajes.html",
    image: "assets/img/photos/racimo-1600.webp",
    imageAlt: "Racimo de uvas Malbec oscuras entre hojas de vid (fotografía de ambientación)",
  })}
<body data-page="maridajes">
${header("maridajes")}
<main id="contenido">
  ${pageHead({
    eyebrow: "Herramienta",
    title: "Qué abrir<br>con <em>qué</em>.",
    lead:
      "Un motor de reglas cruza el perfil del plato con la estructura de cada vino. Elegí lo que vas a comer y mirá el orden; cada resultado explica qué regla sumó más.",
    crumbs: `<nav class="crumbs" aria-label="Migas de pan"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Maridajes</span></nav>`,
  })}

  <figure class="photo-band">
    ${photo("racimo", { sizes: "100vw", alt: "Racimo de uvas Malbec oscuras entre hojas de vid (fotografía de ambientación)", loading: "eager", pos: "50% 45%" })}
    <figcaption><span>Malbec en racimo · ambientación</span>${photoCredit("racimo")}</figcaption>
  </figure>

  <section class="section section--tight">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "01 — De la casa",
        title: "Tres combinaciones<br>que ya probamos.",
        aside: "Antes del motor, tres pares que resumen la idea: el plato manda, el vino acompaña y ninguno tapa al otro.",
      })}
      <div class="curated">
        <div class="curated__item" data-reveal>
          <span class="curated__wine">Cota 1180 · Malbec 2021</span>
          <h3>Ojo de bife al carbón</h3>
          <p>El borde amargo del carbón repite el grafito del vino y ordena la grasa. Servir a 17 °C, decantar 45 minutos.</p>
        </div>
        <div class="curated__item" data-reveal>
          <span class="curated__wine">Blanco de Altura · Chardonnay 2023</span>
          <h3>Risotto de hongos</h3>
          <p>La textura de lías acompaña la cremosidad; el centro salino evita el empalago. Servir a 11 °C.</p>
        </div>
        <div class="curated__item" data-reveal>
          <span class="curated__wine">Método Tradicional · 2021</span>
          <h3>Ostras</h3>
          <p>Burbuja fina y sal compiten en la misma frecuencia: ninguno tapa al otro. Seis grados, sin hielo en la copa.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section section--surface">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "02 — Motor",
        title: "Elegí el plato.<br>El resto es <em>consecuencia</em>.",
        aside:
          "El puntaje se calcula en el navegador con reglas explícitas de peso, grasa, sal, dulzor, picante, humo y afinidad de tipo. No hay caja negra.",
      })}
      <div class="pairing-engine">
        <div class="dish-groups" data-dish-groups></div>
        <div class="pairing-results" data-pairing-results></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="wine-body">
        <div class="wine-block">
          <h2>Cómo se puntúa</h2>
          <p>Primero el peso: un cuerpo 3 frente a un plato 5 pierde puntos. Después la grasa y la sal, que piden acidez y tanino. El dulzor necesita fruta y acidez; el humo, madera integrada. El picante castiga el tanino alto y premia la acidez.</p>
        </div>
        <div class="wine-block">
          <h2>Lo que el motor no hace</h2>
          <p>No conoce tu despensa, no ajusta por preferencias personales y no reemplaza a un sommelier. Es una herramienta de demostración con datos de cata ficticios pero coherentes.</p>
          <div class="cluster" style="margin-top:1rem"><a class="btn btn--sm" href="vinos.html">Ver las fichas</a><a class="arrow-link" href="cava.html">Abrir mi cava <span>→</span></a></div>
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
