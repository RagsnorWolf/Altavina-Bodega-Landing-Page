// ALTAVIÑA — ficha de vino: cantidad, compra, cava y comparador.
// La cava y el comparador se enganchan por delegación en sus propios módulos.

import { $ } from "./ui.js";
import { addToCart } from "./cart.js";

export function initWinePage() {
  const buybox = $("[data-buybox]");
  if (!buybox) return;

  const qtyOut = buybox.querySelector("[data-wq]");
  const id = buybox.dataset.buybox;
  const max = Number(buybox.dataset.stock) || 12;
  let qty = 1;

  const paint = () => {
    if (qtyOut) qtyOut.textContent = String(qty);
  };
  paint();

  buybox.addEventListener("click", (event) => {
    if (event.target.closest("[data-wq-inc]")) {
      qty = Math.min(max, qty + 1);
      paint();
      return;
    }
    if (event.target.closest("[data-wq-dec]")) {
      qty = Math.max(1, qty - 1);
      paint();
      return;
    }
    if (event.target.closest("[data-wine-add]")) {
      addToCart(id, qty, { open: true });
    }
  });

  const low = $("[data-stock-note]");
  if (low) {
    low.textContent =
      max <= 48 ? `Quedan ${max} botellas en esta demostración` : `${max} botellas disponibles en esta demostración`;
  }
}
