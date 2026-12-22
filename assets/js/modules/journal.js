// ALTAVIÑA — cuaderno de altura: filtros del índice, barra de progreso de
// lectura y copiar enlace en las notas. Sin dependencias.

import { $, $$ } from "./ui.js";

const norm = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

function initFilters() {
  const grid = $("[data-diario-grid]");
  if (!grid) return;
  const chips = $$("[data-diario-filter]");
  const cards = $$("[data-diario-card]", grid);
  const count = $("[data-diario-count]");
  if (!chips.length) return count;

  function apply(filter) {
    const want = norm(filter);
    let shown = 0;
    cards.forEach((card) => {
      const on = want === "todas" || norm(card.dataset.kicker) === want;
      card.hidden = !on;
      if (on) shown += 1;
    });
    chips.forEach((chip) => chip.setAttribute("aria-pressed", chip.dataset.diarioFilter === filter ? "true" : "false"));
    if (count) count.textContent = `${shown} ${shown === 1 ? "nota" : "notas"}`;
  }

  chips.forEach((chip) => chip.addEventListener("click", () => apply(chip.dataset.diarioFilter)));
}

function initReadbar() {
  const bar = $("[data-readbar]");
  const wrap = $("[data-readbar-wrap]");
  const prose = $("[data-prose]");
  if (!bar || !wrap || !prose) return;

  const header = $(".hdr");
  let ticking = false;

  function paint() {
    ticking = false;
    const top = header ? header.getBoundingClientRect().height : 0;
    wrap.style.top = `${Math.round(top)}px`;
    const rect = prose.getBoundingClientRect();
    const start = top + 24;
    const total = rect.height - (window.innerHeight - start - 80);
    const done = Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, total)));
    const pct = Math.round(done * 100);
    bar.style.width = `${pct}%`;
    wrap.setAttribute("aria-valuenow", String(pct));
  }

  function request() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(paint);
  }

  paint();
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
}

function initCopy() {
  const btn = $("[data-copy-link]");
  if (!btn) return;
  const status = $("[data-copy-status]");

  async function copy(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.append(input);
    input.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    input.remove();
    return ok;
  }

  btn.addEventListener("click", async () => {
    let ok = false;
    try {
      ok = await copy(location.href);
    } catch {
      ok = false;
    }
    const message = ok ? "Enlace copiado al portapapeles." : "No se pudo copiar: copiá la dirección de la barra.";
    if (status) status.textContent = message;
    btn.textContent = ok ? "Enlace copiado" : "Copiar enlace";
    btn.dataset.copied = ok ? "true" : "false";
    clearTimeout(btn._t);
    btn._t = setTimeout(() => {
      btn.textContent = "Copiar enlace";
      btn.dataset.copied = "false";
    }, 2400);
  });
}

export function initJournal() {
  initFilters();
  initReadbar();
  initCopy();
}
