// ALTAVIÑA — navegación: menú overlay, foco atrapado, año del pie.

import { $, $$, lockScroll, trapFocus } from "./ui.js";

let lastFocus = null;

function menu() {
  return $("[data-menu]");
}

export function openMenu() {
  const el = menu();
  if (!el) return;
  lastFocus = document.activeElement;
  el.classList.add("is-open");
  el.setAttribute("aria-hidden", "false");
  $("[data-menu-open]")?.setAttribute("aria-expanded", "true");
  document.body.classList.add("menu-open");
  lockScroll(true);
  (el.querySelector(".menu__list a") ?? el).focus({ preventScroll: true });
}

export function closeMenu() {
  const el = menu();
  if (!el) return;
  el.classList.remove("is-open");
  el.setAttribute("aria-hidden", "true");
  $("[data-menu-open]")?.setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");
  if (!document.querySelector("[data-cart-drawer].is-open")) lockScroll(false);
  lastFocus?.focus?.({ preventScroll: true });
}

export function initNav() {
  $$("[data-year]").forEach((el) => (el.textContent = String(new Date().getFullYear())));

  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-menu-open]")) {
      event.preventDefault();
      openMenu();
      return;
    }
    if (event.target.closest("[data-menu-close]")) {
      event.preventDefault();
      closeMenu();
      return;
    }
    const inside = event.target.closest("[data-menu]");
    if (inside && event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    const el = menu();
    if (!el?.classList.contains("is-open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
    } else if (event.key === "Tab") {
      trapFocus(el, event);
    }
  });
}
