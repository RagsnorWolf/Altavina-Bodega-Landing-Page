// ALTAVIÑA — formularios de contacto y club. Validan, guardan en el
// dispositivo y confirman. Nada se envía a un servidor.

import { read, write, KEYS } from "./store.js";
import { $, toast } from "./ui.js";

function submissions() {
  const list = read(KEYS.forms, []);
  return Array.isArray(list) ? list : [];
}

function fieldError(el) {
  const wrap = el.closest(".field");
  return wrap?.querySelector(".field__error") ?? null;
}

function validate(form) {
  let ok = true;
  form.querySelectorAll("input[required], select[required], textarea[required]").forEach((el) => {
    let msg = "";
    const val = el.type === "checkbox" ? el.checked : el.value.trim();
    if (!val) msg = el.type === "checkbox" ? "Necesitamos tu autorización." : "Este campo es obligatorio.";
    else if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(val))) msg = "Revisá el email.";
    else if (el.type === "tel" && String(val).replace(/\D/g, "").length < 8) msg = "Ingresá un teléfono válido.";
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    const err = fieldError(el);
    if (err) {
      err.textContent = msg;
      err.hidden = !msg;
    }
    if (msg) ok = false;
  });
  return ok;
}

function success(form) {
  const status = form.querySelector("[data-form-status]") ?? $(`[data-form-status="${form.dataset.form}"]`);
  const isClub = form.dataset.form === "club";
  if (status) {
    status.hidden = false;
    status.innerHTML = isClub
      ? `<b>Solicitud guardada.</b> Quedó registrada en este dispositivo con el nivel elegido. Las altas se confirman al inicio del próximo trimestre (demostración).`
      : `<b>Mensaje guardado.</b> Quedó registrado en este dispositivo. Para una respuesta real, escribinos por WhatsApp: es una demostración.`;
  }
  toast("Formulario de demostración guardado");
}

export function initForms() {
  document.querySelectorAll("[data-form]").forEach((form) => {
    form.noValidate = true;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!validate(form)) {
        toast("Revisá los campos marcados");
        return;
      }
      const data = Object.fromEntries(new FormData(form).entries());
      const list = submissions();
      list.unshift({ form: form.dataset.form, data, at: new Date().toISOString(), demo: true });
      write(KEYS.forms, list.slice(0, 25));
      success(form);
      form.reset();
      form.querySelectorAll("[aria-invalid]").forEach((el) => el.setAttribute("aria-invalid", "false"));
      form.querySelectorAll(".field__error").forEach((el) => {
        el.textContent = "";
        el.hidden = true;
      });
      if (form.dataset.form === "club") {
        const chosen = $("[data-chosen-tier]");
        if (chosen) chosen.textContent = "Elegí un nivel";
      }
    });
  });

  // Club: el nivel elegido se refleja en el resumen y en el selector del formulario.
  document.querySelectorAll('input[name="tier"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      const chosen = $("[data-chosen-tier]");
      const label = radio.dataset.tierLabel ?? radio.value;
      if (chosen) chosen.textContent = label;
      const select = $("[data-tier-select]");
      if (select) select.value = radio.value;
    });
  });

  $("[data-tier-select]")?.addEventListener("change", (event) => {
    const radio = document.querySelector(`input[name="tier"][value="${event.target.value}"]`);
    if (radio) radio.checked = true;
    const chosen = $("[data-chosen-tier]");
    if (chosen) chosen.textContent = radio?.dataset.tierLabel ?? "Elegí un nivel";
  });

  // Legal: borrar datos del dispositivo.
  document.querySelector("[data-wipe]")?.addEventListener("click", () => {
    const keys = [KEYS.cart, KEYS.cellar, KEYS.compare, KEYS.booking, KEYS.order, KEYS.forms];
    keys.forEach((k) => localStorage.removeItem(k));
    const status = $("[data-wipe-status]");
    if (status) status.textContent = "Datos borrados. Recargá la página para ver el estado limpio.";
    toast("Datos guardados borrados");
  });

  // Contadores de la propia página (pedidos y solicitudes guardadas).
  const count = $("[data-stored-count]");
  if (count) {
    const list = submissions();
    count.textContent = String(list.length);
  }
}
