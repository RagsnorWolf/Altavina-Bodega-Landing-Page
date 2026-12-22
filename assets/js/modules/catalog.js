// ALTAVIÑA — catálogo: filtros, orden y URL compartible.

import { $, $$ } from "./ui.js";

export function initCatalog() {
  const grid = $("[data-catalog-grid]");
  if (!grid) return;

  const cards = $$("[data-wine]", grid);
  const count = $("[data-catalog-count]");
  const empty = $("[data-catalog-empty]");
  const sort = $("[data-sort]");
  const typeChips = $$("[data-filter-type]");
  const varietal = $("[data-filter-varietal]");
  const vintage = $("[data-filter-vintage]");
  const priceBand = $("[data-filter-price]");
  const reset = $("[data-filter-reset]");
  const params = new URLSearchParams(location.search);

  const state = {
    type: params.get("tipo") ?? "todos",
    varietal: params.get("varietal") ?? "todos",
    vintage: params.get("cosecha") ?? "todos",
    price: params.get("precio") ?? "todos",
    sort: params.get("orden") ?? "curaduria",
  };

  function sync() {
    typeChips.forEach((c) => c.setAttribute("aria-pressed", c.dataset.filterType === state.type ? "true" : "false"));
    if (varietal) varietal.value = state.varietal;
    if (vintage) vintage.value = state.vintage;
    if (priceBand) priceBand.value = state.price;
    if (sort) sort.value = state.sort;
  }

  function pass(card) {
    const price = Number(card.dataset.price);
    if (state.type !== "todos" && card.dataset.type !== state.type) return false;
    if (state.varietal !== "todos" && card.dataset.varietal !== state.varietal) return false;
    if (state.vintage !== "todos" && card.dataset.vintage !== state.vintage) return false;
    if (state.price === "bajo" && price > 30000) return false;
    if (state.price === "medio" && (price <= 30000 || price > 60000)) return false;
    if (state.price === "alto" && price <= 60000) return false;
    return true;
  }

  function order(list) {
    const val = (card, key) => card.dataset[key];
    return [...list].sort((a, b) => {
      if (state.sort === "precio-asc") return Number(val(a, "price")) - Number(val(b, "price"));
      if (state.sort === "precio-desc") return Number(val(b, "price")) - Number(val(a, "price"));
      if (state.sort === "cosecha") return Number(val(b, "vintage")) - Number(val(a, "vintage"));
      return Number(a.dataset.order) - Number(b.dataset.order);
    });
  }

  function apply(writeUrl = true) {
    let shown = 0;
    const visible = [];
    cards.forEach((card) => {
      const ok = pass(card);
      card.hidden = !ok;
      if (ok) {
        shown++;
        visible.push(card);
      }
    });
    order(visible).forEach((card) => grid.append(card));

    if (count) count.textContent = shown === 1 ? "1 vino" : `${shown} vinos`;
    if (empty) empty.hidden = shown !== 0;

    const query = new URLSearchParams();
    if (state.type !== "todos") query.set("tipo", state.type);
    if (state.varietal !== "todos") query.set("varietal", state.varietal);
    if (state.vintage !== "todos") query.set("cosecha", state.vintage);
    if (state.price !== "todos") query.set("precio", state.price);
    if (state.sort !== "curaduria") query.set("orden", state.sort);
    if (writeUrl) {
      const qs = query.toString();
      history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
    }
    sync();
  }

  typeChips.forEach((chip) =>
    chip.addEventListener("click", () => {
      state.type = chip.dataset.filterType;
      apply();
    })
  );
  varietal?.addEventListener("change", () => {
    state.varietal = varietal.value;
    apply();
  });
  vintage?.addEventListener("change", () => {
    state.vintage = vintage.value;
    apply();
  });
  priceBand?.addEventListener("change", () => {
    state.price = priceBand.value;
    apply();
  });
  sort?.addEventListener("change", () => {
    state.sort = sort.value;
    apply();
  });
  reset?.addEventListener("click", () => {
    Object.assign(state, { type: "todos", varietal: "todos", vintage: "todos", price: "todos", sort: "curaduria" });
    apply();
  });

  apply(false);
}
