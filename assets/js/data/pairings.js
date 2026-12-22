// ALTAVIÑA — datos de maridaje. Perfiles de plato + reglas de puntuación.
// El motor no adivina: cada plato declara peso, grasa, sal, dulzor, picante y
// humo; cada vino aporta cuerpo, acidez, tanino, fruta, madera y final. El
// resultado se explica con la regla que más sumó.

export const DISH_GROUPS = [
  { id: "carne", label: "Carnes" },
  { id: "pescado", label: "Pescado y mar" },
  { id: "verdura", label: "Verduras y masa" },
  { id: "queso", label: "Quesos" },
  { id: "postre", label: "Postre" },
];

/**
 * peso    1–5  contundencia del plato
 * grasa   0–5  materia grasa
 * sal     0–5
 * dulzor  0–5
 * picante 0–5
 * humo    0–5
 */
export const DISHES = [
  { id: "ojo-de-bife", name: "Ojo de bife al carbón", group: "carne", peso: 5, grasa: 4, sal: 2, dulzor: 0, picante: 0, humo: 4 },
  { id: "cordero", name: "Cordero patagónico", group: "carne", peso: 5, grasa: 4, sal: 3, dulzor: 0, picante: 0, humo: 2 },
  { id: "osobuco", name: "Osobuco al horno", group: "carne", peso: 4, grasa: 4, sal: 2, dulzor: 1, picante: 0, humo: 1 },
  { id: "bondiola", name: "Bondiola braseada", group: "carne", peso: 4, grasa: 4, sal: 2, dulzor: 2, picante: 0, humo: 2 },
  { id: "cerdo-laqueado", name: "Cerdo laqueado", group: "carne", peso: 4, grasa: 3, sal: 2, dulzor: 4, picante: 0, humo: 1 },
  { id: "asado", name: "Asado de tira", group: "carne", peso: 4, grasa: 4, sal: 3, dulzor: 0, picante: 0, humo: 3 },
  { id: "ostras", name: "Ostras", group: "pescado", peso: 2, grasa: 1, sal: 5, dulzor: 0, picante: 0, humo: 0 },
  { id: "pescado-rio", name: "Pescado de río", group: "pescado", peso: 3, grasa: 2, sal: 1, dulzor: 0, picante: 0, humo: 1 },
  { id: "fritos-mar", name: "Fritos de mar", group: "pescado", peso: 3, grasa: 4, sal: 3, dulzor: 0, picante: 0, humo: 0 },
  { id: "mariscos", name: "Mariscos al vapor", group: "pescado", peso: 2, grasa: 1, sal: 4, dulzor: 0, picante: 0, humo: 0 },
  { id: "risotto", name: "Risotto de hongos", group: "verdura", peso: 3, grasa: 3, sal: 2, dulzor: 0, picante: 0, humo: 0 },
  { id: "picada", name: "Picada de campo", group: "verdura", peso: 3, grasa: 4, sal: 4, dulzor: 0, picante: 1, humo: 1 },
  { id: "empanadas", name: "Empanadas de carne", group: "verdura", peso: 3, grasa: 3, sal: 2, dulzor: 0, picante: 1, humo: 1 },
  { id: "quesos-semiduros", name: "Quesos semiduros", group: "queso", peso: 3, grasa: 4, sal: 3, dulzor: 0, picante: 0, humo: 0 },
  { id: "quesos-azules", name: "Quesos azules", group: "queso", peso: 3, grasa: 4, sal: 4, dulzor: 0, picante: 0, humo: 0 },
  { id: "quesos-curados", name: "Quesos curados", group: "queso", peso: 4, grasa: 5, sal: 3, dulzor: 0, picante: 0, humo: 1 },
  { id: "chocolate", name: "Chocolate amargo 70 %", group: "postre", peso: 3, grasa: 2, sal: 0, dulzor: 5, picante: 0, humo: 0 },
];

export const getDish = (id) => DISHES.find((d) => d.id === id);

/** Ajuste por tipo de vino y familia de plato. */
const TYPE_FIT = {
  tinto: { carne: 1.4, queso: 1.0, verdura: 0.4, pescado: -1.6, postre: -0.8 },
  blanco: { carne: -1.4, queso: 0.6, verdura: 1.2, pescado: 1.6, postre: -0.4 },
  rosado: { carne: 0.2, queso: 0.4, verdura: 1.0, pescado: 1.0, postre: 0.2 },
  espumante: { carne: -0.6, queso: 0.6, verdura: 0.8, pescado: 1.4, postre: 0.8 },
};

/**
 * Puntúa un vino contra un plato. Devuelve 0–100 y la regla dominante con su
 * frase. Las reglas son explícitas para poder explicar el resultado.
 */
export function scorePairing(wine, dish) {
  const s = wine.structure;
  const rules = [];

  const body = 5 - Math.abs(s.cuerpo - dish.peso) * 1.15;
  rules.push({ key: "peso", v: body * 2.1, text: `Cuerpo ${s.cuerpo}/5 para un plato de peso ${dish.peso}/5.` });

  const fat = ((s.acidez + s.tanino) / 2) * (dish.grasa / 5);
  if (dish.grasa >= 2) rules.push({ key: "grasa", v: fat * 3.0, text: `Acidez ${s.acidez} y tanino ${s.tanino} cortan la grasa del plato.` });

  const salt = s.acidez * (dish.sal / 5);
  if (dish.sal >= 3) rules.push({ key: "sal", v: salt * 2.6, text: `La acidez ${s.acidez} limpia la sal entre bocados.` });

  const sweet = s.fruta * (dish.dulzor / 5);
  if (dish.dulzor >= 2) rules.push({ key: "dulzor", v: sweet * 2.4, text: `Fruta ${s.fruta}/5 y acidez ${s.acidez} sostienen el dulzor sin empalagar.` });

  const smoke = s.madera * (dish.humo / 5);
  if (dish.humo >= 2) rules.push({ key: "humo", v: smoke * 2.2, text: `La madera ${s.madera}/5 acompaña el ahumado en vez de taparlo.` });

  if (dish.picante >= 1) {
    const spice = s.acidez * 1.4 - s.tanino * 0.8 - s.madera * 0.5;
    rules.push({ key: "picante", v: spice * 2.2, text: `La acidez ${s.acidez} aguanta el picante; el tanino alto lo subrayaría.` });
  }

  const fit = (TYPE_FIT[wine.type]?.[dish.group] ?? 0) * 2.2;
  rules.push({ key: "tipo", v: fit, text: `${wine.type === "tinto" ? "Un tinto" : wine.type === "blanco" ? "Un blanco" : wine.type === "rosado" ? "Un rosado" : "Un espumante"} para ${dish.group === "pescado" ? "pescado y mar" : dish.group === "carne" ? "carne" : dish.group === "queso" ? "queso" : dish.group === "postre" ? "postre" : "verduras"}.` });

  const raw = rules.reduce((n, r) => n + r.v, 0);
  // Techo práctico de la escala: un maridaje perfecto ronda los 34 puntos de
  // regla. Se normaliza contra ese techo para que 96 sea "excelente" y no un
  // 100 fácil que aplana todos los resultados.
  const REFERENCE = 34;
  const score = Math.max(4, Math.min(96, Math.round((raw / REFERENCE) * 96)));
  const top = [...rules].sort((a, b) => b.v - a.v)[0];
  return { score, raw, why: top.text, key: top.key };
}

export const pairingsFor = (wines, dish) =>
  wines
    .map((w) => ({ wine: w, ...scorePairing(w, dish) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
