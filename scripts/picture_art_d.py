#!/usr/bin/env python3
"""Draw the pictures for five 看圖說故事 stories (group d).

pic-hike, pic-garbage, pic-toys, pic-fruit, pic-library. Same look and
helpers as story_art.py; this file only adds the props these stories need.

    python3 scripts/picture_art_d.py              # every story here
    python3 scripts/picture_art_d.py pic-toys     # one story
"""
import io
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import story_art  # noqa: E402
from story_art import *  # noqa: E402,F401,F403
from story_art import INK, W, H, ROOT, OUT  # noqa: E402

import cairosvg  # noqa: E402
from PIL import Image  # noqa: E402

# The leopard has no sad face in story_art; add one (points in the 256 px sprite).
story_art.SAD_FACES.setdefault("leopard", {
    "base": "leopard-happy",
    "skin": (254, 243, 222),
    "mouth": (87, 122, 119, 133),
    "frown": (95, 125, 111, 131),
    "brows": [((64, 96), (84, 90)), ((126, 90), (146, 96))],
    "tears": [(76, 117), (135, 117)],
})


# ---------- shared bits ----------

def pavement(y=430, color="#d8c6b0", line="#bfa98f"):
    tiles = "".join(f'<line x1="{x}" y1="{y}" x2="{x - 60}" y2="{H}" stroke="{line}" stroke-width="2"/>' for x in range(100, W + 100, 120))
    return (f'<rect x="0" y="{y}" width="{W}" height="{H - y}" fill="{color}"/>' + tiles +
            f'<line x1="0" y1="{y}" x2="{W}" y2="{y}" stroke="{INK}" stroke-width="3"/>')


def stall(x, y, w=240, h=200, awning=("#ff9aa8", "#ffffff"), counter="#f2c48d", goods="", glow=False):
    """x, y is the middle of the counter's bottom."""
    n = 6
    sw = w / n
    stripes = "".join(f'<path d="M{x - w / 2 + i * sw:.1f} {y - h - 30} h{sw:.1f} v34 q{-sw / 2:.1f} 16 {-sw:.1f} 0 z" '
                      f'fill="{awning[i % 2]}" stroke="{INK}" stroke-width="3"/>' for i in range(n))
    light = (f'<ellipse cx="{x}" cy="{y - h / 2}" rx="{w * 0.7}" ry="{h * 0.7}" fill="#ffe9a8" opacity="0.25"/>' if glow else "")
    return (light +
            f'<rect x="{x - w / 2 + 8}" y="{y - h}" width="12" height="{h}" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x + w / 2 - 20}" y="{y - h}" width="12" height="{h}" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            + stripes + goods +
            f'<rect x="{x - w / 2}" y="{y - 90}" width="{w}" height="90" rx="10" fill="{counter}" stroke="{INK}" stroke-width="4"/>')


def arrow(x1, y1, x2, y2, bend=-60, color="#f08a8a"):
    """A dashed curved arrow, for 'gives to'."""
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2 + bend
    ang = math.atan2(y2 - my, x2 - mx)
    a1 = (x2 - 22 * math.cos(ang - 0.5), y2 - 22 * math.sin(ang - 0.5))
    a2 = (x2 - 22 * math.cos(ang + 0.5), y2 - 22 * math.sin(ang + 0.5))
    return (f'<path d="M{x1} {y1} Q{mx} {my} {x2} {y2}" fill="none" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>'
            f'<path d="M{x1} {y1} Q{mx} {my} {x2} {y2}" fill="none" stroke="{color}" stroke-width="6" stroke-dasharray="14 10" stroke-linecap="round"/>'
            f'<path d="M{a1[0]:.1f} {a1[1]:.1f} L{x2} {y2} L{a2[0]:.1f} {a2[1]:.1f}" fill="none" stroke="{color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>')


def bubble(x, y, w, h, tail_x, tail_y, inner="", thought=False):
    """A speech (or thought) bubble; x, y is its centre."""
    if thought:
        dots = "".join(f'<circle cx="{x + (tail_x - x) * t:.1f}" cy="{y + h / 2 + (tail_y - y - h / 2) * t:.1f}" r="{10 - t * 6:.1f}" '
                       f'fill="#ffffff" stroke="{INK}" stroke-width="3"/>' for t in (0.35, 0.65, 0.92))
        return (dots + f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="{h / 2}" fill="#ffffff" stroke="{INK}" stroke-width="4"/>' + inner)
    return (f'<path d="M{x - 18} {y + h / 2 - 4} L{tail_x} {tail_y} L{x + 18} {y + h / 2 - 4} Z" fill="#ffffff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="28" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - 16}" y="{y + h / 2 - 8}" width="32" height="8" fill="#ffffff"/>' + inner)


def star(x, y, r=30, color="#ffd34d"):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.48
        pts.append(f"{x + math.cos(a) * rr:.1f},{y + math.sin(a) * rr:.1f}")
    return f'<polygon points="{" ".join(pts)}" fill="{color}" stroke="#e0a43a" stroke-width="3" stroke-linejoin="round"/>'


def motion(x, y, n=3, length=50, gap=22, color="#c3b39f"):
    return "".join(f'<line x1="{x}" y1="{y + i * gap}" x2="{x - length + (i % 2) * 14}" y2="{y + i * gap}" '
                   f'stroke="{color}" stroke-width="5" stroke-linecap="round"/>' for i in range(n))


# ---------- pic-hike ----------

CJK = "WenQuanYi Zen Hei, Noto Sans CJK TC, sans-serif"

# Where the dino holds the strawberry in its "-eat" sprite (256 px sprite).
DINO_HOLD = (83, 152)


def saturday(x, y, s=1.0):
    """A calendar page showing 六 (Saturday)."""
    rings = "".join(f'<rect x="{dx - 4}" y="-8" width="8" height="20" rx="4" fill="#b8c4cf" stroke="{INK}" stroke-width="2"/>' for dx in (-22, 22))
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-50" y="0" width="100" height="104" rx="10" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M-50 10 q0 -10 10 -10 h80 q10 0 10 10 v20 h-100 z" fill="#7fb2ea" stroke="{INK}" stroke-width="4"/>'
            + rings + f'<text x="0" y="88" text-anchor="middle" font-family="{CJK}" font-weight="bold" font-size="56" fill="#3f7fcf">六</text>'
            '</g>')


def summit_flag(x, y, s=1.0, color="#f08a8a"):
    """A little flag planted at the top; x, y is the foot of the pole."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3" stroke-linejoin="round">'
            '<line x1="0" y1="0" x2="0" y2="-60" stroke-width="4"/>'
            f'<path d="M0 -60 L40 -48 L0 -36 Z" fill="{color}"/></g>')


def hike_mountain(x, base, h=330, w=640):
    """A big green mountain with a winding trail up to a flag at the top."""
    top = base - h
    return (f'<path d="M{x - w / 2} {base} Q{x - w / 4} {base - h * 0.45} {x - 40} {top + 20} Q{x} {top - 6} {x + 40} {top + 20} '
            f'Q{x + w / 4} {base - h * 0.5} {x + w / 2} {base} Z" fill="#8fcf86" stroke="#6fb06a" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M{x - 40} {top + 20} Q{x} {top - 6} {x + 40} {top + 20} Q{x + 10} {top + 50} {x - 30} {top + 40} Z" fill="#b5e0a8"/>'
            f'<path d="M{x - 60} {base} Q{x + 160} {base - 50} {x + 70} {base - 110} Q{x - 120} {base - 160} {x - 40} {base - 200} '
            f'Q{x + 90} {base - 240} {x + 10} {base - h + 30}" fill="none" stroke="#f3e3c3" stroke-width="12" stroke-linecap="round"/>'
            f'<path d="M{x - 60} {base} Q{x + 160} {base - 50} {x + 70} {base - 110} Q{x - 120} {base - 160} {x - 40} {base - 200} '
            f'Q{x + 90} {base - 240} {x + 10} {base - h + 30}" fill="none" stroke="#c9a77a" stroke-width="3" stroke-dasharray="4 14" stroke-linecap="round"/>'
            + summit_flag(x + 8, top + 26, 0.9))


def round_tree(x, y, s=1.0, color="#7cc47a"):
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3">'
            '<rect x="-8" y="-40" width="16" height="42" fill="#c99a72"/>'
            f'<circle cx="0" cy="-64" r="38" fill="{color}"/><circle cx="-14" cy="-76" r="10" fill="#ffffff" opacity="0.3" stroke="none"/></g>')


def trail_sign(x, y):
    """A wooden sign with an arrow and a little mountain: the way up."""
    return (f'<g transform="translate({x},{y})" stroke="{INK}" stroke-width="3" stroke-linejoin="round">'
            '<rect x="-7" y="-120" width="14" height="122" fill="#c99a72"/>'
            '<path d="M-60 -142 H40 L66 -114 L40 -86 H-60 Z" fill="#e8c08f"/>'
            '<path d="M-44 -96 L-16 -132 L2 -110 L14 -124 L36 -96 Z" fill="#8fcf86"/></g>')


def slope_path():
    """A long path winding up a steep hill, from the bottom right to far up on the left."""
    d = "M760 600 Q560 560 620 500 Q700 440 480 420 Q260 400 380 340 Q480 290 300 270 Q160 255 220 220"
    return (f'<path d="M-20 600 L-20 160 Q200 120 420 190 Q640 250 820 300 V600 Z" fill="#a9d89a" stroke="#86bd78" stroke-width="4"/>'
            f'<path d="{d}" fill="none" stroke="#f3e3c3" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="#c9a77a" stroke-width="4" stroke-dasharray="4 18" stroke-linecap="round"/>')


def sweat(x, y, s=1.0):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0 0 q-10 16 0 24 q10 -8 0 -24 z" '
            'fill="#bfe6ff" stroke="#6fb2dc" stroke-width="2.5"/>')


def heavy_steps(x, y):
    """Little puffs of dust: tired, heavy steps."""
    return "".join(f'<circle cx="{x + dx}" cy="{y + dy}" r="{r}" fill="#e6d6bd" stroke="#c9b08f" stroke-width="2"/>'
                   for dx, dy, r in [(0, 0, 10), (18, -6, 7), (-16, -4, 6)])


def water_bottle(cx, cy, k=1.0, angle=-35):
    """A water bottle; cx, cy is the middle of its body."""
    return (f'<g transform="translate({cx},{cy}) rotate({angle}) scale({k * 1.6})" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round">'
            '<rect x="-12" y="-26" width="24" height="46" rx="8" fill="#a6dcf2"/>'
            '<rect x="-12" y="-4" width="24" height="24" rx="6" fill="#6fc3e6" stroke="none"/>'
            '<rect x="-12" y="-26" width="24" height="46" rx="8" fill="none"/>'
            '<rect x="-7" y="-38" width="14" height="13" rx="3" fill="#7fb2ea"/>'
            '<rect x="-6" y="-12" width="5" height="18" rx="2" fill="#ffffff" opacity="0.7" stroke="none"/></g>')


def drinking_dino(x, y, size, flip=False):
    """The dino with a water bottle in its paws, drinking."""
    sx, sy = DINO_HOLD
    k = size / 256
    cx = x + size / 2 - sx * k if flip else x - size / 2 + sx * k
    cy = y - size * 0.95 + sy * k
    return pet("dino-eat", x, y, size, flip) + water_bottle(cx, cy + 10 * k, k * 1.25, -6 if flip else 6)


def mini_peak(x, y, s=1.0):
    """A small mountain with a flag and a short dashed path: 'the top is right there'."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-70 30 L-10 -40 L10 -30 L70 30 Z" fill="#8fcf86" stroke="#6fb06a" stroke-width="3" stroke-linejoin="round"/>'
            + summit_flag(-6, -36, 0.6) +
            '<path d="M40 30 Q10 10 20 -4 Q30 -16 0 -28" fill="none" stroke="#c9a77a" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round"/>'
            '<circle cx="40" cy="26" r="6" fill="#f08a8a" stroke="#8a6a55" stroke-width="2"/></g>')


def sea_of_clouds(y):
    """Soft white clouds filling the valleys below the top."""
    bumps = "".join(f'<circle cx="{x}" cy="{y + (x // 100 % 2) * 12}" r="{46 + (x // 70 % 3) * 8}" />' for x in range(-20, W + 60, 70))
    return (f'<g fill="#ffffff" stroke="#d6e6f2" stroke-width="3">{bumps}</g>'
            f'<rect x="0" y="{y + 10}" width="{W}" height="{H - y}" fill="#ffffff"/>'
            + "".join(f'<path d="M{x} {y + 70} q30 -14 60 0" fill="none" stroke="#d6e6f2" stroke-width="4" stroke-linecap="round"/>'
                      for x in (80, 300, 520, 700)))


def far_peaks(y):
    """Faraway mountain tops sticking out of the clouds."""
    return (f'<path d="M20 {y} L130 {y - 140} L240 {y} Z" fill="#c4cfee" stroke="#9fadd6" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M130 {y - 140} L104 {y - 104} L120 {y - 110} L132 {y - 96} L148 {y - 112} L156 {y - 106} Z" fill="#ffffff"/>'
            f'<path d="M520 {y} L640 {y - 190} L770 {y} Z" fill="#b9c4e8" stroke="#9fadd6" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M640 {y - 190} L612 {y - 150} L630 {y - 156} L644 {y - 140} L660 {y - 158} L668 {y - 150} Z" fill="#ffffff"/>'
            f'<path d="M330 {y} L410 {y - 90} L490 {y} Z" fill="#cfd8f2" stroke="#9fadd6" stroke-width="3" stroke-linejoin="round"/>')


def summit_rock(y=460):
    """The rocky top the friends stand on, at the bottom of the picture."""
    return (f'<path d="M-20 {H} L-20 {y + 90} Q160 {y + 30} 330 {y - 10} Q400 {y - 30} 470 {y - 10} Q640 {y + 30} 820 {y + 90} L820 {H} Z" '
            f'fill="#c9bba6" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M-20 {y + 110} Q160 {y + 60} 330 {y + 26} Q400 {y + 10} 470 {y + 26} Q640 {y + 60} 820 {y + 110} L820 {H} L-20 {H} Z" fill="#a9d89a" stroke="#86bd78" stroke-width="3"/>'
            f'<path d="M220 {y + 40} l20 -10 M600 {y + 36} l-18 -10" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')


def story_hike():
    sunny = sky("#a9dcf8", "#eaf7ff") + sun(110, 160, 44) + cloud(320, 70, 0.6) + cloud(640, 60, 0.7)
    # 1: Saturday: leopard and little dino set off to climb a mountain
    p1 = (sunny + saturday(720, 110, 0.9) + hike_mountain(420, 430, 300, 700) + grass(420)
          + round_tree(80, 470, 1.0) + round_tree(740, 480, 0.9, "#8fcf86") + trail_sign(560, 520)
          + pet("leopard-jump", 250, 580, 210) + pet("dino-jump", 410, 590, 180)
          + note(330, 320, 0.8) + note(150, 350, 0.7, "#f08a8a") + sparkle(480, 360, 0.8))
    # 2: the path is so long; the dino is tired and wants to go home
    p2 = (sky("#a9dcf8", "#eaf7ff") + sun(430, 70, 36) + slope_path()
          + round_tree(80, 300, 0.7) + round_tree(560, 300, 0.6, "#8fcf86") + round_tree(720, 380, 0.8)
          + pet("leopard-happy", 300, 300, 90, True)
          + pet("dino-sad", 560, 585, 200)
          + sweat(468, 400) + sweat(652, 396, 0.8) + sweat(450, 446, 0.7) + heavy_steps(660, 592)
          + bubble(660, 160, 210, 140, 610, 385, house(660, 226, 0.42), thought=True))
    # 3: the leopard gives the dino water: "just a little more and we're there"
    p3 = (sky("#a9dcf8", "#eaf7ff") + sun(720, 90, 40) + cloud(470, 70, 0.6)
          + hike_mountain(560, 430, 260, 560) + grass(420)
          + round_tree(80, 470, 0.9)
          + pet("leopard-happy", 230, 585, 210) + drinking_dino(530, 590, 190, True)
          + arrow(300, 400, 520, 470, -80)
          + bubble(230, 190, 240, 160, 230, 330, mini_peak(230, 192, 1.2))
          + sweat(630, 420, 0.7))
    # 4: at the top: a beautiful view of clouds and faraway mountains
    p4 = (sky("#9fd8f5", "#fff3dc") + sun(400, 140, 50) + far_peaks(330) + sea_of_clouds(330)
          + summit_rock(470) + summit_flag(400, 462, 1.2)
          + pet("leopard-jump", 240, 590, 200) + pet("dino-jump", 560, 595, 180)
          + sparkle(160, 230) + sparkle(640, 250, 0.9) + sparkle(300, 90, 0.7) + sparkle(520, 80, 0.8)
          + heart(110, 330, 0.8) + heart(690, 330, 0.8) + note(400, 330, 0.8))
    return [p1, p2, p3, p4]


# ---------- pic-garbage ----------

def garbage_truck(x, y, s=1.0, flip=False, notes=True):
    """Taiwan's yellow garbage truck; x, y is the middle of the ground line.
    Faces right (cab on the right, open back on the left) unless flip."""
    f = -1 if flip else 1
    music = ""
    if notes:
        music = note(50, -250, 0.9) + note(100, -280, 0.8, "#f08a8a") + note(150, -240, 0.8, "#6fb2dc")
    body = (f'<g transform="translate({x},{y}) scale({s * f},{s})">'
            # box
            f'<rect x="-170" y="-200" width="230" height="150" rx="16" fill="#ffd34d" stroke="{INK}" stroke-width="5"/>'
            f'<rect x="-170" y="-140" width="230" height="16" fill="#7cc576"/>'
            f'<rect x="-170" y="-200" width="230" height="150" rx="16" fill="none" stroke="{INK}" stroke-width="5"/>'
            # open back (hopper)
            f'<path d="M-170 -150 L-215 -110 L-215 -50 L-170 -50 Z" fill="#ffd34d" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
            f'<path d="M-176 -140 L-206 -112 L-206 -76 L-176 -76 Z" fill="#5a4c52" stroke="{INK}" stroke-width="3"/>'
            # cab
            f'<path d="M60 -170 H120 Q150 -170 160 -130 L172 -96 V-50 H60 Z" fill="#ffd34d" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
            f'<path d="M76 -156 H118 Q136 -156 144 -128 L150 -110 H76 Z" fill="#cfe9fb" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<circle cx="166" cy="-78" r="7" fill="#fff6c7" stroke="{INK}" stroke-width="2"/>'
            # speaker on the roof
            f'<path d="M84 -170 V-186 L104 -200 V-170 Z" fill="#a6d4f5" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            # base and wheels
            f'<rect x="-216" y="-56" width="392" height="18" rx="8" fill="#9a8a7a" stroke="{INK}" stroke-width="3"/>'
            + "".join(f'<circle cx="{wx}" cy="-30" r="30" fill="#5a4c52" stroke="{INK}" stroke-width="4"/>'
                      f'<circle cx="{wx}" cy="-30" r="11" fill="#d9d2c8" stroke="{INK}" stroke-width="2"/>' for wx in (-120, 110))
            + '</g>')
    if notes:
        body += f'<g transform="translate({x},{y}) scale({s})">{music}</g>'
    return body


def trash_bag(x, y, s=1.0, angle=0, color="#9fd3f5"):
    """x, y is the bottom middle of a tied bag."""
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<path d="M-44 -6 Q-56 -60 -26 -84 L-10 -92 L10 -92 L26 -84 Q56 -60 44 -6 Q0 8 -44 -6 Z" fill="{color}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M-10 -92 L-26 -118 Q-12 -110 -2 -100 Q8 -112 24 -118 L10 -92 Z" fill="{color}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M-26 -70 q4 24 -8 50 M18 -74 q10 20 6 40" fill="none" stroke="#6fb2dc" stroke-width="3" stroke-linecap="round"/>'
            '</g>')


KERB = 482


def street_bg():
    """Houses, the far pavement and the road. The near pavement (near_pavement) goes over the truck's wheels."""
    houses = (house(110, 380, 0.75, "#ffe3c2") + house(300, 380, 0.65, "#e8f0ff"))
    return (sky() + cloud(560, 90, 0.8) + sun(720, 80, 36) + houses
            + '<rect x="0" y="380" width="800" height="26" fill="#e9e1d4" stroke="#cdbb9f" stroke-width="3"/>'
            + f'<rect x="0" y="406" width="800" height="{KERB - 406}" fill="#b9b3ad"/>'
            + "".join(f'<rect x="{x}" y="440" width="60" height="9" rx="4" fill="#f6f2ea"/>' for x in range(20, 800, 110)))


def near_pavement():
    """The pavement in front, where the friends walk: light tiles and a kerb, so it cannot be taken for the road."""
    lines = "".join(f'<path d="M{x} {KERB + 16} L{x - 34} 600" stroke="#dcc39a" stroke-width="3"/>' for x in range(60, 900, 92))
    return (f'<rect x="0" y="{KERB}" width="800" height="{H - KERB}" fill="#f6e6c8"/>' + lines
            + f'<path d="M0 548 H800" stroke="#dcc39a" stroke-width="3"/>'
            + f'<rect x="-4" y="{KERB - 4}" width="808" height="18" fill="#fffaf0" stroke="{INK}" stroke-width="3"/>')


def crossing():
    return f'<rect x="440" y="409" width="196" height="{KERB - 411}" fill="#b9b3ad"/>' + "".join(f'<path d="M{x} 408 h22 l8 {KERB - 410} h-26 Z" fill="#f6f2ea"/>' for x in range(452, 620, 42))


def street_sign(x, y):
    return (f'<rect x="{x - 5}" y="{y - 210}" width="10" height="210" fill="#9a8a7a" stroke="{INK}" stroke-width="2"/>'
            f'<circle cx="{x}" cy="{y - 220}" r="30" fill="#a6d4f5" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M{x - 14} {y - 220} H{x + 12} M{x + 4} {y - 230} L{x + 14} {y - 220} L{x + 4} {y - 210}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')


def story_garbage():
    inside = (room("#f3ead9", "#e3c7a6", 440) + window(470, 120)
              + garbage_truck(560, 210, 0.22, notes=False)
              + note(620, 120, 0.8, "#f08a8a"))
    p1 = (inside + '<rect x="474" y="124" width="122" height="102" fill="none"/>'
          + note(420, 200, 1.0) + note(360, 150, 0.9, "#f08a8a") + note(300, 230, 0.9, "#6fb2dc")
          + pet("dog-jump", 260, 580, 230) + trash_bag(430, 560, 1.15)
          + bang(160, 300))
    # The dog is on the pavement in all of them, and the truck stands still when he gets there.
    p2 = (street_bg() + crossing()
          + garbage_truck(725, 462, 0.42) + motion(618, 392, 3, 56, 20)
          + near_pavement() + street_sign(400, 512)
          + pet("dog-sad", 200, 592, 230) + trash_bag(325, 588, 0.9)
          + question(250, 150, 1.0) + question(140, 170, 0.8))
    p3 = (street_bg()
          + garbage_truck(570, 489, 0.9, notes=True)
          + near_pavement()
          + motion(84, 500, 4, 62, 24) + dust(66, 590)
          + pet("dog-jump", 200, 594, 215) + trash_bag(296, 574, 0.75, -20))
    p4 = (street_bg()
          + garbage_truck(570, 489, 0.9, notes=True)
          + near_pavement()
          + '<path d="M292 440 Q312 296 352 358" fill="none" stroke="#c3b39f" stroke-width="5" stroke-dasharray="10 10" stroke-linecap="round"/>'
          + trash_bag(384, 404, 0.55, 30)
          + pet("dog-happy", 190, 594, 230)
          + star(200, 190, 40) + sparkle(130, 220) + sparkle(270, 170, 0.9) + sparkle(250, 250, 0.7))
    return [p1, p2, p3, p4]


# ---------- pic-toys ----------

def block(x, y, s=1.0, angle=0, color="#a6d4f5", mark="#ffffff"):
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<rect x="-26" y="-26" width="52" height="52" rx="6" fill="{color}" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="0" cy="0" r="10" fill="{mark}" stroke="{INK}" stroke-width="2"/></g>')


def ball(x, y, r=30):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ff9aa8" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M{x - r} {y} Q{x} {y - r * 0.6} {x + r} {y} M{x - r * 0.7} {y + r * 0.7} Q{x} {y + r * 0.2} {x + r * 0.7} {y + r * 0.7}" fill="none" stroke="#ffffff" stroke-width="5"/>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{INK}" stroke-width="3"/>')


def toy_car(x, y, s=1.0, angle=0, color="#f2646e"):
    """x, y is the middle of the car's bottom."""
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<path d="M-60 -14 V-36 Q-60 -44 -50 -44 H-34 L-18 -70 H22 L40 -44 H54 Q62 -44 62 -34 V-14 Z" fill="{color}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M-26 -46 L-14 -62 H-2 V-46 Z M6 -46 V-62 H18 L30 -46 Z" fill="#cfe9fb" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
            f'<circle cx="-32" cy="-12" r="14" fill="#5a4c52" stroke="{INK}" stroke-width="3"/><circle cx="-32" cy="-12" r="5" fill="#d9d2c8"/>'
            f'<circle cx="34" cy="-12" r="14" fill="#5a4c52" stroke="{INK}" stroke-width="3"/><circle cx="34" cy="-12" r="5" fill="#d9d2c8"/>'
            f'<circle cx="56" cy="-32" r="4" fill="#fff6c7"/></g>')


def toy_box(x, y, w=200, h=120, full=False, lid_open=True, extra=""):
    """x, y is the middle of the box's bottom."""
    inside = ""
    if full:
        inside = (ball(x - 50, y - h - 6, 28) + block(x + 10, y - h - 10, 0.9, 12, "#ffd877")
                  + teddy(x + 62, y - h - 14, 0.8) + block(x - 10, y - h + 4, 0.8, -8, "#b5e8a8"))
    lid = ""
    if lid_open:
        lid = (f'<path d="M{x - w / 2} {y - h} L{x - w / 2 - 20} {y - h - 70} L{x + w / 2 - 20} {y - h - 70} L{x + w / 2} {y - h} Z" '
               f'fill="#f2a07b" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>')
    return (lid + f'<rect x="{x - w / 2 + 6}" y="{y - h - 4}" width="{w - 12}" height="16" fill="#7a5a48"/>' + inside + extra +
            f'<rect x="{x - w / 2}" y="{y - h}" width="{w}" height="{h}" rx="12" fill="#f6b48f" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - w / 2 + 16}" y="{y - h + 18}" width="{w - 32}" height="{h - 36}" rx="10" fill="none" stroke="#e08f6a" stroke-width="3"/>'
            + star(x, y - h / 2, 22, "#ffd877"))


def scattered(level=2):
    """Toys on the floor; level 2 = a big mess, 1 = a few left, 0 = none."""
    items = [
        block(90, 470, 1.0, 20, "#a6d4f5"), block(150, 530, 0.9, -15, "#ffd877"), block(690, 560, 1.0, 35, "#b5e8a8"),
        ball(620, 480, 30), teddy(730, 470, 0.9),
        f'<g transform="rotate(-70 120 560)">{teddy(120, 560, 0.85)}</g>',
        block(520, 570, 0.8, -30, "#ff9aa8"), block(380, 480, 0.8, 10, "#c9b6f2"),
        f'<rect x="250" y="540" width="70" height="14" rx="6" fill="#ffd877" stroke="{INK}" stroke-width="2" transform="rotate(-25 285 547)"/>',
        f'<rect x="440" y="455" width="60" height="12" rx="5" fill="#7cc576" stroke="{INK}" stroke-width="2" transform="rotate(30 470 461)"/>',
        ball(300, 450, 18),
    ]
    if level == 2:
        return "".join(items)
    if level == 1:
        return "".join(items[i] for i in (2, 4, 8))
    return ""


def kids_room():
    return (room("#e9f1e4", "#e6c9a8", 400) + window(330, 90)
            + '<ellipse cx="400" cy="510" rx="330" ry="70" fill="#ffd9d0" opacity="0.6"/>'
            + f'<rect x="640" y="150" width="110" height="14" rx="5" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            + f'<rect x="652" y="108" width="20" height="42" fill="#a6d4f5" stroke="{INK}" stroke-width="2"/>'
            + f'<rect x="674" y="114" width="20" height="36" fill="#ffd877" stroke="{INK}" stroke-width="2"/>')


def story_toys():
    p1 = (kids_room() + toy_box(170, 400, 180, 110, full=False)
          + scattered(2)
          + block(560, 420, 0.7, 40, "#ffd877") + ball(220, 590, 22) + block(330, 590, 0.75, 25, "#a6d4f5")
          + f'<g transform="rotate(150 430 540)">{teddy(430, 540, 0.7)}</g>')
    car_think = toy_car(560, 230, 0.9) + question(630, 150, 0.7)
    p2 = (kids_room() + toy_box(130, 400, 160, 100, full=False)
          + scattered(2)
          + bubble(580, 190, 220, 130, 450, 330, car_think, thought=True)
          + pet("panda-sad", 360, 560, 250))
    p3 = (kids_room() + scattered(1)
          + toy_box(400, 520, 200, 110, full=False)
          + '<g fill="none" stroke="#c3b39f" stroke-width="4" stroke-dasharray="8 8" stroke-linecap="round">'
            '<path d="M230 360 Q300 300 360 380"/><path d="M590 360 Q500 300 440 380"/></g>'
          + block(360, 380, 0.7, 15, "#ffd877") + ball(445, 378, 20)
          + pet("rabbit-jump", 170, 580, 220) + pet("panda-happy", 640, 580, 220)
          + bubble(190, 140, 200, 120, 180, 270,
                   f'<g transform="translate(160,192) scale(0.42)">{toy_box(0, 0, 200, 110)}</g>'
                   + block(130, 112, 0.42, 10, "#ffd877") + ball(165, 104, 11)
                   + '<path d="M210 100 v40 m-10 -12 l10 12 l10 -12" fill="none" stroke="#f08a8a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
                   + heart(250, 100, 0.6)))
    p4 = (kids_room()
          + toy_box(400, 560, 220, 120, full=True, extra=toy_car(405, 462, 1.15))
          + sparkle(310, 330) + sparkle(510, 320) + sparkle(420, 260, 0.8)
          + pet("panda-jump", 640, 580, 220) + pet("rabbit-happy", 160, 585, 200)
          + heart(560, 300, 0.8) + note(240, 300, 0.8))
    return [p1, p2, p3, p4]


# ---------- pic-fruit ----------

def apple(x, y, r=18, color="#e8505b"):
    return (f'<path d="M{x} {y - r * 0.7:.1f} C{x - r * 1.3:.1f} {y - r * 1.3:.1f} {x - r * 1.3:.1f} {y + r * 0.9:.1f} {x} {y + r:.1f} '
            f'C{x + r * 1.3:.1f} {y + r * 0.9:.1f} {x + r * 1.3:.1f} {y - r * 1.3:.1f} {x} {y - r * 0.7:.1f} Z" fill="{color}" stroke="{INK}" stroke-width="2.5"/>'
            f'<path d="M{x} {y - r * 0.7:.1f} q2 {-r * 0.5:.1f} {r * 0.3:.1f} {-r * 0.7:.1f}" stroke="#8a6a55" stroke-width="3" fill="none" stroke-linecap="round"/>'
            f'<path d="M{x + 2} {y - r * 0.9:.1f} q{r * 0.6:.1f} {-r * 0.4:.1f} {r * 0.8:.1f} 0 q{-r * 0.4:.1f} {r * 0.3:.1f} {-r * 0.8:.1f} 0 z" fill="#7cc576"/>'
            f'<ellipse cx="{x - r * 0.4:.1f}" cy="{y - r * 0.2:.1f}" rx="{r * 0.18:.1f}" ry="{r * 0.3:.1f}" fill="#ffffff" opacity="0.6"/>')


def orange(x, y, r=16):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffb347" stroke="{INK}" stroke-width="2.5"/>'
            f'<circle cx="{x}" cy="{y - r + 3}" r="3" fill="#7cc576"/>')


def banana(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><path d="M-30 -10 Q0 26 34 -12 Q0 8 -30 -10 Z" fill="#ffe066" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
            f'<path d="M-24 -2 Q2 30 34 -2 Q2 18 -24 -2 Z" fill="#ffd34d" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/></g>')


def crate(x, y, w=90, fruit="apple"):
    """x, y is the middle of the crate's top edge; fruit is heaped on it."""
    heap = ""
    if fruit == "apple":
        heap = "".join(apple(x + dx, y + dy, 15) for dx, dy in [(-28, -6), (0, -8), (28, -6), (-14, -26), (14, -26)])
    elif fruit == "orange":
        heap = "".join(orange(x + dx, y + dy, 14) for dx, dy in [(-28, -8), (0, -10), (28, -8), (-14, -28), (14, -28)])
    elif fruit == "banana":
        heap = banana(x - 10, y - 12, 0.9) + banana(x + 12, y - 22, 0.9)
    elif fruit == "grape":
        heap = "".join(f'<circle cx="{x + dx}" cy="{y + dy}" r="8" fill="#b18bd6" stroke="{INK}" stroke-width="2"/>'
                       for dx, dy in [(-12, -8), (0, -8), (12, -8), (-6, -20), (6, -20), (0, -32), (-24, -8), (24, -8)])
    return (heap + f'<rect x="{x - w / 2}" y="{y}" width="{w}" height="40" rx="4" fill="#e9b98d" stroke="{INK}" stroke-width="3"/>'
            f'<line x1="{x - w / 2}" y1="{y + 20}" x2="{x + w / 2}" y2="{y + 20}" stroke="{INK}" stroke-width="2"/>')


def fruit_stall(x, y, big_apples=False):
    if big_apples:
        goods = "".join(apple(x + dx, y - 116 + dy, 24) for dx, dy in
                        [(-90, 0), (-42, -2), (6, -2), (54, 0), (-66, -40), (-18, -42), (30, -40), (-42, -80), (6, -80)])
        goods += crate(x + 110, y - 132, 70, "orange")
    else:
        goods = (crate(x - 85, y - 132, 72, "apple") + crate(x - 5, y - 132, 72, "banana")
                 + crate(x + 75, y - 132, 72, "orange"))
    return stall(x, y, 280, 230, ("#7cc576", "#ffffff"), "#f2c48d", goods)


def shopping_bag(x, y, s=1.0, apples=0, torn=False, angle=0):
    """x, y is the bottom middle of a cloth bag."""
    heap = ""
    if apples:
        pos = [(-22, -84), (8, -88), (30, -80), (-6, -104), (20, -106)][:apples]
        heap = "".join(apple(dx, dy, 20) for dx, dy in pos)
    body = ('M-48 -80 L-40 0 H40 L48 -80 Z' if not torn else 'M-48 -80 L-42 -10 L-26 -2 L-30 -20 L-14 -6 L-4 -22 L8 -4 H40 L48 -80 Z')
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<path d="M-30 -80 Q-30 -130 0 -130 Q30 -130 30 -80" fill="none" stroke="{INK}" stroke-width="5"/>'
            + heap +
            f'<path d="{body}" fill="#fff3d6" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M-44 -64 H44" stroke="#f2a07b" stroke-width="6"/>'
            + '</g>')


def morning_sky():
    return sky("#ffe6c4", "#eef8ff")


def story_fruit():
    street = morning_sky() + sun(110, 110, 40) + cloud(420, 80, 0.7) + pavement(440, "#e8dccb", "#d3c3ad")
    veg = "".join(f'<circle cx="{760 + dx}" cy="{338 + dy}" r="16" fill="#b5e8a8" stroke="{INK}" stroke-width="2.5"/>'
                  for dx, dy in [(-50, 0), (-18, -4), (14, 0), (-34, -22), (-2, -24)])
    p1 = (street + stall(770, 470, 220, 230, ("#a6d4f5", "#ffffff"), "#f2c48d", veg) + fruit_stall(500, 470)
          + pet("rabbit-happy", 170, 580, 200) + pet("bobo-jump", 340, 585, 180)
          + shopping_bag(255, 585, 0.7)
          + motion(90, 500, 3, 40, 20) + note(260, 330, 0.8))
    p2 = (street + fruit_stall(560, 470, big_apples=True)
          + pet("bobo-happy", 690, 590, 160)
          + pet("rabbit-happy", 170, 585, 220)
          + shopping_bag(320, 590, 1.05, apples=5)
          + sparkle(260, 400) + sparkle(380, 360, 0.8) + heart(110, 330, 0.7))
    road_home = (morning_sky() + sun(700, 80, 34) + cloud(250, 90, 0.7) + grass(400)
                 + road(460) + house(660, 420, 0.8) + tree(90, 410, 0.5))
    rolling = "".join(apple(x, y, 18) for x, y in [(400, 540), (470, 575), (540, 520), (610, 565), (330, 585), (700, 530)])
    p3 = (road_home + shopping_bag(320, 575, 1.15, apples=2, torn=True, angle=-12)
          + rolling + motion(514, 512, 2, 36, 14) + motion(584, 557, 2, 36, 14) + motion(674, 522, 2, 36, 14) + motion(444, 568, 2, 30, 14)
          + pet("rabbit-sad", 150, 590, 230) + bang(250, 300)
          + pet("bobo-happy", 560, 430, 120) + question(600, 260, 0.7))
    kitchen = (room("#fff4e2", "#e6c9a8", 430) + window(90, 90)
               + f'<rect x="380" y="340" width="380" height="24" rx="8" fill="#e9b98d" stroke="{INK}" stroke-width="3"/>'
               + f'<rect x="392" y="364" width="356" height="66" fill="#f6dcc0" stroke="{INK}" stroke-width="3"/>')
    blender = (f'<path d="M520 340 L506 330 L510 316 L586 316 L590 330 L576 340 Z" fill="#9fc9b8" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
               f'<path d="M508 316 L496 190 H600 L588 316 Z" fill="#eaf6ff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
               f'<path d="M506 300 L499 230 H597 L590 300 Z" fill="#f5a0a8"/>'
               f'<path d="M508 316 L496 190 H600 L588 316 Z" fill="none" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
               f'<rect x="490" y="176" width="116" height="18" rx="6" fill="#9fc9b8" stroke="{INK}" stroke-width="3"/>'
               f'<circle cx="548" cy="330" r="5" fill="#ffffff"/>')
    cups = "".join(f'<path d="M{cx - 20} 290 L{cx - 16} 340 H{cx + 16} L{cx + 20} 290 Z" fill="#eaf6ff" stroke="{INK}" stroke-width="3"/>'
                   f'<path d="M{cx - 18} 304 L{cx - 15} 338 H{cx + 15} L{cx + 18} 304 Z" fill="#f5a0a8"/>'
                   f'<path d="M{cx + 6} 290 L{cx + 16} 266" stroke="#7cc576" stroke-width="4" stroke-linecap="round"/>'
                   for cx in (650, 700))
    basket = ("".join(apple(440 + dx, 300 + dy, 16) for dx, dy in [(-24, 0), (0, -4), (24, 0), (-12, -20), (12, -20)])
              + f'<path d="M398 300 H482 L472 340 H408 Z" fill="#e0b070" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
              + f'<path d="M402 314 H478 M405 326 H475" stroke="#b98a52" stroke-width="2"/>')
    p4 = (kitchen + blender + cups + basket
          + pet("dog-happy", 140, 590, 220) + pet("rabbit-jump", 470, 590, 190) + pet("bobo-happy", 650, 595, 170)
          + "".join(apple(300 + dx, 530 + dy, 22) for dx, dy in [(-36, 0), (0, -4), (36, 0), (-18, -28), (18, -28), (0, -52)])
          + f'<path d="M236 530 H364 L350 590 H250 Z" fill="#e0b070" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
          + f'<path d="M242 550 H358 M246 570 H354" stroke="#b98a52" stroke-width="3"/>'
          + heart(300, 420, 0.8) + sparkle(620, 180) + note(740, 200, 0.8))
    return [p1, p2, p3, p4]


# ---------- pic-library ----------

def book(x, y, s=1.0, color="#a6d4f5", open_=True, angle=0):
    if open_:
        return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
                f'<path d="M0 -6 Q-30 -20 -62 -12 V30 Q-30 22 0 34 Q30 22 62 30 V-12 Q30 -20 0 -6 Z" fill="{color}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
                f'<path d="M0 -10 Q-28 -24 -56 -18 V24 Q-28 16 0 28 Q28 16 56 24 V-18 Q28 -24 0 -10 Z" fill="#ffffff" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
                f'<path d="M0 -10 V28" stroke="{INK}" stroke-width="2.5"/>'
                f'<path d="M-46 -6 H-12 M-46 4 H-12 M-46 14 H-20 M12 -6 H46 M12 4 H46" stroke="#cbbfb3" stroke-width="3" stroke-linecap="round"/></g>')
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<rect x="-50" y="-12" width="100" height="24" rx="4" fill="{color}" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="-44" y="-6" width="88" height="12" fill="#ffffff" stroke="{INK}" stroke-width="2"/></g>')


def bookshelf(x, y, w=300, h=300):
    """x, y is the top left."""
    colors = ["#ff9aa8", "#a6d4f5", "#ffd877", "#b5e8a8", "#c9b6f2", "#f2a07b"]
    rows = 3
    rh = h / rows
    out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#c99a72" stroke="{INK}" stroke-width="4"/>'
    for r in range(rows):
        ry = y + r * rh
        out += f'<rect x="{x + 10}" y="{ry + 10}" width="{w - 20}" height="{rh - 16}" fill="#8f6a52"/>'
        bx = x + 14
        i = r * 2
        while bx < x + w - 34:
            bw = 18 + (i * 7) % 12
            bh = rh - 22 - (i * 5) % 18
            out += f'<rect x="{bx}" y="{ry + rh - 6 - bh}" width="{bw}" height="{bh}" rx="3" fill="{colors[i % 6]}" stroke="{INK}" stroke-width="2"/>'
            bx += bw + 3
            i += 1
        out += f'<rect x="{x}" y="{ry + rh - 8}" width="{w}" height="10" fill="#c99a72" stroke="{INK}" stroke-width="2"/>'
    return out


def quiet_sign(x, y, s=1.0):
    """A poster: a mouth with a finger over it (be quiet)."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-50" y="-50" width="100" height="100" rx="14" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            + shh_face(0, -8, 0.72) + '</g>')


def shh_face(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<circle cx="0" cy="0" r="44" fill="#ffe3c2" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-24 -12 q8 -8 16 0 M8 -12 q8 -8 16 0" fill="none" stroke="#5a4436" stroke-width="4" stroke-linecap="round"/>'
            f'<circle cx="-2" cy="20" r="7" fill="#e57a89" stroke="#5a4436" stroke-width="3"/>'
            # the 'shh' sign: index finger straight up over the lips, curled fingers below
            f'<rect x="-6" y="-2" width="13" height="48" rx="6.5" fill="#ffd2a8" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-2 3 h6" stroke="#e8b991" stroke-width="3" stroke-linecap="round"/>'
            f'<path d="M-10 40 Q-12 64 10 66 Q30 66 32 50 Q32 38 20 38 H6" fill="#ffd2a8" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M8 46 H26 M9 54 H27 M12 61 H24" stroke="{INK}" stroke-width="2" stroke-linecap="round"/>'
            f'<path d="M-30 14 q-8 6 0 12 M-40 10 q-10 10 0 20" fill="none" stroke="#9fc4dc" stroke-width="3" stroke-linecap="round"/></g>')


def library_room():
    return (room("#f1e9f7", "#e2cdb0", 420) + bookshelf(30, 100, 220, 300) + bookshelf(560, 100, 220, 300)
            + window(335, 80) + quiet_sign(400, 280, 0.8))


def reading_table(y=470):
    return (f'<rect x="120" y="{y}" width="560" height="26" rx="10" fill="#e9b98d" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="150" y="{y + 26}" width="18" height="{H - y - 26}" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="632" y="{y + 26}" width="18" height="{H - y - 26}" fill="#c99a72" stroke="{INK}" stroke-width="3"/>')


def laugh(x, y):
    return ('<g fill="none" stroke="#f3a24b" stroke-width="6" stroke-linecap="round">'
            f'<path d="M{x} {y} l-26 -22 M{x + 14} {y - 20} l-8 -32 M{x + 40} {y - 22} l10 -30 M{x + 56} {y} l28 -18"/></g>')


def nod(x, y):
    """Two small down-curving arrows beside a head that bows (a nod); x, y is the top of the head."""
    arc = (f'M{x - 74} {y + 6} q-18 22 -4 46 M{x - 84} {y + 40} l6 12 l10 -8 '
           f'M{x + 74} {y + 6} q18 22 4 46 M{x + 84} {y + 40} l-6 12 l-10 -8')
    return (f'<path d="{arc}" fill="none" stroke="#ffffff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{arc}" fill="none" stroke="#9b8bd6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')


def check(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><circle cx="0" cy="0" r="22" fill="#b5e8a8" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-11 0 l8 9 l14 -16" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>')


def story_library():
    outside = sky("#fbe3c6", "#fff6e8") + sun(690, 160, 38) + cloud(130, 80, 0.7) + grass(450)
    building = (f'<rect x="300" y="200" width="420" height="250" fill="#f6efe2" stroke="{INK}" stroke-width="4"/>'
                f'<path d="M280 204 L510 100 L740 204 Z" fill="#c9b6f2" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                + book(510, 168, 0.75, "#ff9aa8")
                + "".join(f'<rect x="{cx}" y="214" width="26" height="236" fill="#ffffff" stroke="{INK}" stroke-width="3"/>' for cx in (330, 400, 594, 664))
                + f'<rect x="462" y="300" width="96" height="150" rx="10" fill="#c99a72" stroke="{INK}" stroke-width="4"/>'
                + f'<line x1="510" y1="300" x2="510" y2="450" stroke="{INK}" stroke-width="3"/>'
                + f'<rect x="440" y="450" width="140" height="16" fill="#e5ddd0" stroke="{INK}" stroke-width="3"/>'
                + f'<rect x="420" y="466" width="180" height="16" fill="#e5ddd0" stroke="{INK}" stroke-width="3"/>')
    p1 = (outside + building
          + pet("cat-happy", 160, 585, 200) + pet("dino-happy", 330, 590, 210)
          + book(230, 560, 0.6, "#ffd877", open_=False, angle=-8) + motion(70, 500, 3, 36, 20) + note(250, 320, 0.8))
    p2 = (library_room()
          + pet("cat-happy", 230, 520, 210) + pet("dino-jump", 540, 520, 230)
          + reading_table(470)
          + book(540, 462, 0.9, "#b5e8a8", angle=-6) + book(230, 462, 0.8, "#a6d4f5")
          + laugh(500, 270) + note(690, 300, 0.9, "#f08a8a") + note(440, 180, 0.8)
          + bang(130, 260))
    p3 = (library_room()
          + pet("cat-happy", 300, 520, 210) + pet("dino-happy", 540, 520, 220)
          + reading_table(470)
          + book(540, 462, 0.9, "#b5e8a8") + book(300, 462, 0.8, "#a6d4f5")
          + bubble(170, 190, 150, 150, 250, 320, shh_face(170, 176, 0.95))
          + question(620, 230, 0.8))
    p4 = (library_room()
          + pet("cat-happy", 250, 520, 200)
          + f'<g transform="rotate(9 520 480)">{pet("dino-happy", 520, 520, 210)}</g>'
          + reading_table(470)
          + book(520, 462, 0.9, "#b5e8a8") + book(250, 462, 0.8, "#a6d4f5")
          + book(660, 456, 0.6, "#ff9aa8", open_=False) + book(660, 440, 0.6, "#ffd877", open_=False)
          + book(660, 424, 0.6, "#c9b6f2", open_=False) + check(700, 396, 0.9)
          + nod(522, 345))
    return [p1, p2, p3, p4]


STORIES = {
    "pic-hike": story_hike,
    "pic-garbage": story_garbage,
    "pic-toys": story_toys,
    "pic-fruit": story_fruit,
    "pic-library": story_library,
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
