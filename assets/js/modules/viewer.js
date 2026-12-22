// ALTAVIÑA — visor del render de estudio (Cota 1180). Sin WebGL ni Three.js:
// 11 fotogramas reales de Blender (giro de −30° a +30°) que se recorren
// arrastrando, con flechas del teclado, botones o el slider. Los fotogramas
// se precargan recién al abrir el visor por primera vez.

import { $, lockScroll } from "./ui.js";

const FRAMES = 11;
const CENTER = 5;
const STEP_DEG = 6;
const BASE = "assets/img/render/turntable/frame-";
const src = (i) => `${BASE}${String(i).padStart(2, "0")}.webp`;
const angleLabel = (i) => {
  const deg = (i - CENTER) * STEP_DEG;
  return deg === 0 ? "Vista frontal" : `Giro ${deg > 0 ? "+" : "−"}${Math.abs(deg)}°`;
};

export function initViewer() {
  const viewer = $("[data-viewer]");
  const stage = $("[data-viewer-stage]");
  const img = $("[data-viewer-frame]");
  const range = $("[data-viewer-range]");
  const out = $("[data-viewer-angle]");
  if (!viewer || !stage || !img || !range) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let index = CENTER;
  let loaded = false;
  let intro = 0;
  let lastTrigger = null;
  let dragging = false;
  let startX = 0;
  let startIndex = CENTER;

  const clamp = (i) => Math.max(0, Math.min(FRAMES - 1, i));

  function show(i, { silent = false } = {}) {
    index = clamp(i);
    const file = src(index);
    if (img.getAttribute("src") !== file) img.setAttribute("src", file);
    const label = angleLabel(index);
    img.alt = `Botella de Cota 1180 2021 en render fotorrealista de estudio, ${label.toLowerCase()}.`;
    range.value = String(index);
    range.setAttribute("aria-valuetext", label);
    if (out && !silent) out.textContent = label;
  }

  function preload() {
    if (loaded) return;
    loaded = true;
    for (let i = 0; i < FRAMES; i++) {
      const im = new Image();
      im.decoding = "async";
      im.src = src(i);
    }
  }

  function stopIntro() {
    if (intro) cancelAnimationFrame(intro);
    intro = 0;
  }

  // Vaivén breve al abrir: un cuarto de giro y vuelta al centro. Se puede
  // interrumpir en cualquier momento tocando, arrastrando o moviendo el slider.
  function playIntro() {
    if (reduce.matches) return;
    stopIntro();
    const t0 = performance.now();
    const dur = 1500;
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const k = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
      show(Math.round(CENTER + 3 * k), { silent: true });
      if (t < 1) intro = requestAnimationFrame(tick);
      else {
        intro = 0;
        show(CENTER);
      }
    };
    intro = requestAnimationFrame(tick);
  }

  function open(trigger) {
    lastTrigger = trigger || null;
    stopIntro();
    viewer.hidden = false;
    lockScroll(true);
    preload();
    show(CENTER);
    document.querySelector("[data-close-render]")?.focus({ preventScroll: true });
    playIntro();
  }

  function close() {
    if (viewer.hidden) return;
    stopIntro();
    viewer.hidden = true;
    lastTrigger?.focus({ preventScroll: true });
    if (!$("[data-cart-drawer]")?.classList.contains("is-open")) lockScroll(false);
  }

  document.addEventListener("click", (event) => {
    const opener = event.target.closest("[data-open-render]");
    if (opener) {
      event.preventDefault();
      open(opener);
      return;
    }
    if (event.target.closest("[data-close-render]")) {
      event.preventDefault();
      close();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !viewer.hidden) {
      event.preventDefault();
      close();
    }
  });

  range.addEventListener("input", () => {
    stopIntro();
    show(Number(range.value));
  });

  document.querySelectorAll("[data-viewer-step]").forEach((button) => {
    button.addEventListener("click", () => {
      stopIntro();
      show(index + Number(button.dataset.viewerStep));
    });
  });

  // Arrastrar sobre la imagen: cada ~36–44 px recorre un fotograma.
  stage.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    stopIntro();
    dragging = true;
    startX = event.clientX;
    startIndex = index;
    stage.classList.add("is-dragging");
    stage.setPointerCapture?.(event.pointerId);
  });

  stage.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const span = Math.max(240, Math.min(stage.clientWidth * 0.55, 520));
    const perStep = span / (FRAMES - 1);
    show(startIndex + Math.round((event.clientX - startX) / perStep));
  });

  const endDrag = (event) => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove("is-dragging");
    stage.releasePointerCapture?.(event.pointerId);
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  stage.addEventListener("keydown", (event) => {
    const moves = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      ArrowDown: index - 1,
      Home: 0,
      End: FRAMES - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    stopIntro();
    show(moves[event.key]);
  });
}
