// ALTAVIÑA — altímetro. La página se lee como un descenso: cada sección
// declara su cota y el riel interpola entre ellas.

import { $, $$, clamp } from "./ui.js";

export function initAltimeter() {
  const rail = $("[data-altimeter]");
  const sections = $$("[data-cota]");
  if (!rail || sections.length < 2) return;

  const now = rail.querySelector("[data-alt-now]");
  const dot = rail.querySelector("[data-alt-dot]");
  const label = rail.querySelector("[data-alt-label]");
  const fmt = (n) => new Intl.NumberFormat("es-AR").format(Math.round(n));

  const points = sections.map((el) => ({
    el,
    cota: Number(el.dataset.cota),
    label: el.dataset.cotaLabel || "",
  }));

  let ticking = false;

  function frame() {
    ticking = false;
    const mid = window.scrollY + window.innerHeight * 0.45;
    let i = 0;
    for (let k = 0; k < points.length; k++) {
      if (points[k].el.offsetTop <= mid) i = k;
    }
    const a = points[i];
    const b = points[Math.min(points.length - 1, i + 1)];
    let t = 0;
    if (b !== a) {
      const start = a.el.offsetTop;
      const end = b.el.offsetTop;
      t = clamp((mid - start) / Math.max(1, end - start), 0, 1);
    }
    const cota = a.cota + (b.cota - a.cota) * t;

    if (now) now.textContent = fmt(cota);
    if (label) label.textContent = a.label;
    if (dot) {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const p = total > 0 ? clamp(window.scrollY / total, 0, 1) : 0;
      dot.style.top = `${p * 100}%`;
    }
    // el riel es un instrumento sobre fondo oscuro: en las bandas de papel
    // se apaga y la cota queda en el eyebrow de la sección.
    rail.classList.toggle(
      "is-on",
      window.scrollY > 120 && !a.el.classList.contains("theme-paper"),
    );
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(frame);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  frame();
}
