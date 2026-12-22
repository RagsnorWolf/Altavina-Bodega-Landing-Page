// ALTAVIÑA — helpers de interfaz compartidos.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export function toast(message) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.append(el);
  }
  el.textContent = message;
  el.classList.add("is-open");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("is-open"), 2800);
}

/** Atrapa el foco dentro de un contenedor (menú, drawer, diálogo). */
export function trapFocus(container, event) {
  if (event.key !== "Tab") return;
  const nodes = [...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );
  if (!nodes.length) return;
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

export function lockScroll(locked) {
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

export function formatDate(iso, opts = {}) {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...opts,
  });
}

/** FNV-1a: códigos estables para pedidos y reservas de demostración. */
export function code(prefix, seed) {
  let h = 2166136261;
  const text = String(seed) + "|" + Date.now().toString(36) + "|" + Math.random();
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  let n = h >>> 0;
  for (let i = 0; i < 6; i++) {
    out += alphabet[n % alphabet.length];
    n = Math.floor(n / alphabet.length) + 7919;
  }
  return `${prefix}-${out}`;
}
