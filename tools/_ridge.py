# Regenera sólo la placa de la finca (sin tocar hero ni OG).
# Mismo resultado que la parte "ridge" de tools/art.py → assets/img/plates/plate-ridge.webp
from PIL import Image
import art

ridge = art.make_ridge()
ridge.thumbnail((1800, 100000), Image.LANCZOS)
out = art.PLATES / "plate-ridge.webp"
ridge.save(out, quality=80, method=6)
print(f"plate-ridge.webp  {out.stat().st_size // 1024} KB  {out}")
