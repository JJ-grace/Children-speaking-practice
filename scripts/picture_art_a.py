#!/usr/bin/env python3
"""Draw the pictures for five 看圖說話 stories (group a):
pic-market, pic-store, pic-park, pic-snack, pic-fish.

Uses the pieces and the painted friends from story_art.py and adds the props
these stories need. Writes img/stories/<id>-1.webp ... <id>-4.webp.
It only runs on a developer's computer. Needs: Python 3, Pillow, cairosvg.

    python3 scripts/picture_art_a.py              # all five stories
    python3 scripts/picture_art_a.py pic-fish     # one story
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import story_art  # noqa: E402
from story_art import *  # noqa: E402,F401,F403
from story_art import (INK, W, H, OUT, ROOT, cairosvg, frame, io, json,  # noqa: E402
                       math, number_badge, Image)

CJK = "WenQuanYi Zen Hei, Noto Sans CJK TC, PingFang TC, sans-serif"

# Where the strawberry sits in each "-eat" sprite (256 px sprite): centre and size.
# Drawing another food over it makes the friend hold that food instead.
HELD = {
    "rabbit": (98, 167, 34),
    "panda": (93, 152, 40),
    "bobo": (92, 152, 40),
    "dog": (98, 156, 40),
}


def at(x, y, size, sx, sy, flip=False):
    """Page position of a point (sx, sy) of the 256 px sprite drawn by pet(x, y, size, flip)."""
    left = x - size / 2
    top = y - size * 0.95
    k = size / 256
    px = left + (256 - sx) * k if flip else left + sx * k
    return px, top + sy * k


def holding(kind, x, y, size, draw, flip=False):
    """The friend's '-eat' pose with draw(cx, cy, scale) put over the strawberry in its hands."""
    sx, sy, s = HELD[kind]
    cx, cy = at(x, y, size, sx, sy, flip)
    return pet(kind + "-eat", x, y, size, flip) + draw(cx, cy, s * size / 256 / 40)


# ---------- night and lights ----------

def night_sky(top="#26305e", bottom="#4b4f86"):
    stars = "".join(sparkle(sx, sy, s, "#fff3b0") for sx, sy, s in
                    [(90, 140, 0.5), (230, 70, 0.6), (380, 120, 0.45), (470, 50, 0.55), (300, 200, 0.4), (720, 200, 0.45)])
    return (f'<defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient></defs>'
            f'<rect width="{W}" height="{H}" fill="url(#night)"/>' + stars)


def moon(x, y, r=40, bg="#2b3466"):
    return (f'<circle cx="{x}" cy="{y}" r="{r + 16}" fill="#fff3b0" opacity="0.18"/>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff3b0" stroke="#e9d27a" stroke-width="3"/>'
            f'<circle cx="{x + r * 0.45}" cy="{y - r * 0.25}" r="{r * 0.85}" fill="{bg}"/>')


def dusk_sky():
    return (f'<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="#4a4f8c"/><stop offset="0.55" stop-color="#b98bb4"/>'
            f'<stop offset="1" stop-color="#f6b98a"/></linearGradient></defs>'
            f'<rect width="{W}" height="{H}" fill="url(#dusk)"/>')


def lantern(x, y, s=1.0, color="#f0605d", glow=True):
    """x, y is where the lantern hangs from."""
    g = f'<circle cx="0" cy="46" r="62" fill="#ffd98a" opacity="0.35"/>' if glow else ""
    return (f'<g transform="translate({x},{y}) scale({s})">' + g +
            f'<line x1="0" y1="0" x2="0" y2="12" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="-16" y="10" width="32" height="10" rx="3" fill="#f6c453" stroke="{INK}" stroke-width="3"/>'
            f'<ellipse cx="0" cy="46" rx="36" ry="30" fill="{color}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-18 22 Q-30 46 -18 70 M0 18 V74 M18 22 Q30 46 18 70" fill="none" stroke="#c94a4a" stroke-width="2.5"/>'
            f'<ellipse cx="-12" cy="36" rx="7" ry="11" fill="#ffffff" opacity="0.45"/>'
            f'<rect x="-16" y="72" width="32" height="10" rx="3" fill="#f6c453" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-6 82 V104 M0 82 V108 M6 82 V104" stroke="#f6c453" stroke-width="3" stroke-linecap="round"/>'
            '</g>')


def lantern_line(x1, x2, y, sag, n, s=0.8, colors=("#f0605d", "#ffb347", "#f0605d", "#ff8fa3")):
    """A string between two points with n lanterns hanging from it."""
    out = [f'<path d="M{x1} {y} Q{(x1 + x2) / 2} {y + sag * 2} {x2} {y}" fill="none" stroke="{INK}" stroke-width="3"/>']
    for i in range(n):
        t = (i + 1) / (n + 1)
        lx = x1 + (x2 - x1) * t
        ly = y + 2 * sag * t * (1 - t) * 2
        out.append(lantern(lx, ly, s, colors[i % len(colors)]))
    return "".join(out)


def bulbs(x1, x2, y, sag=20, n=10):
    out = [f'<path d="M{x1} {y} Q{(x1 + x2) / 2} {y + sag * 2} {x2} {y}" fill="none" stroke="{INK}" stroke-width="2"/>']
    for i in range(n):
        t = (i + 0.5) / n
        bx = x1 + (x2 - x1) * t
        by = y + 4 * sag * t * (1 - t) + 6
        c = ["#fff3b0", "#ffd877", "#ffb3c1"][i % 3]
        out.append(f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="13" fill="{c}" opacity="0.35"/>'
                   f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="6" fill="{c}" stroke="{INK}" stroke-width="1.5"/>')
    return "".join(out)


def stall(x, y, w=240, awning=("#f0605d", "#ffffff"), goods="", counter="#f3d9b5"):
    """A night-market stall. x, y is the middle of its foot."""
    n = 6
    sw = (w + 20) / n
    stripes = "".join(
        f'<path d="M{x - w / 2 - 10 + i * sw:.1f} {y - 230} h{sw:.1f} v30 q{-sw / 2:.1f} 16 {-sw:.1f} 0 z" '
        f'fill="{awning[i % 2]}" stroke="{INK}" stroke-width="3"/>' for i in range(n))
    return (f'<rect x="{x - w / 2}" y="{y - 210}" width="12" height="210" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x + w / 2 - 12}" y="{y - 210}" width="12" height="210" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - w / 2 - 10}" y="{y - 250}" width="{w + 20}" height="22" rx="6" fill="{awning[0]}" stroke="{INK}" stroke-width="3"/>'
            + stripes + goods +
            f'<rect x="{x - w / 2 - 6}" y="{y - 100}" width="{w + 12}" height="100" rx="10" fill="{counter}" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - w / 2 + 10}" y="{y - 84}" width="{w - 20}" height="14" rx="6" fill="#ffffff" opacity="0.5"/>')


def dumpling(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-24 8 Q-26 -20 0 -22 Q26 -20 24 8 Q0 16 -24 8 Z" fill="#fff8ea" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M-14 -16 q3 8 0 14 M-4 -21 q3 9 0 16 M6 -21 q3 9 0 16 M15 -16 q3 8 0 14" fill="none" stroke="#d9c1a3" stroke-width="2.5" stroke-linecap="round"/>'
            '</g>')


def steam(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.85">'
            '<path d="M-20 0 q10 -14 0 -28 q-10 -14 0 -28"/><path d="M0 -6 q10 -14 0 -28 q-10 -14 0 -28"/>'
            '<path d="M20 0 q10 -14 0 -28 q-10 -14 0 -28"/></g>')


def dumpling_box(x, y, s=1.0, n=6, empty=False):
    """A take-away paper box of dumplings; x, y is the middle of its bottom."""
    inside = ""
    if not empty:
        spots = [(-36, -36), (0, -38), (36, -36), (-18, -52), (18, -52), (0, -24)][:n]
        inside = "".join(dumpling(dx, dy, 0.75) for dx, dy in spots)
    else:
        inside = (f'<line x1="-30" y1="-70" x2="40" y2="-44" stroke="#c99a72" stroke-width="5" stroke-linecap="round"/>'
                  f'<line x1="-24" y1="-78" x2="46" y2="-52" stroke="#c99a72" stroke-width="5" stroke-linecap="round"/>')
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-70 -40 L-80 -70 H80 L70 -40 Z" fill="#f3e2c4" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            + inside +
            f'<path d="M-66 -40 H66 L56 0 H-56 Z" fill="#f7ead2" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M-40 -24 h80" stroke="#f0a35e" stroke-width="6" stroke-linecap="round"/>'
            '</g>')


def coin(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<circle r="16" fill="#ffd34d" stroke="#c99a2e" stroke-width="3"/>'
            f'<circle r="9" fill="none" stroke="#e9b44c" stroke-width="2.5"/></g>')


def bubble(x, y, w, h, tail_x, tail_y, inner=""):
    """A speech bubble with its tail pointing at (tail_x, tail_y)."""
    return (f'<path d="M{x + w * 0.3} {y + h - 4} L{tail_x} {tail_y} L{x + w * 0.5} {y + h - 4} Z" fill="#ffffff" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h / 2}" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M{x + w * 0.3 + 3} {y + h - 4} L{x + w * 0.5 - 3} {y + h - 4}" stroke="#ffffff" stroke-width="5"/>'
            + inner)


def thought(x, y, w, h, to_x, to_y, inner=""):
    """A thought cloud; little circles lead down to (to_x, to_y)."""
    dots = "".join(f'<circle cx="{to_x + (x + w * 0.3 - to_x) * t:.1f}" cy="{to_y + (y + h - to_y) * t:.1f}" r="{5 + 7 * t:.1f}" '
                   f'fill="#ffffff" stroke="{INK}" stroke-width="3"/>' for t in (0.25, 0.55, 0.85))
    return (dots + f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h / 2.2}" fill="#ffffff" stroke="{INK}" stroke-width="4"/>' + inner)


def say(x, y, text, size=40, color="#e0766f"):
    return (f'<text x="{x}" y="{y}" text-anchor="middle" font-family="{CJK}" font-size="{size}" '
            f'font-weight="bold" fill="{color}">{text}</text>')


# ---------- shop ----------

def juice(x, y, s=1.0, color="#ffa94d", straw=False, angle=0):
    """A bottle of orange juice; x, y is the middle of the bottle."""
    st = (f'<path d="M6 -52 L18 -84" stroke="#ff7b8a" stroke-width="5" stroke-linecap="round"/>' if straw else "")
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">' + st +
            f'<rect x="-9" y="-50" width="18" height="12" rx="3" fill="#7cc576" stroke="{INK}" stroke-width="2.5"/>'
            f'<path d="M-8 -38 Q-8 -28 -18 -20 V40 Q-18 48 -10 48 H10 Q18 48 18 40 V-20 Q8 -28 8 -38 Z" fill="#fffaf0" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M-16 -6 H16 V40 Q16 46 10 46 H-10 Q-16 46 -16 40 Z" fill="{color}"/>'
            f'<rect x="-14" y="2" width="28" height="22" rx="4" fill="#ffffff" stroke="{INK}" stroke-width="2"/>'
            f'<circle cx="0" cy="13" r="7" fill="#ffa94d" stroke="#e08a2e" stroke-width="2"/>'
            f'<path d="M0 6 l3 -4" stroke="#7cc576" stroke-width="2.5"/>'
            f'<path d="M-18 -20 V40 Q-18 48 -10 48 H10 Q18 48 18 40 V-20" fill="none" stroke="{INK}" stroke-width="3"/>'
            '</g>')


def store_front(x, y, door_open=True):
    """A corner convenience store; x, y is the middle of its foot."""
    shelves = "".join(
        f'<rect x="{x + dx}" y="{y - 192 + row * 40}" width="16" height="22" rx="3" fill="{c}" stroke="{INK}" stroke-width="1.5"/>'
        for row in range(3) for dx, c in [(-200, "#ff9aa8"), (-178, "#ffd877"), (-156, "#a6d4f5"), (-134, "#b5e8a8"), (-112, "#c9b6f2")])
    door = (f'<rect x="{x + 10}" y="{y - 200}" width="80" height="200" fill="#4f4252" opacity="0.25"/>'
            f'<rect x="{x + 90}" y="{y - 200}" width="80" height="200" fill="#dff1ff" stroke="{INK}" stroke-width="3" opacity="0.9"/>'
            f'<rect x="{x + 140}" y="{y - 200}" width="80" height="200" fill="#dff1ff" stroke="{INK}" stroke-width="3" opacity="0.9"/>'
            if door_open else
            f'<rect x="{x + 10}" y="{y - 200}" width="80" height="200" fill="#dff1ff" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x + 90}" y="{y - 200}" width="80" height="200" fill="#dff1ff" stroke="{INK}" stroke-width="3"/>')
    return (f'<rect x="{x - 260}" y="{y - 330}" width="520" height="330" rx="8" fill="#fffaf2" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - 260}" y="{y - 330}" width="520" height="80" rx="8" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - 260}" y="{y - 330}" width="520" height="80" rx="8" fill="#8fd0d6"/>'
            + "".join(f'<path d="M{x - 260 + i * 52} {y - 250} h52 v26 q-26 16 -52 0 z" fill="{"#ffffff" if i % 2 else "#ff9aa8"}" stroke="{INK}" stroke-width="3"/>' for i in range(10)) +
            f'<g transform="translate({x},{y - 290})"><path d="M-22 -12 H22 L18 24 H-18 Z" fill="#ffd877" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M-10 -12 q0 -16 10 -16 q10 0 10 16" fill="none" stroke="{INK}" stroke-width="3"/></g>'
            f'<rect x="{x - 260}" y="{y - 330}" width="520" height="80" rx="8" fill="none" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - 230}" y="{y - 210}" width="200" height="150" rx="6" fill="#dff1ff" stroke="{INK}" stroke-width="4"/>'
            + shelves +
            f'<line x1="{x - 230}" y1="{y - 130}" x2="{x - 30}" y2="{y - 130}" stroke="{INK}" stroke-width="2"/>'
            f'<line x1="{x - 230}" y1="{y - 90}" x2="{x - 30}" y2="{y - 90}" stroke="{INK}" stroke-width="2"/>'
            + door +
            f'<rect x="{x + 6}" y="{y - 206}" width="218" height="206" fill="none" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - 240}" y="{y - 50}" width="220" height="50" fill="#f3e2c4" stroke="{INK}" stroke-width="3"/>')


def store_inside(wall="#fdf6ea", floor="#e9e2d6"):
    tiles = "".join(f'<line x1="{i * 100}" y1="430" x2="{i * 100 - 60}" y2="600" stroke="#d8cfc0" stroke-width="2"/>' for i in range(1, 10))
    return (room(wall, floor, 430) + tiles +
            f'<rect x="0" y="0" width="{W}" height="26" fill="#8fd0d6"/>'
            + "".join(f'<path d="M{i * 50} 26 h50 v14 q-25 12 -50 0 z" fill="{"#ffffff" if i % 2 else "#ff9aa8"}" stroke="{INK}" stroke-width="2"/>' for i in range(16)))


def fridge(x, y, w=300, h=330, bottles=True, gap=None):
    """A drinks fridge with glass doors; x, y is the middle of its foot. gap: index of a missing bottle."""
    out = [f'<rect x="{x - w / 2}" y="{y - h}" width="{w}" height="{h}" rx="12" fill="#e6eef5" stroke="{INK}" stroke-width="4"/>'
           f'<rect x="{x - w / 2 + 14}" y="{y - h + 14}" width="{w - 28}" height="{h - 50}" rx="6" fill="#d6ecfa" stroke="{INK}" stroke-width="3"/>']
    colors = ["#ffa94d", "#ff9aa8", "#b5e8a8", "#ffa94d", "#a6d4f5"]
    if bottles:
        idx = 0
        for row in range(3):
            sy = y - h + 100 + row * 92
            out.append(f'<line x1="{x - w / 2 + 14}" y1="{sy + 30}" x2="{x + w / 2 - 14}" y2="{sy + 30}" stroke="{INK}" stroke-width="3"/>')
            for col in range(5):
                bx = x - w / 2 + 44 + col * (w - 88) / 4
                if gap is not None and idx == gap:
                    idx += 1
                    continue
                out.append(juice(bx, sy - 18, 0.55, colors[(col + row) % 5]))
                idx += 1
    out.append(f'<line x1="{x}" y1="{y - h + 14}" x2="{x}" y2="{y - 36}" stroke="{INK}" stroke-width="3"/>'
               f'<rect x="{x - 14}" y="{y - h / 2 - 30}" width="8" height="60" rx="4" fill="#b8c4cf" stroke="{INK}" stroke-width="2"/>'
               f'<rect x="{x + 6}" y="{y - h / 2 - 30}" width="8" height="60" rx="4" fill="#b8c4cf" stroke="{INK}" stroke-width="2"/>'
               f'<path d="M{x - w / 2 + 30} {y - h + 30} l40 60 M{x + 20} {y - h + 30} l40 60" stroke="#ffffff" stroke-width="6" opacity="0.6"/>')
    return "".join(out)


def shop_shelf(x, y, w=240):
    items = []
    colors = ["#ff9aa8", "#ffd877", "#a6d4f5", "#b5e8a8", "#c9b6f2", "#ffc58a"]
    for row in range(3):
        sy = y - 70 - row * 70
        items.append(f'<rect x="{x - w / 2}" y="{sy}" width="{w}" height="10" fill="#e9b98d" stroke="{INK}" stroke-width="2"/>')
        for i in range(int(w // 36)):
            c = colors[(i + row * 2) % 6]
            items.append(f'<rect x="{x - w / 2 + 8 + i * 36}" y="{sy - 40}" width="28" height="40" rx="5" fill="{c}" stroke="{INK}" stroke-width="2"/>')
    return (f'<rect x="{x - w / 2 - 10}" y="{y - 280}" width="{w + 20}" height="280" rx="8" fill="#f7efe2" stroke="{INK}" stroke-width="4"/>'
            + "".join(items))


def counter(x, y, w=380):
    """Shop counter with a till; x, y is the middle of its foot."""
    return (f'<rect x="{x - w / 2}" y="{y - 150}" width="{w}" height="150" rx="10" fill="#f6d7a8" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - w / 2 - 10}" y="{y - 160}" width="{w + 20}" height="22" rx="8" fill="#e9b98d" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - w / 2 + 30}" y="{y - 120}" width="{w - 60}" height="70" rx="10" fill="#ffffff" opacity="0.4"/>'
            # till
            f'<rect x="{x + w / 2 - 130}" y="{y - 240}" width="110" height="80" rx="10" fill="#cfd8e3" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x + w / 2 - 118}" y="{y - 228}" width="86" height="28" rx="5" fill="#bfe8c5" stroke="{INK}" stroke-width="3"/>'
            + "".join(f'<circle cx="{x + w / 2 - 108 + c * 22}" cy="{y - 184 + r * 0}" r="6" fill="#ffffff" stroke="{INK}" stroke-width="2"/>'
                      for c in range(4) for r in range(1)) +
            f'<rect x="{x + w / 2 - 118}" y="{y - 170}" width="86" height="10" rx="4" fill="#ffffff" stroke="{INK}" stroke-width="2"/>')


def bench(x, y, w=260):
    return (f'<rect x="{x - w / 2}" y="{y - 60}" width="{w}" height="18" rx="7" fill="#e9b98d" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - w / 2}" y="{y - 110}" width="{w}" height="16" rx="7" fill="#e9b98d" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - w / 2 + 16}" y="{y - 110}" width="12" height="110" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x + w / 2 - 28}" y="{y - 110}" width="12" height="110" fill="#c99a72" stroke="{INK}" stroke-width="3"/>')


# ---------- park ----------

def park_gate(x, y):
    """An arch over the park path; x, y is the middle of its foot."""
    return (f'<rect x="{x - 150}" y="{y - 230}" width="26" height="230" rx="6" fill="#c99a72" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x + 124}" y="{y - 230}" width="26" height="230" rx="6" fill="#c99a72" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M{x - 170} {y - 220} Q{x} {y - 320} {x + 170} {y - 220} L{x + 170} {y - 190} Q{x} {y - 286} {x - 170} {y - 190} Z" '
            f'fill="#a7d69a" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            + flowers([(x - 110, y - 240, "#ffb3c1"), (x - 40, y - 268, "#ffd877"), (x + 40, y - 268, "#c9b6f2"), (x + 110, y - 240, "#ffb3c1")]))


def calendar(x, y, s=1.0):
    """A calendar page showing 日 (Sunday) in red."""
    rings = "".join(f'<rect x="{dx - 4}" y="-8" width="8" height="20" rx="4" fill="#b8c4cf" stroke="{INK}" stroke-width="2"/>' for dx in (-22, 22))
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-50" y="0" width="100" height="104" rx="10" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M-50 10 q0 -10 10 -10 h80 q10 0 10 10 v20 h-100 z" fill="#f08a8a" stroke="{INK}" stroke-width="4"/>'
            + rings + f'<text x="0" y="88" text-anchor="middle" font-family="{CJK}" font-weight="bold" font-size="56" fill="#e0505b">日</text>'
            '</g>')


def path_loop(cx, cy):
    """A dashed loop on the grass: the way the dog ran round and round."""
    return (f'<path d="M{cx - 250} {cy + 30} C{cx - 250} {cy - 70} {cx - 60} {cy - 70} {cx - 40} {cy} '
            f'S{cx + 180} {cy + 80} {cx + 230} {cy - 10}" fill="none" stroke="#ffffff" stroke-width="7" '
            f'stroke-dasharray="4 18" stroke-linecap="round"/>')


def paws(points):
    out = []
    for x, y, a in points:
        out.append(f'<g transform="translate({x},{y}) rotate({a})" fill="#a98b74" opacity="0.7">'
                   '<ellipse cx="0" cy="4" rx="8" ry="7"/><circle cx="-8" cy="-6" r="3.5"/><circle cx="0" cy="-9" r="3.5"/>'
                   '<circle cx="8" cy="-6" r="3.5"/></g>')
    return "".join(out)


def wave_hand(x, y, flip=False):
    """Little arcs beside a raised paw: waving goodbye."""
    k = -1 if flip else 1
    return (f'<g fill="none" stroke="#fff3b0" stroke-width="5" stroke-linecap="round">'
            f'<path d="M{x} {y - 22} q{14 * k} 22 0 44"/><path d="M{x + 16 * k} {y - 34} q{20 * k} 34 0 68"/></g>')


def small_house(x, y, s=0.6, lit=True):
    win = "#ffe28a" if lit else "#fff6c7"
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-90" y="-150" width="180" height="150" rx="8" fill="#e6d5f0" stroke="{INK}" stroke-width="5"/>'
            f'<path d="M-112 -146 L0 -236 L112 -146 Z" fill="#b88aa8" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
            f'<rect x="-24" y="-84" width="48" height="84" rx="6" fill="#c99a72" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="-74" y="-120" width="40" height="38" rx="5" fill="{win}" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="34" y="-120" width="40" height="38" rx="5" fill="{win}" stroke="{INK}" stroke-width="4"/></g>')


# ---------- home ----------

def clock(x, y, r=46, hour=3):
    a = math.radians(hour * 30 - 90)
    ticks = "".join(f'<circle cx="{x + math.cos(math.radians(i * 30)) * (r - 10):.1f}" cy="{y + math.sin(math.radians(i * 30)) * (r - 10):.1f}" r="3" fill="{INK}"/>'
                    for i in range(12))
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" stroke="{INK}" stroke-width="5"/>' + ticks +
            f'<line x1="{x}" y1="{y}" x2="{x + math.cos(a) * r * 0.5:.1f}" y2="{y + math.sin(a) * r * 0.5:.1f}" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
            f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y - r * 0.72}" stroke="#e0766f" stroke-width="4" stroke-linecap="round"/>'
            f'<circle cx="{x}" cy="{y}" r="5" fill="{INK}"/>')


def plate(x, y, s=1.0, n=5, hot=True, empty=False):
    """A plate of dumplings; x, y is the middle of the plate."""
    spots = [(-34, -8), (0, -12), (34, -8), (-17, -24), (17, -24)][:n]
    food = "" if empty else "".join(dumpling(dx, dy, 0.8) for dx, dy in spots)
    st = steam(0, -44, 0.8) if hot and not empty else ""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="4" rx="74" ry="20" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            f'<ellipse cx="0" cy="2" rx="52" ry="12" fill="none" stroke="#a6d4f5" stroke-width="3"/>' + food + st + '</g>')


def tummy_rumble(x, y):
    return (f'<g fill="none" stroke="#f3a24b" stroke-width="4" stroke-linecap="round">'
            f'<path d="M{x} {y} q8 -8 16 0 q8 8 16 0 q8 -8 16 0"/>'
            f'<path d="M{x + 6} {y + 18} q8 -8 16 0 q8 8 16 0"/></g>')


def sink(x, y, w=300):
    """A kitchen sink with a tap and bubbles; x, y is the middle of the worktop's top."""
    bub = "".join(f'<circle cx="{x + dx}" cy="{y + dy}" r="{r}" fill="#ffffff" stroke="#a6d4f5" stroke-width="2.5"/>'
                  for dx, dy, r in [(-80, -6, 16), (-50, -14, 20), (-14, -8, 18), (20, -16, 22), (56, -6, 16), (86, -12, 13),
                                    (-110, -30, 10), (110, -36, 11), (130, -70, 8)])
    return (f'<rect x="{x - w / 2 - 40}" y="{y}" width="{w + 80}" height="{H - y}" fill="#f3e2c4" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - w / 2 - 50}" y="{y - 8}" width="{w + 100}" height="20" rx="6" fill="#d9e4ec" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - w / 2 + 10}" y="{y + 40}" width="{w / 2 - 20}" height="{H - y - 60}" rx="8" fill="#f7ead2" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x + 10}" y="{y + 40}" width="{w / 2 - 20}" height="{H - y - 60}" rx="8" fill="#f7ead2" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M{x + w / 2 - 40} {y - 8} V{y - 90} Q{x + w / 2 - 40} {y - 110} {x + w / 2 - 70} {y - 110} H{x + w / 2 - 100} V{y - 90}" '
            f'fill="none" stroke="{INK}" stroke-width="14" stroke-linejoin="round"/>'
            f'<path d="M{x + w / 2 - 40} {y - 8} V{y - 90} Q{x + w / 2 - 40} {y - 110} {x + w / 2 - 70} {y - 110} H{x + w / 2 - 100} V{y - 90}" '
            f'fill="none" stroke="#c9d6e0" stroke-width="8" stroke-linejoin="round"/>'
            f'<path d="M{x + w / 2 - 100} {y - 84} q-4 20 2 40 M{x + w / 2 - 94} {y - 84} q4 20 -2 40" stroke="#8cc1e3" stroke-width="4" fill="none"/>'
            + bub)


def bowl(x, y, s=1.0, color="#ffffff"):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-40 -20 Q-40 20 0 22 Q40 20 40 -20 Z" fill="{color}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<ellipse cx="0" cy="-20" rx="40" ry="9" fill="#f1f7fb" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-24 -2 q24 10 48 0" fill="none" stroke="#a6d4f5" stroke-width="3"/></g>')


def stool(x, y):
    return (f'<rect x="{x - 60}" y="{y - 70}" width="120" height="20" rx="8" fill="#ffc58a" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M{x - 46} {y - 50} L{x - 54} {y} M{x + 46} {y - 50} L{x + 54} {y}" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
            f'<path d="M{x - 46} {y - 50} L{x - 54} {y} M{x + 46} {y - 50} L{x + 54} {y}" stroke="#ffc58a" stroke-width="6" stroke-linecap="round"/>')


# ---------- goldfish ----------

def bubbles(points, color="#bfe3f5"):
    return "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" fill-opacity="0.75" stroke="{color}" stroke-width="3"/>'
                   f'<path d="M{x - r * 0.5} {y - r * 0.2} a{r * 0.55} {r * 0.55} 0 0 1 {r * 0.45} {-r * 0.35}" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>'
                   for x, y, r in points)


_CLIP = [0]


def fish_bowl(cx, cy, r, inner=""):
    """A round glass fish bowl; cx, cy is the middle of the ball. `inner` (fish, flakes) is drawn in the water."""
    _CLIP[0] += 1
    cid = f"bowlclip{_CLIP[0]}"
    ox, oy = r * 0.694, cy - r * 0.72          # rim (opening) half width and height
    wx, wy = r * 0.893, cy - r * 0.45          # water line
    glass = f'M{cx - ox:.1f} {oy:.1f} A{r} {r} 0 1 0 {cx + ox:.1f} {oy:.1f}'
    water = f'M{cx - wx:.1f} {wy:.1f} A{r} {r} 0 1 0 {cx + wx:.1f} {wy:.1f} Z'
    pebbles = "".join(f'<circle cx="{cx + dx * r:.1f}" cy="{cy + dy * r:.1f}" r="{rr * r:.1f}" fill="{c}"/>'
                      for dx, dy, rr, c in [(-0.5, 0.8, 0.09, "#f5c9a0"), (-0.3, 0.86, 0.08, "#c9b6f2"), (-0.1, 0.82, 0.09, "#b5e8a8"),
                                             (0.12, 0.87, 0.08, "#ffd877"), (0.32, 0.82, 0.09, "#ff9aa8"), (0.52, 0.78, 0.07, "#a6d4f5"),
                                             (0.0, 0.94, 0.08, "#f5c9a0"), (-0.6, 0.7, 0.06, "#ffd877"), (0.62, 0.66, 0.06, "#c9b6f2")])
    weed = (f'<path d="M{cx - 0.55 * r:.1f} {cy + 0.72 * r:.1f} q-{0.12 * r:.1f} -{0.2 * r:.1f} 0 -{0.36 * r:.1f} q{0.12 * r:.1f} -{0.16 * r:.1f} 0 -{0.34 * r:.1f}" '
            f'fill="none" stroke="#7cc27a" stroke-width="{max(4, r * 0.06):.1f}" stroke-linecap="round"/>'
            f'<path d="M{cx + 0.6 * r:.1f} {cy + 0.62 * r:.1f} q{0.1 * r:.1f} -{0.18 * r:.1f} 0 -{0.3 * r:.1f}" '
            f'fill="none" stroke="#7cc27a" stroke-width="{max(4, r * 0.06):.1f}" stroke-linecap="round"/>')
    return (f'<defs><clipPath id="{cid}"><path d="{water}"/></clipPath></defs>'
            f'<ellipse cx="{cx}" cy="{cy + r * 0.98:.1f}" rx="{r * 0.62:.1f}" ry="{r * 0.09:.1f}" fill="#000000" opacity="0.08"/>'
            f'<path d="{glass}" fill="#eef8ff" fill-opacity="0.7"/>'
            f'<path d="{water}" fill="#a9dcf5"/>'
            f'<g clip-path="url(#{cid})">{pebbles}{weed}</g>'
            f'<line x1="{cx - wx:.1f}" y1="{wy:.1f}" x2="{cx + wx:.1f}" y2="{wy:.1f}" stroke="#6fb2dc" stroke-width="3"/>'
            + inner +
            f'<path d="{glass}" fill="none" stroke="{INK}" stroke-width="4"/>'
            f'<ellipse cx="{cx}" cy="{oy:.1f}" rx="{ox:.1f}" ry="{r * 0.1:.1f}" fill="none" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M{cx - r * 0.62:.1f} {cy - r * 0.2:.1f} A{r * 0.75:.1f} {r * 0.75:.1f} 0 0 0 {cx - r * 0.42:.1f} {cy + r * 0.5:.1f}" '
            f'fill="none" stroke="#ffffff" stroke-width="{max(4, r * 0.06):.1f}" stroke-linecap="round" opacity="0.85"/>')


def goldfish(x, y, s=1.0, flip=False, angle=0, mouth="smile", full=False, eye="open"):
    """A red goldfish facing right (left when flip); x, y is the middle of its body."""
    ry = 30 if full else 23
    rx = 36 if full else 34
    f = -1 if flip else 1
    mouths = {
        "smile": f'<path d="M{rx - 8} 5 q5 4 9 -1" fill="none" stroke="{INK}" stroke-width="2.5" stroke-linecap="round"/>',
        "open": f'<ellipse cx="{rx - 1}" cy="2" rx="5" ry="6" fill="#a8323a" stroke="{INK}" stroke-width="2.5"/>',
    }
    eyes = {
        "open": (f'<circle cx="{rx - 16}" cy="-7" r="7" fill="#ffffff" stroke="{INK}" stroke-width="2"/>'
                 f'<circle cx="{rx - 14}" cy="-7" r="4" fill="#3a2a22"/><circle cx="{rx - 13}" cy="-9" r="1.5" fill="#ffffff"/>'),
        "happy": f'<path d="M{rx - 22} -6 q6 -8 12 0" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>',
    }
    belly = f'<path d="M{-rx * 0.8:.1f} {ry * 0.35:.1f} Q0 {ry * 1.05:.1f} {rx * 0.8:.1f} {ry * 0.35:.1f} Q0 {ry * 0.7:.1f} {-rx * 0.8:.1f} {ry * 0.35:.1f} Z" fill="#ffb59a"/>'
    gill = f'<path d="M{rx * 0.3:.1f} {-ry * 0.62:.1f} Q{rx * 0.12:.1f} 0 {rx * 0.3:.1f} {ry * 0.62:.1f}" fill="none" stroke="#c23b33" stroke-width="2.5" stroke-linecap="round"/>'
    scales = gill
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({f * s},{s})">'
            f'<path d="M{-rx + 6} 0 C{-rx - 14} -26 {-rx - 40} -34 {-rx - 36} -10 Q{-rx - 28} 0 {-rx - 36} 10 C{-rx - 40} 34 {-rx - 14} 26 {-rx + 6} 0 Z" '
            f'fill="#ff8a5c" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M{-rx - 30} -14 L{-rx - 8} -3 M{-rx - 30} 14 L{-rx - 8} 3" stroke="#e8553f" stroke-width="2"/>'
            f'<path d="M-12 {-ry + 3} Q-2 {-ry - 18} 14 {-ry + 2} Z" fill="#ff8a5c" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<ellipse cx="0" cy="0" rx="{rx}" ry="{ry}" fill="#f0503c" stroke="{INK}" stroke-width="3"/>'
            + belly + scales +
            f'<path d="M{rx * 0.05:.1f} {ry * 0.2:.1f} q-8 16 -22 14 q6 -10 22 -14 Z" fill="#ff8a5c" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
            + eyes[eye] + mouths[mouth] +
            (f'<ellipse cx="{rx - 22}" cy="6" rx="5" ry="3" fill="#ff9aa8" opacity="0.9"/>' if full or eye == "happy" else "")
            + '</g>')


def flakes(points):
    """Fish food flakes: (x, y, size) each."""
    cols = ["#f6a04d", "#e8553f", "#ffd36b", "#a5c86a"]
    return "".join(f'<path transform="translate({x},{y}) rotate({(i * 47) % 90}) scale({s})" d="M-6 -4 L5 -6 L7 4 L-4 6 Z" '
                   f'fill="{cols[i % 4]}" stroke="#b9774a" stroke-width="1.2"/>' for i, (x, y, s) in enumerate(points))


def food_can(cx, cy, s=1.0, angle=0):
    """A small fish food canister with a fish on its label; cx, cy is its middle."""
    return (f'<g transform="translate({cx},{cy}) rotate({angle}) scale({s})">'
            f'<rect x="-22" y="-34" width="44" height="66" rx="8" fill="#ffd877" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="-22" y="-10" width="44" height="26" fill="#ffffff" stroke="{INK}" stroke-width="2"/>'
            f'<ellipse cx="-2" cy="3" rx="9" ry="6" fill="#f0503c"/><path d="M6 3 l8 -6 v12 z" fill="#f0503c"/>'
            f'<rect x="-25" y="-44" width="50" height="14" rx="5" fill="#7cc0ef" stroke="{INK}" stroke-width="3"/>'
            '</g>')


def cabinet(x, y, w=300):
    """A low wooden cabinet; x, y is the middle of its top."""
    return (f'<rect x="{x - w / 2}" y="{y}" width="{w}" height="{H - y + 10}" rx="10" fill="#f0c99c" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - w / 2 - 10}" y="{y - 12}" width="{w + 20}" height="20" rx="8" fill="#e9b98d" stroke="{INK}" stroke-width="3"/>'
            f'<line x1="{x}" y1="{y + 8}" x2="{x}" y2="{H}" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="{x - 18}" cy="{y + 50}" r="6" fill="{INK}"/><circle cx="{x + 18}" cy="{y + 50}" r="6" fill="{INK}"/>')


def swim_lines(x, y, s=1.0, flip=False):
    """Little motion lines behind a swimming fish (behind = left when facing right)."""
    f = -1 if flip else 1
    return (f'<g transform="translate({x},{y}) scale({f * s},{s})" stroke="#ffffff" stroke-width="5" stroke-linecap="round" fill="none">'
            '<path d="M0 -16 H-34"/><path d="M6 0 H-44"/><path d="M0 16 H-30"/></g>')


def swim_path(d):
    """A dashed trail showing where the fish swims round and round."""
    return f'<path d="{d}" fill="none" stroke="#ffffff" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/>'


def fish_room():
    return room("#fdf0dc", "#e6c9a8", 400) + window(560, 80) + sun(650, 120, 22)


# ---------- stories ----------

def story_market():
    sky_bg = night_sky() + moon(690, 90)
    ground = (f'<path d="M0 430 Q400 410 {W} 430 V{H} H0 Z" fill="#6b5f7a" stroke="{INK}" stroke-width="3"/>'
              f'<path d="M0 470 Q400 450 {W} 470 V{H} H0 Z" fill="#8a7c92"/>')
    # 1: evening, the two friends walk to the market, which glows far away
    far = (stall(470, 430, 130, ("#f0605d", "#ffe3c2")) + stall(610, 430, 130, ("#ffb347", "#ffffff"))
           + lantern_line(400, 690, 160, 16, 4, 0.5))
    p1 = (sky_bg + ground + far
          + pet("rabbit-happy", 170, 560, 210) + pet("bobo-happy", 340, 570, 170)
          + '<path d="M410 520 h60 m-10 -12 l12 12 l-12 12" fill="none" stroke="#fff3b0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')
    # 2: inside the market, lanterns and lights everywhere
    p2 = (night_sky("#2b3466", "#5a4f86") + ground
          + stall(170, 440, 230, ("#f0605d", "#ffe3c2")) + stall(630, 440, 230, ("#6cc08b", "#ffffff"))
          + bulbs(0, W, 120, 22, 16)
          + lantern_line(-20, 420, 200, 20, 4, 0.85) + lantern_line(380, 820, 200, 20, 4, 0.85)
          + pet("rabbit-jump", 330, 570, 200) + pet("bobo-jump", 490, 575, 170)
          + sparkle(260, 330, 1.2, "#fff3b0") + sparkle(570, 330, 1.2, "#fff3b0") + sparkle(410, 310, 0.9, "#fff3b0")
          + bang(390, 360, 0.9, "#ffd877"))
    # 3: Bobo buys a box of dumplings at the dumpling stall
    goods = (steam(455, 296, 1.0) +
             f'<rect x="370" y="300" width="170" height="70" rx="14" fill="#e9c98f" stroke="{INK}" stroke-width="4"/>'
             f'<rect x="370" y="300" width="170" height="16" rx="6" fill="#d6b277" stroke="{INK}" stroke-width="3"/>'
             + "".join(dumpling(dx, 354, 0.8) for dx in (404, 446, 488)))
    p3 = (night_sky("#2b3466", "#5a4f86") + ground + bulbs(0, W, 70, 18, 14)
          + stall(500, 500, 320, ("#ffb347", "#ffffff"), goods)
          + lantern(340, 90, 0.8) + lantern(660, 90, 0.8, "#ffb347")
          + pet("rabbit-happy", 160, 590, 210)
          + pet("bobo-happy", 450, 600, 190)
          + dumpling_box(600, 402, 0.95)
          + coin(380, 392, 1.0) + coin(414, 396, 1.0)
          + heart(690, 300, 0.8))
    # 4: Rabbit is full (empty box) and says thank you
    p4 = (sky_bg + ground + far
          + pet("rabbit-happy", 220, 580, 240) + pet("bobo-happy", 580, 580, 180)
          + dumpling_box(400, 580, 0.9, empty=True)
          + bubble(100, 180, 200, 90, 200, 340, say(200, 242, "謝謝", 44))
          + heart(330, 380, 0.8) + heart(500, 400, 0.6) + heart(560, 340, 0.5))
    return [p1, p2, p3, p4]


def story_store():
    street = sky() + sun(80, 80, 34) + cloud(470, 70, 0.7) + road(500) + f'<rect y="500" width="{W}" height="100" fill="#d9cfc0"/>'
    # 1: panda walks into the store through the open door
    p1 = (sky() + sun(720, 70, 32) + cloud(130, 70, 0.7)
          + f'<rect y="500" width="{W}" height="100" fill="#e3d9ca" stroke="{INK}" stroke-width="3"/>'
          + store_front(420, 500)
          + paws([(700, 560, -90), (650, 550, -90), (760, 570, -90)])
          + pet("panda-jump", 545, 540, 210, flip=True)
          + '<path d="M700 470 h-50 m12 -12 l-14 12 l14 12" fill="none" stroke="#e0766f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')
    # 2: inside, panda takes a bottle of juice from the fridge (one gap on the shelf)
    p2 = (store_inside() + shop_shelf(130, 430, 200)
          + fridge(560, 440, 320, 360, gap=5)
          + '<path d="M430 250 Q360 220 320 360" fill="none" stroke="#e0766f" stroke-width="5" stroke-dasharray="6 10" stroke-linecap="round"/>'
          + holding("panda", 300, 580, 240, lambda cx, cy, k: juice(cx, cy - 6, k * 1.0))
          + sparkle(240, 330, 0.8) + sparkle(360, 300, 0.6))
    # 3: panda pays at the counter; juice and coins on the counter
    p3 = (store_inside() + shop_shelf(110, 430, 180) + fridge(720, 440, 160, 330, bottles=False)
          + counter(520, 590, 360)
          + juice(420, 396, 0.9)
          + coin(470, 418) + coin(504, 422)
          + pet("panda-happy", 220, 590, 240)
          + coin(330, 330, 0.9)
          + '<path d="M300 380 Q330 280 380 320 T470 390" fill="none" stroke="#e9b44c" stroke-width="5" stroke-dasharray="6 10" stroke-linecap="round"/>'
          + sparkle(600, 300, 0.8) + sparkle(360, 250, 0.6))
    # 4: outside, panda drinks the juice happily
    p4 = (sky() + sun(700, 80) + cloud(160, 90, 0.8) + grass(420) + tree(680, 440, 0.7)
          + bench(360, 560, 320)
          + holding("panda", 360, 520, 220, lambda cx, cy, k: juice(cx, cy - 4, k, straw=True))
          + heart(250, 280) + heart(470, 250, 0.8) + note(520, 330) + note(180, 360, 0.8, "#f08a8a"))
    return [p1, p2, p3, p4]


def story_park():
    park = sky() + cloud(140, 90, 0.9) + cloud(470, 60, 0.7) + grass(400) + flowers([(60, 520, "#ffb3c1"), (360, 570, "#c9b6f2"), (760, 500, "#ffb3c1")])
    # 1: Sunday (calendar 日), dog and cat arrive at the park gate
    p1 = (park + sun(700, 90) + tree(110, 420, 0.6) + tree(700, 430, 0.6)
          + f'<path d="M340 600 Q380 470 400 400 H460 Q470 470 520 600 Z" fill="#e8dcc8" stroke="#cdbb9f" stroke-width="3"/>'
          + park_gate(430, 410)
          + calendar(200, 34, 0.9)
          + pet("dog-happy", 300, 580, 190) + pet("cat-happy", 560, 580, 180, flip=True)
          + note(620, 330, 0.8) + note(220, 330, 0.8, "#f08a8a"))
    # 2: cat flies a kite, very high up
    p2 = (park + sun(330, 90, 34) + tree(730, 420, 0.55)
          + kite(560, 110, 14, 0.55) + string(553, 160, 270, 455, 60)
          + pet("cat-jump", 220, 560, 200)
          + '<path d="M650 280 v-110 m-14 14 l14 -14 l14 14" fill="none" stroke="#9fc4dc" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
          + sparkle(620, 70, 0.8) + sparkle(470, 150, 0.6))
    # 3: dog runs round and round, very happy; cat (with kite) watches
    p3 = (park + sun(700, 90) + tree(100, 420, 0.6)
          + path_loop(400, 500)
          + paws([(170, 520, 60), (210, 480, 30), (280, 470, 0), (600, 540, 140), (650, 520, 100)])
          + speed(335, 430) + pet("dog-jump", 430, 545, 210)
          + pet("cat-happy", 680, 560, 150, flip=True)
          + note(520, 300) + note(310, 290, 0.8, "#f08a8a") + heart(560, 360, 0.7))
    # 4: it gets dark; they wave goodbye and go home
    p4 = (dusk_sky() + moon(640, 90, 36, "#4e5390")
          + sparkle(120, 80, 0.5, "#fff3b0") + sparkle(300, 60, 0.6, "#fff3b0") + sparkle(500, 130, 0.45, "#fff3b0")
          + grass(420, "#8fae86", "#6f8f69")
          + small_house(110, 440, 0.6) + small_house(690, 440, 0.6)
          + pet("dog-jump", 280, 560, 190) + wave_hand(205, 440, flip=True)
          + pet("cat-jump", 520, 560, 180, flip=True) + wave_hand(600, 430))
    return [p1, p2, p3, p4]


def story_snack():
    kitchen = room("#fdf0dc", "#e6c9a8", 400) + window(560, 90) + sun(650, 130, 22)
    # 1: afternoon (clock at 3), rabbit's tummy rumbles; it thinks of food
    p1 = (kitchen + clock(330, 120, 52, 3)
          + pet("rabbit-sad", 520, 590, 280)
          + tummy_rumble(370, 500) + tummy_rumble(610, 520)
          + thought(60, 200, 190, 110, 420, 380, plate(155, 276, 1.0, hot=False))
          + question(660, 300))
    # 2: panda carries in a plate of hot dumplings; rabbit waits at the table
    pan_x, pan_y, pan_s = 580, 590, 250
    px, py = at(pan_x, pan_y, pan_s, 128, 190, flip=True)
    p2 = (kitchen + clock(330, 120, 52, 3)
          + pet("rabbit-jump", 210, 560, 220)
          + table(210, 500, 300)
          + pet("panda-happy", pan_x, pan_y, pan_s, flip=True)
          + plate(px - 10, py, 1.0)
          + paws([(720, 590, -90), (770, 580, -90)])
          + bang(120, 260, 0.9) + sparkle(320, 330, 0.8))
    # 3: rabbit eats one dumpling, so yummy
    hx, hy = at(290, 600, 270, *HELD["rabbit"][:2])
    p3 = (kitchen + clock(200, 120, 52, 3)
          + pet("rabbit-eat", 290, 600, 270)
          + pet("panda-happy", 590, 590, 220, flip=True)
          + table(400, 540, 560)
          + plate(470, 538, 0.9, n=4)
          + dumpling(hx, hy + 2, HELD["rabbit"][2] * 270 / 256 / 40 * 1.3)
          + heart(170, 300) + heart(400, 300, 0.7) + sparkle(130, 380) + sparkle(420, 370, 0.7))
    # 4: after eating, rabbit stands on a stool and washes the dishes
    p4 = (room("#fdf0dc", "#e6c9a8", 400) + window(70, 80) + clock(690, 120, 46, 4)
          + table(150, 480, 200) + plate(150, 476, 0.8, empty=True)
          + pet("rabbit-happy", 430, 500, 230)
          + sink(450, 480, 360)
          + bowl(330, 476, 0.95)
          + bubbles([(290, 420, 14), (560, 420, 16), (270, 360, 10), (590, 360, 10)])
          + sparkle(620, 380, 0.8) + note(270, 250, 0.9) + note(600, 250, 0.8, "#f08a8a"))
    return [p1, p2, p3, p4]


def story_fish():
    # 1: at the rabbit's home there is a red goldfish in a round bowl
    p1 = (fish_room() + cabinet(270, 470, 320)
          + fish_bowl(270, 345, 125, goldfish(270, 380, 1.5) + bubbles([(330, 330, 8), (345, 300, 6), (338, 275, 5)], "#6fb2dc"))
          + pet("rabbit-happy", 590, 570, 260, flip=True)
          + heart(470, 230, 0.9) + sparkle(130, 230) + sparkle(420, 470, 0.7))
    # 2: the rabbit holds a can of fish food and shakes flakes into the bowl
    rx, ry, rs = 520, 455, 300
    hx, hy = at(rx, ry, rs, *HELD["rabbit"][:2])
    p2 = (fish_room()
          + holding("rabbit", rx, ry, rs, lambda cx, cy, k: food_can(cx + 6, cy - 4, 1.05, -112))
          + cabinet(280, 575, 320)
          + fish_bowl(280, 462, 112,
                      goldfish(290, 522, 1.2, flip=True)
                      + flakes([(240, 416, 1.0), (280, 413, 1.1), (318, 418, 1.0), (262, 421, 0.8)]))
          + flakes([(hx - 70, hy + 10, 1.0), (hx - 92, hy + 26, 1.1), (hx - 110, hy + 8, 0.9), (hx - 120, hy + 40, 0.9), (hx - 82, hy + 46, 0.8)])
          + note(640, 260, 0.9))
    # 3: the goldfish swims up and eats the food at the top of the water
    p3 = (fish_room()
          + fish_bowl(370, 330, 230,
                      goldfish(380, 260, 2.4, mouth="open", angle=-12)
                      + swim_lines(200, 300, 1.4)
                      + flakes([(478, 236, 1.6), (530, 230, 1.6), (330, 226, 1.4), (240, 232, 1.4)])
                      + bubbles([(480, 330, 10), (500, 300, 7)], "#6fb2dc"))
          + pet("rabbit-happy", 700, 600, 190, flip=True)
          + note(650, 330, 0.9) + bang(120, 120, 0.9))
    # 4: the goldfish is full (round tummy) and swims round and round
    p4 = (fish_room() + cabinet(300, 480, 340)
          + fish_bowl(300, 340, 140,
                      swim_path("M190 300 Q300 250 410 300 Q440 360 300 410 Q160 390 190 300")
                      + goldfish(330, 392, 1.4, full=True, eye="happy", flip=True)
                      + bubbles([(250, 330, 8), (262, 300, 6), (255, 275, 5)], "#6fb2dc"))
          + pet("rabbit-jump", 620, 570, 240, flip=True)
          + heart(470, 170, 0.9) + heart(530, 210, 0.6) + sparkle(110, 200) + sparkle(470, 450, 0.8))
    return [p1, p2, p3, p4]


STORIES = {
    "pic-market": story_market,
    "pic-store": story_store,
    "pic-park": story_park,
    "pic-snack": story_snack,
    "pic-fish": story_fish,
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
