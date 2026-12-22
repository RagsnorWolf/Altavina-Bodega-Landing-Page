// ALTAVIÑA — tienda. Carrito real en el dispositivo, checkout de demostración
// con validación, envío por provincia y código de pedido.

import { getCart, onCartChange, setQty, removeFromCart, subtotal, cartCount, clearCart } from "./cart.js";
import { bottleImg, price, TYPE_LABEL } from "../data/wines.js";
import { SHIPPING, PROVINCES, money } from "../data/site.js";
import { $, escapeHtml, toast, code } from "./ui.js";
import { read, write, KEYS } from "./store.js";

let confirmed = false;

function shippingFor(province) {
  if (!province) return null;
  if (subtotal() >= 120000) return 0;
  return SHIPPING[province] ?? SHIPPING.Otra;
}

function line(it) {
  const { wine, qty } = it;
  return `<div class="cart-line">
    <div class="cart-line__name">
      <span class="cart-line__thumb">${bottleImg(wine)}</span>
      <span>
        <a class="cart-line__title" href="vino-${wine.id}.html">${escapeHtml(wine.name)}</a>
        <span class="cart-line__meta">${wine.vintage} · ${escapeHtml(TYPE_LABEL[wine.type])} · ${wine.format}</span>
      </span>
    </div>
    <span class="cart-line__price">${price(wine.price)}</span>
    <div class="qty" role="group" aria-label="Cantidad de ${escapeHtml(wine.name)}">
      <button type="button" data-shop-dec="${wine.id}" aria-label="Quitar una botella">−</button>
      <output>${qty}</output>
      <button type="button" data-shop-inc="${wine.id}" aria-label="Agregar una botella">+</button>
    </div>
    <span class="cart-line__sub">${price(wine.price * qty)}</span>
    <button class="cart-remove cart-line__remove" type="button" data-shop-remove="${wine.id}">Quitar</button>
  </div>`;
}

function paint() {
  const host = $("[data-shop-lines]");
  if (!host || confirmed) return;

  const items = getCart();
  const empty = $("[data-shop-empty]");
  const filled = $("[data-shop-filled]");
  const aside = $("[data-shop-aside]");

  if (!items.length) {
    if (empty) empty.hidden = false;
    if (filled) filled.hidden = true;
    if (aside) aside.hidden = true;
    return;
  }
  if (empty) empty.hidden = true;
  if (filled) filled.hidden = false;
  if (aside) aside.hidden = false;

  host.innerHTML = items.map(line).join("");

  const province = $("[data-ship-province]")?.value ?? "";
  const ship = shippingFor(province);
  const sub = subtotal();
  const total = sub + (ship ?? 0);
  const summary = $("[data-shop-summary]");
  if (summary) {
    summary.innerHTML = `<div class="totals">
      <div><span>${cartCount()} botella${cartCount() === 1 ? "" : "s"}</span><span>${price(sub)}</span></div>
      <div><span>Envío${province ? " a " + escapeHtml(province) : ""}</span><span>${ship === null ? "Elegí provincia" : ship === 0 ? "Sin cargo" : money(ship)}</span></div>
      <div><span>Total</span><span>${price(total)}</span></div>
    </div>
    <p class="shipping-note">${sub >= 120000 ? "Envío sin cargo incluido." : `Sin cargo desde $120.000. Te faltan ${price(120000 - sub)}.`} Pedido de demostración: no se procesa ningún pago.</p>`;
  }
}

function validate() {
  const checks = [
    ["[data-field-name]", (v) => v.trim().length >= 3, "Ingresá nombre y apellido."],
    ["[data-field-email]", (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), "Revisá el email."],
    ["[data-field-phone]", (v) => v.replace(/\D/g, "").length >= 8, "Ingresá un teléfono válido."],
    ["[data-field-address]", (v) => v.trim().length >= 6, "Calle, número y piso si corresponde."],
    ["[data-field-city]", (v) => v.trim().length >= 2, "Ingresá la ciudad."],
    ["[data-field-province]", (v) => Boolean(v), "Elegí una provincia."],
    ["[data-field-cp]", (v) => v.replace(/\D/g, "").length >= 4, "Código postal inválido."],
  ];
  let ok = true;
  for (const [sel, test, msg] of checks) {
    const el = $(sel);
    if (!el) continue;
    const wrap = el.closest(".field");
    const err = wrap?.querySelector(".field__error");
    const good = test(el.value);
    el.setAttribute("aria-invalid", good ? "false" : "true");
    if (err) err.textContent = good ? "" : msg;
    if (!good) ok = false;
  }
  const terms = $("[data-field-terms]");
  const termsErr = $("[data-terms-error]");
  if (terms && !terms.checked) {
    ok = false;
    if (termsErr) termsErr.textContent = "Necesitamos tu autorización para registrar el pedido.";
  } else if (termsErr) termsErr.textContent = "";
  return ok;
}

function placeOrder() {
  const items = getCart();
  if (!items.length) {
    toast("El carrito está vacío");
    return;
  }
  if (!validate()) {
    toast("Revisá los datos marcados");
    return;
  }
  const province = $("[data-field-province]").value;
  const ship = shippingFor(province) ?? 0;
  const order = {
    code: code("AV", "pedido"),
    items: items.map((it) => ({ id: it.wine.id, name: it.wine.name, qty: it.qty, price: it.wine.price })),
    subtotal: subtotal(),
    shipping: ship,
    total: subtotal() + ship,
    customer: {
      name: $("[data-field-name]").value.trim(),
      email: $("[data-field-email]").value.trim(),
      phone: $("[data-field-phone]").value.trim(),
      address: $("[data-field-address]").value.trim(),
      city: $("[data-field-city]").value.trim(),
      province,
      cp: $("[data-field-cp]").value.trim(),
      notes: $("[data-field-notes]")?.value.trim() ?? "",
    },
    at: new Date().toISOString(),
    demo: true,
  };
  write(KEYS.order, order);

  confirmed = true;
  const form = $("[data-checkout]");
  const result = $("[data-order-result]");
  const empty = $("[data-shop-empty]");
  const filled = $("[data-shop-filled]");
  const aside = $("[data-shop-aside]");
  if (empty) empty.hidden = true;
  if (filled) filled.hidden = true;
  if (aside) aside.hidden = true;
  if (form) form.hidden = true;

  clearCart(true);
  document.querySelector(".shop")?.classList.add("is-done");
  if (result) {
    result.hidden = false;
    result.innerHTML = `<div class="confirm-card">
      <p class="eyebrow eyebrow--accent">Pedido de demostración</p>
      <h2 class="serif" style="font-size:var(--step-3)">Pedido registrado.</h2>
      <p class="confirm-card__code">${order.code}</p>
      <div class="spec" style="border-top:0">
        ${order.items.map((it) => `<dt>${escapeHtml(it.name)} × ${it.qty}</dt><dd>${price(it.price * it.qty)}</dd>`).join("")}
        <dt>Envío</dt><dd>${order.shipping === 0 ? "Sin cargo" : money(order.shipping)}</dd>
        <dt>Total</dt><dd>${price(order.total)}</dd>
      </div>
      <p class="soft">${escapeHtml(order.customer.name)} · ${escapeHtml(order.customer.address)}, ${escapeHtml(order.customer.city)}, ${escapeHtml(order.customer.province)} · CP ${escapeHtml(order.customer.cp)}</p>
      <p class="small muted">No se cobró nada ni se envió ningún correo. El pedido quedó guardado en este dispositivo. En producción, este paso se conecta a una pasarela de pago y a stock real.</p>
      <div class="cluster"><a class="btn" href="vinos.html">Seguir eligiendo</a><a class="btn btn--ghost" href="legal.html">Cómo se borran los datos</a></div>
    </div>`;
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  toast("Pedido de demostración generado");
}

export function initShop() {
  if (!$("[data-shop]")) return;

  paint();
  onCartChange(paint);

  document.addEventListener("click", (event) => {
    const inc = event.target.closest("[data-shop-inc]");
    if (inc) {
      const it = getCart().find((x) => x.wine.id === inc.dataset.shopInc);
      if (it) setQty(it.wine.id, it.qty + 1);
      return;
    }
    const dec = event.target.closest("[data-shop-dec]");
    if (dec) {
      const it = getCart().find((x) => x.wine.id === dec.dataset.shopDec);
      if (it) setQty(it.wine.id, it.qty - 1);
      return;
    }
    const rem = event.target.closest("[data-shop-remove]");
    if (rem) removeFromCart(rem.dataset.shopRemove);
  });

  $("[data-ship-province]")?.addEventListener("change", paint);

  $("[data-checkout]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    placeOrder();
  });
}
