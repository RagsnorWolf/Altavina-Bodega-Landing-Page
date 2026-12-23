#!/usr/bin/env python3
"""ALTAVIÑA — escena de render fotorrealista con Blender 5.3 + Cycles (CPU).

Modos:
  hero       Botella recortada sobre fondo transparente (film_transparent).
  beauty     Set cinematográfico: pizarra, madera, copa, corchos, piedras de río,
             placa de latón, barrica al fondo y bokeh cálido de atardecer.
  turntable  N fotogramas girando la botella sobre su eje Z (fondo transparente).

Vinos con etiqueta y cápsula propias: cota-1180, hormiga-negra, altavina-malbec.

Uso (desde la carpeta altavina/):
  blender --background --factory-startup --python tools/blender/scene.py -- \
      --mode hero --wine hormiga-negra --width 600 --height 1800 --samples 72 \
      --out _qa/render/preview/hormiga-hero.png

Todo el arte (botella, vino, copa, etiqueta, cápsula, set, props) se construye
por código. El único recurso externo es el HDRI de Poly Haven (CC0).
"""
from __future__ import annotations

import argparse
import math
import random
import sys
import time
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
RENDER_DIR = ROOT / "assets" / "img" / "render"
TEXTURE_DIR = ROOT / "tools" / "blender" / "textures"
HDRI_DIR = ROOT / "tools" / "blender" / "hdri"
FONT_DIR = ROOT / "tools" / "fonts-master"

# ── Dimensiones (metros) ───────────────────────────────────────────────────
BODY_R = 0.0380
WALL = 0.0038
INNER_R = BODY_R - WALL
NECK_OUT = 0.0150
NECK_IN = 0.0118
BODY_TOP = 0.193
NECK_START = 0.250
BOTTLE_TOP = 0.3005
FILL_Z = 0.2525
CAPSULE_BOTTOM = 0.2605
CAPSULE_TOP = 0.3024
LABEL_Z0 = 0.064
LABEL_SPAN_DEG = 190.0
LABEL_ASPECT = 2400 / 1600
SLAB_TOP = 0.052

WINE_CFG = {
    "cota-1180": {
        "label": "cota-1180",
        "band_srgb": (0.44, 0.085, 0.072),
        "band_finish": "gloss",
        "ring": "gold",
        "top": "copper",
    },
    "hormiga-negra": {
        "label": "hormiga-negra",
        "band_srgb": (0.040, 0.034, 0.031),
        "band_finish": "matte",
        "ring": "copper",
        "top": "copper",
    },
    "altavina-malbec": {
        "label": "altavina-malbec",
        "band_srgb": (0.31, 0.050, 0.040),
        "band_finish": "gloss",
        "ring": "gold",
        "top": "gold",
    },
    "cima-1210": {
        "label": "cima-1210",
        "band_srgb": (0.032, 0.030, 0.036),
        "band_finish": "matte",
        "ring": "gold",
        "top": "gold",
    },
    "pedernal": {
        "label": "pedernal",
        "band_srgb": (0.040, 0.070, 0.064),
        "band_finish": "matte",
        "ring": "gold",
        "top": "gold",
    },
    "noche-alta": {
        "label": "noche-alta",
        "band_srgb": (0.030, 0.048, 0.125),
        "band_finish": "gloss",
        "ring": "gold",
        "top": "gold",
    },
}


# ── Utilidades ─────────────────────────────────────────────────────────────
def srgb_to_linear(c):
    out = []
    for v in c:
        v = v / 255.0 if max(c) > 1.0 else v
        out.append(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4)
    return tuple(out)


def bezier(p0, p1, p2, p3, n):
    pts = []
    for i in range(n + 1):
        t = i / n
        u = 1 - t
        x = u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0]
        y = u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts


def catmull(points, samples=8):
    pts = [points[0]] + list(points) + [points[-1]]
    out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        for s in range(samples):
            t = s / samples
            t2, t3 = t * t, t * t * t
            x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
            y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
            out.append((x, y))
    out.append(points[-1])
    return out


def smooth(p0, p1, n):
    pts = []
    for i in range(n + 1):
        t = i / n
        s = t * t * (3 - 2 * t)
        pts.append((p0[0] + (p1[0] - p0[0]) * s, p0[1] + (p1[1] - p0[1]) * s))
    return pts


def join(*segments):
    out = []
    for seg in segments:
        for p in seg:
            if not out or (abs(out[-1][0] - p[0]) > 1e-7 or abs(out[-1][1] - p[1]) > 1e-7):
                out.append(p)
    return out


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def lathe(name, profile, segments, mat, smooth_shade=True):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0.0, z)) for r, z in profile]
    edges = [bm.edges.new((verts[i], verts[(i + 1) % len(verts)])) for i in range(len(verts))]
    bmesh.ops.spin(
        bm, geom=verts + edges, cent=(0, 0, 0), axis=(0, 0, 1), dvec=(0, 0, 0),
        angle=2 * math.pi, steps=segments, use_merge=True, use_normal_flip=False, use_duplicate=False,
    )
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    degenerate = [f for f in bm.faces if f.calc_area() < 1e-12]
    if degenerate:
        bmesh.ops.delete(bm, geom=degenerate, context="FACES_ONLY")
    loose = [v for v in bm.verts if not v.link_faces]
    if loose:
        bmesh.ops.delete(bm, geom=loose, context="VERTS")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    if smooth_shade:
        for poly in mesh.polygons:
            poly.use_smooth = True
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    link(obj)
    obj.data.materials.append(mat)
    return obj


# ── Perfiles de la botella ─────────────────────────────────────────────────
def glass_profile():
    base_out = join(
        [(0.0, 0.0092)],
        smooth((0.0, 0.0092), (0.024, 0.0050), 14),
        smooth((0.024, 0.0050), (0.0310, 0.0000), 12),
        [(0.0335, 0.0000)],
        smooth((0.0335, 0.0000), (0.0379, 0.0038), 10),
        smooth((0.0379, 0.0038), (BODY_R, 0.0100), 8),
    )
    body_out = [(BODY_R, 0.0100), (BODY_R, BODY_TOP)]
    shoulder_out = bezier((BODY_R, BODY_TOP), (BODY_R, 0.233), (0.0182, 0.2365), (NECK_OUT, NECK_START), 34)
    neck_out = [(NECK_OUT, NECK_START), (NECK_OUT, 0.2905)]
    lip_out = join(
        smooth((NECK_OUT, 0.2905), (0.0168, 0.2932), 8),
        [(0.0168, 0.2972)],
        smooth((0.0168, 0.2972), (0.0158, 0.3002), 8),
        [(0.0138, 0.3005)],
        smooth((0.0138, 0.3005), (NECK_IN, 0.2992), 6),
    )
    neck_in = [(NECK_IN, 0.2992), (NECK_IN, NECK_START + 0.0005)]
    shoulder_in = bezier((NECK_IN, NECK_START + 0.0005), (0.0160, 0.2360), (INNER_R, 0.2275), (INNER_R, 0.191), 34)
    body_in = [(INNER_R, 0.191), (INNER_R, 0.0155)]
    base_in = join(
        smooth((INNER_R, 0.0155), (0.0300, 0.0112), 10),
        smooth((0.0300, 0.0112), (0.0, 0.0218), 20),
    )
    return join(base_out, body_out, shoulder_out, neck_out, lip_out, neck_in[1:], shoulder_in, body_in, base_in)


def liquid_profile():
    o = 0.00015
    r_body = INNER_R + o
    r_neck = NECK_IN + o
    bottom = join(
        [(0.0, 0.02125)],
        smooth((0.0, 0.02125), (0.0300, 0.01075), 20),
        smooth((0.0300, 0.01075), (r_body, 0.0150), 10),
    )
    body = [(r_body, 0.0150), (r_body, 0.191)]
    shoulder = bezier((r_body, 0.191), (INNER_R + o, 0.2275), (0.0160 + o, 0.2360), (r_neck, NECK_START + 0.0005), 34)
    neck = [(r_neck, NECK_START + 0.0005), (r_neck, FILL_Z)]
    surface = [(r_neck, FILL_Z), (0.0, FILL_Z)]
    return join(bottom, body, shoulder, neck, surface)


def capsule_profile():
    return join(
        [(0.0, CAPSULE_BOTTOM)],
        [(0.0156, CAPSULE_BOTTOM)],
        smooth((0.0156, CAPSULE_BOTTOM), (0.01675, 0.2614), 6),
        [(0.01675, 0.2640), (0.01675, 0.2748)],
        [(0.01730, 0.2753), (0.01730, 0.2765), (0.01675, 0.2770)],
        [(0.01675, 0.2878)],
        smooth((0.01675, 0.2878), (0.01810, 0.2902), 8),
        [(0.01810, 0.2972)],
        smooth((0.01810, 0.2972), (0.01755, 0.2998), 8),
        smooth((0.01755, 0.2998), (0.01620, 0.3015), 8),
        smooth((0.01620, 0.3015), (0.01380, 0.3023), 6),
        [(0.0100, 0.3024)],
        [(0.0, CAPSULE_TOP)],
    )


def glass_v2_profiles():
    """Copa de Burdeos afinada (alto 234 mm, pared fina ~1,4 mm) y vino."""
    foot = [
        (0.0000, 0.0030), (0.0180, 0.0027), (0.0330, 0.0014), (0.0415, 0.0000),
        (0.0432, 0.0004), (0.0436, 0.0016), (0.0428, 0.0030),
        (0.0335, 0.0046), (0.0185, 0.0062), (0.0085, 0.0094), (0.0052, 0.0165),
        (0.0042, 0.0400), (0.0038, 0.0750), (0.0040, 0.0980),
    ]
    outer_bowl = [
        (0.0062, 0.1030), (0.0150, 0.1068), (0.0270, 0.1136), (0.0378, 0.1252),
        (0.0438, 0.1398), (0.0464, 0.1560), (0.0462, 0.1720), (0.0436, 0.1898),
        (0.0398, 0.2070), (0.0364, 0.2224), (0.0346, 0.2330),
    ]
    rim = [(0.0342, 0.2342), (0.0337, 0.2333)]
    inner_bowl_top_down = [
        (0.0332, 0.2230), (0.0350, 0.2074), (0.0384, 0.1895), (0.0421, 0.1720),
        (0.0447, 0.1560), (0.0422, 0.1405), (0.0362, 0.1266), (0.0256, 0.1152),
        (0.0142, 0.1088), (0.0060, 0.1052), (0.0000, 0.1040),
    ]
    prof = join(
        catmull(foot, 8),
        catmull(outer_bowl, 9),
        smooth(outer_bowl[-1], rim[0], 4)[1:],
        rim[1:],
        catmull(inner_bowl_top_down, 9),
    )

    # vino: dentro de la cavidad, hasta 142 mm, con menisco apenas curvado
    # (el perfil debe ir de abajo hacia arriba: se invierte la pared interior)
    wall = catmull(list(reversed(inner_bowl_top_down[1:])), 12)
    level = 0.1425
    wine = [(0.0, wall[0][1] - 0.0002)]
    for r, z in wall:
        if r <= 0:
            continue
        zz = z - 0.00025
        rr = max(0.0, r - 0.00035)
        if zz >= level:
            pr, pz = wine[-1]
            t = (level - pz) / (zz - pz) if zz != pz else 0.0
            r_cross = pr + (rr - pr) * t
            wine.append((r_cross, level))
            break
        wine.append((rr, zz))
    r_top = wine[-1][0]
    wine.append((r_top * 0.72, level - 0.00035))
    wine.append((r_top * 0.36, level - 0.00062))
    wine.append((0.0, level - 0.00070))
    return prof, wine


# ── Materiales ─────────────────────────────────────────────────────────────
def new_mat(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    for node in list(nt.nodes):
        if node.type not in {"BSDF_PRINCIPLED", "OUTPUT_MATERIAL"}:
            nt.nodes.remove(node)
    return mat


def principled(mat):
    return mat.node_tree.nodes["Principled BSDF"]


def mat_emission(name, color, strength):
    mat = new_mat(name)
    nt = mat.node_tree
    for node in list(nt.nodes):
        if node.type == "BSDF_PRINCIPLED":
            nt.nodes.remove(node)
    out = nt.nodes["Material Output"]
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def image_node(nt, path, colorspace):
    img = bpy.data.images.load(str(path), check_existing=True)
    img.colorspace_settings.name = colorspace
    node = nt.nodes.new("ShaderNodeTexImage")
    node.image = img
    node.extension = "EXTEND"
    return node


def mat_glass():
    mat = new_mat("Vidrio_oliva")
    nt = mat.node_tree
    b = principled(mat)
    b.inputs["Base Color"].default_value = (0.965, 0.988, 0.965, 1)
    b.inputs["Roughness"].default_value = 0.010
    b.inputs["IOR"].default_value = 1.53
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["Specular IOR Level"].default_value = 0.5

    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 8.0
    noise.inputs["Detail"].default_value = 2.0
    noise.inputs["Roughness"].default_value = 0.4
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.028
    bump.inputs["Distance"].default_value = 0.0006
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])

    # vidrio verde oliva: se aclara en los bordes finos, nunca negro plano
    vol = nt.nodes.new("ShaderNodeVolumeAbsorption")
    vol.inputs["Color"].default_value = (0.62, 0.92, 0.56, 1)
    vol.inputs["Density"].default_value = 270.0
    out = nt.nodes["Material Output"]
    nt.links.new(vol.outputs["Volume"], out.inputs["Volume"])
    return mat


def mat_wine():
    mat = new_mat("Vino_tinto")
    nt = mat.node_tree
    b = principled(mat)
    b.inputs["Base Color"].default_value = (0.995, 0.985, 0.985, 1)
    b.inputs["Roughness"].default_value = 0.0
    b.inputs["IOR"].default_value = 1.345
    b.inputs["Transmission Weight"].default_value = 1.0
    vol = nt.nodes.new("ShaderNodeVolumeAbsorption")
    vol.inputs["Color"].default_value = (0.92, 0.030, 0.055, 1)
    vol.inputs["Density"].default_value = 185.0
    out = nt.nodes["Material Output"]
    nt.links.new(vol.outputs["Volume"], out.inputs["Volume"])
    return mat


def mat_label(prefix):
    mat = new_mat("Etiqueta_" + prefix)
    nt = mat.node_tree
    b = principled(mat)

    base = image_node(nt, TEXTURE_DIR / f"{prefix}-label.png", "sRGB")
    metal = image_node(nt, TEXTURE_DIR / f"{prefix}-label-metal.png", "Non-Color")
    rough = image_node(nt, TEXTURE_DIR / f"{prefix}-label-rough.png", "Non-Color")
    height = image_node(nt, TEXTURE_DIR / f"{prefix}-label-height.png", "Non-Color")
    nt.links.new(base.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(rough.outputs["Color"], b.inputs["Roughness"])

    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.interpolation_type = "SMOOTHSTEP"
    mr.inputs["From Min"].default_value = 0.32
    mr.inputs["From Max"].default_value = 0.68
    nt.links.new(metal.outputs["Color"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], b.inputs["Metallic"])

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.36
    bump.inputs["Distance"].default_value = 0.00055
    nt.links.new(height.outputs["Color"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])

    b.inputs["Specular IOR Level"].default_value = 0.5
    return mat


def _metal_from_srgb(name, srgb, roughness, brushed=False):
    mat = new_mat(name)
    nt = mat.node_tree
    b = principled(mat)
    b.inputs["Base Color"].default_value = (*srgb_to_linear(srgb), 1)
    b.inputs["Metallic"].default_value = 1.0
    b.inputs["Roughness"].default_value = roughness
    if brushed:
        b.inputs["Anisotropic"].default_value = 0.55
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mapping = nt.nodes.new("ShaderNodeMapping")
        mapping.inputs["Scale"].default_value = (180.0, 180.0, 2.0)
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 5.0
        noise.inputs["Detail"].default_value = 4.0
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.10
        bump.inputs["Distance"].default_value = 0.0003
        nt.links.new(tc.outputs["Object"], mapping.inputs["Vector"])
        nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
        rr = nt.nodes.new("ShaderNodeMapRange")
        rr.inputs["From Min"].default_value = 0.3
        rr.inputs["From Max"].default_value = 0.7
        rr.inputs["To Min"].default_value = max(0.05, roughness - 0.05)
        rr.inputs["To Max"].default_value = roughness + 0.10
        nt.links.new(noise.outputs["Fac"], rr.inputs["Value"])
        nt.links.new(rr.outputs["Result"], b.inputs["Roughness"])
    return mat


def mat_capsule_set(cfg):
    band_srgb = cfg["band_srgb"]
    m_band = new_mat("Capsula_banda")
    nt = m_band.node_tree
    b = principled(m_band)
    b.inputs["Base Color"].default_value = (*srgb_to_linear(band_srgb), 1)
    if cfg["band_finish"] == "matte":
        b.inputs["Roughness"].default_value = 0.52
        b.inputs["Coat Weight"].default_value = 0.06
        b.inputs["Coat Roughness"].default_value = 0.35
        b.inputs["Sheen Weight"].default_value = 0.15
    else:
        b.inputs["Roughness"].default_value = 0.24
        b.inputs["Coat Weight"].default_value = 0.45
        b.inputs["Coat Roughness"].default_value = 0.08

    if cfg["ring"] == "gold":
        m_ring = _metal_from_srgb("Capsula_anillo", (0.93, 0.73, 0.37), 0.16)
    else:
        m_ring = _metal_from_srgb("Capsula_anillo", (0.87, 0.58, 0.40), 0.20)

    if cfg["top"] == "gold":
        m_top = _metal_from_srgb("Capsula_tapa", (0.93, 0.76, 0.42), 0.26, brushed=True)
    else:
        m_top = _metal_from_srgb("Capsula_tapa", (0.86, 0.58, 0.42), 0.24, brushed=True)
    return m_band, m_ring, m_top


def _simple_noise_mat(name, stops, rough_range, bump_strength=0.12, bump_scale=120.0, noise_scale=4.0, detail=9.0, distortion=0.8, spec=0.5):
    """Material procedural genérico: ruido → rampa de color, rugosidad variable y micro-relieve."""
    mat = new_mat(name)
    nt = mat.node_tree
    b = principled(mat)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    n1 = nt.nodes.new("ShaderNodeTexNoise")
    n1.inputs["Scale"].default_value = noise_scale
    n1.inputs["Detail"].default_value = detail
    n1.inputs["Roughness"].default_value = 0.6
    n1.inputs["Distortion"].default_value = distortion
    nt.links.new(tc.outputs["Object"], n1.inputs["Vector"])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    el = ramp.color_ramp.elements
    el[0].position = stops[0][0]
    el[0].color = (*stops[0][1], 1)
    el[1].position = stops[-1][0]
    el[1].color = (*stops[-1][1], 1)
    for pos, col in stops[1:-1]:
        e = el.new(pos)
        e.color = (*col, 1)
    nt.links.new(n1.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])

    rr = nt.nodes.new("ShaderNodeMapRange")
    rr.inputs["From Min"].default_value = 0.30
    rr.inputs["From Max"].default_value = 0.70
    rr.inputs["To Min"].default_value = rough_range[0]
    rr.inputs["To Max"].default_value = rough_range[1]
    nt.links.new(n1.outputs["Fac"], rr.inputs["Value"])
    nt.links.new(rr.outputs["Result"], b.inputs["Roughness"])

    n2 = nt.nodes.new("ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value = bump_scale
    n2.inputs["Detail"].default_value = 4.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = bump_strength
    bump.inputs["Distance"].default_value = 0.0005
    nt.links.new(tc.outputs["Object"], n2.inputs["Vector"])
    nt.links.new(n2.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Specular IOR Level"].default_value = spec
    return mat


def mat_slate():
    return _simple_noise_mat(
        "Pizarra",
        stops=[
            (0.30, (0.010, 0.010, 0.011)),
            (0.52, (0.030, 0.029, 0.030)),
            (0.74, (0.072, 0.068, 0.064)),
        ],
        rough_range=(0.14, 0.32),
        bump_strength=0.10,
        bump_scale=160.0,
        noise_scale=3.6,
        detail=10.0,
        distortion=1.0,
    )


def mat_wood():
    mat = new_mat("Roble_oscuro")
    nt = mat.node_tree
    b = principled(mat)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (0.55, 9.0, 1.0)
    mapping.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(8))
    nt.links.new(tc.outputs["Object"], mapping.inputs["Vector"])
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Y"
    wave.wave_profile = "SIN"
    wave.inputs["Scale"].default_value = 1.3
    wave.inputs["Distortion"].default_value = 7.5
    wave.inputs["Detail"].default_value = 3.0
    wave.inputs["Detail Scale"].default_value = 1.2
    nt.links.new(mapping.outputs["Vector"], wave.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    el = ramp.color_ramp.elements
    el[0].position = 0.18
    el[0].color = (0.012, 0.0055, 0.0030, 1)
    el[1].position = 0.88
    el[1].color = (0.082, 0.036, 0.017, 1)
    mid = el.new(0.52)
    mid.color = (0.038, 0.016, 0.0075, 1)
    nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    rr = nt.nodes.new("ShaderNodeMapRange")
    rr.inputs["To Min"].default_value = 0.26
    rr.inputs["To Max"].default_value = 0.44
    nt.links.new(wave.outputs["Fac"], rr.inputs["Value"])
    nt.links.new(rr.outputs["Result"], b.inputs["Roughness"])
    fine = nt.nodes.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value = 260.0
    fine.inputs["Detail"].default_value = 3.0
    nt.links.new(mapping.outputs["Vector"], fine.inputs["Vector"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    bump.inputs["Distance"].default_value = 0.0004
    nt.links.new(fine.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Coat Weight"].default_value = 0.18
    b.inputs["Coat Roughness"].default_value = 0.20
    return mat


def mat_plaster():
    mat = new_mat("Revoque_estudio")
    nt = mat.node_tree
    b = principled(mat)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    n1 = nt.nodes.new("ShaderNodeTexNoise")
    n1.inputs["Scale"].default_value = 1.6
    n1.inputs["Detail"].default_value = 8.0
    n1.inputs["Distortion"].default_value = 0.5
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    el = ramp.color_ramp.elements
    el[0].position = 0.3
    el[0].color = (0.011, 0.0075, 0.0055, 1)
    el[1].position = 0.75
    el[1].color = (0.040, 0.024, 0.016, 1)
    nt.links.new(tc.outputs["Object"], n1.inputs["Vector"])
    nt.links.new(n1.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    rr = nt.nodes.new("ShaderNodeMapRange")
    rr.inputs["To Min"].default_value = 0.72
    rr.inputs["To Max"].default_value = 0.92
    nt.links.new(n1.outputs["Fac"], rr.inputs["Value"])
    nt.links.new(rr.outputs["Result"], b.inputs["Roughness"])
    b.inputs["Specular IOR Level"].default_value = 0.25
    n2 = nt.nodes.new("ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value = 130.0
    n2.inputs["Detail"].default_value = 4.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.12
    bump.inputs["Distance"].default_value = 0.002
    nt.links.new(tc.outputs["Object"], n2.inputs["Vector"])
    nt.links.new(n2.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return mat


def mat_cork():
    mat = new_mat("Corcho")
    nt = mat.node_tree
    b = principled(mat)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 95.0
    n.inputs["Detail"].default_value = 3.0
    n.inputs["Roughness"].default_value = 0.7
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    el = ramp.color_ramp.elements
    el[0].position = 0.36
    el[0].color = (0.16, 0.075, 0.032, 1)
    el[1].position = 0.66
    el[1].color = (0.52, 0.30, 0.14, 1)
    nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
    nt.links.new(n.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.86
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.42
    bump.inputs["Distance"].default_value = 0.0008
    nt.links.new(n.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return mat


def mat_pebble(name, srgb_a, srgb_b, rough=(0.30, 0.48)):
    return _simple_noise_mat(
        name,
        stops=[(0.28, srgb_to_linear(srgb_a)), (0.72, srgb_to_linear(srgb_b))],
        rough_range=rough,
        bump_strength=0.16,
        bump_scale=90.0,
        noise_scale=10.0,
        detail=7.0,
        distortion=0.3,
        spec=0.55,
    )


# ── Geometría del set ──────────────────────────────────────────────────────
def plane_obj(name, verts, faces, mat):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    link(obj)
    obj.data.materials.append(mat)
    for p in mesh.polygons:
        p.use_smooth = True
    return obj


def build_room(mat_wood, mat_plaster):
    """Mesa de roble + ciclorama de revoque que sube al fondo."""
    # piso de madera
    y0, y1 = -2.6, 1.78
    plane_obj(
        "Mesa_roble",
        [(-5.0, y0, 0.0), (5.0, y0, 0.0), (5.0, y1, 0.0), (-5.0, y1, 0.0)],
        [(0, 1, 2, 3)],
        mat_wood,
    )
    # ciclorama: recto en el piso hasta y1, curva radio 0.85 hasta pared y=2.63, sube a 3.4
    prof = [(y1, 0.0)]
    rad = 0.85
    for i in range(1, 25):
        a = -math.pi / 2 + (i / 24) * (math.pi / 2)
        prof.append((y1 + rad + rad * math.cos(a), rad + rad * math.sin(a)))
    wall_y = y1 + rad
    for i in range(1, 9):
        prof.append((wall_y, rad + i * (3.4 - rad) / 8))
    xs = [-5.5, 5.5]
    verts = []
    for x in xs:
        for (y, z) in prof:
            verts.append((x, y, z))
    cols = len(xs)
    faces = []
    for j in range(len(prof) - 1):
        faces.append((j * cols, j * cols + 1, (j + 1) * cols + 1, (j + 1) * cols))
    plane_obj("Ciclorama", verts, faces, mat_plaster)


def build_slab(mat_slate, mat_wood):
    """Losa de pizarra apoyalibros con canto biselado."""
    w, d, h = 0.98, 0.64, SLAB_TOP
    cx, cy = 0.02, 0.03
    x0, x1 = cx - w / 2, cx + w / 2
    y0, y1 = cy - d / 2, cy + d / 2
    # base de madera debajo de la pizarra (canto vivo)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, h / 2))
    slab = bpy.context.active_object
    slab.name = "Losa_pizarra"
    slab.scale = (w, d, h)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bev = slab.modifiers.new("Bisel", "BEVEL")
    bev.width = 0.006
    bev.segments = 3
    bev.limit_method = "ANGLE"
    slab.data.materials.append(mat_slate)

    # zócalo de madera que asoma bajo la pizarra
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, h / 2 - 0.012))
    base = bpy.context.active_object
    base.name = "Zocalo_madera"
    base.scale = (w + 0.030, d + 0.030, h - 0.014)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bv2 = base.modifiers.new("Bisel", "BEVEL")
    bv2.width = 0.004
    bv2.segments = 2
    base.data.materials.append(mat_wood)
    return slab


def ico_sphere(name, loc, radius, mat, scale=(1, 1, 1), rot=(0, 0, 0), subdiv=3, rough=0.0, seed=0):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    # Blender 5.x: create_icosphere trae radius=0.0 por defecto; sin esto crea
    # una esfera degenerada (vértices en el origen) e invisible en el render.
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    rng = random.Random(seed)
    for v in bm.verts:
        k = radius * (1.0 + rough * (rng.random() - 0.5)) if rough else radius
        v.co.x *= k
        v.co.y *= k
        v.co.z *= k
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    link(obj)
    obj.location = loc
    obj.scale = scale
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    return obj


def build_pebbles(mats):
    stones = [
        # x, y, radio, escala, rot z, mat
        (0.236, -0.108, 0.034, (1.16, 0.86, 0.58), 20, 0),
        (0.292, -0.046, 0.026, (1.04, 0.82, 0.62), 68, 1),
        (0.206, -0.188, 0.024, (1.10, 0.80, 0.54), 130, 2),
        (-0.190, -0.186, 0.030, (1.14, 0.84, 0.56), 48, 2),
        (-0.262, -0.112, 0.024, (1.04, 0.86, 0.60), 100, 0),
        (-0.168, -0.072, 0.020, (1.02, 0.86, 0.60), 250, 1),
        (0.318, 0.082, 0.030, (1.18, 0.88, 0.58), 310, 1),
        (0.056, -0.246, 0.022, (1.08, 0.82, 0.56), 170, 2),
    ]
    for i, (x, y, r, sc, rz, mi) in enumerate(stones):
        ico_sphere(
            f"Piedra_{i}", (x, y, SLAB_TOP + r * sc[2] * 0.86), r, mats[mi],
            scale=sc, rot=(0.1 * i, 0.06 * i, math.radians(rz)), subdiv=3, rough=0.16, seed=40 + i,
        )


def build_corks(mat_cork, z0=SLAB_TOP, spots=None):
    """Corchos de corcho natural, uno apoyado y dos al frente."""
    profile = join(
        [(0.0, 0.0)],
        smooth((0.0, 0.0), (0.0105, 0.0008), 4),
        [(0.0112, 0.0024), (0.0112, 0.0426)],
        smooth((0.0112, 0.0426), (0.0104, 0.0442), 4),
        [(0.0, 0.0446)],
    )
    if spots is None:
        specs = [
            # loc, rot euler, escala
            ((-0.128, -0.165, z0 + 0.0112), (math.radians(90), 0, math.radians(64)), (1, 1, 1)),
            ((-0.092, -0.120, z0 + 0.0112), (math.radians(90), 0, math.radians(101)), (1, 1, 1)),
            ((0.060, -0.205, z0 + 0.0114), (math.radians(96), 0, math.radians(18)), (1.02, 1.02, 0.98)),
        ]
    else:
        specs = [
            ((x, y, z0 + dz), (math.radians(tilt), 0, math.radians(yaw)), sc)
            for (x, y, dz, tilt, yaw, sc) in spots
        ]
    for i, (loc, rot, sc) in enumerate(specs):
        c = lathe(f"Corcho_{i}", profile, 28, mat_cork)
        c.location = loc
        c.rotation_euler = rot
        c.scale = sc


def build_brass_plaque(mat_brass, mat_dark, text_str, root_loc, tilt_deg=62.0, yaw_deg=-9.0):
    root = bpy.data.objects.new("Placa_root", None)
    link(root)
    root.location = root_loc
    root.rotation_euler = (math.radians(tilt_deg), 0.0, math.radians(yaw_deg))

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0))
    plate = bpy.context.active_object
    plate.name = "Placa_laton"
    plate.scale = (0.128, 0.034, 0.0024)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bv = plate.modifiers.new("Bisel", "BEVEL")
    bv.width = 0.0012
    bv.segments = 2
    plate.data.materials.append(mat_brass)
    plate.parent = root

    for i, line in enumerate(text_str.split("\n")):
        cu = bpy.data.curves.new(f"Placa_texto_{i}", "FONT")
        cu.body = line
        font_path = FONT_DIR / ("Fraunces.ttf" if i == 0 else "InstrumentSans.ttf")
        try:
            cu.font = bpy.data.fonts.load(str(font_path))
        except Exception:
            pass
        cu.align_x = "CENTER"
        cu.align_y = "CENTER"
        cu.size = 0.0068 if i == 0 else 0.0036
        cu.extrude = 0.00035
        cu.space_character = 1.12 if i == 0 else 1.28
        ob = bpy.data.objects.new(f"Placa_texto_{i}", cu)
        link(ob)
        ob.data.materials.append(mat_dark)
        ob.location = (0.0, 0.0042 if i == 0 else -0.0078, 0.00145)
        ob.parent = root


def build_barrel(mat_wood, mat_steel, loc=(-1.34, 2.22, 0.29), yaw_deg=58.0):
    """Barrica al fondo (desenfocada): da escala y oficio de bodega."""
    L = 0.86
    prof = []
    n = 20
    for i in range(n + 1):
        t = i / n
        z = t * L
        r = 0.255 + 0.045 * math.sin(math.pi * t) ** 0.8
        prof.append((r, z))
    # cerrar tapas
    prof = [(0.0, 0.0)] + prof + [(0.0, L)]
    root = bpy.data.objects.new("Barrica_root", None)
    link(root)
    root.location = loc
    root.rotation_euler = (0.0, math.radians(90), math.radians(yaw_deg))
    body = lathe("Barrica_cuerpo", prof, 64, mat_wood)
    body.parent = root
    for i, z in enumerate((0.07, 0.34, 0.66, 0.79)):
        t = z / L
        r = 0.255 + 0.045 * math.sin(math.pi * t) ** 0.8 + 0.006
        hp = [(r, z - 0.017), (r + 0.0035, z - 0.017), (r + 0.0035, z + 0.017), (r, z + 0.017)]
        hoop = lathe(f"Barrica_aro_{i}", hp, 64, mat_steel)
        hoop.parent = root


def build_bokeh():
    """Luces cálidas al fondo, fuera de foco: bokeh de atardecer mendocino."""
    rng = random.Random(77)
    warm = [
        ((1.0, 0.48, 0.18), 60.0),
        ((1.0, 0.66, 0.30), 48.0),
        ((1.0, 0.78, 0.46), 36.0),
        ((1.0, 0.36, 0.14), 72.0),
        ((0.72, 0.82, 1.0), 22.0),
    ]
    mats = [mat_emission(f"Bokeh_{i}", c, s) for i, (c, s) in enumerate(warm)]
    spots = [
        (-1.35, 0.22, 0.20, 0), (-1.05, 0.26, 0.34, 1), (-0.55, 0.33, 0.24, 0),
        (-0.22, 0.40, 0.44, 2), (0.06, 0.46, 0.30, 1), (0.34, 0.42, 0.52, 0),
        (0.66, 0.44, 0.33, 3), (0.98, 0.52, 0.47, 1), (1.28, 0.36, 0.29, 0),
        (1.56, 0.48, 0.56, 2), (-1.62, 0.44, 0.50, 3), (0.85, 0.72, 0.19, 4),
        (-0.86, 0.75, 0.17, 4), (0.16, 0.70, 0.20, 1), (-0.32, 0.28, 0.17, 3),
        (1.18, 0.78, 0.24, 0), (-1.22, 0.62, 0.70, 1), (0.50, 0.30, 0.72, 2),
    ]
    for i, (x, y, z, mi) in enumerate(spots):
        r = rng.uniform(0.010, 0.024)
        ico_sphere(f"Bokeh_{i}", (x, 2.30 + (y * 0.45), z), r, mats[mi], scale=(1, 1, 1), subdiv=2)


# ── Set natural: mesa de nogal, jardín al atardecer, uvas y aceitunas ──────
def mat_wood_planks():
    """Nogal cálido con veta larga, poros y tinte distinto por tabla."""
    mat = new_mat("Nogal_mesa")
    nt = mat.node_tree
    b = principled(mat)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    oi = nt.nodes.new("ShaderNodeObjectInfo")
    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    for axis, factor in (("X", 7.3), ("Y", 3.1), ("Z", 11.7)):
        m = nt.nodes.new("ShaderNodeMath")
        m.operation = "MULTIPLY"
        m.inputs[1].default_value = factor
        nt.links.new(oi.outputs["Random"], m.inputs[0])
        nt.links.new(m.outputs["Value"], comb.inputs[axis])
    addv = nt.nodes.new("ShaderNodeVectorMath")
    addv.operation = "ADD"
    nt.links.new(tc.outputs["Object"], addv.inputs[0])
    nt.links.new(comb.outputs["Vector"], addv.inputs[1])

    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (0.85, 7.5, 1.0)
    mapping.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(2.5))
    nt.links.new(addv.outputs["Vector"], mapping.inputs["Vector"])

    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Y"
    wave.wave_profile = "SIN"
    wave.inputs["Scale"].default_value = 1.35
    wave.inputs["Distortion"].default_value = 9.0
    wave.inputs["Detail"].default_value = 4.0
    wave.inputs["Detail Scale"].default_value = 1.35
    wave.inputs["Detail Roughness"].default_value = 0.62
    nt.links.new(mapping.outputs["Vector"], wave.inputs["Vector"])

    cloud = nt.nodes.new("ShaderNodeTexNoise")
    cloud.inputs["Scale"].default_value = 2.6
    cloud.inputs["Detail"].default_value = 5.0
    cloud.inputs["Roughness"].default_value = 0.55
    cloud.inputs["Distortion"].default_value = 0.6
    nt.links.new(addv.outputs["Vector"], cloud.inputs["Vector"])

    # MULTIPLY_ADD: Value * Multiplier + Addend → cloud * 0.38 + wave
    mixf = nt.nodes.new("ShaderNodeMath")
    mixf.operation = "MULTIPLY_ADD"
    mixf.inputs[1].default_value = 0.38
    nt.links.new(cloud.outputs["Fac"], mixf.inputs[0])
    nt.links.new(wave.outputs["Fac"], mixf.inputs[2])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    el = ramp.color_ramp.elements
    el[0].position = 0.22
    el[0].color = (0.010, 0.0045, 0.0020, 1)
    el[1].position = 1.08
    el[1].color = (0.205, 0.108, 0.048, 1)
    for pos, col in (
        (0.44, (0.030, 0.013, 0.0055, 1)),
        (0.62, (0.068, 0.032, 0.0135, 1)),
        (0.82, (0.128, 0.064, 0.0275, 1)),
    ):
        e = el.new(pos)
        e.color = col
    nt.links.new(mixf.outputs["Value"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])

    rr = nt.nodes.new("ShaderNodeMapRange")
    rr.inputs["From Min"].default_value = 0.25
    rr.inputs["From Max"].default_value = 1.05
    rr.inputs["To Min"].default_value = 0.26
    rr.inputs["To Max"].default_value = 0.50
    nt.links.new(mixf.outputs["Value"], rr.inputs["Value"])
    nt.links.new(rr.outputs["Result"], b.inputs["Roughness"])

    pores = nt.nodes.new("ShaderNodeTexNoise")
    pores.inputs["Scale"].default_value = 320.0
    pores.inputs["Detail"].default_value = 3.0
    pores.inputs["Roughness"].default_value = 0.6
    nt.links.new(mapping.outputs["Vector"], pores.inputs["Vector"])
    bump1 = nt.nodes.new("ShaderNodeBump")
    bump1.inputs["Strength"].default_value = 0.22
    bump1.inputs["Distance"].default_value = 0.0005
    nt.links.new(mixf.outputs["Value"], bump1.inputs["Height"])
    bump2 = nt.nodes.new("ShaderNodeBump")
    bump2.inputs["Strength"].default_value = 0.30
    bump2.inputs["Distance"].default_value = 0.0004
    nt.links.new(pores.outputs["Fac"], bump2.inputs["Height"])
    nt.links.new(bump1.outputs["Normal"], bump2.inputs["Normal"])
    nt.links.new(bump2.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Coat Weight"].default_value = 0.14
    b.inputs["Coat Roughness"].default_value = 0.26
    return mat


def mat_foliage(name, srgb, rough=0.55):
    mat = new_mat(name)
    b = principled(mat)
    b.inputs["Base Color"].default_value = (*srgb_to_linear(srgb), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = 0.35
    return mat


def mat_backdrop():
    """Pared lejana emisiva: resplandor ámbar en el horizonte que cae a azul noche."""
    mat = new_mat("Fondo_atardecer_mat")
    nt = mat.node_tree
    for node in list(nt.nodes):
        if node.type == "BSDF_PRINCIPLED":
            nt.nodes.remove(node)
    out = nt.nodes["Material Output"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])

    # el fondo visible abarca z ≈ -0.13..0.96 en la pared: ponemos el horizonte
    # encendido detrás del cuerpo de la botella y oscurecemos arriba y abajo.
    zmap = nt.nodes.new("ShaderNodeMapRange")
    zmap.inputs["From Min"].default_value = -0.15
    zmap.inputs["From Max"].default_value = 0.97
    nt.links.new(sep.outputs["Z"], zmap.inputs["Value"])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    el = ramp.color_ramp.elements
    el[0].position = 0.0
    el[0].color = (0.030, 0.026, 0.012, 1)
    el[1].position = 1.0
    el[1].color = (0.010, 0.018, 0.016, 1)
    for pos, col in (
        (0.20, (0.085, 0.070, 0.028, 1)),
        (0.36, (0.36, 0.19, 0.060, 1)),
        (0.46, (0.92, 0.40, 0.115, 1)),
        (0.54, (0.60, 0.24, 0.070, 1)),
        (0.66, (0.14, 0.095, 0.040, 1)),
        (0.82, (0.028, 0.042, 0.028, 1)),
    ):
        e = el.new(pos)
        e.color = col
    nt.links.new(zmap.outputs["Result"], ramp.inputs["Fac"])

    # foco horizontal: el resplandor se concentra detrás de la botella y la copa
    sub = nt.nodes.new("ShaderNodeMath")
    sub.operation = "SUBTRACT"
    sub.inputs[1].default_value = 0.22
    nt.links.new(sep.outputs["X"], sub.inputs[0])
    absn = nt.nodes.new("ShaderNodeMath")
    absn.operation = "ABSOLUTE"
    nt.links.new(sub.outputs["Value"], absn.inputs[0])
    xmap = nt.nodes.new("ShaderNodeMapRange")
    xmap.interpolation_type = "SMOOTHSTEP"
    xmap.inputs["From Min"].default_value = 0.0
    xmap.inputs["From Max"].default_value = 2.2
    xmap.inputs["To Min"].default_value = 1.0
    xmap.inputs["To Max"].default_value = 0.22
    nt.links.new(absn.outputs["Value"], xmap.inputs["Value"])

    mul = nt.nodes.new("ShaderNodeVectorMath")
    mul.operation = "SCALE"
    nt.links.new(ramp.outputs["Color"], mul.inputs[0])
    nt.links.new(xmap.outputs["Result"], mul.inputs[3])
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(mul.outputs["Vector"], em.inputs["Color"])
    em.inputs["Strength"].default_value = 1.95
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def build_foliage(mats):
    """Jardín detrás de la mesa: copa de hojas en la franja que ve la cámara
    (x ≈ -1.1..0.3), que el desenfoque vuelve bokeh verde. Se deja un claro
    a la altura del resplandor y sobre las barricas."""
    rng = random.Random(1207)
    idx = 0

    def leaf(x, y, z, r, mi):
        nonlocal idx
        ico_sphere(
            f"Hoja_{idx}", (x, y, z), r, mats[mi],
            scale=(rng.uniform(0.85, 1.50), rng.uniform(0.24, 0.42), rng.uniform(0.50, 0.86)),
            rot=(rng.uniform(-0.6, 0.6), rng.uniform(-0.9, 0.9), rng.uniform(0, math.tau)),
            subdiv=2, rough=0.18, seed=200 + idx,
        )
        idx += 1

    # copa alta: masa de hojas por encima de la línea de resplandor
    for _ in range(150):
        y = rng.uniform(2.20, 3.30)
        x = rng.uniform(-1.12, 0.34)
        z = 0.45 + (y - 2.20) * 0.22 + rng.uniform(-0.06, 0.34)
        r = rng.uniform(0.045, 0.115)
        mi = rng.choices(range(len(mats)), weights=[5, 4, 4, 1])[0]
        leaf(x, y, z, r, mi)
    # dosel alto continuo: masa verde que llena la franja superior del encuadre
    for _ in range(110):
        y = rng.uniform(2.35, 3.25)
        x = rng.uniform(-0.80, 0.42)
        z = rng.uniform(0.54, 0.82) + (y - 2.35) * 0.08
        r = rng.uniform(0.050, 0.110)
        mi = rng.choices(range(len(mats)), weights=[6, 4, 3, 1])[0]
        leaf(x, y, z, r, mi)
    # ramas que caen hacia el claro (dejan ver el resplandor entre hojas)
    for _ in range(28):
        y = rng.uniform(2.25, 3.05)
        x = rng.uniform(-1.05, 0.30)
        if -0.42 < x < 0.12 and rng.random() < 0.72:
            continue
        z = rng.uniform(0.24, 0.42) + (y - 2.25) * 0.10
        leaf(x, y, z, rng.uniform(0.035, 0.070), rng.choice([0, 1, 3]))
    # arbustos bajos a la derecha (detrás de la copa) y en el extremo izquierdo
    for _ in range(44):
        y = rng.uniform(1.98, 2.85)
        x = rng.uniform(-0.05, 0.32) if rng.random() < 0.7 else rng.uniform(-1.10, -0.86)
        z = rng.uniform(0.03, 0.20)
        leaf(x, y, z, rng.uniform(0.028, 0.060), rng.choice([0, 2, 2, 1]))
    # ramas cercanas a cámara, fuera de foco, en los bordes superiores
    near = [
        (-0.238, 0.42, 0.470, 0.052, 0), (-0.212, 0.36, 0.440, 0.040, 2), (-0.252, 0.50, 0.505, 0.045, 1),
        (-0.214, 0.32, 0.415, 0.032, 3), (0.170, 0.42, 0.455, 0.050, 2), (0.196, 0.50, 0.500, 0.042, 0),
        (0.150, 0.34, 0.420, 0.034, 1),
    ]
    for i, (x, y, z, r, mi) in enumerate(near):
        ico_sphere(
            f"Hoja_cerca_{i}", (x, y, z), r, mats[mi],
            scale=(1.25, 0.32, 0.62), rot=(0.3 * i, 0.4 * i, 1.1 * i), subdiv=2, rough=0.2, seed=400 + i,
        )


def build_bokeh_nature():
    """Destellos cálidos y verdes del jardín: esferas emisivas sólo visibles a cámara."""
    palette = [
        ((1.0, 0.56, 0.22), 4.2),
        ((1.0, 0.72, 0.38), 4.4),
        ((1.0, 0.40, 0.15), 3.6),
        ((0.84, 0.88, 0.44), 3.0),
        ((0.58, 0.78, 1.0), 2.2),
        ((1.0, 0.86, 0.62), 4.0),
    ]
    mats = [mat_emission(f"BokehN_{i}", c, s) for i, (c, s) in enumerate(palette)]
    specs = [
        (-0.78, 2.70, 0.34, 0.042, 0), (-0.62, 2.95, 0.42, 0.034, 1), (-0.50, 2.55, 0.26, 0.050, 5),
        (-0.36, 2.85, 0.38, 0.040, 2), (-0.24, 2.65, 0.30, 0.030, 1), (-0.12, 3.05, 0.46, 0.044, 0),
        (0.02, 2.75, 0.36, 0.036, 5), (0.14, 2.95, 0.44, 0.030, 1), (0.24, 2.72, 0.30, 0.040, 2),
        (-0.86, 2.90, 0.30, 0.036, 1), (-0.66, 2.60, 0.22, 0.030, 3), (-0.40, 3.15, 0.52, 0.038, 5),
        (-0.04, 3.20, 0.54, 0.034, 0), (0.10, 2.50, 0.24, 0.028, 4), (-0.30, 2.40, 0.22, 0.032, 1),
        (-0.72, 3.20, 0.62, 0.040, 2), (-0.22, 3.25, 0.66, 0.036, 0), (0.18, 3.15, 0.60, 0.040, 5),
        (-0.95, 2.55, 0.44, 0.032, 3), (0.28, 2.55, 0.40, 0.028, 1), (-0.56, 2.78, 0.30, 0.026, 4),
        (-0.10, 2.58, 0.26, 0.024, 0), (0.06, 2.88, 0.28, 0.026, 1), (-0.44, 2.72, 0.50, 0.030, 2),
    ]
    # banda de bokeh tipo luces de jardín: muchos discos chicos y unos pocos grandes
    extra = [
        (-0.88, 2.62, 0.16, 0.020, 2), (-0.72, 2.48, 0.12, 0.018, 0), (-0.58, 2.86, 0.18, 0.022, 4),
        (-0.46, 2.42, 0.14, 0.018, 1), (-0.34, 2.66, 0.20, 0.020, 5), (-0.20, 2.50, 0.16, 0.018, 0),
        (-0.08, 2.82, 0.22, 0.022, 2), (0.04, 2.44, 0.14, 0.016, 5), (0.16, 2.62, 0.18, 0.020, 1),
        (0.26, 2.86, 0.24, 0.020, 0), (0.36, 2.58, 0.20, 0.018, 2), (-0.66, 3.10, 0.30, 0.020, 3),
        (-0.14, 3.08, 0.34, 0.020, 5), (0.14, 3.06, 0.32, 0.018, 0), (-0.28, 2.34, 0.10, 0.014, 1),
        (0.08, 2.36, 0.11, 0.014, 4), (-0.80, 2.82, 0.24, 0.020, 0), (0.40, 2.92, 0.28, 0.018, 3),
        (-0.52, 3.24, 0.40, 0.018, 1), (0.02, 3.28, 0.42, 0.016, 2), (-0.94, 3.02, 0.36, 0.018, 5),
    ]
    for i, (x, y, z, r, mi) in enumerate(extra):
        ob = ico_sphere(f"BokehN_x{i}", (x, y, z), r * 0.80, mats[mi], subdiv=2)
        ob.visible_camera = True
        ob.visible_diffuse = False
        ob.visible_glossy = False
        ob.visible_transmission = False
        ob.visible_volume_scatter = False
        ob.visible_shadow = False
    for i, (x, y, z, r, mi) in enumerate(specs):
        ob = ico_sphere(f"BokehN_{i}", (x, y, z), r * 0.62, mats[mi], subdiv=2)
        ob.visible_camera = True
        ob.visible_diffuse = False
        ob.visible_glossy = False
        ob.visible_transmission = False
        ob.visible_volume_scatter = False
        ob.visible_shadow = False


def build_bottle(cfg):
    root = bpy.data.objects.new("Botella_root", None)
    link(root)

    def attach(obj):
        obj.parent = root
        return obj

    glass = attach(lathe("Botella_vidrio", glass_profile(), 192, mat_glass()))
    liquid = attach(lathe("Vino_botella", liquid_profile(), 160, mat_wine()))

    arc = 2 * math.pi * (BODY_R + 0.0003) * (LABEL_SPAN_DEG / 360.0)
    label_h = arc / LABEL_ASPECT
    label = build_label(BODY_R + 0.0004, LABEL_Z0, label_h, LABEL_SPAN_DEG, 144, mat_label(cfg["label"]))
    attach(label)

    m_band, m_ring, m_top = mat_capsule_set(cfg)
    capsule = lathe("Capsula", capsule_profile(), 192, m_band)
    capsule.data.materials.append(m_ring)
    capsule.data.materials.append(m_top)
    for poly in capsule.data.polygons:
        z = poly.center.z
        if 0.2747 <= z <= 0.2771:
            poly.material_index = 1
        elif z > 0.2771:
            poly.material_index = 2
        else:
            poly.material_index = 0
    attach(capsule)
    return root, label_h


def build_label(radius, z0, height, span_deg, segments, mat, rows=18):
    span = math.radians(span_deg)
    centre = -math.pi / 2
    verts, faces = [], []
    for j in range(rows + 1):
        v = j / rows
        z = z0 + v * height
        for i in range(segments + 1):
            u = i / segments
            th = centre + (u - 0.5) * span
            verts.append((radius * math.cos(th), radius * math.sin(th), z))
    cols = segments + 1
    for j in range(rows):
        for i in range(segments):
            a = j * cols + i
            b = a + 1
            c = b + cols
            d = a + cols
            faces.append((a, b, c, d))
    mesh = bpy.data.meshes.new("Etiqueta")
    mesh.from_pydata(verts, [], faces)
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for poly in mesh.polygons:
        poly.use_smooth = True
        for li in poly.loop_indices:
            vi = mesh.loops[li].vertex_index
            row = vi // cols
            col = vi % cols
            uv_layer.data[li].uv = (col / segments, row / rows)
    mesh.update()
    obj = bpy.data.objects.new("Etiqueta", mesh)
    link(obj)
    obj.data.materials.append(mat)
    mod = obj.modifiers.new("Grosor", "SOLIDIFY")
    mod.thickness = 0.00032
    mod.offset = -1.0
    mod.use_rim = True
    return obj


def build_wine_glass(location):
    prof, wine_prof = glass_v2_profiles()
    root = bpy.data.objects.new("Copa_root", None)
    link(root)
    root.location = location

    mat_crystal = new_mat("Cristal_copa")
    b = principled(mat_crystal)
    b.inputs["Base Color"].default_value = (0.975, 0.992, 0.985, 1)
    b.inputs["Roughness"].default_value = 0.002
    b.inputs["IOR"].default_value = 1.505
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["Specular IOR Level"].default_value = 0.5

    mat_w = new_mat("Vino_copa")
    b = principled(mat_w)
    b.inputs["Base Color"].default_value = (0.995, 0.985, 0.985, 1)
    b.inputs["Roughness"].default_value = 0.0
    b.inputs["IOR"].default_value = 1.345
    b.inputs["Transmission Weight"].default_value = 1.0
    vol = mat_w.node_tree.nodes.new("ShaderNodeVolumeAbsorption")
    vol.inputs["Color"].default_value = (0.84, 0.016, 0.036, 1)
    vol.inputs["Density"].default_value = 260.0
    out = mat_w.node_tree.nodes["Material Output"]
    mat_w.node_tree.links.new(vol.outputs["Volume"], out.inputs["Volume"])

    glass = lathe("Copa_cristal", prof, 192, mat_crystal)
    glass.parent = root
    wine = lathe("Copa_vino", wine_prof, 144, mat_w)
    wine.parent = root
    return root


# ── Set natural: mesa, uvas, cuenco de aceitunas y escena completa ─────────
def build_table_planks(mat_wood):
    """Mesa de tablas de nogal paralelas al eje X, con junta y bisel."""
    rng = random.Random(51)
    y = -1.35
    idx = 0
    thick = 0.034
    while y < 1.95:
        w = 0.158 + rng.uniform(-0.012, 0.012)
        cy = y + w / 2
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, cy, -thick / 2 + rng.uniform(-0.0005, 0.0005)))
        p = bpy.context.active_object
        p.name = f"Tabla_{idx}"
        p.scale = (5.2, w - 0.0028, thick)
        p.rotation_euler = (0.0, 0.0, math.radians(rng.uniform(-0.10, 0.10)))
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        bev = p.modifiers.new("Bisel", "BEVEL")
        bev.width = 0.0038
        bev.segments = 2
        bev.limit_method = "ANGLE"
        p.data.materials.append(mat_wood)
        y += w
        idx += 1


def mat_grape():
    mat = new_mat("Uva_tinta")
    nt = mat.node_tree
    b = principled(mat)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 70.0
    noise.inputs["Detail"].default_value = 2.0
    noise.inputs["Roughness"].default_value = 0.5
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    el = ramp.color_ramp.elements
    el[0].position = 0.34
    el[0].color = (0.010, 0.006, 0.022, 1)
    el[1].position = 0.70
    el[1].color = (0.062, 0.038, 0.090, 1)
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.34
    b.inputs["Coat Weight"].default_value = 0.35
    b.inputs["Coat Roughness"].default_value = 0.18
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.05
    bump.inputs["Distance"].default_value = 0.0004
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return mat


def mat_stem():
    mat = new_mat("Ramo_parra")
    b = principled(mat)
    b.inputs["Base Color"].default_value = (*srgb_to_linear((0.30, 0.21, 0.12)), 1)
    b.inputs["Roughness"].default_value = 0.72
    return mat


def build_grapes(loc, mat_grape, mat_stem, count=34, seed=7):
    """Racimo de uvas tintas apoyado sobre la mesa, con rama corta."""
    rng = random.Random(seed)
    root = bpy.data.objects.new("Uvas_root", None)
    link(root)
    root.location = loc
    placed = []
    idx = 0

    def add(x, y, z, r):
        nonlocal idx
        g = ico_sphere(
            f"Uva_{idx}", (x, y, z), r, mat_grape,
            scale=(rng.uniform(1.0, 1.18), rng.uniform(0.92, 1.06), rng.uniform(0.92, 1.08)),
            rot=(rng.uniform(-0.5, 0.5), rng.uniform(-0.5, 0.5), rng.uniform(0, math.tau)),
            subdiv=2, rough=0.05, seed=500 + idx,
        )
        g.parent = root
        idx += 1

    base = []
    tries = 0
    while len(base) < count and tries < 1400:
        tries += 1
        a = rng.uniform(0, math.tau)
        rad = math.sqrt(rng.random())
        x = math.cos(a) * rad * 0.090
        y = math.sin(a) * rad * 0.058
        r = rng.uniform(0.0108, 0.0142)
        if all((x - px) ** 2 + (y - py) ** 2 > (r + pr) ** 2 * 0.90 for px, py, pr in base):
            base.append((x, y, r))
            add(x, y, r * 0.93, r)
    top = []
    tries = 0
    while len(top) < 9 and tries < 900:
        tries += 1
        a = rng.uniform(0, math.tau)
        rad = math.sqrt(rng.random())
        x = math.cos(a) * rad * 0.048
        y = math.sin(a) * rad * 0.032
        r = rng.uniform(0.0104, 0.0132)
        z = r + rng.uniform(0.0155, 0.0225)
        if all((x - px) ** 2 + (y - py) ** 2 > (r + pr) ** 2 * 0.82 for px, py, zz, pr in top):
            top.append((x, y, z, r))
            add(x, y, z, r)
    # rama: curva con bisel que sale del racimo hacia la derecha
    cu = bpy.data.curves.new("Ramo_uva", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = 0.0021
    cu.bevel_resolution = 2
    sp = cu.splines.new("BEZIER")
    pts = [(0.070, 0.028, 0.006), (0.052, 0.014, 0.024), (0.026, 0.004, 0.044), (-0.004, -0.002, 0.050)]
    sp.bezier_points.add(len(pts) - 1)
    for bp, (x, y, z) in zip(sp.bezier_points, pts):
        bp.co = (x, y, z)
        bp.handle_left_type = "AUTO"
        bp.handle_right_type = "AUTO"
    stem = bpy.data.objects.new("Ramo_uva", cu)
    link(stem)
    cu.materials.append(mat_stem)
    stem.parent = root
    return root


def mat_ceramic(name="Ceramica_cuenco", srgb=(0.27, 0.225, 0.185), rough=0.38):
    mat = _simple_noise_mat(
        name,
        stops=[(0.30, srgb_to_linear(tuple(v * 0.48 for v in srgb))), (0.72, srgb_to_linear(srgb))],
        rough_range=(rough - 0.08, rough + 0.10),
        bump_strength=0.05, bump_scale=180.0, noise_scale=13.0, detail=6.0, distortion=0.4, spec=0.55,
    )
    b = principled(mat)
    b.inputs["Coat Weight"].default_value = 0.22
    b.inputs["Coat Roughness"].default_value = 0.18
    return mat


def mat_olive(name, srgb_a, srgb_b, rough=(0.24, 0.40)):
    mat = _simple_noise_mat(
        name,
        stops=[(0.30, srgb_to_linear(srgb_a)), (0.72, srgb_to_linear(srgb_b))],
        rough_range=rough,
        bump_strength=0.05, bump_scale=150.0, noise_scale=22.0, detail=4.0, distortion=0.3, spec=0.6,
    )
    b = principled(mat)
    b.inputs["Coat Weight"].default_value = 0.28
    b.inputs["Coat Roughness"].default_value = 0.16
    return mat


def build_olive_bowl(loc, mat_bowl, mat_olive_a, mat_olive_b, seed=11):
    """Cuenco pequeño de cerámica oscura con aceitunas verdes."""
    prof = join(
        [(0.0, 0.0040)],
        smooth((0.0, 0.0040), (0.030, 0.0), 6),
        smooth((0.030, 0.0), (0.050, 0.012), 8),
        smooth((0.050, 0.012), (0.058, 0.030), 6),
        smooth((0.058, 0.030), (0.0575, 0.0355), 4),
        smooth((0.0575, 0.0355), (0.054, 0.0355), 4),
        smooth((0.054, 0.0355), (0.050, 0.030), 5),
        smooth((0.050, 0.030), (0.040, 0.013), 8),
        smooth((0.040, 0.013), (0.010, 0.0085), 6),
        [(0.0, 0.0085)],
    )
    bowl = lathe("Cuenco", prof, 72, mat_bowl)
    bowl.location = loc
    rng = random.Random(seed)
    n = 12
    for i in range(n):
        a = (i / min(n, 9)) * math.tau + rng.uniform(-0.2, 0.2)
        if i < 6:
            ring, z0 = 0.028, 0.0245
        elif i < 9:
            ring, z0 = 0.018, 0.0325
        else:
            ring, z0 = 0.007, 0.0380
        x = math.cos(a) * ring + rng.uniform(-0.003, 0.003)
        y = math.sin(a) * ring + rng.uniform(-0.003, 0.003)
        z = z0 + rng.uniform(-0.002, 0.002)
        r = rng.uniform(0.0102, 0.0120)
        mat = mat_olive_a if i % 3 else mat_olive_b
        ico_sphere(
            f"Aceituna_{i}", (loc[0] + x, loc[1] + y, loc[2] + z), r, mat,
            scale=(rng.uniform(1.18, 1.34), rng.uniform(0.86, 0.96), rng.uniform(0.84, 0.94)),
            rot=(rng.uniform(-0.6, 0.6), rng.uniform(-0.5, 0.5), rng.uniform(0, math.tau)),
            subdiv=2, rough=0.04, seed=700 + i,
        )
    return bowl


def build_campo_scene(args, cfg):
    """Set natural para beauty: mesa de nogal, jardín al atardecer, copa, uvas,
    aceitunas, corchos y barrica; luz cálida de hora dorada."""
    ls = args.light_scale
    bottle_x = -0.060
    glass_x, glass_y = 0.094, 0.030

    plane_obj(
        "Fondo_atardecer",
        [(-6.0, 3.55, -0.3), (6.0, 3.55, -0.3), (6.0, 3.55, 4.8), (-6.0, 3.55, 4.8)],
        [(0, 1, 2, 3)],
        mat_backdrop(),
    )
    mat_nogal = mat_wood_planks()
    build_table_planks(mat_nogal)
    leaves = [
        mat_foliage("Follaje_verde", (0.17, 0.27, 0.11)),
        mat_foliage("Follaje_oliva", (0.33, 0.34, 0.14)),
        mat_foliage("Follaje_oscuro", (0.07, 0.13, 0.06)),
        mat_foliage("Follaje_otoño", (0.46, 0.30, 0.11)),
    ]
    build_foliage(leaves)
    build_bokeh_nature()

    mat_steel = _metal_from_srgb("Aro_barrica", (0.20, 0.17, 0.14), 0.42)
    # barricas al fondo, detrás del borde de la mesa (desenfocadas)
    mat_oak = mat_wood()
    build_barrel(mat_oak, mat_steel, loc=(-0.46, 2.66, -0.085), yaw_deg=12.0)
    build_barrel(mat_oak, mat_steel, loc=(0.20, 3.12, -0.060), yaw_deg=-16.0)

    # botella y copa
    root, _ = build_bottle(cfg)
    root.location = (bottle_x, 0.0, 0.0)
    root.rotation_euler = (0.0, 0.0, math.radians(args.bottle_rot))
    if not args.no_glass:
        build_wine_glass((glass_x, glass_y, 0.0))

    # props sobre la mesa
    grapes = build_grapes((-0.058, -0.110, 0.0), mat_grape(), mat_stem(), count=30)
    grapes.scale = (0.82, 0.82, 0.82)
    mat_bowl = mat_ceramic()
    mat_olive_a = mat_olive("Aceituna_verde", (0.30, 0.32, 0.10), (0.56, 0.55, 0.20))
    mat_olive_b = mat_olive("Aceituna_oscura", (0.18, 0.20, 0.06), (0.38, 0.38, 0.13))
    bowl = build_olive_bowl((0.104, -0.066, 0.0), mat_bowl, mat_olive_a, mat_olive_b)
    bowl.scale = (0.78, 0.78, 0.78)
    build_corks(
        mat_cork(),
        z0=0.0,
        spots=[
            (0.010, -0.092, 0.0112, 90, 22, (1, 1, 1)),
            (0.014, -0.146, 0.0112, 92, 82, (1, 1, 1)),
            (0.050, -0.112, 0.0114, 96, -18, (1.02, 1.02, 0.98)),
        ],
    )

    # ── luces: clave lateral cálida + contra + tiras verticales limpias ───
    add_area("Key_atardecer", (-0.92, -0.42, 0.60), (bottle_x, 0.0, 0.17), 0.55, 1.05, 44.0 * ls, (1.0, 0.82, 0.62), glossy=False)
    add_area("Fill_frio", (0.62, -1.05, 0.30), (bottle_x, 0.0, 0.15), 0.85, 0.75, 7.0 * ls, (0.80, 0.89, 1.0), glossy=False)
    add_area("Rim_ambar", (0.42, 0.44, 0.34), (bottle_x, 0.0, 0.17), 0.16, 1.05, 175.0 * ls, (1.0, 0.54, 0.26))
    add_area("Rim_azul", (-0.38, 0.48, 0.38), (bottle_x, 0.0, 0.17), 0.13, 0.95, 70.0 * ls, (0.66, 0.79, 1.0))
    add_area("Luz_superior", (0.02, -0.24, 0.80), (bottle_x, 0.0, 0.29), 0.38, 0.38, 10.0 * ls, (1.0, 0.88, 0.74), glossy=True)
    # relleno suave frontal para que la etiqueta se lea (sin brillo especular)
    add_area("Relleno_etiqueta", (bottle_x + 0.22, -0.70, 0.22), (bottle_x, -0.03, 0.105), 0.55, 0.42, 7.0 * ls, (1.0, 0.92, 0.82), glossy=False)
    add_strip_reflector("Reflejo_izq", (-0.33, -0.38, 0.17), (bottle_x, 0.0, 0.17), 0.085, 0.62, (1.0, 0.94, 0.86), 8.5 * ls, glow=0.85)
    add_strip_reflector("Reflejo_der", (0.30, -0.28, 0.17), (bottle_x, 0.0, 0.17), 0.052, 0.56, (1.0, 0.70, 0.42), 7.5 * ls, glow=0.80)
    # banderas negras: sólo visibles al reflejo, ahondan el borde del vidrio
    add_negative_flag("Flag_izq", (-0.30, -0.47, 0.16), (bottle_x, -0.02, 0.16), 0.10, 0.70)
    add_negative_flag("Flag_der", (0.38, -0.34, 0.16), (bottle_x, -0.02, 0.16), 0.08, 0.68)

    # resplandor de hora dorada sobre el jardín y las barricas
    add_spot("Sol_jardin", (0.55, 0.95, 0.95), (0.25, 3.2, 0.42), 520.0 * (0.7 + 0.3 * ls / 0.34), (1.0, 0.56, 0.26), math.radians(86), 1.0, radius=0.30, glossy=False)
    add_spot("Sol_jardin_2", (-1.15, 1.05, 0.85), (-1.05, 3.0, 0.50), 190.0, (1.0, 0.48, 0.22), math.radians(76), 1.0, radius=0.35, glossy=False)
    add_spot("Sol_jardin_3", (1.25, 1.20, 0.75), (0.95, 3.1, 0.40), 210.0, (1.0, 0.60, 0.28), math.radians(72), 1.0, radius=0.30, glossy=False)

    # luz que atraviesa la copa y enciende el vino
    add_area("Kicker_copa", (glass_x + 0.08, 0.44, 0.16), (glass_x, glass_y, 0.128), 0.14, 0.20, 30.0 * ls, (1.0, 0.56, 0.28), glossy=False, transmission=True)

    # cámara 85 mm
    lens = args.lens if args.lens != 135.0 else 85.0
    vfov = 2 * math.atan(18.0 / lens)
    dist = args.view_height / (2 * math.tan(vfov / 2))
    tx, ty, tz = 0.020, 0.02, 0.150
    target = Vector((tx, ty, tz))
    yaw = math.radians(args.yaw)
    cam_loc = (tx + dist * math.sin(yaw), ty - dist * math.cos(yaw), tz + 0.060)
    focus = Vector((bottle_x + 0.010, -BODY_R * 0.95, LABEL_Z0 + 0.042))
    add_camera(cam_loc, target, lens=lens, fstop=args.fstop, focus_point=focus)
    print(f"[campo] wine={args.wine} lens={lens} dist={dist:.3f} cam={tuple(round(v, 3) for v in cam_loc)} focus={(focus - Vector(cam_loc)).length:.3f}")
    return root


# ── Luces ──────────────────────────────────────────────────────────────────
def add_negative_flag(name, loc, target, width, height):
    """Banderola negra (negative fill): no tapa luz ni cámara; sólo recorta
    los reflejos del vidrio en los flancos para ahondar su contorno."""
    hw, hh = width / 2, height / 2
    verts = [(-hw, 0.0, -hh), (hw, 0.0, -hh), (hw, 0.0, hh), (-hw, 0.0, hh)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], [(0, 1, 2, 3)])
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    link(obj)
    obj.location = loc
    direction = Vector(target) - Vector(loc)
    obj.rotation_euler = direction.to_track_quat("Y", "Z").to_euler()
    obj.visible_camera = False
    obj.visible_diffuse = False
    obj.visible_shadow = False
    obj.visible_glossy = True
    obj.visible_transmission = True
    mat = new_mat(name + "_mat")
    b = principled(mat)
    b.inputs["Base Color"].default_value = (0.004, 0.004, 0.004, 1)
    b.inputs["Roughness"].default_value = 0.92
    b.inputs["Specular IOR Level"].default_value = 0.0
    obj.data.materials.append(mat)
    return obj
def add_area(name, loc, target, size_x, size_y, power, color, glossy=True, transmission=False, camera=False):
    data = bpy.data.lights.new(name, "AREA")
    data.shape = "RECTANGLE"
    data.size = size_x
    data.size_y = size_y
    data.energy = power
    data.color = color
    obj = bpy.data.objects.new(name, data)
    link(obj)
    obj.location = loc
    direction = Vector(target) - Vector(loc)
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    obj.visible_camera = camera
    obj.visible_transmission = transmission
    obj.visible_glossy = glossy
    return obj


def add_spot(name, loc, target, power, color, size=math.radians(70), blend=0.9, radius=0.12, glossy=True, transmission=False):
    data = bpy.data.lights.new(name, "SPOT")
    data.energy = power
    data.color = color
    data.spot_size = size
    data.spot_blend = blend
    data.shadow_soft_size = radius
    obj = bpy.data.objects.new(name, data)
    link(obj)
    obj.location = loc
    direction = Vector(target) - Vector(loc)
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    obj.visible_camera = False
    obj.visible_glossy = glossy
    obj.visible_transmission = transmission
    return obj


def add_strip_reflector(name, loc, target, width, height, color, strength, glow=0.55):
    """Panel emisivo con degradado vertical: se refleja en el vidrio como una
    franja de luz suave (no como un rectángulo duro de softbox)."""
    hw, hh = width / 2, height / 2
    verts = [(-hw, 0.0, -hh), (hw, 0.0, -hh), (hw, 0.0, hh), (-hw, 0.0, hh)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], [(0, 1, 2, 3)])
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    link(obj)
    obj.location = loc
    direction = Vector(target) - Vector(loc)
    obj.rotation_euler = direction.to_track_quat("Y", "Z").to_euler()
    obj.visible_camera = False
    obj.visible_transmission = False
    obj.visible_glossy = True

    mat = new_mat(name + "_mat")
    nt = mat.node_tree
    for node in list(nt.nodes):
        if node.type == "BSDF_PRINCIPLED":
            nt.nodes.remove(node)
    out = nt.nodes["Material Output"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    el = ramp.color_ramp.elements
    el[0].position = 0.0
    el[0].color = (0.05, 0.05, 0.05, 1)
    el[1].position = 1.0
    el[1].color = (0.05, 0.05, 0.05, 1)
    for pos, val in ((0.14, 0.25 * glow), (0.34, 1.0 * glow), (0.52, 1.0 * glow), (0.74, 0.55 * glow), (0.90, 0.10 * glow)):
        e = el.new(pos)
        e.color = (val, val, val, 1)
    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1)
    nt.links.new(ramp.outputs["Color"], em.inputs["Strength"])
    em.inputs["Strength"].default_value = 1.0
    # multiplicar color por perfil
    mix = nt.nodes.new("ShaderNodeMixRGB") if hasattr(bpy.types, "ShaderNodeMixRGB") else None
    if mix is not None:
        mix.blend_type = "MULTIPLY"
        mix.inputs["Fac"].default_value = 1.0
        mix.inputs["Color1"].default_value = (*color, 1)
        nt.links.new(ramp.outputs["Color"], mix.inputs["Color2"])
        nt.links.new(mix.outputs["Color"], em.inputs["Color"])
        # la máscara ya trae el color; escalar fuerza
        em.inputs["Strength"].default_value = strength
    else:
        em.inputs["Color"].default_value = (*color, 1)
        em.inputs["Strength"].default_value = strength * glow
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    obj.data.materials.append(mat)
    return obj


def setup_world(rot_deg, strength, hdri):
    world = bpy.data.worlds.new("Estudio")
    bpy.context.scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes["Background"]
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(str(HDRI_DIR / hdri), check_existing=True)
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(rot_deg))
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(tc.outputs["Generated"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], env.inputs["Vector"])
    nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = strength
    return world


def add_camera(loc, target, lens=135.0, fstop=4.0, focus_point=None):
    cam_data = bpy.data.cameras.new("Cámara")
    cam_data.lens = lens
    cam_data.sensor_width = 36.0
    cam_data.sensor_fit = "AUTO"
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = fstop
    cam_data.dof.aperture_blades = 9
    focus = Vector(focus_point if focus_point is not None else target)
    cam_data.dof.focus_distance = (focus - Vector(loc)).length
    cam = bpy.data.objects.new("Cámara", cam_data)
    link(cam)
    cam.location = loc
    direction = Vector(target) - Vector(loc)
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam
    return cam


def configure_cycles(samples, threshold, exposure, look):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    c = s.cycles
    c.device = "CPU"
    c.samples = samples
    c.use_adaptive_sampling = True
    c.adaptive_threshold = threshold
    c.adaptive_min_samples = max(8, samples // 6)
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    c.denoising_prefilter = "FAST"
    c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    c.denoising_quality = "HIGH"
    c.max_bounces = 16
    c.transmission_bounces = 14
    c.transparent_max_bounces = 10
    c.glossy_bounces = 5
    c.diffuse_bounces = 4
    c.volume_bounces = 2
    c.caustics_reflective = False
    c.caustics_refractive = False
    c.blur_glossy = 0.35
    c.sample_clamp_indirect = 10.0
    c.use_light_tree = True
    c.light_sampling_threshold = 0.004
    s.render.use_persistent_data = True
    s.render.threads_mode = "AUTO"
    s.render.dither_intensity = 1.0
    s.view_settings.view_transform = "AgX"
    try:
        s.view_settings.look = look
    except TypeError:
        s.view_settings.look = "None"
    s.view_settings.exposure = exposure
    s.view_settings.gamma = 1.0
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_depth = "8"
    s.render.image_settings.compression = 25


# ── Sets originales (estudio y producto) ───────────────────────────────────
def setup_clasico(args, cfg):
    """Set de estudio con pizarra (beauty --set estudio) y producto (hero/turntable)."""
    ls = args.light_scale
    bottle_x = -0.058 if args.mode == "beauty" else 0.0
    bottle_y = 0.0
    glass_x, glass_y = 0.098, 0.036
    aim = (0.015, 0.015, 0.19) if args.mode == "beauty" else (0.0, 0.0, 0.17)

    add_area("Key_softbox", (-0.90, -0.72, 0.52), (bottle_x, 0.0, 0.15), 0.62, 1.15, 50.0 * ls, (1.0, 0.905, 0.80), glossy=False)
    add_area("Fill_frontal", (0.70, -1.05, 0.26), (bottle_x, 0.0, 0.14), 0.85, 0.75, 9.0 * ls, (0.88, 0.93, 1.0), glossy=False)
    add_area("Rim_calido", (0.44, 0.50, 0.33), (bottle_x, 0.0, 0.17), 0.16, 1.05, 190.0 * ls, (1.0, 0.60, 0.34))
    add_area("Rim_frio", (-0.42, 0.46, 0.36), (bottle_x, 0.0, 0.17), 0.13, 0.95, 108.0 * ls, (0.72, 0.84, 1.0))
    add_area("Luz_superior", (0.02, -0.25, 0.78), (bottle_x, 0.0, 0.29), 0.38, 0.38, 14.0 * ls, (1.0, 0.93, 0.84), glossy=True)
    add_strip_reflector("Reflejo_izq", (-0.34, -0.38, 0.17), (bottle_x, 0.0, 0.17), 0.085, 0.62, (1.0, 0.96, 0.90), 7.5 * ls, glow=0.85)
    add_strip_reflector("Reflejo_der", (0.30, -0.28, 0.17), (bottle_x, 0.0, 0.17), 0.052, 0.56, (1.0, 0.72, 0.46), 7.0 * ls, glow=0.80)

    if args.mode == "beauty":
        build_room(mat_wood(), mat_plaster())
        build_slab(mat_slate(), mat_wood())
        mats_peb = [
            mat_pebble("Piedra_gris", (0.16, 0.16, 0.165), (0.34, 0.33, 0.32), (0.28, 0.42)),
            mat_pebble("Piedra_ocre", (0.26, 0.19, 0.12), (0.48, 0.38, 0.25), (0.34, 0.50)),
            mat_pebble("Piedra_negra", (0.030, 0.030, 0.034), (0.085, 0.080, 0.076), (0.20, 0.34)),
        ]
        build_pebbles(mats_peb)
        build_corks(mat_cork())
        mat_brass = _metal_from_srgb("Laton", (0.58, 0.43, 0.21), 0.42, brushed=False)
        mat_engrave = new_mat("Grabado")
        be = principled(mat_engrave)
        be.inputs["Base Color"].default_value = (0.014, 0.010, 0.008, 1)
        be.inputs["Roughness"].default_value = 0.58
        be.inputs["Metallic"].default_value = 0.35
        if args.plaque:
            build_brass_plaque(mat_brass, mat_engrave, "ALTAVIÑA\nLOS CHACAYES · 1.180 m", (0.020, -0.192, SLAB_TOP + 0.012), tilt_deg=68.0, yaw_deg=-13.0)
        mat_steel = _metal_from_srgb("Aro_barrica", (0.22, 0.19, 0.16), 0.45)
        build_barrel(mat_wood(), mat_steel)
        build_bokeh()

        # halo cálido de atardecer sobre el ciclorama (detrás de la botella)
        add_spot("Luz_fondo", (0.38, 1.05, 0.62), (0.16, 2.65, 0.60), 2900.0 * (0.6 + 0.4 * ls / 0.34), (1.0, 0.50, 0.24), math.radians(88), 1.0, radius=0.35, glossy=False)
        add_spot("Luz_fondo_2", (-1.1, 1.3, 0.8), (-1.3, 2.65, 0.75), 420.0, (0.85, 0.42, 0.26), math.radians(70), 1.0, radius=0.4, glossy=False)
        add_spot("Luz_fondo_3", (1.25, 1.45, 0.5), (0.62, 2.65, 0.42), 760.0, (1.0, 0.44, 0.20), math.radians(64), 1.0, radius=0.3, glossy=False)

        # luz que atraviesa la copa y enciende el vino
        add_area("Kicker_copa", (glass_x + 0.06, 0.50, 0.18), (glass_x, glass_y, SLAB_TOP + 0.128), 0.14, 0.20, 28.0 * ls, (1.0, 0.62, 0.36), glossy=False, transmission=True)

        # ubicar botella y copa
        root, _ = build_bottle(cfg)
        root.location = (bottle_x, bottle_y, SLAB_TOP)
        root.rotation_euler = (0.0, 0.0, math.radians(args.bottle_rot))
        if not args.no_glass:
            build_wine_glass((glass_x, glass_y, SLAB_TOP))

        # cámara cinematográfica 85 mm
        lens = args.lens if args.lens != 135.0 else 85.0
        vfov = 2 * math.atan(18.0 / lens)
        dist = args.view_height / (2 * math.tan(vfov / 2))
        tx, ty, tz = 0.018, 0.02, 0.190
        target = Vector((tx, ty, tz))
        yaw = math.radians(args.yaw)
        cam_loc = (tx + dist * math.sin(yaw), ty - dist * math.cos(yaw), tz + 0.050)
        focus = Vector((bottle_x + 0.010, -BODY_R * 0.95, SLAB_TOP + LABEL_Z0 + 0.042))
        add_camera(cam_loc, target, lens=lens, fstop=args.fstop, focus_point=focus)
        print(f"[beauty] wine={args.wine} lens={lens} dist={dist:.3f} cam={tuple(round(v, 3) for v in cam_loc)} focus={(focus - Vector(cam_loc)).length:.3f}")
        return root

    root, _ = build_bottle(cfg)
    # cámara de producto
    lens = args.lens
    vfov = 2 * math.atan(18.0 / lens)
    dist = args.view_height / (2 * math.tan(vfov / 2))
    yaw = math.radians(args.yaw)
    tx, tz = 0.0, 0.153
    target = Vector((tx, 0.0, tz))
    cam_loc = (tx + dist * math.sin(yaw), -dist * math.cos(yaw), tz - 0.004)
    focus = Vector((BODY_R * math.sin(yaw), -BODY_R * math.cos(yaw), 0.108))
    add_camera(cam_loc, target, lens=lens, fstop=args.fstop, focus_point=focus)
    return root


# ── Main ───────────────────────────────────────────────────────────────────
def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["hero", "beauty", "turntable"], default="hero")
    ap.add_argument("--wine", choices=list(WINE_CFG.keys()), default="cota-1180")
    ap.add_argument("--width", type=int, default=640)
    ap.add_argument("--height", type=int, default=1920)
    ap.add_argument("--samples", type=int, default=72)
    ap.add_argument("--threshold", type=float, default=0.03)
    ap.add_argument("--out", type=str, default="")
    ap.add_argument("--yaw", type=float, default=0.0)
    ap.add_argument("--fstop", type=float, default=4.0)
    ap.add_argument("--lens", type=float, default=135.0)
    ap.add_argument("--view-height", type=float, default=0.335)
    ap.add_argument("--exposure", type=float, default=-0.55)
    ap.add_argument("--look", type=str, default="AgX - Medium High Contrast")
    ap.add_argument("--hdri-strength", type=float, default=0.17)
    ap.add_argument("--hdri-rot", type=float, default=28.0)
    ap.add_argument("--hdri", type=str, default="studio_small_08_2k.hdr")
    ap.add_argument("--light-scale", type=float, default=0.34)
    ap.add_argument("--turntable-frames", type=int, default=11)
    ap.add_argument("--turntable-from", type=float, default=-30.0)
    ap.add_argument("--turntable-to", type=float, default=30.0)
    ap.add_argument("--turntable-dir", type=str, default="")
    ap.add_argument("--no-glass", action="store_true")
    ap.add_argument("--bottle-rot", type=float, default=10.0)
    ap.add_argument("--plaque", type=int, default=1)
    ap.add_argument("--set", choices=["estudio", "campo"], default="estudio", help="beauty: set de estudio (pizarra) o set natural (mesa de nogal, jardín)")
    ap.add_argument("--save-blend", type=str, default="")
    ap.add_argument("--debug", action="store_true")
    args = ap.parse_args(argv)

    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    setup_world(args.hdri_rot, args.hdri_strength, args.hdri)
    cfg = WINE_CFG[args.wine]

    if args.mode == "beauty" and args.set == "campo":
        root = build_campo_scene(args, cfg)
    else:
        root = setup_clasico(args, cfg)

    if args.debug:
        bpy.context.view_layer.update()
        deps = bpy.context.evaluated_depsgraph_get()
        cam = bpy.context.scene.camera
        mw = cam.matrix_world.copy()
        print("[debug] cam loc", tuple(round(v, 3) for v in mw.translation), "rot", tuple(round(math.degrees(v), 1) for v in mw.to_euler()), flush=True)
        watch = {"Mesa_roble", "Ciclorama", "Losa_pizarra", "Zocalo_madera", "Barrica_root", "Barrica_cuerpo", "Barrica_aro_0", "Botella_root", "Botella_vidrio", "Vino_botella", "Etiqueta", "Capsula", "Copa_root", "Copa_cristal", "Placa_laton", "Piedra_0", "Corcho_0"}
        for o in bpy.data.objects:
            if o.type not in {"MESH", "FONT", "EMPTY"}:
                continue
            if o.name in watch or o.name.startswith("Reflejo") or o.name in {"Uva_0", "Uva_20", "Hoja_0", "Hoja_50", "Hoja_150", "Aceituna_0", "Aceituna_10", "Hoja_cerca_0", "Ramo_uva"}:
                bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
                xs = [p.x for p in bb]; ys = [p.y for p in bb]; zs = [p.z for p in bb]
                print(f"[debug] {o.name}: x[{min(xs):.2f},{max(xs):.2f}] y[{min(ys):.2f},{max(ys):.2f}] z[{min(zs):.2f},{max(zs):.2f}] scale={tuple(round(v,3) for v in o.matrix_world.to_scale())} vis_cam={o.visible_camera} hide={o.hide_render}", flush=True)
        for o in bpy.data.objects:
            if o.type == "LIGHT":
                print(f"[debug] light {o.name}: loc={tuple(round(v,2) for v in o.location)} energy={o.data.energy:.1f} vis_cam={o.visible_camera}", flush=True)
        lens = cam.data.lens
        aspect = args.width / args.height
        if aspect >= 1:
            half_w = 18.0 / lens; half_h = half_w / aspect
        else:
            half_h = 18.0 / lens; half_w = half_h * aspect
        for fy, fx in [(0.5, 0.5), (0.25, 0.5), (0.75, 0.5), (0.5, 0.25), (0.5, 0.75), (0.05, 0.5), (0.95, 0.5), (0.5, 0.05), (0.5, 0.95)]:
            lx = (fx * 2 - 1) * half_w
            ly = (1 - fy * 2) * half_h
            d_world = (mw.to_3x3() @ Vector((lx, ly, -1.0)).normalized()).normalized()
            hit, loc, nrm, idx, obj, mat = bpy.context.scene.ray_cast(deps, mw.translation, d_world)
            if hit:
                print(f"[debug] ray fx={fx} fy={fy} -> {obj.name} at {tuple(round(v,3) for v in loc)} dist={(loc - mw.translation).length:.3f}", flush=True)
            else:
                print(f"[debug] ray fx={fx} fy={fy} -> MISS", flush=True)
        return

    configure_cycles(args.samples, args.threshold, args.exposure, args.look)
    s.render.resolution_x = args.width
    s.render.resolution_y = args.height
    s.render.resolution_percentage = 100
    transparent = args.mode != "beauty"
    s.render.film_transparent = transparent
    s.render.image_settings.color_mode = "RGBA" if transparent else "RGB"

    if args.save_blend:
        bpy.ops.wm.save_as_mainfile(filepath=str(Path(args.save_blend).resolve()))

    if args.mode == "turntable":
        out_dir = Path(args.turntable_dir) if args.turntable_dir else ROOT / "_qa" / "render" / "turntable-raw"
        if not out_dir.is_absolute():
            out_dir = (ROOT / out_dir).resolve()
        out_dir.mkdir(parents=True, exist_ok=True)
        frames = args.turntable_frames
        for i in range(frames):
            frac = i / (frames - 1) if frames > 1 else 0.0
            ang = args.turntable_from + (args.turntable_to - args.turntable_from) * frac
            root.rotation_euler = (0.0, 0.0, math.radians(ang))
            s.render.filepath = str(out_dir / f"frame-{i:02d}.png")
            t1 = time.time()
            bpy.ops.render.render(write_still=True)
            print(f"[turntable] {args.wine} frame {i + 1}/{frames} en {time.time() - t1:.1f}s", flush=True)
    else:
        out = Path(args.out) if args.out else RENDER_DIR / f"{args.wine}-{args.mode}.png"
        if not out.is_absolute():
            out = (ROOT / out).resolve()
        out.parent.mkdir(parents=True, exist_ok=True)
        s.render.filepath = str(out.resolve())
        t1 = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"[render] {args.mode} {args.wine} {args.width}x{args.height} {args.samples}spp en {time.time() - t1:.1f}s -> {out}", flush=True)

    print(f"[total] {time.time() - t0:.1f}s", flush=True)


if __name__ == "__main__":
    main()
