// ALTAVIÑA — constantes del sitio. Fuente única para navegación, contacto y metadatos.

export const SITE = {
  name: "Altavina",
  wordmark: "ALTAVIÑA",
  claim: "Bodega de altura · Valle de Uco",
  url: "https://altavina.vercel.app",
  founded: 1998,
  altitude: 1180,
  hectares: 84,
  labels: 8,
  address: "Ruta 92 km 12,5 · Los Chacayes, Valle de Uco, Mendoza",
  phone: "+54 9 261 555 0118",
  phoneHref: "+5492615550118",
  email: "visitas@altavina.example",
  hours: "Martes a sábado · 10 a 18 h · lunes cerrado",
  coords: "33°43′S · 69°23′W",
  demo: "Sitio de demostración: bodega, vinos, precios y disponibilidad son ficticios.",
};

export const NAV = [
  { href: "vinos.html", label: "Vinos", key: "vinos" },
  { href: "bodega.html", label: "Bodega", key: "bodega" },
  { href: "vinedos.html", label: "Viñedos", key: "vinedos" },
  { href: "experiencias.html", label: "Experiencias", key: "experiencias" },
  { href: "club.html", label: "Club", key: "club" },
  { href: "contacto.html", label: "Contacto", key: "contacto" },
];

export const MENU = [
  { href: "vinos.html", label: "Vinos", key: "vinos", note: "Nueve etiquetas de parcela" },
  { href: "vinedos.html", label: "Viñedos", key: "vinedos", note: "Mapa de las ocho parcelas" },
  { href: "bodega.html", label: "Bodega", key: "bodega", note: "La finca y el proceso" },
  { href: "diario.html", label: "Cuaderno", key: "diario", note: "Notas desde los 1.180 m" },
  { href: "cava.html", label: "Mi cava", key: "cava", note: "Tu selección y su guarda" },
  { href: "maridajes.html", label: "Maridajes", key: "maridajes", note: "Qué abrir con qué" },
  { href: "experiencias.html", label: "Experiencias", key: "experiencias", note: "Visitas y catas" },
  { href: "club.html", label: "Club", key: "club", note: "Tres niveles, 300 socios" },
  { href: "tienda.html", label: "Tienda", key: "tienda", note: "Compra de demostración" },
  { href: "comparar.html", label: "Comparar", key: "comparar", note: "Fichas lado a lado" },
  { href: "contacto.html", label: "Contacto", key: "contacto", note: "Cómo llegar" },
];

export const PAGES = [
  { href: "index.html", label: "Inicio", desc: "Bodega de altura en Los Chacayes, Valle de Uco." },
  { href: "vinos.html", label: "Vinos", desc: "Catálogo de nueve etiquetas de parcela." },
  { href: "bodega.html", label: "Bodega", desc: "La finca, el suelo, el proceso y la mano del enólogo." },
  { href: "vinedos.html", label: "Viñedos", desc: "Mapa interactivo de las ocho parcelas: altitud, suelo y vino." },
  { href: "diario.html", label: "Cuaderno de altura", desc: "Cuatro notas de la enóloga y del equipo sobre altura, caliza, cosecha y guarda." },
  { href: "cava.html", label: "Mi cava", desc: "Tu selección con estado de guarda calculado." },
  { href: "maridajes.html", label: "Maridajes", desc: "Motor de maridaje por perfil de plato." },
  { href: "experiencias.html", label: "Experiencias", desc: "Degustaciones, almuerzo y cosecha con reserva. Preguntas frecuentes." },
  { href: "club.html", label: "Club", desc: "Tres niveles de membresía y solicitud de ingreso." },
  { href: "tienda.html", label: "Tienda", desc: "Compra de demostración con pedido local." },
  { href: "comparar.html", label: "Comparar", desc: "Compará hasta tres vinos, especificación por especificación." },
  { href: "contacto.html", label: "Contacto", desc: "Dirección, horarios, traslados y consultas." },
  { href: "legal.html", label: "Legales", desc: "Aviso de demostración, datos guardados, créditos fotográficos y condiciones." },
];

export const money = (value) => "$" + new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(value);

export const PROVINCES = [
  "Mendoza",
  "CABA",
  "Buenos Aires",
  "Córdoba",
  "Santa Fe",
  "Neuquén",
  "Río Negro",
  "Salta",
  "Tucumán",
  "Otra",
];

/** Flete de demostración por provincia. No hay transportista real detrás. */
export const SHIPPING = {
  Mendoza: 0,
  CABA: 8500,
  "Buenos Aires": 9500,
  Córdoba: 9500,
  "Santa Fe": 9800,
  Neuquén: 12500,
  "Río Negro": 12500,
  Salta: 13500,
  Tucumán: 12500,
  Otra: 14500,
};
