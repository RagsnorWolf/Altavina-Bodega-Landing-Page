# Convierte los PNG 2x de botella (qa/bottles.mjs) a WebP con alfa.
# Uso: python tools/bottles_webp.py  — deja assets/img/bottles/<id>.webp y no borra los PNG.
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent / "assets" / "img" / "bottles"
total = 0
for png in sorted(root.glob("*.png")):
    im = Image.open(png).convert("RGBA")
    # recorte: el PNG es 320x1040; la botella ocupa 320x1040 exactos
    out = png.with_suffix(".webp")
    im.save(out, "WEBP", quality=86, method=6, alpha_quality=95)
    total += out.stat().st_size
    print(f"{png.stem:22} {im.size[0]}x{im.size[1]}  {out.stat().st_size:6} B")
print(f"total webp: {total} B")
