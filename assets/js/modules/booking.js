// ALTAVIÑA — reservas. Wizard de tres pasos con cupo real descontado por
// franja y guardado en el dispositivo. Código + archivo .ics al confirmar.

import { EXPERIENCES, getExperience } from "../data/experiences.js";
import { read, write, KEYS } from "./store.js";
import { $, $$, escapeHtml, toast, code, formatDate } from "./ui.js";

const MAX_DAYS = 90;
const money = (v) => "$" + new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(v);

let state = {
  exp: null,
  date: null,
  slot: null,
  party: 2,
  month: null,
  step: 1,
};

let bookings = read(KEYS.booking, []);
if (!Array.isArray(bookings)) bookings = [];

const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

const parseISO = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

function firstAvailable() {
  return addDays(today(), 1);
}

function lastAvailable() {
  return addDays(today(), MAX_DAYS);
}

function used(expId, date, slot) {
  return bookings
    .filter((b) => b.exp === expId && b.date === date && b.slot === slot)
    .reduce((n, b) => n + (Number(b.party) || 0), 0);
}

function daysOpen(exp, date) {
  if (date < firstAvailable() || date > lastAvailable()) return false;
  if (!exp.days.includes(date.getDay())) return false;
  if (exp.months && !exp.months.includes(date.getMonth())) return false;
  return true;
}

function available(exp, dateISO, slot) {
  return exp.capacity - used(exp.id, dateISO, slot) > 0;
}

/* ── pasos ────────────────────────────────────────────────── */

function setStep(n) {
  state.step = n;
  $$("[data-bstep]").forEach((el) => el.classList.toggle("is-active", Number(el.dataset.bstep) === n));
  $$("[data-bprogress]").forEach((el, i) => el.classList.toggle("is-active", i < n));
  const next = $("[data-bnext]");
  const back = $("[data-bback]");
  const submit = $("[data-bsubmit]");
  if (next) next.hidden = n === 3;
  if (back) back.hidden = n === 1;
  if (submit) submit.hidden = n !== 3;
  const panel = $("[data-booking]");
  panel?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function summaryHtml() {
  if (!state.exp) return "";
  const total = state.exp.price * state.party;
  return `<div class="booking__summary">
    <div><span>Experiencia</span><strong>${escapeHtml(state.exp.name)}</strong></div>
    <div><span>Fecha</span><strong>${state.date ? escapeHtml(formatDate(state.date)) : "Sin elegir"}</strong></div>
    <div><span>Horario</span><strong>${state.slot ?? "Sin elegir"}</strong></div>
    <div><span>Personas</span><strong>${state.party}</strong></div>
    <div><span>Total</span><strong>${money(total)}</strong></div>
  </div>`;
}

/* ── calendario ───────────────────────────────────────────── */

function renderCalendar() {
  const host = $("[data-calendar]");
  if (!host || !state.exp) return;
  if (!state.month) state.month = new Date(firstAvailable().getFullYear(), firstAvailable().getMonth(), 1);

  const month = state.month;
  const label = month.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
  const monthLabel = $("[data-cal-month]");
  if (monthLabel) monthLabel.textContent = label.charAt(0).toUpperCase() + label.slice(1);

  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const min = firstAvailable();
  const max = lastAvailable();

  let html = ["L", "M", "M", "J", "V", "S", "D"].map((d) => `<span class="cal__head">${d}</span>`).join("");
  for (let i = 0; i < offset; i++) html += `<span class="cal__day is-empty" aria-hidden="true"></span>`;

  for (let d = 1; d <= total; d++) {
    const date = new Date(month.getFullYear(), month.getMonth(), d);
    const key = iso(date);
    const open = daysOpen(state.exp, date);
    const slotFree = open && state.exp.slots.some((s) => available(state.exp, key, s));
    const disabled = !slotFree;
    const pressed = state.date === key;
    html += `<button class="cal__day" type="button" data-cal-day="${key}" ${disabled ? "disabled" : ""} aria-pressed="${pressed}" aria-label="${escapeHtml(formatDate(key))}${disabled ? " · sin cupo" : ""}">${d}</button>`;
  }

  host.innerHTML = html;
  const prev = $("[data-cal-prev]");
  const next = $("[data-cal-next]");
  if (prev) prev.disabled = month.getFullYear() === min.getFullYear() && month.getMonth() <= min.getMonth();
  if (next) next.disabled = month.getFullYear() === max.getFullYear() && month.getMonth() >= max.getMonth();
}

function renderSlots() {
  const host = $("[data-slots]");
  if (!host || !state.exp || !state.date) {
    if (host) host.innerHTML = "";
    return;
  }
  host.innerHTML = state.exp.slots
    .map((slot) => {
      const left = state.exp.capacity - used(state.exp.id, state.date, slot);
      return `<button class="slot" type="button" data-slot="${slot}" ${left <= 0 ? "disabled" : ""} aria-pressed="${state.slot === slot}">
        ${slot}<span style="opacity:.6"> · ${left > 0 ? left + " lug." : "sin cupo"}</span>
      </button>`;
    })
    .join("");
}

function renderParties() {
  const select = $("[data-party]");
  if (!select || !state.exp) return;
  const max = state.exp.maxParty;
  select.innerHTML = Array.from({ length: max }, (_, i) => i + 1)
    .map((n) => `<option value="${n}" ${n === state.party ? "selected" : ""}>${n} ${n === 1 ? "persona" : "personas"}</option>`)
    .join("");
  if (state.party > max) state.party = max;
}

function renderSummary() {
  $$("[data-bsummary]").forEach((el) => (el.innerHTML = summaryHtml()));
}

function renderChoice() {
  const host = $("[data-choice-list]");
  if (!host) return;
  host.innerHTML = EXPERIENCES.map(
    (e) => `<button class="choice" type="button" data-exp="${e.id}" aria-pressed="${state.exp?.id === e.id}">
      <span>
        <span class="choice__name">${escapeHtml(e.name)}</span>
        <span class="choice__meta">${e.duration} min · cupo ${e.capacity} · ${e.includes[0]}</span>
      </span>
      <span class="choice__price">${money(e.price)}<br><span class="choice__meta">por persona</span></span>
    </button>`
  ).join("");
}

/* ── confirmación ─────────────────────────────────────────── */

function ics(b) {
  const exp = getExperience(b.exp);
  const [y, m, d] = b.date.split("-");
  const [hh, mm] = b.slot.split(":");
  const start = `${y}${m}${d}T${hh}${mm}00`;
  const endDate = new Date(`${b.date}T${b.slot}:00`);
  endDate.setMinutes(endDate.getMinutes() + (exp?.duration ?? 60));
  const pad = (n) => String(n).padStart(2, "0");
  const end = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(
    endDate.getHours()
  )}${pad(endDate.getMinutes())}00`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Altavina//Reservas demo//ES",
    "BEGIN:VEVENT",
    `UID:${b.code}@altavina.example`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${exp?.name ?? "Visita Altavina"} — Altavina (demo)`,
    "LOCATION:Ruta 92 km 12,5, Los Chacayes, Valle de Uco, Mendoza",
    `DESCRIPTION:Reserva de demostración ${b.code}. ${b.party} persona(s). No es una reserva real.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function showConfirm(b) {
  const exp = getExperience(b.exp);
  const panel = $("[data-booking-panel]");
  const confirm = $("[data-booking-confirm]");
  if (!panel || !confirm) return;
  panel.hidden = true;
  confirm.hidden = false;
  const data = new Blob([ics(b)], { type: "text/calendar" });
  const url = URL.createObjectURL(data);
  confirm.innerHTML = `<div class="confirm-card">
    <p class="eyebrow eyebrow--accent">Reserva registrada · demostración</p>
    <h2 class="serif" style="font-size:var(--step-3)">Te esperamos en Los Chacayes.</h2>
    <p class="soft">${escapeHtml(exp.name)} · ${escapeHtml(formatDate(b.date))} · ${b.slot} h · ${b.party} ${b.party === 1 ? "persona" : "personas"}</p>
    <p class="confirm-card__code">${b.code}</p>
    <p class="small muted">Guardá el código. Todo queda en este dispositivo: no se envía ningún correo ni se cobra nada.</p>
    <div class="cluster">
      <a class="btn btn--solid" href="${url}" download="altavina-${b.code}.ics">Descargar calendario (.ics)</a>
      <button class="btn btn--ghost" type="button" data-booking-again>Hacer otra reserva</button>
    </div>
  </div>`;
}

/* ── validación ───────────────────────────────────────────── */

function validateStep3() {
  const fields = {
    name: $("[data-field-name]"),
    email: $("[data-field-email]"),
    phone: $("[data-field-phone]"),
  };
  let ok = true;
  const set = (el, msg) => {
    const wrap = el.closest(".field");
    const err = wrap?.querySelector(".field__error");
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    if (err) err.textContent = msg;
    if (msg) ok = false;
  };
  set(fields.name, fields.name.value.trim().length < 3 ? "Ingresá tu nombre completo." : "");
  set(fields.email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.value.trim()) ? "" : "Revisá el email.");
  set(fields.phone, fields.phone.value.replace(/\D/g, "").length < 8 ? "Ingresá un teléfono con código de área." : "");

  const terms = $("[data-field-terms]");
  const termsErr = $("[data-terms-error]");
  if (!terms.checked) {
    ok = false;
    termsErr.textContent = "Necesitamos tu autorización para guardar la reserva.";
  } else {
    termsErr.textContent = "";
  }
  return ok;
}

/* ── init ─────────────────────────────────────────────────── */

export function initBooking() {
  const root = $("[data-booking]");
  if (!root) return;

  renderChoice();

  document.addEventListener("click", (event) => {
    const expBtn = event.target.closest("[data-exp]");
    if (expBtn) {
      state.exp = getExperience(expBtn.dataset.exp);
      state.date = null;
      state.slot = null;
      state.party = Math.min(2, state.exp.maxParty);
      state.month = new Date(firstAvailable().getFullYear(), firstAvailable().getMonth(), 1);
      renderChoice();
      renderParties();
      renderCalendar();
      renderSlots();
      renderSummary();
      return;
    }

    if (event.target.closest("[data-bnext]")) {
      if (state.step === 1) {
        if (!state.exp) {
          toast("Elegí una experiencia para seguir");
          return;
        }
        setStep(2);
        renderCalendar();
      } else if (state.step === 2) {
        if (!state.date || !state.slot) {
          toast("Elegí fecha y horario");
          return;
        }
        renderParties();
        renderSummary();
        setStep(3);
      }
      return;
    }

    if (event.target.closest("[data-bback]")) {
      setStep(Math.max(1, state.step - 1));
      return;
    }

    const day = event.target.closest("[data-cal-day]");
    if (day && !day.disabled) {
      state.date = day.dataset.calDay;
      state.slot = null;
      renderCalendar();
      renderSlots();
      renderSummary();
      return;
    }

    const slot = event.target.closest("[data-slot]");
    if (slot && !slot.disabled) {
      state.slot = slot.dataset.slot;
      renderSlots();
      renderSummary();
      const max = Math.min(state.exp.maxParty, state.exp.capacity - used(state.exp.id, state.date, state.slot));
      if (state.party > max) state.party = Math.max(1, max);
      renderParties();
      renderSummary();
      return;
    }

    if (event.target.closest("[data-cal-prev]") && state.month) {
      state.month = new Date(state.month.getFullYear(), state.month.getMonth() - 1, 1);
      renderCalendar();
      return;
    }
    if (event.target.closest("[data-cal-next]") && state.month) {
      state.month = new Date(state.month.getFullYear(), state.month.getMonth() + 1, 1);
      renderCalendar();
      return;
    }

    if (event.target.closest("[data-booking-again]")) {
      state = { exp: null, date: null, slot: null, party: 2, month: null, step: 1 };
      const panel = $("[data-booking-panel]");
      const confirm = $("[data-booking-confirm]");
      if (panel) panel.hidden = false;
      if (confirm) confirm.hidden = true;
      renderChoice();
      renderSummary();
      setStep(1);
      return;
    }
  });

  document.addEventListener("change", (event) => {
    if (event.target.matches("[data-party]")) {
      state.party = Number(event.target.value);
      renderSummary();
    }
  });

  root.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateStep3()) {
      toast("Revisá los datos marcados");
      return;
    }
    if (!state.exp || !state.date || !state.slot) {
      toast("Falta elegir experiencia, fecha u hora");
      setStep(2);
      return;
    }
    const b = {
      code: code("AV", state.exp.id + state.date + state.slot),
      exp: state.exp.id,
      date: state.date,
      slot: state.slot,
      party: state.party,
      name: $("[data-field-name]").value.trim(),
      email: $("[data-field-email]").value.trim(),
      phone: $("[data-field-phone]").value.trim(),
      notes: $("[data-field-notes]").value.trim(),
      at: new Date().toISOString(),
      demo: true,
    };
    bookings.push(b);
    write(KEYS.booking, bookings);
    showConfirm(b);
    toast("Reserva de demostración registrada");
  });
}
