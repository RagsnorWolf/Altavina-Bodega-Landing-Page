// ALTAVIÑA — experiencias de visita. Datos de demostración.
// Reglas de disponibilidad reales: lunes cerrado, cupo por franja, cantidad máxima por reserva.

export const EXPERIENCES = [
  {
    id: "esencia",
    name: "Degustación Esencia",
    duration: 60,
    price: 28000,
    capacity: 12,
    maxParty: 6,
    days: [2, 3, 4, 5, 6], // martes a sábado
    slots: ["11:00", "13:00", "16:00"],
    summary: "Cuatro vinos de la casa guiados por nuestro equipo, con pan de masa madre y aceite de oliva del valle.",
    includes: ["4 vinos", "Pan y aceite del valle", "Agua y copa de agua", "60 minutos"],
    note: "Sin recorrido por bodega. Ideal para una primera visita.",
  },
  {
    id: "altura",
    name: "Cata de Altura",
    duration: 90,
    price: 42000,
    capacity: 10,
    maxParty: 6,
    days: [2, 3, 4, 5, 6],
    slots: ["11:00", "16:00"],
    summary: "Vertical de Cota 1180 y Gran Altavina, con explicación de suelo, altitud y crianza a cargo del sommelier.",
    includes: ["6 vinos", "Tabla de quesos", "Recorrido por sala de barricas", "90 minutos"],
    note: "Incluye una copa de la añada en barrica cuando el calendario lo permite.",
  },
  {
    id: "almuerzo",
    name: "Almuerzo entre viñedos",
    duration: 150,
    price: 86000,
    capacity: 8,
    maxParty: 6,
    days: [3, 4, 5, 6],
    slots: ["12:30"],
    summary: "Mesa larga bajo los álamos, cocina de fuego y cuatro tiempos maridados con vinos de parcela.",
    includes: ["4 pasos de cocina", "Maridaje de 5 vinos", "Recorrido por viñedo", "150 minutos"],
    note: "Menú de temporada. Avisar restricciones alimentarias al reservar.",
  },
  {
    id: "cosecha",
    name: "Cosecha con el enólogo",
    duration: 180,
    price: 95000,
    capacity: 6,
    maxParty: 4,
    days: [3, 4, 5, 6], // miércoles a sábado, solo marzo-abril
    slots: ["08:00"],
    summary: "Cosecha manual a la mañana temprano, almuerzo de campo y seguimiento de la uva hasta el tanque.",
    includes: ["Cosecha manual", "Desayuno y almuerzo de campo", "Kit de cosecha", "180 minutos"],
    note: "Solo se ofrece durante la vendimia: marzo y abril.",
    months: [2, 3], // 0-index: marzo, abril
  },
];

export const getExperience = (id) => EXPERIENCES.find((e) => e.id === id);

export const priceFmt = (value) =>
  "$" + new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(value);
