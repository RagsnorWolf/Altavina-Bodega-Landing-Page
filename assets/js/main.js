// ALTAVIÑA — entrada única. Cada módulo se descarga sólo si su marcador
// existe en la página: el HTML de la home no paga el peso de la tienda.
// Los cuatro globales (menú, carrito, buscador, reveals) van siempre.

const q = (sel) => document.querySelector(sel);

function boot(cond, loader) {
  if (!cond) return;
  loader().catch((error) => console.error("[altavina]", error));
}

/* globales */
boot(true, () => import("./modules/nav.js").then((m) => m.initNav()));
boot(true, () => import("./modules/cart.js").then((m) => m.initCart()));
boot(true, () => import("./modules/search.js").then((m) => m.initSearch()));
boot(true, () => import("./modules/reveal.js").then((m) => m.initReveal()));
boot(true, () => import("./modules/motion.js").then((m) => m.initMotion()));
boot(true, () => import("./modules/chrome.js").then((m) => m.initChrome()));

/* piezas de portada */
boot(q("[data-descent]"), () => import("./modules/descent.js").then((m) => m.initDescent()));
boot(q("[data-hero]"), () => import("./modules/hero.js").then((m) => m.initHero()));

/* por página */
boot(q("[data-altimeter]"), () => import("./modules/altimeter.js").then((m) => m.initAltimeter()));
boot(q("[data-catalog-grid]"), () => import("./modules/catalog.js").then((m) => m.initCatalog()));
boot(q("[data-pairing-results]"), () => import("./modules/pairing.js").then((m) => m.initPairing()));
boot(q("[data-booking-panel]"), () => import("./modules/booking.js").then((m) => m.initBooking()));
boot(q("[data-shop]"), () => import("./modules/shop.js").then((m) => m.initShop()));
boot(q("[data-form]"), () => import("./modules/forms.js").then((m) => m.initForms()));
boot(q("[data-buybox]"), () => import("./modules/wine.js").then((m) => m.initWinePage()));
boot(q("[data-viewer]"), () => import("./modules/viewer.js").then((m) => m.initViewer()));
boot(q("[data-plots]"), () => import("./modules/plots.js").then((m) => m.initPlots()));
boot(q("[data-diario-grid], [data-post]"), () => import("./modules/journal.js").then((m) => m.initJournal()));
boot(q("[data-cellar-list], [data-add-cellar]"), () => import("./modules/cellar.js").then((m) => m.initCellar()));
boot(q("[data-compare-table], [data-compare-toggle]"), () =>
  import("./modules/compare.js").then((m) => m.initCompare()),
);
