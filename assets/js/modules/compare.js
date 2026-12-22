// ALTAVIÑA — comparador de hasta tres vinos. La tabla marca las diferencias.
// Estado en storage + enlace compartible: comparar.html?ids=a,b,c

import { read, write, KEYS } from "./store.js";
import { WINES, getWine, bottleImg, price, TYPE_LABEL, STRUCTURE_LABELS } from "../data/wines.js";
import { $, escapeHtml, toast } from "./ui.js";

const MAX = 3;
let ids = read(KEYS.compare, []).filter((id) => getWine(id)).slice(0, MAX);

const persist = () => write(KEYS.compare, ids);
const inCompare = (id) => ids.includes(id);

export function toggleCompare(id) {
  if (!getWine(id)) return;
  if (inCompare(id)) {
    ids = ids.filter((x) => x !== id);
    toast("Botella quitada del comparador");
  } else {
    if (ids.length >= MAX) {
      toast("Máximo tres vinos por comparación");
      return;
    }
    ids.push(id);
    toast(`${getWine(id).name} sumado al comparador`);
  }
  persist();
  paint();
}

export function removeCompare(id) {
  ids = ids.filter((x) => x !== id);
  persist();
  paint();
}

export function clearCompare() {
  ids = [];
  persist();
  paint();
}

export function getCompare() {
  return ids.map(getWine);
}

/* ── pintura ──────────────────────────────────────────────── */

function paintButtons() {
  document.querySelectorAll("[data-compare-toggle]").forEach((btn) => {
    const on = inCompare(btn.dataset.compareToggle);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    if (btn.classList.contains("chip")) btn.classList.toggle("is-on", on);
  });
}

function paintTray() {
  const tray = $("[data-compare-tray]");
  if (!tray) return;
  const n = ids.length;
  tray.hidden = n === 0;
  if (!n) return;
  const label = tray.querySelector("[data-compare-label]");
  if (label) label.textContent = `${n} de ${MAX} para comparar`;
  const link = tray.querySelector("[data-compare-go]");
  if (link) link.href = `comparar.html?ids=${ids.join(",")}`;
}

function cell(value, all, best = false) {
  const distinct = new Set(all.map((v) => String(v).trim()));
  const cls = [distinct.size > 1 ? "is-diff" : "", best ? "is-best" : ""].filter(Boolean).join(" ");
  return `<td${cls ? ` class="${cls}"` : ""}>${value}</td>`;
}

/** Índice del valor que conviene: menor precio, mayor guarda, ventana más larga. */
function bestIndex(list, wins) {
  let k = 0;
  list.forEach((v, i) => {
    if (wins(v, list[k])) k = i;
  });
  return k;
}

const row = (label, values) => `<tr><th scope="row">${label}</th>${values.join("")}</tr>`;

function table(wines) {
  const v = (fn) => wines.map(fn);
  const bestPrice = bestIndex(wines.map((w) => w.price), (a, b) => a < b);
  const bestCellar = bestIndex(wines.map((w) => parseInt(w.cellar, 10) || 0), (a, b) => a > b);
  const bestWindow = bestIndex(wines.map((w) => w.window.to), (a, b) => a > b);
  const cols = wines.map(
    (w) => `<th scope="col">
      <a href="vino-${w.id}.html">${bottleImg(w)}</a>
      <a class="compare-name" href="vino-${w.id}.html">${escapeHtml(w.name)}</a>
      <span class="mono muted">${w.vintage}</span>
      <button class="cart-remove" type="button" data-compare-remove="${w.id}">Quitar</button>
    </th>`
  );

  const structRows = Object.keys(STRUCTURE_LABELS)
    .map((key) => row(STRUCTURE_LABELS[key] + " /5", v((w) => cell(w.structure[key].toString().replace(".", ","), v((x) => x.structure[key])))))
    .join("");

  return `<div class="compare-scroll">
    <table class="compare-table">
      <caption class="sr-only">Comparación de ${wines.map((w) => w.name).join(", ")}</caption>
      <thead><tr><th scope="col"><span class="eyebrow">Selección</span></th>${cols.join("")}</tr></thead>
      <tbody>
        ${row("Tipo", v((w) => cell(TYPE_LABEL[w.type], v((x) => x.type))))}
        ${row("Varietal", v((w) => cell(escapeHtml(w.varietal), v((x) => x.varietal))))}
        ${row("Cosecha", v((w) => cell(w.vintage, v((x) => x.vintage))))}
        ${row("Altitud", v((w) => cell(w.altitude.toLocaleString("es-AR") + " m", v((x) => x.altitude))))}
        ${row("Precio", v((w, i) => cell(`<span class="price">${price(w.price)}</span>`, v((x) => x.price), i === bestPrice)))}
        ${row("Suelo", v((w) => cell(escapeHtml(w.soil), v((x) => x.soil))))}
        ${row("Crianza", v((w) => cell(escapeHtml(w.aging), v((x) => x.aging))))}
        ${row("Servicio", v((w) => cell(w.serving, v((x) => x.serving))))}
        ${row("Guarda", v((w, i) => cell(w.cellar, v((x) => x.cellar), i === bestCellar)))}
        ${row("Ventana", v((w, i) => cell(`${w.window.from}–${w.window.to}`, v((x) => `${x.window.from}–${x.window.to}`), i === bestWindow)))}
        ${row("Decantar", v((w) => cell(w.decant ?? "No", v((x) => x.decant ?? "No"))))}
        ${structRows}
        ${row("Maridaje", v((w) => cell(escapeHtml(w.pairing.slice(0, 2).join(" · ")), v((x) => x.pairing.slice(0, 2).join(" · ")))))}
        ${row("", v((w) => `<td><button class="btn btn--sm" type="button" data-add-to-cart="${w.id}">Agregar</button></td>`))}
      </tbody>
    </table>
  </div>
  <p class="compare-legend"><b>En terracota</b>, el valor que conviene cuando la fila se puede comparar: precio más bajo, guarda y ventana más largas. Los valores son de demostración.</p>`;
}

function paintPage() {
  const wrap = $("[data-compare-table]");
  if (!wrap) return;
  paintButtons();
  const wines = getCompare();
  const count = $("[data-compare-count]");
  if (count) count.textContent = wines.length ? `${wines.length} de ${MAX} seleccionados` : "Ninguno seleccionado";

  const picks = $("[data-compare-picks]");
  if (picks) {
    picks.innerHTML = WINES.map(
      (w) => `<button class="chip ${inCompare(w.id) ? "is-on" : ""}" type="button" data-compare-toggle="${w.id}" aria-pressed="${inCompare(w.id)}">
        ${escapeHtml(w.name)} <span>${w.vintage}</span>
      </button>`
    ).join("");
  }

  if (!wines.length) {
    wrap.innerHTML = `<div class="empty">
      <p class="eyebrow">Comparador</p>
      <h2>Tres copas, lado a lado.</h2>
      <p>Elegí hasta tres etiquetas arriba. La tabla compara suelo, crianza, guarda y estructura, y marca en terracota el valor que conviene en cada fila.</p>
    </div>`;
    const legend = $("[data-compare-legend]");
    if (legend) legend.hidden = true;
    return;
  }

  const legend = $("[data-compare-legend]");
  if (legend) legend.hidden = false;
  wrap.innerHTML = table(wines);
}

function paint() {
  paintButtons();
  paintTray();
  paintPage();
}

export function initCompare() {
  if (new URLSearchParams(location.search).has("ids")) {
    ids = (new URLSearchParams(location.search).get("ids") || "")
      .split(",")
      .filter((id) => getWine(id))
      .slice(0, MAX);
    persist();
  }

  paint();

  document.addEventListener("click", (event) => {
    const t = event.target.closest("[data-compare-toggle]");
    if (t) {
      event.preventDefault();
      toggleCompare(t.dataset.compareToggle);
      return;
    }
    const r = event.target.closest("[data-compare-remove]");
    if (r) {
      event.preventDefault();
      removeCompare(r.dataset.compareRemove);
      return;
    }
    if (event.target.closest("[data-compare-clear]")) {
      event.preventDefault();
      clearCompare();
    }
  });
}
