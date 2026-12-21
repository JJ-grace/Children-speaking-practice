#!/usr/bin/env python3
"""Draw the pictures for five 看圖說故事 stories (group b):
pic-sleep, pic-plant, pic-scooter, pic-hotpot, pic-bike.

Same look and same pieces as story_art.py; the extra props are drawn here.
It only runs on a developer's computer. Needs Python 3, Pillow, cairosvg.

    python3 scripts/picture_art_b.py              # all five stories
    python3 scripts/picture_art_b.py pic-sleep    # one story
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from story_art import *  # noqa: F401,F403
import story_art
from story_art import INK, W, H, OUT, ROOT, frame, number_badge, pet

import io
import json
import math

import cairosvg
from PIL import Image


# ---------- drawing on a friend ----------

def on(x, y, size, inner, flip=False):
    """Draw `inner` in the 256 px sprite space of a friend placed with pet(..., x, y, size, flip)."""
    left, top = x - size / 2, y - size * 0.95
    k = size / 256
    if flip:
        t = f"translate({left + size:.1f},{top:.1f}) scale({-k:.4f},{k:.4f})"
    else:
        t = f"translate({left:.1f},{top:.1f}) scale({k:.4f})"
    return f'<g transform="{t}">{inner}</g>'


def sp(x, y, size, px, py, flip=False):
    """A point of the 256 px sprite, in the picture."""
    left, top = x - size / 2, y - size * 0.95
    sx = (256 - px) if flip else px
    return left + sx * size / 256, top + py * size / 256


# helmet dome in sprite space: (left x, right x, bottom y, top y, chin y)
HELMET_FIT = {
    "leopard": (26, 200, 76, 2, 110),
    "dog": (52, 196, 70, 4, 104),
    "panda": (40, 214, 64, 0, 100),
    "rabbit": (56, 194, 106, 58, 136),
}


def helmet(kind, color="#7cc0ef", stripe="#ffffff"):
    """A bike / scooter helmet on a friend's head, in sprite space (use with on())."""
    x1, x2, yb, yt, chin = HELMET_FIT[kind]
    cx, rx, ry = (x1 + x2) / 2, (x2 - x1) / 2, yb - yt
    return (f'<path d="M{x1 + 8} {yb} q-4 22 6 {chin - yb}" fill="none" stroke="#5a4436" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M{x2 - 8} {yb} q4 22 -6 {chin - yb}" fill="none" stroke="#5a4436" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M{x1} {yb} A{rx} {ry} 0 0 1 {x2} {yb} Z" fill="{color}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
            f'<path d="M{cx - rx * 0.12} {yt + 2} Q{cx - rx * 0.1} {yb - ry * 0.5} {cx - rx * 0.06} {yb - 2}" fill="none" stroke="{stripe}" stroke-width="12" stroke-linecap="round"/>'
            f'<path d="M{cx + rx * 0.22} {yt + 6} Q{cx + rx * 0.26} {yb - ry * 0.5} {cx + rx * 0.3} {yb - 2}" fill="none" stroke="{stripe}" stroke-width="8" stroke-linecap="round"/>'
            f'<rect x="{x1 - 6}" y="{yb - 6}" width="{x2 - x1 + 12}" height="14" rx="7" fill="{color}" stroke="{INK}" stroke-width="4"/>'
            f'<ellipse cx="{cx - rx * 0.5}" cy="{yt + ry * 0.35}" rx="{rx * 0.14}" ry="{ry * 0.12}" fill="#ffffff" opacity="0.55"/>')


def helmet_alone(x, y, s=1.0, color="#7cc0ef", angle=0):
    """A helmet lying on the ground; x, y is the middle of its rim."""
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<path d="M-46 0 A46 40 0 0 1 46 0 Z" fill="{color}" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M-4 -38 Q-4 -20 -2 -2" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
            f'<rect x="-50" y="-4" width="100" height="10" rx="5" fill="{color}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-36 6 q6 18 20 20 M36 6 q-6 18 -20 20" fill="none" stroke="#5a4436" stroke-width="3"/></g>')


def pajamas(dx=0):
    """A star pajama top on the sitting cat (cat-happy / cat-sleepy), in sprite space."""
    stars = "".join(f'<path transform="translate({x + dx},{y})" d="M0 -7 L2 -2 L7 -2 L3 1 L5 6 L0 3 L-5 6 L-3 1 L-7 -2 L-2 -2 Z" fill="#ffe08a"/>'
                    for x, y in [(78, 178), (150, 176), (96, 204), (168, 204), (128, 192)])
    return (f'<path d="M{58 + dx} 152 Q{112 + dx} 164 {176 + dx} 150 L{194 + dx} 178 L{190 + dx} 214 Q{122 + dx} 226 {54 + dx} 214 L{50 + dx} 178 Z" '
            f'fill="#b9d6f6" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            + stars +
            f'<path d="M{80 + dx} 154 L{116 + dx} 162 L{102 + dx} 180 Z M{152 + dx} 152 L{116 + dx} 162 L{132 + dx} 180 Z" fill="#ffffff" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            + "".join(f'<circle cx="{117 + dx}" cy="{cy}" r="4" fill="#ff9aa8" stroke="{INK}" stroke-width="1.5"/>' for cy in (182, 198)))


def nightcap(dx=0):
    """A floppy sleeping cap between the cat's ears, in sprite space."""
    return (f'<path d="M{70 + dx} 46 Q{112 + dx} 20 {156 + dx} 44 Q{150 + dx} -4 {196 + dx} 6 Q{170 + dx} 12 {162 + dx} 52 Q{112 + dx} 40 {70 + dx} 56 Z" '
            f'fill="#b9d6f6" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<rect x="{66 + dx}" y="44" width="100" height="16" rx="8" transform="rotate(-6 {116 + dx} 52)" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="{198 + dx}" cy="8" r="11" fill="#ffe08a" stroke="{INK}" stroke-width="3"/>')


# ---------- bedroom & bathroom ----------

def tiles(y0=0, y1=420, color="#dff0f4"):
    lines = "".join(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}"/>' for y in range(y0 + 60, y1, 60))
    lines += "".join(f'<line x1="{x}" y1="{y0}" x2="{x}" y2="{y1}"/>' for x in range(60, W, 60))
    return (f'<rect x="0" y="{y0}" width="{W}" height="{y1 - y0}" fill="{color}"/>'
            f'<g stroke="#c4dde4" stroke-width="2">{lines}</g>')


def sink(x, y):
    """A pedestal sink with a mirror; x, y is the foot of the pedestal."""
    return (f'<rect x="{x - 80}" y="{y - 400}" width="160" height="130" rx="40" fill="#e6f4ff" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M{x - 50} {y - 380} l40 40 M{x - 20} {y - 380} l30 30" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>'
            f'<path d="M{x - 30} {y} L{x - 22} {y - 170} H{x + 22} L{x + 30} {y} Z" fill="#ffffff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M{x - 110} {y - 220} H{x + 110} Q{x + 104} {y - 160} {x} {y - 160} Q{x - 104} {y - 160} {x - 110} {y - 220} Z" fill="#ffffff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<rect x="{x - 118}" y="{y - 232}" width="236" height="18" rx="9" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M{x - 8} {y - 232} V{y - 258} H{x + 30} V{y - 244}" fill="none" stroke="#a9b6c2" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
            # cup with a second toothbrush
            f'<path d="M{x + 60} {y - 232} l-6 -44 h36 l-6 44 z" fill="#ffc2d4" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M{x + 74} {y - 272} l-10 -36" stroke="#a6d4f5" stroke-width="7" stroke-linecap="round"/>'
            f'<rect x="{x + 56}" y="{y - 318}" width="12" height="14" rx="3" transform="rotate(-16 {x + 62} {y - 311})" fill="#ffffff" stroke="{INK}" stroke-width="2"/>')


def toothbrush(x, y, angle=30, s=1.0):
    """x, y is the brush head (put it at the friend's mouth); the handle goes down to the right."""
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<rect x="10" y="-6" width="100" height="13" rx="6" fill="#7cc0ef" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="-14" y="-9" width="30" height="16" rx="4" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-10 -9 v-7 M-2 -9 v-7 M6 -9 v-7 M14 -9 v-7" stroke="#a6d4f5" stroke-width="3" stroke-linecap="round"/></g>')


def foam(x, y):
    return "".join(f'<circle cx="{x + dx}" cy="{y + dy}" r="{r}" fill="#ffffff" stroke="#b8d8ea" stroke-width="2"/>'
                   for dx, dy, r in [(-12, 2, 6), (0, 6, 6), (12, 2, 6), (-22, 4, 4), (22, 6, 4)])


def wardrobe(x, y):
    """x, y is the middle of its foot."""
    return (f'<rect x="{x - 110}" y="{y - 330}" width="220" height="320" rx="12" fill="#e9b98d" stroke="{INK}" stroke-width="4"/>'
            f'<line x1="{x}" y1="{y - 330}" x2="{x}" y2="{y - 10}" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="{x - 14}" cy="{y - 170}" r="6" fill="#c99a72" stroke="{INK}" stroke-width="2"/>'
            f'<circle cx="{x + 14}" cy="{y - 170}" r="6" fill="#c99a72" stroke="{INK}" stroke-width="2"/>'
            f'<rect x="{x - 96}" y="{y - 10}" width="20" height="14" fill="#c99a72" stroke="{INK}" stroke-width="2"/>'
            f'<rect x="{x + 76}" y="{y - 10}" width="20" height="14" fill="#c99a72" stroke="{INK}" stroke-width="2"/>')


def folded_clothes(x, y):
    """Day clothes folded on the floor; x, y is their bottom middle."""
    return (f'<rect x="{x - 50}" y="{y - 22}" width="100" height="22" rx="6" fill="#ffd877" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - 42}" y="{y - 42}" width="84" height="20" rx="6" fill="#ff9aa8" stroke="{INK}" stroke-width="3"/>')


def open_book(x, y, s=1.0):
    """An open picture book lying flat; x, y is the middle of its spine."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M0 -6 Q-40 -26 -86 -14 L-92 34 Q-44 22 0 40 Z" fill="#ffffff" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M0 -6 Q40 -26 86 -14 L92 34 Q44 22 0 40 Z" fill="#ffffff" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M-92 34 Q-44 26 0 44 Q44 26 92 34 L92 42 Q44 34 0 52 Q-44 34 -92 42 Z" fill="#f08a8a" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="-46" cy="6" r="13" fill="#ffd877"/><path d="M-70 24 q20 -24 44 0" fill="#b5e8a8"/>'
            f'<path d="M30 -4 l10 -16 l10 16 z M26 -4 h28 v18 h-28 z" fill="#ffc2d4" stroke="{INK}" stroke-width="2"/>'
            f'<path d="M58 0 h20 M58 10 h20 M30 22 h46" stroke="#c9b6f2" stroke-width="3" stroke-linecap="round"/></g>')


def closed_book(x, y):
    return (f'<rect x="{x - 40}" y="{y - 16}" width="80" height="16" rx="4" fill="#f08a8a" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - 34}" y="{y - 12}" width="72" height="8" fill="#ffffff"/>')


def speech_bubble(x, y, w, h, tail_x, tail_y, inner=""):
    """A round speech bubble centred at x, y with a tail pointing to tail_x, tail_y."""
    return (f'<path d="M{x - 26} {y + h / 2 - 8} L{tail_x} {tail_y} L{x + 10} {y + h / 2 - 4}" fill="#ffffff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<ellipse cx="{x}" cy="{y}" rx="{w / 2}" ry="{h / 2}" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            f'<path d="M{x - 22} {y + h / 2 - 6} L{x + 6} {y + h / 2 - 2}" stroke="#ffffff" stroke-width="7"/>' + inner)


def think_bubble(x, y, w, h, tail_x, tail_y, inner=""):
    dots = "".join(f'<circle cx="{tail_x + (x - tail_x) * t:.1f}" cy="{tail_y + (y + h / 2 - tail_y) * t:.1f}" r="{r}" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
                   for t, r in [(0.15, 6), (0.45, 10), (0.75, 14)])
    puffs = "".join(f'<circle cx="{x + w / 2 * 0.78 * math.cos(a):.1f}" cy="{y + h / 2 * 0.78 * math.sin(a):.1f}" r="{min(w, h) * 0.26:.1f}" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
                    for a in [i * math.pi * 2 / 9 for i in range(9)])
    return dots + puffs + f'<ellipse cx="{x}" cy="{y}" rx="{w / 2 * 0.82}" ry="{h / 2 * 0.82}" fill="#ffffff"/>' + inner


def castle(x, y, s=1.0):
    """A tiny story-book castle; x, y is its foot."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3" stroke-linejoin="round">'
            '<rect x="-40" y="-50" width="80" height="50" fill="#ffe3c2"/>'
            '<rect x="-56" y="-76" width="26" height="76" fill="#ffd2d2"/><rect x="30" y="-76" width="26" height="76" fill="#ffd2d2"/>'
            '<path d="M-60 -76 L-43 -104 L-26 -76 Z M26 -76 L43 -104 L60 -76 Z" fill="#c9b6f2"/>'
            '<path d="M-12 0 v-22 q12 -14 24 0 v22" fill="#c99a72"/></g>')


def moon_star(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><circle cx="0" cy="0" r="22" fill="#ffe08a"/>'
            '<circle cx="10" cy="-8" r="20" fill="#ffffff"/></g>')


def night_bedroom():
    return (room("#c9c4ea", "#d8bfa3", 400) + window(560, 60, night=True)
            + '<ellipse cx="400" cy="540" rx="300" ry="38" fill="#e9c6d6" stroke="#8a6a55" stroke-width="3"/>')


def nightstand(x, y):
    return (f'<rect x="{x - 50}" y="{y - 90}" width="100" height="90" rx="8" fill="#e9b98d" stroke="{INK}" stroke-width="3"/>'
            f'<line x1="{x - 50}" y1="{y - 46}" x2="{x + 50}" y2="{y - 46}" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="{x}" cy="{y - 24}" r="5" fill="#c99a72" stroke="{INK}" stroke-width="2"/>'
            f'<circle cx="{x}" cy="{y - 68}" r="5" fill="#c99a72" stroke="{INK}" stroke-width="2"/>')


def small_lamp(x, y, on_=True):
    glow = f'<circle cx="{x}" cy="{y - 70}" r="60" fill="#fff3b0" opacity="0.45"/>' if on_ else ""
    return (glow + f'<rect x="{x - 4}" y="{y - 60}" width="8" height="60" fill="#c99a72" stroke="{INK}" stroke-width="2"/>'
            f'<path d="M{x - 34} {y - 56} L{x - 20} {y - 100} H{x + 20} L{x + 34} {y - 56} Z" fill="{"#fff0b3" if on_ else "#d9cfa0"}" stroke="{INK}" stroke-width="3"/>'
            f'<ellipse cx="{x}" cy="{y}" rx="24" ry="6" fill="#c99a72" stroke="{INK}" stroke-width="2"/>')


def bed_cover(x, y, w, color="#cfe3ff"):
    """The quilt pulled up over a friend sitting in bed(); x, y as for bed()."""
    dots = "".join(f'<circle cx="{x - w / 2 + 40 + i * 46}" cy="{y - 56}" r="6" fill="#ffffff" opacity="0.8"/>' for i in range(int((w - 40) // 46)))
    return (f'<rect x="{x - w / 2 + 20}" y="{y - 92}" width="{w - 10}" height="76" rx="22" fill="{color}" stroke="{INK}" stroke-width="3"/>' + dots)


# ---------- garden ----------

def fence(y=400):
    posts = "".join(f'<path d="M{x} {y + 10} V{y - 70} l14 -14 l14 14 V{y + 10}" fill="#f4dcbc" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
                    for x in range(10, W, 56))
    return (posts + f'<rect x="0" y="{y - 52}" width="{W}" height="12" fill="#e9c69c" stroke="{INK}" stroke-width="2"/>'
            f'<rect x="0" y="{y - 20}" width="{W}" height="12" fill="#e9c69c" stroke="{INK}" stroke-width="2"/>')


def soil(x, y, w=260, wet=False):
    """A soil bed; x, y is the middle of its bottom."""
    fill = "#9c6b45" if wet else "#b98559"
    specks = "".join(f'<circle cx="{x + dx}" cy="{y + dy}" r="3" fill="#7d5236"/>'
                     for dx, dy in [(-90, -14), (-50, -30), (-10, -18), (40, -32), (80, -16), (110, -10), (-110, -8), (20, -8)])
    return (f'<path d="M{x - w / 2} {y} Q{x - w / 2 + 20} {y - 48} {x} {y - 50} Q{x + w / 2 - 20} {y - 48} {x + w / 2} {y} Z" '
            f'fill="{fill}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>' + specks)


def hole(x, y):
    return f'<ellipse cx="{x}" cy="{y}" rx="26" ry="9" fill="#5e3d27" stroke="{INK}" stroke-width="2"/>'


def seed(x, y, angle=0, s=1.0):
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<ellipse cx="0" cy="0" rx="7" ry="10" fill="#8a5a33" stroke="#5a3a22" stroke-width="2"/>'
            f'<path d="M-2 -5 q-2 5 0 9" fill="none" stroke="#c99a72" stroke-width="2"/></g>')


def seed_packet(x, y, angle=-8):
    """x, y is its bottom middle."""
    return (f'<g transform="translate({x},{y}) rotate({angle})">'
            f'<rect x="-34" y="-96" width="68" height="96" rx="6" fill="#fff4e6" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-34 -84 l8 -12 l8 12 l8 -12 l8 12 l8 -12 l8 12 l8 -12 l10 12" fill="none" stroke="{INK}" stroke-width="2"/>'
            f'<path d="M0 -14 V-46" stroke="#7cc576" stroke-width="4"/>'
            + "".join(f'<circle cx="{math.cos(a) * 11:.1f}" cy="{-56 + math.sin(a) * 11:.1f}" r="9" fill="#e8505b"/>' for a in [i * math.pi * 2 / 5 for i in range(5)])
            + f'<circle cx="0" cy="-56" r="6" fill="#ffd877"/></g>')


def shovel(x, y, angle=20):
    """A little trowel stuck in the soil; x, y is where it enters the soil."""
    return (f'<g transform="translate({x},{y}) rotate({angle})">'
            f'<rect x="-6" y="-110" width="12" height="80" rx="5" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="-11" y="-128" width="22" height="22" rx="8" fill="#f08a8a" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-18 -32 H18 L10 6 Q0 16 -10 6 Z" fill="#c4ced8" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/></g>')


def watering_can(x, y, angle=-25, s=1.0, flip=False):
    """x, y is the middle of the can's bottom; the spout points left (right with flip)."""
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({-s if flip else s},{s})">'
            f'<path d="M-40 -30 L-118 -88" stroke="{INK}" stroke-width="18" stroke-linecap="round"/>'
            f'<path d="M-40 -30 L-118 -88" stroke="#8fd0c8" stroke-width="10" stroke-linecap="round"/>'
            f'<rect x="-136" y="-110" width="28" height="22" rx="6" transform="rotate(-36 -122 -99)" fill="#8fd0c8" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M40 -76 Q86 -76 74 -30 Q68 -10 46 -14" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
            f'<path d="M40 -76 Q86 -76 74 -30 Q68 -10 46 -14" fill="none" stroke="#8fd0c8" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M-50 0 L-44 -86 H44 L50 0 Z" fill="#8fd0c8" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<rect x="-52" y="-96" width="104" height="14" rx="7" fill="#7cc0b8" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="0" cy="-46" r="12" fill="#ffd877" stroke="{INK}" stroke-width="2"/></g>')


def water_drops(points):
    return "".join(f'<path transform="translate({x},{y})" d="M0 0 q-8 13 0 20 q8 -7 0 -20 z" fill="#9fd3f5" stroke="#6fb2dc" stroke-width="2"/>'
                   for x, y in points)


def calendar(x, y, ticks=4):
    """A little wall calendar on a stake: one box a day, `ticks` days already ticked."""
    boxes = ""
    for i in range(6):
        bx, by = x - 48 + (i % 3) * 34, y - 96 + (i // 3) * 30
        boxes += f'<rect x="{bx}" y="{by}" width="28" height="24" rx="4" fill="#ffffff" stroke="{INK}" stroke-width="2"/>'
        if i < ticks:
            boxes += f'<path d="M{bx + 6} {by + 12} l6 6 l11 -12" fill="none" stroke="#5bb56a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    return (f'<rect x="{x - 5}" y="{y - 40}" width="10" height="120" fill="#c99a72" stroke="{INK}" stroke-width="2"/>'
            f'<rect x="{x - 58}" y="{y - 140}" width="116" height="110" rx="8" fill="#fff4e6" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - 58}" y="{y - 140}" width="116" height="26" rx="8" fill="#f08a8a" stroke="{INK}" stroke-width="3"/>' + boxes)


def sprout(x, y, s=1.0):
    """A tiny sprout; x, y is where it comes out of the soil."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M0 0 Q-2 -24 0 -40" fill="none" stroke="#5bb56a" stroke-width="6" stroke-linecap="round"/>'
            f'<path d="M0 -38 Q-34 -62 -48 -34 Q-24 -22 0 -38 Z" fill="#8fd67e" stroke="#4f9e5c" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M0 -38 Q34 -62 48 -34 Q24 -22 0 -38 Z" fill="#8fd67e" stroke="#4f9e5c" stroke-width="3" stroke-linejoin="round"/></g>')


def red_flower(x, y, s=1.0):
    """A big red flower; x, y is where the stem leaves the soil."""
    petals = "".join(f'<ellipse cx="{math.cos(a) * 34:.1f}" cy="{-190 + math.sin(a) * 34:.1f}" rx="30" ry="24" '
                     f'transform="rotate({a * 180 / math.pi:.1f} {math.cos(a) * 34:.1f} {-190 + math.sin(a) * 34:.1f})" fill="#e8505b" stroke="#b8323e" stroke-width="3"/>'
                     for a in [i * math.pi * 2 / 6 - math.pi / 2 for i in range(6)])
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M0 0 Q-10 -90 0 -180" fill="none" stroke="#5bb56a" stroke-width="9" stroke-linecap="round"/>'
            f'<path d="M-4 -60 Q-50 -100 -76 -66 Q-40 -44 -4 -60 Z" fill="#8fd67e" stroke="#4f9e5c" stroke-width="3"/>'
            f'<path d="M-2 -104 Q46 -140 72 -104 Q36 -84 -2 -104 Z" fill="#8fd67e" stroke="#4f9e5c" stroke-width="3"/>'
            + petals + f'<circle cx="0" cy="-190" r="22" fill="#ffd877" stroke="#e9b44c" stroke-width="3"/>'
            '<circle cx="-7" cy="-196" r="3" fill="#e9b44c"/><circle cx="6" cy="-186" r="3" fill="#e9b44c"/><circle cx="7" cy="-198" r="3" fill="#e9b44c"/></g>')


# ---------- street, scooter & bakery ----------

def scooter(x, y, s=1.0, color="#8fd0c8", parts="all"):
    """A Taiwanese motor scooter facing right; x, y is the ground between the wheels.
    parts: "back" (wheels, body, seat), "front" (leg shield, handlebar, light) or "all"."""
    back = (f'<circle cx="-78" cy="-30" r="30" fill="#5a4436" stroke="{INK}" stroke-width="3"/><circle cx="-78" cy="-30" r="12" fill="#c4ced8"/>'
            f'<circle cx="92" cy="-30" r="30" fill="#5a4436" stroke="{INK}" stroke-width="3"/><circle cx="92" cy="-30" r="12" fill="#c4ced8"/>'
            f'<path d="M-130 -60 Q-132 -112 -84 -116 L10 -112 Q24 -110 26 -92 L30 -48 H40 L44 -40 H-110 Q-128 -42 -130 -60 Z" '
            f'fill="{color}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M-122 -122 Q-118 -138 -94 -138 H8 Q22 -138 22 -124 L20 -112 H-120 Z" fill="#5a4436" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<rect x="-140" y="-82" width="16" height="12" rx="4" fill="#f08a8a" stroke="{INK}" stroke-width="2"/>'
            f'<path d="M-30 -42 H60" stroke="#5a4436" stroke-width="6" stroke-linecap="round"/>')
    front = (f'<path d="M40 -44 L56 -150 Q60 -162 74 -160 L92 -156 Q100 -152 98 -140 L104 -84 Q110 -60 92 -48 Q74 -40 54 -40 Z" '
             f'fill="{color}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
             f'<path d="M64 -158 L60 -196" stroke="#a9b6c2" stroke-width="8" stroke-linecap="round"/>'
             f'<path d="M30 -200 H84" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
             f'<path d="M30 -200 H46" stroke="#5a4436" stroke-width="12" stroke-linecap="round"/>'
             f'<ellipse cx="100" cy="-128" rx="12" ry="16" fill="#fff3b0" stroke="{INK}" stroke-width="3"/>'
             f'<path d="M66 -30 a30 30 0 0 1 56 -14" fill="none" stroke="{color}" stroke-width="10"/>'
             f'<rect x="-8" y="-56" width="36" height="14" rx="6" fill="#ffffff" stroke="{INK}" stroke-width="2"/>')
    inner = {"back": back, "front": front}.get(parts, back + front)
    return f'<g transform="translate({x},{y}) scale({s})">{inner}</g>'


def street(y=440):
    return (f'<rect y="{y}" width="{W}" height="{H - y}" fill="#d9d4cc"/>'
            f'<rect y="{y}" width="{W}" height="24" fill="#efe6d8" stroke="#c9bba7" stroke-width="3"/>'
            + "".join(f'<rect x="{x}" y="{y + 92}" width="60" height="10" rx="5" fill="#ffffff"/>' for x in range(30, W, 130)))


def front_door(x, y, color="#ffe3c2"):
    """The front of a home: wall, door, step, plant; x, y is the middle of the doorstep."""
    return (f'<rect x="0" y="0" width="{W}" height="{y}" fill="{color}"/>'
            f'<g stroke="#ecd0ad" stroke-width="3">' + "".join(f'<line x1="0" y1="{yy}" x2="{W}" y2="{yy}"/>' for yy in range(40, y, 46)) + '</g>'
            f'<rect x="{x - 90}" y="{y - 300}" width="180" height="300" rx="10" fill="#c99a72" stroke="{INK}" stroke-width="5"/>'
            f'<rect x="{x - 70}" y="{y - 280}" width="140" height="110" rx="8" fill="#b88a62" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - 70}" y="{y - 150}" width="140" height="120" rx="8" fill="#b88a62" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="{x + 60}" cy="{y - 160}" r="9" fill="#ffd877" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x - 120}" y="{y}" width="240" height="18" rx="6" fill="#d9cfc2" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x + 120}" y="{y - 360}" width="12" height="40" fill="#c99a72"/>'
            f'<circle cx="{x + 126}" cy="{y - 300}" r="22" fill="#fff3b0" stroke="{INK}" stroke-width="3"/>')


def potted_plant(x, y):
    return (f'<path d="M{x - 30} {y - 60} H{x + 30} L{x + 22} {y} H{x - 22} Z" fill="#e88f7d" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<g fill="#8fd67e" stroke="#4f9e5c" stroke-width="3"><ellipse cx="{x - 22}" cy="{y - 92}" rx="16" ry="34" transform="rotate(-24 {x - 22} {y - 92})"/>'
            f'<ellipse cx="{x + 22}" cy="{y - 92}" rx="16" ry="34" transform="rotate(24 {x + 22} {y - 92})"/><ellipse cx="{x}" cy="{y - 104}" rx="16" ry="40"/></g>')


def loaf(x, y, s=1.0, angle=0):
    """A round bread loaf; x, y is the middle of its bottom."""
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<path d="M-50 0 Q-58 -56 0 -58 Q58 -56 50 0 Z" fill="#e7a95e" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M-24 -40 q8 10 4 24 M0 -46 q8 12 4 28 M24 -40 q8 10 4 24" fill="none" stroke="#fbe0b4" stroke-width="5" stroke-linecap="round"/></g>')


def baguette(x, y, s=1.0, angle=-20):
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<rect x="-80" y="-18" width="160" height="36" rx="18" fill="#e0a256" stroke="{INK}" stroke-width="3"/>'
            + "".join(f'<path d="M{dx} -10 q10 10 20 6" fill="none" stroke="#fbe0b4" stroke-width="4" stroke-linecap="round"/>' for dx in (-56, -20, 16, 50))
            + '</g>')


def croissant(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="3" stroke-linejoin="round" fill="#eeb466">'
            '<path d="M-48 0 Q-56 -20 -30 -26 L-20 4 Z"/><path d="M48 0 Q56 -20 30 -26 L20 4 Z"/>'
            '<path d="M-30 -26 Q-24 -46 0 -46 Q24 -46 30 -26 L20 4 Q0 10 -20 4 Z"/>'
            '<path d="M-12 -44 L-8 4 M12 -44 L8 4" fill="none" stroke="#c98a44"/></g>')


def aroma(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="#e8a3a3" stroke-width="5" stroke-linecap="round">'
            '<path d="M0 0 q-12 -16 0 -32 q12 -16 0 -32"/><path d="M30 -10 q-12 -16 0 -32 q12 -16 0 -32"/>'
            '<path d="M-30 -10 q-12 -16 0 -32 q12 -16 0 -32"/></g>')


def bakery(x, y, s=1.0):
    """A little bread shop; x, y is the middle of its ground line."""
    stripes = "".join(f'<path d="M{-180 + i * 45} -250 h45 v40 q-22 18 -45 0 z" fill="{"#f2a07b" if i % 2 == 0 else "#ffffff"}" stroke="{INK}" stroke-width="3"/>'
                      for i in range(8))
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="-170" y="-330" width="340" height="330" rx="10" fill="#fff1d6" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="-110" y="-320" width="220" height="62" rx="14" fill="#ffffff" stroke="{INK}" stroke-width="4"/>'
            + loaf(-50, -272, 0.55) + croissant(10, -276, 0.6) + baguette(70, -290, 0.38, -20)
            + stripes +
            f'<rect x="-150" y="-180" width="170" height="120" rx="8" fill="#dff1ff" stroke="{INK}" stroke-width="4"/>'
            f'<line x1="-150" y1="-100" x2="20" y2="-100" stroke="{INK}" stroke-width="3"/>'
            + loaf(-110, -102, 0.5) + croissant(-40, -104, 0.55)
            + baguette(-60, -142, 0.45, -10)
            + f'<rect x="50" y="-170" width="90" height="170" rx="8" fill="#c99a72" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="64" y="-156" width="62" height="60" rx="6" fill="#dff1ff" stroke="{INK}" stroke-width="3"/>'
            f'<circle cx="128" cy="-84" r="6" fill="#ffd877" stroke="{INK}" stroke-width="2"/></g>')


def bread_bag(x, y, s=1.0):
    """A paper bread bag with bread peeking out; x, y is its bottom middle."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            + baguette(10, -110, 0.6, -70) + loaf(-20, -86, 0.6, -10)
            + f'<path d="M-50 0 L-44 -96 H44 L50 0 Z" fill="#e8cfa6" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M-44 -96 l8 10 l8 -10 l8 10 l8 -10 l8 10 l8 -10 l8 10 l8 -10 l8 10 l8 -10 l8 10" fill="none" stroke="{INK}" stroke-width="2"/>'
            + loaf(0, -24, 0.42) + '</g>')


def counter(x, y, w=520):
    """A shop counter; x, y is the middle of its top."""
    return (f'<rect x="{x - w / 2}" y="{y}" width="{w}" height="{H - y + 10}" fill="#e9b98d" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x - w / 2 - 14}" y="{y - 14}" width="{w + 28}" height="20" rx="8" fill="#f4dcbc" stroke="{INK}" stroke-width="4"/>')


def shelves(x, y):
    out = ""
    for i, sy in enumerate((y, y + 110)):
        out += f'<rect x="{x - 170}" y="{sy}" width="340" height="14" rx="5" fill="#c99a72" stroke="{INK}" stroke-width="3"/>'
        out += loaf(x - 110, sy, 0.55) + croissant(x - 30, sy - 2, 0.6) + loaf(x + 50, sy, 0.5) + croissant(x + 120, sy - 2, 0.55)
    return out


# ---------- hot pot ----------

def cold_window(x, y, w=200, h=160):
    """A window onto a grey, windy winter day: a bare tree, blowing leaves and wind lines."""
    leaf = lambda lx, ly, a, c: (f'<path transform="translate({lx},{ly}) rotate({a})" d="M-8 0 Q0 -8 8 0 Q0 8 -8 0 Z" fill="{c}" stroke="{INK}" stroke-width="1.5"/>')
    return (f'<rect x="{x - 10}" y="{y - 10}" width="{w + 20}" height="{h + 20}" rx="10" fill="#c99a72" stroke="{INK}" stroke-width="4"/>'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#d5dee8" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M{x + 40} {y + h} V{y + 70} M{x + 40} {y + 100} L{x + 14} {y + 74} M{x + 40} {y + 86} L{x + 66} {y + 56} M{x + 40} {y + 70} L{x + 30} {y + 40}" '
            f'stroke="#8a7464" stroke-width="6" stroke-linecap="round" fill="none"/>'
            f'<g fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round">'
            f'<path d="M{x + 70} {y + 40} H{x + 150} q24 0 24 -18 q0 -14 -16 -14"/>'
            f'<path d="M{x + 90} {y + 84} H{x + 180}"/>'
            f'<path d="M{x + 60} {y + 124} H{x + 140} q20 0 20 16"/></g>'
            + leaf(x + 120, y + 62, 30, "#e9a85b") + leaf(x + 170, y + 120, -20, "#d8884a") + leaf(x + 104, y + 108, 60, "#e9c35b"))


def wall_room(wall="#f3e6d3", line=380):
    return (f'<rect width="{W}" height="{H}" fill="{wall}"/>'
            f'<rect y="{line}" width="{W}" height="{H - line}" fill="#e2c3a0"/>'
            f'<line x1="0" y1="{line}" x2="{W}" y2="{line}" stroke="{INK}" stroke-width="3"/>')


def dining_table(x, y, w=620):
    """A table seen from the front with a cloth; x, y is the middle of its top edge. Covers what is behind it."""
    return (f'<path d="M{x - w / 2 + 30} {y} H{x + w / 2 - 30} L{x + w / 2} {y + 40} H{x - w / 2} Z" fill="#f6d7a7" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<rect x="{x - w / 2}" y="{y + 40}" width="{w}" height="{H - y}" fill="#f08a6f" stroke="{INK}" stroke-width="4"/>'
            + "".join(f'<rect x="{x - w / 2 + 20 + i * 60}" y="{y + 40}" width="28" height="{H - y}" fill="#f6a58f"/>' for i in range(int(w // 60)))
            + f'<rect x="{x - w / 2}" y="{y + 40}" width="{w}" height="{H - y}" fill="none" stroke="{INK}" stroke-width="4"/>')


def tofu(x, y, s=1.0):
    """A white tofu cube; x, y is the middle of its front face."""
    return (f'<g transform="translate({x},{y}) scale({s})" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round">'
            '<path d="M-14 -14 L-6 -22 H22 L14 -14 Z" fill="#ffffff"/>'
            '<path d="M14 -14 L22 -22 V6 L14 14 Z" fill="#e7e2d6"/>'
            '<rect x="-14" y="-14" width="28" height="28" fill="#fbf8f0"/></g>')


def meatball(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<circle r="16" fill="#b97a55" stroke="{INK}" stroke-width="2.5"/>'
            '<circle cx="-5" cy="-6" r="4.5" fill="#d9a07a"/>'
            '<circle cx="6" cy="4" r="1.8" fill="#8a5a3c"/><circle cx="-4" cy="7" r="1.6" fill="#8a5a3c"/><circle cx="8" cy="-5" r="1.4" fill="#8a5a3c"/></g>')


def greens(x, y, s=1.0, angle=0):
    """A leafy green vegetable (bok choy): green leaf with a pale stem."""
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round">'
            '<path d="M0 22 Q-22 6 -16 -14 Q-8 -30 0 -30 Q8 -30 16 -14 Q22 6 0 22 Z" fill="#6cc06a"/>'
            '<path d="M0 22 Q-6 4 0 -20 Q6 4 0 22 Z" fill="#dff2c8" stroke-width="2"/>'
            '<path d="M-2 -4 L-10 -12 M2 6 L11 -2" stroke="#4f9a4d" stroke-width="2" fill="none"/></g>')


def hot_pot(cx, cy, rx=150, ry=40, depth=90, items="full"):
    """A wide pot on a gas burner; cx, cy is the middle of its rim. items: 'full', 'empty'."""
    k = rx / 150
    body = (f'<path d="M{cx - rx} {cy} Q{cx - rx} {cy + depth} {cx - rx * 0.8} {cy + depth} H{cx + rx * 0.8} Q{cx + rx} {cy + depth} {cx + rx} {cy} Z" '
            f'fill="#b8c2c8" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M{cx - rx * 0.86:.1f} {cy + depth * 0.3:.1f} Q{cx - rx * 0.84:.1f} {cy + depth * 0.75:.1f} {cx - rx * 0.7:.1f} {cy + depth * 0.82:.1f}" fill="none" stroke="#e6edf1" stroke-width="{6 * k:.1f}" stroke-linecap="round"/>')
    handles = (f'<rect x="{cx - rx - 34 * k:.1f}" y="{cy + 14 * k:.1f}" width="{38 * k:.1f}" height="{16 * k:.1f}" rx="{6 * k:.1f}" fill="#5a4436"/>'
               f'<rect x="{cx + rx - 4 * k:.1f}" y="{cy + 14 * k:.1f}" width="{38 * k:.1f}" height="{16 * k:.1f}" rx="{6 * k:.1f}" fill="#5a4436"/>')
    burner = (f'<rect x="{cx - rx * 0.9:.1f}" y="{cy + depth + 14 * k:.1f}" width="{rx * 1.8:.1f}" height="{34 * k:.1f}" rx="{8 * k:.1f}" fill="#7d8894" stroke="{INK}" stroke-width="3"/>'
              f'<circle cx="{cx + rx * 0.62:.1f}" cy="{cy + depth + 31 * k:.1f}" r="{8 * k:.1f}" fill="#d8dde2" stroke="{INK}" stroke-width="2"/>'
              + "".join(f'<path d="M{cx + dx * k:.1f} {cy + depth + 14 * k:.1f} q{-6 * k:.1f} {-8 * k:.1f} 0 {-14 * k:.1f} q{6 * k:.1f} {6 * k:.1f} 0 {14 * k:.1f} Z" fill="#6fb2e8"/>'
                        for dx in (-60, -30, 0, 30, 60)))
    rim = f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#9aa6ae" stroke="{INK}" stroke-width="4"/>'
    soup = f'<ellipse cx="{cx}" cy="{cy + 4 * k:.1f}" rx="{rx - 12 * k:.1f}" ry="{ry - 8 * k:.1f}" fill="#f4c27a"/>'
    stuff = ""
    if items == "full":
        f = lambda dx, dy: (cx + dx * rx, cy + dy * ry)
        gs = [(-0.62, -0.05, -30), (-0.42, 0.3, 10), (-0.5, -0.4, 50)]
        ts = [(-0.08, -0.35), (0.12, 0.2), (-0.16, 0.25)]
        ms = [(0.42, -0.3), (0.62, 0.1), (0.38, 0.35)]
        stuff += "".join(greens(*f(dx, dy), 1.05 * k, a) for dx, dy, a in gs)
        stuff += "".join(tofu(*f(dx, dy), 1.0 * k) for dx, dy in ts)
        stuff += "".join(meatball(*f(dx, dy), 1.05 * k) for dx, dy in ms)
    elif items == "empty":
        stuff += "".join(f'<ellipse cx="{cx + dx * rx:.1f}" cy="{cy + dy * ry:.1f}" rx="{5 * k:.1f}" ry="{2.5 * k:.1f}" fill="#e8a95a"/>' for dx, dy in [(-0.3, 0.1), (0.2, -0.2), (0.4, 0.3)])
    return burner + handles + body + rim + soup + stuff


def hot_steam(x, y, s=1.0, color="#ffffff"):
    """Steam rising from hot food."""
    return (f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="{color}" stroke-width="7" stroke-linecap="round" opacity="0.9">'
            + "".join(f'<path d="M{dx} 0 q-14 -20 0 -40 q14 -20 0 -40"/>' for dx in (-40, 0, 40)) + '</g>')


def rice_bowl(x, y, s=1.0, color="#ffffff", band="#7cc0ef"):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<path d="M-34 -16 Q-34 16 0 18 Q34 16 34 -16 Z" fill="{color}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M-30 -2 Q0 8 30 -2" fill="none" stroke="{band}" stroke-width="4"/>'
            f'<ellipse cx="0" cy="-16" rx="34" ry="8" fill="#f1f7fb" stroke="{INK}" stroke-width="3"/></g>')


def chopsticks(x, y, angle=-20, s=1.0):
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})" stroke-linecap="round">'
            f'<path d="M0 0 L90 -6 M0 8 L90 6" stroke="{INK}" stroke-width="8"/>'
            f'<path d="M0 0 L90 -6 M0 8 L90 6" stroke="#d9a46b" stroke-width="5"/></g>')


# scarf in each friend's sprite space (256 px): neck band from (x1, y1) to (x2, y2) and a hanging tail
SCARF_FIT = {
    "dog": (64, 150, 200, 150, 92),
    "panda": (56, 140, 204, 142, 86),
}


def scarf(kind, color="#e8505b", stripe="#ffffff"):
    x1, y1, x2, y2, tx = SCARF_FIT[kind]
    mid = (x1 + x2) / 2
    band = (f'M{x1} {y1} Q{mid} {y1 + 30} {x2} {y2} L{x2 + 2} {y2 + 24} Q{mid} {y1 + 58} {x1 - 2} {y1 + 24} Z')
    tail = f'M{tx - 14} {y1 + 30} L{tx - 22} {y1 + 92} H{tx + 8} L{tx + 12} {y1 + 34} Z'
    return (f'<path d="{tail}" fill="{color}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M{tx - 21} {y1 + 74} H{tx + 9} M{tx - 22} {y1 + 84} H{tx + 8}" stroke="{stripe}" stroke-width="4"/>'
            f'<path d="{band}" fill="{color}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M{x1 + 20} {y1 + 22} Q{mid} {y1 + 46} {x2 - 20} {y2 + 22}" fill="none" stroke="{stripe}" stroke-width="4"/>')


def shiver(x, y, s=1.0, flip=False):
    """Zig-zag 'brrr' lines beside a friend who feels cold."""
    f = -1 if flip else 1
    return (f'<g transform="translate({x},{y}) scale({f * s},{s})" fill="none" stroke="#7fb6dd" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'
            '<path d="M0 0 l10 10 l-10 10 l10 10 l-10 10"/><path d="M22 8 l8 8 l-8 8 l8 8"/></g>')


def blow(x, y, s=1.0, angle=0):
    """Puff lines: air blown from (x, y) towards the left."""
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})" fill="none" stroke="#9fc4dc" stroke-width="5" stroke-linecap="round">'
            '<path d="M0 -8 Q-24 -16 -44 -10"/><path d="M0 2 H-50"/><path d="M0 12 Q-24 20 -44 14"/></g>')


def ouch(x, y, s=1.0):
    """Red 'too hot' marks: three short spiky lines."""
    return (f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="#e8505b" stroke-width="5" stroke-linecap="round">'
            '<path d="M0 0 l-8 -22"/><path d="M16 -4 l0 -26"/><path d="M32 0 l8 -22"/></g>')


def warm_glow(x, y, r=200):
    return (f'<defs><radialGradient id="glow{x}{y}"><stop offset="0" stop-color="#ffcf8a" stop-opacity="0.75"/>'
            f'<stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient></defs>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#glow{x}{y})"/>')


def rosy(kind, color="#ff8f9e"):
    """Bigger, redder cheeks (warm, full) in sprite space."""
    cheeks = {"dog": [(67, 122), (161, 124)], "panda": [(66, 115), (168, 121)]}[kind]
    return "".join(f'<ellipse cx="{cx}" cy="{cy}" rx="19" ry="13" fill="{color}" opacity="0.75"/>' for cx, cy in cheeks)


# ---------- bike ----------

def color_bike(x, y, s=1.0, angle=0, color="#e8474f"):
    """story_art.bike() in any frame colour; x, y is between the wheels on the ground."""
    wheel = lambda cx: (f'<circle cx="{cx}" cy="-46" r="46" fill="none" stroke="{INK}" stroke-width="8"/>'
                        f'<circle cx="{cx}" cy="-46" r="6" fill="{INK}"/>'
                        f'<path d="M{cx - 40} -46 H{cx + 40} M{cx} -86 V-6" stroke="#bba08a" stroke-width="2"/>')
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">' + wheel(-80) + wheel(80) +
            f'<path d="M-80 -46 L-20 -46 L30 -112 L-40 -112 Z M30 -112 L80 -46 M-20 -46 L-40 -112" fill="none" stroke="{INK}" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>'
            f'<path d="M-80 -46 L-20 -46 L30 -112 L-40 -112 Z M30 -112 L80 -46 M-20 -46 L-40 -112" fill="none" stroke="{color}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>'
            f'<path d="M-40 -112 L-48 -132" stroke="{color}" stroke-width="10" stroke-linecap="round"/>'
            f'<rect x="-74" y="-142" width="54" height="14" rx="7" fill="#5a4436"/>'
            f'<path d="M30 -112 L38 -146 H62" fill="none" stroke="{color}" stroke-width="10" stroke-linecap="round"/>'
            '</g>')


def bottle(x, y, angle=0, s=1.0):
    """A water bottle; x, y is the middle of its cap end, the body hangs below (before rotation)."""
    return (f'<g transform="translate({x},{y}) rotate({angle}) scale({s})">'
            f'<rect x="-9" y="-12" width="18" height="14" rx="3" fill="#7cc0ef" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M-9 2 Q-20 10 -20 24 V86 Q-20 94 -12 94 H12 Q20 94 20 86 V24 Q20 10 9 2 Z" fill="#e6f4ff" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M-18 46 H18 V86 Q18 92 12 92 H-12 Q-18 92 -18 86 Z" fill="#9fd3f5"/>'
            f'<rect x="-14" y="28" width="5" height="50" rx="2" fill="#ffffff" opacity="0.8"/></g>')


def sweat(x, y, s=1.0):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0 0 q-9 14 0 21 q9 -7 0 -21 z" '
            'fill="#bfe3fb" stroke="#6fb2dc" stroke-width="2"/>')


def big_tree(x, y, s=1.0):
    """tree() with a shady patch on the grass under it."""
    return (f'<ellipse cx="{x}" cy="{y + 10}" rx="{200 * s}" ry="{40 * s}" fill="#9cc98a" opacity="0.55"/>' + tree(x, y, s))


def park_bg(tree_x=600, tree_s=1.15):
    return (sky() + sun(110, 80, 38) + cloud(330, 80, 0.8) + grass(400)
            + flowers([(60, 520, "#ffb3c1"), (300, 580, "#c9b6f2"), (760, 560, "#ffb3c1")])
            + big_tree(tree_x, 440, tree_s))


# ---------- stories ----------

def story_sleep():
    bath = tiles(0, 420) + window(70, 50, night=True)
    bath += f'<rect y="420" width="{W}" height="{H - 420}" fill="#bcd6de"/><line x1="0" y1="420" x2="{W}" y2="420" stroke="{INK}" stroke-width="3"/>'
    bath += '<ellipse cx="300" cy="545" rx="150" ry="26" fill="#9fd3c8" stroke="#8a6a55" stroke-width="3"/>'
    # 1 brushing teeth at night
    cx, cy, cs = 290, 570, 250
    mx, my = sp(cx, cy, cs, 100, 126)
    p1 = (bath + sink(590, 560)
          + pet("cat-happy", cx, cy, cs) + foam(mx, my + 4) + toothbrush(mx + 2, my + 8, 32)
          + sparkle(410, 300, 0.8, "#ffffff") + sparkle(200, 300, 0.6, "#ffffff"))
    # 2 putting on pyjamas
    bed_room = night_bedroom()
    p2 = (bed_room + wardrobe(150, 470) + folded_clothes(620, 540)
          + pet("cat-happy", 380, 560, 250) + on(380, 560, 250, pajamas() + nightcap())
          + sparkle(250, 280) + sparkle(520, 270, 0.8) + heart(510, 340, 0.7))
    # 3 Bobo reads a story to the cat in bed
    bed_x, bed_y, bed_w = 520, 470, 380
    p3 = (bed_room + small_lamp(110, 400) + bed(bed_x, bed_y, bed_w)
          + pet("cat-happy", 470, 450, 200) + on(470, 450, 200, nightcap())
          + bed_cover(bed_x, bed_y, bed_w)
          + pet("bobo-happy", 220, 560, 190) + open_book(220, 548, 0.8)
          + speech_bubble(300, 180, 210, 130, 250, 330, castle(270, 222, 0.7) + moon_star(345, 160, 0.9)
                          + sparkle(330, 215, 0.6) + '<path d="M368 196 l4 8 8 1 -6 6 2 8 -8 -4 -7 4 1 -8 -6 -6 8 -1 z" fill="#ffd36b"/>'))
    # 4 asleep in the dark
    dark = (room("#3d4777", "#5b4d63", 400) + window(560, 60, night=True)
            + '<ellipse cx="400" cy="540" rx="300" ry="38" fill="#6e5f7a" stroke="#8a6a55" stroke-width="3"/>')
    p4 = (dark + nightstand(110, 470) + small_lamp(110, 380, on_=False) + closed_book(110, 380)
          + bed(bed_x, bed_y, bed_w)
          + pet("cat-sleepy", 470, 450, 200) + on(470, 450, 200, nightcap(4))
          + bed_cover(bed_x, bed_y, bed_w)
          + zz(560, 250) + sparkle(250, 120, 0.6, "#fff3b0") + sparkle(380, 80, 0.5, "#fff3b0") + sparkle(300, 200, 0.4, "#fff3b0"))
    return [p1, p2, p3, p4]


def story_plant():
    garden = (sky() + cloud(160, 90, 0.8) + cloud(560, 70, 0.6) + fence(410) + grass(420)
              + flowers([(40, 560, "#ffb3c1"), (770, 520, "#c9b6f2")]))
    bed_x, bed_y = 500, 520
    # 1 planting the seed: seeds fly from the dino's hand into the hole
    p1 = (garden + sun(700, 80) + soil(bed_x, bed_y) + hole(bed_x - 20, bed_y - 42)
          + '<path d="M292 470 Q380 340 476 470" fill="none" stroke="#c99a72" stroke-width="3" stroke-dasharray="6 10" stroke-linecap="round"/>'
          + shovel(bed_x + 90, bed_y - 30) + seed_packet(bed_x + 175, bed_y + 40)
          + pet("dino-happy", 210, 560, 240)
          + seed(292, 470, 10, 1.5) + seed(370, 392, -20, 1.5) + seed(440, 410, 30, 1.5) + seed(474, 462, 0, 1.4)
          + note(120, 300, 0.8))
    # 2 watering it every day
    p2 = (garden + sun(700, 80) + soil(bed_x, bed_y, wet=True) + calendar(720, 470, 4)
          + pet("dino-happy", 210, 560, 240)
          + watering_can(290, 452, 35, 0.85, flip=True)
          + water_drops([(420, 452), (436, 470), (412, 480), (448, 448), (430, 492), (456, 476), (402, 462)]))
    # 3 a tiny sprout
    p3 = (garden + sun(700, 80) + soil(bed_x, bed_y) + sprout(bed_x, bed_y - 48, 1.7)
          + sparkle(bed_x - 100, bed_y - 150) + sparkle(bed_x + 100, bed_y - 150, 0.8) + sparkle(bed_x + 20, bed_y - 200, 0.7)
          + calendar(720, 470, 6)
          + pet("dino-happy", 230, 560, 240) + bang(300, 260))
    # 4 a red flower
    p4 = (garden + sun(700, 80) + soil(bed_x, bed_y) + red_flower(bed_x, bed_y - 46, 1.2)
          + pet("dino-jump", 230, 560, 240)
          + heart(330, 250) + heart(370, 210, 0.7) + sparkle(620, 180) + sparkle(380, 150, 0.7) + note(120, 260))
    return [p1, p2, p3, p4]


def story_scooter():
    ground = f'<rect y="440" width="{W}" height="{H - 440}" fill="#d9d4cc"/>'
    # 1 panda's scooter parked at the door
    p1 = (front_door(470, 440) + ground
          + potted_plant(700, 450)
          + scooter(470, 565, 1.2, "#a6d4f5")
          + pet("panda-happy", 180, 575, 210) + note(90, 330, 0.8))
    # 2 rabbit gets on and puts on a helmet
    sx, sy, ss = 440, 570, 1.45
    rx, ry, rs = sx - 92 * ss + 34, sy - 120 * ss + 52, 190
    px_, py_, ps = sx - 20 * ss + 26, sy - 120 * ss + 44, 190
    p2 = (front_door(160, 440) + ground
          + scooter(sx, sy, ss, "#a6d4f5", "back")
          + pet("rabbit-happy", rx, ry, rs) + on(rx, ry, rs, helmet("rabbit", "#ffc2d4"))
          + pet("panda-happy", px_, py_, ps) + on(px_, py_, ps, helmet("panda"))
          + scooter(sx, sy, ss, "#a6d4f5", "front")
          + sparkle(rx - 90, ry - 170, 0.9) + sparkle(rx - 40, ry - 220, 0.7) + bang(rx - 120, ry - 250, 0.8))
    # 3 riding to the bakery for a snack
    sx, sy, ss = 290, 575, 1.25
    rx, ry, rs = sx - 92 * ss + 30, sy - 120 * ss + 44, 160
    px_, py_, ps = sx - 20 * ss + 22, sy - 120 * ss + 36, 160
    p3 = (sky() + sun(720, 70, 32) + cloud(520, 70, 0.7) + bakery(610, 440, 0.82) + street(440)
          + speed(90, 430) + speed(50, 500)
          + scooter(sx, sy, ss, "#a6d4f5", "back")
          + pet("rabbit-happy", rx, ry, rs) + on(rx, ry, rs, helmet("rabbit", "#ffc2d4"))
          + pet("panda-happy", px_, py_, ps) + on(px_, py_, ps, helmet("panda"))
          + scooter(sx, sy, ss, "#a6d4f5", "front")
          + think_bubble(250, 150, 220, 140, rx - 30, ry - 175, croissant(205, 168, 0.8) + loaf(295, 178, 0.6)))
    # 4 they bought fragrant bread
    shop = (room("#fff1d6", "#e6c9a8", 420) + shelves(400, 150)
            + '<rect x="0" y="0" width="800" height="30" fill="#f2a07b"/>')
    p4 = (shop
          + pet("panda-happy", 230, 560, 210) + pet("rabbit-happy", 570, 560, 200)
          + bread_bag(400, 580, 1.15) + aroma(400, 380, 1.0)
          + heart(320, 330, 0.7) + heart(480, 320, 0.8) + sparkle(130, 330) + sparkle(690, 320, 0.8))
    return [p1, p2, p3, p4]


def story_hotpot():
    # 1: a cold winter day (grey windy window, scarves, shivering); panda and dog eat hot pot together
    px, py, ps = 185, 505, 270
    dx, dy, ds = 615, 505, 260
    p1 = (wall_room("#e6e8ea", 370) + cold_window(300, 40)
          + pet("panda-happy", px, py, ps) + on(px, py, ps, scarf("panda", "#e8505b"))
          + pet("dog-happy", dx, dy, ds, flip=True) + on(dx, dy, ds, scarf("dog", "#7cc0ef"), flip=True)
          + shiver(40, 280, 1.1) + shiver(760, 280, 1.1, flip=True)
          + dining_table(400, 455, 780)
          + hot_pot(400, 382, 120, 32, 60) + hot_steam(400, 342, 0.9)
          + rice_bowl(170, 488, 0.9) + chopsticks(110, 508, -8, 0.8)
          + rice_bowl(630, 488, 0.9, band="#ff9aa8") + chopsticks(600, 506, -172, 0.8))
    # 2: what is in the pot: green vegetables, white tofu and round meatballs
    p2 = (wall_room("#f3e6d3", 330)
          + pet("panda-happy", 80, 440, 210) + pet("dog-happy", 722, 440, 200, flip=True)
          + dining_table(400, 380, 820)
          + hot_pot(400, 330, 250, 78, 150) + hot_steam(400, 236, 1.2)
          + heart(90, 150, 0.8) + heart(712, 150, 0.8) + sparkle(250, 120, 0.8) + sparkle(560, 110, 0.7))
    # 3: the meatball is too hot, so the dog blows on it first
    dx, dy, ds = 250, 570, 380
    mox, moy = sp(dx, dy, ds, 113, 133)
    bx, by = mox + 6, moy + 104
    spoon = (f'<path d="M{bx + 30} {by + 18} L{bx + 120} {by + 70}" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
             f'<path d="M{bx + 30} {by + 18} L{bx + 120} {by + 70}" stroke="#ffffff" stroke-width="15" stroke-linecap="round"/>'
             f'<ellipse cx="{bx}" cy="{by + 14}" rx="48" ry="24" fill="#ffffff" stroke="{INK}" stroke-width="3.5"/>')
    p3 = (wall_room("#f3e6d3", 360)
          + pet("panda-happy", 670, 520, 230, flip=True) + question(730, 190, 0.8)
          + pet("dog-happy", dx, dy, ds)
          + on(dx, dy, ds, '<ellipse cx="113" cy="136" rx="17" ry="12" fill="#fff0d6"/>'
                           '<ellipse cx="114" cy="134" rx="6" ry="7" fill="#e8848f" stroke="#7a4a3a" stroke-width="2.5"/>')
          + blow(mox + 1, moy + 18, 1.0, -90)
          + spoon + meatball(bx, by + 2, 1.9)
          + f'<g fill="none" stroke="#b8c4cf" stroke-width="5" stroke-linecap="round">'
            f'<path d="M{bx + 30} {by - 20} q30 -10 50 6 q20 14 46 0"/><path d="M{bx + 26} {by - 2} q34 -8 56 8 q20 12 44 -2"/></g>'
          + ouch(bx + 64, by - 40, 1.2) + bang(bx + 190, by - 290, 1.0) + sweat(mox - 120, moy - 160, 1.4)
          + dining_table(400, 555, 820)
          + hot_pot(660, 482, 110, 30, 50))
    # 4: full and warm: empty pot, rosy cheeks, warm glow, warm lines
    px, py, ps = 185, 505, 270
    dx, dy, ds = 615, 505, 260
    p4 = (wall_room("#f6e4cc", 370) + cold_window(300, 40)
          + warm_glow(185, 330, 220) + warm_glow(615, 330, 210)
          + pet("panda-sleepy", px, py, ps) + on(px, py, ps, rosy("panda"))
          + pet("dog-sleepy", dx, dy, ds, flip=True) + on(dx, dy, ds, rosy("dog"), flip=True)
          + heat(30, 290) + heat(710, 290)
          + dining_table(400, 455, 780)
          + hot_pot(400, 382, 120, 32, 60, items="empty")
          + rice_bowl(170, 488, 0.9) + rice_bowl(630, 488, 0.9, band="#ff9aa8")
          + heart(400, 270, 1.0) + heart(340, 300, 0.6) + heart(460, 300, 0.6) + sparkle(110, 120) + sparkle(690, 120, 0.8))
    return [p1, p2, p3, p4]


def story_bike():
    plain = (sky() + sun(700, 80) + cloud(200, 90, 0.8) + grass(400) + tree(90, 420, 0.55) + road(470))
    # 1 the leopard's bike is red
    p1 = (plain + color_bike(500, 545, 1.15)
          + pet("leopard-happy", 230, 565, 230)
          + sparkle(420, 330) + sparkle(620, 320, 0.8) + sparkle(520, 290, 0.6) + heart(330, 300, 0.7))
    # 2 helmet on first
    p2 = (plain + color_bike(560, 545, 1.0)
          + pet("leopard-happy", 290, 565, 250) + on(290, 565, 250, helmet("leopard", "#ffd877"))
          + sparkle(200, 260) + sparkle(390, 250, 0.8) + bang(420, 300))
    # 3 riding with the dog to the big tree in the park
    rides = (sky() + sun(400, 80, 34) + cloud(200, 90, 0.8) + grass(400) + road(470)
             + big_tree(650, 440, 1.1))
    lx, ly, ls = 480, 432, 170
    dx, dy, ds = 220, 452, 160
    p3 = (rides
          + color_bike(225, 565, 0.95, color="#6fb2e8") + pet("dog-happy", dx, dy, ds) + on(dx, dy, ds, helmet("dog", "#b5e8a8"))
          + color_bike(480, 545) + pet("leopard-happy", lx, ly, ls) + on(lx, ly, ls, helmet("leopard", "#ffd877"))
          + speed(110, 400) + speed(360, 380))
    # 4 tired, sitting under the tree drinking water
    shade = (sky() + sun(720, 70, 34) + cloud(200, 90, 0.8) + grass(400) + big_tree(400, 440, 1.05))
    lx, ly, ls = 300, 565, 200
    dx, dy, ds = 510, 565, 200
    lmx, lmy = sp(lx, ly, ls, 106, 124)
    dmx, dmy = sp(dx, dy, ds, 112, 128)
    p4 = (shade
          + color_bike(690, 520, 0.72, -4) + color_bike(115, 525, 0.68, 4, color="#6fb2e8")
          + helmet_alone(170, 560, 0.7, "#ffd877", -8) + helmet_alone(650, 565, 0.7, "#b5e8a8", 6)
          + pet("leopard-sleepy", lx, ly, ls) + bottle(lmx + 4, lmy + 4, -118, 0.7)
          + pet("dog-happy", dx, dy, ds) + bottle(dmx + 4, dmy + 6, -118, 0.7)
          + sweat(lx - 74, ly - 178, 1.3) + sweat(lx - 92, ly - 136, 1.0) + sweat(dx - 88, dy - 172, 1.3) + sweat(dx - 104, dy - 130, 1.0))
    return [p1, p2, p3, p4]


STORIES = {
    "pic-sleep": story_sleep,
    "pic-plant": story_plant,
    "pic-scooter": story_scooter,
    "pic-hotpot": story_hotpot,
    "pic-bike": story_bike,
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
