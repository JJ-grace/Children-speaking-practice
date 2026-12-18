#!/usr/bin/env python3
"""Draw the story pictures for 聽故事再說.

Each panel is a small scene: a hand-drawn SVG background and props, plus the
painted friends from img/pets placed in it. The script writes one WebP per
panel to img/stories/. It only runs on a developer's computer.

Needs: Python 3, Pillow, cairosvg.

    python3 scripts/story_art.py            # every story
    python3 scripts/story_art.py kite       # one story
"""
import base64
import io
import json
import math
import os
import sys

import cairosvg
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PETS = os.path.join(ROOT, "img", "pets")
OUT = os.path.join(ROOT, "img", "stories")
W, H = 800, 600
INK = "#8a6a55"
_sprite_cache = {}


# Sad faces drawn over the painted friends. Points are in the 256 px sprite.
# mouth: the box to paint over with the face colour; frown: the sad mouth;
# brows: two lines, inner end raised; tears: where a drop runs from each eye.
SAD_FACES = {
    "dog": {
        "base": "dog-happy",
        "skin": (255, 239, 213),
        "mouth": (94, 118, 132, 141),
        "frown": (104, 128, 124, 138),
        "brows": [((70, 99), (91, 91)), ((138, 91), (159, 99))],
        "tears": [(80, 118), (150, 118)],
    },
    "bobo": {
        "base": "bobo-happy",
        "skin": (255, 217, 175),
        "mouth": None,
        "frown": None,
        "brows": [((71, 96), (92, 89)), ((143, 90), (164, 97))],
        "tears": [(82, 117)],
    },
    "cat": {
        "base": "cat-happy",
        "skin": (243, 235, 228),
        "mouth": (86, 118, 114, 131),
        "frown": (92, 121, 108, 128),
        "brows": [((61, 99), (80, 93)), ((124, 95), (143, 101))],
        "tears": [(73, 118), (132, 121)],
    },
    "panda": {
        "base": "panda-happy",
        "skin": (252, 249, 239),
        "mouth": (101, 115, 131, 127),
        "frown": (107, 119, 123, 126),
        "brows": [((76, 86), (97, 79)), ((138, 79), (159, 86))],
        "tears": [(89, 114), (150, 116)],
    },
    "rabbit": {
        "base": "rabbit-happy",
        "skin": (255, 251, 243),
        "mouth": (95, 143, 125, 154),
        "frown": (102, 145, 118, 152),
        "brows": [((70, 125), (88, 119)), ((132, 120), (150, 126))],
        "tears": [(82, 144), (140, 146)],
    },
    "dino": {
        "base": "dino-happy",
        "skin": (216, 231, 207),
        "mouth": (77, 116, 127, 131),
        "frown": (90, 119, 114, 128),
        "brows": [((56, 96), (76, 90)), ((118, 91), (138, 97))],
        "tears": [(68, 117), (126, 118)],
    },
}


def sad_sprite(kind):
    spec = SAD_FACES[kind]
    k = 4
    img = Image.open(os.path.join(PETS, spec["base"] + ".webp")).convert("RGBA")
    big = img.resize((img.width * k, img.height * k), Image.LANCZOS)
    d = ImageDraw.Draw(big)
    ink = (90, 64, 46, 255)
    if spec["mouth"]:
        x1, y1, x2, y2 = spec["mouth"]
        d.rounded_rectangle((x1 * k, y1 * k, x2 * k, y2 * k), radius=6 * k, fill=spec["skin"] + (255,))
    if spec["frown"]:
        x1, y1, x2, y2 = spec["frown"]
        d.arc((x1 * k, y1 * k, x2 * k, (y2 + (y2 - y1)) * k), start=200, end=340, fill=ink, width=3 * k)
    for (a, b) in spec["brows"]:
        d.line((a[0] * k, a[1] * k, b[0] * k, b[1] * k), fill=ink, width=3 * k)
        for (x, y) in (a, b):
            r = 1.5 * k
            d.ellipse((x * k - r, y * k - r, x * k + r, y * k + r), fill=ink)
    for (x, y) in spec["tears"]:
        d.polygon([(x * k, y * k), ((x - 5) * k, (y + 10) * k), ((x + 5) * k, (y + 10) * k)], fill=(150, 210, 245, 255))
        d.ellipse(((x - 5) * k, (y + 5) * k, (x + 5) * k, (y + 15) * k), fill=(150, 210, 245, 255), outline=(95, 170, 220, 255), width=k)
    return big.resize(img.size, Image.LANCZOS)


def sprite_uri(name):
    if name not in _sprite_cache:
        if name.endswith("-sad"):
            img = sad_sprite(name[:-4])
        else:
            img = Image.open(os.path.join(PETS, name + ".webp")).convert("RGBA")
        buf = io.BytesIO()
        img.save(buf, "PNG")
        _sprite_cache[name] = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()
    return _sprite_cache[name]


def number_badge(n):
    """The order of the picture, 1 2 3 4, in the top left corner."""
    return (f'<circle cx="52" cy="52" r="34" fill="#ffffff" stroke="{INK}" stroke-width="5"/>'
            f'<text x="52" y="68" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" '
            f'font-weight="bold" font-size="46" fill="#e0766f">{n}</text>')


# ---------- pieces ----------

def pet(name, x, y, size=220, flip=False):
    """x, y is the bottom centre of the friend (where its feet touch)."""
    left = x - size / 2
    top = y - size * 0.95
    t = f"translate({left + size},{top}) scale(-1,1)" if flip else f"translate({left},{top})"
    return f'<image href="{sprite_uri(name)}" width="{size}" height="{size}" transform="{t}"/>'


def sky(top="#cfe9fb", bottom="#eef8ff"):
    return (f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient></defs>'
            f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')


def sun(x, y, r=42):
    rays = "".join(
        f'<line x1="{x + math.cos(a) * (r + 10):.1f}" y1="{y + math.sin(a) * (r + 10):.1f}" '
        f'x2="{x + math.cos(a) * (r + 24):.1f}" y2="{y + math.sin(a) * (r + 24):.1f}" '
        f'stroke="#f6c453" stroke-width="6" stroke-linecap="round"/>'
        for a in [i * math.pi / 4 for i in range(8)])
    return rays + f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffd877" stroke="#e9b44c" stroke-width="3"/>'


def cloud(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="#ffffff" stroke="#d6e6f2" stroke-width="3">'
            '<ellipse cx="0" cy="10" rx="62" ry="26"/><circle cx="-26" cy="0" r="26"/>'
            '<circle cx="12" cy="-12" r="34"/><circle cx="40" cy="4" r="22"/>'
            '<ellipse cx="0" cy="14" rx="58" ry="20" stroke="none"/></g>')


def grass(y=400, color="#bfe3a8", edge="#9cc98a"):
    return (f'<path d="M0 {y} Q200 {y - 24} 400 {y - 6} T800 {y - 10} V{H} H0 Z" fill="{color}" stroke="{edge}" stroke-width="3"/>'
            + "".join(f'<path d="M{gx} {gy} q4 -14 8 0 q4 -12 8 0" fill="none" stroke="{edge}" stroke-width="3" stroke-linecap="round"/>'
                      for gx, gy in [(70, 470), (250, 540), (520, 480), (690, 560), (420, 575), (140, 580)]))


def flowers(points):
    out = []
    for x, y, c in points:
        petals = "".join(f'<circle cx="{x + math.cos(a) * 8:.1f}" cy="{y + math.sin(a) * 8:.1f}" r="7" fill="{c}"/>'
                         for a in [i * math.pi * 2 / 5 for i in range(5)])
        out.append(petals + f'<circle cx="{x}" cy="{y}" r="5" fill="#ffd877"/>')
    return "".join(out)


def tree(x, y, s=1.0):
    """x, y is the foot of the trunk."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3">'
            '<path d="M-22 0 Q-16 -110 -26 -190 H26 Q16 -110 22 0 Z" fill="#c99a72"/>'
            '<path d="M-6 -150 q-30 -20 -44 -50 M8 -140 q30 -16 46 -46" fill="none" stroke="#a87b57" stroke-width="8" stroke-linecap="round"/>'
            '<g fill="#a7d69a"><circle cx="-80" cy="-230" r="70"/><circle cx="80" cy="-235" r="72"/>'
            '<circle cx="0" cy="-300" r="86"/><circle cx="-10" cy="-210" r="70"/></g>'
            '<g fill="#c3e6b4" stroke="none"><circle cx="-30" cy="-320" r="26"/><circle cx="50" cy="-270" r="20"/></g>'
            '</g>')


def kite(x, y, angle=-12, s=1.0, tail=True):
    tail_svg = ""
    if tail:
        tail_svg = ('<path d="M0 96 q20 30 -6 60 q-24 30 4 64" fill="none" stroke="#8a6a55" stroke-width="3"/>'
                    '<path d="M-10 130 l20 8 l-20 8 z M-14 180 l20 8 l-20 8 z" fill="#ffb3c1" stroke="#8a6a55" stroke-width="2"/>')
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">' + tail_svg +
            f'<path d="M0 -70 L52 0 L0 96 L-52 0 Z" fill="#ffb3c1" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            '<path d="M0 -70 L52 0 L0 0 Z M0 0 L-52 0 L0 96 Z" fill="#ffe08a"/>'
            f'<path d="M0 -70 V96 M-52 0 H52" stroke="{INK}" stroke-width="3"/>'
            '<circle cx="-14" cy="-6" r="5" fill="#5a4436"/><circle cx="14" cy="-6" r="5" fill="#5a4436"/>'
            '<path d="M-8 14 q8 8 16 0" fill="none" stroke="#5a4436" stroke-width="3" stroke-linecap="round"/>'
            '</g>')


def string(x1, y1, x2, y2, sag=60):
    mx, my = (x1 + x2) / 2 + sag * 0.4, (y1 + y2) / 2 + sag
    return f'<path d="M{x1} {y1} Q{mx} {my} {x2} {y2}" fill="none" stroke="{INK}" stroke-width="2.5"/>'


def wind(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="#9fc4dc" stroke-width="6" stroke-linecap="round">'
            '<path d="M0 0 H110 q30 0 30 -24 q0 -20 -22 -20"/>'
            '<path d="M30 34 H150 q24 0 24 20 q0 18 -18 18"/>'
            '<path d="M-10 68 H80"/></g>')


def ladder(x1, y1, x2, y2, width=56):
    dx, dy = x2 - x1, y2 - y1
    length = math.hypot(dx, dy)
    nx, ny = -dy / length * width / 2, dx / length * width / 2
    rails = (f'<line x1="{x1 + nx:.1f}" y1="{y1 + ny:.1f}" x2="{x2 + nx:.1f}" y2="{y2 + ny:.1f}"/>'
             f'<line x1="{x1 - nx:.1f}" y1="{y1 - ny:.1f}" x2="{x2 - nx:.1f}" y2="{y2 - ny:.1f}"/>')
    rungs = ""
    steps = int(length // 44)
    for i in range(1, steps + 1):
        t = i / (steps + 1)
        cx, cy = x1 + dx * t, y1 + dy * t
        rungs += f'<line x1="{cx + nx:.1f}" y1="{cy + ny:.1f}" x2="{cx - nx:.1f}" y2="{cy - ny:.1f}"/>'
    return (f'<g stroke="{INK}" stroke-width="12" stroke-linecap="round">{rails}{rungs}</g>'
            f'<g stroke="#e8c08f" stroke-width="7" stroke-linecap="round">{rails}{rungs}</g>')


def question(x, y, s=1.0, color="#f08a8a"):
    """A drawn question mark; x, y is its top left."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke-linecap="round" stroke-linejoin="round">'
            f'<path d="M6 16 q0 -16 18 -16 q18 0 18 16 q0 12 -14 18 q-6 3 -6 14" fill="none" stroke="#ffffff" stroke-width="16"/>'
            f'<path d="M6 16 q0 -16 18 -16 q18 0 18 16 q0 12 -14 18 q-6 3 -6 14" fill="none" stroke="{color}" stroke-width="9"/>'
            f'<circle cx="22" cy="64" r="7" fill="{color}" stroke="#ffffff" stroke-width="3"/></g>')


def bang(x, y, s=1.0, color="#f3a24b"):
    """A drawn exclamation mark; x, y is its top left."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke-linecap="round">'
            f'<path d="M12 4 L10 44" stroke="#ffffff" stroke-width="18"/>'
            f'<path d="M12 4 L10 44" stroke="{color}" stroke-width="11"/>'
            f'<circle cx="10" cy="62" r="7" fill="{color}" stroke="#ffffff" stroke-width="3"/></g>')


def note(x, y, s=1.0, color="#9b8bd6"):
    """A small music note for a happy, cheering feeling."""
    return (f'<g transform="translate({x},{y}) scale({s})" fill="{color}" stroke="{color}" stroke-linecap="round">'
            '<ellipse cx="0" cy="30" rx="10" ry="8"/><path d="M9 30 V0 q12 4 18 14" fill="none" stroke-width="5"/></g>')


def sparkle(x, y, s=1.0, color="#ffd36b"):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0 -16 Q3 -3 16 0 Q3 3 0 16 Q-3 3 -16 0 Q-3 -3 0 -16 Z" '
            f'fill="{color}"/>')


def tear(x, y, s=1.0):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0 0 q-10 16 0 24 q10 -8 0 -24 z" '
            'fill="#9fd3f5" stroke="#6fb2dc" stroke-width="2"/>')


def heart(x, y, s=1.0, color="#ff9aa8"):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0 8 C-14 -6 -28 8 0 28 C28 8 14 -6 0 8 Z" '
            f'fill="{color}" stroke="#e57a89" stroke-width="2"/>')


def blanket(x, y, w=360, h=70):
    stripes = "".join(f'<rect x="{x - w / 2 + i * 40}" y="{y}" width="20" height="{h}" fill="#ffd2d2"/>' for i in range(int(w // 40)))
    return (f'<rect x="{x - w / 2}" y="{y}" width="{w}" height="{h}" rx="14" fill="#fff1f1" stroke="{INK}" stroke-width="3"/>'
            + stripes +
            f'<rect x="{x - w / 2}" y="{y}" width="{w}" height="{h}" rx="14" fill="none" stroke="{INK}" stroke-width="3"/>')


def plate_of_strawberries(x, y):
    berries = "".join(
        f'<g transform="translate({x + dx},{y + dy})"><path d="M-11 -6 Q0 -12 11 -6 Q12 10 0 18 Q-12 10 -11 -6 Z" fill="#f2646e" stroke="{INK}" stroke-width="2"/>'
        f'<path d="M-8 -7 l8 -7 l8 7 z" fill="#7cc576"/></g>'
        for dx, dy in [(-24, -12), (0, -18), (24, -12), (-12, -2), (12, -2)])
    return f'<ellipse cx="{x}" cy="{y + 8}" rx="58" ry="16" fill="#ffffff" stroke="{INK}" stroke-width="3"/>' + berries


# ---------- more props ----------

def gray_sky():
    return sky("#c9d3dc", "#e7ecf0")


def rain_cloud(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="#b4bfca" stroke="#8f9cab" stroke-width="3">'
            '<ellipse cx="0" cy="10" rx="80" ry="30"/><circle cx="-36" cy="-4" r="32"/>'
            '<circle cx="14" cy="-18" r="42"/><circle cx="52" cy="2" r="28"/>'
            '<ellipse cx="0" cy="14" rx="76" ry="24" stroke="none"/></g>')


def rain(seed=1, top=120, bottom=560):
    out = []
    x = 20 + seed * 7
    i = 0
    while x < W:
        y = top + ((i * 53 + seed * 31) % (bottom - top - 30))
        out.append(f'<line x1="{x}" y1="{y}" x2="{x - 8}" y2="{y + 26}" stroke="#7fb6dd" stroke-width="4" stroke-linecap="round"/>')
        x += 37
        i += 1
    x = 40 + seed * 11
    while x < W:
        y = top + 40 + ((i * 71 + seed * 17) % (bottom - top - 60))
        out.append(f'<line x1="{x}" y1="{y}" x2="{x - 8}" y2="{y + 26}" stroke="#7fb6dd" stroke-width="4" stroke-linecap="round"/>')
        x += 53
        i += 1
    return "".join(out)


def school(x, y, s=1.0):
    """x, y is the middle of the ground line."""
    win = "".join(f'<rect x="{wx}" y="{wy}" width="44" height="40" rx="6" fill="#dff1ff" stroke="{INK}" stroke-width="3"/>'
                  for wx, wy in [(-150, -200), (-80, -200), (36, -200), (106, -200), (-150, -120), (106, -120)])
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-170" y="-250" width="340" height="250" rx="10" fill="#ffe3c2" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M-190 -250 L0 -330 L190 -250 Z" fill="#f2a07b" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<circle cx="0" cy="-280" r="18" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M0 -280 V-292 M0 -280 H8" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
            f'<line x1="150" y1="-250" x2="150" y2="-350" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M150 -350 L196 -336 L150 -322 Z" fill="#ff9aa8" stroke="{INK}" stroke-width="3"/>'
            + win +
            f'<rect x="-36" y="-110" width="72" height="110" rx="8" fill="#c99a72" stroke="{INK}" stroke-width="4"/>'
            f'<line x1="0" y1="-110" x2="0" y2="0" stroke="{INK}" stroke-width="3"/>'
            '</g>')


def umbrella(x, y, s=1.0, color="#ffd34d", angle=0):
    """x, y is the top of the canopy."""
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<path d="M0 0 V170 q0 18 -16 18 q-14 0 -14 -14" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M-130 70 Q-130 -6 0 -6 Q130 -6 130 70 Q108 52 87 70 Q65 52 43 70 Q22 52 0 70 Q-22 52 -43 70 Q-65 52 -87 70 Q-108 52 -130 70 Z" '
            f'fill="{color}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M0 -6 Q-40 30 -43 70 M0 -6 Q40 30 43 70" fill="none" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="0" cy="-12" r="7" fill="{color}" stroke="{INK}" stroke-width="3"/></g>')


def closed_umbrella(x, y, color="#ffd34d"):
    return (f'<g transform="translate({x},{y}) rotate(18)">'
            f'<path d="M0 -150 L-14 -40 L14 -40 Z" fill="{color}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M0 -40 V20 q0 14 -12 14" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/></g>')


def rainbow(x, y, r=300):
    colors = ["#ff9aa2", "#ffc58a", "#fff09a", "#b5e8a8", "#a6d4f5", "#c9b6f2"]
    return "".join(f'<path d="M{x - (r - i * 16)} {y} A{r - i * 16} {r - i * 16} 0 0 1 {x + r - i * 16} {y}" '
                   f'fill="none" stroke="{c}" stroke-width="16"/>' for i, c in enumerate(colors))


def puddle(x, y, w=110):
    return f'<ellipse cx="{x}" cy="{y}" rx="{w / 2}" ry="14" fill="#b9dcf3" stroke="#8cc1e3" stroke-width="3"/>'


def house(x, y, s=1.0, color="#ffe8d6"):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-90" y="-150" width="180" height="150" rx="8" fill="{color}" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M-112 -146 L0 -236 L112 -146 Z" fill="#e88f7d" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<rect x="-24" y="-84" width="48" height="84" rx="6" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="-74" y="-120" width="40" height="38" rx="5" fill="#fff6c7" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="34" y="-120" width="40" height="38" rx="5" fill="#fff6c7" stroke="{INK}" stroke-width="3"/></g>')


def cone(x, y, s=1.0, angle=0, scoop="#ffc2d4"):
    """x, y is the tip of the cone."""
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<path d="M0 0 L-20 -54 H20 Z" fill="#f2c48d" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M-12 -32 L8 -52 M-6 -16 L14 -38 M10 -32 L-8 -52" stroke="#c99a72" stroke-width="2"/>'
            f'<circle cx="0" cy="-70" r="26" fill="{scoop}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-22 -60 q6 10 12 2 q6 10 12 0 q6 10 12 0" fill="{scoop}" stroke="{INK}" stroke-width="3"/>'
            '<circle cx="-8" cy="-80" r="4" fill="#ffffff"/></g>')


def splat(x, y, scoop="#ffc2d4"):
    return (f'<path d="M{x - 60} {y} q10 -30 36 -22 q10 -26 34 -12 q22 -14 34 8 q26 2 18 26 Z" fill="{scoop}" stroke="{INK}" stroke-width="3"/>'
            + cone(x + 64, y - 2, 0.9, 112))


def ice_stand(x, y):
    stripes = "".join(f'<path d="M{x - 120 + i * 40} {y - 230} h40 v34 q-20 16 -40 0 z" fill="{"#ff9aa8" if i % 2 == 0 else "#ffffff"}" stroke="{INK}" stroke-width="3"/>'
                      for i in range(6))
    return (f'<rect x="{x - 110}" y="{y - 200}" width="12" height="200" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x + 98}" y="{y - 200}" width="12" height="200" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            + stripes +
            f'<rect x="{x - 120}" y="{y - 90}" width="240" height="90" rx="10" fill="#bfe6f5" stroke="{INK}" stroke-width="4"/>'
            + cone(x - 60, y - 96, 0.6) + cone(x, y - 96, 0.6, 0, "#fff3b0") + cone(x + 60, y - 96, 0.6, 0, "#c6ecc0"))


def heat(x, y):
    return (f'<g fill="none" stroke="#ffb36b" stroke-width="4" stroke-linecap="round">'
            + "".join(f'<path d="M{x + i * 26} {y} q8 -10 0 -20 q-8 -10 0 -20"/>' for i in range(3)) + '</g>')


def room(wall="#f6ead8", floor="#e6c9a8", line=420):
    return (f'<rect width="{W}" height="{H}" fill="{wall}"/>'
            f'<rect y="{line}" width="{W}" height="{H - line}" fill="{floor}"/>'
            f'<line x1="0" y1="{line}" x2="{W}" y2="{line}" stroke="{INK}" stroke-width="3"/>')


def window(x, y, night=False):
    glass = "#2e3a66" if night else "#cfe9fb"
    moon = (f'<circle cx="{x + 30}" cy="{y + 32}" r="18" fill="#fff3b0"/><circle cx="{x + 40}" cy="{y + 26}" r="16" fill="{glass}"/>'
            f'<circle cx="{x + 80}" cy="{y + 70}" r="3" fill="#fff3b0"/><circle cx="{x + 96}" cy="{y + 30}" r="3" fill="#fff3b0"/>') if night else ""
    return (f'<rect x="{x}" y="{y}" width="130" height="110" rx="8" fill="{glass}" stroke="{INK}" stroke-width="4"/>' + moon +
            f'<line x1="{x + 65}" y1="{y}" x2="{x + 65}" y2="{y + 110}" stroke="{INK}" stroke-width="3"/>'
            f'<line x1="{x}" y1="{y + 55}" x2="{x + 130}" y2="{y + 55}" stroke="{INK}" stroke-width="3"/>')


def bed(x, y, w=300):
    return (f'<rect x="{x - w / 2}" y="{y - 150}" width="26" height="150" rx="8" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - w / 2}" y="{y - 70}" width="{w}" height="54" rx="12" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - w / 2 + 20}" y="{y - 96}" width="{w - 20}" height="36" rx="14" fill="#cfe3ff" stroke="{INK}" stroke-width="3"/>'
            f'<ellipse cx="{x - w / 2 + 70}" cy="{y - 104}" rx="44" ry="18" fill="#ffffff" stroke="{INK}" stroke-width="3"/>')


def teddy(x, y, s=1.0):
    """x, y is the middle of the bear."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3">'
            '<circle cx="-22" cy="-34" r="11" fill="#c9915f"/><circle cx="22" cy="-34" r="11" fill="#c9915f"/>'
            '<ellipse cx="0" cy="22" rx="26" ry="24" fill="#d9a06c"/>'
            '<circle cx="0" cy="-14" r="26" fill="#d9a06c"/>'
            '<ellipse cx="0" cy="-6" rx="11" ry="8" fill="#f3d2ad" stroke-width="2"/>'
            '<circle cx="-9" cy="-20" r="3.5" fill="#5a4436" stroke="none"/><circle cx="9" cy="-20" r="3.5" fill="#5a4436" stroke="none"/>'
            '<circle cx="0" cy="-8" r="3" fill="#5a4436" stroke="none"/>'
            '<path d="M-9 16 l9 7 l9 -7" fill="none" stroke="#e57a89" stroke-width="3"/></g>')


def sofa(x, y, w=380):
    return (f'<rect x="{x - w / 2}" y="{y - 170}" width="{w}" height="90" rx="30" fill="#9fc9b8" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - w / 2 - 20}" y="{y - 110}" width="{w + 40}" height="64" rx="24" fill="#b6dccc" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - w / 2 - 30}" y="{y - 140}" width="50" height="100" rx="22" fill="#9fc9b8" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x + w / 2 - 20}" y="{y - 140}" width="50" height="100" rx="22" fill="#9fc9b8" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - w / 2 + 6}" y="{y - 46}" width="16" height="46" rx="4" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x + w / 2 - 22}" y="{y - 46}" width="16" height="46" rx="4" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - w / 2 + 22}" y="{y - 46}" width="{w - 44}" height="46" fill="#4f4252" opacity="0.35"/>')


def zz(x, y):
    return (f'<text x="{x}" y="{y}" font-family="DejaVu Sans, Arial" font-weight="bold" font-size="40" fill="#9b8bd6">Z</text>'
            f'<text x="{x + 30}" y="{y - 30}" font-family="DejaVu Sans, Arial" font-weight="bold" font-size="28" fill="#9b8bd6">z</text>')


def lamp(x, y):
    return (f'<rect x="{x - 4}" y="{y - 120}" width="8" height="120" fill="#c99a72" stroke="{INK}" stroke-width="2"/>'
            f'<path d="M{x - 40} {y - 120} L{x - 24} {y - 170} H{x + 24} L{x + 40} {y - 120} Z" fill="#fff0b3" stroke="{INK}" stroke-width="3"/>'
            f'<ellipse cx="{x}" cy="{y}" rx="30" ry="8" fill="#c99a72" stroke="{INK}" stroke-width="2"/>')


def bunting(y=40):
    colors = ["#ff9aa8", "#ffd877", "#a6d4f5", "#b5e8a8", "#c9b6f2"]
    flags = "".join(f'<path d="M{20 + i * 70} {y} L{90 + i * 70} {y} L{55 + i * 70} {y + 50} Z" fill="{colors[i % 5]}" stroke="{INK}" stroke-width="2"/>'
                    for i in range(11))
    return f'<path d="M0 {y} H{W}" stroke="{INK}" stroke-width="3"/>' + flags


def balloon(x, y, color="#ff9aa8"):
    return (f'<path d="M{x} {y + 50} q-10 40 6 80" fill="none" stroke="{INK}" stroke-width="2"/>'
            f'<ellipse cx="{x}" cy="{y}" rx="34" ry="42" fill="{color}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M{x - 6} {y + 42} h12 l-6 10 z" fill="{color}" stroke="{INK}" stroke-width="2"/>'
            f'<ellipse cx="{x - 12}" cy="{y - 14}" rx="7" ry="12" fill="#ffffff" opacity="0.6"/>')


def table(x, y, w=300, tilt=0):
    return (f'<g transform="rotate({tilt} {x} {y})">'
            f'<rect x="{x - w / 2}" y="{y}" width="{w}" height="22" rx="8" fill="#e9b98d" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - w / 2 + 20}" y="{y + 22}" width="16" height="96" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x + w / 2 - 36}" y="{y + 22}" width="16" height="96" fill="#c99a72" stroke="{INK}" stroke-width="3"/></g>')


def cake(x, y, tilt=0, berries=False, candles=0, lit=False, s=1.0):
    """x, y is the middle of the cake's bottom."""
    top = ""
    if berries:
        top += "".join(
            f'<g transform="translate({bx},{-96})"><path d="M-11 -6 Q0 -12 11 -6 Q12 10 0 18 Q-12 10 -11 -6 Z" fill="#f2646e" stroke="{INK}" stroke-width="2"/>'
            f'<path d="M-8 -7 l8 -7 l8 7 z" fill="#7cc576"/></g>' for bx in (-50, -18, 18, 50))
    for i in range(candles):
        cx = -30 + i * 30
        top += f'<rect x="{cx - 5}" y="-140" width="10" height="44" rx="3" fill="{["#a6d4f5", "#ffd877", "#ff9aa8"][i % 3]}" stroke="{INK}" stroke-width="2"/>'
        if lit:
            top += f'<path d="M{cx} -170 q12 14 0 26 q-12 -12 0 -26 z" fill="#ffb84d" stroke="#f08a3c" stroke-width="2"/>'
    return (f'<g transform="translate({x},{y}) rotate({tilt}) scale({s})">'
            f'<rect x="-80" y="-96" width="160" height="96" rx="14" fill="#fff4e6" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M-80 -70 q20 22 40 0 q20 22 40 0 q20 22 40 0 q20 22 40 0 V-82 q0 -14 -14 -14 H-66 q-14 0 -14 14 Z" fill="#ffc2d4" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="-80" y="-40" width="160" height="12" fill="#ffd9a8"/>' + top + '</g>')


def party_hat(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><path d="M-26 0 L0 -62 L26 0 Z" fill="#a6d4f5" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            '<circle cx="-8" cy="-18" r="4" fill="#ffd877"/><circle cx="8" cy="-34" r="4" fill="#ff9aa8"/>'
            '<circle cx="0" cy="-64" r="8" fill="#ffd877" stroke="#8a6a55" stroke-width="2"/></g>')


def bike(x, y, s=1.0, angle=0, bow=False):
    """x, y is between the wheels on the ground."""
    ribbon = ""
    if bow:
        ribbon = ('<path d="M-6 -150 q-30 -24 -30 4 q0 22 30 0 z M6 -150 q30 -24 30 4 q0 22 -30 0 z" fill="#ff9aa8" stroke="#8a6a55" stroke-width="3"/>'
                  '<circle cx="0" cy="-148" r="8" fill="#ff9aa8" stroke="#8a6a55" stroke-width="3"/>')
    wheel = lambda cx: (f'<circle cx="{cx}" cy="-46" r="46" fill="none" stroke="{INK}" stroke-width="8"/>'
                        f'<circle cx="{cx}" cy="-46" r="6" fill="{INK}"/>'
                        f'<path d="M{cx - 40} -46 H{cx + 40} M{cx} -86 V-6" stroke="#bba08a" stroke-width="2"/>')
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">' + wheel(-80) + wheel(80) +
            f'<path d="M-80 -46 L-20 -46 L30 -112 L-40 -112 Z M30 -112 L80 -46 M-20 -46 L-40 -112" fill="none" stroke="#f08a8a" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>'
            f'<path d="M-40 -112 L-48 -132" stroke="#f08a8a" stroke-width="10" stroke-linecap="round"/>'
            f'<rect x="-74" y="-142" width="54" height="14" rx="7" fill="#5a4436"/>'
            f'<path d="M30 -112 L38 -146 H62" fill="none" stroke="#f08a8a" stroke-width="10" stroke-linecap="round"/>'
            + ribbon + '</g>')


def speed(x, y):
    return (f'<g stroke="#c3b39f" stroke-width="5" stroke-linecap="round">'
            f'<line x1="{x}" y1="{y}" x2="{x - 70}" y2="{y}"/><line x1="{x + 10}" y1="{y + 30}" x2="{x - 50}" y2="{y + 30}"/>'
            f'<line x1="{x}" y1="{y + 60}" x2="{x - 80}" y2="{y + 60}"/></g>')


def bandage(x, y, angle=-20):
    return (f'<g transform="translate({x},{y}) rotate({angle})"><rect x="-22" y="-9" width="44" height="18" rx="8" fill="#f6d2b1" stroke="{INK}" stroke-width="2"/>'
            '<rect x="-8" y="-9" width="16" height="18" fill="#e8b991"/></g>')


def scrape(x, y):
    return (f'<g stroke="#e8505b" stroke-width="3" stroke-linecap="round"><line x1="{x - 10}" y1="{y - 6}" x2="{x + 10}" y2="{y - 10}"/>'
            f'<line x1="{x - 12}" y1="{y + 2}" x2="{x + 8}" y2="{y - 2}"/><line x1="{x - 8}" y1="{y + 10}" x2="{x + 12}" y2="{y + 6}"/></g>')


def dust(x, y):
    return "".join(f'<circle cx="{x + dx}" cy="{y + dy}" r="{r}" fill="#efe3d3" stroke="#d6c4ad" stroke-width="2"/>'
                   for dx, dy, r in [(-30, 0, 14), (0, -8, 18), (30, 2, 12)])


def road(y=470):
    return (f'<path d="M0 {y} Q400 {y - 30} {W} {y} V{y + 70} Q400 {y + 40} 0 {y + 70} Z" fill="#e8dcc8" stroke="#cdbb9f" stroke-width="3"/>')


def frame(body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            f'viewBox="0 0 {W} {H}" width="{W}" height="{H}">{body}</svg>')


# ---------- stories ----------

def story_kite():
    park = sky() + cloud(140, 90, 0.9) + cloud(470, 60, 0.7) + grass(400) + flowers([(60, 520, "#ffb3c1"), (360, 560, "#c9b6f2"), (760, 500, "#ffb3c1")])
    p1 = (park + sun(700, 90) + tree(650, 430, 0.9)
          + kite(330, 150, -14) + string(335, 245, 228, 432, 30)
          + pet("dog-happy", 170, 500, 210) + pet("bobo-jump", 360, 520, 190))
    p2 = (sky("#d9e6ef", "#f3f7fa") + cloud(150, 80, 0.9) + cloud(420, 110, 0.8) + grass(400)
          + wind(60, 150, 1.1) + wind(260, 240, 0.8)
          + tree(600, 430, 1.0) + kite(640, 175, 28, 0.8, tail=False)
          + '<path d="M650 250 q-20 60 10 110 q20 40 -6 70" fill="none" stroke="#8a6a55" stroke-width="2.5"/>'
          + pet("dog-sad", 200, 520, 210)
          + pet("bobo-sad", 380, 520, 180) + question(250, 250) + bang(440, 270))
    p3 = (park + sun(300, 95, 34) + tree(600, 430, 1.0) + kite(640, 175, 28, 0.8, tail=False)
          + ladder(470, 500, 590, 200)
          + pet("bobo-jump", 560, 300, 150)
          + pet("panda-happy", 400, 540, 210) + pet("dog-happy", 170, 520, 190)
          + note(250, 300) + note(90, 280, 0.8, "#f08a8a") + sparkle(560, 170) + sparkle(470, 240, 0.7))
    p4 = (park + sun(700, 90) + tree(690, 430, 0.75)
          + kite(560, 300, -8, 0.7) + blanket(330, 470, 420, 80) + plate_of_strawberries(330, 490)
          + pet("dog-happy", 170, 545, 190) + pet("bobo-eat", 330, 470, 170) + pet("panda-eat", 500, 545, 190)
          + heart(250, 250) + heart(420, 230, 0.8) + heart(340, 200, 0.6))
    return [p1, p2, p3, p4]


def story_rain():
    clear = sky() + cloud(150, 90, 0.8) + grass(420)
    wet = gray_sky() + rain_cloud(160, 80) + rain_cloud(520, 60, 1.1) + grass(420, "#a9cf98", "#8db97e")
    p1 = (clear + sun(700, 80) + school(360, 430, 0.95) + '<path d="M330 430 L300 600 H420 L390 430 Z" fill="#e8dcc8"/>'
          + pet("cat-happy", 250, 560, 190) + pet("bobo-happy", 470, 560, 170) + note(560, 300) + note(170, 330, 0.8, "#f08a8a"))
    p2 = (wet + school(560, 430, 0.8) + rain(1)
          + pet("cat-sad", 230, 560, 200) + question(230, 300)
          + pet("bobo-happy", 420, 560, 170) + bang(440, 330))
    p3 = (wet + school(620, 430, 0.7) + rain(2)
          + umbrella(330, 260, 1.25)
          + pet("cat-happy", 260, 560, 180) + pet("bobo-happy", 410, 560, 165))
    p4 = (sky() + rainbow(420, 430, 330) + cloud(140, 90, 0.8) + cloud(690, 120, 0.7) + grass(420)
          + house(660, 470, 0.9) + puddle(220, 540) + puddle(520, 570, 90)
          + pet("cat-happy", 240, 545, 190) + pet("bobo-jump", 430, 555, 170) + closed_umbrella(520, 560)
          + heart(330, 330) + heart(380, 290, 0.7))
    return [p1, p2, p3, p4]


def story_icecream():
    hot = sky("#bfe4fb", "#fff3d6") + sun(110, 90, 50) + heat(220, 150) + grass(430, "#cfe6a4", "#a9c97f")
    p1 = (hot + ice_stand(570, 470)
          + pet("panda-happy", 280, 560, 220) + cone(330, 470, 0.9, 10) + note(160, 330))
    p2 = (hot + ice_stand(640, 470)
          + pet("panda-sad", 260, 540, 220) + dust(160, 540) + splat(400, 560) + bang(330, 300) + bang(370, 300))
    p3 = (hot + ice_stand(680, 470, )
          + pet("panda-sad", 220, 550, 210)
          + pet("rabbit-happy", 480, 560, 200) + cone(400, 470, 0.95, -35, "#c6ecc0") + heart(350, 340))
    p4 = (sky() + sun(700, 80) + cloud(160, 90, 0.8) + grass(430)
          + pet("panda-happy", 280, 560, 210) + cone(330, 480, 0.85, 12, "#ffc2d4")
          + pet("rabbit-happy", 500, 560, 200) + cone(450, 480, 0.85, -12, "#c6ecc0")
          + heart(380, 300) + heart(420, 260, 0.7) + sparkle(200, 300) + sparkle(600, 280, 0.8))
    return [p1, p2, p3, p4]


def story_teddy():
    night_room = room("#d9d2f0", "#d8bfa3", 400) + window(560, 70, night=True) + '<ellipse cx="300" cy="530" rx="220" ry="40" fill="#f3c9d4" stroke="#8a6a55" stroke-width="3"/>'
    living = room("#f6ead8", "#e6c9a8", 400) + window(70, 70) + '<ellipse cx="500" cy="540" rx="260" ry="36" fill="#cfe3c4" stroke="#8a6a55" stroke-width="3"/>'
    p1 = (night_room + lamp(90, 400) + bed(600, 470, 320)
          + pet("rabbit-happy", 310, 570, 260) + teddy(322, 470, 1.2) + heart(390, 290, 0.8))
    p2 = (night_room + lamp(90, 400) + bed(600, 470, 320)
          + '<path d="M500 375 q40 -30 90 -6 q40 16 80 -4 l10 34 q-60 20 -100 6 q-40 -12 -80 6 Z" fill="#cfe3ff" stroke="#8a6a55" stroke-width="3"/>'
          + pet("rabbit-sad", 300, 570, 260) + question(260, 190) + question(640, 230, 0.8))
    p3 = (living + sofa(520, 470)
          + teddy(470, 446, 0.75) + sparkle(410, 410, 0.8) + sparkle(540, 400, 0.7)
          + pet("dino-happy", 200, 580, 260) + bang(330, 230))
    p4 = (room("#3d4777", "#5b4d63", 400) + window(560, 70, night=True) + bed(430, 480, 440)
          + pet("rabbit-sleepy", 390, 440, 220) + teddy(450, 380, 0.85)
          + f'<rect x="{430 - 200}" y="{480 - 86}" width="420" height="70" rx="22" fill="#cfe3ff" stroke="{INK}" stroke-width="3"/>'
          + zz(500, 250) + sparkle(180, 150, 0.6, "#fff3b0") + sparkle(320, 110, 0.5, "#fff3b0"))
    return [p1, p2, p3, p4]


def story_cake():
    party = room("#fff1d6", "#e6c9a8", 430) + bunting(36) + balloon(90, 170, "#a6d4f5") + balloon(720, 160, "#ffd877") + balloon(660, 200, "#ff9aa8")
    p1 = (party + table(400, 400, 260) + cake(400, 400)
          + pet("leopard-happy", 200, 570, 200) + party_hat(200, 400, 0.8)
          + pet("dog-happy", 600, 570, 190) + pet("cat-happy", 400, 590, 150) + heart(300, 250, 0.7))
    p2 = (party + table(400, 400, 260) + cake(470, 392, 16)
          + '<path d="M548 404 q14 30 4 64" fill="none" stroke="#ffc2d4" stroke-width="10" stroke-linecap="round"/>'
          + pet("dog-sad", 600, 570, 200) + bang(560, 330)
          + pet("leopard-happy", 190, 570, 190) + party_hat(190, 402, 0.75) + question(150, 280))
    p3 = (party + table(400, 400, 260) + cake(400, 400, berries=True) + plate_of_strawberries(400, 510)
          + pet("cat-happy", 200, 570, 190) + pet("bobo-jump", 600, 560, 170) + sparkle(330, 260) + sparkle(470, 250, 0.8))
    p4 = (party + table(400, 400, 260) + cake(400, 400, berries=True, candles=3, lit=True)
          + pet("leopard-happy", 220, 560, 200) + party_hat(220, 392, 0.8)
          + pet("dog-happy", 600, 570, 180) + pet("bobo-happy", 420, 600, 140)
          + note(300, 230) + note(520, 220, 0.9, "#f08a8a") + note(660, 300, 0.8))
    return [p1, p2, p3, p4]


def story_bike():
    park = sky() + sun(700, 80) + cloud(160, 90, 0.8) + grass(400) + tree(90, 420, 0.6) + road(470)
    p1 = (park + bike(470, 540, 1.0, 0, bow=True)
          + pet("dino-happy", 230, 560, 220) + sparkle(430, 340) + sparkle(560, 360, 0.7))
    p2 = (park + bike(570, 500, 0.95, -18)
          + pet("dino-sad", 300, 560, 220) + scrape(330, 520) + dust(470, 540) + bang(390, 300))
    p3 = (park + bike(470, 545)
          + pet("dino-happy", 470, 430, 180) + bandage(500, 402)
          + pet("dog-happy", 300, 570, 200) + heart(330, 330, 0.7))
    p4 = (park + speed(300, 400) + bike(470, 545)
          + pet("dino-happy", 470, 430, 180)
          + pet("cat-happy", 140, 580, 150) + pet("bobo-jump", 680, 580, 150)
          + sparkle(240, 360) + sparkle(660, 330) + note(130, 380, 0.8) + note(700, 360, 0.8, "#f08a8a"))
    return [p1, p2, p3, p4]


STORIES = {
    "kite": story_kite,
    "rain": story_rain,
    "icecream": story_icecream,
    "teddy": story_teddy,
    "cake": story_cake,
    "bike": story_bike,
}


def render(name):
    os.makedirs(OUT, exist_ok=True)
    files = []
    for i, body in enumerate(STORIES[name](), start=1):
        body += number_badge(i)
        png = cairosvg.svg2png(bytestring=frame(body).encode("utf-8"), output_width=W, output_height=H)
        img = Image.open(io.BytesIO(png)).convert("RGB")
        path = os.path.join(OUT, f"{name}-{i}.webp")
        img.save(path, "WEBP", quality=82, method=6)
        files.append(os.path.relpath(path, ROOT))
    return files


if __name__ == "__main__":
    names = sys.argv[1:] or list(STORIES)
    print(json.dumps({n: render(n) for n in names}, ensure_ascii=False, indent=1))
