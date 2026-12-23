# ALTAVIÑA — dossier de altura · demo v5

Sitio de marca completo para una bodega ficticia de Los Chacayes, Valle de Uco
(Mendoza): **9 vinos de parcela** (8 parcelas), bodega, mapa interactivo de
viñedos, cuaderno de altura con 4 notas, cava, maridajes, experiencias con
reserva y preguntas frecuentes, club privado, tienda y comparador. Construido
como **demo de portfolio** para RagsDigital. Todos los datos —vinos, precios,
parcelas, personas, direcciones y teléfonos— son inventados y están declarados
como ficción de demostración en el pie.

- **En vivo:** <https://altavina.vercel.app/>
- **Repositorio:** <https://github.com/RagsnorWolf/Altavina-Bodega-Landing-Page>
- Dirección creativa y alcance: `DIRECTION.md` (v4 + nota v5)
- Créditos fotográficos y de renders: `CREDITS.md` y `legal.html#fotografias`

La dirección creativa es **«Cota»**: un dossier técnico montado con criterio de
cine, seccionado por metros de altura. El scroll es un descenso; el altímetro de
la derecha interpola la cota entre secciones. La v4 sumó **fotografía real de
ambientación** (Wikimedia Commons, licencias CC/PD, gradada a la paleta), el
**mapa interactivo de parcelas** (`vinedos.html`) y el **Cuaderno de altura**
(`diario.html` + 4 notas), más FAQ y créditos. La **v5** reemplaza la botella
procedural por **renders fotorrealistas hechos en Blender 5.3.1 (Cycles, CPU)**:
retratos de estudio (hero y giro) y escenas de bodega al atardecer, y convierte
la portada en un **carrusel de tres vinos
destacados** con giro arrastrable de 11 fotogramas y suma la novena etiqueta,
**Hormiga Negra** (Parcela 9 · La Alta, 1.210 m), con la sección
**«04 — Edición limitada»**.

- Fuente de verdad del catálogo: `assets/js/data/wines.js`
- Fuente de verdad de maridajes: `assets/js/data/pairings.js`
- Fuente de verdad de experiencias: `assets/js/data/experiences.js`
- Fuente de verdad del cuaderno: `assets/js/data/journal.js`
- Fuente de verdad de parcelas: `assets/js/data/plots.js`

## Stack

| Capa | Decisión |
|---|---|
| HTML | Estático multipágina (**26 páginas de contenido + `404.html` = 27 archivos**) generado por `tools/build.mjs` desde datos + parciales |
| CSS | 8 parciales concatenados a `assets/css/site.css` (161 KB): `fonts, tokens, base, layout, components, pages, motion, chrome` |
| JS | ES modules nativos; `main.js` descarga por marcador sólo los módulos que la página usa (21 módulos) |
| Motion | CSS + IntersectionObserver; **GSAP + ScrollTrigger** vendorizados y cargados sólo al acercarse el descenso, sólo en desktop. `prefers-reduced-motion` deja todo en estado final |
| Tipografía | Fraunces variable (romana + itálica) e Instrument Sans variable, woff2 self-hosted **recortados con fonttools** al juego de caracteres real del sitio (136 KB; maestros latinos en `tools/fonts-master/`); la itálica se precarga |
| Fotografía | 16 piezas de ambientación desde **14 fotos CC/PD de Wikimedia Commons** (autores y licencias en `CREDITS.md`): 42 WebP responsivos + 6 AVIF para el hero. `tools/photos.py` revela (recorte, grading, export), `photos.js` y `credits.js` se generan. Nunca se presentan como la bodega ficticia |
| Renders de producto | **Blender 5.3.1 + Cycles (CPU)**, script reproducible `tools/blender/scene.py`: 3 heroes transparentes (420×1260 → WebP de 640/480 px), 3 escenas de bodega (780×1040 → WebP, `--set campo`) y un giro de **11 fotogramas** de Cota 1180 (330×990 → WebP). Botella, vidrio, vino, cápsula, etiqueta, copa, mesa de nogal, follaje, barricas, uvas, aceitunas y corchos se construyen por código; las etiquetas (color, foil, rugosidad, relieve) se dibujan con `tools/blender/label.py`. Único recurso externo: HDRI `Studio Small 08` de Poly Haven (CC0) para los retratos y el giro. No son fotografías de productos reales |
| Arte generado | `tools/art.py` (placa de cordillera, `og.jpg`), botellas WebP 320×1040 con alfa (`qa/bottles.mjs` → `tools/bottles_webp.py`), SVG inline de suelos, contornos, sellos y mapas. Sin IA ni stock |
| Datos | `localStorage` para carrito, cava, comparador, reservas, pedidos y formularios |
| 3D en runtime | **Ninguno**: sin Three.js ni WebGL. Lo tridimensional son los renders de Blender y el giro de 11 fotogramas |
| Navegación | Cursor propio + velo de transición entre páginas (`chrome.js`), sólo puntero fino |
| Hosting | Vercel estático (`vercel.json` con CSP, HSTS, Permissions-Policy y caché por tipo de asset); el repo se publica en GitHub y Vercel despliega `main` |

Sin build step para servir: cualquier servidor estático funciona. `tools/build.mjs`
sólo se corre cuando cambian datos, parciales o CSS.

## Páginas (27 archivos · 26 URLs en sitemap)

| Ruta | Contenido |
|---|---|
| `index.html` | **Hero carrusel** con tres vinos destacados (Hormiga Negra, Cota 1180, Altavina Malbec) en render Blender: autoplay de 7,2 s con barra de progreso, flechas, teclado, dots, swipe, contadores, partículas en canvas 2D y **arrastre del giro de Cota 1180** sobre 11 fotogramas. Sigue: manifiesto, **el descenso** (pin+scrub 1.210→1.180), finca en papel con banda fotográfica, catálogo destacado, **04 — Edición limitada** (Hormiga Negra, 3.200 botellas), proceso, **06 Cuaderno y viñedos**, cava, experiencias, club, visitas |
| `vinos.html` | Catálogo de **9 etiquetas** con filtros (tipo, varietal, cosecha, precio), orden, contador y estado en URL; las 3 etiquetas con render muestran su botella renderizada |
| `vino-<id>.html` | **9 fichas**: estructura en barras, ventana de guarda, suelo, cata, maridaje, fotografía de ambientación con crédito, ficha técnica. Hormiga Negra, Cota 1180 y Altavina Malbec llevan render de bodega (`assets/img/render/`); **Cota 1180** suma el visor de 11 fotogramas. Las otras 6 usan botella WebP con alfa |
| `bodega.html` | Historia, equipo, proceso por etapas, cronología, placas técnicas, bandas y dúo fotográfico con créditos |
| `vinedos.html` | **Mapa interactivo de 8 parcelas** (SVG + pestañas + fichas sincronizadas, teclado, guardar en cava), bandas y enlaces a los 9 vinos |
| `diario.html` | **Cuaderno de altura**: nota destacada, 4 notas, filtros por sección con contador y estado vacío accesible |
| `diario-<slug>.html` | 4 notas (altura y acidez, caliza, vendimia nocturna, ventana de guarda): prosa, figuras con crédito, barra de lectura, copiar enlace, vinos y lecturas relacionadas, JSON-LD `Article` |
| `cava.html` | Herramienta de cava personal: estado de guarda por año en curso, resumen y sugerencia; split fotográfico con crédito |
| `maridajes.html` | Motor de maridaje: 17 platos, reglas de peso/grasa/sal/picante/humo, tres mejores con puntaje; banda de racimo |
| `experiencias.html` | 4 experiencias, wizard de reserva en 3 pasos con calendario, cupos por franja y `.ics`; **FAQ** (`#preguntas`, 4 `<details>` + JSON-LD `FAQPage`) |
| `club.html` | 3 niveles de membresía, cupo restante, formulario de solicitud y banda de portón |
| `tienda.html` | Carrito editable, envío por provincia, checkout demo con validación y código de pedido |
| `comparar.html` | Hasta tres vinos, enlace compartible `?ids=`, valor que conviene por fila |
| `contacto.html` | Canales, formulario con validación por campo, horarios, mapa SVG de la finca, banda de camino |
| `legal.html` | Términos, privacidad, aviso de demo, **§7 créditos fotográficos** (15 obras con autoría, licencia y Commons) y **§8 créditos de renders** (Blender + HDRI Poly Haven CC0) |
| `404.html` | Salida con buscador y enlaces útiles (no va en el sitemap) |

## Estructura

```
altavina/
  *.html                  27 páginas generadas (26 de contenido + 404)
  vercel.json             headers de seguridad (CSP, HSTS, Permissions-Policy) y caché
  robots.txt · sitemap.xml · favicon.ico
  assets/
    css/                  8 parciales fuente + site.css concatenado
    fonts/                3 woff2 variables recortados (subset) ~136 KB
    img/
      render/             3 heroes transparentes (480/640 WebP), 3 beauty (WebP)
                          y turntable/ (11 fotogramas WebP de Cota 1180)
      bottles/            9 botellas WebP 320×1040 con alfa (~11 KB c/u)
      photos/             42 WebP + 6 AVIF (hero) · 16 piezas de ambientación
      plates/             plate-ridge.webp (1800 px)
      og.jpg · favicon.svg
    js/
      data/               8 módulos: wines, pairings, experiences, journal, plots,
                          site, photos, credits (estos dos generados por photos.py)
      modules/            21 módulos: nav, cart, cellar, compare, search, catalog,
                          pairing, booking, shop, forms, wine, viewer, altimeter,
                          reveal, store, ui, chrome (cursor+velo), hero, descent,
                          plots (mapa), journal (cuaderno)
      main.js             carga por marcador
  tools/
    build.mjs             27 páginas, CSS, sitemap (26 URLs), robots
    parts.mjs             head (preloads AVIF/fuentes), header, footer, menú, drawers,
                          buscador, altímetro, card, spec, windowBar, seal, photo,
                          photoCredit
    pages-core.mjs        home (hero carrusel + edición limitada), vinos, ficha, bodega,
                          cava, maridajes
    pages-editorial.mjs   viñedos, diario, notas, mapa de parcelas, tarjetas
    pages-more.mjs        experiencias (+FAQ), club, tienda, comparar, contacto, legal, 404
    photos.py             revelado: caché Commons, recorte, grading, 42 WebP + 6 AVIF,
                          photos.js, credits.js, CREDITS.md
    fonts.py              subset de las 3 fuentes al juego de caracteres del sitio
    fonts-master/         fuentes completas (woff2 latinas + TTF para las etiquetas)
    art.py                placa de cordillera (webp 1800), OG
    _ridge.py             regenera sólo la placa de cordillera
    bottles_webp.py       convierte los PNG de botella (qa/bottles.mjs) a WebP con alfa
    blender/
      label.py            etiquetas 2400×1600: color, foil, rugosidad y relieve
      scene.py            escena Cycles: modos hero, beauty y turntable
      convert.py          PNG finales → WebP en assets/img/render/
      finals.bat          lote final: 3 heroes + 3 beauty + 11 fotogramas
      run.bat             envoltorio de Blender (ruta a blender.exe)
      (hdri/ y textures/ no se versionan; ver «Editar y reconstruir»)
  qa/
    crawl.mjs             crawl de las 27 páginas (títulos, imágenes rotas, overflow,
                          consola, HTTP)
    interactions.mjs      QA de interacción v5 (carrusel, giro, teclado, catálogo,
                          fichas, visor, móvil 390, reduced-motion)
    csp.mjs               valida que la CSP de vercel.json autorice el script inline
                          (hash sha256) de las 27 páginas y que no haya handlers on*
    bottles.mjs           renderiza bottleSvg a PNG 2x con fondo transparente
  vendor/gsap/            gsap.min.js + ScrollTrigger.min.js
  CREDITS.md · DIRECTION.md · README.md
```

## Funciones reales vs. simulación

| Función | Estado |
|---|---|
| Buscador global ⌘K / Ctrl+K | **Real**: índice de vinos, páginas, experiencias y las 4 notas del cuaderno (grupo «Cuaderno»); navegación por teclado, sin red |
| Hero carrusel (`hero.js`) | **Real**: 3 vinos con render Blender; autoplay de 7,2 s con barra de progreso, flechas, teclado, dots y swipe; se pausa en hover, foco, arrastre, fuera de vista o pestaña oculta; contadores animados; partículas en canvas 2D; parallax suave de puntero y scroll; `prefers-reduced-motion` lo deja estático. Sin WebGL |
| Giro de Cota 1180 (`viewer.js`) | **Real como secuencia**: 11 fotogramas pre-renderizados en Blender; se arrastra en el hero y se abre como visor en la ficha (arrastre, flechas, Escape); no es 3D en tiempo real |
| Renders de producto | **Reales como imagen**: renders fotorrealistas de Blender de Hormiga Negra, Cota 1180 y Altavina Malbec (hero transparente y escena de bodega). No son fotografías de productos reales; declarado en `legal.html` y `CREDITS.md` |
| Sección «04 — Edición limitada» | **Real** en la home: ficha editorial de Hormiga Negra con render de bodega y CTA a su ficha |
| Mapa de parcelas (`vinedos.html`) | **Real**: SVG con 8 bloques y 8 pestañas sincronizadas, panel único visible, hover cruzado, flechas/Inicio/Fin con foco, CTA a la ficha y guardar en cava; ilustración propia, sin datos catastrales |
| Cuaderno de altura (`diario.html`) | **Real**: 4 notas, filtro normalizado por sección con contador y estado vacío; lectura con barra de progreso (`aria-valuenow`) y copiar enlace con estado accesible |
| Cava personal | **Real**: guarda etiquetas, calcula estado por año en curso (guardar / en su punto / beber ahora / fuera de ventana), resumen y sugerencia; `altavina.cellar.v1` |
| Motor de maridaje | **Real**: 17 platos con reglas explícitas de peso, grasa, sal, dulzor, picante, humo y afinidad de tipo; puntaje 4–96 y motivo |
| Comparador | **Real**: hasta 3 vinos, enlace `?ids=`, marca el valor que conviene por fila (precio más bajo, guarda y ventana más largas) |
| Filtros y orden del catálogo | **Real**; persiste en la URL (`tipo, varietal, cosecha, precio, orden`) |
| Altímetro | **Real**: interpola la cota entre secciones por `data-cota`, numera capítulos, se apaga en bandas de papel |
| El descenso | **Real**: pin CSS sticky + progreso ScrollTrigger; en `prefers-reduced-motion` o móvil queda apilado y sin GSAP |
| Cursor y velo | **Real**: cursor con `mix-blend-mode: difference`, velo de transición entre HTML; ignora externos, anclas, modificadores y descargas |
| Carrito y drawer | **Real** en el dispositivo (`altavina.cart.v1`) |
| Reserva de experiencias | **Real como simulación**: cupos por franja, lunes cerrado, anticipación mínima, 90 días de horizonte, código `ALT-XXXXX`, `.ics` descargable; `altavina.bookings.v1` |
| FAQ de experiencias | **Real**: 4 `<details>` nativos + JSON-LD `FAQPage` con las mismas 4 preguntas |
| Checkout de tienda | **Simulación**: valida datos, calcula envío por provincia, emite pedido y vacía el carrito; **no procesa pagos** (`altavina.order.v1`) |
| Formularios de contacto y club | **Simulación**: validación real por campo con foco al primero, guardado local (`altavina.forms.v1`), sin envío a servidor |
| Fotografías de ambientación | **Real**: 16 piezas desde 14 fotos CC/PD de Commons (42 WebP + 6 AVIF de hero), recortadas y gradadas; crédito en la figura/banda, `legal.html#fotografias` y `CREDITS.md`; **no retratan la bodega ficticia** |
| Mapa de la finca | Ilustración SVG (Ruta 92, ripaje, viñedos, norte, escala); sin embed de mapas |
| Testimonios, premios, prensa, métricas | **No se inventaron; el sitio no los declara** |

## Editar y reconstruir

```powershell
cd "D:\Proyectos Ragsnor\Webs Creadas\altavina"

# 1. Editar datos
#    assets/js/data/wines.js · pairings.js · experiences.js · journal.js · plots.js · site.js

# 2. Regenerar las 27 páginas, el CSS concatenado, sitemap y robots
node tools/build.mjs

# 3. Si cambió el copy: recalcular el subset de fuentes (requiere fonttools + brotli)
python tools/fonts.py

# 4. Si cambian las fotos (requiere numpy + Pillow con AVIF y WebP)
python tools/photos.py           # usa la caché _qa/photos/orig/
python tools/photos.py --force   # vuelve a descargar de Commons (thumb.wikimedia.org)

# 5. Si cambia el arte generado (requiere numpy + Pillow)
python tools/art.py
python tools/_ridge.py           # sólo la banda de cordillera

# 6. Si cambian las botellas WebP de las etiquetas sin render (requiere servidor en :4175)
node qa/bottles.mjs && python tools/bottles_webp.py
#    → assets/img/bottles/*.webp ; borrar los PNG de esa carpeta después
```

### Renders Blender (v5)

Requiere **Blender 5.3.1** (ruta `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`
en `run.bat`; ajustar si está en otra carpeta) y Python 3 con Pillow + fonttools.

```powershell
# 1. Etiquetas → tools/blender/textures/ (no versionadas, se regeneran)
python tools/blender/label.py

# 2. HDRI → tools/blender/hdri/studio_small_08_2k.hdr
#    Descargar de https://polyhaven.com/a/studio_small_08 (CC0 1.0)

# 3. Render por lotes → _qa/render/final/ (3 heroes, 3 beauty, 11 fotogramas)
tools\blender\finals.bat

# 4. Convertir a WebP optimizado → assets/img/render/ (+ turntable/)
python tools/blender/convert.py
```

`finals.bat` y `run.bat` son los scripts usados para los assets finales de la v5
(Cycles CPU, OIDN; 22 muestras en heroes y beauty, 12 en el turntable). Cada
render se puede repetir suelto con `run.bat --mode hero|beauty|turntable --wine <id> …`.
Las tres escenas de bodega (beauty) usan `--set campo` (set natural: mesa de
nogal, jardín al atardecer, barricas, uvas, aceitunas y corchos) con `--yaw 8
--view-height 0.42 --fstop 2.8 --exposure -0.8`; los heroes y el turntable usan
el set de estudio clásico.

## Verificación

Servidor local: `node _kit/serve.mjs altavina 4175` desde la raíz del bench.

| Chequeo | Comando | Resultado |
|---|---|---|
| Interacción v5 | `node qa/interactions.mjs http://127.0.0.1:4175` | `CHECKS 26 · FAIL 0` (hero, turntable, catálogo, 3 fichas con render, visor, móvil 390, reduced-motion, consola limpia) |
| Crawl de 27 páginas | `node qa/crawl.mjs http://127.0.0.1:4175` | `TOTAL 27 · FAIL 0` (0 imágenes rotas, 0 overflow, 0 errores de consola, 0 HTTP ≥ 400) |
| Ids y anclas | sonda propia | 27 páginas, 169 ids, 0 duplicados, 0 anclas huérfanas |
| CSP vs. HTML | `node qa/csp.mjs` | 27 páginas · 27 scripts inline · 1 hash autorizado (`sha256-QjKj/ggDKFnOMIOIiazoomH5Dx675xXy3SoYsjIIzxY=`) · 0 handlers `on*` |
| Publicado | deploy Vercel `altavina.vercel.app` (conectado a `main` del repo) | crawl en vivo `TOTAL 27 · FAIL 0`; interacción en vivo `CHECKS 26 · FAIL 0`; CSP activa con el script inline autorizado (`html.no-js` → `js`), cabeceras HSTS / Permissions-Policy / caché por asset verificadas y 404 personalizado con estado 404 |

## Notas honestas

- **Renders de producto, no fotos.** Las botellas de Hormiga Negra, Cota 1180 y
  Altavina Malbec (hero transparente, escena de bodega al atardecer) y el giro
  de 11 fotogramas de Cota 1180 son piezas propias modeladas y renderizadas en
  Blender 5.3.1 (Cycles, CPU) con `tools/blender/scene.py`; los retratos y el
  giro usan como entorno el HDRI CC0 *Studio Small 08* de Sergej Majboroda
  (Poly Haven) y las escenas de bodega usan una escena natural modelada por el
  mismo script. No son fotografías de productos reales.
  El resto de las etiquetas usa botellas WebP generadas desde `bottleSvg`.
- **Fotografía real, pero de ambientación.** Las 16 piezas vienen de 14 fotos
  de Wikimedia Commons con licencias CC / dominio público verificadas (ver
  `CREDITS.md`); ilustran el paisaje y el oficio vitivinícola de Mendoza y **no**
  la bodega ficticia Altavina ni sus vinos. Cada figura o banda lo declara
  («Ambientación») y lleva autoría, licencia y enlace; el listado completo está
  en `legal.html#fotografias`. El recorte de `bodega-piedra` excluye el cartel
  de una bodega real que figura en el original. Sin IA generativa.
- **Sin 3D en tiempo real.** La v5 retiró Three.js del sitio: el hero y la ficha
  de Cota 1180 usan renders e imágenes pre-renderizadas. No hay WebGL ni Canvas
  WebGL; las partículas del hero son Canvas 2D.
- **El hero sirve AVIF primero y WebP como respaldo** vía `<picture>` (dirección
  de arte: 16:9 en desktop, 3:4 en móvil) con `preload` AVIF + `imagesrcset`.
  Pesos: `hero-valle-1600.avif` 84 KB (vs 161 KB WebP), `hero-valle-m-900.avif`
  64 KB (vs 129 KB WebP). Si el navegador no soporta AVIF, el preload se ignora
  y entra el `<source type="image/webp">`.
- **Fuentes recortadas.** Los tres woff2 son variables (Fraunces `opsz`+`wght`,
  Instrument Sans `wght`) recortados con `tools/fonts.py` al juego de caracteres
  real del copy y los módulos, conservando `fvar`/`gvar`, kerning y ligaduras;
  los maestros latinos completos quedan en `tools/fonts-master/`. Si se agrega
  copy con caracteres nuevos, correr `python tools/fonts.py` después del build.
- **El Cuaderno es ficción declarada.** Las 4 notas llevan «Nota de demostración
  del cuaderno de altura»; autores y hechos son inventados para la marca demo.
  Los vinos enlazados, la barra de lectura y el copiar enlace son funciones
  reales sobre ese contenido.
- **El mapa de parcelas es ilustrativo.** Es un SVG propio con 8 bloques,
  superficies y cotas ficticias; no hay datos catastrales ni embed de mapas.
- **El correo `visitas@altavina.example` usa el dominio reservado `.example`**
  a propósito: la bodega es ficticia y el sitio no envía correos reales. El
  dominio canónico del sitio publicado sí es `https://altavina.vercel.app`.
- **Datos guardados en el navegador.** Carrito, cava, comparador, reservas,
  pedidos y formularios viven en `localStorage`; no hay backend ni envío a
  servidor. Un entorno real necesita API, pasarela de pago y calendario con
  disponibilidad de servidor.
- **Los textos legales son una base de demo**, no asesoría legal.
- **Los datos de la bodega son ficción declarada**; cualquier parecido con una
  bodega real es coincidencia.
- **El repo no versiona** `_qa/` (capturas, renders intermedios, cachés), el
  HDRI de Poly Haven ni las texturas de etiqueta generadas: se reconstruyen con
  los pasos de arriba. `tools/` y `qa/` quedan fuera del deploy de Vercel vía
  `.vercelignore`.
