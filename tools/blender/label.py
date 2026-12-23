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
F_CINZEL = FONT_DIR / "Cinzel.ttf"
F_GARA = FONT_DIR / "CormorantGaramond.ttf"
F_PINYON = FONT_DIR / "PinyonScript.ttf"
F_VIBES = FONT_DIR / "GreatVibes.ttf"

# ── Paletas ───────────────────────────────────────────────────────────────
FOIL_COPPER = {"light": (255, 214, 156), "base": (226, 166, 104), "deep": (160, 104, 60), "metal": True}
FOIL_GOLD = {"light": (255, 229, 166), "base": (226, 182, 104), "deep": (160, 118, 56), "metal": True}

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


def cinzel(size: int, weight: float = 600):
    if F_CINZEL.exists():
        return font(F_CINZEL, size, wght=weight)
    return serif(size, weight=weight)


def garamond(size: int, weight: float = 600):
    if F_GARA.exists():
        return font(F_GARA, size, wght=weight)
    return serif_it(size, weight=weight)


def pinyon(size: int):
    if F_PINYON.exists():
        return ImageFont.truetype(str(F_PINYON), size)
    return serif_it(size, weight=500)


def vibes(size: int):
    if F_VIBES.exists():
        return ImageFont.truetype(str(F_VIBES), size)
    return serif_it(size, weight=500)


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
    stops = [0.0, 0.12, 0.28, 0.46, 0.62, 0.80, 1.0]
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
    """Emblema: sol naciente con rayos sobre dos picos, dentro de doble aro."""
    d = targets["foil_draw"] if foil else targets["ink_draw"]
    col = 255 if foil else ink
    r = s * 0.50
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col, width=lw)
    r2 = r * 0.90
    d.ellipse((cx - r2, cy - r2, cx + r2, cy + r2), outline=col, width=max(2, lw // 3))
    # sol con rayos
    sy = cy - s * 0.11
    sr = s * 0.115
    d.ellipse((cx - sr, sy - sr, cx + sr, sy + sr), fill=col)
    for i in range(11):
        a = math.radians(198 + i * 14.4)
        x1 = cx + math.cos(a) * (sr + s * 0.030)
        y1 = sy + math.sin(a) * (sr + s * 0.030)
        x2 = cx + math.cos(a) * (sr + s * 0.080)
        y2 = sy + math.sin(a) * (sr + s * 0.080)
        d.line((x1, y1, x2, y2), fill=col, width=max(2, lw - 3))
    # picos
    base = cy + s * 0.24
    p1 = [(cx - s * 0.35, base), (cx - s * 0.13, cy - s * 0.03), (cx + s * 0.00, base)]
    p2 = [(cx - s * 0.05, base), (cx + s * 0.15, cy + s * 0.05), (cx + s * 0.35, base)]
    d.line(p1, fill=col, width=lw, joint="curve")
    d.line(p2, fill=col, width=lw, joint="curve")
    # nieve en la cima
    d.line([(cx - s * 0.19, cy - s * 0.085), (cx - s * 0.13, cy - s * 0.03), (cx - s * 0.075, cy - s * 0.105)],
           fill=col, width=max(2, lw - 4), joint="curve")
    # horizonte
    d.line((cx - s * 0.38, base + s * 0.055, cx + s * 0.38, base + s * 0.055), fill=col, width=max(2, lw - 3))
    # guiones y puntos fuera del aro
    for sign in (-1, 1):
        y = cy + s * 0.02
        d.line((cx + sign * (r + s * 0.075), y, cx + sign * (r + s * 0.175), y), fill=col, width=max(2, lw - 2))
        xr = cx + sign * (r + s * 0.215)
        d.ellipse((xr - s * 0.035, y - s * 0.035, xr + s * 0.035, y + s * 0.035), fill=col)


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


def draw_vine(d: ImageDraw.ImageDraw, cx, y0, y1, col=255, width=4, amp=24.0, loops=2.0):
    """Vid ornamental vertical (para los laterales que ve el turntable)."""
    n = 72
    pts = []
    for i in range(n + 1):
        t = i / n
        y = y0 + (y1 - y0) * t
        x = cx + math.sin(t * math.tau * loops) * amp
        pts.append((x, y))
    d.line(pts, fill=col, width=width, joint="curve")
    for i in range(1, 12):
        t = i / 12.0
        y = y0 + (y1 - y0) * t
        off = (amp + 26.0) if i % 2 == 0 else -(amp + 26.0)
        draw_diamond(d, cx + off, y, 13 if i % 3 else 17, fill=col)
        d.ellipse((cx - 5, y - 5, cx + 5, y + 5), fill=col)
    draw_diamond(d, cx, y0 - 30, 20, fill=col)
    draw_diamond(d, cx, y0 - 30, 32, fill=None, outline=col, width=max(2, width // 2))
    draw_diamond(d, cx, y1 + 30, 20, fill=col)
    draw_diamond(d, cx, y1 + 30, 32, fill=None, outline=col, width=max(2, width // 2))


def draw_frame(targets: dict, foil=True, ink=None, inset=150, lw=6, corners=True, side_ornaments=True, orn_col=None):
    """Marco doble con esquinas ornamentadas y vides en los laterales."""
    d = targets["foil_draw"] if foil else targets["ink_draw"]
    col = 255 if foil else ink
    x0, y0, x1, y1 = inset, 92, W - inset, H - 92
    d.rectangle((x0, y0, x1, y1), outline=col, width=lw)
    d.rectangle((x0 + 28, y0 + 28, x1 - 28, y1 - 28), outline=col, width=max(2, lw // 2))
    if corners:
        r = 22
        for cx, cy in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
            draw_diamond(d, cx, cy, r, fill=col)
            draw_diamond(d, cx, cy, r + 20, fill=None, outline=col, width=max(2, lw // 2))
        # arcos en las esquinas interiores
        for sx, sy in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
            acx = W / 2 + sx * (W / 2 - inset - 96)
            acy = H / 2 + sy * (H / 2 - 92 - 96)
            box = (acx - 44, acy - 44, acx + 44, acy + 44)
            start = {1: 0, -1: 180}[sx]
            d.arc(box, start, start + 90, fill=col, width=max(2, lw - 3))
            draw_diamond(d, acx + sx * 52, acy + sy * 52, 9, fill=col)
    if side_ornaments:
        for cx in (334, W - 334):
            draw_vine(d, cx, 300, 1300, col=col, width=max(3, lw - 2), amp=22.0, loops=2.0)
            # arcos superior e inferior del lateral
            d.arc((cx - 70, 168, cx + 70, 300), 200, 340, fill=col, width=max(3, lw - 2))
            d.arc((cx - 70, 1300, cx + 70, 1432), 20, 160, fill=col, width=max(3, lw - 2))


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


def draw_divider(L: "Label", cx, y, half, foil=True, ink=None, col=255, width=5, gap=38):
    """Filete ornamental: doble regla, rombo central con aro y remates en punto."""
    d = L.foil_draw if foil else L.ink_draw
    c = 255 if foil else col
    d.line((cx - half, y, cx - gap, y), fill=c, width=width)
    d.line((cx + gap, y, cx + half, y), fill=c, width=width)
    thin = max(2, width // 2)
    d.line((cx - half + 34, y + 13, cx - gap - 14, y + 13), fill=c, width=thin)
    d.line((cx + gap + 14, y + 13, cx + half - 34, y + 13), fill=c, width=thin)
    cy = y + 4
    r = gap * 0.60
    draw_diamond(d, cx, cy, r, fill=c)
    draw_diamond(d, cx, cy, r + 13, fill=None, outline=c, width=thin)
    for s in (-1, 1):
        draw_diamond(d, cx + s * (gap + 24), cy, 9, fill=c)
        ex = cx + s * (half + 16)
        d.ellipse((ex - 7, cy - 7, ex + 7, cy + 7), fill=c)


def draw_flourish(d: ImageDraw.ImageDraw, cx, y, half, col=255, width=4, flip=1):
    """Voluta simétrica a ambos lados (roleos que salen del centro)."""
    for s in (-1, 1):
        p0 = (cx + s * 46, y)
        p1 = (cx + s * (half * 0.45), y)
        p2 = (cx + s * (half * 0.72), y + flip * 34)
        p3 = (cx + s * half, y - flip * 2)
        pts = [(p0[0] * (1 - t) ** 3 + 3 * p1[0] * t * (1 - t) ** 2 + 3 * p2[0] * t * t * (1 - t) + p3[0] * t ** 3,
                p0[1] * (1 - t) ** 3 + 3 * p1[1] * t * (1 - t) ** 2 + 3 * p2[1] * t * t * (1 - t) + p3[1] * t ** 3)
               for t in [i / 28 for i in range(29)]]
        d.line(pts, fill=col, width=width, joint="curve")
        # espiral final
        r = 13
        d.arc((p3[0] - r, p3[1] - r, p3[0] + r, p3[1] + r), 0 if s > 0 else 180, 180 if s > 0 else 360, fill=col, width=width)
        # hoja intermedia
        mx = cx + s * half * 0.56
        draw_diamond(d, mx, y - flip * 20, 9, fill=col)


def arch_mask(text: str, f, tracking: float, radius: float, cx: float, cy: float, invert: bool = False, pad: int = 48) -> Image.Image:
    """Máscara L (W×H) con el texto curvado sobre el arco superior del círculo
    (cx, cy). Con invert=True gira 180° para leerse en el arco inferior."""
    probe = ImageDraw.Draw(Image.new("L", (16, 16)))
    advs = [probe.textlength(ch, font=f) for ch in text]
    total = sum(advs) + tracking * max(0, len(text) - 1)
    ascent, descent = f.getmetrics()
    th = int(ascent + descent + pad * 2)
    mask = Image.new("L", (W, H), 0)
    cur = -total / 2.0
    for ch, adv in zip(text, advs):
        if ch.strip():
            gw = int(math.ceil(adv)) + pad * 2
            tile = Image.new("L", (gw, th), 0)
            ImageDraw.Draw(tile).text((gw / 2.0, pad + ascent), ch, font=f, fill=255, anchor="ms")
            ang = (cur + adv / 2.0) / radius
            px = cx + radius * math.sin(ang)
            py = cy - radius * math.cos(ang)
            rot = tile.rotate(-math.degrees(ang), resample=Image.BICUBIC, expand=True)
            layer = Image.new("L", (W, H), 0)
            layer.paste(rot, (int(round(px - rot.width / 2.0)), int(round(py - rot.height / 2.0))))
            mask = ImageChops.lighter(mask, layer)
        cur += adv + tracking
    if invert:
        mask = mask.rotate(180, center=(cx, cy), resample=Image.BICUBIC)
    return mask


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

    def arch_foil(self, text, f, tracking, radius, cx, cy, invert=False):
        m = arch_mask(text, f, tracking, radius, cx, cy, invert=invert)
        self.foil.paste(255, (0, 0), m)
        self.raise_hard.paste(255, (0, 0), m)

    def arch_ink(self, text, f, tracking, radius, cx, cy, fill, invert=False, rise=True):
        m = arch_mask(text, f, tracking, radius, cx, cy, invert=invert)
        self.ink.paste(Image.new("RGBA", (W, H), fill), (0, 0), m)
        if rise:
            self.raise_soft.paste(190, (0, 0), m)

    def finish(self, name: str):
        foil_soft = self.foil.filter(ImageFilter.GaussianBlur(0.7))
        ink = self.ink

        # color: papel + foil + tinta
        foil_rgb = foil_gradient(self.foil_pal, 11)
        # el foil se oscurece apenas en los bordes para simular estampado
        edge = ImageChops.subtract(foil_soft, foil_soft.filter(ImageFilter.MinFilter(5)))
        foil_rgb = ImageChops.subtract(foil_rgb, Image.merge("RGB", (edge.point(lambda v: int(v * 0.18)),) * 3))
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

        # sombreado de relieve horneado (luz desde arriba-izquierda), suave:
        # el relieve real lo aporta el mapa de altura en el shader de Blender.
        up = ImageChops.offset(height, 2, 3)
        hi = ImageChops.subtract(up, height).point(lambda v: int(v * 0.32))
        lo = ImageChops.subtract(height, up).point(lambda v: int(v * 0.38))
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
    cols = 3
    rows = (len(images) + cols - 1) // cols
    tw, th = 760, 507
    sheet = Image.new("RGB", (cols * tw + (cols + 1) * 24, rows * th + (rows + 1) * 24), (10, 9, 8))
    for i, (name, img) in enumerate(images):
        x = 24 + (i % cols) * (tw + 24)
        y = 24 + (i // cols) * (th + 24)
        sheet.paste(img.resize((tw, th), Image.LANCZOS), (x, y))
    sheet.save(PREVIEW / "labels-preview.png", optimize=True)
    print("[preview]", PREVIEW / "labels-preview.png")


# ── Etiquetas ─────────────────────────────────────────────────────────────
def label_cota() -> Image.Image:
    ink = (244, 230, 214)
    ink_soft = (226, 202, 182)
    L = Label(top=(144, 52, 45), bottom=(96, 28, 30), seed=1180, ink_rgb=ink, foil_pal=FOIL_COPPER,
              grain=18.0, fibers=3200, fiber_rgb=(255, 236, 218), mottle=0.50)
    t = L.targets
    draw_frame(t, foil=True, inset=150, lw=6)

    cx = W / 2
    # marca arqueada en foil cobrizo
    L.arch_foil("ALTAVIÑA", cinzel(150, 700), 28, 2600, cx, 214 + 2600)
    L.text_ink((cx, 352), "BODEGA DE ALTURA · EST. 1998", garamond(70, 620), (*ink_soft, 235), tracking=16)
    draw_divider(L, cx, 402, 330, foil=True, width=5)

    # emblema: sol y cordillera
    draw_crest(t, cx, 514, 162, lw=9, foil=True)

    # nombre del vino: script + cifra en foil
    L.text_foil((cx, 736), "Cota", pinyon(322))
    L.text_foil((cx, 954), "1180", cinzel(300, 660), tracking=18)

    L.text_ink((cx, 1092), "MALBEC DE PARCELA", garamond(84, 640), (*ink, 248), tracking=20)
    draw_ridge(t, cx, 1200, 500, amp=0.28, lw=8)
    L.text_ink((cx, 1280), "2021 · 1.180 M S.N.M.", garamond(88, 620), (*ink, 240), tracking=10)
    L.text_ink((cx, 1349), "LOS CHACAYES · VALLE DE UCO", garamond(66, 560), (*ink_soft, 230), tracking=14)
    draw_divider(L, cx, 1397, 270, foil=True, width=4, gap=28)
    L.text_ink((cx, 1441), "EST. 1998 · MENDOZA · ARGENTINA · 750 ML", garamond(54, 600), (*ink_soft, 220), tracking=10)
    return L.finish("cota-1180")


def label_hormiga() -> Image.Image:
    ink = (233, 220, 203)
    ink_soft = (198, 180, 160)
    L = Label(top=(32, 29, 27), bottom=(10, 9, 8), seed=1210, ink_rgb=ink, foil_pal=FOIL_COPPER,
              grain=22.0, fibers=3600, fiber_rgb=(190, 152, 110), mottle=0.62)
    t = L.targets
    draw_frame(t, foil=True, inset=150, lw=6)

    cx = W / 2
    L.arch_foil("ALTAVIÑA", cinzel(150, 700), 28, 2600, cx, 214 + 2600)
    L.text_ink((cx, 352), "SELECCIÓN DE AUTOR", garamond(74, 600), (*ink, 235), tracking=22)
    draw_divider(L, cx, 402, 330, foil=True, width=5)

    # medallón con la hormiga
    mcx, mcy, r = cx, 560, 146
    L.foil_draw.ellipse((mcx - r, mcy - r, mcx + r, mcy + r), outline=255, width=9)
    L.foil_draw.ellipse((mcx - r + 18, mcy - r + 18, mcx + r - 18, mcy + r - 18), outline=200, width=3)
    for ang in range(0, 360, 30):
        a = math.radians(ang)
        draw_diamond(L.foil_draw, mcx + math.cos(a) * (r + 22), mcy + math.sin(a) * (r + 22), 8, fill=255)
    ant_mask = Image.new("L", (W, H), 0)
    draw_ant({"foil_draw": ImageDraw.Draw(ant_mask)}, mcx, mcy + 6, 120)
    L.foil.paste(255, (0, 0), ant_mask)
    L.raise_hard.paste(255, (0, 0), ant_mask)

    # nombre en versalitas de foil
    L.text_foil((cx, 860), "HORMIGA", cinzel(206, 700), tracking=12)
    L.text_foil((cx, 1056), "NEGRA", cinzel(206, 700), tracking=44)
    draw_ridge(t, cx, 1212, 440, amp=0.28, lw=8)
    L.text_ink((cx, 1292), "MALBEC · 1.210 M · 2022", garamond(84, 620), (*ink, 238), tracking=14)
    L.text_ink((cx, 1354), "VALLE DE UCO · MENDOZA · ARGENTINA", garamond(62, 560), (*ink_soft, 225), tracking=12)
    draw_divider(L, cx, 1396, 270, foil=True, width=4, gap=28)
    L.text_ink((cx, 1436), "750 ML · COSECHA MANUAL · 3.200 BOTELLAS", garamond(50, 600), (*ink_soft, 215), tracking=8)
    return L.finish("hormiga-negra")


def label_malbec() -> Image.Image:
    ink = (92, 26, 22)
    ink_soft = (112, 44, 36)
    L = Label(top=(243, 233, 214), bottom=(219, 202, 174), seed=1184, ink_rgb=ink, foil_pal=FOIL_COPPER,
              grain=15.0, fibers=3300, fiber_rgb=(255, 250, 238), mottle=0.52)
    t = L.targets
    # marco en tinta borgoña
    draw_frame(t, foil=False, ink=(*ink, 240), inset=150, lw=6)

    cx = W / 2
    L.arch_foil("ALTAVIÑA", cinzel(150, 700), 28, 2600, cx, 214 + 2600)
    L.text_ink((cx, 352), "BODEGA DE ALTURA · EST. 1998", garamond(70, 620), (*ink_soft, 235), tracking=16)
    draw_divider(L, cx, 402, 330, foil=False, ink=(*ink, 235), width=5)

    draw_crest(t, cx, 510, 154, lw=9, foil=True)

    L.text_ink((cx, 736), "Altavina", vibes(296), (*ink, 255))
    L.text_ink((cx, 950), "MALBEC", cinzel(212, 700), (*ink, 250), tracking=46)
    draw_ridge(t, cx, 1090, 430, amp=0.26, lw=8)

    L.text_ink((cx, 1182), "2022 · 1.180 M S.N.M.", garamond(88, 640), (*ink, 245), tracking=10)
    L.text_ink((cx, 1254), "PARCELA 4 · COSECHA MANUAL", garamond(66, 580), (*ink_soft, 235), tracking=12)
    L.text_ink((cx, 1322), "FRUTA ROJA · PIEDRA · ACIDEZ VERTICAL", garamond(56, 540), (*ink_soft, 215), tracking=8)
    draw_divider(L, cx, 1370, 270, foil=False, ink=(*ink, 220), width=4, gap=28)
    L.text_ink((cx, 1424), "750 ML · MENDOZA · ARGENTINA", garamond(58, 600), (*ink, 235), tracking=12)
    return L.finish("altavina-malbec")


# ── Etiquetas de los tres íconos ──────────────────────────────────────────
def draw_cima(targets: dict, cx, cy, s, lw=8):
    """Emblema Cima: rombo doble, cordillera central y sol alto, en foil."""
    d = targets["foil_draw"]
    draw_diamond(d, cx, cy, s, fill=None, outline=255, width=lw)
    draw_diamond(d, cx, cy, s * 0.86, fill=None, outline=255, width=max(2, lw // 3))
    pts = ridge_points(cx, cy + s * 0.24, s * 1.02, amp=0.30)
    d.line(pts, fill=255, width=lw, joint="curve")
    # nieve en la cima más alta
    d.line([(cx - s * 0.17, cy + s * 0.085), (cx - s * 0.06, cy - s * 0.012), (cx + s * 0.035, cy + s * 0.075)],
           fill=255, width=max(2, lw - 2), joint="curve")
    sr = s * 0.115
    sy = cy - s * 0.38
    d.ellipse((cx - sr, sy - sr, cx + sr, sy + sr), fill=255)
    for ang in range(-150, -29, 30):
        a = math.radians(ang)
        d.line((cx + math.cos(a) * sr * 1.35, sy + math.sin(a) * sr * 1.35,
                cx + math.cos(a) * sr * 1.85, sy + math.sin(a) * sr * 1.85), fill=255, width=max(2, lw - 3))
    for sign in (-1, 1):
        draw_diamond(d, cx + sign * s * 0.64, cy - s * 0.08, s * 0.045, fill=255)
        draw_diamond(d, cx + sign * s * 0.76, cy + s * 0.12, s * 0.028, fill=255)


def label_cima() -> Image.Image:
    """Cima 1210: Malbec de la hilera más alta; negro antracita y oro."""
    ink = (238, 226, 206)
    ink_soft = (204, 190, 166)
    L = Label(top=(42, 39, 43), bottom=(11, 10, 13), seed=1210, ink_rgb=ink, foil_pal=FOIL_GOLD,
              grain=19.0, fibers=3000, fiber_rgb=(178, 166, 148), mottle=0.52)
    t = L.targets
    draw_frame(t, foil=True, inset=150, lw=6)
    cx = W / 2
    L.arch_foil("ALTAVIÑA", cinzel(150, 700), 28, 2600, cx, 214 + 2600)
    L.text_ink((cx, 352), "GRAN VINO DE ALTURA · EST. 1998", garamond(68, 620), (*ink_soft, 235), tracking=16)
    draw_divider(L, cx, 402, 330, foil=True, width=5)

    draw_cima(t, cx, 540, 152, lw=9)

    L.text_foil((cx, 800), "CIMA", cinzel(282, 700), tracking=34)
    L.text_foil((cx, 978), "1210", cinzel(178, 640), tracking=58)

    L.text_ink((cx, 1092), "MALBEC DE PARCELA · 1.210 M S.N.M.", garamond(76, 640), (*ink, 245), tracking=8)
    draw_ridge(t, cx, 1180, 480, amp=0.26, lw=8)
    L.text_ink((cx, 1254), "COSECHA 2020 · 1.200 BOTELLAS NUMERADAS", garamond(62, 600), (*ink_soft, 232), tracking=4)
    L.text_ink((cx, 1312), "HILERA SUPERIOR · PARCELA 9 · LA ALTA", garamond(60, 580), (*ink_soft, 220), tracking=6)
    draw_divider(L, cx, 1360, 270, foil=True, width=4, gap=28)
    L.text_ink((cx, 1408), "750 ML · LOS CHACAYES · VALLE DE UCO", garamond(58, 600), (*ink, 235), tracking=8)
    return L.finish("cima-1210")


def draw_flint(targets: dict, cx, cy, s, lw=8):
    """Emblema Pedernal: punta de sílex facetada dentro de doble aro."""
    d = targets["foil_draw"]
    r = s * 0.62
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=255, width=lw)
    d.ellipse((cx - r + 15, cy - r + 15, cx + r - 15, cy + r - 15), outline=255, width=max(2, lw // 3))
    p = [(cx, cy - s * 0.44), (cx + s * 0.22, cy - s * 0.06), (cx + s * 0.10, cy + s * 0.40),
         (cx - s * 0.10, cy + s * 0.40), (cx - s * 0.22, cy - s * 0.06)]
    d.line(p + [p[0]], fill=255, width=lw, joint="curve")
    d.line([p[0], (cx, cy + s * 0.40)], fill=255, width=max(2, lw - 3))
    d.line([p[4], (cx, cy + s * 0.02), p[1]], fill=255, width=max(2, lw - 3))
    d.line([(cx, cy + s * 0.02), (cx, cy + s * 0.40)], fill=255, width=max(2, lw - 3))
    d.line([(cx - s * 0.06, cy - s * 0.20), (cx + s * 0.06, cy - s * 0.05)], fill=255, width=max(3, lw - 2))
    for ang in range(45, 360, 90):
        a = math.radians(ang)
        draw_diamond(d, cx + math.cos(a) * (r + 20), cy + math.sin(a) * (r + 20), 8, fill=255)


def label_pedernal() -> Image.Image:
    """Pedernal: Cabernet Franc de Piedra Negra; pizarra verde y oro."""
    ink = (238, 231, 214)
    ink_soft = (196, 200, 180)
    L = Label(top=(46, 60, 57), bottom=(15, 24, 23), seed=1195, ink_rgb=ink, foil_pal=FOIL_GOLD,
              grain=20.0, fibers=3200, fiber_rgb=(176, 198, 186), mottle=0.56)
    t = L.targets
    draw_frame(t, foil=True, inset=150, lw=6)
    cx = W / 2
    L.arch_foil("ALTAVIÑA", cinzel(150, 700), 28, 2600, cx, 214 + 2600)
    L.text_ink((cx, 352), "PARCELA 7 · PIEDRA NEGRA", garamond(68, 620), (*ink_soft, 235), tracking=18)
    draw_divider(L, cx, 402, 330, foil=True, width=5)

    draw_flint(t, cx, 552, 158, lw=9)

    L.text_foil((cx, 824), "PEDERNAL", cinzel(188, 700), tracking=18)
    L.text_ink((cx, 946), "CABERNET FRANC", cinzel(92, 700), (*ink, 246), tracking=34)
    draw_ridge(t, cx, 1056, 440, amp=0.26, lw=8)
    L.text_ink((cx, 1140), "2021 · 1.195 M S.N.M. · 900 BOTELLAS", garamond(74, 640), (*ink, 240), tracking=6)
    L.text_ink((cx, 1206), "PARCELA ÚNICA · COSECHA MANUAL", garamond(62, 580), (*ink_soft, 228), tracking=6)
    L.text_ink((cx, 1264), "PIMIENTA NEGRA · MORA · SÍLEX", garamond(60, 560), (*ink_soft, 215), tracking=8)
    draw_divider(L, cx, 1316, 270, foil=True, width=4, gap=28)
    L.text_ink((cx, 1364), "PIEDRA NEGRA · LOS CHACAYES", garamond(60, 600), (*ink, 236), tracking=8)
    L.text_ink((cx, 1420), "MENDOZA · ARGENTINA · 750 ML", garamond(56, 580), (*ink_soft, 222), tracking=10)
    return L.finish("pedernal")


def draw_noche(targets: dict, cx, cy, s, lw=8):
    """Emblema Noche Alta: luna creciente, estrellas y cordillera en foil."""
    d = targets["foil_draw"]
    r = s * 0.54
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=255, width=lw)
    d.ellipse((cx - r + 15, cy - r + 15, cx + r - 15, cy + r - 15), outline=255, width=max(2, lw // 3))
    mr = s * 0.29
    mx, my = cx - s * 0.04, cy - s * 0.08
    d.ellipse((mx - mr, my - mr, mx + mr, my + mr), fill=255)
    d.ellipse((mx - mr + s * 0.105, my - mr - s * 0.035, mx + mr + s * 0.105, my + mr - s * 0.035), fill=0)
    for dx, dy, rr in ((0.20, -0.22, 0.036), (0.28, 0.02, 0.030), (0.06, 0.16, 0.024),
                       (-0.28, 0.14, 0.028), (0.10, -0.04, 0.020), (-0.20, -0.24, 0.022)):
        draw_diamond(d, cx + dx * s, cy + dy * s, rr * s, fill=255)
    pts = ridge_points(cx, cy + s * 0.38, s * 0.82, amp=0.26)
    d.line(pts, fill=255, width=max(3, lw - 2), joint="curve")


def label_noche() -> Image.Image:
    """Noche Alta: Gran Reserva extra brut; azul medianoche y oro."""
    ink = (234, 228, 214)
    ink_soft = (176, 190, 216)
    L = Label(top=(24, 31, 58), bottom=(7, 10, 22), seed=1185, ink_rgb=ink, foil_pal=FOIL_GOLD,
              grain=18.0, fibers=2800, fiber_rgb=(156, 174, 214), mottle=0.56)
    t = L.targets
    draw_frame(t, foil=True, inset=150, lw=6)
    cx = W / 2
    L.arch_foil("ALTAVIÑA", cinzel(150, 700), 28, 2600, cx, 214 + 2600)
    L.text_ink((cx, 352), "GRAN RESERVA · MÉTODO TRADICIONAL", garamond(64, 620), (*ink_soft, 235), tracking=12)
    draw_divider(L, cx, 402, 330, foil=True, width=5)

    draw_noche(t, cx, 552, 156, lw=9)

    L.text_foil((cx, 810), "Noche Alta", vibes(316))
    L.text_foil((cx, 984), "EXTRA BRUT", cinzel(128, 700), tracking=46)
    L.text_ink((cx, 1088), "2019 · 48 MESES SOBRE LÍAS · 1.180 M", garamond(68, 640), (*ink, 242), tracking=6)
    draw_ridge(t, cx, 1156, 430, amp=0.24, lw=8)
    L.text_ink((cx, 1236), "CHARDONNAY · PINOT NOIR · 850 BOTELLAS", garamond(60, 580), (*ink_soft, 228), tracking=4)
    draw_divider(L, cx, 1290, 260, foil=True, width=4, gap=28)
    L.text_ink((cx, 1340), "COSECHA NOCTURNA · TIRADA DE 850 BOTELLAS", garamond(56, 600), (*ink, 232), tracking=4)
    L.text_ink((cx, 1396), "750 ML · LOS CHACAYES · MENDOZA · ARGENTINA", garamond(52, 580), (*ink_soft, 220), tracking=4)
    return L.finish("noche-alta")


def main() -> None:
    imgs = [
        ("cota-1180", label_cota()),
        ("hormiga-negra", label_hormiga()),
        ("altavina-malbec", label_malbec()),
        ("cima-1210", label_cima()),
        ("pedernal", label_pedernal()),
        ("noche-alta", label_noche()),
    ]
    save_preview(imgs)


if __name__ == "__main__":
    main()
