#!/usr/bin/env python
# ALTAVIÑA — arte de placas. Sin stock, sin IA: todo se calcula.
# Uso: python tools/art.py   ·   python tools/_ridge.py (sólo la banda)
# Salida: assets/img/hero-*.{jpg,webp}, og.jpg, plates/plate-ridge.jpg
#
# Lenguaje: cartel cinematográfico. Cielo de bandas suaves, un sol como disco
# limpio (sin halo sucio), cordillera en capas con perspectiva atmosférica,
# borde de luz en cada cresta, nieve en los picos altos y viñedo en perspectiva.
# Todo el color vive en float32; la luz se suma, no se pega opaca encima.

import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "img"
PLATES = IMG / "plates"
IMG.mkdir(parents=True, exist_ok=True)
PLATES.mkdir(parents=True, exist_ok=True)


# ── utilidades de color ──────────────────────────────────────────────────────

def hx(c):
    c = c.lstrip("#")
    return np.array([int(c[i : i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


def mix(a, b, t):
    """a y b: (3,) o (h,w,3); t: (h,w) o (h,w,1)."""
    return a * (1 - t) + b * t


def vertical_gradient(w, h, stops):
    ys = np.linspace(0, 1, h)
    rows = np.zeros((h, 3), dtype=np.float32)
    for i in range(len(stops) - 1):
        p0, c0 = stops[i]
        p1, c1 = stops[i + 1]
        c0, c1 = hx(c0), hx(c1)
        m = (ys >= p0) & (ys <= p1)
        if not m.any():
            continue
        t = ((ys[m] - p0) / max(1e-6, p1 - p0))[:, None]
        rows[m] = c0[None, :] * (1 - t) + c1[None, :] * t
    rows[ys < stops[0][0]] = hx(stops[0][1])
    rows[ys > stops[-1][0]] = hx(stops[-1][1])
    return np.repeat(rows[:, None, :], w, axis=1)


def radial_light(h, w, cx, cy, radius, color, strength=1.0, falloff=2.2):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / max(1.0, radius)
    g = np.clip(np.exp(-(d ** 2) * falloff), 0, 1)
    return g[:, :, None] * hx(color)[None, None, :] * strength


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / max(1e-6, e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def add_grain(arr, amount=3.5, seed=7):
    r = np.random.default_rng(seed)
    n = r.normal(0, amount, arr.shape[:2]).astype(np.float32)
    return arr + n[:, :, None]


def vignette(arr, strength=0.45, power=2.2, cy=0.52):
    h, w = arr.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx - w / 2) / (w / 2)
    ny = (yy - h * cy) / (h / 2)
    d = np.sqrt(nx ** 2 + ny ** 2) / math.sqrt(2)
    v = 1 - strength * np.clip(d, 0, 1) ** power
    return arr * v[:, :, None]


def to_img(arr):
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


# ── relieve ──────────────────────────────────────────────────────────────────

def fbm_1d(n, octaves=7, base=0.5, seed=0, ridged=False):
    r = np.random.default_rng(seed)
    total = np.zeros(n, dtype=np.float32)
    amp, norm = 1.0, 0.0
    for o in range(octaves):
        pts = max(2, int(2 ** (o + 2)))
        xs = np.linspace(0, 1, pts)
        ys = r.random(pts).astype(np.float32)
        xi = np.linspace(0, 1, n)
        idx = np.clip(np.searchsorted(xs, xi) - 1, 0, pts - 2)
        t = (xi - xs[idx]) / (xs[idx + 1] - xs[idx] + 1e-9)
        t = (1 - np.cos(t * math.pi)) / 2
        v = ys[idx] * (1 - t) + ys[idx + 1] * t
        if ridged:
            v = 1 - np.abs(2 * v - 1)
        total += amp * v
        norm += amp
        amp *= base
    return total / norm


def ridge_profile(w, y_base, amp, seed, jag=0.55, tilt=0.0, sharp=1.0):
    """Perfil de cresta: fbm suave + crestas filosas (ridged) en los picos."""
    xs = np.linspace(0, 1, w)
    soft = fbm_1d(w, octaves=6, base=0.52, seed=seed)
    sharp_n = fbm_1d(w, octaves=7, base=0.5, seed=seed + 37, ridged=True)
    peaks = np.clip(sharp_n - 0.42, 0, 1) ** 1.25
    y = y_base - (soft - 0.5) * amp * 1.15
    y -= peaks * amp * jag * 2.2 * sharp
    y += np.sin(xs * math.pi * 1.15 + seed * 0.7) * amp * 0.12
    y += (xs - 0.5) * amp * tilt
    return y.astype(np.float32)


def mountain(arr, y_base, amp, seed, top, bottom, depth=0.24, rim=None, rim_px=1.5,
             snow=None, jag=0.55, tilt=0.0, sharp=1.0):
    """Una capa de cordillera. top→bottom: degradado interno; rim: luz de borde;
    snow: (color, linea, fuerza) nieve en los picos que pasan la línea."""
    h, w = arr.shape[:2]
    ys = ridge_profile(w, h * y_base, h * amp, seed, jag=jag, tilt=tilt, sharp=sharp)
    yy = np.arange(h, dtype=np.float32)[:, None]
    d = yy - ys[None, :]
    mask = np.clip(d / 1.6 + 0.5, 0, 1)
    rel = np.clip(d / (h * depth), 0, 1) ** 0.85
    col = mix(hx(top)[None, None, :], hx(bottom)[None, None, :], rel[..., None])
    out = arr * (1 - mask[..., None]) + col * mask[..., None]

    if snow:
        sc, line, force = snow
        peak = np.clip((h * line - ys) / (h * 0.085), 0, 1)
        sn = np.exp(-(np.clip(d, 0, None) / (h * 0.017)) ** 2) * peak[None, :] ** 1.3
        sn = sn * mask * force
        out = out * (1 - sn[..., None]) + hx(sc)[None, None, :] * sn[..., None]

    if rim:
        rc, rs = rim
        glow = np.exp(-(np.clip(d, 0, None) / rim_px) ** 2) * mask * rs
        out = out + glow[..., None] * hx(rc)[None, None, :]

    return out


def haze(arr, y_center, y_height, color, strength):
    h, w = arr.shape[:2]
    yy = np.arange(h, dtype=np.float32)[:, None]
    m = np.exp(-(((yy - y_center) / max(1.0, y_height)) ** 2)) * strength
    m = m[:, :, None]
    return arr * (1 - m) + hx(color)[None, None, :] * m


def sun_disc(arr, cx, cy, radius, top="#fff1cc", bottom="#ff9c4e", glow=1.0):
    """Sol como disco limpio: dos halos aditivos moderados (nunca saturan a
    blanco el cielo) y un disco con gradiente interno y borde nítido."""
    h, w = arr.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dist = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)

    out = arr + radial_light(h, w, cx, cy, radius * 7.5, "#b8492a", 0.40 * glow, 2.2)
    out = out + radial_light(h, w, cx, cy, radius * 2.7, "#ff7b38", 0.34 * glow, 2.8)

    edge = np.clip((radius - dist) / 1.6, 0, 1)
    ty = np.clip((yy - (cy - radius)) / (2 * radius), 0, 1)
    disc = mix(hx(top)[None, None, :], hx(bottom)[None, None, :], ty[..., None])
    out = out * (1 - edge[..., None]) + disc * edge[..., None]
    return out


def sky(stops, w, h):
    a = vertical_gradient(w, h, stops)
    # dither suave para que no se vean escalones en el degradado
    r = np.random.default_rng(11)
    a += r.normal(0, 0.7, (h, w, 1)).astype(np.float32)
    return a


def sky_glow(arr, cx, cy, radius, color, strength):
    h, w = arr.shape[:2]
    return arr + radial_light(h, w, cx, cy, radius, color, strength, 2.4)


def stars(arr, count=380, y_max=0.46, seed=9):
    h, w = arr.shape[:2]
    r = np.random.default_rng(seed)
    out = arr.copy()
    for _ in range(count):
        x = int(r.random() * w)
        y = int((r.random() ** 1.4) * h * y_max)
        b = 30 + r.random() * 150
        out[y, x] = np.clip(out[y, x] + b, 0, 255)
        if r.random() < 0.12:
            out[y, min(w - 1, x + 1)] = np.clip(out[y, min(w - 1, x + 1)] + b * 0.4, 0, 255)
    im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.45))
    return np.asarray(im).astype(np.float32)


# ── escenas ──────────────────────────────────────────────────────────────────

def make_hero(w=2560, h=1440):
    """Última luz sobre el frente oeste. El sol queda a la derecha, semioculto
    por la cresta; la mitad izquierda se mantiene oscura para el titular."""
    sun_x, sun_y, sun_r = w * 0.705, h * 0.615, w * 0.052

    arr = sky(
        [
            (0.00, "#04060d"),
            (0.16, "#070a16"),
            (0.30, "#0e1022"),
            (0.42, "#1b1429"),
            (0.52, "#331a30"),
            (0.60, "#5a2630"),
            (0.665, "#8e3630"),
            (0.715, "#c2542f"),
            (0.755, "#e08a44"),
            (0.775, "#b95f3a"),
            (0.82, "#3a1e24"),
            (1.00, "#0a0709"),
        ],
        w,
        h,
    )
    # tibieza hacia el sol, frío hacia la izquierda alta
    xs = np.linspace(0, 1, w, dtype=np.float32)[None, :]
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    warm = np.clip(1 - np.abs(xs - 0.70) / 0.46, 0, 1) ** 1.8 * np.clip((yy - 0.22) / 0.5, 0, 1)
    arr += warm[..., None] * np.array([26, 9, 4], dtype=np.float32)
    cool = np.clip(1 - xs / 0.55, 0, 1) ** 1.5 * np.clip((0.55 - yy) / 0.5, 0, 1)
    arr += cool[..., None] * np.array([2, 6, 16], dtype=np.float32)

    # nubes altas: bandas finas apenas iluminadas
    arr = clouds(arr, sun_x, sun_y, amount=0.9, seed=4, band_top=0.12, band_bottom=0.52)

    # sol limpio, que la cresta más adelante va a comer por abajo
    arr = sun_disc(arr, sun_x, sun_y, sun_r)

    # cordillera: de lejos a cerca. La lejana es la más clara y tiene nieve.
    arr = mountain(arr, 0.545, 0.070, 21, "#6f3a3f", "#3c2233", depth=0.26,
                   rim=("#ffb070", 0.20), snow=("#f6c39a", 0.605, 0.55), jag=0.72, tilt=-0.06, sharp=1.15)
    arr = haze(arr, h * 0.585, h * 0.055, "#a85a3c", 0.20)

    arr = mountain(arr, 0.615, 0.050, 33, "#40212f", "#24131f", depth=0.26,
                   rim=("#ff9450", 0.22), snow=("#e9ad84", 0.665, 0.30), jag=0.55, tilt=0.05)
    arr = haze(arr, h * 0.645, h * 0.045, "#7a3c30", 0.18)

    arr = mountain(arr, 0.678, 0.034, 48, "#22121e", "#120a14", depth=0.24,
                   rim=("#f97a3e", 0.24), jag=0.34, tilt=-0.03)
    arr = haze(arr, h * 0.705, h * 0.040, "#4e2520", 0.18)

    arr = mountain(arr, 0.742, 0.022, 59, "#100910", "#070407", depth=0.24,
                   rim=("#c25a2c", 0.22), jag=0.18)

    # valle: del horizonte al pie
    arr = valley(arr, 0.775, "#0d0709", "#040304")
    arr = vine_rows(arr, horizon=0.775, vx=0.66, count=30, color="#020203", alpha=150)
    arr = haze(arr, h * 0.79, h * 0.05, "#3a1c19", 0.30)

    arr = vignette(arr, strength=0.42, power=2.0, cy=0.55)
    arr = add_grain(arr, 3.2, seed=8)
    return to_img(arr)


def clouds(arr, sun_x, sun_y, amount=1.0, seed=3, band_top=0.16, band_bottom=0.55):
    """Bandas nubosas finas y alargadas, encendidas cerca del sol."""
    h, w = arr.shape[:2]
    r = np.random.default_rng(seed)
    acc = np.zeros((h, w), dtype=np.float32)
    for i in range(9):
        cy = (band_top + (band_bottom - band_top) * (i / 8) ** 1.15 + r.normal(0, 0.008)) * h
        thick = (0.004 + r.random() * 0.010) * h
        n = fbm_1d(w, octaves=6, base=0.55, seed=seed * 17 + i)
        n = np.clip((n - 0.46) / 0.44, 0, 1) ** 1.25
        env = np.exp(-(((np.arange(h) - cy) / thick) ** 2))
        acc += env[:, None] * n[None, :] * (0.35 + r.random() * 0.5)
    acc = np.asarray(
        Image.fromarray(np.clip(acc * 90, 0, 255).astype(np.uint8)).filter(
            ImageFilter.GaussianBlur(max(3, w // 240))
        )
    ).astype(np.float32) / 255.0

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = (xx - sun_x) / (w * 0.55)
    dy = (yy - sun_y) / (h * 0.30)
    lit = np.clip(1 - np.sqrt(dx * dx + dy * dy), 0, 1) ** 2.2
    # nubes lejanas del sol: gris violeta frío; cerca: cobre encendido
    base_col = np.array([26, 22, 44], dtype=np.float32)
    warm_col = np.array([255, 150, 92], dtype=np.float32)
    col = base_col[None, None, :] * (1 - lit[..., None]) + warm_col[None, None, :] * lit[..., None]
    out = arr + acc[..., None] * col * 0.95 * amount
    # apagar un poco el cielo justo arriba del horizonte fuera del sol
    return out


def valley(arr, horizon, top, bottom):
    h, w = arr.shape[:2]
    out = arr.copy()
    y0 = int(h * horizon)
    ys = np.linspace(0, 1, h - y0, dtype=np.float32)[:, None]
    grad = hx(top)[None, :] * (1 - ys) + hx(bottom)[None, :] * ys
    out[y0:, :, :] = grad[:, None, :]
    r = np.random.default_rng(27)
    n = r.normal(0, 4, ((h - y0) // 8 + 1, w // 8 + 1)).astype(np.float32)
    n = np.asarray(
        Image.fromarray(np.clip(n + 128, 0, 255).astype(np.uint8)).resize((w, h - y0), Image.BICUBIC)
    ).astype(np.float32) - 128
    out[y0:, :, :] += n[:, :, None] * 0.55
    return np.clip(out, 0, 255)


def vine_rows(arr, horizon, vx=0.5, count=28, color="#020203", alpha=150):
    """Hileras de viñedo en perspectiva de un punto: líneas que convergen en el
    horizonte. Se lee como una ladera plantada y da profundidad al pie del cuadro."""
    h, w = arr.shape[:2]
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    c = tuple(int(v) for v in hx(color)) + (alpha,)
    vy = h * horizon
    r = np.random.default_rng(14)
    for i in range(count):
        f = i / max(1, count - 1)
        x_far = w * (vx + (f - 0.5) * 0.10)
        x_near = w * (-0.55 + f * 2.1) + r.normal(0, w * 0.012)
        y_near = h * 1.02
        # curva suave: la hilera se abre desde el punto de fuga
        pts = []
        for k in range(18):
            t = k / 17
            te = t ** 1.55
            x = x_far + (x_near - x_far) * te
            y = vy + (y_near - vy) * te
            x += math.sin(t * math.pi) * (x_near - x_far) * 0.035
            pts.append((x, y))
        width = max(1, int(1 + 5.2 * f * (w / 2560)))
        d.line(pts, fill=c, width=width, joint="curve")
        # borde de luz sobre la hilera más lejana
        if f > 0.25:
            hi = tuple(int(v) for v in hx("#c26a38")) + (int(10 + 26 * f),)
            d.line([(px, py - width * 0.55) for px, py in pts[3:]], fill=hi, width=max(1, width // 3))
    layer = layer.filter(ImageFilter.GaussianBlur(max(0.6, w / 3200)))
    base = to_img(arr).convert("RGBA")
    return np.asarray(Image.alpha_composite(base, layer).convert("RGB")).astype(np.float32)


def make_ridge(w=2000, h=1250):
    """Hora azul: la misma cordillera cuando el sol ya cayó. Sin sol, con
    estrellas y filos fríos. Es la banda de la sección de la finca."""
    arr = sky(
        [
            (0.00, "#02040b"),
            (0.20, "#050a1a"),
            (0.38, "#0a1430"),
            (0.52, "#131f44"),
            (0.62, "#1e2a52"),
            (0.69, "#3a3450"),
            (0.735, "#6a3d40"),
            (0.765, "#3a2634"),
            (0.80, "#16131f"),
            (1.00, "#08070c"),
        ],
        w,
        h,
    )
    arr = stars(arr, count=460, y_max=0.52, seed=7)
    arr = sky_glow(arr, w * 0.30, h * 0.74, w * 0.30, "#6a3438", 0.14)

    arr = mountain(arr, 0.515, 0.072, 71, "#3b3a5c", "#1c1d38", depth=0.26,
                   rim=("#b9c6ea", 0.17), snow=("#dfe6f8", 0.585, 0.68), jag=0.80, tilt=-0.05, sharp=1.18)
    arr = haze(arr, h * 0.555, h * 0.055, "#4e4468", 0.18)

    arr = mountain(arr, 0.600, 0.055, 82, "#22243e", "#131627", depth=0.26,
                   rim=("#a9bce6", 0.18), snow=("#ccd8f2", 0.655, 0.38), jag=0.62, tilt=0.04)
    arr = haze(arr, h * 0.632, h * 0.05, "#332e4e", 0.16)

    arr = mountain(arr, 0.672, 0.042, 93, "#111423", "#090b15", depth=0.24,
                   rim=("#b06a56", 0.17), jag=0.42, tilt=-0.03)
    arr = haze(arr, h * 0.698, h * 0.045, "#372034", 0.20)

    arr = mountain(arr, 0.748, 0.030, 104, "#090911", "#040407", depth=0.24,
                   rim=("#6b4044", 0.16), jag=0.24)

    arr = valley(arr, 0.79, "#07070f", "#030306")
    arr = vine_rows(arr, horizon=0.79, vx=0.38, count=26, color="#010104", alpha=150)
    arr = haze(arr, h * 0.80, h * 0.06, "#1a1828", 0.34)

    arr = vignette(arr, strength=0.44, power=2.0, cy=0.5)
    arr = add_grain(arr, 3.4, seed=19)
    return to_img(arr).crop((0, 0, w, int(h * 0.82)))


def make_vine(w=1800, h=1350):
    """Placa de viñedo para redes/OG alternativo: misma hora dorada, encuadre
    más cerrado y con más hilera en primer plano."""
    arr = make_hero(w, h)
    return arr


def make_og(hero):
    w, h = 1200, 630
    im = hero.copy()
    ratio = max(w / im.width, h / im.height)
    im = im.resize((int(im.width * ratio), int(im.height * ratio)), Image.LANCZOS)
    left = int((im.width - w) * 0.55)
    top = (im.height - h) // 2
    im = im.crop((left, top, left + w, top + h)).convert("RGBA")
    # velo a la izquierda para que el texto tenga contraste
    veil = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    vd = ImageDraw.Draw(veil)
    for x in range(w):
        a = int(max(0, 190 * (1 - x / (w * 0.78))))
        vd.line([(x, 0), (x, h)], fill=(6, 5, 8, a))
    im = Image.alpha_composite(im, veil)
    d = ImageDraw.Draw(im)
    try:
        serif = ImageFont.truetype("C:/Windows/Fonts/georgia.ttf", 104)
        serif_i = ImageFont.truetype("C:/Windows/Fonts/georgiai.ttf", 104)
        mono = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 17)
        small = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 13)
    except OSError:
        serif = serif_i = mono = small = ImageFont.load_default()
    d.text((64, 60), "LOS CHACAYES · VALLE DE UCO · MENDOZA", font=small, fill=(214, 198, 176, 235))
    y = 348
    d.text((64, y), "ALTA", font=serif, fill=(246, 238, 225, 250))
    d.text((64 + d.textlength("ALTA", font=serif), y), "VIÑA", font=serif_i, fill=(226, 118, 82, 255))
    d.text((68, y + 126), "Vinos de parcela a 1.180 m · Series cortas", font=mono, fill=(226, 212, 190, 240))
    d.line([(64, y + 178), (430, y + 178)], fill=(214, 110, 78, 230), width=2)
    d.text((64, y + 196), "altavina.vercel.app", font=small, fill=(190, 176, 156, 220))
    im.convert("RGB").save(IMG / "og.jpg", quality=86, optimize=True, progressive=True)


def save_variants(im, name, widths, quality=82):
    for w in widths:
        r = im.copy()
        r.thumbnail((w, 100000), Image.LANCZOS)
        r.save(IMG / f"{name}-{w}.jpg", quality=quality, optimize=True, progressive=True)
        r.save(IMG / f"{name}-{w}.webp", quality=quality - 2, method=6)
    im.save(IMG / f"{name}.jpg", quality=quality, optimize=True, progressive=True)


def main():
    print("hero…")
    hero = make_hero()
    save_variants(hero, "hero", [2560, 1440, 720], quality=82)
    print("ridge…")
    ridge = make_ridge()
    ridge.thumbnail((1800, 100000), Image.LANCZOS)
    ridge.save(PLATES / "plate-ridge.webp", quality=80, method=6)
    print("og…")
    make_og(hero)
    for p in sorted(IMG.rglob("*")):
        if p.suffix in {".jpg", ".webp"} and p.name.startswith(("hero", "og", "plate")):
            print(f"  {p.relative_to(ROOT)}  {p.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
