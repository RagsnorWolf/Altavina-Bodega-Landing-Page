// ALTAVIÑA — capa de navegación: cursor propio (sólo puntero fino) y velo de
// transición entre páginas. Ambos se apagan con prefers-reduced-motion.
// El velo no toca links externos, anclas de la misma página ni modificadores.

function initCursor(reduce) {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (reduce || !fine.matches) return;

  const el = document.createElement("div");
  el.className = "cursor";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<i class="cursor__ring"></i><i class="cursor__dot"></i>';
  document.body.append(el);
  document.documentElement.classList.add("has-cursor");

  let tx = window.innerWidth / 2;
  let ty = window.innerHeight / 2;
  let x = tx;
  let y = ty;
  let raf = 0;

  const loop = () => {
    raf = 0;
    x += (tx - x) * 0.18;
    y += (ty - y) * 0.18;
    el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.4) raf = requestAnimationFrame(loop);
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(loop);
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      tx = event.clientX;
      ty = event.clientY;
      el.classList.add("is-on");
      kick();
    },
    { passive: true }
  );
  document.addEventListener("pointerover", (event) => {
    const hit = event.target.closest?.("a, button, summary, label, [data-cursor]");
    el.classList.toggle("is-hover", Boolean(hit));
  });
  document.documentElement.addEventListener("pointerleave", () => el.classList.remove("is-on"));
  window.addEventListener("blur", () => el.classList.remove("is-on"));
}

function initVeil(reduce) {
  if (reduce) return;

  const veil = document.createElement("div");
  veil.className = "veil is-in";
  veil.setAttribute("aria-hidden", "true");
  veil.innerHTML = '<span class="veil__mark">ALTAVIÑA</span><span class="veil__meta">Los Chacayes · 1.180 m</span>';
  document.body.append(veil);

  // Entrada: el velo ya cubre; se levanta cuando el primer cuadro está pintado.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      setTimeout(() => {
        veil.classList.remove("is-in");
        veil.classList.add("is-out");
      }, 70);
    });
  });

  // Volver con el botón del navegador (bfcache): levantarlo de nuevo.
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    veil.classList.remove("is-in");
    veil.classList.add("is-out");
  });

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    if (link.dataset.noVeil !== undefined) return;

    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    if (!/\.html?$/.test(url.pathname) && url.pathname !== "/") return;

    event.preventDefault();
    veil.classList.remove("is-out");
    veil.classList.add("is-in");
    let gone = false;
    const go = () => {
      if (gone) return;
      gone = true;
      location.href = url.href;
    };
    veil.addEventListener("transitionend", go, { once: true });
    setTimeout(go, 720);
  });
}

export function initChrome() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  initCursor(reduce);
  initVeil(reduce);
}
