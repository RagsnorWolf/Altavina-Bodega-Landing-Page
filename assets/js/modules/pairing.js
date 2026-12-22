// ALTAVIÑA — motor de maridaje. Reglas explícitas, resultado explicado.
// El plato declara peso, grasa, sal, dulzor, picante y humo; el vino responde
// con cuerpo, acidez, tanino, fruta, madera y final.

import { WINES, bottleImg } from "../data/wines.js";
import { DISHES, DISH_GROUPS, getDish, pairingsFor } from "../data/pairings.js";
import { $, $$, escapeHtml } from "./ui.js";

let current = "ojo-de-bife";

function chips() {
  const host = $("[data-dish-groups]");
  if (!host) return;
  host.innerHTML = DISH_GROUPS.map(
    (g) => `<div class="dish-group">
      <h3>${g.label}</h3>
      <div class="dish-chips">${DISHES.filter((d) => d.group === g.id)
        .map(
          (d) => `<button class="chip" type="button" data-dish="${d.id}" aria-pressed="${d.id === current}">${escapeHtml(d.name)}</button>`
        )
        .join("")}</div>
    </div>`
  ).join("");
}

function render() {
  const host = $("[data-pairing-results]");
  if (!host) return;
  const dish = getDish(current);
  const results = pairingsFor(WINES, dish);

  $$("[data-dish]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.dish === current ? "true" : "false"));

  host.innerHTML = `
    <div class="pairing-results__head">
      <div>
        <p class="eyebrow">Plato elegido</p>
        <h2 class="serif pairing-dish__name">${escapeHtml(dish.name)}</h2>
      </div>
      <span class="tag">${DISH_GROUPS.find((g) => g.id === dish.group)?.label ?? ""}</span>
    </div>
    <div class="pairing-facts">
      <div><span class="eyebrow">Peso</span><b>${dish.peso}/5</b></div>
      <div><span class="eyebrow">Grasa</span><b>${dish.grasa}/5</b></div>
      <div><span class="eyebrow">Sal / humo</span><b>${dish.sal}/5 · ${dish.humo}/5</b></div>
    </div>
    <ul>${results
      .map(
        (r, i) => `<li class="pairing-result">
          <div class="pairing-result__thumb">${bottleImg(r.wine)}</div>
          <div>
            <p class="pairing-result__name"><a href="vino-${r.wine.id}.html">${escapeHtml(r.wine.name)}</a></p>
            <p class="pairing-result__why">${escapeHtml(r.why)}</p>
          </div>
          <div class="pairing-score">
            <strong>${r.score}<span class="muted" style="font-size:.625rem">/100</span></strong>
            <div class="pairing-score__track"><div class="pairing-score__fill" style="width:${r.score}%"></div></div>
            <span class="mono muted" style="font-size:.5rem">${i === 0 ? "Mejor combinación" : "Alternativa"}</span>
          </div>
        </li>`
      )
      .join("")}</ul>
    <p class="form-note">Puntaje sobre 100 con techo práctico de 96: mide qué tan cerca queda cada vino del perfil del plato, no un ranking absoluto. Reglas de peso, grasa, sal, dulzor, picante, humo y afinidad de tipo. No reemplaza a un sommelier.</p>`;
}

export function initPairing() {
  if (!$("[data-pairing-results]")) return;
  chips();
  render();

  document.addEventListener("click", (event) => {
    const b = event.target.closest("[data-dish]");
    if (!b) return;
    current = b.dataset.dish;
    render();
  });
}

export { WINES };
