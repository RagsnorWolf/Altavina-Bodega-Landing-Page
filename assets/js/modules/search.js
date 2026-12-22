// ALTAVIÑA — buscador global. Índice en memoria sobre vinos, páginas y
// experiencias. Abre con ⌘K / Ctrl-K o con el botón de la cabecera.

import { WINES, TYPE_LABEL } from "../data/wines.js";
import { EXPERIENCES } from "../data/experiences.js";
import { ARTICLES } from "../data/journal.js";
import { PAGES } from "../data/site.js";
import { $, escapeHtml } from "./ui.js";

const norm = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

let index = [];
let active = 0;
let results = [];

function build() {
  index = [
    ...WINES.map((w) => ({
      group: "Vinos",
      title: `${w.name} ${w.vintage}`,
      meta: `${TYPE_LABEL[w.type]} · ${w.varietal} · ${w.altitude} m`,
      href: `vino-${w.id}.html`,
      text: norm(
        [w.name, w.varietal, w.summary, w.soil, w.aging, w.pairing.join(" "), w.vintage, w.altitude, TYPE_LABEL[w.type]].join(" ")
      ),
      weight: 3,
    })),
    ...PAGES.map((p) => ({
      group: "Páginas",
      title: p.label,
      meta: p.desc,
      href: p.href,
      text: norm(`${p.label} ${p.desc}`),
      weight: 1,
    })),
    ...ARTICLES.map((a) => ({
      group: "Cuaderno",
      title: a.title,
      meta: `${a.kicker} · ${a.dateLabel} · ${a.readMins} min`,
      href: a.href,
      text: norm(
        [
          a.title,
          a.kicker,
          a.excerpt,
          a.lead,
          a.author.name,
          ...a.body.map((b) => [b.h ?? "", b.caption ?? "", b.items ? b.items.flat().join(" ") : ""].join(" ")),
        ].join(" ")
      ),
      weight: 2,
    })),
    ...EXPERIENCES.map((e) => ({
      group: "Experiencias",
      title: e.name,
      meta: `${e.duration} min · $${new Intl.NumberFormat("es-AR").format(e.price)}`,
      href: `experiencias.html#reservar`,
      text: norm(`${e.name} ${e.summary} ${e.includes.join(" ")}`),
      weight: 2,
    })),
    {
      group: "Herramientas",
      title: "Mi cava",
      meta: "Tus etiquetas y su ventana de guarda",
      href: "cava.html",
      text: norm("cava guarda botellas colección ventana tomar abrir"),
      weight: 1,
    },
    {
      group: "Herramientas",
      title: "Motor de maridaje",
      meta: "Qué abrir con qué plato",
      href: "maridajes.html",
      text: norm("maridaje comida plato vino combinar"),
      weight: 1,
    },
    {
      group: "Herramientas",
      title: "Comparar vinos",
      meta: "Hasta tres etiquetas, lado a lado",
      href: "comparar.html",
      text: norm("comparar diferencias estructura precio"),
      weight: 1,
    },
  ];
}

function score(item, tokens) {
  let s = 0;
  for (const t of tokens) {
    const i = item.text.indexOf(t);
    if (i === -1) return -1;
    s += 20 - Math.min(12, i / 12);
    if (norm(item.title).startsWith(t)) s += 14;
  }
  return s + item.weight;
}

function render() {
  const host = $("[data-search-results]");
  if (!host) return;
  const input = $("[data-search-input]");
  const q = norm(input?.value ?? "").trim();
  const tokens = q.split(/\s+/).filter(Boolean);

  results = q
    ? index
        .map((item) => ({ item, s: score(item, tokens) }))
        .filter((r) => r.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 9)
        .map((r) => r.item)
    : index.filter((i) => i.group === "Herramientas").slice(0, 3);

  active = 0;

  if (!results.length) {
    host.innerHTML = `<p class="search__empty">Sin resultados para “${escapeHtml(input.value)}”. Probá con “malbec”, “cava”, “reservar” o “1.180”.</p>`;
    return;
  }

  let last = "";
  host.innerHTML = results
    .map((r, i) => {
      const head = r.group !== last ? `<h2>${r.group}</h2>` : "";
      last = r.group;
      return `${head}<a class="search__item ${i === 0 ? "is-active" : ""}" href="${r.href}" data-search-item="${i}">
        <span><strong>${escapeHtml(r.title)}</strong><br><small>${escapeHtml(r.meta)}</small></span>
        <small>↗</small>
      </a>`;
    })
    .join("");
}

function move(dir) {
  if (!results.length) return;
  active = (active + dir + results.length) % results.length;
  document.querySelectorAll("[data-search-item]").forEach((el, i) => el.classList.toggle("is-active", i === active));
  document.querySelector(`[data-search-item="${active}"]`)?.scrollIntoView({ block: "nearest" });
}

export function openSearch() {
  const dialog = $("[data-search-dialog]");
  if (!dialog) return;
  if (!dialog.open) dialog.showModal();
  const input = $("[data-search-input]");
  if (input) {
    input.value = "";
    setTimeout(() => input.focus(), 20);
  }
  render();
}

export function initSearch() {
  const dialog = $("[data-search-dialog]");
  if (!dialog) return;
  build();

  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-open-search]")) {
      event.preventDefault();
      openSearch();
    }
    if (event.target.closest("[data-close-search]")) dialog.close();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  $("[data-search-input]")?.addEventListener("input", render);

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      dialog.close();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Enter") {
      const item = results[active];
      if (item) {
        event.preventDefault();
        location.href = item.href;
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "");
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openSearch();
      return;
    }
    if (event.key === "/" && !typing && !dialog.open) {
      event.preventDefault();
      openSearch();
    }
  });
}
