// ALTAVIÑA — carrito. Persistente en el dispositivo, sin servidor.
// Contrato: [data-add-to-cart="id"], [data-open-cart], drawer [data-cart-drawer].

import { read, write, KEYS } from "./store.js";
import { getWine, bottleImg, price, TYPE_LABEL } from "../data/wines.js";
import { $, escapeHtml, toast, lockScroll } from "./ui.js";

const FREE_FROM = 120000;
const FLAT = 9500;

let items = normalize(read(KEYS.cart, []));
const listeners = new Set();

function normalize(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((it) => ({ id: String(it?.id ?? ""), qty: Math.max(1, Math.min(99, Number(it?.qty) || 1)) }))
    .filter((it) => getWine(it.id));
}

function persist() {
  write(KEYS.cart, items);
  listeners.forEach((fn) => fn(getCart()));
  paint();
}

export const getCart = () => items.map((it) => ({ ...it, wine: getWine(it.id) }));
export const cartCount = () => items.reduce((n, it) => n + it.qty, 0);
export const subtotal = () => items.reduce((n, it) => n + getWine(it.id).price * it.qty, 0);
export const shipping = () => (cartCount() === 0 ? 0 : subtotal() >= FREE_FROM ? 0 : FLAT);
export const total = () => subtotal() + shipping();

export function onCartChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function addToCart(id, qty = 1, opts = {}) {
  const wine = getWine(id);
  if (!wine) return;
  const found = items.find((it) => it.id === id);
  if (found) found.qty = Math.min(99, found.qty + qty);
  else items.push({ id, qty: Math.max(1, Math.min(99, qty)) });
  persist();
  if (opts.open) openCart();
  else toast(`${wine.name} · ${found ? "cantidad actualizada" : "agregado a tu selección"}`);
}

export function setQty(id, qty) {
  const found = items.find((it) => it.id === id);
  if (!found) return;
  if (qty <= 0) return removeFromCart(id);
  found.qty = Math.min(99, qty);
  persist();
}

export const incQty = (id) => {
  const found = items.find((it) => it.id === id);
  if (found) setQty(id, found.qty + 1);
};

export const decQty = (id) => {
  const found = items.find((it) => it.id === id);
  if (!found) return;
  if (found.qty <= 1) removeFromCart(id);
  else setQty(id, found.qty - 1);
};

export function removeFromCart(id) {
  items = items.filter((it) => it.id !== id);
  persist();
  toast("Botella quitada de tu selección");
}

export function clearCart(silent = false) {
  items = [];
  persist();
  if (!silent) toast("Selección vaciada");
}

/* ── pintura ──────────────────────────────────────────────── */

function paintCount() {
  const n = cartCount();
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    const prev = Number(el.textContent) || 0;
    el.textContent = String(n);
    el.dataset.empty = n === 0 ? "true" : "false";
    if (prev !== n) {
      el.classList.remove("is-pop");
      void el.offsetWidth;
      el.classList.add("is-pop");
    }
  });
}

function row(it) {
  const wine = getWine(it.id);
  const qty = it.qty;
  if (!wine) return "";
  return `<li class="cart-row">
    <div class="cart-row__thumb">${bottleImg(wine)}</div>
    <div>
      <p class="cart-row__name"><a href="vino-${wine.id}.html">${escapeHtml(wine.name)}</a></p>
      <p class="cart-row__meta">${wine.vintage} · ${escapeHtml(TYPE_LABEL[wine.type])} · ${wine.format}</p>
      <div class="qty" role="group" aria-label="Cantidad de ${escapeHtml(wine.name)}">
        <button type="button" data-cart-dec="${wine.id}" aria-label="Quitar una botella de ${escapeHtml(wine.name)}">−</button>
        <output aria-live="polite">${qty}</output>
        <button type="button" data-cart-inc="${wine.id}" aria-label="Agregar una botella de ${escapeHtml(wine.name)}">+</button>
      </div>
    </div>
    <div class="cart-row__side">
      <span class="price">${price(wine.price * qty)}</span>
      <button class="cart-remove" type="button" data-cart-remove="${wine.id}">Quitar</button>
    </div>
  </li>`;
}

function paint() {
  paintCount();
  const body = $("[data-cart-body]");
  const foot = $("[data-cart-foot]");
  if (!body || !foot) return;

  if (!items.length) {
    body.innerHTML = `<div class="cart-empty">
      <p class="eyebrow">Selección vacía</p>
      <h2 class="serif" style="font-size:1.5rem">Todavía no elegiste nada.</h2>
      <p>Las nueve etiquetas están a un clic. El carrito queda guardado en este dispositivo.</p>
      <a class="btn btn--sm" href="vinos.html">Ver el catálogo</a>
    </div>`;
    foot.innerHTML = `<p class="shipping-note">Compra de demostración. No se procesa ningún pago.</p>`;
    return;
  }

  body.innerHTML = `<ul>${items.map(row).join("")}</ul>`;
  const sub = subtotal();
  const ship = shipping();
  const falta = FREE_FROM - sub;
  foot.innerHTML = `
    <div class="totals">
      <div><span>Subtotal</span><span>${price(sub)}</span></div>
      <div><span>Envío</span><span>${ship === 0 ? "Sin cargo" : price(ship) + " est."}</span></div>
      <div><span>Total</span><span>${price(sub + ship)}</span></div>
    </div>
    <p class="shipping-note">${falta > 0 ? `Te faltan ${price(falta)} para el envío sin cargo.` : "Envío sin cargo incluido."} Compra de demostración: no se cobra nada.</p>
    <a class="btn btn--solid btn--full" href="tienda.html">Ir a la tienda</a>
    <button class="btn btn--ghost btn--full" type="button" data-cart-clear style="margin-top:.5rem">Vaciar selección</button>`;
}

/* ── capa ─────────────────────────────────────────────────── */

export function openCart() {
  const drawer = $("[data-cart-drawer]");
  const scrim = $("[data-scrim]");
  if (!drawer) return;
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  scrim?.classList.add("is-open");
  lockScroll(true);
  drawer.querySelector("[data-close-cart]")?.focus({ preventScroll: true });
}

export function closeCart() {
  const drawer = $("[data-cart-drawer]");
  const scrim = $("[data-scrim]");
  if (!drawer) return;
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  scrim?.classList.remove("is-open");
  lockScroll(false);
}

export function initCart() {
  paint();

  document.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add-to-cart]");
    if (add) {
      event.preventDefault();
      addToCart(add.dataset.addToCart, 1, { open: add.dataset.openDrawer === "true" });
      return;
    }
    const open = event.target.closest("[data-open-cart]");
    if (open) {
      event.preventDefault();
      openCart();
      return;
    }
    if (event.target.closest("[data-close-cart]")) {
      closeCart();
      return;
    }
    const inc = event.target.closest("[data-cart-inc]");
    if (inc) return incQty(inc.dataset.cartInc);
    const dec = event.target.closest("[data-cart-dec]");
    if (dec) return decQty(dec.dataset.cartDec);
    const rem = event.target.closest("[data-cart-remove]");
    if (rem) return removeFromCart(rem.dataset.cartRemove);
    if (event.target.closest("[data-cart-clear]")) return clearCart();

    if (event.target.classList?.contains("scrim")) closeCart();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && $("[data-cart-drawer]")?.classList.contains("is-open")) closeCart();
  });
}
