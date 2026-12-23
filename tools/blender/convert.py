"""ALTAVIÑA — convierte los renders finales de Blender a WebP para la web.

Uso: python tools/blender/convert.py
Lee _qa/render/final/ y escribe en assets/img/render/.
Idempotente: sólo procesa los PNG que existan.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "_qa" / "render" / "final"
OUT = ROOT / "assets" / "img" / "render"

WINES = ["cima-1210", "pedernal", "noche-alta", "hormiga-negra", "cota-1180", "altavina-malbec"]


def save(im, path, quality, alpha=False):
    path.parent.mkdir(parents=True, exist_ok=True)
    if alpha:
        im.save(path, "WEBP", quality=quality, method=6, alpha_quality=95, exact=True)
    else:
        im.save(path, "WEBP", quality=quality, method=6)
    print(f"  {path.relative_to(ROOT)}  {im.size[0]}x{im.size[1]}  {path.stat().st_size / 1024:.0f} KB")


def main():
    for wine in WINES:
        hero = SRC / f"{wine}-hero.png"
        if hero.exists():
            im = Image.open(hero).convert("RGBA")
            for w in (640, 480):
                h = round(im.size[1] * w / im.size[0])
                resized = im if im.size[0] == w else im.resize((w, h), Image.LANCZOS)
                save(resized, OUT / f"{wine}-hero-{w}.webp", 90, alpha=True)
        beauty = SRC / f"{wine}-beauty.png"
        if beauty.exists():
            im = Image.open(beauty).convert("RGB")
            save(im, OUT / f"{wine}-beauty.webp", 88)

    tt_src = SRC / "turntable"
    if tt_src.exists():
        frames = sorted(tt_src.glob("frame-??.png"))
        for f in frames:
            im = Image.open(f).convert("RGBA")
            save(im, OUT / "turntable" / f"{f.stem}.webp", 86, alpha=True)
        print(f"turntable: {len(frames)} fotogramas")


if __name__ == "__main__":
    main()
