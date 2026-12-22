// ALTAVIÑA — almacenamiento local versionado. Nada sale del dispositivo.

export function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* sin almacenamiento: la demo sigue funcionando en memoria */
  }
}

export const KEYS = {
  cart: "altavina.cart.v1",
  cellar: "altavina.cellar.v1",
  compare: "altavina.compare.v1",
  booking: "altavina.bookings.v1",
  order: "altavina.order.v1",
  forms: "altavina.forms.v1",
};
