#!/usr/bin/env python3
"""Draw the pictures for five 看圖說故事 stories (group c):
pic-breakfast, pic-ball, pic-mrt, pic-cookie, pic-camp.

Uses the pieces and the painted friends from story_art.py and adds the props
these stories need. Writes img/stories/<id>-1.webp ... <id>-4.webp.

Needs: Python 3, Pillow, cairosvg.

    python3 scripts/picture_art_c.py                 # every story here
    python3 scripts/picture_art_c.py pic-ball        # one story
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from story_art import *  # noqa: F401,F403
import story_art

# Where each friend holds the strawberry in its "-eat" sprite (256 px sprite):
# centre x, centre y. A drawn food is put over it so the friend holds that food.
HOLD = {
    "bobo": (92, 148),
    "dog": (96, 153),
    "cat": (88, 152),
    "panda": (92, 147),
    "rabbit": (97, 164),
    "dino": (83, 152),
}


def holding(kind, x, y, size, item, flip=False):
    """A friend eating, with item(cx, cy, scale) drawn over the strawberry in its paws."""
    sx, sy = HOLD[kind]
    k = size / 256
    cx = x + size / 2 - sx * k if flip else x - size / 2 + sx * k
    cy = y - size * 0.95 + sy * k
    return pet(kind + "-eat", x, y, size, flip) + item(cx, cy, k)


# ---------- food ----------

def sandwich(x, y, s=1.0):
    """A triangle sandwich standing up; x, y is its middle."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3" stroke-linejoin="round">'
            '<path d="M-30 22 L0 -30 L30 22 Z" fill="#f7deb0"/>'
            '<path d="M-24 14 L0 -20 L24 14 Z" fill="#fff6dc" stroke="none"/>'
            '<path d="M-27 18 q9 -8 18 0 q9 -8 18 0 q9 -8 18 0" fill="none" stroke="#7cc576" stroke-width="5"/>'
            '<path d="M-20 6 H20" stroke="#ffd34d" stroke-width="7" stroke-linecap="round"/>'
            '<path d="M-30 22 L0 -30 L30 22 Z" fill="none"/></g>')


def sandwich_flat(x, y, s=1.0):
    """A sandwich lying on a plate; x, y is the middle of its bottom."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3" stroke-linejoin="round">'
            '<path d="M-46 0 L40 0 L-10 -40 Z" fill="#f7deb0"/>'
            '<path d="M-46 -4 L40 -4" stroke="#7cc576" stroke-width="6"/>'
            '<path d="M-38 -12 L28 -12" stroke="#ffd34d" stroke-width="6" stroke-linecap="round"/>'
            '<path d="M-46 -16 L40 -16 L-10 -52 Z" fill="#f7deb0"/></g>')


def soy_cup(x, y, s=1.0, tip=(26, -76)):
    """A cup of soy milk with a straw; x, y is the middle of the cup, tip the straw's end (cup units)."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3" stroke-linejoin="round">'
            f'<path d="M4 -30 L{tip[0]:.0f} {tip[1]:.0f}" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="M4 -30 L{tip[0]:.0f} {tip[1]:.0f}" stroke="#ff9aa8" stroke-width="5" stroke-linecap="round"/>'
            '<path d="M-24 -32 H24 L19 34 Q0 40 -19 34 Z" fill="#ffffff"/>'
            '<path d="M-22 -14 H22 L19 34 Q0 40 -19 34 Z" fill="#f5e6c4"/>'
            '<rect x="-27" y="-38" width="54" height="9" rx="4" fill="#ffffff"/>'
            '<path d="M-14 4 h28" stroke="#e6c995" stroke-width="2"/></g>')


def plate(x, y, w=110):
    return f'<ellipse cx="{x}" cy="{y}" rx="{w / 2}" ry="{w / 7}" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'


def crumbs(x, y):
    return "".join(f'<circle cx="{x + dx}" cy="{y + dy}" r="3" fill="#e3bd86"/>' for dx, dy in [(-18, -2), (-4, 2), (12, -3), (22, 1)])


def egg_pancake(x, y, s=1.0):
    """A rolled egg pancake (蛋餅) for the menu."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3">'
            '<rect x="-30" y="-14" width="60" height="28" rx="14" fill="#fbe3a6"/>'
            '<path d="M-10 -14 v28 M10 -14 v28" stroke="#e7b860" stroke-width="2"/></g>')


def star_path(x, y, r, inner=0.48, rot=-90):
    pts = []
    for i in range(10):
        a = math.radians(rot + i * 36)
        rr = r if i % 2 == 0 else r * inner
        pts.append(f"{x + math.cos(a) * rr:.1f},{y + math.sin(a) * rr:.1f}")
    return "M" + " L".join(pts) + " Z"


def star_cookie(x, y, s=1.0, baked=True):
    fill = "#e9b36a" if baked else "#fbe7c6"
    edge = "#c98b43" if baked else "#e6c99b"
    dots = "".join(f'<circle cx="{x + dx * s:.1f}" cy="{y + dy * s:.1f}" r="{2.2 * s:.1f}" fill="#9a6a3a"/>'
                   for dx, dy in [(-6, -3), (5, 4), (2, -8)]) if baked else ""
    return (f'<path d="{star_path(x, y, 26 * s)}" fill="{fill}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="{star_path(x, y, 18 * s)}" fill="none" stroke="{edge}" stroke-width="2" stroke-linejoin="round"/>' + dots)


def held_cookie(cx, cy, k):
    return star_cookie(cx, cy, 1.15 * k / 0.78)


def held_sandwich(cx, cy, k):
    return sandwich(cx, cy, 0.95 * k / 0.86)


# ---------- breakfast shop ----------

def morning_sky():
    return sky("#ffd9c2", "#fff6e6")


def breakfast_shop(x, y, s=1.0):
    """x, y is the middle of the shop's ground line."""
    stripes = "".join(f'<path d="M{-170 + i * 34} -250 h34 v40 q-17 16 -34 0 z" fill="{"#f2a07b" if i % 2 == 0 else "#ffffff"}" stroke="{INK}" stroke-width="3"/>'
                      for i in range(10))
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-160" y="-330" width="320" height="330" rx="8" fill="#fff0c9" stroke="{INK}" stroke-width="4"/>'
            # sign board with a sandwich and a cup
            f'<rect x="-120" y="-318" width="240" height="60" rx="12" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            + sandwich(-50, -288, 0.8) + soy_cup(50, -282, 0.55) +
            stripes +
            # open counter window with a griddle
            f'<rect x="-140" y="-200" width="180" height="110" rx="6" fill="#ffe3b8" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="-150" y="-96" width="200" height="22" rx="6" fill="#e9b98d" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="-126" y="-120" width="110" height="20" rx="4" fill="#b9b2aa" stroke="{INK}" stroke-width="3"/>'
            f'<ellipse cx="-90" cy="-124" rx="18" ry="6" fill="#fbe3a6" stroke="{INK}" stroke-width="2"/>'
            f'<ellipse cx="-48" cy="-124" rx="18" ry="6" fill="#fbe3a6" stroke="{INK}" stroke-width="2"/>'
            '<g fill="none" stroke="#c9c2ba" stroke-width="4" stroke-linecap="round">'
            '<path d="M-90 -140 q8 -10 0 -20 q-8 -10 0 -20"/><path d="M-50 -140 q8 -10 0 -20 q-8 -10 0 -20"/></g>'
            # door
            f'<rect x="66" y="-180" width="74" height="180" rx="6" fill="#c99a72" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="78" y="-166" width="50" height="60" rx="4" fill="#dff1ff" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="126" cy="-86" r="5" fill="#ffd877" stroke="{INK}" stroke-width="2"/>'
            '</g>')


def shop_counter(x1, y, x2, h=200):
    return (f'<rect x="{x1}" y="{y}" width="{x2 - x1}" height="{h}" rx="6" fill="#f2c9a0" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x1 - 10}" y="{y - 16}" width="{x2 - x1 + 20}" height="22" rx="8" fill="#e9b98d" stroke="{INK}" stroke-width="4"/>'
            + "".join(f'<line x1="{xx}" y1="{y + 20}" x2="{xx}" y2="{y + h - 10}" stroke="#dcae82" stroke-width="3"/>'
                      for xx in range(int(x1) + 40, int(x2) - 10, 60)))


def menu_board(x, y):
    """x, y is the top left of the board."""
    rows = [(sandwich, 0.7), (soy_cup, 0.5), (egg_pancake, 0.8)]
    out = f'<rect x="{x}" y="{y}" width="230" height="200" rx="12" fill="#5d7a6a" stroke="{INK}" stroke-width="4"/>'
    for i, (fn, sc) in enumerate(rows):
        yy = y + 38 + i * 62
        out += fn(x + 60, yy, sc)
        out += "".join(f'<circle cx="{x + 120 + j * 22}" cy="{yy}" r="5" fill="#fff6dc"/>' for j in range(4))
    return out


def speech(x, y, w=150, h=110, tail_x=None, tail_y=None):
    """A round speech bubble; x, y is its centre. The tail points at tail_x, tail_y."""
    tail = ""
    if tail_x is not None:
        tail = (f'<path d="M{x - 18} {y + h / 2 - 8} L{tail_x} {tail_y} L{x + 14} {y + h / 2 - 6} Z" '
                f'fill="#ffffff" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')
    return (tail + f'<ellipse cx="{x}" cy="{y}" rx="{w / 2}" ry="{h / 2}" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            + (f'<path d="M{x - 20} {y + h / 2 - 3} H{x + 16}" stroke="#ffffff" stroke-width="6"/>' if tail else ""))


def footprints(points):
    return "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="6" fill="#d9c3a5"/>' for x, y in points)


def path_road(y=470):
    return (f'<path d="M0 {y + 10} Q400 {y - 20} {W} {y + 10} V{y + 70} Q400 {y + 44} 0 {y + 76} Z" '
            f'fill="#efe2cc" stroke="#d6c3a4" stroke-width="3"/>')


# ---------- ball ----------

_clip_n = [0]


def soccer(x, y, r=34, dirty=False):
    """A football: a dark patch in the middle and parts of five more round the edge."""
    _clip_n[0] += 1
    cid = f"ball{_clip_n[0]}"
    pent = lambda cx, cy, rr, rot: "M" + " L".join(
        f"{cx + math.cos(math.radians(rot + i * 72)) * rr:.1f},{cy + math.sin(math.radians(rot + i * 72)) * rr:.1f}" for i in range(5)) + " Z"
    inner = r * 0.36
    out = (f'<defs><clipPath id="{cid}"><circle cx="{x}" cy="{y}" r="{r}"/></clipPath></defs>'
           f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff"/><g clip-path="url(#{cid})">'
           f'<path d="{pent(x, y, inner, -90)}" fill="#4f4252"/>')
    for i in range(5):
        a = math.radians(-90 + i * 72)
        ox, oy = x + math.cos(a) * r * 1.02, y + math.sin(a) * r * 1.02
        out += (f'<line x1="{x + math.cos(a) * inner:.1f}" y1="{y + math.sin(a) * inner:.1f}" '
                f'x2="{ox:.1f}" y2="{oy:.1f}" stroke="#4f4252" stroke-width="{max(2, r * 0.07):.1f}"/>'
                f'<path d="{pent(ox, oy, r * 0.34, -90 + i * 72 + 36)}" fill="#4f4252"/>')
    if dirty:
        out += "".join(f'<ellipse cx="{x + dx * r:.1f}" cy="{y + dy * r:.1f}" rx="{r * 0.22:.1f}" ry="{r * 0.14:.1f}" fill="#9c7a52" opacity="0.85"/>'
                       for dx, dy in [(-0.5, 0.3), (0.35, 0.5), (0.55, -0.15), (-0.15, 0.7), (-0.6, -0.3)])
    out += f'</g><circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{INK}" stroke-width="3"/>'
    out += f'<ellipse cx="{x - r * 0.4:.1f}" cy="{y - r * 0.45:.1f}" rx="{r * 0.16:.1f}" ry="{r * 0.1:.1f}" fill="#ffffff" opacity="0.7"/>'
    return out


def motion(x, y, length=60, gap=18, n=3):
    return "".join(f'<line x1="{x}" y1="{y + i * gap}" x2="{x - length + i * 12}" y2="{y + i * gap}" stroke="#c3b39f" stroke-width="5" stroke-linecap="round"/>'
                   for i in range(n))


def ditch_back(x1, x2, y):
    """The far side of an open concrete gutter (水溝) and its dirty water; draw a ball after this."""
    return (f'<rect x="{x1}" y="{y}" width="{x2 - x1}" height="14" fill="#d4cfc7" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x1 + 10}" y="{y + 14}" width="{x2 - x1 - 20}" height="70" fill="#9c968d" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x1 + 10}" y="{y + 46}" width="{x2 - x1 - 20}" height="38" fill="#6f8571"/>')


def ditch_front(x1, x2, y):
    """The water in front of a ball and the near edge of the gutter."""
    waves = "".join(f'<path d="M{x} {y + 52} q12 -6 24 0 t24 0" fill="none" stroke="#a9bfa9" stroke-width="3" stroke-linecap="round"/>'
                    for x in range(int(x1) + 30, int(x2) - 40, 110))
    leaves = "".join(f'<ellipse cx="{x}" cy="{y + 60}" rx="10" ry="5" fill="#c9a26a" stroke="{INK}" stroke-width="1.5"/>'
                     for x in range(int(x1) + 80, int(x2) - 40, 170))
    return (f'<rect x="{x1 + 10}" y="{y + 52}" width="{x2 - x1 - 20}" height="32" fill="#6f8571" opacity="0.85"/>'
            + waves + leaves +
            f'<rect x="{x1}" y="{y + 84}" width="{x2 - x1}" height="22" fill="#d4cfc7" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x1}" y="{y + 106}" width="{x2 - x1}" height="14" fill="#bcb6ad" stroke="{INK}" stroke-width="3"/>')


def stick(x1, y1, x2, y2):
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    return (f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
            f'<path d="M{x1} {y1} L{x2} {y2}" stroke="#b07f52" stroke-width="8" stroke-linecap="round"/>'
            f'<path d="M{mx} {my} l-18 -30" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
            f'<path d="M{mx} {my} l-18 -30" stroke="#b07f52" stroke-width="4" stroke-linecap="round"/>'
            f'<ellipse cx="{mx - 24}" cy="{my - 38}" rx="13" ry="8" transform="rotate(-40 {mx - 24} {my - 38})" fill="#a7d69a" stroke="{INK}" stroke-width="2"/>')


def drops(points, color="#7d8f80"):
    return "".join(f'<path transform="translate({x},{y}) scale(0.7)" d="M0 0 q-10 16 0 24 q10 -8 0 -24 z" fill="{color}" stroke="{INK}" stroke-width="2"/>'
                   for x, y in points)


def bucket(x, y, s=1.0, color="#a6d4f5", water=True, bubbles=False):
    """x, y is the middle of the bucket's bottom."""
    top = ""
    if water:
        top += f'<ellipse cx="0" cy="-80" rx="52" ry="12" fill="#cfeaf9" stroke="{INK}" stroke-width="3"/>'
    if bubbles:
        top += "".join(f'<circle cx="{bx}" cy="{by}" r="{br}" fill="#ffffff" stroke="#9fc4dc" stroke-width="3"/>'
                       for bx, by, br in [(-34, -92, 16), (-10, -100, 20), (18, -94, 17), (40, -86, 12), (6, -126, 12), (-26, -124, 9), (30, -120, 8)])
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-46 -84 Q0 -150 46 -84" fill="none" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M-52 -80 L-40 0 H40 L52 -80 Z" fill="{color}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M-50 -60 H50" stroke="#ffffff" stroke-width="5" opacity="0.6"/>' + top + '</g>')


def shine(x, y):
    return sparkle(x, y, 1.0, "#ffffff") + f'<path transform="translate({x},{y})" d="M0 -16 Q3 -3 16 0 Q3 3 0 16 Q-3 3 -16 0 Q-3 -3 0 -16 Z" fill="none" stroke="#f6c453" stroke-width="2"/>'


def goal(x, y, s=1.0):
    net = "".join(f'<line x1="{-80 + i * 20}" y1="-110" x2="{-80 + i * 20}" y2="0" stroke="#d9d9d9" stroke-width="2"/>' for i in range(1, 8))
    net += "".join(f'<line x1="-80" y1="{-110 + i * 20}" x2="80" y2="{-110 + i * 20}" stroke="#d9d9d9" stroke-width="2"/>' for i in range(1, 6))
    return (f'<g transform="translate({x},{y}) scale({s})">' + net +
            f'<path d="M-80 0 V-110 H80 V0" fill="none" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>'
            f'<path d="M-80 0 V-110 H80 V0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/></g>')


def bush(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="#a7d69a" stroke="{INK}" stroke-width="3">'
            '<circle cx="-40" cy="-30" r="34"/><circle cx="0" cy="-48" r="40"/><circle cx="42" cy="-30" r="32"/>'
            '<rect x="-72" y="-34" width="144" height="34" stroke="none"/><path d="M-74 0 H74" /></g>')


# ---------- MRT ----------

def station_wall(sign_color="#5aa0d8", exit_sign=False):
    sign = (f'<rect x="300" y="26" width="200" height="70" rx="12" fill="{sign_color}" stroke="{INK}" stroke-width="4"/>'
            + mini_train(370, 61, 0.55, "#ffffff"))
    if exit_sign:
        sign = (f'<rect x="300" y="26" width="200" height="70" rx="12" fill="#6cc08a" stroke="{INK}" stroke-width="4"/>'
                # stairs going up and an arrow
                '<path d="M330 84 h20 v-12 h20 v-12 h20 v-12 h20" fill="none" stroke="#ffffff" stroke-width="7" stroke-linejoin="round"/>'
                '<path d="M420 61 H468 M452 45 L470 61 L452 77" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>')
    return (f'<rect width="{W}" height="140" fill="#eef1f4"/>'
            f'<line x1="0" y1="140" x2="{W}" y2="140" stroke="{INK}" stroke-width="4"/>' + sign)


def wall_clock(x, y, r=34, hour=8, minute=0):
    ha = math.radians((hour % 12) * 30 + minute * 0.5 - 90)
    ma = math.radians(minute * 6 - 90)
    ticks = "".join(f'<circle cx="{x + math.cos(math.radians(i * 30)) * (r - 8):.1f}" cy="{y + math.sin(math.radians(i * 30)) * (r - 8):.1f}" r="2" fill="{INK}"/>' for i in range(12))
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="{INK}" stroke-width="4"/>' + ticks +
            f'<line x1="{x}" y1="{y}" x2="{x + math.cos(ha) * r * 0.5:.1f}" y2="{y + math.sin(ha) * r * 0.5:.1f}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
            f'<line x1="{x}" y1="{y}" x2="{x + math.cos(ma) * r * 0.75:.1f}" y2="{y + math.sin(ma) * r * 0.75:.1f}" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')


def mini_train(x, y, s=1.0, color="#ffffff"):
    """A little train face with speed lines; x, y is the middle of the face."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{color}" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round">'
            '<rect x="-40" y="-44" width="80" height="76" rx="18"/><path d="M-28 -26 H28 V-2 H-28 Z"/>'
            f'<circle cx="-20" cy="15" r="5" fill="{color}"/><circle cx="20" cy="15" r="5" fill="{color}"/>'
            '<path d="M-26 34 L-38 50 M26 34 L38 50"/>'
            '<path d="M44 -10 H150 M44 14 H130"/></g>')


DOOR_L, DOOR_R = 290, 510  # the screen door opening on the platform


def behind_glass(train=False, open_doors=False):
    """What is seen behind the platform screen doors, from y 140 to 440."""
    if not train:
        return (f'<rect y="140" width="{W}" height="300" fill="#3d4559"/>'
                f'<rect y="380" width="{W}" height="60" fill="#2c3242"/>' +
                f'<line x1="0" y1="410" x2="{W}" y2="410" stroke="#7b8394" stroke-width="5"/>')
    car = (f'<rect y="140" width="{W}" height="300" fill="#3d4559"/>'
           f'<rect x="-20" y="160" width="{W + 40}" height="280" rx="30" fill="#eef2f5" stroke="{INK}" stroke-width="4"/>'
           f'<rect x="-20" y="330" width="{W + 40}" height="22" fill="#5aa0d8"/>')
    for wx in (40, 600):
        car += f'<rect x="{wx}" y="190" width="160" height="90" rx="14" fill="#a9c6dc" stroke="{INK}" stroke-width="3"/>'
    if open_doors:
        car += (f'<rect x="{DOOR_L + 10}" y="175" width="{DOOR_R - DOOR_L - 20}" height="265" fill="#fff4d6" stroke="{INK}" stroke-width="3"/>'
                f'<rect x="{DOOR_L + 30}" y="330" width="{DOOR_R - DOOR_L - 60}" height="40" rx="10" fill="#7fb6dd" stroke="{INK}" stroke-width="3"/>'
                f'<line x1="400" y1="175" x2="400" y2="330" stroke="#c9c2ba" stroke-width="8"/>')
    else:
        car += (f'<rect x="{DOOR_L + 10}" y="175" width="{DOOR_R - DOOR_L - 20}" height="265" fill="#e2e8ed" stroke="{INK}" stroke-width="3"/>'
                f'<line x1="400" y1="175" x2="400" y2="440" stroke="{INK}" stroke-width="3"/>')
    return car


def screen_doors(open_doors=False):
    out = ""
    posts = [0, 150, DOOR_L, DOOR_R, 650, W]
    glass = f'fill="#ffffff" fill-opacity="0.22" stroke="{INK}" stroke-width="3"'
    # fixed glass panels
    for a, b in [(0, 150), (150, DOOR_L), (DOOR_R, 650), (650, W)]:
        out += f'<rect x="{a + 8}" y="150" width="{b - a - 16}" height="250" rx="6" {glass}/>'
    if open_doors:
        # door leaves slid aside, over the fixed panels
        out += (f'<rect x="{DOOR_L - 104}" y="160" width="100" height="270" rx="6" fill="#ffffff" fill-opacity="0.35" stroke="{INK}" stroke-width="3"/>'
                f'<rect x="{DOOR_R + 4}" y="160" width="100" height="270" rx="6" fill="#ffffff" fill-opacity="0.35" stroke="{INK}" stroke-width="3"/>')
    else:
        mid = (DOOR_L + DOOR_R) / 2
        out += (f'<rect x="{DOOR_L + 4}" y="160" width="{mid - DOOR_L - 6}" height="270" rx="6" fill="#ffffff" fill-opacity="0.3" stroke="{INK}" stroke-width="3"/>'
                f'<rect x="{mid + 2}" y="160" width="{DOOR_R - mid - 6}" height="270" rx="6" fill="#ffffff" fill-opacity="0.3" stroke="{INK}" stroke-width="3"/>')
    for p in posts:
        out += f'<rect x="{p - 8}" y="140" width="16" height="300" fill="#b9c2cc" stroke="{INK}" stroke-width="3"/>'
    out += f'<rect x="0" y="140" width="{W}" height="16" fill="#b9c2cc" stroke="{INK}" stroke-width="3"/>'
    # little lights over the door
    out += f'<rect x="{(DOOR_L + DOOR_R) / 2 - 30}" y="143" width="60" height="10" rx="5" fill="{"#7cd38c" if open_doors else "#f2a07b"}"/>'
    return out


def platform_floor(arrows="in"):
    out = (f'<rect y="440" width="{W}" height="{H - 440}" fill="#e9e2d6"/>'
           f'<line x1="0" y1="440" x2="{W}" y2="440" stroke="{INK}" stroke-width="4"/>'
           f'<rect y="446" width="{W}" height="12" fill="#ffd34d"/>')
    for x in (DOOR_L - 20, DOOR_R + 20) if arrows == "in" else ((DOOR_L + DOOR_R) / 2,):
        if arrows == "in":
            out += "".join(f'<path d="M{x - 22} {y + 14} L{x} {y} L{x + 22} {y + 14}" fill="none" stroke="#6cc08a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
                           for y in (480, 510))
        else:
            out += "".join(f'<path d="M{x - 22} {y} L{x} {y + 14} L{x + 22} {y}" fill="none" stroke="#f2a07b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
                           for y in (476, 506))
    return out


def train_inside():
    out = (f'<rect width="{W}" height="{H}" fill="#eef2f5"/>'
           f'<rect y="0" width="{W}" height="56" fill="#dde3e8"/>'
           f'<line x1="0" y1="56" x2="{W}" y2="56" stroke="{INK}" stroke-width="3"/>')
    for wx in (40, 300, 560):
        out += (f'<rect x="{wx}" y="100" width="200" height="140" rx="18" fill="#3d4559" stroke="{INK}" stroke-width="4"/>'
                f'<line x1="{wx + 20}" y1="150" x2="{wx + 90}" y2="150" stroke="#ffe9a8" stroke-width="5" stroke-linecap="round"/>'
                f'<line x1="{wx + 110}" y1="190" x2="{wx + 180}" y2="190" stroke="#ffe9a8" stroke-width="5" stroke-linecap="round"/>')
    out += f'<rect y="300" width="{W}" height="16" fill="#5aa0d8"/>'
    # long seat
    out += (f'<rect x="20" y="400" width="{W - 40}" height="50" rx="14" fill="#7fb6dd" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="20" y="320" width="{W - 40}" height="84" rx="14" fill="#9fc8e6" stroke="{INK}" stroke-width="4"/>'
            + "".join(f'<line x1="{x}" y1="326" x2="{x}" y2="446" stroke="#5f97c2" stroke-width="3"/>' for x in range(140, W - 40, 120))
            + f'<rect x="20" y="450" width="{W - 40}" height="40" fill="#c7cdd3" stroke="{INK}" stroke-width="3"/>'
            f'<rect y="490" width="{W}" height="{H - 490}" fill="#d9d2c7"/>'
            f'<line x1="0" y1="490" x2="{W}" y2="490" stroke="{INK}" stroke-width="3"/>')
    return out


def straps(xs, y=56):
    return "".join(f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y + 40}" stroke="#c9c2ba" stroke-width="5"/>'
                   f'<path d="M{x - 13} {y + 40} h26 l-4 24 q-9 8 -18 0 z" fill="#fff0b3" stroke="{INK}" stroke-width="3"/>'
                   f'<path d="M{x - 6} {y + 50} h12 l-2 9 h-8 z" fill="#eef2f5"/>' for x in xs)


def pole(x, y1=56, y2=H):
    return (f'<rect x="{x - 7}" y="{y1}" width="14" height="{y2 - y1}" fill="#d0d6dc" stroke="{INK}" stroke-width="3"/>'
            f'<line x1="{x - 2}" y1="{y1 + 4}" x2="{x - 2}" y2="{y2 - 4}" stroke="#ffffff" stroke-width="3"/>')


# ---------- kitchen ----------

def kitchen(counter_y=330, floor=430):
    tiles = "".join(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}" stroke="#d3e6e0" stroke-width="2"/>' for y in range(150, counter_y, 34))
    tiles += "".join(f'<line x1="{x}" y1="150" x2="{x}" y2="{counter_y}" stroke="#d3e6e0" stroke-width="2"/>' for x in range(0, W, 34))
    cab = "".join(f'<rect x="{x}" y="20" width="130" height="110" rx="10" fill="#f7d9b0" stroke="{INK}" stroke-width="4"/>'
                  f'<circle cx="{x + 112}" cy="75" r="5" fill="{INK}"/>' for x in (400, 540, 660))
    lower = "".join(f'<rect x="{x}" y="{counter_y + 26}" width="130" height="{floor - counter_y - 34}" rx="8" fill="#f7d9b0" stroke="{INK}" stroke-width="3"/>'
                    for x in range(10, W, 140))
    return (f'<rect width="{W}" height="{H}" fill="#eef7f4"/>' + tiles + cab
            + window(70, 30)
            + f'<rect y="{floor}" width="{W}" height="{H - floor}" fill="#e6c9a8"/>'
            + "".join(f'<line x1="{x}" y1="{floor}" x2="{x - 60}" y2="{H}" stroke="#d6b58f" stroke-width="3"/>' for x in range(80, W + 60, 120))
            + f'<rect x="0" y="{counter_y + 18}" width="{W}" height="{floor - counter_y - 18}" fill="#f2c9a0" stroke="{INK}" stroke-width="3"/>'
            + lower
            + f'<rect x="-10" y="{counter_y}" width="{W + 20}" height="22" rx="6" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            + f'<line x1="0" y1="{floor}" x2="{W}" y2="{floor}" stroke="{INK}" stroke-width="3"/>')


def mixing_bowl(x, y, s=1.0):
    """x, y is the middle of the bowl's bottom."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="4" stroke-linejoin="round">'
            '<path d="M18 -62 L48 -118" stroke="#c99a72" stroke-width="9" stroke-linecap="round"/>'
            '<ellipse cx="0" cy="-60" rx="70" ry="16" fill="#fbe7c6"/>'
            '<path d="M-70 -60 Q-66 0 0 0 Q66 0 70 -60 Q0 -36 -70 -60 Z" fill="#a6d4f5"/>'
            '<path d="M-50 -30 H50" stroke="#ffffff" stroke-width="5" opacity="0.6"/></g>')


def flour_bag(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="4" stroke-linejoin="round">'
            '<path d="M-36 0 L-40 -90 L-30 -104 L30 -104 L40 -90 L36 0 Z" fill="#fff8ec"/>'
            '<path d="M-30 -104 L-20 -92 L-10 -104 L0 -92 L10 -104 L20 -92 L30 -104" fill="none"/>'
            '<g stroke="#e3bd86" stroke-width="5" stroke-linecap="round"><path d="M0 -70 V-24"/>'
            '<path d="M0 -60 l-12 -8 M0 -48 l-12 -8 M0 -36 l-12 -8 M0 -60 l12 -8 M0 -48 l12 -8 M0 -36 l12 -8"/></g></g>'
            + "".join(f'<circle cx="{x + dx}" cy="{y + dy}" r="5" fill="#ffffff" stroke="#e7ddcf" stroke-width="2"/>' for dx, dy in [(52, -6), (64, -2), (46, -2)]))


def rolling_pin(x, y, s=1.0, angle=0):
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})" stroke="{INK}" stroke-width="3">'
            '<rect x="-82" y="-7" width="24" height="14" rx="7" fill="#c99a72"/><rect x="58" y="-7" width="24" height="14" rx="7" fill="#c99a72"/>'
            '<rect x="-60" y="-16" width="120" height="32" rx="14" fill="#f0c995"/></g>')


def eggs(x, y):
    return "".join(f'<ellipse cx="{x + dx}" cy="{y - 18}" rx="15" ry="19" fill="#fff8ec" stroke="{INK}" stroke-width="3"/>' for dx in (0, 30))


def cookie_jar(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="4">'
            '<rect x="-44" y="-110" width="88" height="110" rx="22" fill="#ffffff" fill-opacity="0.75"/>'
            '<rect x="-36" y="-128" width="72" height="22" rx="8" fill="#ff9aa8"/><circle cx="0" cy="-134" r="9" fill="#ff9aa8"/></g>'
            + star_cookie(x - 14, y - 36, 0.7) + star_cookie(x + 16, y - 58, 0.7) + star_cookie(x + 12, y - 22, 0.6))


def star_cutter(x, y, s=1.0):
    return (f'<path d="{star_path(x, y, 40 * s)}" fill="none" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>'
            f'<path d="{star_path(x, y, 40 * s)}" fill="none" stroke="#b9c2cc" stroke-width="6" stroke-linejoin="round"/>')


def press_lines(x, y):
    return (f'<g stroke="#c3b39f" stroke-width="5" stroke-linecap="round">'
            f'<line x1="{x - 30}" y1="{y}" x2="{x - 30}" y2="{y + 34}"/><line x1="{x}" y1="{y - 10}" x2="{x}" y2="{y + 34}"/>'
            f'<line x1="{x + 30}" y1="{y}" x2="{x + 30}" y2="{y + 34}"/>'
            f'<path d="M{x - 10} {y + 24} L{x} {y + 38} L{x + 10} {y + 24}" fill="none"/></g>')


def oven(x, y, s=1.0, on=True):
    """x, y is the middle of the oven's bottom."""
    glow = "#ffcf7a" if on else "#5c5560"
    inside = "".join(star_cookie(dx, -112, 0.75) for dx in (-56, 0, 56)) if on else ""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-130" y="-290" width="260" height="290" rx="18" fill="#f3f0ec" stroke="{INK}" stroke-width="5"/>'
            f'<rect x="-130" y="-290" width="260" height="56" rx="18" fill="#e1dcd6" stroke="{INK}" stroke-width="4"/>'
            + "".join(f'<circle cx="{kx}" cy="-262" r="13" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
                      f'<line x1="{kx}" y1="-262" x2="{kx}" y2="-272" stroke="{INK}" stroke-width="3"/>' for kx in (-80, -40))
            + f'<rect x="20" y="-274" width="80" height="26" rx="6" fill="#3d4559" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="-104" y="-210" width="208" height="150" rx="14" fill="{glow}" stroke="{INK}" stroke-width="4"/>'
            f'<line x1="-90" y1="-84" x2="90" y2="-84" stroke="#b9b2aa" stroke-width="5"/>'
            + inside +
            f'<rect x="-90" y="-38" width="180" height="16" rx="8" fill="#b9c2cc" stroke="{INK}" stroke-width="3"/>'
            '</g>')


def smell(x, y, s=1.0, color="#f2b46b"):
    """Wavy lines of a nice smell going left."""
    return (f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="{color}" stroke-width="6" stroke-linecap="round">'
            '<path d="M0 0 q-25 -20 -50 0 t-50 0 t-50 0"/>'
            '<path d="M10 40 q-25 -20 -50 0 t-50 0 t-50 0 t-50 0"/>'
            '<path d="M0 80 q-25 -20 -50 0 t-50 0 t-50 0"/></g>')


def cookie_plate(x, y, n=7, s=1.0):
    pts = [(-56, -10), (0, -12), (56, -10), (-28, -40), (28, -40), (0, -66)][:n]
    return (plate(x, y + 4, 200 * s)
            + "".join(star_cookie(x + dx * s, y + dy * s, 0.85 * s) for dx, dy in pts))


# ---------- camp ----------

def mountains(base=390):
    """Two rows of mountains behind the camp site; base is where they meet the grass."""
    return (f'<path d="M-20 {base} L90 {base - 170} L170 {base - 110} L300 {base - 250} L420 {base - 120} L520 {base - 200} L650 {base - 90} L730 {base - 180} L830 {base - 60} V{base} Z" '
            f'fill="#b9c9e8" stroke="#8fa3c9" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M300 {base - 250} L270 {base - 205} L290 {base - 212} L305 {base - 196} L322 {base - 214} L338 {base - 208} Z" fill="#ffffff"/>'
            f'<path d="M520 {base - 200} L496 {base - 164} L512 {base - 170} L526 {base - 156} L540 {base - 172} Z" fill="#ffffff"/>'
            f'<path d="M-20 {base} Q80 {base - 110} 200 {base - 80} Q300 {base - 140} 420 {base - 60} Q540 {base - 130} 660 {base - 70} Q740 {base - 110} 830 {base - 50} V{base} Z" '
            f'fill="#9fd08f" stroke="#7fb571" stroke-width="3"/>')


def pine(x, y, s=1.0, color="#6fb98a", dark="#4f9a6c"):
    """A pointed mountain tree; x, y is the foot of the trunk."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3" stroke-linejoin="round">'
            '<rect x="-10" y="-30" width="20" height="32" fill="#c99a72"/>'
            f'<path d="M-62 -26 L0 -110 L62 -26 Z" fill="{color}"/>'
            f'<path d="M-50 -80 L0 -160 L50 -80 Z" fill="{color}"/>'
            f'<path d="M-36 -130 L0 -200 L36 -130 Z" fill="{color}"/>'
            f'<path d="M0 -110 L40 -32 M0 -160 L30 -86 M0 -200 L22 -136" fill="none" stroke="{dark}" stroke-width="4" opacity="0.6"/></g>')


BLUE = "#7fb2ea"
BLUE_D = "#5a8fcc"


def tent(x, y, s=1.0, door="closed", glow=False):
    """The blue tent standing; x, y is the middle of its front bottom.
    door: closed, open (flaps tied back, dark inside) or lit (flaps back, warm light inside)."""
    inside = {"open": "#3f5f8f", "lit": "#ffe7a3"}.get(door)
    out = f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="4" stroke-linejoin="round">'
    out += '<ellipse cx="40" cy="4" rx="230" ry="20" fill="#000000" opacity="0.10" stroke="none"/>'
    # guy lines and stakes
    out += ('<path d="M0 -200 L-210 6 M120 -192 L280 0" fill="none" stroke-width="2.5"/>'
            '<path d="M-214 -6 l8 16 M276 -10 l8 16" stroke-width="5" stroke-linecap="round"/>')
    # side of the tent (going back to the right)
    out += f'<path d="M0 -200 L120 -192 L240 -6 L150 0 Z" fill="{BLUE_D}"/>'
    # front
    out += f'<path d="M0 -200 L-150 0 L150 0 Z" fill="{BLUE}"/>'
    if door == "closed":
        out += (f'<path d="M0 -170 L-62 0 L62 0 Z" fill="{BLUE_D}" stroke-width="3"/>'
                '<path d="M0 -170 V0" stroke-width="2.5" stroke-dasharray="6 6"/>')
    else:
        out += (f'<path d="M0 -176 L-80 0 L80 0 Z" fill="{inside}" stroke-width="3"/>'
                + (f'<ellipse cx="0" cy="-60" rx="70" ry="60" fill="#fff6d6" opacity="0.7" stroke="none"/>' if door == "lit" else "")
                + f'<path d="M0 -176 Q-40 -120 -96 -52 L-80 0 Q-70 -60 0 -176 Z" fill="{BLUE_D}" stroke-width="3"/>'
                + f'<path d="M0 -176 Q40 -120 96 -52 L80 0 Q70 -60 0 -176 Z" fill="{BLUE_D}" stroke-width="3"/>'
                + '<circle cx="-90" cy="-58" r="6" fill="#ffd877" stroke-width="2"/><circle cx="90" cy="-58" r="6" fill="#ffd877" stroke-width="2"/>')
    out += '<line x1="0" y1="-200" x2="0" y2="-226" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-230" r="6" fill="#ffd877" stroke-width="3"/>'
    out += '<path d="M-150 0 H150" stroke-width="5" stroke-linecap="round"/>'
    return out + '</g>'


def fallen_tent(x, y, s=1.0):
    """The tent blown over: lying on its side, a pole sticking out, a stake flying."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="4" stroke-linejoin="round">'
            '<ellipse cx="0" cy="6" rx="210" ry="18" fill="#000000" opacity="0.15" stroke="none"/>'
            f'<path d="M-190 0 Q-170 -70 -90 -110 Q-30 -60 40 -118 Q110 -150 170 -60 Q190 -20 200 0 Z" fill="{BLUE_D}"/>'
            f'<path d="M-190 0 Q-150 -50 -90 -110 L-20 -20 Q60 -70 120 -10 L60 0 Z" fill="{BLUE}"/>'
            '<path d="M-60 -60 q20 10 30 30 M60 -90 q10 30 40 40 M130 -80 q10 20 30 26" fill="none" stroke-width="3"/>'
            '<line x1="40" y1="-118" x2="110" y2="-210" stroke-width="6" stroke-linecap="round"/>'
            '<circle cx="112" cy="-214" r="6" fill="#ffd877" stroke-width="3"/>'
            '<path d="M-90 -110 L-150 -170" stroke-width="2.5" stroke-dasharray="6 6"/>'
            '<path d="M-170 -190 l12 22" stroke-width="5" stroke-linecap="round"/>'
            '</g>')


def tent_bag(x, y, s=1.0):
    """The rolled-up tent in its blue bag, lying on the grass."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3">'
            f'<rect x="-70" y="-50" width="140" height="50" rx="25" fill="{BLUE}"/>'
            f'<ellipse cx="-70" cy="-25" rx="14" ry="25" fill="{BLUE_D}"/>'
            '<path d="M-30 -50 V0 M30 -50 V0" stroke="#ffd877" stroke-width="6"/>'
            '<path d="M-30 -50 V0 M30 -50 V0" fill="none" stroke-width="1.5"/>'
            '<path d="M-40 -60 L60 -64" stroke="#c99a72" stroke-width="6" stroke-linecap="round"/></g>')


def backpack(x, y, s=1.0, color="#ff9aa8"):
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3" stroke-linejoin="round">'
            '<path d="M-20 -88 q20 -24 40 0" fill="none" stroke-width="5"/>'
            f'<rect x="-36" y="-90" width="72" height="90" rx="20" fill="{color}"/>'
            '<rect x="-24" y="-44" width="48" height="34" rx="8" fill="#ffffff" opacity="0.7"/>'
            f'<path d="M-36 -64 q36 14 72 0" fill="none"/>'
            '<circle cx="0" cy="-58" r="4" fill="#ffd877"/></g>')


def mallet(x, y, angle=0, s=1.0):
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})" stroke="{INK}" stroke-width="3">'
            '<rect x="-5" y="-70" width="10" height="72" rx="4" fill="#e8c08f"/>'
            '<rect x="-24" y="-92" width="48" height="28" rx="8" fill="#9b8bd6"/></g>')


def stake(x, y, angle=0):
    return (f'<g transform="translate({x},{y}) rotate({angle})" stroke="{INK}" stroke-width="2.5">'
            '<path d="M-4 -30 H4 L1 6 H-1 Z" fill="#cfd6dc"/><rect x="-7" y="-34" width="14" height="6" rx="2" fill="#cfd6dc"/></g>')


def campfire(x, y, lit=False, s=1.0):
    stones = "".join(f'<ellipse cx="{dx}" cy="{dy}" rx="14" ry="9" fill="#c8c2bb" stroke="{INK}" stroke-width="2.5"/>'
                     for dx, dy in [(-48, 0), (-26, 8), (0, 11), (26, 8), (48, 0)])
    logs = ('<path d="M-36 -2 L30 -26" stroke="#a87b57" stroke-width="14" stroke-linecap="round"/>'
            '<path d="M36 -2 L-30 -26" stroke="#c99a72" stroke-width="14" stroke-linecap="round"/>')
    flame = ('<path d="M0 -90 Q30 -50 20 -22 Q0 -8 -20 -22 Q-30 -50 0 -90 Z" fill="#ffb347" stroke="#e9853b" stroke-width="3"/>'
             '<path d="M0 -60 Q14 -40 8 -24 Q0 -18 -8 -24 Q-14 -40 0 -60 Z" fill="#ffe27a"/>') if lit else ""
    return f'<g transform="translate({x},{y}) scale({s})">' + logs + flame + stones + '</g>'


def camp_sign(x, y):
    """A wooden sign post with a little tent picture: this is a camp site."""
    return (f'<g transform="translate({x},{y})" stroke="{INK}" stroke-width="3" stroke-linejoin="round">'
            '<rect x="-7" y="-130" width="14" height="132" fill="#c99a72"/>'
            '<rect x="-56" y="-150" width="112" height="70" rx="10" fill="#e8c08f"/>'
            f'<path d="M0 -140 L-30 -94 H30 Z" fill="{BLUE}"/><path d="M0 -124 L-10 -94 H10 Z" fill="{BLUE_D}" stroke-width="2"/>'
            '<path d="M-44 -94 H44" stroke-width="3"/></g>')


def camp_night(storm=False):
    top, bottom = ("#262b4f", "#4b4f7c") if storm else ("#1f2a5c", "#4f5f9c")
    out = (f'<defs><linearGradient id="campnight" x1="0" y1="0" x2="0" y2="1">'
           f'<stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient></defs>'
           f'<rect width="{W}" height="{H}" fill="url(#campnight)"/>')
    if not storm:
        out += "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff3b0"/>'
                       for x, y, r in [(140, 140, 2.5), (250, 210, 2), (360, 120, 3), (470, 190, 2), (590, 130, 2.5),
                                       (700, 230, 2), (220, 60, 2), (420, 50, 2.5), (760, 80, 2), (520, 260, 2), (90, 250, 2)])
    return out


def night_hills(base=400, storm=False):
    fill_b, fill_f = ("#5a5f8a", "#4a6b5a") if storm else ("#6b78aa", "#4f7a66")
    return (f'<path d="M-20 {base} L120 {base - 150} L230 {base - 90} L360 {base - 210} L500 {base - 100} L620 {base - 180} L830 {base - 60} V{base} Z" fill="{fill_b}" stroke="#3a3f66" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M0 {base} Q200 {base - 24} 400 {base - 6} T800 {base - 10} V{H} H0 Z" fill="{fill_f}" stroke="#3d5f4f" stroke-width="3"/>')


def night_pine(x, y, s=1.0):
    return pine(x, y, s, "#3f7a62", "#2f5f4c")


def storm_cloud(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="#6c6f93" stroke="#4a4d72" stroke-width="3">'
            '<ellipse cx="0" cy="10" rx="80" ry="30"/><circle cx="-34" cy="-4" r="32"/>'
            '<circle cx="14" cy="-18" r="42"/><circle cx="52" cy="2" r="28"/>'
            '<ellipse cx="0" cy="14" rx="76" ry="24" stroke="none"/></g>')


def gust(x, y, s=1.0, color="#d6e6f5"):
    """A strong wind swirl, drawn light so it shows on the dark sky."""
    return (f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="{color}" stroke-width="7" stroke-linecap="round">'
            '<path d="M0 0 H150 q36 0 36 -30 q0 -26 -26 -26 q-20 0 -20 18"/>'
            '<path d="M40 40 H210 q30 0 30 26 q0 22 -22 22"/>'
            '<path d="M-20 80 H110"/></g>')


def leaf(x, y, angle=0, color="#9fd08f"):
    return (f'<path transform="translate({x},{y}) rotate({angle})" d="M-14 0 Q0 -14 14 0 Q0 14 -14 0 Z M-14 0 H14" '
            f'fill="{color}" stroke="{INK}" stroke-width="2"/>')


def big_star(x, y, r=14, color="#fff3b0"):
    return f'<path d="{star_path(x, y, r, 0.45, -90)}" fill="{color}" stroke="#e9d47a" stroke-width="2" stroke-linejoin="round"/>'


def camp_moon(x, y, r=36):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff3b0" stroke="#e9d47a" stroke-width="3"/>'
            f'<circle cx="{x + r * 0.45}" cy="{y - r * 0.3}" r="{r * 0.85}" fill="#22305f"/>')


def shooting_star(x, y):
    return (f'<path d="M{x} {y} L{x - 120} {y + 50}" stroke="#fff3b0" stroke-width="4" stroke-linecap="round" opacity="0.7"/>'
            + big_star(x, y, 16))


def leaning(kind, x, y, size, angle):
    """A friend leaning back inside the tent; x, y is the bottom middle."""
    return f'<g transform="rotate({angle},{x},{y})">' + pet(kind, x, y, size) + '</g>'


def sleeping_bag(x, y, color="#ffb3c1", w=110, h=74):
    """A sleeping bag pulled up over a friend's body; x, y is the middle of its top edge."""
    return (f'<path d="M{x - w / 2} {y + 6} Q{x} {y - 14} {x + w / 2} {y + 6} L{x + w / 2 - 4} {y + h - 14} Q{x + w / 2 - 6} {y + h} {x + w / 2 - 22} {y + h} '
            f'H{x - w / 2 + 22} Q{x - w / 2 + 6} {y + h} {x - w / 2 + 4} {y + h - 14} Z" '
            f'fill="{color}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M{x - w / 2 + 6} {y + 16} Q{x} {y - 2} {x + w / 2 - 6} {y + 16}" fill="none" stroke="#ffffff" stroke-width="4" opacity="0.8"/>'
            f'<path d="M{x + 10} {y + 24} V{y + h - 8}" stroke="{INK}" stroke-width="2" stroke-dasharray="5 5"/>')


def look_line(x1, y1, x2, y2):
    return f'<path d="M{x1} {y1} L{x2} {y2}" stroke="#fff3b0" stroke-width="4" stroke-dasharray="4 14" stroke-linecap="round" opacity="0.8"/>'


# ---------- stories ----------

def thought(x, y, w, h, tx, ty):
    """A thought bubble at x, y with little circles going down to tx, ty."""
    dots = "".join(f'<circle cx="{x + (tx - x) * t:.0f}" cy="{y + h / 2 + (ty - y - h / 2) * t:.0f}" r="{9 - t * 5:.1f}" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
                   for t in (0.35, 0.7, 1.0))
    return dots + f'<ellipse cx="{x}" cy="{y}" rx="{w / 2}" ry="{h / 2}" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'


def story_breakfast():
    p1 = (morning_sky() + sun(120, 380, 46) + cloud(330, 80, 0.7) + cloud(620, 60, 0.5) + grass(410, "#cde8b5", "#a9cf98")
          + path_road(470) + breakfast_shop(590, 450, 0.95)
          + footprints([(60, 540), (95, 528), (130, 536), (165, 524)])
          + pet("panda-happy", 260, 575, 200) + pet("bobo-jump", 420, 560, 165)
          + '<path d="M370 380 q40 -40 90 -20" fill="none" stroke="#c3b39f" stroke-width="5" stroke-linecap="round"/>'
          + '<path d="M450 348 l14 14 l-20 6" fill="none" stroke="#c3b39f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
          + note(345, 290, 0.8) + note(190, 300, 0.7, "#f08a8a"))
    shop_in = room("#fff1d6", "#e6c9a8", 430) + menu_board(500, 40)
    p2 = (shop_in + shop_counter(440, 330, 820, 280)
          + '<rect x="470" y="276" width="120" height="40" rx="4" fill="#b9b2aa" stroke="#8a6a55" stroke-width="3"/>'
          + plate(690, 316, 130) + sandwich_flat(690, 316, 0.9)
          + pet("bobo-happy", 100, 585, 140)
          + pet("panda-happy", 290, 575, 230)
          + speech(250, 160, 160, 120, 285, 270) + sandwich(250, 160, 1.3))
    p3 = (room("#fff1d6", "#e6c9a8", 430) + window(70, 60) + menu_board(560, 40)
          + pet("panda-happy", 300, 510, 230)
          + holding("bobo", 560, 510, 160, held_sandwich)
          + table(420, 470, 560)
          + soy_cup(306, 441, 0.8, (-21, -50)) + plate(180, 474, 100) + crumbs(180, 468)
          + sparkle(390, 230) + heart(150, 250, 0.8))
    p4 = (sky("#cfe9fb", "#fff6e6") + sun(240, 80, 40) + cloud(500, 70, 0.7) + grass(400)
          + breakfast_shop(110, 420, 0.42) + school(610, 440, 0.78)
          + path_road(480)
          + footprints([(190, 540), (220, 528), (255, 534), (285, 524), (520, 530), (550, 520)])
          + pet("panda-happy", 330, 580, 190) + pet("bobo-jump", 460, 570, 150)
          + speed(250, 470) + heart(330, 330, 0.8) + note(450, 360, 0.8))
    return [p1, p2, p3, p4]


def story_ball():
    park = sky() + cloud(160, 90, 0.8) + cloud(520, 70, 0.6) + grass(400)
    p1 = (park + sun(700, 80) + tree(110, 420, 0.7) + goal(640, 420, 0.9) + bush(420, 410, 0.7)
          + pet("dog-jump", 250, 560, 200) + soccer(400, 480, 34) + motion(350, 466, 50, 14)
          + pet("rabbit-happy", 570, 565, 190) + note(310, 300, 0.8))
    p2 = (park + tree(110, 420, 0.7) + bush(700, 410, 0.7)
          + '<path d="M120 480 q120 10 270 20" fill="none" stroke="#c3b39f" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round"/>'
          + ditch_back(360, 820, 440) + soccer(560, 490, 32, dirty=True) + ditch_front(360, 820, 440)
          + pet("rabbit-sad", 200, 590, 210) + bang(250, 320) + bang(285, 330))
    p3 = (park + tree(90, 420, 0.6) + bush(720, 410, 0.6)
          + ditch_back(400, 820, 440) + ditch_front(400, 820, 440)
          + pet("dog-happy", 290, 590, 190)
          + stick(330, 560, 630, 500)
          + '<path d="M640 490 q0 -90 -90 -100" fill="none" stroke="#c3b39f" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 14"/>'
          + soccer(520, 390, 32, dirty=True) + drops([(500, 432), (546, 436), (522, 446)])
          + pet("rabbit-happy", 120, 470, 150) + sparkle(190, 300, 0.8))
    p4 = (park + sun(700, 80) + tree(110, 420, 0.7) + goal(660, 420, 0.8)
          + bucket(110, 590, 0.9, bubbles=True)
          + pet("dog-jump", 310, 570, 190) + pet("rabbit-jump", 560, 575, 190)
          + soccer(440, 330, 36) + shine(486, 300) + shine(400, 296) + motion(392, 320, 40, 14)
          + heart(200, 300, 0.8) + note(650, 260, 0.8) + note(240, 230, 0.7, "#f08a8a"))
    return [p1, p2, p3, p4]


def story_mrt():
    p1 = (station_wall() + behind_glass(False) + screen_doors(False) + platform_floor("in")
          + wall_clock(700, 70, 34, 8, 0)
          + pet("cat-happy", 300, 580, 180) + pet("bobo-happy", 500, 580, 160)
          + thought(400, 260, 170, 110, 410, 380) + mini_train(375, 262, 0.6, "#5aa0d8"))
    p2 = (station_wall() + behind_glass(True, True) + screen_doors(True) + platform_floor("in")
          + wall_clock(700, 70, 34, 8, 5)
          + pet("cat-happy", 400, 520, 150)
          + pet("bobo-happy", 560, 575, 150) + pet("dog-happy", 700, 600, 150))
    p3 = (train_inside() + straps([120, 260, 400, 540, 680]) + pole(470)
          + pet("dino-happy", 110, 445, 150) + pet("panda-happy", 290, 448, 170)
          + pet("dog-happy", 560, 445, 150) + pet("rabbit-happy", 700, 445, 150)
          + pet("bobo-happy", 150, 600, 140) + pet("leopard-happy", 700, 600, 150, True)
          + pet("cat-happy", 410, 600, 175)
          + heart(372, 400, 0.7)
          + heart(350, 270, 1.0) + heart(385, 240, 0.6) + sparkle(220, 250, 0.8))
    p4 = (station_wall(exit_sign=True) + behind_glass(True, True) + screen_doors(True) + platform_floor("out")
          + wall_clock(700, 70, 34, 8, 30)
          + pet("cat-jump", 240, 590, 175) + pet("bobo-jump", 560, 590, 160)
          + sparkle(120, 400) + sparkle(680, 380) + note(100, 300, 0.8) + note(660, 290, 0.8, "#f08a8a"))
    return [p1, p2, p3, p4]


def story_cookie():
    p1 = (kitchen() + mixing_bowl(330, 340, 0.9) + flour_bag(160, 330, 0.9) + eggs(470, 334)
          + rolling_pin(600, 318, 0.8) + cookie_jar(730, 330, 0.8)
          + pet("rabbit-happy", 260, 590, 210) + pet("panda-happy", 520, 590, 220)
          + sparkle(390, 220, 0.7))
    # a work table in front of the friends, with the dough rolled out on it
    worktop = (f'<rect x="60" y="470" width="680" height="26" rx="8" fill="#e9b98d" stroke="{INK}" stroke-width="4"/>'
               f'<rect x="80" y="496" width="640" height="40" fill="#d9a777" stroke="{INK}" stroke-width="3"/>'
               f'<rect x="100" y="536" width="22" height="70" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
               f'<rect x="678" y="536" width="22" height="70" fill="#c99a72" stroke="{INK}" stroke-width="3"/>')
    dough = (f'<ellipse cx="400" cy="468" rx="220" ry="30" fill="#fbe7c6" stroke="{INK}" stroke-width="3"/>'
             + "".join(f'<path d="{star_path(x, 0, 26, 0.48)}" transform="translate(0 468) scale(1 0.45)" '
                       f'fill="#e9cfa4" stroke="#c9a77a" stroke-width="4" stroke-linejoin="round"/>' for x in (300, 500)))
    p2 = (kitchen() + pet("rabbit-happy", 160, 520, 220) + pet("panda-happy", 640, 520, 230)
          + worktop + dough
          + "".join(star_cookie(x, 446, 1.0, baked=False) for x in (250, 550))
          + star_cutter(400, 410, 1.0) + press_lines(400, 300)
          )
    p3 = (kitchen() + oven(560, 560, 1.0) + smell(420, 330, 0.9) + smell(430, 220, 0.7, "#f6c453")
          + pet("rabbit-sleepy", 130, 580, 180) + pet("panda-sleepy", 290, 590, 190)
          + heart(200, 310, 0.8) + heart(260, 280, 0.6))
    p4 = (kitchen()
          + pet("rabbit-happy", 320, 470, 180) + pet("panda-happy", 480, 470, 185)
          + table(400, 440, 320) + cookie_plate(400, 434, 5, 0.9)
          + holding("dog", 100, 590, 165, held_cookie) + holding("bobo", 245, 600, 135, held_cookie)
          + holding("dino", 560, 600, 145, held_cookie, True) + holding("cat", 705, 590, 165, held_cookie, True)
          + heart(180, 330, 0.8) + heart(620, 320, 0.8) + note(400, 250, 0.8))
    return [p1, p2, p3, p4]


def story_camp():
    day = sky("#b9e0f7", "#eaf7ff") + cloud(170, 80, 0.7) + cloud(560, 60, 0.6) + mountains(400) + grass(400)
    # 1: the weekend trip: panda and dog arrive at the camp site in the mountains
    p1 = (day + sun(700, 80, 40) + pine(70, 440, 0.8) + pine(760, 450, 0.95) + pine(690, 430, 0.6)
          + camp_sign(600, 470)
          + path_road(500)
          + footprints([(40, 560), (75, 548), (110, 556), (140, 544)])
          + backpack(470, 560, 0.8, "#ff9aa8") + tent_bag(640, 575, 0.9)
          + pet("panda-jump", 220, 580, 210) + pet("dog-jump", 380, 585, 170)
          + note(300, 300, 0.8) + note(140, 330, 0.7, "#f08a8a") + sparkle(470, 350, 0.8))
    # 2: they put up a blue tent together
    p2 = (day + sun(700, 80, 40) + pine(60, 430, 0.7) + pine(760, 430, 0.8)
          + tent(400, 500, 0.95, "closed")
          + stake(170, 560, -10) + mallet(690, 590, 30)
          + pet("panda-happy", 150, 590, 190) + pet("dog-happy", 640, 595, 160, True)
          + sparkle(300, 220) + sparkle(530, 240, 0.7) + sparkle(250, 290, 0.7) + heart(560, 330, 0.8))
    # 3: at night a strong wind blows the tent over; the panda is scared
    p3 = (camp_night(storm=True) + storm_cloud(160, 90, 0.9) + storm_cloud(560, 70, 1.0)
          + night_hills(400, storm=True) + night_pine(740, 440, 0.8)
          + fallen_tent(500, 520, 0.95)
          + gust(330, 210, 1.0) + gust(560, 330, 0.8)
          + leaf(300, 300, 30) + leaf(450, 170, -20, "#c3e6b4") + leaf(700, 260, 60) + leaf(620, 200, 10, "#c3e6b4")
          + motion(330, 470, 60, 18)
          + pet("panda-sad", 160, 590, 220) + pet("dog-sad", 710, 595, 140)
          + bang(150, 250) + bang(185, 250))
    # 4: the tent stands again; both lie inside its open door, in sleeping bags, looking at the stars
    p4 = (camp_night() + camp_moon(690, 90) + shooting_star(330, 80)
          + big_star(150, 120) + big_star(470, 60, 12) + big_star(560, 160, 16) + big_star(250, 200, 12) + big_star(760, 220, 12)
          + night_hills(400) + night_pine(70, 440, 0.75) + night_pine(745, 430, 0.7)
          + tent(400, 540, 1.3, "lit")
          + leaning("panda-happy", 340, 548, 155, -12) + leaning("dog-happy", 466, 550, 145, 12)
          + sleeping_bag(338, 500, "#ffb3c1", 130, 62) + sleeping_bag(468, 502, "#b5e8a8", 124, 60)
          + look_line(320, 390, 250, 220) + look_line(480, 390, 550, 185))
    return [p1, p2, p3, p4]
STORIES = {
    "pic-breakfast": story_breakfast,
    "pic-ball": story_ball,
    "pic-mrt": story_mrt,
    "pic-cookie": story_cookie,
    "pic-camp": story_camp,
}


def render(name):
    os.makedirs(story_art.OUT, exist_ok=True)
    files = []
    for i, body in enumerate(STORIES[name](), start=1):
        body += number_badge(i)
        png = cairosvg.svg2png(bytestring=frame(body).encode("utf-8"), output_width=W, output_height=H)
        img = Image.open(io.BytesIO(png)).convert("RGB")
        path = os.path.join(story_art.OUT, f"{name}-{i}.webp")
        img.save(path, "WEBP", quality=82, method=6)
        files.append(os.path.relpath(path, story_art.ROOT))
    return files


if __name__ == "__main__":
    names = sys.argv[1:] or list(STORIES)
    print(json.dumps({n: render(n) for n in names}, ensure_ascii=False, indent=1))
