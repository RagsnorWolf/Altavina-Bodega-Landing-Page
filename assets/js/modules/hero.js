// ALTAVIÑA — hero de portada. Carrusel de cuatro vinos con render real:
// autoplay con progreso, flechas, teclado y swipe; botón de la botella Cota
// 1180 con arrastre sobre 11 fotogramas reales; polvo de oro en canvas 2D;
// parallax suave de puntero y scroll; contadores. Todo se apaga con
// prefers-reduced-motion y nunca usa WebGL.

import { $, $$, clamp } from "./ui.js";

const AUTOPLAY_MS = 7200;
const FRAMES = 11;
const CENTER = 5;
const FRAME_SRC = (i) => `assets/img/render/turntable/frame-${String(i).padStart(2, "0")}.webp`;

export function initHero() {
  const hero = $("[data-hero]");
  if (!hero) return;

  const showcase = $("[data-hero-showcase]", hero);
  const bottles = $$("[data-hero-img]", hero);
  const tt = $("[data-hero-tt]", hero);
  const ghost = $("[data-hero-ghost]", hero);
  const nameEl = $("[data-hero-name]", hero);
  const metaEl = $("[data-hero-meta]", hero);
  const linkEl = $("[data-hero-link]", hero);
  const promiseEl = $("[data-hero-promise]", hero);
  const live = $("[data-hero-live]", hero);
  const dots = $$("[data-hero-dot]", hero);
  const prevBtn = $("[data-hero-prev]", hero);
  const nextBtn = $("[data-hero-next]", hero);
  const canvas = $("[data-hero-canvas]", hero);
  if (!showcase || bottles.length < 2 || dots.length !== bottles.length) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hoverable = window.matchMedia("(hover: hover) and (pointer: fine)");
  const pad2 = (n) => String(n).padStart(2, "0");

  let index = 0;
  let elapsed = 0;
  let lastTs = 0;
  let raf = 0;
  let paused = false;
  let hovered = false;
  let focused = false;
  let inView = true;
  let turning = false;
  let frameIndex = CENTER;
  let framesReady = false;
  let releaseTimer = 0;

  /* ── estado de pausa del autoplay ─────────────────────────── */
  const syncPaused = () => {
    paused =
      reduce.matches ||
      hovered ||
      focused ||
      turning ||
      document.hidden ||
      !inView;
  };

  /* ── pintar diapositiva ───────────────────────────────────── */
  function paint(i, { announce = true } = {}) {
    index = (i + dots.length) % dots.length;
    elapsed = 0;
    const dot = dots[index];
    const id = dot.dataset.id;

    bottles.forEach((img, k) => {
      const on = k === index;
      img.classList.toggle("is-active", on);
      img.setAttribute("aria-hidden", on ? "false" : "true");
      img.alt = on
        ? `Botella de ${dot.dataset.name} ${dot.dataset.vintage}, render fotorrealista de estudio`
        : "";
      if (on) img.loading = "eager";
    });

    dots.forEach((d, k) => {
      const on = k === index;
      d.classList.toggle("is-active", on);
      d.setAttribute("aria-current", on ? "true" : "false");
      if (!on) d.style.setProperty("--p", "0");
    });

    showcase.dataset.active = id;
    showcase.classList.remove("is-turning");
    turning = false;
    if (ghost) {
      ghost.textContent = pad2(index + 1);
      ghost.classList.remove("is-swap");
      void ghost.offsetWidth;
      ghost.classList.add("is-swap");
    }
    const swapText = (el, value) => {
      if (!el) return;
      if (reduce.matches) {
        el.textContent = value;
        return;
      }
      el.classList.add("is-swap");
      window.setTimeout(() => {
        el.textContent = value;
        el.classList.remove("is-swap");
      }, 180);
    };
    swapText(nameEl, `${dot.dataset.name} · ${dot.dataset.vintage}`);
    swapText(metaEl, dot.dataset.meta);
    swapText(promiseEl, dot.dataset.promise);
    if (linkEl) linkEl.setAttribute("href", dot.dataset.href);
    if (announce && live) {
      live.textContent = `${index + 1} de ${dots.length}: ${dot.dataset.name} ${dot.dataset.vintage}. ${dot.dataset.meta}`;
    }
    syncPaused();
    if (!raf && !paused) start();
  }

  const go = (i, opts) => paint(i, opts);
  const next = () => go(index + 1);
  const prev = () => go(index - 1);

  /* ── autoplay con barra de progreso ───────────────────────── */
  function frame(ts) {
    raf = 0;
    if (paused) {
      lastTs = 0;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(120, ts - lastTs);
    lastTs = ts;
    elapsed += dt;
    const p = clamp(elapsed / AUTOPLAY_MS, 0, 1);
    dots[index].style.setProperty("--p", p.toFixed(4));
    if (p >= 1) {
      paint(index + 1, { announce: false });
      start();
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (raf || paused || reduce.matches) return;
    lastTs = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    lastTs = 0;
  }

  reduce.addEventListener?.("change", () => {
    syncPaused();
    if (paused) stop();
    else start();
  });
  document.addEventListener("visibilitychange", () => {
    syncPaused();
    if (paused) stop();
    else start();
  });

  /* ── controles ────────────────────────────────────────────── */
  prevBtn?.addEventListener("click", prev);
  nextBtn?.addEventListener("click", next);
  dots.forEach((dot, k) => dot.addEventListener("click", () => go(k)));

  hero.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    }
  });

  if (hoverable.matches) {
    hero.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      hovered = true;
      syncPaused();
      if (paused) stop();
    });
    hero.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse") return;
      hovered = false;
      syncPaused();
      if (!paused) start();
    });
  }
  const isKeyboardFocus = (el) => {
    try {
      return !!el?.matches?.(":focus-visible");
    } catch {
      return true;
    }
  };
  hero.addEventListener("focusin", (event) => {
    if (event.target.closest?.("[data-hero-showcase]") || !isKeyboardFocus(event.target)) return;
    focused = true;
    syncPaused();
    if (paused) stop();
  });
  hero.addEventListener("focusout", () => {
    window.setTimeout(() => {
      focused = !!hero.contains(document.activeElement) && !document.activeElement.closest?.("[data-hero-showcase]") && isKeyboardFocus(document.activeElement);
      syncPaused();
      if (!paused) start();
    }, 0);
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncPaused();
        if (paused) stop();
        else start();
      },
      { threshold: 0.08 }
    ).observe(hero);
  }

  /* ── arrastre: giro de Cota 1180 y swipe táctil ───────────── */
  function preloadFrames() {
    if (framesReady) return;
    framesReady = true;
    for (let i = 0; i < FRAMES; i++) {
      const im = new Image();
      im.decoding = "async";
      im.src = FRAME_SRC(i);
    }
  }

  function showFrame(i) {
    frameIndex = clamp(i, 0, FRAMES - 1);
    const file = FRAME_SRC(frameIndex);
    if (tt && tt.getAttribute("src") !== file) tt.setAttribute("src", file);
  }

  let drag = null;

  showcase.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const canTurn = !!(tt && showcase.dataset.active === "cota-1180");
    drag = { x: event.clientX, startX: event.clientX, per: 0, moving: false, turn: canTurn, id: event.pointerId };
    if (!canTurn) return;
    preloadFrames();
    drag.per = Math.max(16, Math.min(showcase.clientWidth * 0.42, 200) / (FRAMES - 1));
    drag.moving = true;
    window.clearTimeout(releaseTimer);
    turning = true;
    syncPaused();
    stop();
    showcase.classList.add("is-turning");
    showFrame(CENTER);
    try {
      showcase.setPointerCapture(event.pointerId);
    } catch {
      /* puntero sintético */
    }
    event.preventDefault();
  });

  showcase.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    if (Math.abs(event.clientX - drag.startX) > 4) drag.moved = true;
    if (!drag.turn) return;
    showFrame(CENTER + Math.round(dx / drag.per));
  });

  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    try {
      showcase.releasePointerCapture(d.id);
    } catch {
      /* ya liberado */
    }
    if (d.turn) {
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(() => {
        if (drag) return;
        turning = false;
        showcase.classList.remove("is-turning");
        syncPaused();
        if (!paused) start();
      }, 1100);
      return;
    }
    const dx = event.clientX - d.startX;
    if (d.moved && event.pointerType !== "mouse" && Math.abs(dx) > 42) {
      if (dx < 0) next();
      else prev();
    }
  }
  showcase.addEventListener("pointerup", endDrag);
  showcase.addEventListener("pointercancel", endDrag);
  showcase.addEventListener("dragstart", (event) => event.preventDefault());

  /* ── paralaje: puntero + scroll ───────────────────────────── */
  if (!reduce.matches) {
    let px = 0;
    let py = 0;
    let ticking = false;
    const applyPointer = () => {
      ticking = false;
      hero.style.setProperty("--mx", px.toFixed(3));
      hero.style.setProperty("--my", py.toFixed(3));
    };
    hero.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const r = hero.getBoundingClientRect();
      px = clamp(((event.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      py = clamp(((event.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(applyPointer);
      }
    });
    hero.addEventListener("pointerleave", () => {
      px = 0;
      py = 0;
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(applyPointer);
      }
    });

    let scrollTick = false;
    const applyScroll = () => {
      scrollTick = false;
      const r = hero.getBoundingClientRect();
      const total = Math.max(1, hero.offsetHeight + r.top);
      const y = clamp(-r.top / total, 0, 1);
      hero.style.setProperty("--sy", y.toFixed(3));
    };
    applyScroll();
    window.addEventListener(
      "scroll",
      () => {
        if (scrollTick) return;
        scrollTick = true;
        requestAnimationFrame(applyScroll);
      },
      { passive: true }
    );
  }

  /* ── contadores de la ficha técnica ───────────────────────── */
  const counters = $$("[data-count]", hero);
  function runCounters() {
    if (reduce.matches || !counters.length) return;
    const fmtEs = new Intl.NumberFormat("es-AR");
    const t0 = performance.now();
    const dur = 1500;
    const tick = (now) => {
      const t = clamp((now - t0) / dur, 0, 1);
      const k = 1 - Math.pow(1 - t, 3);
      counters.forEach((el) => {
        const target = Number(el.dataset.count);
        if (!Number.isFinite(target)) return;
        const value = Math.round(target * k);
        el.textContent = el.dataset.pad
          ? String(value).padStart(Number(el.dataset.pad), "0")
          : el.dataset.format === "es"
            ? fmtEs.format(value)
            : String(value);
      });
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  window.setTimeout(runCounters, 320);

  /* ── polvo de oro en canvas 2D ────────────────────────────── */
  function initDust() {
    if (!canvas || reduce.matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const host = hero;
    const sprites = [makeSprite("255,205,138"), makeSprite("255,158,96"), makeSprite("255,236,205")];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let motes = [];
    let dustRaf = 0;
    let dustLast = 0;
    let heroVisible = true;
    let pausedDust = false;

    function makeSprite(rgb) {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d");
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, `rgba(${rgb},1)`);
      grad.addColorStop(0.28, `rgba(${rgb},.55)`);
      grad.addColorStop(0.62, `rgba(${rgb},.12)`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      return c;
    }

    function seed() {
      const r = host.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = clamp(Math.round((w * h) / 19000), 22, 84);
      const rng = mulberry(1180);
      motes = Array.from({ length: count }, (_, i) => {
        const big = i % 7 === 0;
        return {
          x: rng() * w,
          y: rng() * h,
          r: big ? 9 + rng() * 16 : 1.2 + rng() * 3.4,
          vy: big ? 4 + rng() * 7 : 9 + rng() * 20,
          drift: (rng() - 0.5) * 12,
          phase: rng() * Math.PI * 2,
          sway: 6 + rng() * 16,
          alpha: big ? 0.05 + rng() * 0.07 : 0.22 + rng() * 0.5,
          twinkle: 0.5 + rng() * 1.6,
          sprite: big ? sprites[1] : sprites[Math.floor(rng() * 3)],
          x0: 0,
        };
      });
      motes.forEach((m) => (m.x0 = m.x));
    }

    function mulberry(a) {
      return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function draw(now) {
      dustRaf = 0;
      if (pausedDust || reduce.matches) return;
      const dt = dustLast ? Math.min(0.05, (now - dustLast) / 1000) : 0.016;
      dustLast = now;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const t = now / 1000;
      for (const m of motes) {
        m.y -= m.vy * dt;
        if (m.y < -30) {
          m.y = h + 24;
          m.x = m.x0 = Math.random() * w;
        }
        const x = m.x + Math.sin(t * 0.5 + m.phase) * m.sway + m.drift * Math.sin(t * 0.21 + m.phase);
        const a = m.alpha * (0.62 + 0.38 * Math.sin(t * m.twinkle + m.phase));
        ctx.globalAlpha = clamp(a, 0, 1);
        ctx.drawImage(m.sprite, x - m.r, m.y - m.r, m.r * 2, m.r * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      dustRaf = requestAnimationFrame(draw);
    }

    function syncDust() {
      pausedDust = reduce.matches || !heroVisible || document.hidden;
      if (pausedDust) {
        if (dustRaf) cancelAnimationFrame(dustRaf);
        dustRaf = 0;
        dustLast = 0;
      } else if (!dustRaf) {
        dustRaf = requestAnimationFrame(draw);
      }
    }

    seed();
    syncDust();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => {
          heroVisible = entry.isIntersecting;
          syncDust();
        },
        { threshold: 0.02 }
      ).observe(hero);
    }
    document.addEventListener("visibilitychange", syncDust);
    reduce.addEventListener?.("change", syncDust);

    let rs = 0;
    window.addEventListener(
      "resize",
      () => {
        window.clearTimeout(rs);
        rs = window.setTimeout(() => {
          seed();
          syncDust();
        }, 160);
      },
      { passive: true }
    );
  }

  /* ── arranque ─────────────────────────────────────────────── */
  paint(0, { announce: false });
  if (!reduce.matches) {
    start();
    initDust();
  }
}
