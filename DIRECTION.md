# ALTAVIÑA — dirección (v4, «Cota» + cuaderno)

> **Nota v6 (vigente).** La dirección creativa de este documento se mantiene,
> pero lo descrito en «Firmas», «Motion» y «3D» sobre el hero con Three.js y el
> visor 3D procedural quedó **reemplazado**: los renders de producto son piezas
> fotorrealistas hechas en **Blender 5.3.1 (Cycles, CPU)** de seis etiquetas
> (Cima 1210, Pedernal, Noche Alta, Hormiga Negra, Cota 1180 y Altavina
> Malbec) sobre set de campo al atardecer; la portada es un **carrusel de
> cuatro vinos** con esos renders y un **giro arrastrable de 11 fotogramas** de
> Cota 1180 (el mismo visor en su ficha); la v5 sumó la novena etiqueta
> **Hormiga Negra** (Parcela 9 · La Alta, 1.210 m) con la sección **«04 —
> Edición limitada»** y la v6 sumó tres vinos ícono —**Cima 1210**, **Pedernal**
> y **Noche Alta**— con sección propia **«Los íconos»** en la portada, dejó
> **12 etiquetas** en 8 parcelas, estrenó una **capa de movimiento global**
> (`motion.js`: progreso de lectura, cabecera condensada, contadores, tilt,
> botones magnéticos, paralaje, paso activo del proceso, marquee en el pie)
> apagada con `prefers-reduced-motion`, y el sitio **no carga Three.js ni
> WebGL**. Cifras y detalle técnico vigentes (30 páginas, 12 vinos, 29 URLs de
> sitemap): ver `README.md`.

**Tesis:** una bodega de altura en Los Chacayes que embotella ocho parcelas
entre 1.180 y 1.210 m. La web no es un catálogo: es un **dossier de altura**
montado con criterio de cine — menos luz, más silencio, cada sección a su cota.
La v4 suma una **capa fotográfica real** (paisaje y oficio de Mendoza, con
licencias CC/PD verificadas y gradadas a la paleta de la casa) y dos lugares
nuevos para recorrer la finca: un **mapa interactivo de parcelas** y el
**Cuaderno de altura**.

**Público:** comprador de vino premium (35–60), coleccionista y turista
gastronómico. Sabe de varietales, mira añada y altitud, desconfía del lujo
ruidoso. Quiere procedencia, mano de la enóloga y trazabilidad.

**Emoción:** recogimiento y deseo. La primera impresión es penumbra cálida y
espacio; el descubrimiento es que cada dato está medido. En la v4 el valle se
vuelve paisaje concreto y la finca se puede leer bloque por bloque.

**Objetivo comercial:** reservar una degustación y sumarse al club. La compra
de botellas es el tercer paso, no el primero.

**Arquetipo:** editorial de cine / dossier técnico con capa documental.
Full-bleed, display de alto contraste, paleta tierra, grano fino, ritmo lento
y **secciones de papel** que parten el metraje oscuro como los intertítulos de
una película. La fotografía entra como **ambientación declarada**: ilustra el
paisaje vitivinícola mendocino, nunca se presenta como la bodega ficticia.

## Paleta

Noche:
- base `#0A0807` · bg-2 `#0F0B09` · surface `#161110` · surface-2 `#1E1714`
- ink `#F3EAD9` · ink-soft `#C9B9A2` · muted `#9B8A76`
- accent `#B23A2B` (terracota) · accent-deep `#8E2A1E` · accent-text `#E6856E` · accent-ink `#F8EFE4`
- foil `#C9A227` (sólo sellos y cifras de reserva, nunca relleno)

Papel (`.theme-paper`):
- bg `#F2E9DA` · bg-2 `#EADFCC` · surface `#F8F2E6` · surface-2 `#FDF9F0`
- ink `#17110D` · ink-soft `#3F352C` · muted `#665B4E`
- accent `#96291C` · accent-deep `#761E14` · accent-text `#86231A` · accent-ink `#F8F1E7`

Un solo acento saturado por tema; el foil no rellena superficies. Las fotos se
gradúan en tres presets (`dusk` penumbra cálida, `cellar` cava, `warm` luz de
tarde, `mono` archivo) para que convivan con ambos temas.

## Tipografía

- Display: **Fraunces** variable (romana + itálica; ejes `opsz` 9–144 y `wght`
  100–900), autoalojada. La itálica lleva las palabras que el titular quiere
  subrayar; nunca se usa en párrafos.
- Texto: **Instrument Sans** variable (eje `wght` 400–700), autoalojada. Datos
  y etiquetas en versalitas con tracking amplio.
- **Subset al idioma real del sitio** (`tools/fonts.py` sobre maestros en
  `tools/fonts-master/`): las tres fuentes conservan ejes variables, kerning y
  ligaduras, recortadas al juego de caracteres de los HTML y módulos (140
  únicos): 50,5 + 62,1 + 23,3 KB (136 KB) frente a 65,8 + 79,6 + 29,4 KB (175
  KB) de los woff2 latinos completos.
- La itálica se precarga: el titular del hero no debe saltar al pintar.

## Fotografía

- **16 piezas** (15 con crédito) derivadas de **14 fotografías originales** de
  Wikimedia Commons con licencia CC / dominio público verificada (detalle en
  `CREDITS.md` y en `legal.html#fotografias`): valle al atardecer, viñedo frente
  a los Andes, ala de piedra, sala de barricas, corredores de cava, barricas al
  sol, racimo de Malbec, lámina botánica, portón, camino, archivo mendocino,
  valle desde la montaña y viñedo al anochecer. Dos piezas comparten el original
  del valle (`hero-valle`, `valle-banda`) y `hero-valle-m` es su recorte
  vertical sin crédito duplicado.
- `tools/photos.py` descarga (caché local `_qa/photos/orig/`), recorta, gradúa y
  exporta **42 WebP** responsivos (más **6 AVIF** sólo para el hero) a
  `assets/img/photos/`; genera `photos.js` (dimensiones y anchos),
  `credits.js` (obra, autoría, licencia, enlace) y `CREDITS.md`.
- Recorte editorial: `bodega-piedra` excluye por encuadre (40,37 % derecho) el
  cartel de la bodega real que aparece en la foto original en Commons.
- Cada pieza lleva **pie «Ambientación · Foto: autor · licencia · Wikimedia
  Commons»** en su figura o banda (fichas de vino, bodega, cava, maridajes,
  experiencias, club, contacto, viñedos, diario, notas y tarjeta destacada);
  las miniaturas de tarjetas del índice no repiten el pie: enlazan a la nota o
  al mapa, y el detalle completo de las 15 obras vive en
  `legal.html#fotografias` y en `CREDITS.md`.
- El hero usa `<picture>` con dirección de arte: desktop 16:9 (960/1600/2400) y
  móvil 3:4 (480/900/1200). **AVIF primero** (`hero-valle-1600.avif` 84 KB vs
  161 KB WebP; `hero-valle-m-900.avif` 63,9 KB vs 128,9 KB WebP) con respaldo
  WebP y `img` para navegadores sin AVIF; `preload` AVIF con `media`, `type` e
  `imagesrcset` + `fetchpriority="high"`.
- Nada de IA ni stock: la fotografía real es de Commons; botellas, suelos,
  contornos, sellos y mapas siguen siendo SVG/PNG generados por código.

## Estructura de la home

1. **Hero** — fotografía real del valle al atardecer (AVIF/WebP) con velo,
   contornos de cota, botella 3D de Cota 1180 sobre pedestal de luz, titular
   «La altura tiene su medida», promesa, CTAs, meta de finca y pie con la ficha
   activa (`Cota 1180 · 2021 · 1.180 m · Parcela 1`) enlazada.
2. **01 La casa** — manifiesto en dos columnas.
3. **El descenso** *(interludio, sin número)* — pin + scrub de 320vh: de 1.210 m
   a 1.180 m, tres vinos (Gran Altavina, Piedra Negra, Cota 1180) con botella,
   número grande y ficha de parcela/suelo/varietal. El altímetro de la sección
   se mueve con el scroll; el bar de progreso marca 1.210 → 1.180.
4. **02 Cota 1.184** — la finca en papel: banda fotográfica real de la
   cordillera (`valle-banda`, con crédito), entradilla con capitular, cuatro
   notas de parcela y ficha técnica.
5. **03 Catálogo** — tres vinos destacados en tarjetas-escenario con arco de
   luz + panel sólido «Las ocho parcelas» hacia el catálogo completo.
6. **04 El proceso** — del suelo a la botella en cuatro estaciones.
7. **05 Cuaderno y viñedos** *(nuevo, papel)* — dos tarjetas grandes: mapa
   interactivo de las ocho parcelas (`vinedos.html`) y el Cuaderno de altura
   (`diario.html`), con la nota de guarda como gancho.
8. **06 Guarda** — la cava como herramienta real (ventana de guarda por vino).
9. **07 Experiencias** — tres visitas con precio y reserva.
10. **08 Club privado** — cupo 271/300 y niveles.
11. **09 Visitanos** — horario, dirección y cierre con reserva.

En móvil el descenso se lee **apilado** (los tres pasos, sin pin y sin GSAP) y
el hero oculta la escena de botella 3D dejando foto, titular, CTAs y meta.

## Páginas nuevas de la v4

- **`vinedos.html`** — encabezado editorial con banda fotográfica y el **mapa
  interactivo de la finca**: SVG con 8 bloques (`data-plot-block`), 8 pestañas
  (`data-plot-btn`) y 8 fichas (`data-plot-panel`, sólo la activa visible).
  Cada ficha: nombre y cota, tipo · varietal(es), resumen, superficie,
  plantación, orientación, profundidad, clon(es), rendimiento, suelo, CTA a la
  ficha del vino y **guardar en mi cava**. Teclado completo (flechas, Inicio,
  Fin), estados hover/focus/active, `aria-selected`, mapa con scroll horizontal
  y aviso en móvil. Cierra con bandas de suelo y enlaces a los vinos.
- **`diario.html`** — portada del **Cuaderno de altura**: nota destacada, las 4
  notas y filtros por sección (`La finca`, `La tierra`, `Cosecha`, `La cava` y
  «Todas») con contador en vivo, sin recargar.
- **4 notas** — `diario-altura-y-acidez.html` (La finca),
  `diario-caliza.html` (La tierra), `diario-vendimia-nocturna.html` (Cosecha) y
  `diario-ventana-de-guarda.html` (La cava): prosa con capitular, cita, listas,
  figuras con crédito, barra de lectura con `aria-valuenow`, botón «Copiar
  enlace» con confirmación accesible, vinos relacionados, «Seguir leyendo» (3
  notas) y JSON-LD `Article` + `BreadcrumbList` / `Blog`.
- **`experiencias.html#preguntas`** — 4 preguntas frecuentes en `<details>`
  nativo + JSON-LD `FAQPage`, enlazadas desde el pie.
- **`legal.html#fotografias`** — sección 7 de créditos fotográficos con las 15
  obras (título, autoría, licencia enlazada, Commons) y nota de retiro.

## Firmas

1. **Botella 3D en el hero** — Three.js (`LatheGeometry`, material físico,
   PMREM, etiqueta canvas con vino/añada/altitud reales) sobre la fotografía del
   valle. Carga diferida tras `load` + 650 ms + idle, sólo en desktop con
   puntero fino y sin `prefers-reduced-motion`; render on demand, sin loop
   continuo. Si no hay WebGL o es por software queda la botella WebP.
2. **El descenso** — GSAP + ScrollTrigger inyectados al acercarse la sección
   (sólo desktop); el CSS ya deja el layout sticky, GSAP lee progreso y conmuta
   paso, número y altitud. `prefers-reduced-motion` y móvil usan el apilado
   estático en CSS antes del primer pintado.
3. **Altímetro de scroll** — riel vertical con cota interpolada, punto de
   posición y nombre del capítulo; en papel la cota vive en el eyebrow.
4. **Cursor propio y velo de transición** — cursor con anillo y punto
   (`mix-blend-mode: difference`) sólo con puntero fino; velo que cae al salir y
   se levanta al entrar, ignorando externos, anclas, modificadores, `_blank` y
   descargas. Ambos se apagan con `prefers-reduced-motion`.
5. **Ventana de guarda** — barra 2026–2035 con pico marcado y año en curso;
   ficha, cava y comparador leen el mismo dato.
6. **Sellos de añada** — círculo tipográfico con cosecha y altitud.
7. **Fotografía de ambientación con crédito** — 42 WebP + 6 AVIF en hero,
   leyendas «Ambientación» en cada pieza, `legal.html#fotografias` y
   `CREDITS.md`; recorte que excluye carteles reales.
8. **Mapa de parcelas** (`plots.js`) — 8 bloques y 8 pestañas sincronizadas por
   `data-active`; panel único visible; hover enlaza bloque y pestaña; flechas,
   Inicio y Fin; guardar en cava desde el panel.
9. **Cuaderno** (`journal.js`) — filtros normalizados por `data-kicker` con
   contador y «Todas»; barra de lectura calculada sobre el rango del artículo
   (posición sticky bajo el header, `aria-valuenow` 0–100); copiar enlace con
   Clipboard API y respaldo `textarea`, estado accesible que se limpia solo.
10. **Placas y botellas generadas** — `tools/art.py` (hero clásico, `og.jpg`,
    placa de cordillera) y botellas WebP 320×1040 con alfa desde `bottleSvg`
    (`qa/bottles.mjs` → `tools/bottles_webp.py`); `bottleSvg` queda para el
    visor 3D y como fuente.

## Motion

- Entrada de hero: `hero-rise` / `hero-veil` / `draw-cota` (una vez, con causa).
- Reveals por IntersectionObserver, barras que crecen, hover de tarjeta,
  botones con fill deslizante, subrayado animado en enlaces de flecha.
- Nuevos: transición de panel/ficha del mapa, zoom suave de fotos en tarjetas
  del cuaderno, tarjetas «explorar» con desplazamiento de imagen y flecha.
- Scroll narrativo sólo en el descenso; nada de parallax decorativo.
- `prefers-reduced-motion`: estado final, sin velo, sin cursor, sin GSAP,
  descenso apilado, transiciones a cero.

## 3D

- **Hero:** botella Three.js en desktop sobre la fotografía real; fallback
  WebP. `?hero3d=1` fuerza la carga para QA; `?no3d` la apaga.
- **Visor de ficha:** opt-in, `LatheGeometry`, etiqueta en canvas, entorno
  equirectangular generado en runtime; Three.js se importa sólo al abrir el
  visor; si no hay WebGL, queda la ilustración WebP.

## Rendimiento y assets

- HTML 633 KB (26 páginas), CSS 140 KB; fotos 42 WebP + 6 AVIF; fuentes 136 KB
  tras subset.
- Hero AVIF: 84 KB (1600w desktop) y 64 KB (900w móvil) frente a 161 y 129 KB en
  WebP; el WebP queda como respaldo. El `preload` también es AVIF.
- Three.js y GSAP nunca se cargan en móvil ni en `prefers-reduced-motion`.
- Lighthouse (headless, sin GPU, servidor local sin compresión; detalle y
  salvedades en README): home desktop **67 / 76 / 91** (mediana 76), home móvil
  **66 / 72 / 78** (mediana 72), a11y / best-practices / SEO **100** en todas;
  páginas nuevas desktop **98–100** (viñedos, diario, nota, ficha) y móvil
  **82–92** (viñedos, nota). TBT muy variable por SwiftShader (0,23–2,45 s en
  home); `diario.html` y la ficha de vino: 100 con TBT 0–90 ms.

## Páginas (26)

`index` · `vinos` · 8 fichas `vino-*` · `bodega` · `vinedos` · `diario` ·
4 notas `diario-*` · `cava` · `maridajes` · `comparar` · `experiencias` ·
`club` · `tienda` · `contacto` · `legal` · `404`.

## Funciones REAL

- **Buscador global** (⌘K / Ctrl+K): índice en memoria de vinos, páginas,
  experiencias y las 4 notas del Cuaderno; navegación por teclado, sin red.
- **Mapa de parcelas**: 8 bloques y fichas sincronizadas, teclado, hover,
  guardar en cava; enlaza cada parcela con su vino.
- **Cuaderno**: filtros por sección con contador, barra de lectura por scroll,
  copiar enlace con estado accesible, vinos y lecturas relacionadas.
- **Cava personal**: guardar etiquetas, estado de guarda calculado por año en
  curso (guardar / en su punto / beber ahora / fuera de ventana), resumen y
  sugerencia de la casa.
- **Motor de maridaje**: 17 platos con reglas explícitas de peso, grasa, sal,
  dulzor, picante, humo y afinidad de tipo; tres mejores con puntaje y motivo.
- **Comparador**: hasta tres vinos, enlace compartible `?ids=`, valor que
  conviene por fila (precio, guarda, ventana).
- **Catálogo**: filtros por tipo, varietal, cosecha y precio, orden, contador y
  estado vacío.
- **Carrito persistente** + checkout demo con validación, envío por provincia y
  código de pedido.
- **Reserva de degustación**: experiencia → fecha → horario → datos →
  confirmación con cupo real por franja, lunes cerrado, `.ics` descargable;
  FAQ con cuatro respuestas y `FAQPage`.
- **Club**: niveles, cupo y solicitud con validación.
- **Formularios** con errores por campo y foco al primero.
- **Altímetro**, cursor propio, velo de transición y menú overlay con buscador,
  herramientas e información.

## SIMULADO (rotulado en la UI)

- Pago: no hay pasarela. El pedido queda en el dispositivo con código.
- Stock: cantidades ficticias declaradas como demostración.
- Testimonios, prensa y premios: no se inventan. No se usan.
- Bodega, enóloga, parcelas, cosechas, precios, direcciones y cifras: ficción
  de demostración, declarada en el pie de cada página.
- **Fotografías**: ambientación real de Mendoza (Commons, CC/PD) que no retrata
  la bodega ficticia; las notas del Cuaderno llevan «Nota de demostración del
  cuaderno de altura». El visor 3D y las botellas son ilustraciones generadas.
- El mapa de parcelas es una ilustración SVG propia (no hay embed de mapas ni
  datos catastrales).

## Stack

HTML multipágina generado por `tools/build.mjs` desde datos + parciales; CSS
concatenado en `assets/css/site.css`; JS en módulos ES con carga por marcador;
fotografía revelada con Python (numpy + Pillow + AVIF) y fuentes recortadas con
fonttools; arte generado con Python; Three.js y GSAP vendorizados en `vendor/`
y cargados sólo on-demand. Sin frameworks, sin CDN.
