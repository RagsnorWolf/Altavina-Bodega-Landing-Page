#!/usr/bin/env python3
"""Genera las etiquetas de ALTAVIÑA para los renders de Blender.

Para cada vino escribe en tools/blender/textures/:
  <id>-label.png        color base (sRGB)
  <id>-label-metal.png  máscara de foil (Non-Color)
  <id>-label-rough.png  rugosidad (Non-Color)
  <id>-label-height.png relieve / estampado (Non-Color)

Las etiquetas se diseñan sabiendo que la textura (2400 x 1600) se envuelve
190° alrededor de la botella: el frente visible por cámara es la franja
central (x ≈ 560..1840). Los laterales llevan ornamento para que el giro del
turntable muestre detalle real.

No usa imágenes externas: papel, grano, foil y relieve se dibujan con Pillow.
"""
from __future__ import annotations

import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps
from fontTools.ttLib import TTFont as FTFont

ROOT = Path(__file__).resolve().parents[2]
FONT_DIR = ROOT / "tools" / "fonts-master"
OUT = ROOT / "tools" / "blender" / "textures"
PREVIEW = ROOT / "_qa" / "render"
OUT.mkdir(parents=True, exist_ok=True)
PREVIEW.mkdir(parents=True, exist_ok=True)

W, H = 2400, 1600

F_SERIF = FONT_DIR / "Fraunces.ttf"
F_SERIF_IT = FONT_DIR / "Fraunces-Italic.ttf"
F_BODONI = FONT_DIR / "BodoniModa.ttf"
F_SANS = FONT_DIR / "InstrumentSans.ttf"

# ── Paletas ───────────────────────────────────────────────────────────────
FOIL_COPPER = {"light": (247, 199, 137), "base": (205, 140, 88), "deep": (128, 78, 46), "metal": True}
FOIL_GOLD = {"light": (250, 221, 152), "base": (214, 172, 92), "deep": (146, 108, 48), "metal": True}

_axis_cache: dict[str, tuple[list[str], dict[str, float]]] = {}


def _axes_info(path: Path):
    key = str(path)
    if key not in _axis_cache:
        f = FTFont(key)
        if "fvar" in f:
            tags = [a.axisTag for a in f["fvar"].axes]
            defaults = {a.axisTag: a.defaultValue for a in f["fvar"].axes}
        else:
            tags, defaults = [], {}
        _axis_cache[key] = (tags, defaults)
    return _axis_cache[key]


def font(path: Path, size: int, **axes) -> ImageFont.FreeTypeFont:
    """Carga una fuente variable eligiendo ejes por tag (opsz, wght, ...)."""
    f = ImageFont.truetype(str(path), size)
    if axes:
        tags, defaults = _axes_info(path)
        if tags:
            vals = [axes.get(tag, defaults[tag]) for tag in tags]
            try:
                f.set_variation_by_axes(vals)
            except Exception:
                pass
    return f


def serif(size: int, weight: float = 400, opsz: float = 144, **kw):
    if F_SERIF.exists():
        return font(F_SERIF, size, wght=weight, opsz=opsz, **kw)
    return font(F_SERIF_IT, size, wght=weight, opsz=opsz, **kw)


def serif_it(size: int, weight: float = 480, opsz: float = 144):
    return font(F_SERIF_IT, size, wght=weight, opsz=opsz)


def sans(size: int, weight: float = 500):
    return font(F_SANS, size, wght=weight)


# ── Texto ─────────────────────────────────────────────────────────────────
def tracked(draw: ImageDraw.ImageDraw, xy, text: str, f, tracking: float, fill, anchor: str = "ms"):
    """Texto con tracking manual. xy = punto de anclaje (m/l/r + s/m/a)."""
    widths = [draw.textlength(ch, font=f) for ch in text]
    total = sum(widths) + tracking * max(0, len(text) - 1)
    x, y = xy
    if anchor[0] == "m":
        x -= total / 2
    elif anchor[0] == "r":
        x -= total
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=f, fill=fill, anchor="l" + anchor[1])
        x += w + tracking
    return total


def tracked_width(draw, text: str, f, tracking: float):
    return sum(draw.textlength(ch, font=f) for ch in text) + tracking * max(0, len(text) - 1)


# ── Papel ─────────────────────────────────────────────────────────────────
def paper_base(top, bottom, seed: int, grain: float = 16.0, mottle: float = 0.55, fibers: int = 2600, fiber_rgb=(255, 245, 232)):
    """Papel con gradiente vertical, manchas suaves, grano fino, fibras y viñeta."""
    grad = Image.linear_gradient("L").resize((W, H), Image.BILINEAR)
    top_img = Image.new("RGB", (W, H), top)
    bot_img = Image.new("RGB", (W, H), bottom)
    img = Image.composite(bot_img, top_img, grad)

    # manchas amplias de tintura (baja frecuencia)
    small = Image.effect_noise((120, 80), 55).filter(ImageFilter.GaussianBlur(6)).resize((W, H), Image.BICUBIC)
    small = small.filter(ImageFilter.GaussianBlur(24))
    var = ImageOps.colorize(small, black=(0, 0, 0), white=(255, 255, 255))
    img = Image.blend(img, ImageChops.overlay(img, var), mottle)

    # segundo tono: gradiente radial suave desde arriba-centro
    glow = Image.new("L", (W, H), 0)
    gd = ImageDraw.Draw(glow)
    gd.ellipse((W * 0.12, -H * 0.55, W * 0.88, H * 0.82), fill=120)
    glow = glow.filter(ImageFilter.GaussianBlur(220))
    warm = Image.new("RGB", (W, H), tuple(min(255, int(c * 1.16 + 10)) for c in top))
    img = Image.composite(warm, img, glow.point(lambda v: int(v * 0.34)))

    # grano fino (ruido gaussiano rápido)
    noise = Image.effect_noise((W, H), grain)
    noise_rgb = Image.merge("RGB", (noise, noise, noise))
    img = ImageChops.overlay(img, Image.blend(Image.new("RGB", (W, H), (128, 128, 128)), noise_rgb, 0.9))

    # fibras
    rng = random.Random(seed)
    fib = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fib)
    for _ in range(fibers):
        x = rng.randrange(W)
        y = rng.randrange(H)
        ln = rng.randrange(14, 130)
        a = rng.randrange(5, 16)
        dy = rng.choice([0, 0, 0, 1, -1])
        fd.line((x, y, x + ln, y + dy), fill=(*fiber_rgb, a), width=1)
    for _ in range(fibers // 5):
        x = rng.randrange(W)
        y = rng.randrange(H)
        ln = rng.randrange(8, 40)
        fd.line((x, y, x + rng.randrange(-8, 8), y + ln), fill=(0, 0, 0, rng.randrange(4, 12)), width=1)
    img = Image.alpha_composite(img.convert("RGBA"), fib).convert("RGB")

    # viñeta suave en bordes (la etiqueta se curva y oscurece en los cantos)
    vig = Image.new("L", (W, H), 255)
    vd = ImageDraw.Draw(vig)
    vd.rectangle((22, 22, W - 22, H - 22), fill=0)
    vig = vig.filter(ImageFilter.GaussianBlur(55))
    dark = Image.new("RGB", (W, H), (0, 0, 0))
    img = Image.composite(Image.blend(img, dark, 0.10), img, vig)
    return img


def foil_gradient(pal, seed: int) -> Image.Image:
    """Degradado metálico vertical con bandas suaves para el foil."""
    grad = Image.linear_gradient("L").resize((W, H), Image.BILINEAR)
    stops = [0.0, 0.18, 0.36, 0.52, 0.68, 0.84, 1.0]
    cols = [pal["deep"], pal["base"], pal["light"], pal["base"], pal["light"], pal["base"], pal["deep"]]
    out = Image.new("RGB", (W, H))
    for i in range(len(stops) - 1):
        a, b = stops[i], stops[i + 1]
        ca, cb = cols[i], cols[i + 1]
        band = ImageOps.colorize(grad, black=ca, white=cb)
        mask = Image.new("L", (W, H), 0)
        # máscara de banda según el gradiente vertical
        lo, hi = int(a * 255), int(b * 255)
        lut = [0 if v < lo else 255 if v > hi else int(255 * (v - lo) / max(1, hi - lo)) for v in range(256)]
        mask = grad.point(lut)
        out = Image.composite(band, out, mask)
    # cepillado sutil horizontal
    brush = Image.effect_noise((W // 3, H), 34).resize((W, H), Image.BILINEAR)
    out = ImageChops.overlay(out, Image.merge("RGB", (brush, brush, brush)))
    return out


# ── Ornamento ─────────────────────────────────────────────────────────────
def ridge_points(cx, cy, width, amp=0.42):
    """Silueta de cordillera: picos asimétricos, base a ambos lados."""
    rel = [(-0.50, 0.10), (-0.41, -0.26), (-0.34, -0.06), (-0.26, -0.40), (-0.16, -0.12),
           (-0.06, -0.50), (0.04, -0.16), (0.13, -0.40), (0.22, -0.08), (0.31, -0.30),
           (0.40, 0.02), (0.50, 0.10)]
    h = width * amp
    return [(cx + rx * width, cy + ry * h) for rx, ry in rel]


def draw_ridge(targets: dict, cx, cy, width, amp=0.42, lw=8, strength_foil=True, fill_ink=None):
    """Dibuja la cresta en la capa de foil (y/o tinta). targets: dict de capas."""
    pts = ridge_points(cx, cy, width, amp)
    if strength_foil:
        d = targets["foil_draw"]
        d.line(pts, fill=255, width=lw, joint="curve")
        tip = lw // 2
        for x, y in (pts[0], pts[-1]):
            d.ellipse((x - tip, y - tip, x + tip, y + tip), fill=255)
    if fill_ink is not None:
        targets["ink_draw"].line(pts, fill=fill_ink, width=lw, joint="curve")


def draw_crest(targets: dict, cx, cy, s, lw=8, foil=True, ink=None):
    """Emblema: sol naciente sobre dos picos dentro de un círculo fino."""
    d = targets["foil_draw"] if foil else targets["ink_draw"]
    col = 255 if foil else ink
    r = s * 0.50
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col, width=lw)
    # sol
    sr = s * 0.135
    d.ellipse((cx - sr, cy - s * 0.10 - sr, cx + sr, cy - s * 0.10 + sr), fill=col)
    # picos
    base = cy + s * 0.26
    p1 = [(cx - s * 0.36, base), (cx - s * 0.12, cy - s * 0.02), (cx + s * 0.02, base)]
    p2 = [(cx - s * 0.04, base), (cx + s * 0.16, cy + s * 0.06), (cx + s * 0.36, base)]
    d.line(p1, fill=col, width=lw, joint="curve")
    d.line(p2, fill=col, width=lw, joint="curve")
    # horizonte
    d.line(((cx - s * 0.40, base + s * 0.055), (cx + s * 0.40, base + s * 0.055)), fill=col, width=max(2, lw - 3))
    # dos guiones fuera del círculo
    for sign in (-1, 1):
        y = cy + s * 0.04
        d.line((cx + sign * (r + s * 0.10), y, cx + sign * (r + s * 0.24), y), fill=col, width=max(2, lw - 2))


def draw_diamond(d: ImageDraw.ImageDraw, cx, cy, r, fill=255, outline=None, width=2):
    pts = [(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)]
    if fill is not None:
        d.polygon(pts, fill=fill)
    if outline is not None:
        d.line(pts + [pts[0]], fill=outline, width=width, joint="curve")


def draw_rule(d, x1, x2, y, fill, width=2, diamond=True, color=None):
    if diamond:
        gap = 16
        d.line((x1, y, (x1 + x2) / 2 - gap, y), fill=fill, width=width)
        d.line(((x1 + x2) / 2 + gap, y, x2, y), fill=fill, width=width)
        cx = (x1 + x2) / 2
        r = max(6, width * 4)
        cc = fill if color is None else color
        draw_diamond(d, cx, y, r, fill=cc)
    else:
        d.line((x1, y, x2, y), fill=fill, width=width)


def draw_frame(targets: dict, foil=True, ink=None, inset=135, lw=4, corners=True, side_ornaments=True, orn_col=None):
    """Marco doble con esquinas y cadenas de rombos en los laterales (se ven al girar)."""
    d = targets["foil_draw"] if foil else targets["ink_draw"]
    col = 255 if foil else ink
    x0, y0, x1, y1 = inset, 72, W - inset, H - 72
    d.rectangle((x0, y0, x1, y1), outline=col, width=lw)
    d.rectangle((x0 + 26, y0 + 26, x1 - 26, y1 - 26), outline=col, width=max(1, lw // 2 - 1))
    if corners:
        r = 17
        for cx, cy in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
            draw_diamond(d, cx, cy, r, fill=col)
            draw_diamond(d, cx, cy, r + 12, fill=None, outline=col, width=2)
    if side_ornaments:
        for cx in (318, W - 318):
            for i, cy in enumerate(range(250, 1360, 92)):
                r = 13 if i % 2 == 0 else 8
                draw_diamond(d, cx, cy, r, fill=col)
                if i % 2 == 0:
                    d.line((cx, cy + 20, cx, cy + 42), fill=col, width=2)
        # arcos decorativos en los laterales
        for cx in (318, W - 318):
            d.arc((cx - 54, 156, cx + 54, 264), 200, 340, fill=col, width=max(2, lw - 2))
            d.arc((cx - 54, 1336, cx + 54, 1444), 20, 160, fill=col, width=max(2, lw - 2))


def draw_seal(targets: dict, cx, cy, r, letter="A", foil=True, ink=None):
    d = targets["foil_draw"] if foil else targets["ink_draw"]
    col = 255 if foil else ink
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col, width=max(2, r // 14))
    d.ellipse((cx - r + 9, cy - r + 9, cx + r - 9, cy + r - 9), outline=col, width=2)
    f = serif_it(int(r * 1.25), 560)
    d.text((cx, cy - 1), letter, font=f, fill=col, anchor="mm")


def draw_ant(targets: dict, cx, cy, s):
    """Hormiga estilizada en foil, vista desde arriba, cabeza hacia arriba."""
    d = targets["foil_draw"]
    lw = max(6, int(s * 0.055))

    def ell(dx, dy, rx, ry, fill=255):
        d.ellipse((cx + dx * s - rx * s, cy + dy * s - ry * s, cx + dx * s + rx * s, cy + dy * s + ry * s), fill=fill)

    # cuerpo: abdomen, peciolo, tórax, cabeza
    ell(0, 0.36, 0.30, 0.40)
    ell(0, 0.05, 0.085, 0.085)
    ell(0, -0.16, 0.18, 0.22)
    ell(0, -0.46, 0.20, 0.175)
    # brillo (recorte) en el abdomen para dar volumen al foil
    d.ellipse((cx - 0.16 * s, cy + 0.24 * s, cx + 0.02 * s, cy + 0.44 * s), outline=0, width=max(3, int(s * 0.035)))
    # antenas
    for sign in (-1, 1):
        p = [(cx + sign * 0.10 * s, cy - 0.56 * s), (cx + sign * 0.20 * s, cy - 0.72 * s),
             (cx + sign * 0.34 * s, cy - 0.78 * s), (cx + sign * 0.40 * s, cy - 0.68 * s)]
        d.line(p, fill=255, width=lw, joint="curve")
    # mandíbulas
    for sign in (-1, 1):
        d.line([(cx + sign * 0.07 * s, cy - 0.60 * s), (cx + sign * 0.16 * s, cy - 0.68 * s)], fill=255, width=lw)
    # patas: 3 pares, articuladas
    legs = [
        [(-0.14, -0.24), (-0.42, -0.40), (-0.58, -0.24), (-0.62, -0.02)],
        [(-0.16, -0.14), (-0.48, -0.12), (-0.64, 0.06), (-0.66, 0.26)],
        [(-0.14, -0.03), (-0.40, 0.12), (-0.54, 0.34), (-0.50, 0.56)],
    ]
    for leg in legs:
        for sign in (-1, 1):
            pts = [(cx + sign * px * s, cy + py * s) for px, py in leg]
            d.line(pts, fill=255, width=lw, joint="curve")
            ex, ey = pts[-1]
            rr = lw * 0.55
            d.ellipse((ex - rr, ey - rr, ex + rr, ey + rr), fill=255)


# ── Composición final ─────────────────────────────────────────────────────
class Label:
    def __init__(self, top, bottom, seed, ink_rgb, foil_pal, grain=16.0, fibers=2600, fiber_rgb=(255, 245, 232), mottle=0.55):
        self.base = paper_base(top, bottom, seed, grain=grain, fibers=fibers, fiber_rgb=fiber_rgb, mottle=mottle)
        self.foil = Image.new("L", (W, H), 0)
        self.ink = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        self.raise_soft = Image.new("L", (W, H), 0)   # tinta / relieve suave
        self.raise_hard = Image.new("L", (W, H), 0)   # foil / relieve alto
        self.foil_draw = ImageDraw.Draw(self.foil)
        self.ink_draw = ImageDraw.Draw(self.ink)
        self.soft_draw = ImageDraw.Draw(self.raise_soft)
        self.hard_draw = ImageDraw.Draw(self.raise_hard)
        self.ink_rgb = ink_rgb
        self.foil_pal = foil_pal
        self.targets = {
            "foil_draw": self.foil_draw,
            "ink_draw": self.ink_draw,
            "soft_draw": self.soft_draw,
            "hard_draw": self.hard_draw,
        }

    # tinta con relieve suave
    def text_ink(self, xy, text, f, fill, anchor="mm", tracking=None, rise=True):
        if tracking is not None:
            tracked(self.ink_draw, xy, text, f, tracking, fill, anchor=anchor)
            if rise:
                tracked(self.soft_draw, xy, text, f, tracking, 190, anchor=anchor)
        else:
            self.ink_draw.text(xy, text, font=f, fill=fill, anchor=anchor)
            if rise:
                self.soft_draw.text(xy, text, font=f, fill=190, anchor=anchor)

    # foil: se dibuja en la máscara de foil + máscara de relieve alto
    def text_foil(self, xy, text, f, anchor="mm", tracking=None):
        if tracking is not None:
            tracked(self.foil_draw, xy, text, f, tracking, 255, anchor=anchor)
            tracked(self.hard_draw, xy, text, f, tracking, 255, anchor=anchor)
        else:
            self.foil_draw.text(xy, text, font=f, fill=255, anchor=anchor)
            self.hard_draw.text(xy, text, font=f, fill=255, anchor=anchor)

    def finish(self, name: str):
        foil_soft = self.foil.filter(ImageFilter.GaussianBlur(0.7))
        ink = self.ink

        # color: papel + foil + tinta
        foil_rgb = foil_gradient(self.foil_pal, 11)
        # el foil se oscurece apenas en los bordes para simular estampado
        edge = ImageChops.subtract(foil_soft, foil_soft.filter(ImageFilter.MinFilter(5)))
        foil_rgb = ImageChops.subtract(foil_rgb, Image.merge("RGB", (edge.point(lambda v: int(v * 0.35)),) * 3))
        img = Image.composite(foil_rgb, self.base, foil_soft)
        img = Image.alpha_composite(img.convert("RGBA"), ink).convert("RGB")

        # altura: papel granulado + relieve suave (tinta) + relieve fuerte (foil)
        paper_h = Image.effect_noise((W, H), 26).filter(ImageFilter.GaussianBlur(0.5))
        paper_h = paper_h.point(lambda v: 92 + int((v - 128) * 0.28))
        soft = self.raise_soft.filter(ImageFilter.GaussianBlur(1.2))
        hard = ImageChops.lighter(self.raise_hard, foil_soft).filter(ImageFilter.GaussianBlur(0.8))
        height = ImageChops.add(paper_h, soft.point(lambda v: int(v * 0.42)))
        height = ImageChops.add(height, hard.point(lambda v: int(v * 0.52)))
        height = height.filter(ImageFilter.GaussianBlur(0.6))

        # sombreado de relieve horneado (luz desde arriba-izquierda)
        up = ImageChops.offset(height, 3, 4)
        hi = ImageChops.subtract(up, height).point(lambda v: int(v * 0.62))
        lo = ImageChops.subtract(height, up).point(lambda v: int(v * 0.72))
        img = ImageChops.add(img, Image.merge("RGB", (hi, hi, hi)))
        img = ImageChops.subtract(img, Image.merge("RGB", (lo, lo, lo)))

        # rugosidad: papel ~0.80, foil ~0.24, tinta ~0.52
        paper_r = Image.new("L", (W, H), 206)
        rng = random.Random(91)
        rnoise = Image.effect_noise((W, H), 26).filter(ImageFilter.GaussianBlur(0.6))
        rnoise = rnoise.point(lambda v: max(0, min(255, 204 + int((v - 128) * 0.55))))
        rough = rnoise
        ink_l = ink.split()[3]
        rough = Image.composite(Image.new("L", (W, H), 128), rough, ink_l.point(lambda v: int(v * 0.85)))
        rough = Image.composite(Image.new("L", (W, H), 62), rough, foil_soft)
        # micro-grano del foil
        fgrain = Image.effect_noise((W, H), 18).point(lambda v: 40 + int(v * 0.18))
        rough = Image.composite(fgrain, rough, foil_soft)

        # metal mask: el foil nítido (los bordes suaves quedan fuera del umbral)
        metal = foil_soft.filter(ImageFilter.GaussianBlur(0.4))

        # guardar
        img.save(OUT / f"{name}-label.png", optimize=True)
        metal.save(OUT / f"{name}-label-metal.png", optimize=True)
        rough.save(OUT / f"{name}-label-rough.png", optimize=True)
        height.save(OUT / f"{name}-label-height.png", optimize=True)
        print(f"[label] {name}: color/metal/rough/height -> {OUT}")
        return img


def save_preview(images: list[tuple[str, Image.Image]]):
    cols = len(images)
    tw, th = 760, 507
    sheet = Image.new("RGB", (cols * tw + (cols + 1) * 24, th + 48), (10, 9, 8))
    x = 24
    for name, img in images:
        sheet.paste(img.resize((tw, th), Image.LANCZOS), (x, 24))
        x += tw + 24
    sheet.save(PREVIEW / "labels-preview.png", optimize=True)
    print("[preview]", PREVIEW / "labels-preview.png")


# ── Etiquetas ─────────────────────────────────────────────────────────────
def label_cota() -> Image.Image:
    ink = (245, 231, 219)
    L = Label(top=(170, 66, 48), bottom=(132, 43, 33), seed=1180, ink_rgb=ink, foil_pal=FOIL_COPPER,
              grain=18.0, fibers=3200, fiber_rgb=(255, 236, 218), mottle=0.62)
    t = L.targets
    draw_frame(t, foil=True, inset=135, lw=4)

    # frente visible (x 560..1840)
    draw_crest(t, W / 2, 236, 150, lw=7, foil=True)
    L.text_ink((W / 2, 352), "ALTAVIÑA", sans(54, 520), (*ink, 245), tracking=34)
    draw_rule(L.foil_draw, 1010, 1390, 398, 255, width=3)
    L.hard_draw.line((1010, 398, 1184, 398), fill=255, width=3)
    L.hard_draw.line((1216, 398, 1390, 398), fill=255, width=3)
    draw_diamond(L.hard_draw, W / 2, 398, 9, fill=255)

    L.text_ink((W / 2, 548), "Cota", serif_it(198, 540), (*ink, 255))
    L.text_ink((W / 2, 788), "1180", serif(262, 380, 144), (*ink, 255))

    draw_ridge(t, W / 2, 986, 580, amp=0.36, lw=7)

    L.text_ink((W / 2, 1078), "2021 · 1.180 M S.N.M.", sans(52, 500), (*ink, 238), tracking=12)
    L.text_ink((W / 2, 1150), "LOS CHACAYES · VALLE DE UCO", sans(39, 420), (*ink, 210), tracking=15)
    L.text_ink((W / 2, 1210), "MALBEC DE PARCELA · COSECHA MANUAL", sans(29, 420), (*ink, 176), tracking=8)

    # filete inferior
    L.foil_draw.line((870, 1250, 1530, 1250), fill=210, width=2)
    L.hard_draw.line((870, 1250, 1530, 1250), fill=170, width=2)
    draw_diamond(L.foil_draw, W / 2, 1250, 8, fill=255)
    draw_diamond(L.hard_draw, W / 2, 1250, 8, fill=255)

    L.text_ink((W / 2, 1316), "PARCELA 1 · 1,8 HA · 6.400 BOTELLAS", sans(30, 430), (*ink, 190), tracking=7)
    L.text_ink((W / 2, 1450), "EST. 1998 · MENDOZA · ARGENTINA", sans(28, 420), (*ink, 165), tracking=11)

    # sello y 750 ml
    draw_seal(t, 1700, 1432, 44, "A", foil=True)
    L.text_ink((700, 1432), "750 ML", sans(27, 460), (*ink, 165), tracking=10)
    L.foil_draw.line((770, 1432, 850, 1432), fill=190, width=2)
    L.hard_draw.line((770, 1432, 850, 1432), fill=150, width=2)
    return L.finish("cota-1180")


def label_hormiga() -> Image.Image:
    ink = (232, 219, 202)
    L = Label(top=(30, 27, 25), bottom=(11, 10, 9), seed=1210, ink_rgb=ink, foil_pal=FOIL_COPPER,
              grain=22.0, fibers=3600, fiber_rgb=(190, 152, 110), mottle=0.70)
    t = L.targets
    draw_frame(t, foil=True, inset=135, lw=4)
    # segunda línea interior más fina (marco de lujo)
    L.foil_draw.rectangle((186, 123, W - 186, H - 123), outline=180, width=2)
    L.hard_draw.rectangle((186, 123, W - 186, H - 123), outline=170, width=2)

    L.text_foil((W / 2, 190), "ALTAVIÑA · SELECCIÓN DE AUTOR", sans(39, 520), tracking=19)
    draw_rule(L.foil_draw, 900, 1500, 242, 220, width=2)
    L.hard_draw.line((900, 242, 1184, 242), fill=180, width=2)
    L.hard_draw.line((1216, 242, 1500, 242), fill=180, width=2)
    draw_diamond(L.hard_draw, W / 2, 242, 8, fill=220)

    # emblema circular con hormiga
    cx, cy = W / 2, 462
    r = 172
    L.foil_draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=255, width=6)
    L.foil_draw.ellipse((cx - r + 18, cy - r + 18, cx + r - 18, cy + r - 18), outline=190, width=2)
    L.hard_draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=255, width=6)
    L.hard_draw.ellipse((cx - r + 18, cy - r + 18, cx + r - 18, cy + r - 18), outline=190, width=2)
    for ang in range(0, 360, 45):
        a = math.radians(ang)
        draw_diamond(L.foil_draw, cx + math.cos(a) * (r + 22), cy + math.sin(a) * (r + 22), 6, fill=255)
        draw_diamond(L.hard_draw, cx + math.cos(a) * (r + 22), cy + math.sin(a) * (r + 22), 6, fill=255)
    draw_ant(t, cx, cy + 2, 135)
    # copia del relieve de la hormiga
    self_ant = Image.new("L", (W, H), 0)
    a_d = ImageDraw.Draw(self_ant)
    tmp = {"foil_draw": a_d}
    draw_ant(tmp, cx, cy + 2, 135)
    L.raise_hard = ImageChops.lighter(L.raise_hard, self_ant)
    L.hard_draw = ImageDraw.Draw(L.raise_hard)

    # nombre
    L.text_foil((W / 2, 828), "HORMIGA", serif(232, 470, 144), tracking=6)
    L.text_foil((W / 2, 1048), "NEGRA", serif(232, 470, 144), tracking=8)

    draw_ridge(t, W / 2, 1166, 520, amp=0.38, lw=7)

    L.text_ink((W / 2, 1242), "MALBEC · 1.210 M · 2022", sans(46, 500), (*ink, 235), tracking=13)
    L.text_ink((W / 2, 1312), "VALLE DE UCO · MENDOZA · ARGENTINA", sans(34, 420), (*ink, 185), tracking=13)
    L.foil_draw.line((880, 1362, 1520, 1362), fill=190, width=2)
    L.hard_draw.line((880, 1362, 1520, 1362), fill=160, width=2)
    L.text_ink((W / 2, 1414), "SELECCIÓN DE LAS PARCELAS MÁS ALTAS · 3.200 BOTELLAS", sans(26, 440), (*ink, 175), tracking=5)
    L.text_ink((W / 2, 1466), "750 ML · COSECHA MANUAL", sans(25, 450), (*ink, 150), tracking=9)
    return L.finish("hormiga-negra")


def label_malbec() -> Image.Image:
    ink = (86, 24, 20)
    ink_soft = (98, 36, 30)
    L = Label(top=(242, 232, 213), bottom=(220, 204, 178), seed=1184, ink_rgb=ink, foil_pal=FOIL_COPPER,
              grain=15.0, fibers=3300, fiber_rgb=(255, 250, 238), mottle=0.55)
    t = L.targets
    # marco en tinta borgoña
    draw_frame(t, foil=False, ink=(*ink, 235), inset=135, lw=4)

    draw_crest(t, W / 2, 236, 150, lw=7, foil=True)
    L.text_ink((W / 2, 352), "ALTAVIÑA", sans(54, 540), (*ink, 240), tracking=34)
    L.ink_draw.line((1010, 398, 1184, 398), fill=(*ink, 220), width=3)
    L.ink_draw.line((1216, 398, 1390, 398), fill=(*ink, 220), width=3)
    draw_diamond(L.ink_draw, W / 2, 398, 9, fill=(*ink, 235))

    L.text_ink((W / 2, 548), "Altavina", serif_it(206, 540), (*ink, 255))
    L.text_ink((W / 2, 794), "Malbec", serif(246, 610, 144), (*ink, 255))

    draw_ridge(t, W / 2, 988, 580, amp=0.36, lw=7)

    L.text_ink((W / 2, 1080), "2022 · 1.180 M S.N.M.", sans(52, 520), (*ink, 232), tracking=12)
    L.text_ink((W / 2, 1150), "PARCELA 4 · VALLE DE UCO", sans(39, 440), (*ink_soft, 225), tracking=15)
    L.text_ink((W / 2, 1210), "FRUTA ROJA · PIEDRA · ACIDEZ VERTICAL", sans(29, 440), (*ink_soft, 190), tracking=8)

    L.ink_draw.line((890, 1252, 1196, 1252), fill=(*ink, 180), width=2)
    L.ink_draw.line((1204, 1252, 1510, 1252), fill=(*ink, 180), width=2)
    draw_diamond(L.ink_draw, W / 2, 1252, 8, fill=(*ink, 210))
    L.text_ink((W / 2, 1318), "MALBEC DE TODOS LOS DÍAS · 9.500 BOTELLAS", sans(30, 450), (*ink_soft, 200), tracking=7)
    L.text_ink((W / 2, 1450), "EST. 1998 · LOS CHACAYES · MENDOZA", sans(28, 440), (*ink_soft, 185), tracking=11)

    draw_seal(t, 1700, 1432, 44, "A", foil=True)
    L.text_ink((700, 1432), "750 ML", sans(27, 480), (*ink_soft, 185), tracking=10)
    L.ink_draw.line((770, 1432, 850, 1432), fill=(*ink, 170), width=2)
    return L.finish("altavina-malbec")


def main() -> None:
    imgs = [("cota-1180", label_cota()), ("hormiga-negra", label_hormiga()), ("altavina-malbec", label_malbec())]
    save_preview(imgs)


if __name__ == "__main__":
    main()
