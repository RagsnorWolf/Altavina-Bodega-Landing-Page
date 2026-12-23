// ALTAVIÑA — capa de movimiento global v6: barra de progreso de lectura,
// cabecera que se condensa al bajar, contadores por IntersectionObserver,
// inclinación con el puntero en tarjetas [data-tilt], botones magnéticos,
// paralaje de bandas fotográficas, paso activo del proceso y marquee del pie.
// Sin dependencias: un listener de puntero, uno de scroll; sólo transform y
// opacity; todo se apaga con prefers-reduced-motion.

import { $$, clamp } from "./ui.js";

export function initMotion() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ── barra de progreso + cabecera ─────────────────────────── */
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  const hdr = document.querySelector(".hdr");

  /* ── paralaje de bandas fotográficas ──────────────────────── */
  const para = $$(".photo-band .photo, .finca__band img");
  para.forEach((el) => el.setAttribute("data-parallax", ""));

  function runParallax() {
    if (reduce.matches || !para.length) return;
    const vh = window.innerHeight;
    for (const el of para) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) continue;
      const mid = r.top + r.height / 2 - vh / 2;
      el.style.setProperty("--py", clamp(-mid * 0.085, -46, 46).toFixed(1) + "px");
    }
  }

  let ticking = false;
  function onScroll() {
    ticking = false;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    bar.style.setProperty("--p", clamp(window.scrollY / max, 0, 1).toFixed(4));
    if (hdr) hdr.classList.toggle("is-scrolled", window.scrollY > 14);
    runParallax();
  }
  const requestScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onScroll);
  };
  window.addEventListener("scroll", requestScroll, { passive: true });
  window.addEventListener("resize", requestScroll, { passive: true });
  onScroll();

  /* ── contadores fuera del hero (el hero lleva los suyos) ──── */
  const fmtEs = new Intl.NumberFormat("es-AR");
  const counters = $$("[data-count]").filter((el) => !el.closest("[data-hero]"));
  function animateCount(el) {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const t0 = performance.now();
    const dur = 1500;
    const tick = (now) => {
      const t = clamp((now - t0) / dur, 0, 1);
      const k = 1 - Math.pow(1 - t, 3);
      const value = Math.round(target * k);
      el.textContent = el.dataset.format === "es" ? fmtEs.format(value) : String(value);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  if (counters.length && !reduce.matches && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          animateCount(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.35 }
    );
    counters.forEach((el) => io.observe(el));
  }

  /* ── paso activo del proceso ──────────────────────────────── */
  const steps = $$(".process-step");
  if (steps.length && "IntersectionObserver" in window) {
    const stepIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => entry.target.classList.toggle("is-active", entry.isIntersecting));
      },
      { rootMargin: "-36% 0px -46% 0px", threshold: 0 }
    );
    steps.forEach((el) => stepIo.observe(el));
  }

  /* ── puntero: inclinación de tarjetas y botones magnéticos ── */
  let tiltEl = null;
  let magEl = null;
  let px = 0;
  let py = 0;
  let ptrTick = false;

  function releaseTilt(el) {
    if (!el) return;
    el.classList.remove("is-tilting");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--mx", "50%");
    el.style.setProperty("--my", "50%");
  }
  function releaseMag(el) {
    if (!el) return;
    el.style.setProperty("--tx", "0px");
    el.style.setProperty("--ty", "0px");
  }

  function applyPointer() {
    ptrTick = false;
    if (tiltEl) {
      const r = tiltEl.getBoundingClientRect();
      if (r.width && r.height) {
        const nx = clamp((px - r.left) / r.width, 0, 1);
        const ny = clamp((py - r.top) / r.height, 0, 1);
        tiltEl.style.setProperty("--ry", ((nx - 0.5) * 8).toFixed(2) + "deg");
        tiltEl.style.setProperty("--rx", ((0.5 - ny) * 8).toFixed(2) + "deg");
        tiltEl.style.setProperty("--mx", (nx * 100).toFixed(1) + "%");
        tiltEl.style.setProperty("--my", (ny * 100).toFixed(1) + "%");
      }
    }
    if (magEl) {
      const r = magEl.getBoundingClientRect();
      if (r.width && r.height) {
        const dx = clamp((px - (r.left + r.width / 2)) * 0.18, -5, 5);
        const dy = clamp((py - (r.top + r.height / 2)) * 0.24, -4, 4);
        magEl.style.setProperty("--tx", dx.toFixed(1) + "px");
        magEl.style.setProperty("--ty", dy.toFixed(1) + "px");
      }
    }
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse" || reduce.matches || !fine.matches) return;
      px = event.clientX;
      py = event.clientY;
      const t = event.target.closest?.("[data-tilt]") ?? null;
      const m = event.target.closest?.(".btn--solid, .hero__arrow") ?? null;
      if (t !== tiltEl) {
        releaseTilt(tiltEl);
        tiltEl = t;
        if (tiltEl) tiltEl.classList.add("is-tilting");
      }
      if (m !== magEl) {
        releaseMag(magEl);
        magEl = m;
      }
      if ((tiltEl || magEl) && !ptrTick) {
        ptrTick = true;
        requestAnimationFrame(applyPointer);
      }
    },
    { passive: true }
  );

  function resetPointer() {
    releaseTilt(tiltEl);
    releaseMag(magEl);
    tiltEl = null;
    magEl = null;
  }
  document.documentElement.addEventListener("pointerleave", resetPointer);
  window.addEventListener("blur", resetPointer);
  reduce.addEventListener?.("change", () => {
    resetPointer();
    runParallax();
  });
}
