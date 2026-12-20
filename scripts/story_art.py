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


# ---------- props for the stories added on 2026-12-20 ----------

def sea_beach(sand_y=380):
    return (sky("#bfe4fb", "#eef8ff")
            + f'<rect y="250" width="{W}" height="{sand_y - 250 + 20}" fill="#8fd0ee"/>'
            + "".join(f'<path d="M{x} {y} q20 -12 40 0 q20 -12 40 0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>'
                      for x, y in [(60, 290), (330, 310), (560, 285), (200, 340), (640, 345)])
            + f'<path d="M0 {sand_y} Q200 {sand_y - 26} 400 {sand_y - 8} T800 {sand_y - 14} V{H} H0 Z" fill="#f6e2b3" stroke="#dcc28c" stroke-width="3"/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#dcc28c"/>' for x, y in [(90, 470), (260, 560), (470, 500), (700, 540), (610, 450), (380, 585)]))


def big_wave(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            '<path d="M-160 120 Q-150 -20 -20 -60 Q90 -90 150 -10 Q90 -40 50 0 Q110 10 100 70 Q60 20 20 40 Q0 100 -40 120 Z" '
            'fill="#6cbfe6" stroke="#3f97c4" stroke-width="5" stroke-linejoin="round"/>'
            '<path d="M-120 100 Q-110 0 -10 -36 M40 -40 Q90 -46 120 -12" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
            + "".join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#ffffff" stroke="#3f97c4" stroke-width="2"/>'
                      for cx, cy, r in [(150, -16, 10), (128, -44, 8), (165, 14, 7), (104, 72, 8)]) + '</g>')


def sandcastle(x, y, s=1.0, broken=False):
    """x, y is the middle of its base."""
    if broken:
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<path d="M-110 0 Q-90 -50 -40 -46 Q-20 -80 20 -60 Q60 -76 80 -40 Q120 -30 116 0 Z" fill="#ecc98a" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                f'<rect x="-30" y="-92" width="34" height="34" rx="4" fill="#ecc98a" stroke="{INK}" stroke-width="3" transform="rotate(-24 -13 -75)"/>'
                f'<path d="M60 -62 L60 -100 L86 -90 L60 -80" fill="#ff9aa8" stroke="{INK}" stroke-width="3" transform="rotate(50 60 -62)"/></g>')
    tower = lambda tx, h: (f'<rect x="{tx - 26}" y="{-h}" width="52" height="{h}" fill="#ecc98a" stroke="{INK}" stroke-width="4"/>'
                           + "".join(f'<rect x="{tx - 26 + i * 18}" y="{-h - 14}" width="14" height="16" fill="#ecc98a" stroke="{INK}" stroke-width="3"/>' for i in range(3))
                           + f'<rect x="{tx - 8}" y="{-h + 18}" width="16" height="20" rx="8" fill="#b9935a"/>')
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-100" y="-80" width="200" height="80" fill="#ecc98a" stroke="{INK}" stroke-width="4"/>'
            + tower(-74, 130) + tower(74, 130) + tower(0, 180)
            + f'<path d="M-18 0 V-34 Q0 -54 18 -34 V0 Z" fill="#b9935a" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M0 -194 V-240 L30 -228 L0 -216" fill="#ff9aa8" stroke="{INK}" stroke-width="3"/></g>')


def bucket(x, y, color="#ff9aa8", s=1.0):
    """x, y is the middle of the bottom."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-34 -64 Q0 -110 34 -64" fill="none" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M-38 -64 H38 L28 0 H-28 Z" fill="{color}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<rect x="-40" y="-70" width="80" height="12" rx="5" fill="#ffffff" stroke="{INK}" stroke-width="3"/></g>')


def shovel(x, y, angle=30):
    return (f'<g transform="translate({x},{y}) rotate({angle})">'
            f'<rect x="-4" y="-70" width="8" height="60" rx="3" fill="#7ec5f0" stroke="{INK}" stroke-width="2"/>'
            f'<path d="M-16 -12 H16 L10 16 Q0 26 -10 16 Z" fill="#7ec5f0" stroke="{INK}" stroke-width="3"/></g>')


def night_sky():
    stars = "".join(sparkle(x, y, s, "#fff3b0") for x, y, s in [(90, 70, 0.5), (240, 40, 0.4), (420, 90, 0.5), (600, 50, 0.4), (720, 120, 0.5)])
    return (f'<defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e3a66"/>'
            f'<stop offset="1" stop-color="#5b5f8f"/></linearGradient></defs><rect width="{W}" height="{H}" fill="url(#night)"/>' + stars)


def moon(x, y, r=46):
    return (f'<circle cx="{x}" cy="{y}" r="{r + 14}" fill="#fff3b0" opacity="0.25"/>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff3b0" stroke="#f1d77a" stroke-width="3"/>'
            f'<circle cx="{x - 14}" cy="{y - 8}" r="8" fill="#f6e49a"/><circle cx="{x + 12}" cy="{y + 14}" r="6" fill="#f6e49a"/>')


def market_stall(x, y, color="#ff9aa8", goods="#ffd877"):
    """x, y is the middle of the ground under the stall."""
    stripes = "".join(f'<path d="M{x - 110 + i * 44} {y - 230} h44 v30 q-22 16 -44 0 z" fill="{color if i % 2 == 0 else "#ffffff"}" stroke="{INK}" stroke-width="3"/>' for i in range(5))
    bulbs = "".join(f'<circle cx="{x - 100 + i * 40}" cy="{y - 186}" r="7" fill="#ffe27a" stroke="#e8b94a" stroke-width="2"/>' for i in range(6))
    items = "".join(f'<circle cx="{x - 70 + i * 35}" cy="{y - 100}" r="14" fill="{goods}" stroke="{INK}" stroke-width="2"/>' for i in range(5))
    return (f'<rect x="{x - 104}" y="{y - 210}" width="10" height="210" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x + 94}" y="{y - 210}" width="10" height="210" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            + stripes + bulbs +
            f'<rect x="{x - 110}" y="{y - 90}" width="220" height="90" rx="8" fill="#f7dcb4" stroke="{INK}" stroke-width="4"/>' + items)


def street(y=440):
    return f'<rect y="{y}" width="{W}" height="{H - y}" fill="#8d8aa8"/><line x1="0" y1="{y}" x2="{W}" y2="{y}" stroke="#6f6c8a" stroke-width="3"/>'


def float_balloon(x, y, color="#f2646e", to=None):
    """A balloon whose string ends at `to` (a paw), or hangs loose."""
    tail = (f'<path d="M{x} {y + 50} Q{(x + to[0]) / 2 + 20} {(y + 50 + to[1]) / 2} {to[0]} {to[1]}" fill="none" stroke="{INK}" stroke-width="2"/>'
            if to else f'<path d="M{x} {y + 50} q-14 40 8 80" fill="none" stroke="{INK}" stroke-width="2"/>')
    return (tail + f'<ellipse cx="{x}" cy="{y}" rx="34" ry="42" fill="{color}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M{x - 6} {y + 42} h12 l-6 10 z" fill="{color}" stroke="{INK}" stroke-width="2"/>'
            f'<ellipse cx="{x - 12}" cy="{y - 14}" rx="7" ry="12" fill="#ffffff" opacity="0.6"/>')


def wrist_knot(x, y):
    return (f'<path d="M{x - 12} {y} q12 -10 24 0" fill="none" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M{x} {y - 4} l-10 -8 M{x} {y - 4} l10 -8" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')


def chalkboard(x, y, w=300, h=140):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="#5f8f72" stroke="#c99a72" stroke-width="10"/>'
            f'<path d="M{x + 30} {y + 50} q20 -20 40 0 t40 0 M{x + 30} {y + 90} h90 M{x + 170} {y + 46} l30 30 m0 -30 l-30 30" '
            'fill="none" stroke="#e8f3ea" stroke-width="4" stroke-linecap="round"/>')


def lunch_tray(x, y, spilled=False):
    """x, y is the middle of the tray, sitting on a table."""
    bowl = (f'<path d="M{x + 30} {y - 6} q30 34 60 0 Z" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            f'<ellipse cx="{x + 60}" cy="{y - 6}" rx="30" ry="8" fill="#f6b75b" stroke="{INK}" stroke-width="2"/>')
    if spilled:
        bowl = (f'<g transform="rotate(100 {x + 60} {y - 6})"><path d="M{x + 30} {y - 6} q30 34 60 0 Z" fill="#ffffff" stroke="{INK}" stroke-width="3"/></g>'
                f'<path d="M{x + 20} {y + 4} q40 -10 90 6 q30 10 20 40 q-40 16 -80 0 q-40 -6 -30 -46 z" fill="#f6b75b" stroke="#d99340" stroke-width="3"/>')
    return (f'<rect x="{x - 110}" y="{y - 8}" width="220" height="20" rx="6" fill="#bfe0f2" stroke="{INK}" stroke-width="3"/>'
            f'<ellipse cx="{x - 50}" cy="{y - 10}" rx="36" ry="12" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="{x - 60}" cy="{y - 16}" r="8" fill="#ffd877"/><circle cx="{x - 42}" cy="{y - 14}" r="7" fill="#9bd38a"/>'
            + bowl)


def drips(x, y, n=3, color="#f6b75b"):
    return "".join(f'<path transform="translate({x + i * 22},{y + (i % 2) * 10})" d="M0 0 q-8 14 0 20 q8 -6 0 -20 z" fill="{color}" stroke="#d99340" stroke-width="2"/>' for i in range(n))


def tissue(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><rect x="-40" y="-30" width="80" height="34" rx="6" fill="#ffd2d2" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-10 -30 q4 -30 10 -36 q6 10 14 -4 q4 20 -4 40 z" fill="#ffffff" stroke="{INK}" stroke-width="2"/></g>')


def balcony(y=410):
    rail = "".join(f'<rect x="{x}" y="{y - 120}" width="10" height="120" fill="#ffffff" stroke="{INK}" stroke-width="2"/>' for x in range(20, 800, 60))
    return (sky() + cloud(160, 90, 0.8) + cloud(600, 70, 0.6)
            + f'<rect y="{y - 230}" width="{W}" height="20" fill="#e8d5c0"/>'
            + f'<rect y="{y}" width="{W}" height="{H - y}" fill="#e3cfae"/><line x1="0" y1="{y}" x2="{W}" y2="{y}" stroke="{INK}" stroke-width="3"/>'
            + rail + f'<rect y="{y - 130}" width="{W}" height="12" rx="4" fill="#ffffff" stroke="{INK}" stroke-width="3"/>')


def tomato_pot(x, y, droop=False, fruit=None, s=1.0):
    """x, y is the middle of the pot's bottom. fruit: None, 'green' or 'red'."""
    if droop:
        leaves = ('<path d="M0 -70 Q-6 -130 -30 -150 M0 -110 Q30 -120 46 -84 M0 -100 Q-30 -106 -50 -70" fill="none" stroke="#8aa86a" stroke-width="6" stroke-linecap="round"/>'
                  '<g fill="#b7c98a" stroke="#7f9a5e" stroke-width="2"><ellipse cx="-34" cy="-146" rx="10" ry="18" transform="rotate(30 -34 -146)"/>'
                  '<ellipse cx="48" cy="-80" rx="10" ry="18" transform="rotate(-10 48 -80)"/><ellipse cx="-52" cy="-66" rx="10" ry="18" transform="rotate(20 -52 -66)"/></g>')
    else:
        leaves = ('<path d="M0 -70 V-200 M0 -120 Q36 -130 56 -160 M0 -150 Q-34 -160 -50 -190 M0 -95 Q-36 -100 -56 -126" fill="none" stroke="#5fa35a" stroke-width="6" stroke-linecap="round"/>'
                  '<g fill="#86cf7a" stroke="#5fa35a" stroke-width="2"><ellipse cx="58" cy="-164" rx="12" ry="20" transform="rotate(30 58 -164)"/>'
                  '<ellipse cx="-52" cy="-194" rx="12" ry="20" transform="rotate(-30 -52 -194)"/><ellipse cx="-58" cy="-130" rx="12" ry="20" transform="rotate(-40 -58 -130)"/>'
                  '<ellipse cx="0" cy="-208" rx="12" ry="20"/></g>')
    fruits = ""
    if fruit:
        c = "#f2646e" if fruit == "red" else "#9ed46e"
        fruits = "".join(f'<circle cx="{fx}" cy="{fy}" r="13" fill="{c}" stroke="{INK}" stroke-width="2"/><path d="M{fx - 5} {fy - 12} l5 -5 l5 5" fill="#5fa35a"/>'
                         for fx, fy in [(30, -130), (44, -112), (-30, -150), (-18, -104), (16, -176)])
    return (f'<g transform="translate({x},{y}) scale({s})">' + leaves + fruits +
            f'<path d="M-56 -70 H56 L44 0 H-44 Z" fill="#e88f6a" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<rect x="-62" y="-80" width="124" height="16" rx="5" fill="#f2a582" stroke="{INK}" stroke-width="3"/></g>')


def watering_can(x, y, angle=0, pouring=False):
    pour = ""
    if pouring:
        pour = "".join(f'<line x1="{-150 - i * 6}" y1="{-50 + i * 16}" x2="{-156 - i * 6}" y2="{-38 + i * 16}" stroke="#6fb2dc" stroke-width="4" stroke-linecap="round"/>'
                       for i in range(4)) + "".join(f'<line x1="{-130 - i * 8}" y1="{-40 + i * 18}" x2="{-136 - i * 8}" y2="{-28 + i * 18}" stroke="#6fb2dc" stroke-width="4" stroke-linecap="round"/>' for i in range(3))
    return (f'<g transform="translate({x},{y}) rotate({angle})">' + pour +
            f'<path d="M-50 -70 L-120 -60 L-124 -50 L-50 -40" fill="#7ec5f0" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<rect x="-60" y="-90" width="110" height="90" rx="14" fill="#7ec5f0" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M50 -70 q40 0 30 40 q-6 20 -30 20" fill="none" stroke="{INK}" stroke-width="8"/>'
            f'<path d="M50 -70 q40 0 30 40 q-6 20 -30 20" fill="none" stroke="#7ec5f0" stroke-width="4"/></g>')


def pool(y=360):
    tiles = "".join(f'<line x1="{x}" y1="{y + 40}" x2="{x}" y2="{H}" stroke="#d9ecf5" stroke-width="2"/>' for x in range(0, 800, 50))
    return (sky() + cloud(140, 80, 0.8) + cloud(600, 60, 0.7)
            + f'<rect y="{y - 30}" width="{W}" height="70" fill="#f1f1ec" stroke="#cfcfc6" stroke-width="2"/>'
            + f'<rect y="{y + 40}" width="{W}" height="{H - y - 40}" fill="#7fd0f0"/>' + tiles
            + "".join(f'<path d="M{x} {yy} q16 -8 32 0 q16 -8 32 0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.8"/>'
                      for x, yy in [(80, y + 90), (330, y + 120), (560, y + 80), (220, y + 180), (620, y + 170)])
            + f'<g stroke="#b8c2c8" stroke-width="8" stroke-linecap="round" fill="none"><path d="M690 {y + 120} V{y - 50} q0 -26 26 -26"/><path d="M740 {y + 120} V{y - 50} q0 -26 26 -26"/></g>'
            + f'<g stroke="#b8c2c8" stroke-width="6"><line x1="690" y1="{y + 60}" x2="740" y2="{y + 60}"/><line x1="690" y1="{y + 100}" x2="740" y2="{y + 100}"/></g>')


def swim_ring(x, y, s=1.0, back=False):
    """A ring around a friend's waist (or lying flat). back draws only the far half."""
    if back:
        return (f'<path transform="translate({x},{y}) scale({s})" d="M-90 0 A90 30 0 0 1 90 0" fill="none" stroke="#ff8a8a" stroke-width="34"/>')
    segs = "".join(f'<path d="M{-90 + i * 45} {6 if i in (1, 2) else 0} A90 30 0 0 0 {-45 + i * 45} {6 if i in (0, 1) else 0}" fill="none" stroke="{"#ff8a8a" if i % 2 == 0 else "#ffffff"}" stroke-width="30"/>' for i in range(4))
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-90 0 A90 30 0 0 0 90 0" fill="none" stroke="{INK}" stroke-width="38"/>' + segs + '</g>')


def flat_ring(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><ellipse cx="0" cy="0" rx="70" ry="26" fill="none" stroke="{INK}" stroke-width="30"/>'
            f'<ellipse cx="0" cy="0" rx="70" ry="26" fill="none" stroke="#ff8a8a" stroke-width="22" stroke-dasharray="40 30"/>'
            f'<ellipse cx="0" cy="0" rx="70" ry="26" fill="none" stroke="#ffffff" stroke-width="22" stroke-dasharray="30 40" stroke-dashoffset="30"/></g>')


def splash(x, y):
    return "".join(f'<path transform="translate({x + dx},{y}) rotate({a})" d="M0 0 q-6 -20 0 -34 q6 14 0 34 z" fill="#bfe8f8" stroke="#6fb2dc" stroke-width="2"/>'
                   for dx, a in [(-40, -30), (-14, -10), (14, 10), (40, 30)])


def candy(x, y, color="#ff9aa8", angle=0):
    return (f'<g transform="translate({x},{y}) rotate({angle})"><path d="M-30 -12 L-18 0 L-30 12 Z M30 -12 L18 0 L30 12 Z" fill="{color}" stroke="{INK}" stroke-width="2"/>'
            f'<ellipse cx="0" cy="0" rx="20" ry="13" fill="{color}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-10 -8 q6 8 0 16 M2 -10 q6 10 0 20" fill="none" stroke="#ffffff" stroke-width="3"/></g>')


def candy_pile(x, y):
    pts = [(-60, 0, "#ff9aa8", 10), (-20, -8, "#ffd877", -20), (24, 2, "#a6d4f5", 30), (64, -6, "#b5e8a8", -10),
           (-40, -30, "#c9b6f2", 20), (6, -34, "#ff9aa8", -30), (44, -30, "#ffd877", 0), (-14, -58, "#a6d4f5", 14)]
    return "".join(candy(x + dx, y + dy, c, a) for dx, dy, c, a in pts)


def toothbrush(x, y, angle=-30, s=1.0):
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<rect x="-70" y="-8" width="120" height="16" rx="8" fill="#7ec5f0" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="44" y="-10" width="34" height="14" rx="4" fill="#ffffff" stroke="{INK}" stroke-width="2"/>'
            f'<path d="M48 -10 v-12 M56 -10 v-12 M64 -10 v-12 M72 -10 v-12" stroke="#a6d4f5" stroke-width="5" stroke-linecap="round"/>'
            f'<ellipse cx="62" cy="-26" rx="18" ry="8" fill="#ffffff" stroke="#cfe3ff" stroke-width="2"/></g>')


def tooth(x, y, s=1.0, sad=False, shine=False):
    face = ('<path d="M-10 6 q10 -8 20 0" fill="none" stroke="#5a4436" stroke-width="3" stroke-linecap="round"/>' if sad
            else '<path d="M-10 2 q10 10 20 0" fill="none" stroke="#5a4436" stroke-width="3" stroke-linecap="round"/>')
    extra = (sparkle(30, -30, 0.6) + sparkle(-34, -20, 0.5)) if shine else ""
    pain = ('<path d="M30 -30 l14 -8 l-6 14 l16 -4" fill="none" stroke="#f08a8a" stroke-width="4" stroke-linejoin="round"/>') if sad else ""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-30 -30 Q-30 -46 -14 -46 Q0 -40 14 -46 Q30 -46 30 -30 Q30 0 20 30 Q14 40 8 24 Q0 10 -8 24 Q-14 40 -20 30 Q-30 0 -30 -30 Z" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            '<circle cx="-10" cy="-16" r="3.5" fill="#5a4436"/><circle cx="10" cy="-16" r="3.5" fill="#5a4436"/>' + face + pain + extra + '</g>')


def cup(x, y, color="#b5e8a8"):
    return (f'<path d="M{x - 26} {y - 60} H{x + 26} L{x + 20} {y} H{x - 20} Z" fill="{color}" stroke="{INK}" stroke-width="3"/>'
            f'<ellipse cx="{x}" cy="{y - 60}" rx="26" ry="6" fill="#dff1ff" stroke="{INK}" stroke-width="2"/>')


def bathroom_wall():
    tiles = "".join(f'<line x1="0" y1="{yy}" x2="{W}" y2="{yy}" stroke="#d3e6ef" stroke-width="2"/>' for yy in range(40, 420, 50))
    tiles += "".join(f'<line x1="{xx}" y1="0" x2="{xx}" y2="420" stroke="#d3e6ef" stroke-width="2"/>' for xx in range(40, 800, 50))
    return (f'<rect width="{W}" height="{H}" fill="#eaf6fb"/>' + tiles
            + f'<rect y="420" width="{W}" height="{H - 420}" fill="#cfe3ec"/><line x1="0" y1="420" x2="{W}" y2="420" stroke="{INK}" stroke-width="3"/>')


def sink_mirror(x):
    return (f'<rect x="{x - 70}" y="80" width="140" height="150" rx="16" fill="#dff1ff" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M{x - 40} 110 l30 -16 M{x - 30} 140 l40 -22" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M{x - 100} 300 H{x + 100} Q{x + 100} 360 {x} 360 Q{x - 100} 360 {x - 100} 300 Z" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - 14}" y="360" width="28" height="60" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M{x} 300 V270 H{x + 30}" fill="none" stroke="#b8c2c8" stroke-width="8" stroke-linecap="round"/>')


def kitchen():
    return (room("#fdf1df", "#e6c9a8", 420)
            + f'<rect x="460" y="70" width="280" height="120" rx="8" fill="#f7dcb4" stroke="{INK}" stroke-width="4"/>'
            f'<line x1="600" y1="70" x2="600" y2="190" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="585" cy="130" r="5" fill="{INK}"/><circle cx="615" cy="130" r="5" fill="{INK}"/>'
            + "".join(f'<path d="M{60 + i * 60} 40 v30" stroke="#e57a89" stroke-width="4"/><circle cx="{60 + i * 60}" cy="80" r="12" fill="#ff9aa8" stroke="{INK}" stroke-width="2"/>' for i in range(5)))


def dumpling(x, y, s=1.0, broken=False):
    split = ('<path d="M-6 -22 l6 10 l-4 8 l6 8" fill="none" stroke="#5a4436" stroke-width="3"/>'
             '<path d="M2 -6 q6 4 10 10 l-6 4 z" fill="#9bd38a" stroke="#6a9a5a" stroke-width="2"/>') if broken else ""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-34 6 Q-34 -30 0 -30 Q34 -30 34 6 Q0 18 -34 6 Z" fill="#fff8ec" stroke="{INK}" stroke-width="3"/>'
            '<path d="M-20 -24 q4 8 8 0 q4 8 8 0 q4 8 8 0 q4 8 8 0" fill="none" stroke="#d9c4a6" stroke-width="2"/>' + split + '</g>')


def plate_of_dumplings(x, y, n=5, broken_at=None):
    pts = [(-46, -6), (0, -10), (46, -6), (-24, -30), (24, -30), (0, -52)]
    out = f'<ellipse cx="{x}" cy="{y + 8}" rx="90" ry="22" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
    for i, (dx, dy) in enumerate(pts[:n]):
        out += dumpling(x + dx, y + dy, 0.8, broken=(i == broken_at))
    return out


def counter(y=420, x1=0, x2=800):
    return f'<rect x="{x1}" y="{y - 20}" width="{x2 - x1}" height="24" rx="6" fill="#e9b98d" stroke="{INK}" stroke-width="3"/>'


def pot_steam(x, y):
    return (f'<g fill="none" stroke="#d8d8e8" stroke-width="6" stroke-linecap="round">'
            + "".join(f'<path d="M{x + dx} {y - 100} q-14 -20 0 -40 q14 -20 0 -40"/>' for dx in (-30, 0, 30)) + '</g>'
            f'<path d="M{x - 80} {y - 90} H{x + 80} L{x + 70} {y} H{x - 70} Z" fill="#b8c2c8" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - 96}" y="{y - 70}" width="20" height="12" rx="4" fill="#8a8a96"/><rect x="{x + 76}" y="{y - 70}" width="20" height="12" rx="4" fill="#8a8a96"/>'
            f'<ellipse cx="{x}" cy="{y - 90}" rx="80" ry="12" fill="#dff1ff" stroke="{INK}" stroke-width="3"/>')


def lantern(x, y, s=1.0, torn=False, lit=True):
    """x, y is the hand holding the stick; the lantern hangs below its tip."""
    glow = f'<circle cx="80" cy="40" r="66" fill="#ffe27a" opacity="0.35"/>' if lit and not torn else ""
    hole = ('<path d="M66 26 l14 10 l-8 10 l16 8 l-10 14 l-14 -6 l-8 -14 z" fill="#5b5f8f" stroke="#5a4436" stroke-width="2"/>'
            '<path d="M64 24 l-12 -8 M98 60 l12 6" stroke="#f08a3c" stroke-width="3" stroke-linecap="round"/>') if torn else ""
    return (f'<g transform="translate({x},{y}) scale({s})">' + glow +
            f'<line x1="0" y1="0" x2="80" y2="-40" stroke="#c99a72" stroke-width="7" stroke-linecap="round"/>'
            f'<line x1="80" y1="-40" x2="80" y2="-4" stroke="{INK}" stroke-width="2"/>'
            f'<rect x="56" y="-8" width="48" height="10" rx="3" fill="#e0a040" stroke="{INK}" stroke-width="2"/>'
            f'<ellipse cx="80" cy="40" rx="44" ry="40" fill="{"#ff8a6a" if lit and not torn else "#e8907a"}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M80 0 Q52 40 80 80 M80 0 Q108 40 80 80" fill="none" stroke="#d9634a" stroke-width="2"/>'
            + hole +
            f'<rect x="56" y="78" width="48" height="10" rx="3" fill="#e0a040" stroke="{INK}" stroke-width="2"/>'
            f'<path d="M72 88 v24 M80 88 v30 M88 88 v24" stroke="#f2c14e" stroke-width="3"/></g>')


def branch(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3">'
            '<path d="M0 0 Q-80 20 -170 70 L-166 84 Q-80 38 0 20 Z" fill="#a87b57"/>'
            '<path d="M-90 34 l-30 -40 M-130 56 l-14 30" fill="none" stroke="#a87b57" stroke-width="8" stroke-linecap="round"/>'
            '<g fill="#6f9a6a"><ellipse cx="-124" cy="-10" rx="16" ry="9"/><ellipse cx="-150" cy="92" rx="16" ry="9"/><ellipse cx="-40" cy="2" rx="16" ry="9"/></g></g>')


def tape(x, y, angle=0):
    return (f'<g transform="translate({x},{y}) rotate({angle})"><circle cx="0" cy="0" r="26" fill="#f6e2b3" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="0" cy="0" r="12" fill="#ffffff" stroke="{INK}" stroke-width="2"/>'
            f'<path d="M20 16 l40 20 l-6 10 l-40 -20" fill="#f6e2b3" stroke="{INK}" stroke-width="2"/></g>')


def shelves(x, y, w=300):
    rows = ""
    colors = ["#ff9aa8", "#a6d4f5", "#ffd877", "#b5e8a8", "#c9b6f2", "#f6b75b"]
    for r in range(3):
        sy = y - 60 - r * 80
        rows += f'<rect x="{x - w / 2}" y="{sy}" width="{w}" height="10" fill="#c99a72" stroke="{INK}" stroke-width="2"/>'
        for i in range(int(w // 40)):
            c = colors[(i + r * 2) % 6]
            rows += f'<rect x="{x - w / 2 + 8 + i * 40}" y="{sy - 50}" width="30" height="50" rx="4" fill="{c}" stroke="{INK}" stroke-width="2"/>'
    return (f'<rect x="{x - w / 2 - 10}" y="{y - 300}" width="{w + 20}" height="300" rx="6" fill="#f3e3cc" stroke="{INK}" stroke-width="4"/>' + rows)


def shop_floor():
    tiles = "".join(f'<line x1="{x}" y1="430" x2="{x - 60}" y2="{H}" stroke="#d8d8d0" stroke-width="2"/>' for x in range(60, 900, 120))
    return f'<rect width="{W}" height="{H}" fill="#fff7e6"/><rect y="430" width="{W}" height="{H - 430}" fill="#ecebe3"/>' + tiles + f'<line x1="0" y1="430" x2="{W}" y2="430" stroke="{INK}" stroke-width="3"/>'


def milk(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><path d="M-22 0 V-60 L-12 -76 H12 L22 -60 V0 Z" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            '<rect x="-22" y="-46" width="44" height="22" fill="#a6d4f5"/><path d="M-12 -76 H12 V-84 H-12 Z" fill="#a6d4f5" stroke="#8a6a55" stroke-width="2"/></g>')


def cart(x, y, s=1.0, items=True):
    """x, y is the ground under the middle of the cart."""
    goods = (milk(-30, -70, 0.7) + f'<circle cx="16" cy="-84" r="16" fill="#f2646e" stroke="{INK}" stroke-width="2"/>'
             f'<rect x="34" y="-100" width="26" height="34" rx="4" fill="#ffd877" stroke="{INK}" stroke-width="2"/>') if items else ""
    grid = "".join(f'<line x1="{-60 + i * 24}" y1="-70" x2="{-52 + i * 22}" y2="-26" stroke="#9aa6ae" stroke-width="2"/>' for i in range(6))
    return (f'<g transform="translate({x},{y}) scale({s})">' + goods +
            f'<path d="M-70 -70 H80 L64 -26 H-56 Z" fill="#dfe8ee" fill-opacity="0.7" stroke="#7d8b95" stroke-width="5" stroke-linejoin="round"/>' + grid +
            f'<path d="M80 -70 L100 -100 H120" fill="none" stroke="#7d8b95" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M-56 -26 L-50 -10 H60 L64 -26" fill="none" stroke="#7d8b95" stroke-width="4"/>'
            f'<circle cx="-40" cy="-6" r="8" fill="#5a4436"/><circle cx="50" cy="-6" r="8" fill="#5a4436"/></g>')


def checkout(x, y):
    return (f'<rect x="{x - 120}" y="{y - 100}" width="240" height="100" rx="8" fill="#a6d4f5" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x + 20}" y="{y - 160}" width="80" height="60" rx="6" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x + 32}" y="{y - 150}" width="56" height="22" fill="#b5e8a8"/>'
            f'<rect x="{x - 110}" y="{y - 108}" width="120" height="10" fill="#5a4436"/>')


def trash_bits(seed=0, area=(40, 760, 420, 580)):
    out = []
    x1, x2, y1, y2 = area
    for i in range(7):
        x = x1 + ((i * 113 + seed * 37) % (x2 - x1))
        y = y1 + ((i * 71 + seed * 19) % (y2 - y1))
        kind = (i + seed) % 3
        if kind == 0:
            out.append(f'<path d="M{x - 14} {y} l6 -12 l10 6 l10 -8 l4 14 l-8 10 l-14 -2 z" fill="#ffffff" stroke="{INK}" stroke-width="2"/>')
        elif kind == 1:
            out.append(f'<g transform="rotate({i * 30} {x} {y})"><rect x="{x - 9}" y="{y - 16}" width="18" height="30" rx="4" fill="#9bd0e8" stroke="{INK}" stroke-width="2"/>'
                       f'<rect x="{x - 9}" y="{y - 4}" width="18" height="8" fill="#ff9aa8"/></g>')
        else:
            out.append(f'<path d="M{x - 16} {y + 6} l4 -18 l28 4 l-4 18 z" fill="#f6e2b3" stroke="{INK}" stroke-width="2"/>')
    return "".join(out)


def trash_can(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-40 -100 H40 L32 0 H-32 Z" fill="#7cc576" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<rect x="-46" y="-114" width="92" height="16" rx="6" fill="#5fa35a" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-14 -70 l10 -14 l10 14 M-4 -84 v30 M8 -40 h-20" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/></g>')


def mud(x, y, w=200):
    return f'<ellipse cx="{x}" cy="{y}" rx="{w / 2}" ry="26" fill="#a27b5a" stroke="#7e5c40" stroke-width="3"/>' + "".join(
        f'<circle cx="{x + dx}" cy="{y + dy}" r="{r}" fill="#a27b5a" stroke="#7e5c40" stroke-width="2"/>' for dx, dy, r in [(-w / 2 - 10, -16, 8), (w / 2 + 6, -10, 6)])


def mud_spots(x, y, size):
    """Brown spots over a friend whose feet are at x, y."""
    k = size / 220
    return "".join(f'<ellipse cx="{x + dx * k}" cy="{y + dy * k}" rx="{r * k}" ry="{r * 0.7 * k}" fill="#8f6a4c" opacity="0.85"/>'
                   for dx, dy, r in [(-40, -40, 16), (30, -60, 12), (-10, -110, 10), (44, -24, 14), (-50, -150, 9), (24, -170, 8)])


def bathtub(x, y, w=380):
    bubbles = "".join(f'<circle cx="{x + dx}" cy="{y - 130 + dy}" r="{r}" fill="#ffffff" stroke="#bcdcee" stroke-width="3"/>'
                      for dx, dy, r in [(-150, 0, 26), (-110, -14, 30), (-66, -4, 24), (110, -10, 28), (150, 2, 24), (70, -18, 22),
                                        (-130, -50, 14), (130, -52, 16), (0, -150, 14), (-60, -120, 10), (60, -110, 12)])
    return (f'<path d="M{x - w / 2} {y - 130} H{x + w / 2} V{y - 60} Q{x + w / 2} {y} {x + w / 2 - 60} {y} H{x - w / 2 + 60} Q{x - w / 2} {y} {x - w / 2} {y - 60} Z" '
            f'fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - w / 2 - 12}" y="{y - 140}" width="{w + 24}" height="18" rx="8" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - w / 2 + 40}" y="{y - 4}" width="20" height="24" rx="4" fill="#f2c14e" stroke="{INK}" stroke-width="2"/>'
            f'<rect x="{x + w / 2 - 60}" y="{y - 4}" width="20" height="24" rx="4" fill="#f2c14e" stroke="{INK}" stroke-width="2"/>', bubbles)


def rubber_duck(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><ellipse cx="0" cy="0" rx="26" ry="16" fill="#ffd34d" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="16" cy="-18" r="13" fill="#ffd34d" stroke="{INK}" stroke-width="3"/><path d="M27 -20 l12 4 l-12 4 z" fill="#f3a24b"/>'
            '<circle cx="18" cy="-22" r="2.5" fill="#5a4436"/></g>')


def block(x, y, color, size=46, angle=0):
    return (f'<g transform="rotate({angle} {x + size / 2} {y + size / 2})"><rect x="{x}" y="{y}" width="{size}" height="{size}" rx="6" fill="{color}" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x + 8}" y="{y + 8}" width="{size - 16}" height="{size - 16}" rx="4" fill="#ffffff" opacity="0.35"/></g>')


BLOCK_COLORS = ["#ff9aa8", "#ffd877", "#a6d4f5", "#b5e8a8", "#c9b6f2", "#f6b75b"]


def tower(x, y, rows=6, size=46):
    """x, y is the middle of the tower's bottom."""
    out = ""
    for r in range(rows):
        w = 2 if r < rows - 2 else 1
        for c in range(w):
            bx = x - w * size / 2 + c * size
            out += block(bx, y - (r + 1) * size, BLOCK_COLORS[(r * 2 + c) % 6], size)
    out += f'<path d="M{x - 18} {y - rows * size} L{x} {y - rows * size - 34} L{x + 18} {y - rows * size} Z" fill="#f08a8a" stroke="{INK}" stroke-width="3"/>'
    return out


def fallen_blocks(x, y):
    pts = [(-120, -46, 20), (-70, -40, -12), (-20, -46, 34), (30, -44, 8), (80, -46, -26), (130, -40, 14), (-50, -88, 40), (50, -86, -18), (110, -88, 50)]
    return "".join(block(x + dx, y + dy, BLOCK_COLORS[i % 6], 46, a) for i, (dx, dy, a) in enumerate(pts))


def rug(x, y, w=520):
    return f'<ellipse cx="{x}" cy="{y}" rx="{w / 2}" ry="44" fill="#cfe3c4" stroke="{INK}" stroke-width="3"/>'


def clinic(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-150" y="-230" width="300" height="230" rx="10" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="-160" y="-250" width="320" height="30" rx="8" fill="#a6d4f5" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="-22" y="-210" width="44" height="44" rx="6" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-8 -202 h16 v12 h12 v16 h-12 v12 h-16 v-12 h-12 v-16 h12 z" fill="#f2646e"/>'
            f'<rect x="-120" y="-150" width="60" height="50" rx="6" fill="#dff1ff" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="60" y="-150" width="60" height="50" rx="6" fill="#dff1ff" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="-34" y="-110" width="68" height="110" rx="6" fill="#bfe0f2" stroke="{INK}" stroke-width="3"/>'
            f'<line x1="0" y1="-110" x2="0" y2="0" stroke="{INK}" stroke-width="3"/></g>')


def cough(x, y):
    return (f'<g fill="#eef2f5" stroke="#b8c2c8" stroke-width="2"><circle cx="{x}" cy="{y}" r="12"/><circle cx="{x + 22}" cy="{y - 8}" r="9"/>'
            f'<circle cx="{x + 40}" cy="{y + 2}" r="7"/></g>'
            f'<text x="{x + 52}" y="{y - 14}" font-family="DejaVu Sans, Arial" font-weight="bold" font-size="22" fill="#b8c2c8">!</text>')


def thermometer(x, y, angle=-30):
    return (f'<g transform="translate({x},{y}) rotate({angle})"><rect x="-7" y="-60" width="14" height="60" rx="7" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="-3" y="-30" width="6" height="30" fill="#f2646e"/><circle cx="0" cy="4" r="10" fill="#f2646e" stroke="{INK}" stroke-width="3"/></g>')


def slide(x, y, s=1.0):
    """x, y is the ground under the ladder side."""
    rungs = "".join(f'<line x1="0" y1="{-30 - i * 40}" x2="50" y2="{-30 - i * 40}" stroke="{INK}" stroke-width="6"/>' for i in range(5))
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<line x1="0" y1="0" x2="0" y2="-230" stroke="{INK}" stroke-width="12"/><line x1="50" y1="0" x2="50" y2="-230" stroke="{INK}" stroke-width="12"/>'
            f'<line x1="0" y1="0" x2="0" y2="-230" stroke="#7ec5f0" stroke-width="7"/><line x1="50" y1="0" x2="50" y2="-230" stroke="#7ec5f0" stroke-width="7"/>'
            + rungs +
            f'<rect x="-10" y="-240" width="80" height="18" rx="6" fill="#ffd877" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M60 -232 Q150 -200 210 -60 Q230 -10 300 -6 L300 18 Q210 18 186 -48 Q130 -180 60 -206 Z" fill="#ff9aa8" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            '</g>')


def arrow_line(x1, y, x2):
    return (f'<path d="M{x1} {y} H{x2}" stroke="#c3b39f" stroke-width="5" stroke-dasharray="10 10" stroke-linecap="round"/>'
            f'<path d="M{x2 - 14} {y - 10} L{x2} {y} L{x2 - 14} {y + 10}" fill="none" stroke="#c3b39f" stroke-width="5" stroke-linecap="round"/>')


def pointing(x, y):
    """A small speech bubble with dots in a row: 排隊."""
    return (f'<path d="M{x} {y} h120 a16 16 0 0 1 16 16 v34 a16 16 0 0 1 -16 16 h-80 l-18 18 l2 -18 h-24 a16 16 0 0 1 -16 -16 v-34 a16 16 0 0 1 16 -16 z" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            + "".join(f'<circle cx="{x + 20 + i * 30}" cy="{y + 34}" r="9" fill="{c}"/>' for i, c in enumerate(["#ff9aa8", "#ffd877", "#a6d4f5", "#b5e8a8"])))


# ---------- the stories added on 2026-12-20 ----------

def story_beach():
    p1 = (sea_beach() + sun(700, 80) + cloud(200, 80, 0.7)
          + sandcastle(430, 520, 0.7) + bucket(560, 540, "#ffd877", 0.8) + shovel(600, 520)
          + pet("dog-happy", 220, 560, 200) + pet("cat-happy", 660, 580, 180) + note(330, 300))
    p2 = (sea_beach() + cloud(200, 80, 0.7) + cloud(560, 60, 0.7)
          + big_wave(560, 300, 1.2) + sandcastle(470, 540, 0.9, broken=True)
          + pet("dog-sad", 220, 570, 210) + bang(300, 290) + splash(560, 440))
    p3 = (sea_beach() + sun(700, 80)
          + sandcastle(420, 530, 0.45) + pet("cat-happy", 590, 570, 190) + bucket(520, 560, "#ff9aa8", 0.9)
          + pet("dog-happy", 230, 570, 200) + heart(400, 330, 0.8))
    p4 = (sea_beach() + sun(700, 80) + cloud(180, 80, 0.7)
          + sandcastle(400, 540, 1.05)
          + pet("dog-jump", 170, 570, 190) + pet("cat-jump", 640, 575, 180)
          + sparkle(300, 250) + sparkle(520, 240, 0.8) + note(110, 330, 0.8) + note(690, 330, 0.8, "#f08a8a"))
    return [p1, p2, p3, p4]


def story_balloon():
    night = night_sky() + moon(690, 90, 34) + street(440)
    p1 = (night + market_stall(560, 440, "#ff9aa8", "#ffd877")
          + float_balloon(390, 210, "#f2646e", (330, 420)) + pet("rabbit-happy", 300, 570, 210)
          + pet("panda-happy", 130, 570, 170) + sparkle(460, 160, 0.6))
    p2 = (night + market_stall(600, 440, "#a6d4f5", "#ff9aa8")
          + float_balloon(430, 70, "#f2646e") + pet("rabbit-sad", 300, 570, 220)
          + question(200, 240) + bang(470, 230))
    p3 = (night + market_stall(620, 440, "#ff9aa8", "#ffd877")
          + float_balloon(460, 200, "#7ec5f0", (420, 430)) + pet("panda-happy", 440, 570, 200)
          + pet("rabbit-happy", 220, 570, 200) + heart(330, 290))
    p4 = (night + market_stall(620, 440, "#a6d4f5", "#ffd877")
          + float_balloon(330, 180, "#7ec5f0", (300, 440)) + pet("rabbit-jump", 300, 575, 210) + wrist_knot(300, 444)
          + pet("panda-happy", 520, 575, 190) + heart(420, 270) + sparkle(200, 250, 0.7))
    return [p1, p2, p3, p4]


def story_soup():
    cls = room("#f3ecdf", "#e2cfb2", 400) + chalkboard(80, 70) + window(560, 70)
    p1 = (cls + pet("dino-eat", 360, 470, 210) + table(400, 430, 420) + lunch_tray(400, 430)
          + note(560, 300))
    p2 = (cls + pet("dino-sad", 360, 470, 210) + table(400, 430, 420) + lunch_tray(400, 430, spilled=True)
          + drips(480, 460, 3) + bang(500, 260) + bang(540, 270))
    p3 = (cls + pet("dino-happy", 260, 470, 190) + table(400, 430, 420) + lunch_tray(330, 430, spilled=True)
          + pet("cat-happy", 590, 560, 190) + tissue(470, 422, 0.9) + heart(450, 300, 0.7))
    p4 = (cls + pet("dino-eat", 250, 470, 190) + pet("cat-eat", 450, 470, 180) + pet("bobo-eat", 630, 480, 160)
          + table(420, 430, 560) + lunch_tray(260, 430) + lunch_tray(560, 430)
          + heart(350, 230, 0.7) + sparkle(520, 230, 0.7))
    return [p1, p2, p3, p4]


def story_tomato():
    p1 = (balcony() + sun(700, 80) + tomato_pot(400, 470, s=0.8)
          + pet("rabbit-happy", 220, 560, 200) + pet("bobo-happy", 590, 560, 170) + sparkle(400, 260, 0.6))
    p2 = (balcony() + sun(680, 80, 50) + heat(560, 160) + tomato_pot(420, 480, droop=True)
          + pet("rabbit-sad", 220, 570, 210) + question(300, 260))
    p3 = (balcony() + sun(700, 80) + tomato_pot(330, 480)
          + watering_can(500, 340, -20, pouring=True) + pet("bobo-happy", 610, 570, 180)
          + pet("rabbit-happy", 140, 575, 170) + heart(240, 300, 0.7))
    p4 = (balcony() + sun(700, 80) + tomato_pot(400, 480, fruit="red")
          + pet("rabbit-eat", 200, 570, 200) + pet("bobo-eat", 600, 570, 170)
          + heart(320, 250, 0.8) + heart(480, 240, 0.6) + sparkle(400, 230, 0.8))
    return [p1, p2, p3, p4]


def story_swim():
    p1 = (pool() + sun(700, 80) + flat_ring(560, 360, 0.8)
          + pet("panda-happy", 220, 355, 200) + pet("dog-happy", 420, 355, 180) + note(320, 150))
    p2 = (pool() + pet("panda-sad", 260, 355, 210) + question(360, 140) + bang(160, 140)
          + pet("dog-jump", 560, 470, 160) + splash(560, 400))
    p3 = (pool() + pet("dog-happy", 520, 470, 170)
          + swim_ring(300, 420, 0.95, back=True) + pet("panda-happy", 300, 470, 190) + swim_ring(300, 420, 0.95)
          + '<path d="M370 380 Q420 360 470 390" fill="none" stroke="#8a6a55" stroke-width="4" stroke-dasharray="6 6"/>' + heart(410, 300, 0.7))
    p4 = (pool() + sun(700, 80)
          + swim_ring(330, 440, 0.95, back=True) + pet("panda-jump", 330, 490, 190) + swim_ring(330, 440, 0.95)
          + splash(200, 470) + splash(460, 470) + pet("dog-happy", 600, 490, 160)
          + note(250, 250) + note(480, 230, 0.9, "#f08a8a") + sparkle(620, 300, 0.7))
    return [p1, p2, p3, p4]


def story_teeth():
    living = room("#f6ead8", "#e6c9a8", 400) + window(70, 70) + rug(450, 520)
    night = room("#3d4777", "#5b4d63", 400) + window(560, 70, night=True)
    p1 = (living + pet("dino-eat", 380, 560, 230) + candy_pile(570, 520) + candy(250, 520, "#ffd877", 40) + candy(640, 450, "#ff9aa8", -20)
          + sparkle(520, 420, 0.6))
    p2 = (night + bed(500, 480, 380) + pet("dino-sad", 280, 570, 230) + tooth(150, 220, 1.2, sad=True)
          + bang(390, 230))
    p3 = (bathroom_wall() + sink_mirror(420)
          + pet("dino-happy", 260, 580, 210) + toothbrush(320, 420, -40, 0.9)
          + pet("rabbit-happy", 590, 580, 190) + toothbrush(600, 400, 30, 0.8) + cup(420, 300)
          + '<path d="M220 330 v-30 m0 0 l-10 12 m10 -12 l10 12 M220 380 v30 m0 0 l-10 -12 m10 12 l10 -12" stroke="#9b8bd6" stroke-width="5" stroke-linecap="round" fill="none"/>')
    p4 = (bathroom_wall() + sink_mirror(560) + cup(560, 300, "#ffd2d2")
          + pet("dino-jump", 300, 580, 230) + tooth(110, 200, 1.1, shine=True)
          + sparkle(420, 250) + sparkle(200, 330, 0.7) + note(450, 330, 0.8))
    return [p1, p2, p3, p4]


def story_dumpling():
    p1 = (kitchen() + counter(430) + plate_of_dumplings(400, 420, 4)
          + pet("dog-happy", 160, 580, 180) + pet("panda-happy", 400, 600, 170) + pet("cat-happy", 640, 580, 170)
          + '<rect x="250" y="440" width="300" height="10" fill="#e9b98d"/>' + note(260, 270, 0.8))
    p2 = (kitchen() + counter(430) + plate_of_dumplings(560, 420, 3)
          + pet("dog-sad", 260, 590, 220) + dumpling(400, 412, 1.4, broken=True) + bang(330, 260) + question(150, 250))
    p3 = (kitchen() + counter(430) + plate_of_dumplings(400, 420, 5)
          + pet("panda-happy", 230, 590, 210) + pet("dog-happy", 590, 590, 200)
          + dumpling(400, 330, 1.6) + '<path d="M340 300 l-14 -12 M460 300 l14 -12" stroke="#9b8bd6" stroke-width="5" stroke-linecap="round"/>'
          + sparkle(400, 260, 0.8))
    p4 = (kitchen() + counter(430) + pot_steam(620, 410)
          + plate_of_dumplings(330, 420, 6)
          + pet("dog-eat", 150, 590, 170) + pet("panda-eat", 360, 600, 170) + pet("cat-eat", 560, 590, 160)
          + heart(260, 250, 0.7) + heart(460, 240, 0.6))
    return [p1, p2, p3, p4]


def story_lantern():
    night = night_sky() + grass(430, "#5f7f5a", "#4d6a49")
    p1 = (night + moon(660, 100) + tree(90, 440, 0.6)
          + pet("dino-happy", 330, 570, 220) + lantern(380, 420, 1.0) + note(240, 320, 0.8, "#ffe27a"))
    p2 = (night + branch(640, 330, 1.2)
          + pet("dino-sad", 300, 570, 220) + lantern(350, 420, 1.0, torn=True, lit=False)
          + bang(500, 230) + question(200, 240))
    p3 = (night + moon(680, 90, 34)
          + pet("dino-happy", 230, 570, 200) + lantern(390, 360, 0.9, torn=True, lit=False)
          + pet("bobo-happy", 580, 570, 180) + tape(520, 360, 20)
          + '<rect x="455" y="386" width="40" height="14" rx="3" fill="#f6e2b3" stroke="#8a6a55" stroke-width="2" transform="rotate(-20 475 393)"/>')
    p4 = (night + moon(560, 110, 56)
          + pet("dino-happy", 200, 570, 190) + lantern(240, 420, 0.9)
          + pet("bobo-happy", 420, 580, 160) + pet("cat-happy", 620, 580, 170)
          + heart(330, 330, 0.7) + sparkle(420, 220, 0.7, "#fff3b0"))
    return [p1, p2, p3, p4]


def story_market():
    p1 = (shop_floor() + shelves(220, 430) + shelves(620, 430, 260)
          + cart(470, 590, 0.95) + pet("rabbit-happy", 290, 590, 200) + pet("cat-happy", 640, 590, 180))
    p2 = (shop_floor() + shelves(220, 430) + shelves(620, 430, 260)
          + cart(560, 590, 0.9, items=False) + pet("rabbit-sad", 330, 590, 220) + question(420, 250) + question(170, 220, 0.8))
    p3 = (shop_floor() + shelves(400, 430, 340)
          + pet("rabbit-happy", 400, 590, 210)
          + '<g stroke="#9b8bd6" stroke-width="5" stroke-linecap="round" fill="none"><path d="M300 580 h-40"/><path d="M500 580 h40"/></g>'
          + '<ellipse cx="400" cy="585" rx="90" ry="14" fill="none" stroke="#9b8bd6" stroke-width="4" stroke-dasharray="10 8"/>')
    p4 = (shop_floor() + shelves(150, 430, 220) + checkout(560, 470)
          + milk(520, 362, 0.8)
          + pet("rabbit-happy", 300, 590, 190) + pet("cat-happy", 450, 590, 180)
          + heart(380, 330, 0.8) + sparkle(640, 260, 0.7))
    return [p1, p2, p3, p4]


def story_litter():
    park = sky() + sun(700, 80) + cloud(160, 90, 0.8) + grass(400) + tree(690, 420, 0.7)
    p1 = (park + blanket(380, 470, 380, 80) + plate_of_strawberries(380, 490)
          + pet("dog-happy", 210, 545, 190) + pet("bobo-eat", 540, 545, 170) + note(380, 320))
    p2 = (sky("#d9e6ef", "#f3f7fa") + cloud(160, 90, 0.8) + grass(400) + tree(690, 420, 0.7)
          + wind(60, 160, 1.0) + trash_bits(1, (60, 740, 180, 560))
          + pet("dog-happy", 220, 570, 190) + pet("bobo-happy", 470, 570, 160) + bang(300, 280) + question(540, 300))
    p3 = (park + trash_bits(2, (380, 760, 480, 580)) + trash_can(620, 540)
          + pet("dog-happy", 230, 570, 190) + pet("bobo-happy", 420, 570, 160)
          + '<path d="M470 470 q60 -60 120 -10" fill="none" stroke="#c3b39f" stroke-width="4" stroke-dasharray="8 8"/>'
          + trash_bits(3, (520, 560, 420, 440)))
    p4 = (park + trash_can(640, 540) + flowers([(80, 520, "#ffb3c1"), (360, 580, "#c9b6f2"), (520, 500, "#ffb3c1")])
          + pet("dog-jump", 230, 570, 190) + pet("bobo-jump", 440, 570, 170)
          + sparkle(150, 380) + sparkle(560, 420, 0.8) + sparkle(380, 330, 0.7) + heart(330, 260, 0.8))
    return [p1, p2, p3, p4]


def story_bath():
    yard = sky() + sun(700, 80) + grass(410) + house(650, 440, 0.8)
    p1 = (yard + mud(330, 540, 240) + pet("cat-happy", 330, 560, 210) + mud_spots(330, 560, 210)
          + mud(160, 470, 60))
    p2 = (bathroom_wall() + bathtub(560, 560, 340)[0]
          + pet("cat-jump", 230, 570, 200) + mud_spots(230, 570, 200) + speed(140, 400) + question(400, 220) + bang(360, 230))
    tub, bubbles = bathtub(420, 570, 420)
    p3 = (bathroom_wall() + pet("cat-jump", 420, 430, 190) + tub + bubbles
          + pet("bobo-happy", 110, 580, 150) + rubber_duck(560, 430) + splash(420, 300))
    p4 = (bathroom_wall() + pet("cat-sleepy", 400, 470, 210) + tub + bubbles + rubber_duck(540, 430)
          + heart(560, 240, 0.8) + sparkle(260, 260) + sparkle(560, 320, 0.7) + note(280, 320, 0.8))
    return [p1, p2, p3, p4]


def story_blocks():
    play = room("#eaf0fb", "#e6c9a8", 400) + window(70, 70) + rug(430, 530)
    p1 = (play + tower(470, 540, 6) + pet("panda-happy", 250, 570, 210) + sparkle(560, 230, 0.8))
    p2 = (play + fallen_blocks(470, 560) + pet("panda-sad", 220, 570, 210)
          + pet("dog-jump", 650, 560, 170) + speed(760, 460) + bang(330, 280))
    p3 = (play + tower(420, 540, 3) + block(520, 494, "#ffd877") + block(560, 494, "#a6d4f5")
          + pet("panda-happy", 220, 570, 200) + pet("dog-happy", 620, 570, 180) + heart(420, 300, 0.8))
    p4 = (play + tower(410, 540, 8, 40) + pet("panda-jump", 220, 570, 200) + pet("dog-jump", 620, 570, 180)
          + sparkle(500, 180) + sparkle(330, 220, 0.7) + note(130, 330, 0.8) + note(700, 330, 0.8, "#f08a8a"))
    return [p1, p2, p3, p4]


def story_doctor():
    bedroom = room("#f6ead8", "#e6c9a8", 400) + window(560, 70)
    street_day = sky() + sun(700, 80) + cloud(160, 90, 0.8) + grass(430) + road(470)
    p1 = (bedroom + bed(470, 470, 360) + pet("rabbit-sleepy", 240, 570, 220) + cough(330, 330) + thermometer(400, 480))
    p2 = (street_day + clinic(560, 460, 0.9) + pet("rabbit-sad", 250, 570, 220) + question(330, 240))
    p3 = (street_day + clinic(600, 460, 0.8)
          + pet("rabbit-happy", 250, 570, 190) + pet("panda-happy", 390, 570, 200) + heart(320, 300, 0.8))
    p4 = (bedroom + bed(520, 470, 320) + cup(160, 560) + cup(110, 560, "#a6d4f5")
          + pet("rabbit-jump", 330, 570, 210) + sparkle(250, 300, 0.8) + note(440, 300) + heart(400, 250, 0.7))
    return [p1, p2, p3, p4]


def story_slide():
    park = sky() + sun(700, 80) + cloud(160, 90, 0.8) + grass(400) + tree(720, 420, 0.6)
    p1 = (park + slide(330, 520) + pet("dino-happy", 200, 560, 200) + pet("dog-happy", 600, 560, 170) + note(450, 260))
    p2 = (park + slide(400, 520)
          + pet("dog-sad", 230, 560, 190) + pet("dino-jump", 330, 560, 190) + bang(270, 300) + question(170, 300, 0.8))
    p3 = (park + slide(460, 520) + pointing(370, 270)
          + pet("dog-happy", 410, 560, 170) + pet("dino-happy", 230, 565, 190) + arrow_line(300, 590, 380))
    p4 = (park + slide(250, 520) + pet("dog-happy", 520, 450, 160) + pet("dino-happy", 160, 560, 170)
          + pet("cat-happy", 660, 560, 150) + speed(480, 380) + note(380, 250) + sparkle(640, 320, 0.8))
    return [p1, p2, p3, p4]


STORIES.update({
    "beach": story_beach,
    "balloon": story_balloon,
    "soup": story_soup,
    "tomato": story_tomato,
    "swim": story_swim,
    "teeth": story_teeth,
    "dumpling": story_dumpling,
    "lantern": story_lantern,
    "market": story_market,
    "litter": story_litter,
    "bath": story_bath,
    "blocks": story_blocks,
    "doctor": story_doctor,
    "slide": story_slide,
})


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
