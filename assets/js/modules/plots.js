// ALTAVIÑA — mapa de parcelas (vinedos.html).
// Pestañas con teclado (flechas, Home, Fin) y clic directo sobre el mapa SVG.
// La ficha de cada parcela vive en el HTML: este módulo sólo cambia el estado.

import { $, $$ } from "./ui.js";

export function initPlots() {
  const root = $("[data-plots]");
  if (!root) return;

  const tabs = $$("[data-plot-btn]", root);
  const panels = $$("[data-plot-panel]", root);
  const blocks = $$("[data-plot-block]", root);
  if (!tabs.length || !panels.length) return;

  const ids = tabs.map((t) => t.dataset.plotBtn);

  function select(id, { focusTab = false } = {}) {
    if (!ids.includes(id)) return;
    root.dataset.active = id;
    tabs.forEach((tab) => {
      const on = tab.dataset.plotBtn === id;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      if (on && focusTab) tab.focus();
    });
    blocks.forEach((b) => b.classList.toggle("is-active", b.dataset.plotBlock === id));
    panels.forEach((p) => {
      p.hidden = p.dataset.plotPanel !== id;
    });
  }

  // Pestañas
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab.dataset.plotBtn));

    tab.addEventListener("keydown", (event) => {
      let next = -1;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (i + 1) % tabs.length;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      if (next < 0) return;
      event.preventDefault();
      select(ids[next], { focusTab: true });
    });
  });

  // Mapa: clic en cualquier bloque SVG o su rótulo
  blocks.forEach((block) => {
    block.addEventListener("click", () => select(block.dataset.plotBlock));
  });

  // Hover sobre el mapa resalta la pestaña correspondiente
  blocks.forEach((block) => {
    const id = block.dataset.plotBlock;
    const tab = tabs.find((t) => t.dataset.plotBtn === id);
    if (!tab) return;
    block.addEventListener("pointerenter", () => tab.classList.add("is-hover"));
    block.addEventListener("pointerleave", () => tab.classList.remove("is-hover"));
  });

  select(root.dataset.active || ids[0]);
}

// El estado visual inicial (antes de hidratar) coincide con el primer panel.
