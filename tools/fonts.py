#!/usr/bin/env python
"""ALTAVIÑA — fuentes autoalojadas: subset al juego de caracteres real del sitio.

Toma los woff2 latinos completos de `tools/fonts-master/` (Fraunces variable
romana + itálica e Instrument Sans variable, SIL OFL) y escribe en
`assets/fonts/` el mismo variable font recortado a los glifos que el sitio usa:
todo el texto de los HTML generados, los módulos JS (etiquetas de canvas,
mensajes, aria) más un margen de signos y letras acentuadas.

Uso (desde altavina/; correr después de `node tools/build.mjs` si cambia copy):
  python tools/fonts.py
Requiere fonttools (`pip install fonttools brotli`).
"""
import html
import re
import sys
from pathlib import Path

sys.stdout = __import__("io").TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
MASTER = ROOT / "tools" / "fonts-master"
OUT = ROOT / "assets" / "fonts"
FILES = [
    "fraunces-latin.woff2",
    "fraunces-italic-latin.woff2",
    "instrument-sans-latin.woff2",
]
# margen para copy futuro y signos que suelen colarse en datos o formatos
EXTRA = " 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzÁÉÍÓÚÜÑáéíóúüñ¿¡«»·—–°×′″→↗↑↓←©®™§%$€…«»“”‘’−⌘─✕\u00a0"


def charset():
    chars = set(EXTRA)
    for p in ROOT.glob("*.html"):
        t = p.read_text(encoding="utf-8")
        t = re.sub(r"<script[\s\S]*?</script>|<style[\s\S]*?</style>", " ", t)
        chars.update(html.unescape(t))
    for p in (ROOT / "assets" / "js").rglob("*.js"):
        chars.update(p.read_text(encoding="utf-8"))
    return "".join(sorted(c for c in chars if ord(c) >= 32 and c not in "\ufeff\u200b\u200d"))


def main():
    text = charset()
    print(f"glifos de texto: {len(set(text))} caracteres únicos")
    for name in FILES:
        src = MASTER / name
        dst = OUT / name
        opts = subset.Options()
        opts.flavor = "woff2"
        opts.layout_features = ["*"]  # conserva ligaduras, alternates y kerning
        opts.notdef_outline = True
        opts.recalc_bounds = True
        font = subset.load_font(str(src), opts)
        sub = subset.Subsetter(options=opts)
        sub.populate(text=text)
        sub.subset(font)
        subset.save_font(font, str(dst), opts)
        before = src.stat().st_size / 1024
        after = dst.stat().st_size / 1024
        print(f"  ✓ {name:<28} {before:5.1f} KB → {after:5.1f} KB")
    print("OK · fuentes recortadas al juego de caracteres del sitio")


if __name__ == "__main__":
    main()
