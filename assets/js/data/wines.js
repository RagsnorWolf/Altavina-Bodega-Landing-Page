// ALTAVIÑA — catálogo. Fuente única de verdad para catálogo, fichas, carrito,
// cava y maridajes. Datos de demostración: bodega, vinos y precios son ficticios.
//
// Cada vino lleva lo que un coleccionista busca antes de comprar: de dónde sale
// la parcela, cómo está construido, hasta cuándo conviene guardarlo y con qué se
// come. Nada de eso es decorativo: alimenta la ficha, el filtro y la cava.

export const TYPE_LABEL = {
  tinto: "Tinto",
  blanco: "Blanco",
  rosado: "Rosado",
  espumante: "Espumante",
};

/** Tinte del vidrio. Se usa para la botella ilustrada y para el punto de tipo. */
export const GLASS = {
  tinto: { body: "#150d0e", edge: "#3a1c1e", shine: "#6d3a34" },
  blanco: { body: "#1b1a12", edge: "#4a4526", shine: "#8f8656" },
  rosado: { body: "#1d1213", edge: "#4d2c2c", shine: "#955e57" },
  espumante: { body: "#14140f", edge: "#3c3b28", shine: "#7d7c52" },
};

export const WINES = [
  {
    id: "cima-1210",
    name: "Cima 1210",
    labelLines: ["Cima", "1210"],
    type: "tinto",
    varietal: "Malbec",
    varietalKey: "malbec",
    vintage: 2020,
    altitude: 1210,
    price: 148000,
    stock: 18,
    format: "750 ml",
    soil: "Calcáreo activo y canto rodado, hilera superior a 1.210 m",
    aging: "20 meses en foudre de 2.500 L + 18 meses en botella",
    serving: "16–17 °C",
    cellar: "25 años",
    label: "#1d1c20",
    labelInk: "#e9d6a8",
    summary: "El techo de la casa: Malbec de la hilera superior de La Alta, veinte meses en foudre y 1.200 botellas numeradas.",
    nose: "Violeta, arándano en licor y cassis; grafito, incienso y una veta de piedra caliente al fondo.",
    palate: "Profundo y vertical, con capas de fruta negra, especia dulce y tanino de grano finísimo; la acidez mantiene todo en tensión.",
    finish: "Interminable, mineral y floral, con recuerdos de cacao amargo y regaliz.",
    pairing: ["Ojo de bife madurado 45 días", "Cordero al rescoldo", "Chocolate amargo 85 %"],
    pairs: [
      { dish: "Ojo de bife madurado 45 días", why: "La costra de grasa y sal merece el tanino más fino de la casa; el vino limpia sin borrar la fruta negra." },
      { dish: "Cordero al rescoldo", why: "El humo de la leña dialoga con el grafito y el incienso; veinte meses de foudre le dan el peso justo." },
      { dish: "Chocolate amargo 85 %", why: "El cacao y el regaliz del final encuentran su espejo en el chocolate; con uno más dulce, el vino quedaría solo." },
    ],
    structure: { cuerpo: 5, acidez: 4.5, tanino: 4.5, fruta: 5, madera: 3.5, final: 5 },
    window: { from: 2026, peak: 2034, to: 2045 },
    decant: "2 h",
    plot: { name: "Parcela 9 · La Alta, hilera superior", ha: 0.7, clone: "Malbec 595", yield: "2.900 kg/ha", orientation: "Noroeste", planted: 1998, depth: "140 cm" },
    icon: true,
    featured: false,
  },
  {
    id: "pedernal",
    name: "Pedernal",
    labelLines: ["Pedernal", "2021"],
    type: "tinto",
    varietal: "Cabernet Franc",
    varietalKey: "franc",
    vintage: 2021,
    altitude: 1195,
    price: 124000,
    stock: 24,
    format: "750 ml",
    soil: "Piedra negra superficial sobre arcilla y sílex",
    aging: "18 meses en barrica de 500 L + 12 meses en botella",
    serving: "16–17 °C",
    cellar: "20 años",
    label: "#1f2a28",
    labelInk: "#e9d6a8",
    summary: "Cabernet Franc de una sola parcela: pimienta negra, mora y un filo de sílex que corta como piedra.",
    nose: "Pimienta negra recién molida, mora madura y pimiento asado; humo frío y un fondo de sílex mojado.",
    palate: "Entrada tensa y especiada, centro jugoso de fruta negra y tanino firme pero pulido; la madera está integrada.",
    finish: "Largo, salino y mineral, con un eco ahumado que invita a otro trago.",
    pairing: ["Cordero patagónico", "Carnes ahumadas", "Quesos azules suaves"],
    pairs: [
      { dish: "Cordero patagónico", why: "La grasa y la sal del cordero amplifican la pimienta y la veta salina del Franc." },
      { dish: "Carnes ahumadas", why: "El humo frío del vino repite el de la parrilla; sin ese eco, el plato se vuelve ceniza." },
      { dish: "Quesos azules suaves", why: "La sal del queso recorta el tanino firme y deja la mora al frente." },
    ],
    structure: { cuerpo: 4.5, acidez: 4.5, tanino: 4.5, fruta: 4, madera: 3, final: 4.5 },
    window: { from: 2026, peak: 2031, to: 2041 },
    decant: "1 h",
    plot: { name: "Parcela 7 · Piedra Negra, bloque de Franc", ha: 0.6, clone: "Cabernet Franc 327", yield: "3.400 kg/ha", orientation: "Oeste", planted: 2002, depth: "70 cm" },
    icon: true,
    featured: false,
  },
  {
    id: "noche-alta",
    name: "Noche Alta",
    labelLines: ["Noche", "Alta"],
    type: "espumante",
    varietal: "Chardonnay · Pinot Noir",
    varietalKey: "corte",
    vintage: 2019,
    altitude: 1180,
    price: 98000,
    stock: 30,
    format: "750 ml",
    soil: "Cosecha nocturna de parcelas de altura, prensado directo",
    aging: "48 meses sobre lías, segunda fermentación en botella",
    serving: "6–8 °C",
    cellar: "12 años",
    label: "#12172e",
    labelInk: "#e9d6a8",
    summary: "El gran espumante de la casa: extra brut, 48 meses sobre lías y 850 botellas de tirada.",
    nose: "Pera verde, almendra tostada y pan brioche; un hilo salino y cáscara de cítrico que se abre en copa.",
    palate: "Mousse finísima y cremosa, acidez alta y eléctrica, centro de manzana asada y nuez; seca de verdad.",
    finish: "Muy persistente, seco y mineral, con recuerdos de masa de pan y limón.",
    pairing: ["Ostras frescas", "Fritos de mar", "Quesos de pasta dura"],
    pairs: [
      { dish: "Ostras frescas", why: "La burbuja fina y la sal marina compiten en la misma frecuencia: ninguno tapa al otro." },
      { dish: "Fritos de mar", why: "La acidez alta corta la fritura; cuarenta y ocho meses de lías le dan cuerpo para hacerlo." },
      { dish: "Quesos de pasta dura", why: "La textura cremosa y el centro de nuez aguantan un queso curado sin perder frescura." },
    ],
    structure: { cuerpo: 3.5, acidez: 5, tanino: 0, fruta: 3.5, madera: 0, final: 4.5 },
    window: { from: 2025, peak: 2029, to: 2034 },
    decant: null,
    plot: { name: "Parcelas 2 y 5 · bloque norte", ha: 0.8, clone: "Chardonnay 548 · Pinot Noir 777", yield: "4.600 kg/ha", orientation: "Este", planted: 2011, depth: "80 cm" },
    icon: true,
    featured: false,
  },
  {
    id: "hormiga-negra",
    name: "Hormiga Negra",
    labelLines: ["Hormiga", "Negra"],
    type: "tinto",
    varietal: "Malbec",
    varietalKey: "malbec",
    vintage: 2022,
    altitude: 1210,
    price: 95000,
    stock: 36,
    format: "750 ml",
    soil: "Calcáreo activo y canto rodado, a 1.210 m",
    aging: "16 meses en foudre de roble francés + 12 meses en botella",
    serving: "16–17 °C",
    cellar: "15 años",
    label: "#181514",
    labelInk: "#ecd6b2",
    summary: "El Malbec de la hilera más alta de la finca: 1.210 metros, edición limitada de 3.200 botellas.",
    nose: "Violeta, arándano negro y cassis; grafito, pimienta negra y un fondo de piedra caliente.",
    palate: "Denso y vertical a la vez: fruta negra concentrada, tanino de grano fino y una acidez que sostiene el trago.",
    finish: "Larguísimo, mineral y floral, con un recuerdo de cacao amargo y regaliz.",
    pairing: ["Ojo de bife madurado", "Cordero al rescoldo", "Chocolate amargo 80 %"],
    pairs: [
      { dish: "Ojo de bife madurado", why: "La costra de grasa y sal pide un tanino de grano fino que limpie sin borrar la fruta negra." },
      { dish: "Cordero al rescoldo", why: "El humo de la leña dialoga con el grafito y la pimienta del vino; el peso del plato aguanta sus dieciséis meses de roble." },
      { dish: "Chocolate amargo 80 %", why: "El cacao y el regaliz del final se encuentran con el chocolate; con uno más dulce, el vino quedaría solo." },
    ],
    structure: { cuerpo: 5, acidez: 4.5, tanino: 4.5, fruta: 5, madera: 3, final: 5 },
    window: { from: 2025, peak: 2030, to: 2039 },
    decant: "1 h",
    plot: { name: "Parcela 9 · La Alta, hilera superior", ha: 0.9, clone: "Malbec 595", yield: "3.800 kg/ha", orientation: "Noroeste", planted: 1998, depth: "140 cm" },
    featured: true,
  },
  {
    id: "altavina-malbec",
    name: "Altavina Malbec",
    labelLines: ["Altavina", "Malbec"],
    type: "tinto",
    varietal: "Malbec",
    varietalKey: "malbec",
    vintage: 2022,
    altitude: 1180,
    price: 28500,
    stock: 180,
    format: "750 ml",
    soil: "Aluvial, canto rodado y arena",
    aging: "8 meses en hormigón",
    serving: "16 °C",
    cellar: "6 años",
    label: "#6e2a22",
    labelInk: "#efe5d7",
    summary: "El Malbec de todos los días de la casa: fruta roja, piedra y una acidez que refresca.",
    nose: "Cereza madura, ciruela negra y un fondo de piedra mojada que aparece al oxigenar.",
    palate: "Entrada jugosa y de tanino fino; fruta roja nítida y una acidez vertical que estira el trago.",
    finish: "Final limpio, con un dejo floral de violeta y un leve amargor de cáscara.",
    pairing: ["Asado de tira", "Empanadas de carne", "Quesos semiduros"],
    pairs: [
      { dish: "Asado de tira", why: "La grasa de la tira pide tanino fino y acidez: el vino limpia antes del próximo bocado." },
      { dish: "Empanadas de carne", why: "La masa horneada y el relleno especiado encuentran en la fruta roja un contrapunto sin peso." },
      { dish: "Quesos semiduros", why: "Un semiduro de vaca baja la acidez del vino y devuelve la fruta al centro." },
    ],
    structure: { cuerpo: 3, acidez: 3.5, tanino: 3, fruta: 4, madera: 1, final: 3 },
    window: { from: 2025, peak: 2028, to: 2031 },
    decant: null,
    plot: { name: "Parcela 4", ha: 2.1, clone: "Malbec 595", yield: "6.800 kg/ha", orientation: "Oeste", planted: 2006, depth: "90 cm" },
    featured: true,
  },
  {
    id: "cota-1180",
    name: "Cota 1180",
    labelLines: ["Cota", "1180"],
    type: "tinto",
    varietal: "Malbec",
    varietalKey: "malbec",
    vintage: 2021,
    altitude: 1180,
    price: 46000,
    stock: 96,
    format: "750 ml",
    soil: "Calcáreo, con canto rodado en superficie",
    aging: "12 meses en foudre de roble francés",
    serving: "16–18 °C",
    cellar: "10 años",
    label: "#9c3b2c",
    labelInk: "#f3e4dc",
    summary: "La parcela que le da nombre a la bodega: concentración sin peso, mineralidad marcada.",
    nose: "Arándano, cassis y una nota de grafito; especias dulces y un toque de tabaco rubio.",
    palate: "Denso pero tenso, con taninos de grano fino y una veta salina que sostiene la fruta.",
    finish: "Largo, mineral, con la fruta negra volviendo en la última parte.",
    pairing: ["Ojo de bife al carbón", "Cordero patagónico", "Guisos de invierno"],
    pairs: [
      { dish: "Ojo de bife al carbón", why: "El carbón deja un borde amargo que el grafito del vino repite y ordena." },
      { dish: "Cordero patagónico", why: "La carne grasa y salina amplifica la veta mineral en vez de taparla." },
      { dish: "Guisos de invierno", why: "Doce meses de foudre le dan cuerpo para sostener un plato con salsa y tiempo de cocción." },
    ],
    structure: { cuerpo: 4, acidez: 4, tanino: 4, fruta: 4.5, madera: 2, final: 4.5 },
    window: { from: 2026, peak: 2030, to: 2035 },
    decant: "45 min",
    plot: { name: "Parcela 1 · Cota 1180", ha: 1.8, clone: "Malbec 595", yield: "5.200 kg/ha", orientation: "Sudeste", planted: 1998, depth: "120 cm" },
    featured: true,
  },
  {
    id: "piedra-negra",
    name: "Piedra Negra",
    labelLines: ["Piedra", "Negra"],
    type: "tinto",
    varietal: "Malbec · Cabernet Franc",
    varietalKey: "corte",
    vintage: 2020,
    altitude: 1195,
    price: 54000,
    stock: 72,
    format: "750 ml",
    soil: "Piedra superficial sobre arcilla profunda",
    aging: "14 meses en barrica de 400 L",
    serving: "16–18 °C",
    cellar: "12 años",
    label: "#2f2a2b",
    labelInk: "#d9c7a7",
    summary: "Un corte de parcela alta: el pimentón del Franc y la profundidad del Malbec.",
    nose: "Pimiento asado, mora y pimienta negra; incienso y un fondo mineral.",
    palate: "Ataque especiado, centro jugoso y tanino firme; la madera está integrada, no se siente.",
    finish: "Persistente, con un final ahumado y especiado.",
    pairing: ["Carnes ahumadas", "Bondiola braseada", "Quesos azules suaves"],
    pairs: [
      { dish: "Carnes ahumadas", why: "El pimentón del Franc dialoga con el humo; sin él, el plato se vuelve ceniza." },
      { dish: "Bondiola braseada", why: "Catorce meses de barrica le dan el cuerpo justo para una carne que se deshace." },
      { dish: "Quesos azules suaves", why: "La sal del queso recorta el tanino y deja la mora al frente." },
    ],
    structure: { cuerpo: 4.5, acidez: 4, tanino: 4.5, fruta: 4, madera: 3, final: 5 },
    window: { from: 2025, peak: 2029, to: 2036 },
    decant: "1 h",
    plot: { name: "Parcela 7 · Piedra Negra", ha: 2.4, clone: "Malbec 595 · Franc 327", yield: "4.900 kg/ha", orientation: "Oeste", planted: 2002, depth: "70 cm" },
    featured: false,
  },
  {
    id: "gran-altavina",
    name: "Gran Altavina",
    labelLines: ["Gran", "Altavina"],
    type: "tinto",
    varietal: "Malbec",
    varietalKey: "malbec",
    vintage: 2019,
    altitude: 1210,
    price: 78000,
    stock: 48,
    format: "750 ml",
    soil: "Parcela única de 2,4 ha, calcáreo activo",
    aging: "18 meses en barrica + 12 meses en botella",
    serving: "17 °C",
    cellar: "15 años",
    label: "#571712",
    labelInk: "#e9d9bd",
    summary: "La edición mayor de la casa: solo en añadas excepcionales, solo de una parcela.",
    nose: "Cereza negra en licor, violeta, cacao amargo y un fondo balsámico que se abre con el tiempo.",
    palate: "Amplio y profundo, con capas: fruta, especia, grafito; tanino sedoso y acidez precisa.",
    finish: "Muy largo, con recuerdo de cacao y piedra.",
    pairing: ["Costillar de novillo", "Caza mayor", "Chocolate amargo 70 %"],
    pairs: [
      { dish: "Costillar de novillo", why: "Dieciocho meses de barrica y tres de botella piden una carne con hueso y grasa." },
      { dish: "Caza mayor", why: "La nota balsámica acompaña la fibra larga de la caza sin dominarla." },
      { dish: "Chocolate amargo 70 %", why: "El cacao del final se encuentra con el del plato; con chocolate con leche, el vino se queda solo." },
    ],
    structure: { cuerpo: 5, acidez: 4.5, tanino: 4.5, fruta: 5, madera: 3.5, final: 5 },
    window: { from: 2026, peak: 2032, to: 2040 },
    decant: "1 h 30 min",
    plot: { name: "Parcela 9 · La Alta", ha: 2.4, clone: "Malbec 595", yield: "4.200 kg/ha", orientation: "Noroeste", planted: 1998, depth: "140 cm" },
    featured: false,
  },
  {
    id: "blanco-de-altura",
    name: "Blanco de Altura",
    labelLines: ["Blanco de", "Altura"],
    type: "blanco",
    varietal: "Chardonnay",
    varietalKey: "chardonnay",
    vintage: 2023,
    altitude: 1180,
    price: 26000,
    stock: 110,
    format: "750 ml",
    soil: "Franco-arenoso, con limo en profundidad",
    aging: "6 meses sobre lías en huevo de hormigón",
    serving: "10–12 °C",
    cellar: "5 años",
    label: "#b7a26a",
    labelInk: "#1a1310",
    summary: "Chardonnay de altura, sin madera: cítrico, salino y con textura de lías.",
    nose: "Pera verde, pomelo y flores blancas; una sutil nota de panadería.",
    palate: "Textura cremosa por las lías, acidez cítrica y un centro salino muy marcado.",
    finish: "Fresco, seco, con recuerdo de cáscara de limón.",
    pairing: ["Pescados de río", "Risotto de hongos", "Tabla de quesos frescos"],
    pairs: [
      { dish: "Pescados de río", why: "La acidez cítrica corta la grasa del pez sin necesidad de limón." },
      { dish: "Risotto de hongos", why: "La textura de lías acompaña la cremosidad del arroz; el centro salino evita el empalago." },
      { dish: "Tabla de quesos frescos", why: "Seis meses sobre lías le dan cuerpo para quesos de pasta blanda, donde un blanco liviano desaparece." },
    ],
    structure: { cuerpo: 3, acidez: 4.5, tanino: 0, fruta: 3.5, madera: 0, final: 3.5 },
    window: { from: 2025, peak: 2027, to: 2030 },
    decant: null,
    plot: { name: "Parcela 2 · Bajo el molino", ha: 1.9, clone: "Chardonnay 548", yield: "7.400 kg/ha", orientation: "Este", planted: 2011, depth: "80 cm" },
    featured: false,
  },
  {
    id: "rosado-de-noche",
    name: "Rosado de Noche",
    labelLines: ["Rosado", "de Noche"],
    type: "rosado",
    varietal: "Malbec",
    varietalKey: "malbec",
    vintage: 2023,
    altitude: 1180,
    price: 22000,
    stock: 140,
    format: "750 ml",
    soil: "Cosecha nocturna, prensado directo",
    aging: "5 meses en acero inoxidable",
    serving: "8–10 °C",
    cellar: "3 años",
    label: "#c17c6b",
    labelInk: "#1a1310",
    summary: "Rosado pálido de cosecha nocturna: fresco, salino, hecho para la mesa larga.",
    nose: "Frutilla, granada y un toque de agua de rosas.",
    palate: "Liviano y eléctrico, con acidez alta y un final apenas amargo que invita a otra copa.",
    finish: "Corto, seco y salino.",
    pairing: ["Picadas", "Mariscos", "Comida de verano"],
    pairs: [
      { dish: "Picadas", why: "La acidez alta limpia el aceite y la sal entre bocado y bocado." },
      { dish: "Mariscos", why: "El final salino repite la sensación del mar sin sumar dulzor." },
      { dish: "Comida de verano", why: "Ocho grados de servicio y bajo alcohol: aguanta una mesa de tres horas al sol." },
    ],
    structure: { cuerpo: 2, acidez: 4.5, tanino: 0.5, fruta: 4, madera: 0, final: 2.5 },
    window: { from: 2025, peak: 2026, to: 2028 },
    decant: null,
    plot: { name: "Parcela 4 · bloque norte", ha: 1.2, clone: "Malbec 595", yield: "8.100 kg/ha", orientation: "Norte", planted: 2006, depth: "90 cm" },
    featured: false,
  },
  {
    id: "reserva-de-familia",
    name: "Reserva de Familia",
    labelLines: ["Reserva", "de Familia"],
    type: "tinto",
    varietal: "Corte de tres",
    varietalKey: "corte",
    vintage: 2018,
    altitude: 1200,
    price: 96000,
    stock: 36,
    format: "750 ml",
    soil: "Lote familiar de 1,8 ha, plantado en 1998",
    aging: "24 meses en barrica + 18 meses en botella",
    serving: "17 °C",
    cellar: "20 años",
    label: "#3d1d17",
    labelInk: "#e3cfae",
    summary: "El vino de la familia: Malbec, Cabernet Sauvignon y Petit Verdot de la parcela más vieja.",
    nose: "Ciruela pasa, cedro, pimienta y un fondo de tierra húmeda; se abre lento.",
    palate: "Estructura clásica: tanino amplio, acidez firme, fruta madura y especias en varias capas.",
    finish: "Muy persistente, con notas de cuero y tabaco.",
    pairing: ["Osobuco al horno", "Cerdo laqueado", "Quesos curados"],
    pairs: [
      { dish: "Osobuco al horno", why: "El colágeno del osobuco necesita tanino amplio: este es el vino que lo desarma." },
      { dish: "Cerdo laqueado", why: "El dulzor del glaseado se apoya en la fruta madura y la acidez firme la recorta." },
      { dish: "Quesos curados", why: "Veinte años de guarda potencial piden una grasa vieja; un queso fresco quedaría chico." },
    ],
    structure: { cuerpo: 5, acidez: 4.5, tanino: 5, fruta: 4.5, madera: 4, final: 5 },
    window: { from: 2026, peak: 2033, to: 2043 },
    decant: "2 h",
    plot: { name: "Parcela 0 · El casco", ha: 1.8, clone: "Malbec · Cab. Sauvignon · Petit Verdot", yield: "3.900 kg/ha", orientation: "Sudeste", planted: 1998, depth: "150 cm" },
    featured: false,
  },
  {
    id: "metodo-tradicional",
    name: "Método Tradicional",
    labelLines: ["Método", "Tradicional"],
    type: "espumante",
    varietal: "Chardonnay · Pinot Noir",
    varietalKey: "corte",
    vintage: 2021,
    altitude: 1180,
    price: 34000,
    stock: 60,
    format: "750 ml",
    soil: "Cosecha temprana, parcelas de altura",
    aging: "30 meses sobre lías, segunda fermentación en botella",
    serving: "6–8 °C",
    cellar: "8 años",
    label: "#cfc3a8",
    labelInk: "#1a1310",
    summary: "Espumante de método tradicional, tirada corta: burbuja fina, panadería y cítrico.",
    nose: "Manzana verde, masa de pan y almendra; un hilo tostado que crece en copa.",
    palate: "Mousse cremoso y fina, acidez alta y un centro de pera y nuez.",
    finish: "Seco, elegante, con un final de cáscara cítrica.",
    pairing: ["Ostras", "Fritos de mar", "Brunch"],
    pairs: [
      { dish: "Ostras", why: "La burbuja y la sal compiten en la misma frecuencia: ninguno tapa al otro." },
      { dish: "Fritos de mar", why: "La acidez alta corta la fritura; treinta meses de lías le dan cuerpo para hacerlo." },
      { dish: "Brunch", why: "Seis grados y poca azúcar: funciona a las once de la mañana sin pedir permiso." },
    ],
    structure: { cuerpo: 3, acidez: 5, tanino: 0, fruta: 3, madera: 0, final: 4 },
    window: { from: 2025, peak: 2027, to: 2031 },
    decant: null,
    plot: { name: "Parcelas 2 y 5", ha: 1.6, clone: "Chardonnay 548 · Pinot Noir 777", yield: "6.200 kg/ha", orientation: "Este · Sudeste", planted: 2011, depth: "80 cm" },
    featured: false,
  },
];

export const getWine = (id) => WINES.find((w) => w.id === id);

/**
 * Etiquetas con render fotorrealista propio (Blender Cycles). Los archivos
 * viven en assets/img/render/ y se generan con tools/blender/scene.py.
 * `turntable`: 11 fotogramas en assets/img/render/turntable/.
 */
export const RENDERED = {
  "cima-1210": { hero: true, beauty: true, turntable: false },
  "pedernal": { hero: true, beauty: true, turntable: false },
  "noche-alta": { hero: true, beauty: true, turntable: false },
  "hormiga-negra": { hero: true, beauty: true, turntable: false },
  "cota-1180": { hero: true, beauty: true, turntable: true },
  "altavina-malbec": { hero: true, beauty: true, turntable: false },
};

/** Botella en render de estudio (fondo transparente) si el vino la tiene. */
export const HERORENDER = ["cima-1210", "pedernal", "noche-alta", "hormiga-negra", "cota-1180", "altavina-malbec"];

/** Formato de precio del catálogo: $28.500 (sin espacios entre símbolo y número). */
export const price = (value) => "$" + new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(value);

export const STRUCTURE_LABELS = {
  cuerpo: "Cuerpo",
  acidez: "Acidez",
  tanino: "Tanino",
  fruta: "Fruta",
  madera: "Madera",
  final: "Final",
};

/**
 * Estado de guarda de un vino en un año dado.
 * "joven" antes de la ventana, "optimo" en la meseta, "beber" cerca del final,
 * "pasado" después. La cava usa esto para ordenar la biblioteca.
 */
export function drinkState(wine, year = new Date().getFullYear()) {
  const w = wine.window;
  if (!w) return { key: "optimo", label: "Sin datos" };
  if (year < w.from) return { key: "joven", label: `Guardar hasta ${w.from}` };
  if (year > w.to) return { key: "pasado", label: "Fuera de ventana" };
  // dentro de la ventana todavía puede faltar para la meseta: decirlo.
  const toPeak = w.peak - year;
  if (toPeak > 2) return { key: "joven", label: `Guardar · pico en ${toPeak} años` };
  if (year > w.peak + 3) return { key: "beber", label: "Beber ahora" };
  return { key: "optimo", label: "En su punto" };
}

/** Años que faltan para el pico, en lenguaje de cava. */
export function yearsToPeak(wine, year = new Date().getFullYear()) {
  const d = wine.window.peak - year;
  if (d > 1) return `Faltan ${d} años para el pico`;
  if (d === 1) return "Un año para el pico";
  if (d === 0) return "En el pico ahora";
  return `Pico alcanzado en ${wine.window.peak}`;
}

let bottleUid = 0;

/**
 * Botella ilustrada en SVG. Perfil bordelés, vidrio con gradiente cilíndrico
 * (borde, luz, centro oscuro, reflejo), cápsula, etiqueta con el color del
 * vino y tipografía de etiqueta real. Gradientes con id único por instancia
 * para que dos botellas en la misma página no colisionen.
 */
export function bottleSvg(wine, opts = {}) {
  const { title = "", decorative = false } = opts;
  const n = ++bottleUid;
  const gid = `b${n}${wine.id.replace(/[^a-z0-9]/gi, "")}`;
  const line1 = wine.labelLines?.[0] ?? "";
  const line2 = wine.labelLines?.[1] ?? "";
  const ink = wine.labelInk ?? "#efe5d7";
  const lab = wine.label ?? "#6e2a22";
  const g = GLASS[wine.type] ?? GLASS.tinto;
  const aria = decorative
    ? 'aria-hidden="true" focusable="false"'
    : `role="img" aria-label="${title || "Botella " + wine.name}"`;

  const glassStops = `
      <stop offset="0" stop-color="${g.body}"/>
      <stop offset=".09" stop-color="${g.edge}"/>
      <stop offset=".2" stop-color="${g.shine}"/>
      <stop offset=".33" stop-color="${g.body}"/>
      <stop offset=".62" stop-color="${g.body}"/>
      <stop offset=".8" stop-color="${g.edge}"/>
      <stop offset=".9" stop-color="${g.shine}" stop-opacity=".75"/>
      <stop offset="1" stop-color="${g.body}"/>`;

  return `
<svg class="bottle" viewBox="0 0 160 520" xmlns="http://www.w3.org/2000/svg" ${aria}>
  <defs>
    <linearGradient id="${gid}-glass" x1="0" y1="0" x2="1" y2="0">${glassStops}
    </linearGradient>
    <linearGradient id="${gid}-sheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".34"/>
      <stop offset=".45" stop-color="#fff" stop-opacity=".12"/>
      <stop offset="1" stop-color="#fff" stop-opacity=".02"/>
    </linearGradient>
    <linearGradient id="${gid}-label" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".14"/>
      <stop offset=".28" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".22"/>
    </linearGradient>
    <linearGradient id="${gid}-capsule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#1c1210"/>
      <stop offset=".22" stop-color="#8a5a3e"/>
      <stop offset=".4" stop-color="#d9a473"/>
      <stop offset=".58" stop-color="#6b4130"/>
      <stop offset=".85" stop-color="#2a1a14"/>
      <stop offset="1" stop-color="#120b09"/>
    </linearGradient>
    <radialGradient id="${gid}-shadow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#000" stop-opacity=".62"/>
      <stop offset=".55" stop-color="#000" stop-opacity=".28"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <ellipse cx="80" cy="508" rx="48" ry="9" fill="url(#${gid}-shadow)"/>

  <!-- cuerpo -->
  <path d="M69 48h22v56c0 22 45 44 45 96v278c0 10-7 18-18 18H42c-11 0-18-8-18-18V200c0-52 45-74 45-96z" fill="url(#${gid}-glass)"/>
  <!-- fondo de botella (pie) -->
  <path d="M30 486c8 6 92 6 100 0v10c0 10-7 18-18 18H48c-11 0-18-8-18-18z" fill="#000" fill-opacity=".35"/>
  <!-- reflejo vertical principal -->
  <path d="M38 208c0-26 16-42 30-56l5 4c-12 16-25 32-25 60v250c0 10 0 18 2 26-8-2-12-8-12-18z" fill="url(#${gid}-sheen)"/>
  <!-- filo de luz a la derecha -->
  <path d="M126 204c0 0 2 20 2 42v230c0 10-4 16-10 20 6-10 7-22 7-40V236c0-14 0-24 1-32z" fill="#fff" fill-opacity=".08"/>

  <!-- cápsula y cuello -->
  <path d="M67 8h26v40H67z" fill="url(#${gid}-capsule)"/>
  <path d="M67 44h26v5H67z" fill="#000" fill-opacity=".45"/>
  <rect x="67" y="8" width="26" height="40" fill="none" stroke="#000" stroke-opacity=".4" stroke-width=".7"/>

  <!-- etiqueta -->
  <rect x="30" y="296" width="100" height="178" fill="${lab}"/>
  <rect x="30" y="296" width="100" height="178" fill="url(#${gid}-label)"/>
  <rect x="34.5" y="300.5" width="91" height="169" fill="none" stroke="${ink}" stroke-opacity=".38" stroke-width=".7"/>
  <rect x="30" y="296" width="100" height="178" fill="none" stroke="#000" stroke-opacity=".35" stroke-width=".8"/>

  <text x="80" y="321" text-anchor="middle" font-family="Instrument Sans, Arial, sans-serif" font-size="6.4" letter-spacing="2.4" fill="${ink}" fill-opacity=".92">ALTAVIÑA</text>
  <line x1="58" y1="329" x2="102" y2="329" stroke="${ink}" stroke-opacity=".4" stroke-width=".5"/>
  <text x="80" y="359" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="15.5" letter-spacing="-.2" fill="${ink}">${line1}</text>
  <text x="80" y="378" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="15.5" letter-spacing="-.2" fill="${ink}">${line2}</text>
  <path d="M62 392l7-8 6 6 6-6 7 8 6-8 4 5" fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width=".9" stroke-linejoin="round"/>
  <text x="80" y="420" text-anchor="middle" font-family="Instrument Sans, Arial, sans-serif" font-size="7" letter-spacing="1.4" fill="${ink}" fill-opacity=".95">${wine.vintage} · ${wine.altitude} M</text>
  <text x="80" y="438" text-anchor="middle" font-family="Instrument Sans, Arial, sans-serif" font-size="5.2" letter-spacing="1.2" fill="${ink}" fill-opacity=".7">LOS CHACAYES · UCO</text>
  <line x1="52" y1="448" x2="108" y2="448" stroke="${ink}" stroke-opacity=".35" stroke-width=".5"/>
  <text x="80" y="462" text-anchor="middle" font-family="Instrument Sans, Arial, sans-serif" font-size="5.6" letter-spacing="1.3" fill="${ink}" fill-opacity=".8">750 ML · PARCELA</text>
</svg>`;
}

/**
 * Botella como imagen WebP (320×1040, alfa) generada desde bottleSvg con
 * `qa/bottles.mjs` + `tools/bottles_webp.py`. Pesa ~11 KB contra ~6 KB de
 * markup+gradientes por instancia, se cachea y no obliga a Skia a rasterizar
 * gradientes SVG en cada tarjeta. `bottleSvg` es la fuente para regenerarlas.
 */
export function bottleImg(wine, opts = {}) {
  const { decorative = true, title = "", className = "", lazy = true } = opts;
  const alt = decorative ? "" : String(title || `Botella de ${wine.name} ${wine.vintage}`).replace(/"/g, "&quot;");
  const aria = decorative ? 'aria-hidden="true"' : "";
  if (RENDERED[wine.id]?.hero) {
    const base = `assets/img/render/${wine.id}-hero`;
    return `<img class="bottle bottle--render${className ? " " + className : ""}" src="${base}-480.webp" srcset="${base}-480.webp 480w, ${base}-640.webp 640w" sizes="(max-width: 760px) 120px, 240px" width="640" height="1920" alt="${alt}" ${aria} loading="${lazy ? "lazy" : "eager"}"${lazy ? "" : ' fetchpriority="high"'} decoding="async">`;
  }
  return `<img class="bottle${className ? " " + className : ""}" src="assets/img/bottles/${wine.id}.webp" width="160" height="520" alt="${alt}" ${aria} loading="${lazy ? "lazy" : "eager"}" decoding="async">`;
}
