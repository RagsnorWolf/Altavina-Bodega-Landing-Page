#!/usr/bin/env python
"""ALTAVIÑA — revelado fotográfico.

Descarga las fuentes con licencia Creative Commons / dominio público desde
Wikimedia Commons (cacheadas en _qa/photos/orig/), las recorta, las gradúa a
la paleta de la casa y exporta WebP responsivos en assets/img/photos/.
El hero se exporta además en AVIF (el <picture> lo elige primero).

Salidas:
  assets/img/photos/<nombre>-<ancho>.webp
  assets/img/photos/hero-valle*-<ancho>.avif
  assets/js/data/photos.js    (dimensiones y anchos disponibles)
  assets/js/data/credits.js   (créditos: obra, autoría, licencia, enlace)

Uso (desde altavina/):  python tools/photos.py [--force]
Requiere numpy + Pillow.
"""
import io
import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
ORIG = ROOT / "_qa" / "photos" / "orig"
OUT = ROOT / "assets" / "img" / "photos"
ORIG.mkdir(parents=True, exist_ok=True)
OUT.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "RagsDigitalPortfolioDemo/1.0 (demo; contact demo@example.com)"}
FORCE = "--force" in sys.argv

# ── fuentes (metadatos verificados contra la API de Commons) ────────────────

SOURCES = {
    "valle": {
        "title": "File:Los Pioneros Vineyard 2.jpg",
        "author": "PP2025",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "page": "https://commons.wikimedia.org/wiki/File:Los_Pioneros_Vineyard_2.jpg",
    },
    "vinedo": {
        "title": "File:Vineyard in Mendoza, Argentina.jpg",
        "author": "David (Flickr)",
        "license": "CC BY 2.0",
        "license_url": "https://creativecommons.org/licenses/by/2.0/",
        "page": "https://commons.wikimedia.org/wiki/File:Vineyard_in_Mendoza,_Argentina.jpg",
    },
    "bodega": {
        "title": "File:ALTURA Argentina Wine Tourism - Bodega Septima - panoramio.jpg",
        "author": "ArgentinaWineTourism (panoramio)",
        "license": "CC BY-SA 3.0",
        "license_url": "https://creativecommons.org/licenses/by-sa/3.0/",
        "page": "https://commons.wikimedia.org/wiki/File:ALTURA_Argentina_Wine_Tourism_-_Bodega_Septima_-_panoramio.jpg",
    },
    "barricas": {
        "title": "File:Gevorkian Winery Wine Tasting hall.jpg",
        "author": "Narek75",
        "license": "CC BY-SA 4.0",
        "license_url": "https://creativecommons.org/licenses/by-sa/4.0/",
        "page": "https://commons.wikimedia.org/wiki/File:Gevorkian_Winery_Wine_Tasting_hall.jpg",
    },
    "cava": {
        "title": "File:Underground wine cellar of Pontet-Canet.jpg",
        "author": "seligmanwaite (Flickr)",
        "license": "CC BY 2.0",
        "license_url": "https://creativecommons.org/licenses/by/2.0/",
        "page": "https://commons.wikimedia.org/wiki/File:Underground_wine_cellar_of_Pontet-Canet.jpg",
    },
    "racimo": {
        "title": "File:Malbec grapes.jpg",
        "author": "Ian L (Flickr)",
        "license": "CC BY 2.0",
        "license_url": "https://creativecommons.org/licenses/by/2.0/",
        "page": "https://commons.wikimedia.org/wiki/File:Malbec_grapes.jpg",
    },
    "lamina": {
        "title": "File:Malbec - Joseph Daurel.jpg",
        "author": "Imprimerie A. Bellier & Cie, Bordeaux (lámina botánica, s. XIX)",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "page": "https://commons.wikimedia.org/wiki/File:Malbec_-_Joseph_Daurel.jpg",
    },
    "porton": {
        "title": "File:ALTURA Argentina Wine Tourism - Bodega Otero Ramos - panoramio.jpg",
        "author": "ArgentinaWineTourism (panoramio)",
        "license": "CC BY-SA 3.0",
        "license_url": "https://creativecommons.org/licenses/by-sa/3.0/",
        "page": "https://commons.wikimedia.org/wiki/File:ALTURA_Argentina_Wine_Tourism_-_Bodega_Otero_Ramos_-_panoramio.jpg",
    },
    "camino": {
        "title": "File:Viñas en Tupungato Mendoza.jpg",
        "author": "Daniel Velasquez",
        "license": "CC BY-SA 4.0",
        "license_url": "https://creativecommons.org/licenses/by-sa/4.0/",
        "page": "https://commons.wikimedia.org/wiki/File:Vi%C3%B1as_en_Tupungato_Mendoza.jpg",
    },
    "archivo": {
        "title": "File:Vineyard, Mendoza Argentine (4724573081).jpg",
        "author": "OSU Special Collections & Archives (Flickr Commons)",
        "license": "Sin restricciones conocidas",
        "license_url": "https://www.flickr.com/commons/usage/",
        "page": "https://commons.wikimedia.org/wiki/File:Vineyard,_Mendoza_Argentine_(4724573081).jpg",
    },
    "aereo": {
        "title": "File:Distrito de Uco 09954.jpg",
        "author": "Waterloo1883",
        "license": "CC BY 4.0",
        "license_url": "https://creativecommons.org/licenses/by/4.0/",
        "page": "https://commons.wikimedia.org/wiki/File:Distrito_de_Uco_09954.jpg",
    },
    "atardecer": {
        "title": "File:Viñedos de Mendoza.jpg",
        "author": "xxxx (Flickr)",
        "license": "CC BY-SA 2.0",
        "license_url": "https://creativecommons.org/licenses/by-sa/2.0/",
        "page": "https://commons.wikimedia.org/wiki/File:Vi%C3%B1edos_de_Mendoza.jpg",
    },
    "barriles": {
        "title": "File:Bodegas de Cafayate.jpg",
        "author": "aaepstein (Flickr)",
        "license": "CC BY 2.0",
        "license_url": "https://creativecommons.org/licenses/by/2.0/",
        "page": "https://commons.wikimedia.org/wiki/File:Bodegas_de_Cafayate.jpg",
    },
    "cava-cafayate": {
        "title": "File:Cava en bodega de Cafayate (Argentina).jpg",
        "author": "travelwayoflife (Flickr)",
        "license": "CC BY-SA 2.0",
        "license_url": "https://creativecommons.org/licenses/by-sa/2.0/",
        "page": "https://commons.wikimedia.org/wiki/File:Cava_en_bodega_de_Cafayate_(Argentina).jpg",
    },
}

# ── piezas de salida ─────────────────────────────────────────────────────────
# source, ratio (w/h), widths, grade, focus (x,y), crop (top,right,bottom,left) en fracción, zoom (recorte extra)

ASSETS = [
    # hero: la foto del valle, fondo del hero en escritorio y móvil.
    # Además del WebP se exporta AVIF (casi la mitad de peso): el <picture> lo
    # sirve primero y el WebP queda como respaldo.
    {"name": "hero-valle", "label": "El valle al atardecer", "source": "valle", "ratio": 16 / 9,
     "widths": [960, 1600, 2400], "grade": "dusk", "focus": (0.5, 0.5), "crop": (0, 0, 0.075, 0), "q": 74, "avif": 46},
    {"name": "hero-valle-m", "label": "El valle al atardecer (vertical)", "source": "valle", "ratio": 3 / 4,
     "widths": [480, 900, 1200], "grade": "dusk", "focus": (0.5, 0.44), "crop": (0, 0, 0.075, 0), "q": 74, "avif": 46,
     "credit": False},
    # banda editorial de la home (sección de papel)
    {"name": "valle-banda", "label": "Viñedo al pie de la cordillera", "source": "valle", "ratio": 21 / 9,
     "widths": [960, 1600, 2400], "grade": "warm", "focus": (0.5, 0.46), "crop": (0, 0, 0.075, 0), "q": 76},
    {"name": "vinedo-andes", "label": "Hileras de viña frente a los Andes", "source": "vinedo", "ratio": 3 / 2,
     "widths": [640, 1000, 1600, 2200], "grade": "warm", "focus": (0.5, 0.55), "q": 76},
    # recorte derecho: excluye el cartel de la bodega real que aparece en el original
    # (x0 = 0,4037 del ancho; encuadre 16:9 sobre el ala de piedra y la cordillera)
    {"name": "bodega-piedra", "label": "Ala de piedra de una bodega al caer la tarde", "source": "bodega", "ratio": 16 / 9,
     "widths": [640, 800, 1100], "grade": "dusk", "focus": (0.5, 0.633), "crop": (0, 0, 0, 0.4037), "q": 78},
    {"name": "barricas", "label": "Sala de barricas", "source": "barricas", "ratio": 3 / 2,
     "widths": [640, 1100, 1600], "grade": "cellar", "focus": (0.5, 0.55), "q": 74},
    {"name": "cava-corredor", "label": "Corredor de guarda", "source": "cava", "ratio": 3 / 2,
     "widths": [640, 1100], "grade": "cellar", "focus": (0.5, 0.5), "q": 74},
    {"name": "cava-cafayate", "label": "Barricas apiladas en cava", "source": "cava-cafayate", "ratio": 4 / 3,
     "widths": [640, 1000], "grade": "cellar", "focus": (0.5, 0.5), "q": 74},
    {"name": "barriles", "label": "Barricas de roble al sol", "source": "barriles", "ratio": 3 / 2,
     "widths": [640, 1100, 1600], "grade": "warm", "focus": (0.42, 0.5), "q": 76},
    {"name": "racimo", "label": "Racimo de Malbec", "source": "racimo", "ratio": 3 / 2,
     "widths": [640, 1100, 1600], "grade": "warm", "focus": (0.45, 0.5), "q": 78},
    {"name": "lamina-malbec", "label": "Lámina botánica del Malbec", "source": "lamina", "ratio": 4 / 5,
     "widths": [400, 720], "grade": "plate", "focus": (0.5, 0.5), "q": 80},
    {"name": "porton", "label": "Portón de la finca al anochecer", "source": "porton", "ratio": 16 / 10,
     "widths": [800, 1400, 2000], "grade": "dusk", "focus": (0.5, 0.55), "q": 76},
    {"name": "camino", "label": "Camino de tierra entre viñedos", "source": "camino", "ratio": 16 / 9,
     "widths": [800, 1400, 2000], "grade": "dusk", "focus": (0.55, 0.5), "q": 76},
    {"name": "archivo", "label": "Viñedo mendocino (archivo)", "source": "archivo", "ratio": 3 / 2,
     "widths": [640, 1100, 1600], "grade": "mono", "focus": (0.5, 0.5), "q": 76},
    {"name": "aereo", "label": "El valle desde la montaña", "source": "aereo", "ratio": 16 / 9,
     "widths": [800, 1400, 2000], "grade": "warm", "focus": (0.5, 0.55), "q": 74},
    {"name": "atardecer", "label": "Viñedo al anochecer", "source": "atardecer", "ratio": 16 / 9,
     "widths": [800, 1400, 2000], "grade": "ember", "focus": (0.5, 0.6), "q": 74},
]

# ── descarga ─────────────────────────────────────────────────────────────────


def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def fetch_source(key):
    dest = ORIG / f"{key}.jpg"
    if dest.exists() and not FORCE:
        return dest
    src = SOURCES[key]
    last = None
    for attempt in range(4):
        try:
            # Wikimedia Commons devuelve la URL original (upload.wikimedia.org, bloqueada
            # desde esta red) cuando el ancho pedido iguala o supera el original; por eso
            # probamos buckets descendentes y aceptamos sólo URLs de thumb.wikimedia.org.
            pick = None
            for want in (2400, 1920, 1600, 1280, 1024):
                j = api({"action": "query", "titles": src["title"], "prop": "imageinfo",
                         "iiprop": "url|size", "iiurlwidth": str(want), "format": "json"})
                p = next(iter(j["query"]["pages"].values()))
                ii = p["imageinfo"][0]
                turl = ii.get("thumburl") or ""
                if turl.startswith("//"):
                    turl = "https:" + turl
                if "thumb.wikimedia.org" in turl or "/thumb/" in turl:
                    pick = (turl, ii.get("thumbwidth") or want, ii.get("width") or 0)
                    break
            if not pick:
                raise RuntimeError("sin miniatura disponible")
            url, tw, orig_w = pick
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=120) as r:
                data = r.read()
            Image.open(io.BytesIO(data)).verify()
            dest.write_bytes(data)
            print("  ↓", key, f"({len(data)//1024} KB, thumb {tw}px de {orig_w}px)")
            time.sleep(0.9)
            return dest
        except Exception as e:  # reintento con espera
            last = e
            time.sleep(2.5 + attempt * 2)
    raise RuntimeError(f"No se pudo descargar {key}: {last}")


# ── graduación ───────────────────────────────────────────────────────────────

GRADES = {
    # penumbra cálida: sombras ciruela, luces ámbar, verdes apagados (hero y bandas oscuras)
    "dusk": {"contrast": 1.13, "pivot": 0.42, "sat": 0.74, "green": 0.55, "blue": 0.8,
             "shadow": (0.012, 0.004, 0.028), "high": (0.085, 0.028, -0.03), "vignette": 0.42,
             "grain": 0.018, "expo": -0.02},
    # terracota: luz de tarde, más cálido y seco
    "warm": {"contrast": 1.1, "pivot": 0.45, "sat": 0.78, "green": 0.62, "blue": 0.78,
             "shadow": (0.02, 0.01, 0.012), "high": (0.08, 0.035, -0.035), "vignette": 0.3,
             "grain": 0.014, "expo": -0.01},
    # cava: oscuro, contraste alto, sombras violeta y luz ámbar
    "cellar": {"contrast": 1.16, "pivot": 0.4, "sat": 0.72, "green": 0.7, "blue": 0.8,
               "shadow": (0.016, 0.004, 0.026), "high": (0.07, 0.03, -0.02), "vignette": 0.46,
               "grain": 0.02, "expo": -0.02},
    # ascuas: atardecer profundo, sombras ciruela intensas
    "ember": {"contrast": 1.15, "pivot": 0.42, "sat": 0.66, "green": 0.5, "blue": 0.72,
              "shadow": (0.035, 0.004, 0.035), "high": (0.1, 0.035, -0.045), "vignette": 0.4,
              "grain": 0.018, "expo": -0.03},
    # lámina sobre papel: apenas un velo cálido, conserva el original
    "plate": {"contrast": 1.02, "pivot": 0.5, "sat": 0.9, "green": 0.85, "blue": 0.85,
              "shadow": (0.03, 0.015, 0.0), "high": (0.02, 0.01, -0.01), "vignette": 0.12,
              "grain": 0.006, "expo": 0.0},
    # archivo: blanco y negro cálido
    "mono": {"contrast": 1.08, "pivot": 0.46, "sat": 0.0, "green": 0.0, "blue": 0.0,
             "shadow": (0.035, 0.018, 0.006), "high": (0.05, 0.028, 0.0), "vignette": 0.34,
             "grain": 0.04, "expo": 0.0},
}


def grade(img, preset):
    g = GRADES[preset]
    x = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0
    # exposición + contraste en S suave
    x = x * (1.0 + g["expo"])
    c = g["contrast"]
    p = g["pivot"]
    x = np.where(x < p, p - (p - x) * c, p + (x - p) * (1 + (c - 1) * 0.85))
    x = np.clip(x, 0, 1)

    lum = (x * np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)).sum(-1, keepdims=True)

    # saturación global
    x = lum + (x - lum) * g["sat"]

    # domar verdes y azules: se acercan a la luz cálida de la casa
    if g["sat"] > 0:
        rg = np.clip(x[..., 1:2] - np.maximum(x[..., 0:1], x[..., 2:3]), 0, 1)  # exceso de verde
        gx = rg * (1 - g["green"])
        x[..., 1:2] -= gx * 0.55
        x[..., 0:1] += gx * 0.22
        rb = np.clip(x[..., 2:3] - np.maximum(x[..., 0:1], x[..., 1:2]) * 0.8, 0, 1)  # exceso de azul
        bx = rb * (1 - g["blue"])
        x[..., 2:3] -= bx * 0.6
        x[..., 0:1] += bx * 0.16
        x[..., 1:2] += bx * 0.05

    # split toning: sombras y luces
    l2 = np.clip((x * np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)).sum(-1, keepdims=True), 0, 1)
    ws = (1 - l2) ** 2
    wh = l2 ** 2.2
    x = x + ws * np.array(g["shadow"], dtype=np.float32) + wh * np.array(g["high"], dtype=np.float32)

    # viñeta suave
    h, w = x.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx / (w - 1) - 0.5) * 2
    ny = (yy / (h - 1) - 0.5) * 2
    r = np.sqrt(nx * nx * 0.85 + ny * ny)
    vig = np.clip((r - 0.55) / 0.85, 0, 1) ** 1.8 * g["vignette"]
    x = x * (1 - vig[..., None])

    # grano fino determinista
    if g["grain"] > 0:
        rng = np.random.default_rng(1180)
        noise = rng.normal(0, 1, (h, w)).astype(np.float32)
        noise = np.asarray(Image.fromarray(((noise * 0.5 + 0.5).clip(0, 1) * 255).astype(np.uint8))
                           .filter(ImageFilter.GaussianBlur(0.45)), dtype=np.float32) / 255.0 - 0.5
        x = x + noise[..., None] * g["grain"] * (0.55 + 0.45 * (1 - l2))
    return Image.fromarray((np.clip(x, 0, 1) * 255 + 0.5).astype(np.uint8))


# ── recorte ──────────────────────────────────────────────────────────────────


def crop_ratio(img, ratio, focus=(0.5, 0.5), crop=(0, 0, 0, 0), zoom=1.0):
    w, h = img.size
    top, right, bottom, left = crop
    box = (int(w * left), int(h * top), int(w * (1 - right)), int(h * (1 - bottom)))
    img = img.crop(box)
    w, h = img.size
    tw, th = w * zoom, h * zoom
    if w / h > ratio:  # sobra ancho
        cw = int(h * ratio * zoom)
        x0 = int((w - cw) * focus[0])
        x0 = max(0, min(w - cw, x0))
        img = img.crop((x0, 0, x0 + cw, h))
    else:  # sobra alto
        ch = int(w / ratio * zoom)
        y0 = int((h - ch) * focus[1])
        y0 = max(0, min(h - ch, y0))
        img = img.crop((0, y0, w, y0 + ch))
    return img


# ── principal ────────────────────────────────────────────────────────────────


def main():
    manifest = {}
    credits = []
    used_sources = {}
    for old in list(OUT.glob("*.webp")) + list(OUT.glob("*.avif")):
        old.unlink()
    for a in ASSETS:
        key = a["source"]
        if key not in used_sources:
            print("·", key)
            used_sources[key] = Image.open(fetch_source(key)).convert("RGB")
        raw = used_sources[key]
        base = crop_ratio(raw, a["ratio"], tuple(a["focus"]), tuple(a.get("crop", (0, 0, 0, 0))), a.get("zoom", 1.0))
        # graduar a resolución de trabajo razonable (máx 2600 px de ancho) para que sea rápido
        if base.width > 2600:
            base = base.resize((2600, round(base.height * 2600 / base.width)), Image.LANCZOS)
        graded = grade(base, a["grade"])
        ratio = graded.width / graded.height
        sizes = []
        for w in a["widths"]:
            if w > graded.width + 2:  # sin sobremuestreo
                continue
            h = round(w / ratio)
            im = graded.resize((w, h), Image.LANCZOS)
            fname = f"{a['name']}-{w}.webp"
            im.save(OUT / fname, "WEBP", quality=a.get("q", 76), method=6)
            entry = {"w": w, "h": h, "kb": round((OUT / fname).stat().st_size / 1024)}
            if a.get("avif"):
                af = OUT / f"{a['name']}-{w}.avif"
                im.save(af, "AVIF", quality=a["avif"], speed=5)
                entry["avif_kb"] = round(af.stat().st_size / 1024)
            sizes.append(entry)
        base_w = sizes[0]["w"] if len(sizes) == 1 else sizes[min(1, len(sizes) - 1)]["w"]
        base_h = round(base_w / ratio)
        manifest[a["name"]] = {"w": base_w, "h": base_h, "ratio": round(ratio, 4),
                               "widths": [s["w"] for s in sizes], "alt": a["label"],
                               "avif": bool(a.get("avif"))}
        src = SOURCES[key]
        if a.get("credit", True):
            credits.append({
                "key": a["name"], "label": a["label"], "title": src["title"].replace("File:", ""),
                "author": src["author"], "license": src["license"], "licenseUrl": src["license_url"],
                "page": src["page"],
            })
        print(f"  ✓ {a['name']:<14} {graded.width}x{graded.height} → {', '.join(f'{s['w']}w {s['kb']}KB' + (f' · avif {s['avif_kb']}KB' if 'avif_kb' in s else '') for s in sizes)}")

    js_photos = "// ALTAVIÑA — manifiesto de fotografías (generado por tools/photos.py; no editar a mano).\n"
    js_photos += "// name → { w, h, ratio, widths, alt }\n"
    js_photos += "export const PHOTOS = " + json.dumps(manifest, ensure_ascii=False, indent=2) + ";\n"
    (ROOT / "assets" / "js" / "data" / "photos.js").write_text(js_photos, encoding="utf-8")

    js_credits = "// ALTAVIÑA — créditos fotográficos (generado por tools/photos.py; no editar a mano).\n"
    js_credits += "// Fotografías de Wikimedia Commons bajo licencias CC / dominio público, ambientación del sitio.\n"
    js_credits += "export const PHOTO_CREDITS = " + json.dumps(credits, ensure_ascii=False, indent=2) + ";\n"
    (ROOT / "assets" / "js" / "data" / "credits.js").write_text(js_credits, encoding="utf-8")

    # CREDITS.md
    md = ["# ALTAVIÑA — créditos de imagen", "",
          "Fotografías de **Wikimedia Commons** usadas como ambientación del sitio de demostración.",
          "No retratan la bodega ficticia Altavina ni sus vinos: ilustran el paisaje vitivinícola de Mendoza.",
          "Cada pieza fue recortada y graduada al color de la casa; los originales conservan su licencia.", "",
          "| Pieza | Obra original | Autoría | Licencia | Fuente |", "|---|---|---|---|---|"]
    for c in credits:
        md.append(f"| {c['label']} | {c['title']} | {c['author']} | {c['license']} | [Commons]({c['page']}) |")
    md += ["", "Las ilustraciones de botellas, suelos, contornos, sellos y mapas son propias (SVG/PNG generados por código).", ""]
    (ROOT / "CREDITS.md").write_text("\n".join(md), encoding="utf-8")
    print(f"OK · {len(manifest)} piezas · {len(credits)} créditos · photos.js + credits.js + CREDITS.md")


if __name__ == "__main__":
    main()
