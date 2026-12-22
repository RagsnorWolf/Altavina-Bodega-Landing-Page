// ALTAVIÑA — cava personal. Guarda etiquetas, calcula estado de guarda y
// propone cuál abrir. Sin servidor: todo queda en este dispositivo.

import { read, write, KEYS } from "./store.js";
import { getWine, bottleImg, drinkState, yearsToPeak, TYPE_LABEL } from "../data/wines.js";
import { $, escapeHtml, toast } from "./ui.js";

let entries = normalize(read(KEYS.cellar, []));

function normalize(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((e) => (typeof e === "string" ? { id: e, added: null } : { id: String(e?.id ?? ""), added: e?.added ?? null }))
    .filter((e) => getWine(e.id));
}

export const cellarList = () => entries.map((e) => ({ ...e, wine: getWine(e.id) }));
export const inCellar = (id) => entries.some((e) => e.id === id);

export function addToCellar(id) {
  const wine = getWine(id);
  if (!wine) return;
  if (inCellar(id)) {
    toast(`${wine.name} ya está en tu cava`);
    return;
  }
  entries.push({ id, added: new Date().toISOString().slice(0, 10) });
  write(KEYS.cellar, entries);
  paintButtons();
  paintPage();
  toast(`${wine.name} guardado en tu cava`);
}

export function removeFromCellar(id) {
  entries = entries.filter((e) => e.id !== id);
  write(KEYS.cellar, entries);
  paintButtons();
  paintPage();
  toast("Etiqueta quitada de tu cava");
}

function paintButtons() {
  document.querySelectorAll("[data-add-cellar]").forEach((btn) => {
    const id = btn.dataset.addCellar;
    const saved = inCellar(id);
    btn.setAttribute("aria-pressed", saved ? "true" : "false");
    const label = btn.querySelector("[data-cellar-label]");
    if (label) label.textContent = saved ? "En tu cava" : "Guardar en mi cava";
  });
}

const yearNow = () => new Date().getFullYear();

function windowBar(wine) {
  const w = wine.window;
  const span = Math.max(1, w.to - w.from);
  const now = Math.min(w.to, Math.max(w.from, yearNow()));
  const nowPct = ((now - w.from) / span) * 100;
  const peak = ((w.peak - w.from) / span) * 100;
  return `<div class="window">
    <div class="window__track" role="img" aria-label="Ventana de guarda ${w.from} a ${w.to}; pico en ${w.peak}; hoy ${now}">
      <span class="window__span" style="--peak:${peak.toFixed(1)}%"></span>
      <span class="window__peak" style="--peak:${peak.toFixed(1)}%" aria-hidden="true"></span>
      <span class="window__now" style="--now:${nowPct.toFixed(1)}%" aria-hidden="true"></span>
    </div>
    <div class="window__legend"><span>${w.from}</span><span>pico ${w.peak}</span><span>${w.to}</span></div>
  </div>`;
}

function row(entry) {
  const wine = entry.wine;
  const state = drinkState(wine);
  const cls = state.key === "optimo" || state.key === "beber" ? "pill--now" : state.key === "joven" ? "pill--keep" : "pill--past";
  return `<li class="cellar-row">
    <div class="cellar-row__thumb">${bottleImg(wine)}</div>
    <div>
      <p class="cellar-row__name"><a href="vino-${wine.id}.html">${escapeHtml(wine.name)}</a></p>
      <p class="cellar-row__meta">${wine.vintage} · ${escapeHtml(TYPE_LABEL[wine.type])} · ${escapeHtml(wine.varietal)} · ${wine.altitude} m</p>
      <p class="cellar-row__meta">${wine.cellar} de guarda${entry.added ? " · guardado el " + entry.added : ""}</p>
    </div>
    <div class="cellar-row__window">
      <span class="pill ${cls}">${state.label}</span>
      <div style="margin-top:.55rem">${windowBar(wine)}</div>
    </div>
    <button class="icon-action" type="button" data-cellar-remove="${wine.id}" aria-label="Quitar ${escapeHtml(wine.name)} de la cava">✕</button>
  </li>`;
}

function paintPage() {
  const list = $("[data-cellar-list]");
  if (!list) return;

  const items = cellarList();
  const summary = $("[data-cellar-summary]");
  const pick = $("[data-cellar-pick]");
  const empty = $("[data-cellar-empty]");
  const body = $("[data-cellar-body]");

  if (!items.length) {
    if (empty) empty.hidden = false;
    if (body) body.hidden = true;
    if (summary) summary.hidden = true;
    if (pick) pick.hidden = true;
    return;
  }

  if (empty) empty.hidden = true;
  if (body) body.hidden = false;
  if (summary) summary.hidden = false;
  if (pick) pick.hidden = false;

  list.innerHTML = items.map(row).join("");

  const ready = items.filter((e) => ["optimo", "beber"].includes(drinkState(e.wine).key));
  const keep = items.filter((e) => drinkState(e.wine).key === "joven");
  const value = items.reduce((n, e) => n + e.wine.price, 0);

  if (summary) {
    summary.innerHTML = `
      <div><strong>${items.length}</strong><span>Etiquetas guardadas</span></div>
      <div><strong>${ready.length}</strong><span>Para abrir ahora</span></div>
      <div><strong>${keep.length}</strong><span>Aún para guardar</span></div>
      <div><strong>$${new Intl.NumberFormat("es-AR").format(value)}</strong><span>Valor de la cava</span></div>`;
  }

  if (pick) {
    const best = ready[0] ?? items[0];
    const st = drinkState(best.wine);
    pick.innerHTML = `
      <p class="eyebrow eyebrow--accent">Sugerencia de la casa</p>
      <h2>${escapeHtml(best.wine.name)} — ${st.label.toLowerCase()}.</h2>
      <p>${escapeHtml(best.wine.summary)} ${yearsToPeak(best.wine)}.</p>
      <div class="cluster" style="margin-top:.4rem">
        <a class="btn btn--sm" href="vino-${best.wine.id}.html">Abrir la ficha</a>
        <span class="mono muted">Servir a ${best.wine.serving}${best.wine.decant ? " · decantar " + best.wine.decant : ""}</span>
      </div>`;
  }
}

export function initCellar() {
  paintButtons();
  paintPage();

  document.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add-cellar]");
    if (add) {
      event.preventDefault();
      addToCellar(add.dataset.addCellar);
      return;
    }
    const rem = event.target.closest("[data-cellar-remove]");
    if (rem) {
      event.preventDefault();
      removeFromCellar(rem.dataset.cellarRemove);
    }
  });
}
