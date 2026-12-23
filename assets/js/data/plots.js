// ALTAVIÑA — las ocho parcelas de la finca y su lugar en el mapa ilustrado.
// Fuente única para el mapa SVG de vinedos.html (geometría + rótulos) y para
// las pestañas. Los datos agronómicos (ha, suelo, clon, altitud) viven en wines.js.
//
// El mapa es un esquema de demostración: no está georreferenciado.

export const PLOT_MAP = {
  viewBox: "0 0 800 600",
  /* Orden narrativo: de la cota más alta a la más baja. */
  blocks: [
    {
      wineId: "gran-altavina",
      code: "P9",
      place: "La Alta",
      band: "alta",
      d: "M58 84 L246 52 L285 156 L92 188 Z",
      lx: 170,
      ly: 114,
    },
    {
      wineId: "reserva-de-familia",
      code: "P0",
      place: "El casco",
      band: "media",
      d: "M562 74 L742 100 L722 206 L548 180 Z",
      lx: 652,
      ly: 146,
    },
    {
      wineId: "piedra-negra",
      code: "P7",
      place: "Piedra Negra",
      band: "media",
      d: "M316 44 L530 62 L508 168 L322 156 Z",
      lx: 418,
      ly: 112,
    },
    {
      wineId: "cota-1180",
      code: "P1",
      place: "Cota 1180",
      band: "base",
      d: "M96 222 L288 194 L314 310 L118 334 Z",
      lx: 205,
      ly: 264,
    },
    {
      wineId: "blanco-de-altura",
      code: "P2",
      place: "Bajo el molino",
      band: "base",
      d: "M586 222 L748 240 L738 346 L592 330 Z",
      lx: 666,
      ly: 282,
    },
    {
      wineId: "altavina-malbec",
      code: "P4",
      place: "Parcela 4",
      band: "base",
      d: "M342 190 L548 202 L552 322 L354 314 Z",
      lx: 449,
      ly: 254,
    },
    {
      wineId: "rosado-de-noche",
      code: "P4N",
      place: "Bloque norte",
      band: "base",
      d: "M70 372 L266 348 L280 468 L88 490 Z",
      lx: 174,
      ly: 416,
    },
    {
      wineId: "metodo-tradicional",
      code: "P5",
      place: "El molino",
      band: "base",
      d: "M316 350 L556 358 L548 474 L310 468 Z",
      lx: 430,
      ly: 410,
    },
  ],
};

/** Tres franjas de altura para leer el mapa de un vistazo. */
export const PLOT_BANDS = [
  {
    key: "alta",
    range: "1.210 m",
    title: "La Alta",
    wines: ["gran-altavina", "cima-1210", "hormiga-negra"],
    text: "La parcela más alta de la finca. Madura entre diez y quince días más tarde, con noches frías que preservan la acidez. De su hilera superior salen Hormiga Negra, la edición limitada de 3.200 botellas, y Cima 1210, el gran vino numerado de la casa; Gran Altavina sólo en añadas excepcionales.",
  },
  {
    key: "media",
    range: "1.195–1.200 m",
    title: "Piedra y casco",
    wines: ["reserva-de-familia", "pedernal", "piedra-negra"],
    text: "Arcilla profunda y piedra superficial conviven con el acceso y el casco histórico. La madurez llega antes que en La Alta y el vino gana estructura y especias: de ahí salen el corte Piedra Negra y Pedernal, el Cabernet Franc de una sola parcela.",
  },
  {
    key: "base",
    range: "1.180 m",
    title: "La base de la finca",
    wines: ["cota-1180", "noche-alta", "blanco-de-altura", "altavina-malbec", "rosado-de-noche", "metodo-tradicional"],
    text: "Cinco etiquetas comparten cota: calcáreo, canto rodado y bolsones de arcilla. La misma altura, distintos suelos y exposiciones; por eso ningún vino sabe al de al lado.",
  },
];
