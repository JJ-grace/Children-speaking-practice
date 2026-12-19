#!/usr/bin/env python3
"""Draw the word pictures that have no matching emoji.

Same 繪本風 as the story pictures: soft pastel fills with a warm-brown line,
and the painted friends from img/pets where a person is needed. Writes one
square WebP per picture to img/words/. It only runs on a developer's computer.

Needs: Python 3 and Pillow, plus cairosvg (or ffmpeg built with librsvg).

    python3 scripts/word_art.py              # every picture
    python3 scripts/word_art.py eraser       # one picture
    python3 scripts/word_art.py --sheet out.png   # also a contact sheet to check them
"""
import base64
import io
import math
import os
import shutil
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PETS = os.path.join(ROOT, "img", "pets")
OUT = os.path.join(ROOT, "img", "words")
SIZE = 400
INK = "#8a6a55"
LINE = f'stroke="{INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
THIN = f'stroke="{INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"'
SKIN = "#ffe2c6"
_sprites = {}


def sprite_uri(name):
    if name not in _sprites:
        img = Image.open(os.path.join(PETS, name + ".webp")).convert("RGBA")
        buf = io.BytesIO()
        img.save(buf, "PNG")
        _sprites[name] = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()
    return _sprites[name]


def pet(name, x, y, size=200, flip=False, clip=None):
    """x, y is the bottom centre of the friend."""
    left = x - size / 2
    top = y - size * 0.95
    t = f"translate({left + size},{top}) scale(-1,1)" if flip else f"translate({left},{top})"
    c = f' clip-path="url(#{clip})"' if clip else ""
    return f'<g{c}><image href="{sprite_uri(name)}" width="{size}" height="{size}" transform="{t}"/></g>'


def sparkle(x, y, s=1.0, color="#ffd36b"):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0 -16 C2 -4 4 -2 16 0 C4 2 2 4 0 16 '
            f'C-2 4 -4 2 -16 0 C-4 -2 -2 -4 0 -16 Z" fill="{color}"/>')


def shadow(x, y, rx, ry=12):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#000" opacity=".07"/>'


# ---------- ㄘ ----------

def board_eraser():
    """板擦: a chalkboard eraser wiping chalk off a green board."""
    chalk = ('<path d="M70 110 q30 -26 60 0 t60 0" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
             '<path d="M78 168 h70 M92 150 v38" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>'
             '<path d="M220 100 l20 40 l20 -40" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".9"/>')
    smear = '<path d="M180 200 q60 -30 150 -10 l0 40 q-80 -10 -150 20 z" fill="#ffffff" opacity=".28"/>'
    board = (f'<rect x="30" y="50" width="340" height="250" rx="16" fill="#d9a877" {LINE}/>'
             f'<rect x="48" y="68" width="304" height="214" rx="8" fill="#6fa58a" {THIN}/>'
             f'<rect x="120" y="286" width="160" height="12" rx="5" fill="#c4935f" {THIN}/>'
             '<rect x="140" y="278" width="34" height="9" rx="4" fill="#fff" stroke="#c9b8a6" stroke-width="2"/>'
             '<rect x="190" y="278" width="26" height="9" rx="4" fill="#ffd1dc" stroke="#c9b8a6" stroke-width="2"/>')
    eraser = (f'<g transform="translate(250,240) rotate(-14)">'
              f'<rect x="-92" y="-8" width="184" height="30" rx="6" fill="#5f6475" {LINE}/>'
              '<path d="M-80 2 v14 M-60 2 v14 M-40 2 v14 M-20 2 v14 M0 2 v14 M20 2 v14 M40 2 v14 M60 2 v14 M80 2 v14" stroke="#7d8394" stroke-width="3"/>'
              f'<path d="M-86 -8 V-46 q0 -14 14 -14 H72 q14 0 14 14 V-8 Z" fill="#f6c453" {LINE}/>'
              '<path d="M-66 -46 h70" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>'
              '</g>')
    dust = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity=".85"/>'
                   for x, y, r in [(150, 262, 9), (132, 248, 6), (162, 240, 5), (120, 272, 5), (352, 210, 6)])
    return board + chalk + smear + eraser + dust


def rubber_eraser():
    """橡皮擦: an eraser rubbing out a pencil line, with crumbs."""
    paper = (f'<path d="M50 120 L330 80 L360 300 L80 340 Z" fill="#ffffff" {LINE}/>'
             '<path d="M70 170 L340 132 M76 220 L346 182 M82 270 L352 232" stroke="#cfe3f5" stroke-width="3"/>')
    line = '<path d="M90 200 q40 -40 80 -10" fill="none" stroke="#6b6b6b" stroke-width="6" stroke-linecap="round"/>'
    faint = '<path d="M170 190 q30 20 60 -4" fill="none" stroke="#6b6b6b" stroke-width="6" stroke-linecap="round" stroke-dasharray="4 12" opacity=".35"/>'
    eraser = (f'<g transform="translate(255,215) rotate(-28)">'
              + shadow(0, 46, 70, 10) +
              f'<rect x="-82" y="-36" width="164" height="72" rx="14" fill="#fff8f2" {LINE}/>'
              f'<rect x="-30" y="-38" width="104" height="76" rx="4" fill="#8fc3ea" {LINE}/>'
              '<path d="M-18 -18 h78 M-18 0 h60" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>'
              '<path d="M-70 -24 v30" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".9"/>'
              '</g>')
    crumbs = "".join(f'<path d="M{x} {y} q6 -8 12 0 q-6 6 -12 0z" fill="#f4ece4" {THIN}/>'
                     for x, y in [(150, 250), (128, 232), (176, 268), (200, 290)])
    pencil = (f'<g transform="translate(118,300) rotate(-8)">'
              f'<rect x="-60" y="-10" width="96" height="20" rx="3" fill="#f6c453" {THIN}/>'
              f'<path d="M36 -10 L62 0 L36 10 Z" fill="#f3d9b5" {THIN}/>'
              '<path d="M54 -3 L62 0 L54 3 Z" fill="#5a4436"/>'
              f'<rect x="-74" y="-10" width="16" height="20" rx="3" fill="#f48f9b" {THIN}/>'
              '</g>')
    return paper + line + faint + crumbs + pencil + eraser


def scallion():
    """青蔥: a bunch of green onions tied with a band."""
    out = []
    for ang, dx in [(-16, -10), (0, 0), (14, 12)]:
        out.append(
            f'<g transform="translate({200 + dx},330) rotate({ang})">'
            # roots
            '<path d="M-12 22 q-8 14 -14 18 M-4 24 q-2 14 -6 20 M4 24 q4 12 6 20 M12 22 q8 12 14 16" '
            f'fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
            # white part
            f'<path d="M-16 -70 L-16 10 q0 16 16 16 q16 0 16 -16 L16 -70 Z" fill="#fbfaf2" {LINE}/>'
            # light green
            f'<path d="M-16 -70 L-16 -130 L16 -130 L16 -70 Z" fill="#cfeab0" {LINE}/>'
            # leaves splitting
            f'<path d="M-16 -128 L-40 -280 q4 -14 16 -6 L2 -130 Z" fill="#7cc36c" {LINE}/>'
            f'<path d="M16 -128 L34 -292 q-4 -14 -16 -4 L-2 -130 Z" fill="#8fd07d" {LINE}/>'
            '<path d="M-6 -60 v50" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".9"/>'
            '</g>')
    band = f'<path d="M168 232 q32 14 66 0" fill="none" stroke="#e46b6b" stroke-width="10" stroke-linecap="round"/>'
    return "".join(out) + band


def fish_bone():
    """魚刺: a fish skeleton left on a plate."""
    plate = (f'<ellipse cx="200" cy="230" rx="180" ry="110" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="230" rx="140" ry="80" fill="none" stroke="#bcd7f5" stroke-width="6"/>')
    head = (f'<path d="M110 230 q20 -62 82 -54 L192 284 q-62 8 -82 -54 z" fill="#fff4e6" {LINE}/>'
            '<circle cx="146" cy="214" r="11" fill="#ffffff" stroke="#8a6a55" stroke-width="4"/>'
            '<circle cx="146" cy="214" r="5" fill="#5a4436"/>'
            '<path d="M118 244 q10 4 18 0" fill="none" stroke="#8a6a55" stroke-width="3.5" stroke-linecap="round"/>')
    spine = f'<path d="M192 230 H320" {LINE} fill="none"/>'
    ribs = "".join(
        f'<path d="M{x} 230 q-8 -{h} 6 -{h + 14} M{x} 230 q-8 {h} 6 {h + 14}" fill="none" {LINE}/>'
        for x, h in [(214, 38), (240, 36), (266, 32), (292, 24)])
    tail = f'<path d="M318 230 L352 196 q-8 34 0 68 Z" fill="#fff4e6" {LINE}/>'
    return plate + spine + ribs + head + tail


def hand_palm(x, y, s, kind):
    """One hand, palm facing out, wrist at the bottom. kind: rock, scissors, paper."""
    g = []
    g.append(f'<g transform="translate({x},{y}) scale({s})">')
    finger = lambda fx, fy, ang, ln: (
        f'<g transform="translate({fx},{fy}) rotate({ang})"><rect x="-9" y="-{ln}" width="18" height="{ln + 12}" rx="9" fill="{SKIN}" {LINE}/></g>')
    if kind == "paper":
        g.append(finger(-30, -36, -24, 46))
        g.append(finger(-12, -44, -8, 58))
        g.append(finger(8, -46, 4, 62))
        g.append(finger(26, -42, 16, 54))
        g.append(finger(-44, 6, -62, 40))
    elif kind == "scissors":
        g.append(finger(-12, -44, -12, 62))
        g.append(finger(10, -44, 14, 62))
        g.append(finger(-44, 4, -62, 34))
    g.append(f'<rect x="-40" y="-52" width="80" height="80" rx="26" fill="{SKIN}" {LINE}/>')
    if kind in ("rock", "scissors"):
        bumps = [(-26, -50), (-4, -52), (18, -50)] if kind == "rock" else [(26, -44)]
        if kind == "rock":
            bumps.append((34, -44))
        for bx, by in bumps:
            g.append(f'<rect x="{bx - 11}" y="{by - 6}" width="22" height="26" rx="11" fill="{SKIN}" {LINE}/>')
        if kind == "rock":
            g.append(f'<path d="M-36 -6 q24 -14 46 0" fill="none" {LINE}/>')
    g.append(f'<rect x="-26" y="24" width="52" height="30" rx="8" fill="{SKIN}" {LINE}/>')
    g.append('<path d="M-30 18 h60" stroke="#ffe2c6" stroke-width="10"/>')
    g.append('<circle cx="-18" cy="-6" r="7" fill="#f7b3a8" opacity=".7"/>')
    g.append('</g>')
    return "".join(g)


def rock_paper_scissors():
    """猜拳: rock, scissors and paper hands."""
    bubbles = "".join(f'<circle cx="{x}" cy="{y}" r="88" fill="{c}" opacity=".55"/>'
                      for x, y, c in [(104, 124, "#bcd7f5"), (296, 124, "#fde7c8"), (200, 288, "#d5ebd4")])
    hands = (hand_palm(104, 140, 1.0, "rock") + hand_palm(296, 140, 1.0, "scissors")
             + hand_palm(200, 306, 1.0, "paper"))
    return bubbles + hands + sparkle(200, 150, 1.1) + sparkle(60, 300, 0.8, "#f48f9b") + sparkle(344, 300, 0.8, "#a9dcc8")


def hide_and_seek():
    """捉迷藏: one friend counts with eyes shut, another peeks out from behind a tree."""
    clip = '<defs><clipPath id="behind"><rect x="0" y="0" width="282" height="400"/></clipPath></defs>'
    ground = ('<ellipse cx="200" cy="350" rx="194" ry="36" fill="#bfe3a8" stroke="#9cc98a" stroke-width="4"/>')
    tree = (f'<g fill="#a7d69a" {THIN}><circle cx="200" cy="96" r="70"/><circle cx="276" cy="120" r="58"/>'
            '<circle cx="320" cy="60" r="52"/><circle cx="250" cy="50" r="58"/></g>'
            '<g fill="#c3e6b4"><circle cx="230" cy="40" r="18"/><circle cx="300" cy="96" r="14"/></g>')
    trunk = f'<path d="M232 344 Q242 230 236 150 H292 Q286 230 300 344 Z" fill="#c99a72" {LINE}/>'
    peek = pet("bobo-happy", 322, 340, 150, flip=True)
    counter = pet("dog-sleepy", 110, 346, 170)
    bubble = (f'<path d="M30 92 h120 a18 18 0 0 1 18 18 v34 a18 18 0 0 1 -18 18 h-66 l-16 16 v-16 h-38 a18 18 0 0 1 -18 -18 v-34 a18 18 0 0 1 18 -18 z" fill="#ffffff" {THIN}/>'
              '<text x="88" y="140" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-weight="bold" font-size="36" fill="#e0766f">1 2 3</text>')
    ques = ('<path d="M352 186 q0 -18 16 -18 q16 0 16 14 q0 10 -12 16 v10" fill="none" stroke="#f08a8a" stroke-width="7" stroke-linecap="round"/>'
            '<circle cx="372" cy="226" r="4.5" fill="#f08a8a"/>')
    # The friend behind the tree is drawn first, then the trunk on top of its left half.
    return clip + ground + tree + peek + trunk + counter + bubble + ques


def stadium_track():
    """操場: the school sports field with a running track."""
    school = (f'<rect x="96" y="40" width="208" height="96" rx="6" fill="#ffe8d6" {LINE}/>'
              f'<path d="M86 46 L200 10 L314 46 Z" fill="#f48f9b" {LINE}/>'
              '<circle cx="200" cy="34" r="12" fill="#ffffff" stroke="#8a6a55" stroke-width="3.5"/>'
              '<path d="M200 26 v8 l6 4" stroke="#8a6a55" stroke-width="3" fill="none" stroke-linecap="round"/>'
              + "".join(f'<rect x="{x}" y="{y}" width="30" height="24" rx="3" fill="#cfe9fb" {THIN}/>'
                        for x in (114, 156, 214, 256) for y in (62, 100)))
    track = (f'<ellipse cx="200" cy="268" rx="186" ry="112" fill="#ec9a7a" {LINE}/>'
             '<ellipse cx="200" cy="268" rx="160" ry="90" fill="none" stroke="#ffffff" stroke-width="4"/>'
             '<ellipse cx="200" cy="268" rx="136" ry="70" fill="none" stroke="#ffffff" stroke-width="4"/>'
             f'<ellipse cx="200" cy="268" rx="112" ry="52" fill="#a7d69a" {LINE}/>'
             '<path d="M200 216 v104" stroke="#ffffff" stroke-width="4"/>'
             '<circle cx="200" cy="268" r="16" fill="none" stroke="#ffffff" stroke-width="4"/>'
             f'<path d="M100 252 h-14 v32 h14" fill="none" stroke="#ffffff" stroke-width="5"/>'
             f'<path d="M300 252 h14 v32 h-14" fill="none" stroke="#ffffff" stroke-width="5"/>')
    runner = pet("rabbit-jump", 316, 382, 110)
    return school + track + runner


# ---------- ㄙ ----------

def driver():
    """司機: a friend in a driver's cap at the wheel of a bus."""
    body = (f'<rect x="40" y="40" width="320" height="300" rx="40" fill="#8fc3ea" {LINE}/>'
            f'<rect x="64" y="70" width="272" height="150" rx="18" fill="#e9f6ff" {LINE}/>'
            f'<rect x="120" y="22" width="160" height="34" rx="10" fill="#f6c453" {LINE}/>'
            '<path d="M150 39 h100" stroke="#fff" stroke-width="6" stroke-linecap="round"/>')
    friend = pet("dog-happy", 200, 264, 190)
    cap = (f'<path d="M150 92 q50 -38 100 0 l4 18 h-108 z" fill="#3f5a8a" {LINE}/>'
           f'<path d="M140 110 h120 q8 0 4 8 q-64 12 -128 0 q-4 -8 4 -8z" fill="#2f4570" {LINE}/>'
           '<circle cx="200" cy="96" r="8" fill="#f6c453" stroke="#8a6a55" stroke-width="3"/>')
    wheel = (f'<circle cx="200" cy="232" r="46" fill="none" stroke="#5a4436" stroke-width="12"/>'
             '<circle cx="200" cy="232" r="46" fill="none" stroke="#7b6a5f" stroke-width="5"/>'
             '<path d="M160 222 h80" stroke="#5a4436" stroke-width="10" stroke-linecap="round"/>')
    dash = (f'<rect x="64" y="226" width="272" height="20" rx="6" fill="#6aa6d8" {THIN}/>'
            f'<circle cx="96" cy="290" r="20" fill="#fff4c7" {LINE}/><circle cx="304" cy="290" r="20" fill="#fff4c7" {LINE}/>'
            f'<rect x="150" y="278" width="100" height="28" rx="8" fill="#ffffff" {THIN}/>'
            '<path d="M166 292 h68" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>'
            f'<rect x="54" y="328" width="292" height="26" rx="10" fill="#d9e2ea" {LINE}/>'
            f'<rect x="70" y="350" width="50" height="34" rx="10" fill="#5a4436" {LINE}/>'
            f'<rect x="280" y="350" width="50" height="34" rx="10" fill="#5a4436" {LINE}/>')
    return body + friend + cap + wheel + dash


def temple():
    """寺廟: a Taiwanese temple with a swallowtail roof, red pillars and lanterns."""
    base = (f'<rect x="40" y="318" width="320" height="30" rx="6" fill="#d9d2c8" {LINE}/>'
            f'<rect x="64" y="340" width="272" height="20" rx="4" fill="#c4bbb0" {THIN}/>')
    hall = (f'<rect x="76" y="190" width="248" height="130" fill="#f6ead8" {LINE}/>'
            f'<rect x="150" y="222" width="100" height="98" rx="4" fill="#d9534f" {LINE}/>'
            '<path d="M200 222 v98" stroke="#8a6a55" stroke-width="4"/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="3.6" fill="#f6c453"/>'
                      for x in (166, 182, 218, 234) for y in (246, 270, 294))
            + f'<rect x="88" y="190" width="22" height="130" fill="#d9534f" {THIN}/>'
            + f'<rect x="290" y="190" width="22" height="130" fill="#d9534f" {THIN}/>'
            + f'<rect x="166" y="196" width="68" height="20" rx="3" fill="#2f6f5e" {THIN}/>'
            '<path d="M178 206 h44" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/>')
    roof = (f'<path d="M28 196 Q60 182 90 170 L310 170 Q340 182 372 196 Q380 168 392 150 Q350 162 318 148 L82 148 '
            f'Q50 162 8 150 Q20 168 28 196 Z" fill="#f3a24b" {LINE}/>'
            f'<path d="M60 150 Q120 132 200 132 Q280 132 340 150" fill="none" stroke="#e07f3b" stroke-width="5"/>'
            + "".join(f'<path d="M{x} 152 v16" stroke="#e07f3b" stroke-width="4"/>' for x in range(96, 310, 22)))
    upper = (f'<rect x="130" y="98" width="140" height="52" fill="#d9534f" {LINE}/>'
             f'<path d="M98 104 Q120 92 140 84 L260 84 Q280 92 302 104 Q310 84 320 70 Q290 78 266 66 L134 66 '
             f'Q110 78 80 70 Q90 84 98 104 Z" fill="#f3a24b" {LINE}/>'
             f'<circle cx="200" cy="50" r="14" fill="#f6c453" {LINE}/>'
             f'<path d="M168 62 q16 -14 20 -2 M232 62 q-16 -14 -20 -2" fill="none" stroke="#2f9a7a" stroke-width="7" stroke-linecap="round"/>')
    lanterns = "".join(
        f'<path d="M{x} 196 v10" stroke="{INK}" stroke-width="3"/>'
        f'<ellipse cx="{x}" cy="230" rx="22" ry="26" fill="#e8504a" {THIN}/>'
        f'<rect x="{x - 10}" y="202" width="20" height="6" rx="2" fill="#f6c453" {THIN}/>'
        f'<rect x="{x - 10}" y="252" width="20" height="6" rx="2" fill="#f6c453" {THIN}/>'
        f'<path d="M{x} 258 v14" stroke="#f6c453" stroke-width="4" stroke-linecap="round"/>'
        for x in (126, 274))
    return base + hall + lanterns + roof + upper


def watering():
    """灑水: a garden hose spraying water over flowers."""
    ground = '<ellipse cx="220" cy="344" rx="178" ry="40" fill="#bfe3a8" stroke="#9cc98a" stroke-width="4"/>'
    hose = (f'<path d="M40 372 q-30 -40 10 -60 q40 -20 70 10 q30 30 -10 46 q-40 14 -40 -30 q0 -50 90 -76 L150 204" '
            f'fill="none" stroke="#5aa95f" stroke-width="18" stroke-linecap="round"/>'
            f'<path d="M40 372 q-30 -40 10 -60 q40 -20 70 10 q30 30 -10 46 q-40 14 -40 -30 q0 -50 90 -76 L150 204" '
            'fill="none" stroke="#8fd07d" stroke-width="8" stroke-linecap="round"/>')
    nozzle = (f'<g transform="translate(150,204) rotate(-28)">'
              f'<rect x="-6" y="-14" width="70" height="28" rx="8" fill="#f6c453" {LINE}/>'
              f'<rect x="60" y="-18" width="20" height="36" rx="6" fill="#f48f9b" {LINE}/>'
              f'<path d="M10 14 l-6 34 h18 l6 -34" fill="#f6c453" {LINE}/>'
              '</g>')
    spray = []
    for i, (ang, ln) in enumerate([(-50, 190), (-38, 210), (-26, 220), (-14, 210), (-2, 190)]):
        a = math.radians(ang)
        sx, sy = 225, 164
        ex, ey = sx + math.cos(a) * ln, sy + math.sin(a) * ln
        mx, my = sx + math.cos(a) * ln * 0.55, sy + math.sin(a) * ln * 0.55 - 40
        spray.append(f'<path d="M{sx} {sy} Q{mx:.0f} {my:.0f} {ex:.0f} {ey + 150:.0f}" fill="none" stroke="#8fc3ea" '
                     f'stroke-width="5" stroke-linecap="round" stroke-dasharray="14 12" opacity=".95"/>')
    drops = "".join(f'<path d="M{x} {y} q-7 12 0 16 q7 -4 0 -16z" fill="#bfe0f7" stroke="#6aa6d8" stroke-width="2.5"/>'
                    for x, y in [(330, 220), (360, 260), (300, 270), (380, 200), (344, 300)])
    flowers = ""
    for x, y, c in [(312, 310, "#f48f9b"), (362, 300, "#f6c453"), (262, 318, "#bcaef0")]:
        flowers += f'<path d="M{x} {y + 34} v-34" stroke="#6aa95f" stroke-width="5"/>'
        flowers += "".join(f'<circle cx="{x + math.cos(t) * 11:.1f}" cy="{y + math.sin(t) * 11:.1f}" r="9" fill="{c}" {THIN}/>'
                           for t in [k * math.pi * 2 / 5 for k in range(5)])
        flowers += f'<circle cx="{x}" cy="{y}" r="7" fill="#ffd877" {THIN}/>'
    return ground + "".join(spray) + drops + flowers + hose + nozzle


def mulberry_fruit(x, y, ang, s=1.0):
    dots = []
    for row in range(6):
        ry = -36 + row * 13
        width = [10, 15, 18, 18, 15, 10][row]
        n = [2, 3, 3, 3, 3, 2][row]
        for k in range(n):
            rx = -width + (2 * width) * (k / (n - 1) if n > 1 else 0.5)
            dots.append(f'<circle cx="{rx:.1f}" cy="{ry}" r="9" fill="#6b2f63" stroke="#4a1f45" stroke-width="2.5"/>')
            dots.append(f'<circle cx="{rx - 3:.1f}" cy="{ry - 3}" r="2.5" fill="#c98bc0"/>')
    stem = f'<path d="M0 -44 q4 -16 14 -22" fill="none" stroke="#6aa95f" stroke-width="5" stroke-linecap="round"/>'
    return f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">' + stem + "".join(dots) + '</g>'


def leaf(x, y, ang, s=1.0, color="#8fd07d"):
    teeth = "".join(f'<path d="M{px} {py} l8 -2" stroke="{INK}" stroke-width="3"/>' for px, py in [])
    return (f'<g transform="translate({x},{y}) rotate({ang}) scale({s})">'
            f'<path d="M0 0 Q-60 -40 -10 -120 q4 8 10 4 q6 4 10 -4 Q60 -40 0 0 Z" fill="{color}" {LINE}/>'
            '<path d="M0 -6 V-104 M0 -40 l-22 -18 M0 -66 l20 -18 M0 -40 l22 -18 M0 -66 l-20 -18" fill="none" '
            'stroke="#5aa95f" stroke-width="3.5" stroke-linecap="round"/>' + teeth + '</g>')


def mulberries():
    """桑葚: dark purple mulberries with their leaves."""
    leaves = leaf(140, 250, -40, 1.4) + leaf(270, 260, 36, 1.4, "#a7d69a")
    fruits = mulberry_fruit(150, 250, -18, 1.25) + mulberry_fruit(230, 280, 14, 1.25) + mulberry_fruit(300, 200, 28, 1.1)
    return leaves + fruits + sparkle(90, 120, 0.9) + sparkle(330, 330, 0.7, "#f48f9b")


def plastic_bag():
    """塑膠袋: a see-through plastic shopping bag with handles."""
    inside = ('<g opacity=".55">'
              f'<circle cx="160" cy="276" r="44" fill="#f47a7a" {THIN}/>'
              f'<path d="M160 232 q4 -14 14 -18" fill="none" {THIN}/>'
              f'<path d="M236 330 l30 -110 q14 -6 22 6 l-30 108 z" fill="#f3a24b" {THIN}/>'
              f'<path d="M272 216 q-8 -30 6 -46 M282 216 q10 -26 30 -30" fill="none" stroke="#5aa95f" stroke-width="7" stroke-linecap="round"/>'
              '</g>')
    bag = (f'<path d="M80 140 Q70 120 96 60 Q110 40 132 62 Q146 92 150 140 L250 140 Q254 92 268 62 Q290 40 304 60 '
           f'Q330 120 320 140 Q348 250 330 344 Q200 374 70 344 Q52 250 80 140 Z" fill="#f4f9ff" fill-opacity=".62" {LINE}/>'
           '<path d="M104 82 Q116 64 124 82 L130 140 H98 Z" fill="#ffffff" opacity=".9"/>'
           '<path d="M276 82 Q284 64 296 82 L302 140 H270 Z" fill="#ffffff" opacity=".9"/>'
           '<path d="M110 170 q30 30 10 80 M300 180 q-20 50 6 100 M180 330 q30 -30 70 0" fill="none" stroke="#c9dff2" stroke-width="4" stroke-linecap="round"/>'
           '<path d="M98 168 q-6 40 2 80" stroke="#ffffff" stroke-width="9" stroke-linecap="round" fill="none"/>'
           '<path d="M150 140 H250" stroke="#e46b6b" stroke-width="6"/>')
    return inside + bag


def shoot(x, y, s=1.0):
    """One bamboo shoot standing up, its tip bending a little; x, y is the middle of its base."""
    body = f'<path d="M-78 0 C-92 -80 -42 -170 22 -244 C26 -170 88 -90 74 0 Z" fill="#e6bd82" {LINE}/>'
    # Each sheath wraps round the shoot: a line rising across it, ending in a pointed tip.
    rows = [(-30, -84, 76, -66), (-76, -104, 66, -132), (-24, -150, 56, -170), (-58, -186, 40, -206), (-4, -212, 30, -232)]
    sheaths = []
    for i, (lx, ly, rx, ry) in enumerate(rows):
        if i % 2 == 0:
            a, b = (lx * 0 - 82 + (i * 14), ly + 40), (rx, ry)
        else:
            a, b = (rx, ry + 40), (lx * 0 - 70 + (i * 14), ly)
        cx = (a[0] + b[0]) / 2
        cy = max(a[1], b[1]) + 14
        sheaths.append(f'<path d="M{a[0]} {a[1]} Q{cx:.0f} {cy:.0f} {b[0]} {b[1]}" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')
        tip_dir = 1 if i % 2 == 0 else -1
        sheaths.append(f'<path d="M{b[0]} {b[1]} l{10 * tip_dir} -16 l{-6 * tip_dir} 16 z" fill="#c9965a" {THIN}/>')
    shade = '<path d="M30 -20 C40 -90 30 -160 16 -214" fill="none" stroke="#d29c5c" stroke-width="12" stroke-linecap="round" opacity=".5"/>'
    shine = '<path d="M-52 -30 C-58 -80 -36 -130 -14 -170" fill="none" stroke="#fff1d6" stroke-width="8" stroke-linecap="round" opacity=".8"/>'
    tip = f'<path d="M14 -222 C18 -232 20 -238 22 -244 C30 -232 30 -220 24 -212 Z" fill="#9fbf6a" {THIN}/>'
    hairs = "".join(f'<circle cx="{px}" cy="{py}" r="2.6" fill="#7a5a3a" opacity=".55"/>'
                    for px, py in [(-44, -24), (34, -36), (-22, -76), (28, -100), (-6, -134), (16, -170)])
    base = f'<path d="M-78 0 Q-2 24 74 0" fill="#f3e3c3" {LINE}/>'
    return (f'<g transform="translate({x},{y}) scale({s})">' + body + shade + shine + "".join(sheaths)
            + tip + hairs + base + '</g>')


def bamboo_shoot():
    """筍子: one bamboo shoot."""
    return shadow(200, 350, 110, 16) + shoot(200, 352, 1.3) + sparkle(318, 120, 0.9) + sparkle(84, 170, 0.7, "#a9dcc8")


def bamboo_grove():
    """竹筍: a bamboo shoot coming out of the ground under bamboo."""
    stalks = ""
    for x, w in [(60, 30), (330, 34), (110, 22)]:
        stalks += f'<rect x="{x - w / 2}" y="14" width="{w}" height="320" rx="6" fill="#8fd07d" {THIN}/>'
        stalks += "".join(f'<path d="M{x - w / 2} {yy} h{w}" stroke="{INK}" stroke-width="3.5"/>' for yy in (70, 160, 250))
    leaves = "".join(
        f'<path transform="translate({x},{y}) rotate({a})" d="M0 0 q30 -14 70 0 q-40 10 -70 0z" fill="#7cc36c" {THIN}/>'
        for x, y, a in [(75, 70, -20), (345, 160, 200), (120, 160, -30), (345, 70, 210), (60, 250, 20)])
    ground = ('<ellipse cx="200" cy="340" rx="196" ry="44" fill="#c9a37a" stroke="#a8825a" stroke-width="4"/>'
              f'<path d="M110 330 Q200 268 290 330 Z" fill="#b48c63" {THIN}/>')
    return stalks + leaves + ground + shoot(200, 330, 0.95)


def cough():
    """咳嗽: a friend with a scarf coughing, little puffs coming out."""
    friend = pet("dog-sleepy", 170, 372, 280)
    scarf = (f'<path d="M96 290 q74 26 148 0 l4 24 q-78 26 -156 0 z" fill="#f48f9b" {LINE}/>'
             f'<path d="M188 304 l14 56 h-32 z" fill="#f48f9b" {LINE}/>'
             '<path d="M120 300 l6 12 M150 306 l4 12 M210 306 l-4 12" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>')
    # a curled paw at the corner of the mouth, toe beans showing
    paw = (f'<g transform="translate(232,262) rotate(-18)">'
           f'<path d="M-22 18 Q-30 -22 0 -26 Q30 -22 24 14 Q10 28 -22 18 Z" fill="#fff1dc" {LINE}/>'
           '<circle cx="-10" cy="-12" r="5" fill="#f7a8a8"/><circle cx="4" cy="-15" r="5" fill="#f7a8a8"/>'
           '<circle cx="16" cy="-8" r="4.5" fill="#f7a8a8"/><ellipse cx="2" cy="4" rx="9" ry="7" fill="#f7a8a8"/>'
           '</g>')
    puffs = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#eef3f8" {THIN}/>'
                    for x, y, r in [(276, 214, 18), (316, 184, 24), (358, 148, 28)])
    lines = ('<path d="M262 262 l30 8 M258 284 l26 18 M268 238 l24 -6" stroke="#8a6a55" stroke-width="4" stroke-linecap="round"/>'
             '<path d="M84 128 q7 -12 14 0 q-7 16 -14 0z" fill="#bfe0f7" stroke="#6aa6d8" stroke-width="2.5"/>'
             '<path d="M60 168 l-14 -6 M62 186 l-16 2" stroke="#8a6a55" stroke-width="4" stroke-linecap="round"/>')
    # cover the smile with fur colour and give an open, coughing mouth
    mouth = ('<rect x="132" y="234" width="42" height="27" rx="8" fill="#ffefd5"/>'
             '<ellipse cx="153" cy="249" rx="8" ry="10" fill="#b05a50" stroke="#5a4436" stroke-width="3"/>'
             '<path d="M126 196 l18 6 M182 202 l18 -6" stroke="#5a4436" stroke-width="4" stroke-linecap="round"/>')
    return friend + mouth + scarf + paw + puffs + lines


def gas_tank():
    """瓦斯: a gas cylinder."""
    collar = (f'<path d="M136 70 Q136 40 200 40 Q264 40 264 70 L264 116 L136 116 Z" fill="#c9d3dc" {LINE}/>'
              '<ellipse cx="170" cy="78" rx="14" ry="12" fill="#ffffff" stroke="#8a6a55" stroke-width="3.5"/>'
              '<ellipse cx="230" cy="78" rx="14" ry="12" fill="#ffffff" stroke="#8a6a55" stroke-width="3.5"/>')
    valve = (f'<rect x="184" y="86" width="32" height="34" rx="6" fill="#e0b64c" {LINE}/>'
             f'<circle cx="200" cy="80" r="14" fill="#f6c453" {LINE}/>')
    body = (f'<path d="M110 150 Q110 110 200 110 Q290 110 290 150 L290 330 Q290 360 260 362 L140 362 Q110 360 110 330 Z" '
            f'fill="#9db3c8" {LINE}/>'
            f'<rect x="110" y="190" width="180" height="16" fill="#7f97ae" {THIN}/>'
            f'<rect x="110" y="300" width="180" height="16" fill="#7f97ae" {THIN}/>'
            '<path d="M132 150 V290" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".6"/>'
            f'<rect x="96" y="356" width="208" height="22" rx="8" fill="#7f97ae" {LINE}/>')
    flame = (f'<circle cx="214" cy="254" r="34" fill="#ffffff" {THIN}/>'
             '<path d="M214 226 q24 22 10 44 q-10 8 -20 0 q-14 -20 10 -44z" fill="#6aa6d8" stroke="#3f7fb8" stroke-width="3"/>'
             '<path d="M214 246 q10 12 4 22 q-6 4 -10 0 q-6 -10 6 -22z" fill="#bfe0f7"/>')
    return shadow(200, 380, 120, 12) + body + collar + valve + flame


def gas_stove():
    """瓦斯爐: a two-burner gas stove with blue flames."""
    top = (f'<path d="M30 200 L80 130 H320 L370 200 Z" fill="#e8edf2" {LINE}/>'
           f'<rect x="30" y="200" width="340" height="120" rx="12" fill="#c9d3dc" {LINE}/>')
    burners = ""
    for cx in (130, 270):
        burners += f'<ellipse cx="{cx}" cy="166" rx="56" ry="22" fill="#5f6475" {THIN}/>'
        burners += f'<ellipse cx="{cx}" cy="162" rx="30" ry="11" fill="#8b90a0" {THIN}/>'
        for k in range(-3, 4):
            fx = cx + k * 11
            h = 34 - abs(k) * 5
            burners += (f'<path d="M{fx - 6} 160 q6 -{h} 12 0 z" fill="#6aa6d8" stroke="#3f7fb8" stroke-width="2"/>'
                        f'<path d="M{fx - 3} 160 q3 -{h * 0.5:.0f} 6 0 z" fill="#d9efff"/>')
        burners += f'<path d="M{cx - 60} 166 h120 M{cx} 140 v52" stroke="#3b3f4a" stroke-width="6" stroke-linecap="round"/>'
    knobs = "".join(f'<circle cx="{x}" cy="260" r="26" fill="#ffffff" {LINE}/>'
                    f'<path d="M{x} 240 v20" stroke="#e46b6b" stroke-width="7" stroke-linecap="round"/>'
                    for x in (110, 290))
    panel = (f'<rect x="160" y="236" width="80" height="44" rx="8" fill="#5f6475" {THIN}/>'
             '<circle cx="200" cy="258" r="9" fill="#f6c453"/>')
    return shadow(200, 330, 170, 12) + top + burners + knobs + panel


def pineapple_cake():
    """鳳梨酥: pineapple cakes, one cut open to show the filling, a pineapple beside."""
    pine = (f'<g transform="translate(300,150)">'
            f'<path d="M0 -40 L-22 -96 L-4 -66 L0 -110 L8 -66 L26 -96 Z" fill="#7cc36c" {THIN}/>'
            f'<ellipse cx="0" cy="10" rx="46" ry="60" fill="#f6c453" {LINE}/>'
            '<path d="M-34 -20 L30 50 M-44 10 L14 66 M-20 -44 L44 16 M34 -20 L-30 50 M44 10 L-14 66 M20 -44 L-44 16" '
            'stroke="#d99a2b" stroke-width="3.5"/>'
            '</g>')

    def cube(x, y, w, cut=False):
        h = w * 0.62
        d = w * 0.34
        s = (f'<path d="M{x} {y} L{x + d} {y - d * 0.7} H{x + w + d} V{y + h - d * 0.7} L{x + w} {y + h} Z" fill="#c98a43" {LINE}/>'
             f'<path d="M{x} {y} L{x + d} {y - d * 0.7} H{x + w + d} L{x + w} {y} Z" fill="#e8b46a" {LINE}/>'
             f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#dba25a" {LINE}/>')
        if cut:
            s += (f'<rect x="{x + 12}" y="{y + 12}" width="{w - 24}" height="{h - 24}" rx="10" fill="#f6c453" stroke="#d99a2b" stroke-width="3"/>'
                  + "".join(f'<path d="M{x + 22 + k * 18} {y + 22} q6 10 0 {h - 44}" fill="none" stroke="#e0a12c" stroke-width="3" stroke-linecap="round"/>' for k in range(int((w - 44) / 18) + 1)))
        else:
            s += f'<path d="M{x + 14} {y + 14} h{w * 0.4}" stroke="#f3cf93" stroke-width="6" stroke-linecap="round"/>'
        return s

    plate = f'<ellipse cx="190" cy="316" rx="176" ry="46" fill="#ffffff" {LINE}/>'
    return pine + plate + cube(46, 230, 140) + cube(196, 250, 130, cut=True)


ART = {
    "board-eraser": board_eraser,
    "rubber-eraser": rubber_eraser,
    "scallion": scallion,
    "fish-bone": fish_bone,
    "rock-paper-scissors": rock_paper_scissors,
    "hide-and-seek": hide_and_seek,
    "track": stadium_track,
    "driver": driver,
    "temple": temple,
    "watering": watering,
    "mulberries": mulberries,
    "plastic-bag": plastic_bag,
    "bamboo-shoot": bamboo_shoot,
    "bamboo-grove": bamboo_grove,
    "cough": cough,
    "gas-tank": gas_tank,
    "gas-stove": gas_stove,
    "pineapple-cake": pineapple_cake,
}


def svg_doc(body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            f'width="{SIZE}" height="{SIZE}" viewBox="0 0 {SIZE} {SIZE}">{body}</svg>')


def rasterize(svg):
    try:
        import cairosvg  # noqa: WPS433
        return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode("utf-8")))).convert("RGBA")
    except ImportError:
        pass
    if not shutil.which("ffmpeg"):
        raise SystemExit("Needs cairosvg, or ffmpeg built with librsvg.")
    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, "in.svg")
        dst = os.path.join(tmp, "out.png")
        with open(src, "w", encoding="utf-8") as fh:
            fh.write(svg)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, dst], check=True)
        img = Image.open(dst).convert("RGBA")
    # ffmpeg's librsvg output keeps colour premultiplied by alpha; undo that so
    # see-through parts stay light instead of turning grey.
    px = img.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = px[x, y]
            if 0 < a < 255:
                px[x, y] = (min(255, r * 255 // a), min(255, g * 255 // a), min(255, b * 255 // a), a)
    return img


def render(name):
    img = rasterize(svg_doc(ART[name]()))
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name + ".webp")
    img.save(path, "WEBP", quality=86, method=6)
    return path, img


def sheet(images, path, labels):
    cell = 220
    cols = 6
    rows = (len(images) + cols - 1) // cols
    out = Image.new("RGB", (cols * cell, rows * (cell + 34)), "#fff8ef")
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc", 24)
    except OSError:
        font = ImageFont.load_default()
    d = ImageDraw.Draw(out)
    for i, (name, img) in enumerate(images):
        x, y = (i % cols) * cell, (i // cols) * (cell + 34)
        d.rounded_rectangle((x + 8, y + 8, x + cell - 8, y + cell - 8), 24, fill="#f8e3b0")
        small = img.resize((cell - 36, cell - 36), Image.LANCZOS)
        out.paste(small, (x + 18, y + 18), small)
        d.text((x + cell / 2, y + cell + 14), labels.get(name, name), fill="#5a4436", font=font, anchor="mm")
    out.save(path)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:]]
    sheet_path = None
    if "--sheet" in args:
        at = args.index("--sheet")
        sheet_path = args[at + 1]
        del args[at:at + 2]
    names = args or list(ART)
    done = []
    for n in names:
        p, img = render(n)
        done.append((n, img))
        print(p, os.path.getsize(p), "bytes")
    if sheet_path:
        sheet(done, sheet_path, {})
