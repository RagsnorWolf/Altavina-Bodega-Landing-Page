// ALTAVIÑA — revelado al entrar. IntersectionObserver, sin dependencias.

import { $$ } from "./ui.js";

export function initReveal() {
  const targets = $$("[data-reveal], [data-rule], [data-seal]");
  if (!targets.length) return;

  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    targets.forEach((el) => el.classList.add("is-in"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
  );

  targets.forEach((el) => io.observe(el));
}
