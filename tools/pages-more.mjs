// ALTAVIÑA — páginas de servicio: experiencias, club, tienda, comparar,
// contacto, legales y 404.

import { EXPERIENCES, priceFmt } from "../assets/js/data/experiences.js";
import { WINES, price } from "../assets/js/data/wines.js";
import { SITE, PROVINCES } from "../assets/js/data/site.js";
import { PHOTO_CREDITS } from "../assets/js/data/credits.js";
import { esc, head, header, footer, overlays, pageHead, sectionHead, demoNote, specRows, photo, photoCredit } from "./parts.mjs";

const fieldErrors = (id) => `<p class="field__error" id="${id}" aria-live="polite"></p>`;

const FAQ = [
  {
    q: "¿Cómo llego a la bodega?",
    a: "Ruta 92 km 12,5, Los Chacayes, Valle de Uco. Desde Tunuyán son 45 minutos y desde la ciudad de Mendoza, 1 h 20. Hay estacionamiento gratuito y coordinamos traslados privados si los pedís al reservar.",
  },
  {
    q: "¿Puedo ir con chicos o mascotas?",
    a: "Las experiencias son para mayores de 18 años. En las áreas exteriores admitimos mascotas con correa, avisando al reservar.",
  },
  {
    q: "¿Qué pasa si llueve?",
    a: "Las cuatro experiencias tienen espacio cubierto. El almuerzo se traslada al salón vidriado sin cambiar horario ni menú.",
  },
  {
    q: "¿Se puede comprar vino sin reservar?",
    a: "Sí, en la tienda de bodega en horario de visita. Preferimos que avises por WhatsApp para tener tus botellas disponibles.",
  },
];

/* ── experiencias ─────────────────────────────────────────── */

export function experiencias() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return `${head({
    title: "Experiencias",
    description:
      "Visitas y degustaciones en Altavina: cuatro experiencias con cupo real por franja, calendario habilitado y reserva con código. Bodega ficticia de demostración.",
    file: "experiencias.html",
    jsonLd,
    image: "assets/img/photos/atardecer-1400.webp",
    imageAlt: "Viñedo al anochecer bajo un cielo cálido (fotografía de ambientación)",
  })}
<body data-page="experiencias">
${header("experiencias")}
<main id="contenido">
  ${pageHead({
    eyebrow: "Visitas y degustaciones",
    title: "Cuatro horas distintas<br>en el <em>mismo lugar</em>.",
    lead:
      "Grupos chicos, cupo real por franja y reserva en línea con código. De martes a sábado, con 24 horas de anticipación.",
    crumbs: `<nav class="crumbs" aria-label="Migas de pan"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Experiencias</span></nav>`,
  })}

  <figure class="photo-band">
    ${photo("atardecer", { sizes: "100vw", alt: "Viñedo al anochecer bajo un cielo cálido (fotografía de ambientación)", loading: "eager", pos: "50% 55%" })}
    <figcaption><span>El valle al anochecer · ambientación, no es la finca Altavina</span>${photoCredit("atardecer")}</figcaption>
  </figure>

  <section class="section section--tight">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "01 — Para reservar",
        title: "Elegí cuánto<br>querés <em>quedarte</em>.",
        aside: "La misma finca, cuatro maneras de recorrerla: de una hora de copas a una mañana entera de cosecha.",
      })}
      <div class="exp-grid">
        ${EXPERIENCES.map(
          (e, i) => `<a class="exp-card" href="#reservar" data-reveal>
          <div class="exp-card__top"><span>${String(i + 1).padStart(2, "0")}</span><span>${e.duration} min</span></div>
          <h3>${esc(e.name)}</h3>
          <p>${esc(e.summary)}</p>
          <ul class="booking-list">
            ${e.includes.map((inc) => `<li>${esc(inc)}</li>`).join("")}
          </ul>
          <div class="exp-card__foot"><span class="mono">${priceFmt(e.price)} /persona</span><span class="eyebrow">Cupo ${e.capacity} ↗</span></div>
        </a>`
        ).join("")}
      </div>
      <div class="cluster" style="margin-top:2rem">${demoNote("Precios, cupos y experiencias son ficticios. La reserva se guarda en este dispositivo y no se envía a ningún servidor.")}</div>
    </div>
  </section>

  <section class="section section--surface" id="reservar">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "02 — Reserva en línea",
        title: "Elegí, reservá, <em>vení</em>.",
        aside:
          "El calendario muestra sólo los días habilitados para la experiencia elegida. El cupo se descuenta por franja y queda guardado en este dispositivo.",
      })}

      <div class="booking" data-booking>
        <div class="booking__panel" data-booking-panel>
          <div class="booking__steps" aria-hidden="true">
            <span class="is-active" data-bprogress></span><span data-bprogress></span><span data-bprogress></span>
          </div>
          <form novalidate>
            <div class="booking__step is-active" data-bstep="1">
              <p class="eyebrow">Paso 1 de 3</p>
              <h3 style="margin:.5rem 0 1rem">Elegí tu experiencia</h3>
              <div class="choice-list" data-choice-list></div>
            </div>

            <div class="booking__step" data-bstep="2">
              <p class="eyebrow">Paso 2 de 3</p>
              <h3 style="margin:.5rem 0 1rem">Fecha y horario</h3>
              <div class="cal__nav">
                <button class="cal__btn" type="button" data-cal-prev>← Mes anterior</button>
                <span class="cal__month" data-cal-month></span>
                <button class="cal__btn" type="button" data-cal-next>Mes siguiente →</button>
              </div>
              <div class="cal" data-calendar></div>
              <p class="form-note" style="margin-top:.5rem">En gris: sin cupo, cerrado o fuera de rango. Reservas hasta 90 días adelante.</p>
              <div class="slot-list" data-slots></div>
            </div>

            <div class="booking__step" data-bstep="3">
              <p class="eyebrow">Paso 3 de 3</p>
              <h3 style="margin:.5rem 0 1rem">Datos de la reserva</h3>
              <div class="form-grid">
                <div class="field">
                  <label for="b-name">Nombre y apellido</label>
                  <input id="b-name" name="name" type="text" autocomplete="name" required data-field-name>
                  ${fieldErrors("b-name-error")}
                </div>
                <div class="field">
                  <label for="b-email">Email</label>
                  <input id="b-email" name="email" type="email" autocomplete="email" required data-field-email>
                  ${fieldErrors("b-email-error")}
                </div>
                <div class="field">
                  <label for="b-phone">Teléfono / WhatsApp</label>
                  <input id="b-phone" name="phone" type="tel" autocomplete="tel" required data-field-phone>
                  ${fieldErrors("b-phone-error")}
                </div>
                <div class="field">
                  <label for="b-party">Personas</label>
                  <select id="b-party" name="party" data-party></select>
                </div>
                <div class="field field--wide">
                  <label for="b-notes">Notas (opcional)</label>
                  <textarea id="b-notes" name="notes" data-field-notes placeholder="Restricciones alimentarias, ocasión, traslado…"></textarea>
                </div>
              </div>
              <label class="check" style="margin-top:1rem">
                <input type="checkbox" name="terms" required data-field-terms>
                <span>Autorizo a Altavina a usar estos datos para gestionar la reserva. Leí la <a href="legal.html">política de privacidad</a>. (Demostración: los datos quedan en este dispositivo.)</span>
              </label>
              <p class="field__error" data-terms-error aria-live="polite"></p>
            </div>

            <div class="booking__nav">
              <button class="btn btn--ghost" type="button" data-bback>Volver</button>
              <button class="btn" type="button" data-bnext>Continuar</button>
              <button class="btn btn--solid" type="submit" data-bsubmit hidden>Confirmar reserva</button>
            </div>
          </form>
        </div>

        <aside class="booking__aside">
          <p class="eyebrow">Tu reserva</p>
          <div data-bsummary><p class="small muted">Elegí una experiencia para ver el resumen.</p></div>
          <ul class="booking-list">
            <li>Lunes cerrado.</li>
            <li>Reservas con 24 horas de anticipación y hasta 90 días.</li>
            <li>Cancelación sin cargo hasta 48 h antes.</li>
            <li>Grupos de más de 6 personas: escribinos por WhatsApp.</li>
          </ul>
          <p class="form-note">La reserva de demostración no se envía por correo ni genera obligación alguna.</p>
          <a class="arrow-link" href="contacto.html">Cómo llegar <span>→</span></a>
        </aside>
      </div>

      <div data-booking-confirm hidden></div>
    </div>
  </section>

  <section class="section" id="preguntas">
    <div class="wrap">
      ${sectionHead({ eyebrow: "03 — Preguntas", title: "Antes de venir.", aside: "Lo que más se pregunta en la puerta, resuelto antes de salir de casa." })}
      <div class="acc">
        ${FAQ.map(
          (f, i) => `<details${i === 0 ? " open" : ""}>
          <summary>${esc(f.q)}</summary>
          <p>${esc(f.a)}</p>
        </details>`
        ).join("\n        ")}
      </div>
    </div>
  </section>
</main>
${footer()}
${overlays()}
</body>
</html>`;
}

/* ── club ─────────────────────────────────────────────────── */

const TIERS = [
  {
    id: "cota",
    name: "Cota",
    price: 96000,
    flag: "Nivel 01",
    body: "Para quien quiere tener siempre tres o cuatro botellas en casa.",
    items: ["12 botellas al año, 3 por trimestre a elección", "10 % de descuento en tienda online", "Prioridad de reserva en experiencias", "Acceso a la preventa de cada añada"],
  },
  {
    id: "parcela",
    name: "Parcela",
    price: 180000,
    flag: "Nivel 02 · Más elegido",
    body: "El nivel pensado para quien ya conoce la casa.",
    featured: true,
    items: ["24 botellas al año, 6 por trimestre", "15 % de descuento en tienda online", "Dos degustaciones para dos personas", "Acceso a vinos de tirada mínima", "Envío sin cargo en todo el país"],
  },
  {
    id: "fundador",
    name: "Fundador",
    price: 320000,
    flag: "Nivel 03 · Cupo 30",
    body: "Treinta lugares. Se liberan cuando un socio se va.",
    items: ["48 botellas al año, asignación personalizada", "20 % de descuento en tienda online", "Cuatro experiencias para dos personas", "Una botella de Gran Altavina firmada por la enóloga", "Invitación a cosecha en marzo"],
  },
];

export function club() {
  return `${head({
    title: "Club privado",
    description:
      "Club privado de Altavina: tres niveles, 300 socios y solicitud de ingreso en línea. Beneficios, precios y cupos de demostración; no existe membresía real.",
    file: "club.html",
    image: "assets/img/photos/porton-1400.webp",
    imageAlt: "Portón de una finca al anochecer, con la cordillera de fondo (fotografía de ambientación)",
  })}
<body data-page="club">
${header("club")}
<main id="contenido">
  ${pageHead({
    eyebrow: "Club privado",
    title: "Tres niveles.<br> <em>Trescientos</em> socios.",
    lead:
      "Cada año reservamos una parte de la producción para el club. Los socios reciben sus botellas antes que nadie, acceden a vinos que no salen a la venta y tienen prioridad en las visitas.",
    crumbs: `<nav class="crumbs" aria-label="Migas de pan"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Club</span></nav>`,
    aside: `<p class="mono muted" style="margin-top:1rem">271 / 300 socios · altas al inicio de cada trimestre</p>`,
  })}

  <figure class="photo-band">
    ${photo("porton", { sizes: "100vw", alt: "Portón de una finca al anochecer, con la cordillera de fondo (fotografía de ambientación)", loading: "eager", pos: "50% 55%" })}
    <figcaption><span>El portón al anochecer · ambientación, no es el acceso a Altavina</span>${photoCredit("porton")}</figcaption>
  </figure>

  <section class="section section--tight">
    <div class="wrap">
      <div class="tiers">
        ${TIERS.map(
          (t) => `<div class="tier ${t.featured ? "tier--featured" : ""}" data-reveal>
          <span class="tier__flag">${t.flag}</span>
          <h3>${t.name}</h3>
          <p class="tier__price">${priceFmt(t.price)}<small>/año</small></p>
          <p class="small soft">${t.body}</p>
          <ul>${t.items.map((i) => `<li>${i}</li>`).join("")}</ul>
          <label class="tier__pick">
            <input type="radio" name="tier" value="${t.id}" data-tier-label="${t.name} — ${priceFmt(t.price)}/año" ${t.featured ? "checked" : ""}>
            Elegir ${t.name}
          </label>
        </div>`
        ).join("")}
      </div>
      ${demoNote("Precios y beneficios de demostración. El club es parte conceptual del proyecto Altavina: no existe cobro ni membresía real.")}
    </div>
  </section>

  <section class="section section--surface" id="solicitud">
    <div class="wrap">
      ${sectionHead({
        eyebrow: "Solicitud de ingreso",
        title: "Contanos <em>quién sos</em>.",
        aside:
          "Completá el formulario y te asignamos un lugar en la lista según el nivel elegido. Las altas se confirman al inicio de cada trimestre.",
      })}
      <div class="club-form">
        <form data-form="club" novalidate>
          <div class="form-grid">
            <div class="field"><label for="c-name">Nombre y apellido</label><input id="c-name" name="name" type="text" autocomplete="name" required>${fieldErrors("c-name-error")}</div>
            <div class="field"><label for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required>${fieldErrors("c-email-error")}</div>
            <div class="field"><label for="c-phone">Teléfono</label><input id="c-phone" name="phone" type="tel" autocomplete="tel" required>${fieldErrors("c-phone-error")}</div>
            <div class="field">
              <label for="c-tier">Nivel</label>
              <select id="c-tier" name="tier" required data-tier-select>
                <option value="">Elegí un nivel</option>
                <option value="cota">Cota — $96.000/año</option>
                <option value="parcela" selected>Parcela — $180.000/año</option>
                <option value="fundador">Fundador — $320.000/año</option>
              </select>
            </div>
            <div class="field"><label for="c-city">Ciudad</label><input id="c-city" name="city" type="text" autocomplete="address-level2" required></div>
            <div class="field"><label for="c-heard">¿Cómo conociste Altavina? (opcional)</label><input id="c-heard" name="heard" type="text"></div>
            <div class="field field--wide">
              <label class="check">
                <input type="checkbox" name="terms" required>
                <span>Autorizo el uso de mis datos para gestionar la solicitud. Leí la <a href="legal.html">política de privacidad</a>.</span>
              </label>
            </div>
            <div class="field field--wide">
              <p class="form-status" data-form-status="club" role="status" hidden></p>
            </div>
            <div class="field field--wide">
              <button class="btn btn--solid" type="submit">Enviar solicitud</button>
              <p class="form-note" style="margin-top:.75rem">Demostración: el formulario valida y guarda la solicitud en este dispositivo. No se envía a ningún servidor ni se realiza ningún cobro.</p>
            </div>
          </div>
        </form>

        <aside class="club-form__aside">
          <p class="eyebrow">Tu lugar</p>
          <p class="club-form__chosen" data-chosen-tier>Parcela — $180.000/año</p>
          <p class="small soft">Nivel preseleccionado. Podés cambiarlo desde las tarjetas o desde el formulario.</p>
          <div class="stat-row" style="grid-template-columns:repeat(2,1fr);border-top:1px solid var(--line)">
            <div class="stat"><span class="stat__value">271</span><span class="stat__label">Socios actuales</span></div>
            <div class="stat" style="border-right:0;padding-left:1.25rem"><span class="stat__value">300</span><span class="stat__label">Cupo total</span></div>
          </div>
          <p class="form-note">Próximo cierre de altas: primer día hábil de cada trimestre. Los lugares se liberan cuando un socio se va.</p>
        </aside>
      </div>
    </div>
  </section>
</main>
${footer()}
${overlays()}
</body>
</html>`;
}

/* ── tienda ───────────────────────────────────────────────── */

export function tienda() {
  return `${head({
    title: "Tienda",
    description:
      "Tienda de demostración de Altavina: carrito persistente, envío por provincia y código de pedido. No se procesa ningún pago ni se envía ningún pedido real.",
    file: "tienda.html",
  })}
<body data-page="tienda">
${header("tienda")}
<main id="contenido">
  ${pageHead({
    eyebrow: "Tienda",
    title: "Tu selección,<br>a tu <em>puerta</em>.",
    lead:
      "Envíos a todo el país en 3 a 5 días hábiles. Sin cargo desde $120.000. El carrito queda guardado en este dispositivo.",
    crumbs: `<nav class="crumbs" aria-label="Migas de pan"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Tienda</span></nav>`,
    aside: demoNote(),
  })}

  <section class="section" data-shop>
    <div class="wrap">
      <div class="shop">
        <div class="shop__main">
          <div class="empty" data-shop-empty>
            <p class="eyebrow">Carrito vacío</p>
            <h2>Tu carrito está vacío.</h2>
            <p>Elegí tus botellas en el catálogo y volvé acá. Lo que agregues queda guardado aunque cierres el navegador.</p>
            <a class="btn btn--solid" href="vinos.html">Ir al catálogo</a>
          </div>

          <div data-shop-filled hidden>
            <div class="cart-table">
              <div class="cart-table__head"><span>Vino</span><span>Precio</span><span>Cantidad</span><span>Subtotal</span><span></span></div>
              <div data-shop-lines></div>
            </div>

            <form data-checkout novalidate style="margin-top:clamp(2rem,4vw,3rem)">
              <div class="section-head" style="grid-template-columns:1fr;border-bottom:0;padding-bottom:0;margin-bottom:1.5rem">
                <div><p class="eyebrow">Paso 3</p><h2 class="section-title" style="font-size:var(--step-2)">Datos de envío</h2></div>
              </div>
              <div class="form-grid">
                <div class="field"><label for="s-name">Nombre y apellido</label><input id="s-name" name="name" type="text" autocomplete="name" required data-field-name>${fieldErrors("s-name-error")}</div>
                <div class="field"><label for="s-email">Email</label><input id="s-email" name="email" type="email" autocomplete="email" required data-field-email>${fieldErrors("s-email-error")}</div>
                <div class="field"><label for="s-phone">Teléfono</label><input id="s-phone" name="phone" type="tel" autocomplete="tel" required data-field-phone>${fieldErrors("s-phone-error")}</div>
                <div class="field"><label for="s-address">Dirección y número</label><input id="s-address" name="address" type="text" autocomplete="street-address" required data-field-address>${fieldErrors("s-address-error")}</div>
                <div class="field"><label for="s-city">Ciudad</label><input id="s-city" name="city" type="text" autocomplete="address-level2" required data-field-city>${fieldErrors("s-city-error")}</div>
                <div class="field">
                  <label for="s-province">Provincia</label>
                  <select id="s-province" name="province" required data-field-province data-ship-province>
                    <option value="">Elegí una provincia</option>
                    ${PROVINCES.map((p) => `<option value="${p}">${p}</option>`).join("")}
                  </select>
                  ${fieldErrors("s-province-error")}
                </div>
                <div class="field"><label for="s-cp">Código postal</label><input id="s-cp" name="cp" type="text" inputmode="numeric" autocomplete="postal-code" required data-field-cp>${fieldErrors("s-cp-error")}</div>
                <div class="field"><label for="s-notes">Notas de entrega (opcional)</label><input id="s-notes" name="notes" type="text" data-field-notes></div>
                <div class="field field--wide">
                  <label class="check">
                    <input type="checkbox" name="terms" required data-field-terms>
                    <span>Autorizo a Altavina a usar estos datos para registrar el pedido. Leí la <a href="legal.html">política de privacidad</a>.</span>
                  </label>
                  <p class="field__error" data-terms-error aria-live="polite"></p>
                </div>
                <div class="field field--wide">
                  <button class="btn btn--solid" type="submit">Confirmar pedido (demo)</button>
                  <p class="form-note" style="margin-top:.75rem">No se procesa ningún pago. El pedido queda guardado en este dispositivo con un código.</p>
                </div>
              </div>
            </form>
          </div>

          <div data-order-result hidden></div>
        </div>

        <aside class="shop__aside" data-shop-aside>
          <p class="eyebrow">Resumen</p>
          <div data-shop-summary><p class="small muted">Todavía no hay botellas.</p></div>
          <div class="rule">
            <p class="form-note">Embalaje reforzado para botellas, con seguro incluido. Cambios y devoluciones hasta 30 días desde la recepción, con la botella sin abrir.</p>
          </div>
          <a class="arrow-link" href="vinos.html">Seguir eligiendo <span>→</span></a>
        </aside>
      </div>
    </div>
  </section>

  <section class="section section--surface section--tight">
    <div class="wrap">
      ${sectionHead({ eyebrow: "Cómo comprar", title: "Simple, <em>sin vueltas</em>.", aside: "Cuatro pasos, carrito persistente y un código de pedido al final. En producción, el paso 3 se conecta a una pasarela de pago y a stock real." })}
      <div class="steps-line">
        <div><b>01 — Elegí</b><h3>Sumá botellas</h3><p>Desde el catálogo o la ficha de cada vino, con la cantidad exacta.</p></div>
        <div><b>02 — Revisá</b><h3>Controlá el carrito</h3><p>Subtotal, envío por provincia y envío sin cargo desde $120.000.</p></div>
        <div><b>03 — Confirmá</b><h3>Completá tus datos</h3><p>Validación real y código de pedido de demostración.</p></div>
        <div><b>04 — Recibí</b><h3>3 a 5 días hábiles</h3><p>Con seguimiento por email. En esta demo, nada sale del navegador.</p></div>
      </div>
    </div>
  </section>
</main>
${footer()}
${overlays()}
</body>
</html>`;
}

/* ── comparar ─────────────────────────────────────────────── */

export function comparar() {
  return `${head({
    title: "Comparar vinos",
    description:
      "Comparador de Altavina: hasta tres vinos lado a lado con precio, suelo, crianza, guarda y estructura, y las diferencias marcadas fila por fila.",
    file: "comparar.html",
  })}
<body data-page="comparar">
${header("comparar")}
<main id="contenido">
  ${pageHead({
    eyebrow: "Herramienta",
    title: "Tres copas,<br> <em>lado a lado</em>.",
    lead:
      "Elegí hasta tres etiquetas. La tabla compara suelo, crianza, guarda, ventana y estructura, y marca en terracota el valor que conviene en cada fila.",
    crumbs: `<nav class="crumbs" aria-label="Migas de pan"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Comparar</span></nav>`,
  })}

  <section class="section section--tight">
    <div class="wrap">
      <div class="cellar-head">
        <div>
          <p class="eyebrow">Selección</p>
          <h2>Qué querés poner en la mesa</h2>
        </div>
        <span class="catalog-bar__count" data-compare-count>Ninguno seleccionado</span>
      </div>
      <div class="compare-picks" data-compare-picks></div>
      <div class="compare-legend" data-compare-legend hidden><b>En terracota</b>, el valor que conviene cuando la fila se puede comparar: precio más bajo, guarda y ventana más largas. Los valores son de demostración.</div>
      <div data-compare-table></div>

      <div class="wine-body" style="margin-top:clamp(3rem,6vw,5rem)">
        <div class="wine-block">
          <h2>Cómo leer la tabla</h2>
          <p>Las filas de estructura van de 1 a 5. El comparador no ordena mejor ni peor: muestra diferencias. Un cuerpo 5 no es superior a un cuerpo 3; es otro vino para otro plato.</p>
        </div>
        <div class="wine-block">
          <h2>Qué mirar primero</h2>
          <p>Para una compra, empezá por la ventana de guarda y el precio por botella. Para una comida, por cuerpo, acidez y tanino. Para regalar, por la historia de la parcela.</p>
          <div class="cluster" style="margin-top:1rem"><a class="btn btn--sm" href="maridajes.html">Probar el motor de maridaje</a><a class="arrow-link" href="cava.html">Abrir mi cava <span>→</span></a></div>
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

/* ── contacto ─────────────────────────────────────────────── */

function mapSvg() {
  let vines = "";
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 3; c++) {
      const x = 392 + c * 36;
      const y = 168 + r * 9;
      vines += `<path d="M${x} ${y}h22"/>`;
    }
  }
  const road = "M-20 276C86 266 148 214 248 210S382 244 580 230";
  return `<svg viewBox="0 0 560 360" role="img" aria-label="Mapa ilustrado de acceso: Ruta 92 desde Tunuyán hasta el km 12,5, camino de ripio de 800 metros y bodega en Los Chacayes">
    <defs>
      <pattern id="mapgrid" width="56" height="56" patternUnits="userSpaceOnUse">
        <path d="M56 0H0v56" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="560" height="360" fill="url(#mapgrid)"/>

    <!-- Ruta 92 -->
    <path d="${road}" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="22" stroke-linecap="round"/>
    <path d="${road}" fill="none" stroke="var(--accent)" stroke-opacity=".45" stroke-width="1.4" stroke-dasharray="12 10"/>

    <!-- acceso de ripio -->
    <path d="M304 218c26-42 50-60 84-78" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="5 5"/>

    <!-- bodega -->
    <g>
      <path d="M370 128l18-11 18 11v23h-36z" fill="var(--accent)" fill-opacity=".18" stroke="var(--accent)" stroke-width="1.4"/>
      <circle cx="388" cy="142" r="2.6" fill="var(--accent)"/>
    </g>

    <!-- viñedos -->
    <g stroke="currentColor" stroke-opacity=".28" stroke-width="1.2" fill="none">${vines}</g>

    <!-- puntos de referencia -->
    <g fill="currentColor">
      <circle cx="74" cy="266" r="3"/>
      <circle cx="470" cy="240" r="3"/>
    </g>

    <!-- norte -->
    <g transform="translate(500 46)" stroke="currentColor" stroke-opacity=".5" fill="none" stroke-width="1">
      <circle r="15"/>
      <path d="M0 -10 4 6 0 3 -4 6Z" fill="currentColor" fill-opacity=".7" stroke="none"/>
      <text y="-22" text-anchor="middle" font-size="7" letter-spacing="1.6" fill="currentColor" fill-opacity=".7" stroke="none">N</text>
    </g>

    <!-- escala -->
    <g stroke="currentColor" stroke-opacity=".45" stroke-width="1" fill="none">
      <path d="M28 336h64M28 331v10M92 331v10"/>
    </g>

    <g fill="currentColor" fill-opacity=".66" font-family="ui-monospace, monospace" font-size="8" letter-spacing="1.4">
      <text x="28" y="256">TUNUYÁN</text>
      <text x="188" y="196">RUTA 92</text>
      <text x="440" y="266">TUPUNGATO</text>
      <text x="330" y="112">ALTAVIÑA</text>
      <text x="286" y="252">RIPIO 800 M</text>
      <text x="28" y="352">0</text>
      <text x="92" y="352">5 KM</text>
      <text x="28" y="34">VALLE DE UCO · MENDOZA</text>
      <text x="28" y="48" fill-opacity=".45">33°43′S 69°23′W · 1.180 M S.N.M.</text>
    </g>

    <!-- distancias -->
    <g font-family="ui-monospace, monospace" font-size="7.5" letter-spacing="1.2" fill="var(--accent)">
      <text x="106" y="286">45 MIN</text>
      <text x="430" y="216">1 H 20</text>
    </g>
  </svg>`;
}

export function contacto() {
  return `${head({
    title: "Contacto",
    description:
      "Contacto de Altavina en Los Chacayes, Valle de Uco: dirección, horarios de visita, traslados y formulario de demostración que guarda los datos en el dispositivo.",
    file: "contacto.html",
    image: "assets/img/photos/camino-1400.webp",
    imageAlt: "Camino de tierra entre dos hileras de viñedos, rumbo a la cordillera (fotografía de ambientación)",
  })}
<body data-page="contacto">
${header("contacto")}
<main id="contenido">
  ${pageHead({
    eyebrow: "Contacto",
    title: "Escribinos.<br>O mejor, <em>vení</em>.",
    lead:
      "Estamos en Los Chacayes, a 45 minutos de Tunuyán. Visitas de martes a sábado, siempre con reserva previa.",
    crumbs: `<nav class="crumbs" aria-label="Migas de pan"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Contacto</span></nav>`,
  })}

  <figure class="photo-band">
    ${photo("camino", { sizes: "100vw", alt: "Camino de tierra entre dos hileras de viñedos, rumbo a la cordillera (fotografía de ambientación)", loading: "eager", pos: "50% 60%" })}
    <figcaption><span>El camino de ripio · ambientación, no es el acceso real a Altavina</span>${photoCredit("camino")}</figcaption>
  </figure>

  <section class="section">
    <div class="wrap">
      <div class="contact-grid">
        <div class="contact-data">
          <div class="contact-data__block">
            <h2>Dirección</h2>
            <p>${SITE.address}</p>
            <p class="mono muted">${SITE.coords}</p>
          </div>
          <div class="contact-data__block">
            <h2>Reservas y consultas</h2>
            <p><a href="tel:${SITE.phoneHref}">${SITE.phone}</a><br><a href="mailto:${SITE.email}">${SITE.email}</a></p>
          </div>
          <div class="contact-data__block">
            <h2>Horario de visitas</h2>
            <p>Martes a sábado · 10 a 18 h<br>Lunes cerrado</p>
          </div>
          <div class="contact-data__block">
            <h2>Cómo llegar</h2>
            <p>Desde Tunuyán, Ruta 92 hacia Tupungato, km 12,5. Camino de ripio de 800 m hasta el portón. Hay estacionamiento y sombra para autos.</p>
          </div>
          <div class="contact-data__block">
            <h2>Traslados</h2>
            <p>Coordinamos traslado privado desde Mendoza, Tunuyán o Tupungato. Consultar al reservar.</p>
          </div>
        </div>

        <figure class="map">
          ${mapSvg()}
          <figcaption>Mapa ilustrado, no georreferenciado. Las distancias son aproximadas (demostración).</figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section class="section section--surface" id="mensaje">
    <div class="wrap">
      <div class="club-form">
        <form data-form="contacto" novalidate>
          <p class="eyebrow">Formulario</p>
          <h2 class="section-title" style="font-size:var(--step-3);margin:.6rem 0 1.25rem">Dejanos tu mensaje.</h2>
          <p class="soft" style="margin-bottom:1.5rem;max-width:52ch">Para reservas de grupos, consultas de importación, prensa o cualquier cosa que prefieras escribir por mail.</p>
          <div class="form-grid">
            <div class="field"><label for="m-name">Nombre</label><input id="m-name" name="name" type="text" autocomplete="name" required>${fieldErrors("m-name-error")}</div>
            <div class="field"><label for="m-email">Email</label><input id="m-email" name="email" type="email" autocomplete="email" required>${fieldErrors("m-email-error")}</div>
            <div class="field">
              <label for="m-topic">Motivo</label>
              <select id="m-topic" name="topic" required>
                <option value="">Elegí un motivo</option>
                <option>Reserva de degustación</option>
                <option>Grupo o evento privado</option>
                <option>Compra y envíos</option>
                <option>Importación y distribución</option>
                <option>Prensa</option>
                <option>Otra consulta</option>
              </select>
            </div>
            <div class="field"><label for="m-phone">Teléfono (opcional)</label><input id="m-phone" name="phone" type="tel" autocomplete="tel"></div>
            <div class="field field--wide"><label for="m-message">Mensaje</label><textarea id="m-message" name="message" required></textarea>${fieldErrors("m-message-error")}</div>
            <div class="field field--wide">
              <label class="check">
                <input type="checkbox" name="terms" required>
                <span>Autorizo el uso de mis datos para responder esta consulta. Leí la <a href="legal.html">política de privacidad</a>.</span>
              </label>
            </div>
            <div class="field field--wide">
              <p class="form-status" data-form-status="contacto" role="status" hidden></p>
            </div>
            <div class="field field--wide">
              <button class="btn btn--solid" type="submit">Enviar mensaje</button>
              <p class="form-note" style="margin-top:.75rem">Este formulario es una demostración: valida los datos y queda guardado en tu dispositivo. Para una consulta real, escribinos por WhatsApp.</p>
            </div>
          </div>
        </form>

        <aside class="club-form__aside">
          <p class="eyebrow">Antes de escribir</p>
          <h3 style="font-size:var(--step-2)">Tres respuestas rápidas.</h3>
          <dl class="spec">
            <dt>¿Reservar para comprar?</dt><dd>No. La tienda de bodega atiende en horario de visita. Si querés probar antes, reservá una degustación.</dd>
            <dt>¿Envíos al país?</dt><dd>Sí, 3 a 5 días hábiles, con embalaje reforzado y seguro. Sin cargo desde $120.000.</dd>
            <dt>¿Visita sin degustación?</dt><dd>La visita a bodega incluye una copa. Para recorrer sólo el viñedo, consultá disponibilidad del día.</dd>
          </dl>
          <a class="arrow-link" href="experiencias.html#reservar">Reservar una experiencia <span>→</span></a>
        </aside>
      </div>
    </div>
  </section>
</main>
${footer()}
${overlays()}
</body>
</html>`;
}

/* ── legales ──────────────────────────────────────────────── */

export function legal() {
  return `${head({
    title: "Legales y privacidad",
    description:
      "Información legal de Altavina: aviso de demostración, datos guardados en el dispositivo, cómo borrarlos, propiedad intelectual y condiciones de uso.",
    file: "legal.html",
  })}
<body data-page="legal">
${header("legal")}
<main id="contenido">
  ${pageHead({
    eyebrow: "Información legal",
    title: "Legales<br>y <em>privacidad</em>.",
    lead: "Este sitio es un proyecto de demostración. Acá explicamos qué datos se guardan, dónde y con qué fin.",
    crumbs: `<nav class="crumbs" aria-label="Migas de pan"><a href="index.html">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Legales</span></nav>`,
  })}

  <section class="section">
    <div class="wrap">
      <div class="legal">
        <div class="notice"><p><b>Aviso de demostración.</b> Altavina es una bodega ficticia creada para un portfolio de diseño y desarrollo web. No existe producción, venta, membresía ni visita real. Los vinos, precios, stock, personas y testimonios son contenido de muestra.</p></div>

        <h2>1. Datos que guarda este sitio</h2>
        <p>El sitio no envía información a ningún servidor. Todo lo que ingresás queda en el almacenamiento local de tu navegador (localStorage), en este mismo dispositivo, y podés borrarlo en cualquier momento desde la configuración del navegador o con el botón de esta página.</p>
        <ul>
          <li><strong>Carrito:</strong> los vinos y cantidades que agregás, para que no se pierdan al recargar.</li>
          <li><strong>Cava:</strong> las etiquetas que guardás y la fecha en que las agregaste.</li>
          <li><strong>Comparador:</strong> hasta tres vinos elegidos para comparar.</li>
          <li><strong>Reservas:</strong> la experiencia, fecha, horario y datos de contacto que completás, para simular el cupo y el código.</li>
          <li><strong>Pedidos y solicitudes:</strong> lo que generás en la tienda o enviás por los formularios de contacto y club.</li>
        </ul>
        <p>No se usan cookies de terceros, no hay analítica, no hay píxeles publicitarios y no se comparte información con nadie.</p>

        <h2>2. Por qué se guarda</h2>
        <p>Para que las funciones de la demostración se comporten como un sitio real: carrito persistente, cupo de reservas descontado, cava con estado de guarda y códigos de pedido. Nada de eso alimenta una base de datos de producción.</p>

        <h2>3. Cómo borrar tus datos</h2>
        <p>Podés eliminarlos desde la configuración del navegador (borrar datos de sitio) o ejecutar el botón de abajo. La acción es inmediata y no se puede deshacer.</p>
        <div class="data-row"><b>Carrito, cava, comparador, reservas, pedidos y formularios</b><span>localStorage · este dispositivo</span></div>
        <div data-stored-count-row><span class="small muted">Solicitudes guardadas en este dispositivo: <b data-stored-count>0</b></span></div>
        <button class="btn btn--ghost" type="button" data-wipe style="margin-top:1rem">Borrar datos guardados</button>
        <p class="small muted" data-wipe-status role="status" style="margin-top:.75rem"></p>

        <h2>4. Propiedad intelectual</h2>
        <p>Las ilustraciones y recursos gráficos del sitio fueron generados para este proyecto. Los renders fotorrealistas de las botellas <b>Cima 1210</b>, <b>Pedernal</b>, <b>Noche Alta</b>, <b>Hormiga Negra</b>, <b>Cota 1180</b> y <b>Altavina Malbec</b> (portada, fichas y escenas de campo) y el giro de 11 fotogramas de Cota 1180 son piezas propias modeladas y renderizadas en <b>Blender 5.3.1</b> (Cycles, CPU) mediante un script reproducible (<code>tools/blender/scene.py</code>); usan como iluminación el HDRI <i>Studio Small 08</i> de Sergej Majboroda (Poly Haven, <a href="https://polyhaven.com/a/studio_small_08" rel="license noopener" target="_blank">CC0 1.0</a>). Son renders ilustrativos de un set de demostración con jardín al atardecer, no fotografías de productos reales. Las fotografías de ambientación se usan bajo licencias Creative Commons o de dominio público y se atribuyen en el punto 7. Las tipografías Fraunces e Instrument Sans se distribuyen bajo SIL Open Font License. El resto del contenido es ficticio y se usa con fines de demostración.</p>

        <h2>5. Condiciones de uso</h2>
        <p>El sitio se ofrece como muestra de capacidades de diseño y desarrollo. No se ofrece ningún producto ni servicio real, y ninguna compra o reserva genera obligación alguna para ninguna de las partes.</p>

        <h2>6. Contacto</h2>
        <p>Para consultas sobre este proyecto: <a href="mailto:${SITE.email}">${SITE.email}</a>. Para el proyecto real de portfolio, contactá a RagsDigital.</p>

        <h2 id="fotografias">7. Créditos fotográficos</h2>
        <p>Las fotografías de este sitio son piezas de <strong>ambientación</strong>: ilustran el paisaje, el oficio y el clima del vino, pero <strong>no muestran la bodega, la finca ni las botellas de Altavina</strong>, que son ficticias. Provienen de Wikimedia Commons bajo licencias Creative Commons o de dominio público; cada una se atribuye a su autor y licencia. El recorte y el tratamiento de color son del proyecto.</p>
        <p>Los renders fotorrealistas de las botellas <strong>Cima 1210</strong>, <strong>Pedernal</strong>, <strong>Noche Alta</strong>, <strong>Hormiga Negra</strong>, <strong>Cota 1180</strong> y <strong>Altavina Malbec</strong> (portada, ficha de vino y escena de campo) y el giro de 11 fotogramas de Cota 1180 fueron modelados y renderizados por el proyecto en <strong>Blender 5.3.1 (Cycles, CPU)</strong>. Son renders ilustrativos de un set de demostración con jardín al atardecer, no fotografías de productos reales. La iluminación usa el HDRI <em>Studio Small 08</em> de Sergej Majboroda (<a href="https://polyhaven.com/a/studio_small_08" rel="license noopener" target="_blank">Poly Haven, CC0 1.0</a>).</p>
                <ul class="credits">
          ${PHOTO_CREDITS.map(
            (c) => `<li>
            <span><b>${esc(c.label)}</b> · «${esc(c.title)}» — ${esc(c.author)}</span>
            <span class="mono"><a href="${c.licenseUrl}" rel="license noopener" target="_blank">${esc(c.license)}</a> · <a href="${c.page}" rel="noopener" target="_blank">Commons</a></span>
          </li>`
          ).join("\n          ")}
        </ul>
        <p class="small muted" style="margin-top:.85rem">Si sos autor o autora de alguna pieza y preferís que no aparezca, escribinos y la retiramos.</p>

        <h2>8. Accesibilidad</h2>
        <p>El sitio se construyó con navegación por teclado, foco visible, contraste verificado y respeto por <code>prefers-reduced-motion</code>. Si encontrás una barrera, escribinos: la corregimos.</p>
      </div>
    </div>
  </section>
</main>
${footer()}
${overlays()}
</body>
</html>`;
}

/* ── 404 ──────────────────────────────────────────────────── */

export function notFound() {
  return `${head({
    title: "Página no encontrada",
    description: "La página que buscabas no existe en Altavina. Volvé al inicio o al catálogo de vinos.",
    file: "404.html",
  })}
<body data-page="404">
${header("")}
<main id="contenido">
  <section class="wrap nf">
    <p class="nf__num" aria-hidden="true">404</p>
    <p class="eyebrow">Fuera de cota</p>
    <h1>Esta página no está en el mapa.</h1>
    <p class="lede">Puede que el enlace haya cambiado o que la botella ya no esté en catálogo. Probá desde el inicio o mirá las doce etiquetas.</p>
    <div class="cluster"><a class="btn btn--solid" href="index.html">Volver al inicio</a><a class="btn btn--ghost" href="vinos.html">Ver los vinos</a></div>
  </section>
</main>
${footer()}
${overlays()}
</body>
</html>`;
}
