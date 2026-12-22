#!/usr/bin/env python3
"""More picture words for 認識注音 (看注音選圖片 / 看圖片選注音), part ab.

Same 繪本風 as scripts/zhuyin_art.py. Writes one square WebP per picture to img/zhuyin/.

    python3 scripts/zhuyin_art_ab.py                  # every picture in this part
    python3 scripts/zhuyin_art_ab.py crab             # one picture
    python3 scripts/zhuyin_art_ab.py --sheet out.png  # also a contact sheet
"""
import math  # noqa: F401
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import INK, LINE, SKIN, THIN, pet, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402,F401
from zhuyin_art import BLUSH, EYE, OUT, face  # noqa: E402,F401


def _outlined(d, color, width):
    """A thick brown-edged stroke: ink underneath, colour on top."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{width + 10}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>')


def _note(x, y, s=1.0, color="#8fc3ea"):
    """A small music note drawn as shapes."""
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<ellipse cx="0" cy="0" rx="11" ry="8" transform="rotate(-20)" fill="{color}" {THIN}/>'
            f'<path d="M9 -3 V-44 q14 6 18 20" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>')


def _head(cx, cy, s=1.0, hair="#5a3d2e", mouth="smile"):
    """A round child-like head with ears, a fringe and the shared cute face."""
    r = 52 * s
    return (f'<ellipse cx="{cx - r}" cy="{cy + 6 * s}" rx="{12 * s}" ry="{16 * s}" fill="{SKIN}" {THIN}/>'
            f'<ellipse cx="{cx + r}" cy="{cy + 6 * s}" rx="{12 * s}" ry="{16 * s}" fill="{SKIN}" {THIN}/>'
            f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{r * 0.96}" fill="{SKIN}" {LINE}/>'
            f'<path d="M{cx - r - 2} {cy - 2 * s} C{cx - r} {cy - 60 * s} {cx + r} {cy - 60 * s} {cx + r + 2} {cy - 2 * s} '
            f'C{cx + 34 * s} {cy - 26 * s} {cx + 10 * s} {cy - 30 * s} {cx - 4 * s} {cy - 22 * s} '
            f'C{cx - 18 * s} {cy - 32 * s} {cx - 36 * s} {cy - 24 * s} {cx - r - 2} {cy - 2 * s} Z" fill="{hair}" {THIN}/>'
            + face(cx, cy + 10 * s, 0.8 * s, mouth, eye_gap=20))


def _arm(d, color, w=20):
    return _outlined(d, color, w)


# ---------- ㄆ ----------

def shadow_puppets():
    """皮影戲: a lit cloth screen in a wooden stage frame with two coloured leather puppets on rods, facing each other."""
    glow = ('<defs><radialGradient id="pyglow" cx="50%" cy="35%" r="70%">'
            '<stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#f7d98a"/></radialGradient></defs>')
    frame = (f'<rect x="28" y="36" width="344" height="262" rx="14" fill="#b5835a" {LINE}/>'
             f'<rect x="48" y="56" width="304" height="222" rx="6" fill="url(#pyglow)" {THIN}/>')
    skirt = (f'<path d="M40 296 H360 V350 q-20 14 -40 0 q-20 14 -40 0 q-20 14 -40 0 q-20 14 -40 0 q-20 14 -40 0 '
             f'q-20 14 -40 0 q-20 14 -40 0 q-20 14 -40 0 Z" fill="#e8504a" {LINE}/>'
             '<path d="M60 312 H340" stroke="#ffd36b" stroke-width="6" stroke-linecap="round"/>')

    def puppet(x, flip, robe, trim):
        sx = -1 if flip else 1
        g = [f'<g transform="translate({x},20) scale({sx * 1.12},1.12)">']
        figure = []
        # legs with pointed shoes
        figure.append(f'<path d="M-20 226 L-22 246 L-4 246 L-6 226 Z M6 226 L8 246 L28 246 L20 226 Z" fill="#5a4436"/>')
        # robe
        figure.append(f'<path d="M-24 112 L24 112 L36 228 L-36 228 Z" fill="{robe}" {THIN}/>'
                      f'<path d="M-28 160 H30 M-33 200 H35" stroke="{trim}" stroke-width="6"/>')
        figure.append("".join(f'<circle cx="{cx}" cy="{cy}" r="4" fill="#fff6d6"/>' for cx, cy in [(-10, 134), (10, 134), (0, 180), (-16, 214), (16, 214)]))
        # long jointed arms reaching forward
        for d in ("M18 120 L36 152 L50 124", "M-16 122 L-6 160 L22 176"):
            figure.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>'
                          f'<path d="{d}" fill="none" stroke="{robe}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>')
        figure.append('<circle cx="36" cy="152" r="3.5" fill="#fff6d6"/><circle cx="-6" cy="160" r="3.5" fill="#fff6d6"/>')
        # profile head with a pointed nose and a tall hat
        figure.append(f'<path d="M-14 114 Q-24 90 -12 76 Q4 64 18 78 L28 92 L18 96 Q18 106 8 114 Z" fill="#f6c453" {THIN}/>'
                      '<circle cx="10" cy="86" r="3.5" fill="#5a4436"/>'
                      f'<path d="M-16 78 L-8 48 L14 44 L20 78 Z" fill="{trim}" {THIN}/>'
                      f'<path d="M-4 44 q4 -14 12 -2" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
        body = "".join(figure)
        g.append(f'<g transform="translate(7,6)" opacity=".18"><g fill="#3b2f2f">{body}</g></g>')
        g.append(body)
        g.append('<path d="M50 124 L62 240" stroke="#5a4436" stroke-width="3.5" stroke-linecap="round"/>')
        g.append('</g>')
        return "".join(g)

    lamp = '<ellipse cx="200" cy="64" rx="110" ry="18" fill="#fff" opacity=".55"/>'
    return (shadow(200, 362, 170, 9) + glow + frame + lamp + puppet(122, False, "#e8504a", "#5a8fc0")
            + puppet(280, True, "#4fb3a2", "#e8504a") + skirt + sparkle(24, 26, 0.7))


# ---------- ㄇ ----------

def steamed_bun():
    """饅頭: three smooth plain white steamed buns (no pleats) on a plate, one torn open, with steam."""
    plate = (f'<ellipse cx="200" cy="300" rx="170" ry="56" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="296" rx="134" ry="38" fill="none" stroke="#bcd7f5" stroke-width="6"/>')

    def bun(x, y, w, h):
        return (f'<path d="M{x - w} {y} Q{x - w} {y - h} {x} {y - h} Q{x + w} {y - h} {x + w} {y} Q{x} {y + 16} {x - w} {y} Z" '
                f'fill="#fffdf6" {LINE}/>'
                f'<path d="M{x - w * 0.6} {y - h * 0.62} Q{x - w * 0.3} {y - h * 0.92} {x + w * 0.05} {y - h * 0.9}" fill="none" '
                'stroke="#fff" stroke-width="9" stroke-linecap="round"/>'
                f'<path d="M{x - w + 8} {y - 4} Q{x} {y + 8} {x + w - 8} {y - 4}" fill="none" stroke="#efe4d3" stroke-width="5" stroke-linecap="round"/>')
    half = (f'<path d="M262 304 Q258 230 316 222 Q356 232 352 292 Q312 316 262 304 Z" fill="#fffdf6" {LINE}/>'
            f'<path d="M286 296 Q284 250 318 244 Q340 254 338 286" fill="#fbf6ea" stroke="#efe4d3" stroke-width="4"/>'
            + "".join(f'<circle cx="{cx}" cy="{cy}" r="2.6" fill="#e6d9c4"/>' for cx, cy in [(300, 266), (318, 258), (312, 280), (328, 272), (298, 286)]))
    steam = ('<path d="M130 120 q-14 -18 0 -36 q14 -18 0 -36 M200 104 q-14 -18 0 -36 q14 -18 0 -36 M266 120 q-14 -18 0 -36 q14 -18 0 -36" '
             'fill="none" stroke="#d6c8bb" stroke-width="6" stroke-linecap="round"/>')
    return (shadow(200, 340, 160, 10) + plate + steam + bun(140, 262, 74, 104) + bun(250, 252, 62, 86)
            + bun(196, 300, 70, 92) + half + sparkle(54, 120, 0.8))


def ferris_wheel():
    """摩天輪: a big ferris wheel with coloured cabins on an A-shaped stand."""
    cx, cy, R = 200, 172, 128
    stand = (f'<path d="M200 172 L104 360 M200 172 L296 360" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
             '<path d="M200 172 L104 360 M200 172 L296 360" stroke="#c7ccd6" stroke-width="11" stroke-linecap="round"/>'
             f'<rect x="80" y="350" width="240" height="18" rx="8" fill="#8fd07d" {THIN}/>')
    spokes = "".join(
        f'<path d="M{cx} {cy} L{cx + R * math.cos(math.radians(a)):.1f} {cy + R * math.sin(math.radians(a)):.1f}" stroke="#9aa0ad" stroke-width="5"/>'
        for a in range(0, 360, 30))
    rim = (f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="{INK}" stroke-width="17"/>'
           f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="#f48f9b" stroke-width="9"/>'
           f'<circle cx="{cx}" cy="{cy}" r="{R - 34}" fill="none" stroke="#f7c4d0" stroke-width="5"/>')
    lights = "".join(f'<circle cx="{cx + R * math.cos(math.radians(a)):.1f}" cy="{cy + R * math.sin(math.radians(a)):.1f}" r="4" fill="#fff4b0"/>'
                     for a in range(15, 360, 30))
    cols = ["#8fc3ea", "#ffd36b", "#a9dcc8", "#b9a3e8", "#ffb86b", "#f7a8b8"]
    cabins = []
    for i, a in enumerate(range(0, 360, 60)):
        x = cx + R * math.cos(math.radians(a - 90))
        y = cy + R * math.sin(math.radians(a - 90))
        cabins.append(f'<path d="M{x:.1f} {y:.1f} V{y + 12:.1f}" stroke="{INK}" stroke-width="4"/>'
                      f'<rect x="{x - 22:.1f}" y="{y + 10:.1f}" width="44" height="38" rx="12" fill="{cols[i]}" {THIN}/>'
                      f'<rect x="{x - 13:.1f}" y="{y + 17:.1f}" width="26" height="14" rx="4" fill="#ffffff"/>')
    hub = f'<circle cx="{cx}" cy="{cy}" r="18" fill="#ffd36b" {LINE}/>'
    return (shadow(200, 366, 140, 8) + stand + spokes + rim + lights + hub + "".join(cabins)
            + sparkle(46, 70, 0.8) + sparkle(356, 300, 0.7, "#8fc3ea"))


def potato():
    """馬鈴薯: a whole light-brown potato with little eyes and a face, and a cut half showing pale yellow inside."""
    whole = (f'<path d="M70 196 C60 120 150 82 230 98 C310 112 330 170 312 220 C296 268 220 290 150 278 C96 270 74 240 70 196 Z" '
             f'fill="#d9a86c" {LINE}/>'
             + "".join(f'<path d="M{x} {y} q5 -5 10 0" fill="none" stroke="#a8754a" stroke-width="4" stroke-linecap="round"/>'
                       for x, y in [(110, 150), (250, 128), (288, 200), (120, 240), (200, 112)])
             + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#b98a56"/>' for x, y in [(150, 130), (276, 160), (96, 200), (240, 250), (170, 256)])
             + '<path d="M110 130 Q150 104 200 104" fill="none" stroke="#f0c992" stroke-width="8" stroke-linecap="round"/>'
             + face(196, 178, 1.0))
    half = (f'<g transform="translate(272,292) rotate(-10)">'
            f'<ellipse cx="0" cy="0" rx="86" ry="58" fill="#c99257" {LINE}/>'
            '<ellipse cx="-2" cy="-4" rx="74" ry="47" fill="#fbe7a1"/>'
            '<ellipse cx="-2" cy="-4" rx="54" ry="32" fill="none" stroke="#f3d77e" stroke-width="4"/>'
            '<ellipse cx="-26" cy="-18" rx="18" ry="8" fill="#fff6cf"/></g>')
    return shadow(200, 352, 165, 12) + whole + half + sparkle(60, 300, 0.8) + sparkle(345, 80, 0.7, "#8fd07d")


def papaya():
    """木瓜: a whole yellow-orange papaya and a long half cut open with orange flesh and black seeds."""
    whole = (f'<g transform="translate(150,150) rotate(-28)">'
             f'<path d="M0 -110 C40 -110 54 -40 60 20 C66 80 40 118 0 118 C-40 118 -66 80 -60 20 C-54 -40 -40 -110 0 -110 Z" fill="#f8c04f" {LINE}/>'
             '<path d="M-20 -98 C-30 -60 -36 -20 -38 20" fill="none" stroke="#9cc95a" stroke-width="14" stroke-linecap="round" opacity=".8"/>'
             '<path d="M22 -60 C30 -20 34 20 30 60" fill="none" stroke="#ffd97a" stroke-width="10" stroke-linecap="round"/>'
             f'<path d="M-6 -110 L-4 -128 L8 -128 L6 -110" fill="#7cc36c" {THIN}/></g>')
    half = (f'<g transform="translate(248,264) rotate(-14)">'
            f'<path d="M-130 0 C-130 -46 -60 -72 0 -70 C80 -68 130 -46 130 0 C130 46 80 70 0 72 C-60 74 -130 46 -130 0 Z" fill="#f2b23d" {LINE}/>'
            '<path d="M-118 0 C-118 -38 -56 -60 0 -58 C72 -56 118 -38 118 0 C118 38 72 58 0 60 C-56 62 -118 38 -118 0 Z" fill="#ff8f4f"/>'
            '<path d="M-84 0 C-84 -22 -40 -32 0 -32 C50 -32 84 -22 84 0 C84 22 50 32 0 32 C-40 32 -84 22 -84 0 Z" fill="#ffb27a"/>')
    seeds = []
    for i in range(22):
        sx = -70 + (i % 11) * 14
        sy = -12 + (i // 11) * 22 + (6 if i % 2 else 0)
        seeds.append(f'<circle cx="{sx}" cy="{sy}" r="7" fill="#3b2f2f"/><circle cx="{sx - 2}" cy="{sy - 2}" r="2" fill="#fff" opacity=".7"/>')
    half += "".join(seeds) + '</g>'
    return shadow(210, 352, 160, 12) + whole + half + sparkle(330, 80, 0.9) + sparkle(50, 330, 0.7, "#8fd07d")


def magician():
    """魔術師: a magician in a black cape and bow tie, waving a wand and holding an upturned top hat with a rabbit popping out."""
    cape = (f'<path d="M134 196 C90 250 66 320 56 372 H344 C334 320 310 250 266 196 Z" fill="#3d3550" {LINE}/>'
            '<path d="M150 210 C120 260 104 320 98 372 H302 C296 320 280 260 250 210 Z" fill="#d9475a"/>')
    suit = (f'<path d="M150 200 Q200 186 250 200 L260 372 H140 Z" fill="#4a4a6a" {LINE}/>'
            f'<path d="M184 196 L200 262 L216 196 Z" fill="#ffffff" {THIN}/>'
            f'<path d="M180 206 L200 216 L180 226 Z M220 206 L200 216 L220 226 Z" fill="#e8504a" {THIN}/>'
            '<circle cx="200" cy="216" r="5" fill="#e8504a"/>')
    head = _head(200, 136, 1.0, "#3b2f2f")
    stache = f'<path d="M184 160 q8 -8 16 0 q8 -8 16 0 q-8 8 -16 2 q-8 6 -16 -2 Z" fill="#3b2f2f"/>'
    wand_arm = (_arm("M156 214 Q118 220 104 182", "#4a4a6a") + f'<circle cx="102" cy="176" r="15" fill="{SKIN}" {THIN}/>'
                f'<path d="M98 170 L62 90" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
                '<path d="M98 170 L62 90" stroke="#3b2f2f" stroke-width="8" stroke-linecap="round"/>'
                '<path d="M70 108 L62 90" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>')
    hat = (f'<g transform="translate(300,300)">'
           f'<path d="M-40 -46 L-34 34 Q0 46 34 34 L40 -46 Z" fill="#2f2b3d" {LINE}/>'
           '<path d="M-38 -24 Q0 -14 38 -24 L37 -10 Q0 0 -37 -10 Z" fill="#e8504a"/>'
           f'<ellipse cx="0" cy="-48" rx="58" ry="14" fill="#3d3550" {LINE}/>'
           '<ellipse cx="0" cy="-48" rx="40" ry="8" fill="#1e1a28"/></g>')
    rabbit = (f'<g transform="translate(300,232)">'
              f'<ellipse cx="-14" cy="-50" rx="11" ry="32" fill="#ffffff" {THIN}/><ellipse cx="-14" cy="-50" rx="5" ry="22" fill="#f7b3c6"/>'
              f'<ellipse cx="16" cy="-50" rx="11" ry="32" fill="#ffffff" {THIN} transform="rotate(14 16 -50)"/>'
              '<ellipse cx="16" cy="-50" rx="5" ry="22" fill="#f7b3c6" transform="rotate(14 16 -50)"/>'
              f'<path d="M-34 18 Q-36 -24 0 -24 Q36 -24 34 18 Z" fill="#ffffff" {THIN}/>'
              '<circle cx="-11" cy="-4" r="4" fill="#5a4436"/><circle cx="11" cy="-4" r="4" fill="#5a4436"/>'
              '<path d="M-4 6 l4 4 l4 -4 Z" fill="#f48f9b"/></g>')
    hat_arm = _arm("M244 214 Q284 240 270 286", "#4a4a6a") + f'<circle cx="266" cy="292" r="15" fill="{SKIN}" {THIN}/>'
    stars = sparkle(60, 70, 1.0) + sparkle(36, 130, 0.6, "#f48f9b") + sparkle(100, 52, 0.55, "#8fc3ea")
    return shadow(200, 374, 150, 8) + cape + suit + head + stache + rabbit + hat + hat_arm + wand_arm + stars


def horse_carriage():
    """馬車: a brown horse pulling a pink coach with a window and big spoked wheels."""
    ground = '<path d="M20 352 H380" stroke="#d9c7b0" stroke-width="6" stroke-linecap="round"/>'

    def wheel(x, y, r):
        sp = "".join(f'<path d="M{x} {y} L{x + r * math.cos(math.radians(a)):.1f} {y + r * math.sin(math.radians(a)):.1f}" stroke="#b5835a" stroke-width="4"/>'
                     for a in range(0, 360, 45))
        return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff6e6" {LINE}/>' + sp
                + f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#e8b77c" stroke-width="7"/>'
                + f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" {LINE}/>'
                + f'<circle cx="{x}" cy="{y}" r="8" fill="#ffd36b" {THIN}/>')
    coach = (f'<path d="M36 290 V170 Q36 120 100 116 H140 Q190 120 190 170 V290 Z" fill="#f7a8b8" {LINE}/>'
             f'<rect x="64" y="150" width="96" height="64" rx="14" fill="#cfe9fb" {THIN}/>'
             '<path d="M112 150 V214" stroke="#f7a8b8" stroke-width="5"/>'
             f'<path d="M30 116 Q113 70 196 116 Z" fill="#ffd36b" {LINE}/>'
             f'<circle cx="113" cy="80" r="9" fill="#ffd36b" {THIN}/>'
             '<path d="M44 240 H182" stroke="#ffd36b" stroke-width="6"/>')
    shafts = f'<path d="M180 262 L268 236" stroke="{INK}" stroke-width="12" stroke-linecap="round"/><path d="M180 262 L268 236" stroke="#c99a72" stroke-width="6" stroke-linecap="round"/>'
    horse = []
    for x, dx in [(252, 0), (270, 8), (316, 0), (334, 8)]:
        horse.append(f'<path d="M{x} 252 L{x + dx} 336" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
                     f'<path d="M{x} 252 L{x + dx} 336" stroke="#c98a5a" stroke-width="12" stroke-linecap="round"/>'
                     f'<rect x="{x + dx - 11}" y="330" width="22" height="16" rx="4" fill="#5a4436"/>')
    horse.append(f'<path d="M238 222 Q212 240 222 290" fill="none" stroke="#5a3d2e" stroke-width="14" stroke-linecap="round"/>')
    horse.append(f'<ellipse cx="292" cy="236" rx="64" ry="40" fill="#d39a64" {LINE}/>')
    horse.append(f'<path d="M318 220 Q326 170 340 132 L372 150 Q358 190 350 236 Z" fill="#d39a64" {LINE}/>')
    horse.append(f'<g transform="rotate(32 356 138)"><rect x="330" y="116" width="62" height="40" rx="18" fill="#d39a64" {LINE}/>'
                 '<ellipse cx="384" cy="140" rx="5" ry="3" fill="#5a4436"/></g>')
    horse.append(f'<path d="M336 118 L344 96 L352 120 Z" fill="#d39a64" {THIN}/>')
    horse.append('<path d="M334 124 Q318 160 316 214 L326 214 Q330 168 344 132 Z" fill="#5a3d2e"/>')
    horse.append(f'<circle cx="352" cy="134" r="5" fill="{EYE}"/><circle cx="353.5" cy="132" r="1.8" fill="#fff"/>')
    horse.append('<path d="M250 226 Q292 246 334 226" fill="none" stroke="#e8504a" stroke-width="7"/>')
    return (shadow(200, 354, 180, 9) + ground + coach + wheel(76, 300, 44) + wheel(166, 310, 34) + shafts + "".join(horse)
            + sparkle(250, 80, 0.8))


def party_mask():
    """面具: a purple masquerade mask with eye holes, gold trim, feathers and a holding stick."""
    shape = ('M200 168 C240 134 330 126 362 156 C374 220 322 272 270 262 C240 256 222 236 200 236 '
             'C178 236 160 256 130 262 C78 272 26 220 38 156 C70 126 160 134 200 168 Z')
    eyes = ('M96 190 C110 168 150 168 168 196 C150 214 112 216 96 190 Z '
            'M304 190 C290 168 250 168 232 196 C250 214 288 216 304 190 Z')
    stick = (f'<path d="M296 250 L330 380" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
             '<path d="M296 250 L330 380" stroke="#ffd36b" stroke-width="8" stroke-linecap="round"/>'
             '<path d="M300 268 l12 6 M306 292 l12 6 M312 316 l12 6" stroke="#f48f9b" stroke-width="4"/>')
    feathers = (f'<path d="M86 150 C40 100 50 40 84 30 C94 70 104 110 100 148 Z" fill="#f7a8b8" {THIN}/>'
                '<path d="M84 36 Q90 90 98 146" stroke="#e8869a" stroke-width="3" fill="none"/>'
                f'<path d="M104 146 C96 90 120 40 154 40 C150 80 134 120 116 150 Z" fill="#a9dcc8" {THIN}/>'
                '<path d="M150 46 Q130 100 112 148" stroke="#7cbfa8" stroke-width="3" fill="none"/>'
                f'<path d="M70 156 C26 140 18 90 40 74 C56 104 70 130 84 152 Z" fill="#ffd36b" {THIN}/>')
    mask = (f'<path d="{shape} {eyes}" fill="#b9a3e8" fill-rule="evenodd" {LINE}/>'
            f'<path d="M200 186 C230 160 310 150 340 170" fill="none" stroke="#d6c6f5" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="{eyes}" fill="none" stroke="#ffd36b" stroke-width="6"/>'
            f'<path d="{eyes}" fill="none" stroke="{INK}" stroke-width="2"/>')
    gems = (f'<path d="M200 190 l12 16 l-12 16 l-12 -16 Z" fill="#f48f9b" {THIN}/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#ffd36b"/>' for x, y in [(70, 222), (330, 222), (140, 246), (260, 246), (60, 176), (340, 176)]))
    return (shadow(220, 372, 90, 8) + stick + feathers + mask + gems + sparkle(330, 70, 0.9) + sparkle(370, 120, 0.6, "#f48f9b"))


def wood_logs():
    """木頭: a neat pile of cut logs, their round ends showing tree rings."""
    out = [shadow(200, 352, 170, 12)]
    logs = [(108, 300), (200, 300), (292, 300), (154, 222), (246, 222), (200, 144)]
    for x, y in sorted(logs, key=lambda p: p[1]):
        out.append(f'<path d="M{x - 30} {y - 34} L{x + 4} {y - 70} L{x + 70} {y - 40} L{x + 34} {y + 2} Z" fill="#a8754a" {LINE}/>'
                   f'<path d="M{x + 8} {y - 56} L{x + 52} {y - 36}" stroke="#8b5e3a" stroke-width="4" stroke-linecap="round"/>')
    for x, y in sorted(logs, key=lambda p: p[1]):
        out.append(f'<circle cx="{x}" cy="{y}" r="46" fill="#a8754a" {LINE}/>'
                   f'<circle cx="{x}" cy="{y}" r="37" fill="#f3d39a"/>'
                   f'<circle cx="{x}" cy="{y}" r="26" fill="none" stroke="#d9a86c" stroke-width="4"/>'
                   f'<circle cx="{x}" cy="{y}" r="15" fill="none" stroke="#d9a86c" stroke-width="4"/>'
                   f'<circle cx="{x}" cy="{y}" r="5" fill="#c48a5a"/>')
    out.append(f'<path d="M120 352 q8 -24 14 0 M268 352 q8 -22 14 0" fill="#8fd07d" stroke="#6fae5e" stroke-width="3"/>')
    return "".join(out) + sparkle(352, 90, 0.8)


def thumb():
    """拇指: a hand giving a thumbs-up, the thumb shining."""
    sleeve = f'<rect x="120" y="300" width="140" height="70" rx="12" fill="#8fc3ea" {LINE}/><path d="M120 318 H260" stroke="#6fa9d8" stroke-width="6"/>'
    fist = f'<rect x="110" y="176" width="170" height="140" rx="44" fill="{SKIN}" {LINE}/>'
    fingers = "".join(f'<rect x="214" y="{y}" width="86" height="34" rx="17" fill="{SKIN}" {THIN}/>' for y in (182, 214, 246, 278))
    nails = "".join(f'<path d="M282 {y + 9} q8 8 0 16" fill="none" stroke="#f0bfa3" stroke-width="4" stroke-linecap="round"/>' for y in (182, 214, 246, 278))
    th = (f'<rect x="118" y="58" width="66" height="176" rx="33" fill="{SKIN}" {LINE}/>'
          '<path d="M134 74 q17 -10 34 0 v20 q-17 8 -34 0 Z" fill="#ffd1dc" stroke="#e8a894" stroke-width="3"/>'
          '<path d="M128 120 V200" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>')
    glow = '<circle cx="151" cy="96" r="64" fill="#ffe8a3" opacity=".55"/>'
    rays = "".join(f'<path d="M{151 + 76 * math.cos(math.radians(a)):.1f} {96 + 76 * math.sin(math.radians(a)):.1f} '
                   f'L{151 + 96 * math.cos(math.radians(a)):.1f} {96 + 96 * math.sin(math.radians(a)):.1f}" stroke="#ffc94a" stroke-width="7" stroke-linecap="round"/>'
                   for a in (-170, -135, -100, -55, -20))
    return (shadow(200, 372, 100, 8) + glow + rays + sleeve + fist + th + fingers + nails
            + sparkle(300, 110, 0.9) + sparkle(76, 260, 0.6, "#f48f9b"))


def yarn():
    """毛線: a pink ball of yarn with a loose strand and two knitting needles stuck through it."""
    clip = '<defs><clipPath id="yarnclip"><circle cx="186" cy="216" r="118"/></clipPath></defs>'
    ball = f'<circle cx="186" cy="216" r="118" fill="#f7a8b8" {LINE}/>'
    wraps = []
    for i in range(-5, 6):
        wraps.append(f'<path d="M{40 + i * 22} 120 Q{186 + i * 20} 220 {120 + i * 24} 350" fill="none" stroke="#e8869a" stroke-width="5"/>')
    for i in range(-4, 5):
        wraps.append(f'<path d="M60 {216 + i * 24} Q186 {170 + i * 26} 320 {236 + i * 22}" fill="none" stroke="#fbc6d2" stroke-width="5"/>')
    strands = f'<g clip-path="url(#yarnclip)">{"".join(wraps)}</g>'
    loose = _outlined("M270 300 Q320 330 296 352 Q270 372 320 372 Q360 372 372 344", "#f7a8b8", 8)
    needles = []
    for ang, col in [(-38, "#8fc3ea"), (-58, "#ffd36b")]:
        needles.append(f'<g transform="translate(250,150) rotate({ang})">'
                       f'<rect x="-120" y="-6" width="250" height="12" rx="6" fill="#d7dbe3" {THIN}/>'
                       f'<path d="M130 -6 L150 0 L130 6 Z" fill="#d7dbe3" {THIN}/>'
                       f'<circle cx="-126" cy="0" r="14" fill="{col}" {LINE}/></g>')
    shine = '<path d="M110 150 Q130 116 170 106" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".55"/>'
    return (shadow(186, 346, 120, 12) + clip + loose + ball + strands + f'<circle cx="186" cy="216" r="118" fill="none" {LINE}/>'
            + shine + needles[0] + needles[1] + sparkle(56, 70, 0.8) + sparkle(352, 210, 0.7, "#8fc3ea"))


def mochi():
    """麻糬: soft round mochi on a plate, one dusted with peanut powder, and one being pulled up stretchy with chopsticks."""
    plate = (f'<ellipse cx="200" cy="300" rx="172" ry="56" fill="#ffffff" {LINE}/>'
             '<ellipse cx="200" cy="296" rx="138" ry="38" fill="none" stroke="#f7c4d0" stroke-width="6"/>')

    def ball(x, y, rx, ry, col, dots=None):
        out = (f'<path d="M{x - rx} {y} Q{x - rx} {y - ry * 1.9} {x} {y - ry * 1.9} Q{x + rx} {y - ry * 1.9} {x + rx} {y} '
               f'Q{x} {y + ry * 0.5} {x - rx} {y} Z" fill="{col}" {LINE}/>'
               f'<ellipse cx="{x - rx * 0.35}" cy="{y - ry * 1.3}" rx="{rx * 0.25}" ry="{ry * 0.18}" fill="#fff" opacity=".6"/>')
        if dots:
            out += "".join(f'<circle cx="{x + dx}" cy="{y + dy}" r="2.6" fill="{dots}"/>'
                           for dx, dy in [(-40, -30), (-20, -60), (6, -40), (30, -66), (40, -24), (-6, -14), (20, -10), (-30, -8), (50, -46), (-48, -50)])
        return out
    back = ball(116, 272, 70, 50, "#f3ddb4", "#b98a56") + ball(290, 270, 66, 48, "#f7c4d0", None)
    # the pulled one: base blob on the plate, a stretchy neck, and a top blob held by chopsticks
    pulled = (f'<path d="M140 314 Q140 262 196 258 Q206 200 214 166 Q204 130 236 118 Q270 116 266 150 Q254 172 236 196 '
              f'Q232 240 254 264 Q268 284 262 314 Q200 330 140 314 Z" fill="#fffaf2" {LINE}/>'
              '<path d="M212 214 Q216 184 226 160" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
              + "".join(f'<circle cx="{x}" cy="{y}" r="2.6" fill="#b98a56"/>' for x, y in [(170, 290), (190, 300), (226, 296), (244, 286), (200, 280), (236, 136), (250, 146), (226, 150)]))
    sticks = (f'<path d="M226 126 L320 40 M252 138 L340 56" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
              '<path d="M226 126 L320 40 M252 138 L340 56" stroke="#c48a5a" stroke-width="7" stroke-linecap="round"/>')
    return (shadow(200, 342, 160, 10) + plate + back + pulled + face(200, 290, 0.6) + sticks
            + sparkle(60, 120, 0.8) + sparkle(360, 180, 0.6, "#f48f9b"))


def xylophone():
    """木琴: a toy xylophone with rainbow bars getting shorter, on a wooden frame, with two mallets."""
    rails = (f'<path d="M40 150 L360 190" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
             '<path d="M40 150 L360 190" stroke="#c99a72" stroke-width="12" stroke-linecap="round"/>'
             f'<path d="M40 290 L360 250" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
             '<path d="M40 290 L360 250" stroke="#c99a72" stroke-width="12" stroke-linecap="round"/>')
    cols = ["#e8504a", "#ffb86b", "#ffd36b", "#8fd07d", "#4fb3a2", "#8fc3ea", "#b9a3e8", "#f7a8b8"]
    bars = []
    for i, c in enumerate(cols):
        x = 52 + i * 38
        top = 150 + (x - 40) / 320 * 40 - 24
        bot = 290 - (x - 40) / 320 * 40 + 24
        bars.append(f'<rect x="{x}" y="{top:.1f}" width="30" height="{bot - top:.1f}" rx="7" fill="{c}" {THIN}/>'
                    f'<circle cx="{x + 15}" cy="{top + 26:.1f}" r="3.5" fill="#fff"/><circle cx="{x + 15}" cy="{bot - 26:.1f}" r="3.5" fill="#fff"/>'
                    f'<path d="M{x + 8} {top + 40:.1f} V{bot - 44:.1f}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>')
    mallets = []
    for (x1, y1, x2, y2, col) in [(150, 380, 230, 286, "#f48f9b"), (300, 380, 280, 290, "#8fc3ea")]:
        mallets.append(f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
                       f'<path d="M{x1} {y1} L{x2} {y2}" stroke="#e8b77c" stroke-width="6" stroke-linecap="round"/>'
                       f'<circle cx="{x2}" cy="{y2}" r="20" fill="{col}" {LINE}/><circle cx="{x2 - 6}" cy="{y2 - 6}" r="5" fill="#fff" opacity=".7"/>')
    return (shadow(200, 330, 170, 10) + rails + "".join(bars) + "".join(mallets)
            + _note(90, 92, 0.9, "#f7b3c6") + _note(300, 110, 0.8, "#a9dcc8") + sparkle(200, 60, 0.7))


def wooden_clogs():
    """木屐: a pair of Japanese-style wooden clogs, one from the side showing its two teeth, one from above showing the V strap."""
    top = (f'<g transform="translate(236,150) rotate(18)">'
           f'<rect x="-60" y="-112" width="120" height="224" rx="48" fill="#c99a72" transform="translate(6,8)"/>'
           f'<rect x="-60" y="-112" width="120" height="224" rx="48" fill="#e8b77c" {LINE}/>'
           '<path d="M-30 -80 Q-20 0 -30 80 M24 -90 Q34 0 24 90" fill="none" stroke="#d39a64" stroke-width="4" stroke-linecap="round"/>'
           f'<path d="M0 -64 L-58 22 M0 -64 L58 22" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
           '<path d="M0 -64 L-58 22 M0 -64 L58 22" stroke="#e8504a" stroke-width="12" stroke-linecap="round"/>'
           f'<circle cx="0" cy="-64" r="11" fill="#e8504a" {THIN}/></g>')
    side = (f'<rect x="56" y="262" width="272" height="26" rx="10" fill="#e8b77c" {LINE}/>'
            f'<path d="M86 288 H136 L132 336 H92 Z M240 288 H290 L286 336 H246 Z" fill="#c99a72" {LINE}/>'
            f'<path d="M286 264 Q262 216 214 222 Q190 230 180 264" fill="none" stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
            '<path d="M286 264 Q262 216 214 222 Q190 230 180 264" fill="none" stroke="#e8504a" stroke-width="12" stroke-linecap="round"/>'
            '<path d="M80 272 H300" stroke="#f6d3a6" stroke-width="5" stroke-linecap="round"/>')
    return shadow(200, 346, 170, 10) + top + side + sparkle(60, 90, 0.9) + sparkle(350, 330, 0.6, "#f48f9b")


def macaron():
    """馬卡龍: three pastel macarons stacked, with domed shells, frilly feet and cream filling, and one more lying in front."""
    def mac(x, y, col, dark, s=1.0, rot=0):
        w = 92 * s
        g = [f'<g transform="translate({x},{y}) rotate({rot}) scale({s})">']
        w = 92
        g.append(f'<path d="M{-w} 14 H{w} V26 Q{w} 50 {w - 26} 50 H{-w + 26} Q{-w} 50 {-w} 26 Z" fill="{col}" {LINE}/>')
        g.append(f'<rect x="{-w + 8}" y="-6" width="{2 * w - 16}" height="20" rx="9" fill="#fffaf0" {THIN}/>')
        g.append(f'<path d="M{-w} -8 Q{-w} -64 0 -64 Q{w} -64 {w} -8 Z" fill="{col}" {LINE}/>')
        for yy in (-8, 14):
            g.append("".join(f'<circle cx="{-w + 12 + i * 14}" cy="{yy}" r="6" fill="{dark}" stroke="{INK}" stroke-width="2"/>' for i in range(13)))
        g.append(f'<path d="M{-w * 0.6} -40 Q{-w * 0.2} -56 {w * 0.25} -52" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>')
        g.append('</g>')
        return "".join(g)
    stack = mac(180, 290, "#a9dcc8", "#8cc9b2") + mac(184, 186, "#f7b3c6", "#ee98ae") + mac(178, 82 + 4, "#d6c6f5", "#bfaaee")
    lean = mac(320, 330, "#ffe08a", "#f6cd5e", 0.55, -12)
    return (shadow(200, 352, 165, 10) + stack + lean + face(178, 56, 0.6)
            + sparkle(330, 90, 0.9) + sparkle(44, 60, 0.6, "#f48f9b"))


def flour():
    """麵粉: an open paper sack of flour with a wheat picture on it, a metal scoop in the white powder, and a little spill."""
    back = f'<path d="M96 120 L304 120 L300 160 L100 160 Z" fill="#e7d3b1" {LINE}/>'
    mound = (f'<path d="M100 150 Q130 96 176 112 Q206 80 240 108 Q282 92 300 150 Z" fill="#ffffff" {LINE}/>'
             '<path d="M150 118 q10 -6 20 0 M220 104 q10 -6 20 0" stroke="#e9e3d8" stroke-width="4" fill="none" stroke-linecap="round"/>')
    scoop = (f'<g transform="translate(262,120) rotate(-30)">'
             f'<rect x="10" y="-10" width="96" height="20" rx="10" fill="#8fc3ea" {LINE}/>'
             f'<path d="M-60 -36 H14 V36 H-60 Q-80 0 -60 -36 Z" fill="#d7dbe3" {LINE}/>'
             '<path d="M-60 -36 Q-40 -6 -60 36" fill="#fff" stroke="#e9e3d8" stroke-width="3"/></g>')
    sack = (f'<path d="M100 150 L300 150 L320 352 Q200 366 80 352 Z" fill="#f2e2c4" {LINE}/>'
            f'<path d="M92 150 H308 L312 186 H88 Z" fill="#e7d3b1" {LINE}/>')
    wheat = [f'<path d="M200 330 V226" stroke="#c48a5a" stroke-width="6" stroke-linecap="round"/>']
    for i in range(4):
        y = 236 + i * 22
        wheat.append(f'<ellipse cx="186" cy="{y}" rx="9" ry="15" transform="rotate(-30 186 {y})" fill="#f6c453" {THIN}/>'
                     f'<ellipse cx="214" cy="{y}" rx="9" ry="15" transform="rotate(30 214 {y})" fill="#f6c453" {THIN}/>')
    wheat.append(f'<ellipse cx="200" cy="216" rx="8" ry="15" fill="#f6c453" {THIN}/>')
    spill = (f'<path d="M300 366 Q320 330 350 340 Q378 344 384 370 Z" fill="#ffffff" {THIN}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity=".9"/>' for x, y, r in [(356, 318, 5), (336, 304, 4), (372, 300, 3.5)]))
    return (shadow(210, 362, 170, 10) + back + mound + scoop + sack + "".join(wheat) + spill
            + sparkle(60, 80, 0.8) + sparkle(50, 260, 0.6, "#8fc3ea"))


def dough():
    """麵團: a soft cream ball of dough on a floured wooden board with a rolling pin."""
    board = (f'<path d="M30 250 L110 170 H370 L300 330 H30 Z" fill="#e8b77c" {LINE}/>'
             f'<path d="M30 330 H300 V350 H30 Z" fill="#c99a72" {LINE}/>'
             '<path d="M150 200 H330 M90 270 H300" stroke="#d9a466" stroke-width="4" stroke-linecap="round"/>')
    dust = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffffff" opacity=".9"/>'
                   for x, y, r in [(80, 300, 6), (110, 286, 4), (300, 200, 5), (330, 214, 4), (260, 310, 5), (96, 240, 4),
                                   (130, 314, 3), (280, 290, 3.5), (316, 180, 3)])
    patch = '<path d="M60 312 Q100 280 150 300 Q120 320 60 312 Z M270 190 Q310 176 344 190 Q310 204 270 190 Z" fill="#fffaf0" opacity=".85"/>'
    ball = (f'<path d="M96 262 Q90 160 196 150 Q300 150 298 254 Q298 290 196 292 Q100 292 96 262 Z" fill="#fbecd0" {LINE}/>'
            '<path d="M140 196 Q170 170 214 172" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/>'
            '<path d="M180 232 Q206 220 228 238 M210 252 Q230 244 246 256" fill="none" stroke="#e6cfa8" stroke-width="5" stroke-linecap="round"/>'
            '<circle cx="250" cy="200" r="3" fill="#fff"/><circle cx="140" cy="250" r="3" fill="#fff"/>')
    pin = (f'<g transform="translate(250,310) rotate(-16)">'
           f'<rect x="-120" y="-8" width="240" height="16" rx="8" fill="#c48a5a" {THIN}/>'
           f'<rect x="-84" y="-22" width="168" height="44" rx="22" fill="#f3d39a" {LINE}/>'
           '<path d="M-70 -10 H70" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>'
           f'<rect x="-132" y="-12" width="24" height="24" rx="10" fill="#c48a5a" {THIN}/>'
           f'<rect x="108" y="-12" width="24" height="24" rx="10" fill="#c48a5a" {THIN}/></g>')
    return shadow(200, 356, 175, 10) + board + patch + dust + ball + pin + sparkle(60, 120, 0.8)


def postcard():
    """明信片: a postcard with a mountain-and-sun picture on one half, a stamp, a postmark and address lines on the other."""
    g = ['<g transform="rotate(-7 200 200)">']
    g.append(f'<rect x="34" y="96" width="332" height="216" rx="10" fill="#ffffff" {LINE}/>')
    g.append(f'<rect x="50" y="112" width="140" height="184" rx="6" fill="#bfe3fb" {THIN}/>')
    g.append('<circle cx="152" cy="150" r="20" fill="#ffd36b"/>')
    g.append('<path d="M50 260 L96 186 L130 234 L152 206 L190 260 V296 H50 Z" fill="#8fd07d"/>'
             '<path d="M96 186 L84 206 L96 202 L106 210 Z" fill="#fff"/>')
    g.append('<path d="M50 274 Q90 262 120 276 Q156 290 190 274 V296 H50 Z" fill="#6fae5e"/>')
    g.append(f'<rect x="50" y="112" width="140" height="184" rx="6" fill="none" {THIN}/>')
    g.append('<path d="M206 120 V290" stroke="#d9cbbd" stroke-width="4" stroke-linecap="round"/>')
    stamp = ''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="#fff"/>' for x in range(284, 352, 10) for y in (116, 192)) + \
        ''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="#fff"/>' for x in (282, 352) for y in range(124, 192, 10))
    g.append(f'<rect x="282" y="116" width="70" height="76" fill="#f7a8b8" {THIN}/>' + stamp)
    g.append('<path d="M317 168 c-10 -14 -26 -2 -14 10 l14 12 l14 -12 c12 -12 -4 -24 -14 -10z" fill="#e8504a"/>')
    g.append('<circle cx="270" cy="182" r="26" fill="none" stroke="#7a8db8" stroke-width="4" opacity=".85"/>'
             '<path d="M226 176 q10 -8 20 0 t20 0 t20 0 t20 0 M226 190 q10 -8 20 0 t20 0 t20 0 t20 0" fill="none" stroke="#7a8db8" stroke-width="4" opacity=".85"/>')
    g.append('<path d="M226 232 H344 M226 256 H330 M226 280 H310" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round"/>')
    g.append('</g>')
    return shadow(200, 340, 160, 10) + "".join(g) + sparkle(56, 70, 0.8) + sparkle(352, 340, 0.6, "#8fc3ea")


def oyster():
    """牡蠣: two opened oysters on rough, craggy, wavy-edged half-shells, on crushed ice with a lemon wedge."""
    ice = "".join(f'<g transform="rotate({r} {x} {y})"><rect x="{x - 24}" y="{y - 20}" width="48" height="40" rx="10" fill="#dff1fc" {THIN}/>'
                  f'<path d="M{x - 12} {y - 8} h16" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>'
                  for x, y, r in [(54, 320, -12), (120, 344, 8), (340, 322, 14), (276, 348, -6), (200, 352, 4)])

    def one(x, y, rot, s):
        pts = []
        for i in range(48):
            t = 2 * math.pi * i / 48
            r = 1 + 0.07 * math.sin(7 * t) + 0.05 * math.sin(13 * t + 1)
            rx, ry = 150 * r, 104 * r
            if math.sin(t) < 0:
                rx *= 1 - 0.25 * (-math.sin(t)) * (1 + math.cos(t)) / 2
            pts.append((rx * math.cos(t), ry * math.sin(t)))
        d = "M" + " L".join(f"{px:.1f} {py:.1f}" for px, py in pts) + " Z"
        g = [f'<g transform="translate({x},{y}) rotate({rot}) scale({s})">']
        g.append(f'<path d="{d}" fill="#a89cae" {LINE}/>')
        g.append('<path d="M-130 -10 q20 -20 40 -6 M90 -70 q24 0 34 24 M110 60 q-10 24 -40 30 M-100 64 q20 20 50 18 M-40 -96 q20 -8 40 0" '
                 'fill="none" stroke="#8a7e92" stroke-width="6" stroke-linecap="round"/>')
        g.append('<ellipse cx="0" cy="0" rx="118" ry="76" fill="#efe8f4" stroke="#cbbfd8" stroke-width="5"/>')
        frill = []
        for i in range(36):
            t = 2 * math.pi * i / 36
            frill.append((98 * math.cos(t) + 5 * math.cos(9 * t), 60 * math.sin(t) + 5 * math.sin(9 * t)))
        fd = "M" + " L".join(f"{px:.1f} {py:.1f}" for px, py in frill) + " Z"
        g.append(f'<path d="{fd}" fill="#8f8178" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>')
        g.append(f'<ellipse cx="-4" cy="-2" rx="86" ry="50" fill="#efe1c8"/>')
        g.append('<ellipse cx="22" cy="6" rx="26" ry="18" fill="#d8c2a6"/>'
                 '<path d="M-56 -22 Q-20 -40 20 -34" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>')
        g.append('</g>')
        return "".join(g)
    lemon = (f'<g transform="translate(330,86) rotate(20)"><path d="M-46 0 A46 46 0 0 0 46 0 Z" fill="#ffe36b" {LINE}/>'
             '<path d="M-36 4 A36 36 0 0 0 36 4 Z" fill="#fff3a6"/>'
             '<path d="M0 4 V36 M0 4 L-24 26 M0 4 L24 26" stroke="#f6d34a" stroke-width="3"/></g>')
    return (shadow(200, 360, 175, 10) + one(250, 154, 14, 0.78) + ice + one(160, 262, -8, 0.95) + lemon
            + sparkle(50, 80, 0.8))


def peony():
    """牡丹: a big full pink peony with many ruffled layers of petals and green leaves."""
    def petal(cx, cy, ang, ln, w, col, edge):
        return (f'<g transform="translate({cx},{cy}) rotate({ang})">'
                f'<path d="M0 0 C{-w} {-ln * 0.3} {-w} {-ln * 0.85} {-w * 0.55} {-ln} Q{-w * 0.28} {-ln * 1.1} 0 {-ln * 0.96} '
                f'Q{w * 0.28} {-ln * 1.1} {w * 0.55} {-ln} C{w} {-ln * 0.85} {w} {-ln * 0.3} 0 0 Z" fill="{col}" stroke="{edge}" stroke-width="3.5" stroke-linejoin="round"/></g>')
    cx, cy = 200, 176
    leaves = []
    for x, y, ang in [(110, 300, -50), (290, 300, 50), (200, 330, 0)]:
        leaves.append(f'<g transform="translate({x},{y}) rotate({ang})">'
                      f'<path d="M0 40 C-50 20 -50 -40 -16 -70 C-10 -40 0 -50 4 -80 C20 -50 46 -20 30 20 C24 36 10 40 0 40 Z" fill="#7cc36c" {LINE}/>'
                      '<path d="M0 40 Q2 -10 2 -60" stroke="#5ea252" stroke-width="4" fill="none"/></g>')
    stem = f'<path d="M200 260 Q204 310 200 372" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M200 260 Q204 310 200 372" stroke="#6fae5e" stroke-width="7" stroke-linecap="round"/>'
    out = [shadow(200, 374, 90, 8), stem, "".join(leaves)]
    for a in range(0, 360, 40):
        out.append(petal(cx, cy, a, 136, 72, "#fbc6d6", INK))
    for a in range(20, 380, 45):
        out.append(petal(cx, cy, a, 104, 58, "#f7a8c0", "#d9708e"))
    for a in range(0, 360, 60):
        out.append(petal(cx, cy, a, 70, 40, "#f48fb0", "#d9708e"))
    for a in range(30, 390, 90):
        out.append(petal(cx, cy, a, 40, 26, "#ee7aa0", "#c95f84"))
    out.append(f'<circle cx="{cx}" cy="{cy}" r="12" fill="#ffd36b"/>')
    out.append(sparkle(54, 70, 0.8) + sparkle(352, 60, 0.6, "#f48f9b"))
    return "".join(out)


# ---------- ㄈ ----------

def steering_wheel():
    """方向盤: a car steering wheel seen from the driver's seat, two hands gripping it, the dashboard behind."""
    dash = (f'<path d="M20 120 Q200 70 380 120 V200 H20 Z" fill="#9aa0ad" {LINE}/>'
            f'<circle cx="130" cy="140" r="28" fill="#eef2f7" {THIN}/><circle cx="270" cy="140" r="28" fill="#eef2f7" {THIN}/>'
            f'<path d="M130 140 L144 126 M270 140 L254 128" stroke="#e8504a" stroke-width="4" stroke-linecap="round"/>')
    column = f'<rect x="176" y="300" width="48" height="80" fill="#6b7184" {LINE}/>'
    rim = (f'<circle cx="200" cy="236" r="134" fill="none" stroke="{INK}" stroke-width="40"/>'
           '<circle cx="200" cy="236" r="134" fill="none" stroke="#4a4f5e" stroke-width="30"/>'
           '<path d="M100 150 A134 134 0 0 1 300 150" fill="none" stroke="#6b7184" stroke-width="8" stroke-linecap="round"/>')
    spokes = (f'<path d="M78 250 L160 250 L180 296 H220 L240 250 L322 250" fill="none" stroke="{INK}" stroke-width="40" stroke-linejoin="round"/>'
              '<path d="M78 250 L160 250 L180 296 H220 L240 250 L322 250" fill="none" stroke="#5f6475" stroke-width="30" stroke-linejoin="round"/>')
    hub = (f'<circle cx="200" cy="248" r="46" fill="#6b7184" {LINE}/>'
           f'<circle cx="200" cy="248" r="20" fill="#ffd36b" {THIN}/>')

    def hand(x, y, flip):
        sx = -1 if flip else 1
        return (f'<g transform="translate({x},{y}) scale({sx},1)">'
                f'<rect x="-26" y="40" width="54" height="80" rx="12" fill="#8fc3ea" {LINE}/>'
                f'<rect x="-30" y="-30" width="62" height="76" rx="26" fill="{SKIN}" {LINE}/>'
                '<path d="M-22 -8 H24 M-22 10 H24 M-22 28 H24" stroke="#f0bfa3" stroke-width="4" stroke-linecap="round"/>'
                f'<path d="M22 -20 Q46 -18 40 6 Q34 16 22 14" fill="{SKIN}" {THIN}/></g>')
    return dash + column + rim + spokes + hub + hand(72, 200, False) + hand(328, 200, True)


def magnifying_glass():
    """放大鏡: a magnifying glass held over a ladybug on a leaf, the lens showing it big."""
    leaf = (f'<path d="M40 300 C60 200 200 170 330 210 C260 300 140 340 40 300 Z" fill="#8fd07d" {LINE}/>'
            '<path d="M60 296 Q200 240 320 212" stroke="#6fae5e" stroke-width="5" fill="none"/>')

    def bug(x, y, s):
        return (f'<g transform="translate({x},{y}) scale({s})">'
                f'<circle cx="0" cy="-22" r="12" fill="#3b2f2f"/>'
                f'<ellipse cx="0" cy="0" rx="24" ry="22" fill="#e8504a" {THIN}/>'
                '<path d="M0 -20 V22" stroke="#3b2f2f" stroke-width="3"/>'
                '<circle cx="-11" cy="-4" r="4.5" fill="#3b2f2f"/><circle cx="11" cy="-4" r="4.5" fill="#3b2f2f"/>'
                '<circle cx="-9" cy="10" r="4" fill="#3b2f2f"/><circle cx="9" cy="10" r="4" fill="#3b2f2f"/></g>')
    small = bug(100, 282, 0.7)
    clip = '<defs><clipPath id="mgclip"><circle cx="210" cy="170" r="96"/></clipPath></defs>'
    lens_in = (f'<circle cx="210" cy="170" r="96" fill="#e9f6ff"/>'
               f'<g clip-path="url(#mgclip)"><path d="M90 300 C130 120 260 110 360 150 L360 300 Z" fill="#8fd07d"/>'
               '<path d="M120 270 Q220 160 340 150" stroke="#6fae5e" stroke-width="8" fill="none"/>'
               + bug(210, 176, 2.1) + '</g>')
    face_ = face(210, 132, 0.8)
    rim = (f'<circle cx="210" cy="170" r="96" fill="none" stroke="{INK}" stroke-width="30"/>'
           '<circle cx="210" cy="170" r="96" fill="none" stroke="#ffb86b" stroke-width="20"/>'
           '<path d="M150 110 A84 84 0 0 1 200 88" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"/>')
    handle = (f'<path d="M282 240 L350 330" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>'
              '<path d="M282 240 L350 330" stroke="#8fc3ea" stroke-width="30" stroke-linecap="round"/>'
              '<path d="M282 240 L300 264" stroke="#ffb86b" stroke-width="30"/>')
    return shadow(200, 340, 160, 10) + leaf + small + clip + lens_in + handle + rim + sparkle(360, 70, 0.8) + sparkle(50, 90, 0.6, "#8fc3ea")


def vending_machine():
    """販賣機: a tall drink vending machine with rows of bottles behind glass, price buttons, a coin slot and a can in the tray."""
    body = (f'<rect x="80" y="30" width="240" height="330" rx="16" fill="#e8504a" {LINE}/>'
            '<path d="M96 46 V340" stroke="#f47f78" stroke-width="7" stroke-linecap="round"/>')
    glass = f'<rect x="102" y="52" width="140" height="200" rx="8" fill="#e6f4fd" {THIN}/>'
    cols = ["#8fc3ea", "#ffb86b", "#8fd07d", "#f7a8b8"]
    drinks = []
    for row, y in enumerate((70, 136, 202)):
        for i in range(4):
            x = 118 + i * 32
            c = cols[(i + row) % 4]
            if row == 1:
                drinks.append(f'<rect x="{x - 10}" y="{y + 2}" width="22" height="40" rx="5" fill="{c}" {THIN}/>'
                              f'<rect x="{x - 10}" y="{y + 14}" width="22" height="12" fill="#fff" opacity=".8"/>')
            else:
                drinks.append(f'<path d="M{x - 6} {y} H{x + 8} V{y + 8} Q{x + 13} {y + 14} {x + 13} {y + 22} V{y + 42} H{x - 11} V{y + 22} '
                              f'Q{x - 11} {y + 14} {x - 6} {y + 8} Z" fill="{c}" {THIN}/>'
                              f'<rect x="{x - 11}" y="{y + 24}" width="24" height="10" fill="#fff" opacity=".8"/>')
            drinks.append(f'<rect x="{x - 8}" y="{y + 50}" width="18" height="8" rx="3" fill="#fff" {THIN}/>')
    shelves = "".join(f'<path d="M104 {y} H240" stroke="#c7ccd6" stroke-width="5"/>' for y in (118, 184, 250))
    panel = (f'<rect x="254" y="52" width="52" height="200" rx="8" fill="#f6f1ea" {THIN}/>'
             f'<rect x="264" y="66" width="32" height="20" rx="4" fill="#3b4a5c"/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="{c}" {THIN}/>' for (x, y, c) in
                       [(272, 108, "#8fc3ea"), (290, 108, "#8fd07d"), (272, 128, "#ffd36b"), (290, 128, "#f7a8b8"), (272, 148, "#b9a3e8"), (290, 148, "#ffb86b")])
             + f'<rect x="270" y="176" width="20" height="40" rx="5" fill="#9aa0ad" {THIN}/><path d="M280 184 V208" stroke="#3b3b3b" stroke-width="4" stroke-linecap="round"/>')
    tray = (f'<rect x="110" y="274" width="180" height="58" rx="8" fill="#5a4436" {LINE}/>'
            f'<rect x="170" y="286" width="56" height="40" rx="8" fill="#8fc3ea" {THIN}/><rect x="170" y="298" width="56" height="10" fill="#fff" opacity=".8"/>')
    coin = f'<circle cx="352" cy="96" r="20" fill="#ffd36b" {LINE}/><circle cx="352" cy="96" r="11" fill="none" stroke="#e6b13a" stroke-width="4"/>'
    return (shadow(200, 362, 140, 10) + body + glass + shelves + "".join(drinks) + panel + tray + coin
            + sparkle(46, 70, 0.8) + sparkle(360, 300, 0.6, "#8fc3ea"))


def phoenix():
    """鳳凰: a colourful mythical bird with a feathery crest, a big raised wing and long curling flame-like tail plumes."""
    def plume(d, col, eye):
        return (_outlined(d, col, 24)
                + f'<circle cx="{eye[0]}" cy="{eye[1]}" r="15" fill="#4fb3a2" stroke="{INK}" stroke-width="4"/>'
                + f'<circle cx="{eye[0]}" cy="{eye[1]}" r="6" fill="#ffd36b"/>')
    tails = (plume("M180 230 C140 270 60 260 54 214 C50 184 84 178 92 200", "#b9a3e8", (92, 202))
             + plume("M186 240 C160 300 90 336 56 316 C30 300 44 270 70 280", "#e8504a", (68, 280))
             + plume("M196 246 C200 310 170 360 120 364 C90 366 86 336 108 330", "#ffb86b", (108, 332))
             + plume("M206 248 C230 300 240 350 210 372 C190 384 170 366 186 350", "#ffd36b", (186, 352)))
    wing = (f'<path d="M190 180 C150 150 110 90 120 34 C150 60 170 70 196 70 C190 50 196 36 210 26 C226 60 240 100 246 150 Z" fill="#ffd36b" {LINE}/>'
            f'<path d="M196 176 C170 150 150 112 150 80 C170 96 190 102 210 100 C214 124 222 150 230 170 Z" fill="#ffb86b" {THIN}/>'
            f'<path d="M204 176 C194 160 186 142 186 126 C200 132 212 134 222 130 C224 146 226 160 230 176 Z" fill="#e8504a" {THIN}/>')
    body = (f'<path d="M168 214 C160 166 196 140 240 150 C262 154 272 140 276 126 L300 132 C300 160 286 186 266 206 '
            f'C240 236 180 250 168 214 Z" fill="#e8504a" {LINE}/>'
            '<path d="M190 210 C200 190 230 180 256 182" fill="none" stroke="#ffb86b" stroke-width="7" stroke-linecap="round"/>')
    head = (f'<circle cx="292" cy="118" r="28" fill="#ffd36b" {LINE}/>'
            f'<path d="M316 112 L348 122 L316 132 Z" fill="#ffb86b" {THIN}/>'
            f'<circle cx="298" cy="112" r="6" fill="{EYE}"/><circle cx="300" cy="110" r="2" fill="#fff"/>'
            f'<ellipse cx="290" cy="130" rx="8" ry="5" fill="{BLUSH}" opacity=".7"/>')
    crest = "".join(f'<path d="M{x} 96 Q{x + dx} {y + 20} {x + dx2} {y}" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
                    f'<circle cx="{x + dx2}" cy="{y}" r="8" fill="{c}" stroke="{INK}" stroke-width="3"/>'
                    for x, dx, dx2, y, c in [(280, -14, -26, 56, "#4fb3a2"), (290, 0, 2, 46, "#e8504a"), (300, 12, 28, 56, "#b9a3e8")])
    return (shadow(200, 384, 110, 6) + tails + crest + body + head + wing
            + sparkle(60, 80, 0.9) + sparkle(360, 290, 0.7, "#f48f9b") + sparkle(350, 40, 0.6, "#8fc3ea"))


def waiter():
    """服務生: a smiling waiter in a vest and red bow tie, a towel over one arm, carrying a round tray of drinks up high."""
    legs = (f'<rect x="166" y="300" width="30" height="64" rx="6" fill="#3d3550" {THIN}/><rect x="204" y="300" width="30" height="64" rx="6" fill="#3d3550" {THIN}/>'
            f'<path d="M160 374 Q160 356 182 356 H198 V374 Z M202 374 V356 H220 Q242 356 242 374 Z" fill="#2b2b33"/>')
    shirt = f'<path d="M140 200 Q200 184 260 200 L266 310 H134 Z" fill="#ffffff" {LINE}/>'
    vest = (f'<path d="M144 204 L186 200 L200 262 L214 200 L256 204 L262 310 H138 Z" fill="#4a4a6a" {LINE}/>'
            '<circle cx="200" cy="276" r="4" fill="#ffd36b"/><circle cx="200" cy="296" r="4" fill="#ffd36b"/>')
    bow = (f'<path d="M174 202 L200 212 L174 224 Z M226 202 L200 212 L226 224 Z" fill="#e8504a" {THIN}/>'
           '<circle cx="200" cy="212" r="6" fill="#e8504a"/>')
    head = _head(200, 138, 1.0, "#3b2f2f")
    arm_l = _arm("M148 212 Q118 250 130 290", "#ffffff") + f'<circle cx="132" cy="296" r="15" fill="{SKIN}" {THIN}/>'
    towel = f'<path d="M112 262 L150 262 L146 330 Q134 338 118 330 Z" fill="#f7f3ec" {THIN}/><path d="M116 300 H148" stroke="#8fc3ea" stroke-width="5"/>'
    arm_r = _arm("M252 212 Q300 200 300 120", "#ffffff") + f'<circle cx="300" cy="114" r="16" fill="{SKIN}" {THIN}/>'
    tray = f'<ellipse cx="300" cy="100" rx="84" ry="16" fill="#d7dbe3" {LINE}/>'
    glass1 = (f'<path d="M244 40 L278 40 L272 94 H250 Z" fill="#ffd9a0" {THIN}/><path d="M246 56 H276" stroke="#fff" stroke-width="4"/>'
              f'<path d="M270 40 L282 14" stroke="#f48f9b" stroke-width="5" stroke-linecap="round"/>')
    glass2 = (f'<path d="M300 92 V70 M286 92 H314" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
              f'<path d="M282 34 H318 Q318 70 300 70 Q282 70 282 34 Z" fill="#f7a8b8" {THIN}/>')
    glass3 = (f'<rect x="326" y="44" width="34" height="50" rx="6" fill="#bfe3fb" {THIN}/>'
              '<rect x="332" y="56" width="10" height="10" rx="2" fill="#fff"/><rect x="344" y="66" width="10" height="10" rx="2" fill="#fff"/>')
    return (shadow(200, 376, 110, 8) + legs + shirt + vest + bow + head + arm_l + towel + arm_r
            + glass1 + glass2 + glass3 + tray + sparkle(60, 90, 0.8))


def tapioca_pearls():
    """粉圓: a bowl heaped with shiny dark brown tapioca pearls in syrup, with a spoon scooping some up."""
    bowl = (f'<path d="M40 200 Q48 322 200 340 Q352 322 360 200 Z" fill="#f7f3ec" {LINE}/>'
            '<path d="M60 250 Q200 290 340 250" fill="none" stroke="#8fc3ea" stroke-width="7" stroke-linecap="round"/>'
            f'<ellipse cx="200" cy="344" rx="70" ry="12" fill="#e9e1d4" {THIN}/>')
    rim = f'<ellipse cx="200" cy="200" rx="160" ry="44" fill="#d9a466" {LINE}/>'
    pearls = []
    import random
    rnd = random.Random(4)
    spots = []
    for row in range(4):
        y = 180 + row * 14
        n = 9 - abs(row - 1)
        for i in range(n):
            x = 200 + (i - (n - 1) / 2) * 30 + rnd.uniform(-5, 5)
            spots.append((x, y + rnd.uniform(-4, 4)))
    for x, y in sorted(spots, key=lambda p: p[1]):
        pearls.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="14" fill="#5a3d2e" stroke="{INK}" stroke-width="3"/>'
                      f'<circle cx="{x - 4:.1f}" cy="{y - 5:.1f}" r="4" fill="#fff" opacity=".75"/>')
    spoon = (f'<g transform="translate(300,140) rotate(-35)">'
             f'<rect x="-8" y="-130" width="16" height="120" rx="8" fill="#d7dbe3" {THIN}/>'
             f'<ellipse cx="0" cy="0" rx="36" ry="28" fill="#eef1f6" {LINE}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="11" fill="#5a3d2e" stroke="{INK}" stroke-width="3"/><circle cx="{x - 3}" cy="{y - 4}" r="3" fill="#fff" opacity=".75"/>'
                       for x, y in [(-14, 2), (8, -4), (-2, 12), (16, 10)]) + '</g>')
    return (shadow(200, 356, 160, 10) + bowl + rim + "".join(pearls) + spoon
            + sparkle(56, 90, 0.8) + sparkle(352, 300, 0.6, "#f48f9b"))


def sugar_cube():
    """方糖: a little pile of white sugar cubes with tongs dropping one into a cup of tea."""
    def cube(x, y, s=1.0):
        a = 38 * s
        return (f'<path d="M{x} {y} L{x + a} {y - a * 0.5} L{x + a} {y + a * 0.6} L{x} {y + a * 1.1} Z" fill="#ece6dc" {THIN}/>'
                f'<path d="M{x} {y} L{x - a} {y - a * 0.5} L{x - a} {y + a * 0.6} L{x} {y + a * 1.1} Z" fill="#f6f2ec" {THIN}/>'
                f'<path d="M{x} {y} L{x - a} {y - a * 0.5} L{x} {y - a} L{x + a} {y - a * 0.5} Z" fill="#ffffff" {THIN}/>'
                + "".join(f'<circle cx="{x + dx * s}" cy="{y + dy * s}" r="1.8" fill="#d9cfc0"/>' for dx, dy in [(-20, 10), (-10, 30), (18, 14), (24, 34), (-24, 36), (0, -20), (10, -30), (-12, -28)]))
    cup = (f'<path d="M190 210 H360 Q358 320 276 330 Q194 320 190 210 Z" fill="#8fc3ea" {LINE}/>'
           f'<path d="M354 236 Q392 236 388 266 Q384 292 344 290" fill="none" {LINE}/>'
           f'<ellipse cx="275" cy="210" rx="85" ry="20" fill="#c98a5a" {LINE}/>'
           '<path d="M212 250 Q275 270 340 250" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>'
           f'<ellipse cx="276" cy="340" rx="110" ry="16" fill="#ffffff" {THIN}/>')
    splash = '<path d="M248 200 q-6 -18 4 -26 M300 200 q8 -16 -2 -26" fill="none" stroke="#c98a5a" stroke-width="5" stroke-linecap="round"/>'
    tongs = (f'<path d="M332 40 L284 110 M350 52 L296 118" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
             '<path d="M332 40 L284 110 M350 52 L296 118" stroke="#d7dbe3" stroke-width="6" stroke-linecap="round"/>')
    held = cube(276, 128, 0.62)
    pile = cube(80, 280, 1.0) + cube(150, 300, 0.9) + cube(112, 222, 0.9)
    return (shadow(200, 362, 175, 9) + pile + cup + splash + held + tongs + sparkle(60, 120, 0.9) + sparkle(190, 80, 0.6, "#8fc3ea"))


def sewing_machine():
    """縫紉機: a pastel sewing machine with a thread spool on top, its needle stitching a piece of flowered fabric, and a hand wheel."""
    base = f'<rect x="40" y="290" width="320" height="44" rx="12" fill="#c99a72" {LINE}/>'
    body = (f'<path d="M80 290 V150 Q80 100 130 100 H290 Q330 100 330 140 V290 H270 V190 Q270 170 250 170 H150 V290 Z" fill="#a9dcc8" {LINE}/>'
            f'<path d="M150 170 H108 V250 H150" fill="none" stroke="#8cc9b2" stroke-width="4"/>'
            '<path d="M100 120 H300" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>')
    head = (f'<rect x="58" y="128" width="60" height="96" rx="12" fill="#a9dcc8" {LINE}/>'
            f'<rect x="80" y="224" width="12" height="36" fill="#d7dbe3" {THIN}/>'
            f'<path d="M86 260 V284" stroke="#9aa0ad" stroke-width="4" stroke-linecap="round"/>'
            f'<rect x="70" y="250" width="34" height="10" rx="3" fill="#d7dbe3" {THIN}/>')
    dial = f'<circle cx="230" cy="232" r="22" fill="#ffd36b" {LINE}/><path d="M230 216 V232" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
    wheel = f'<ellipse cx="338" cy="168" rx="20" ry="44" fill="#f7a8b8" {LINE}/><ellipse cx="338" cy="168" rx="8" ry="18" fill="#ee98ae"/>'
    spool = (f'<rect x="258" y="58" width="12" height="44" fill="#c99a72" {THIN}/>'
             f'<rect x="246" y="62" width="36" height="12" rx="3" fill="#e8b77c" {THIN}/>'
             f'<rect x="250" y="74" width="28" height="24" fill="#e8504a" {THIN}/>'
             f'<rect x="246" y="96" width="36" height="8" rx="3" fill="#e8b77c" {THIN}/>')
    thread = '<path d="M250 84 Q180 70 120 110 Q96 130 92 224" fill="none" stroke="#e8504a" stroke-width="3"/>'
    fabric = (f'<path d="M20 286 L160 270 L200 300 L60 318 Z" fill="#f7c4d0" {THIN}/>'
              + "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#fff"/>' for x, y in [(60, 296), (100, 288), (140, 282), (110, 304)])
              + '<path d="M86 284 L40 290" stroke="#e8504a" stroke-width="3" stroke-dasharray="7 5"/>')
    return (shadow(200, 344, 170, 9) + base + body + dial + wheel + spool + thread + head + fabric
            + sparkle(60, 80, 0.8) + sparkle(370, 60, 0.6, "#f48f9b"))


def flying_fish():
    """飛魚: a blue fish with huge wing-like fins spread wide, gliding over the sea waves."""
    sea = (f'<path d="M20 300 Q60 280 100 300 T180 300 T260 300 T340 300 Q360 308 380 300 V340 Q380 372 348 372 H52 Q20 372 20 340 Z" fill="#8fc3ea" {LINE}/>'
           '<path d="M30 330 q20 -10 40 0 M200 340 q20 -10 40 0 M310 322 q20 -10 40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')
    splash = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#bfe3fb" {THIN}/>' for x, y, r in [(70, 270, 8), (92, 252, 6), (52, 248, 5)])
    trail = '<path d="M60 240 q30 -30 70 -40" fill="none" stroke="#bfe3fb" stroke-width="6" stroke-linecap="round" stroke-dasharray="6 12"/>'
    fin_back = f'<path d="M220 150 C200 80 230 40 290 34 C270 70 266 110 252 150 Z" fill="#b7d9f2" {LINE}/>'
    tail = f'<path d="M120 180 L60 140 Q80 180 62 228 Z" fill="#6fa9d8" {LINE}/>'
    body = (f'<path d="M110 182 C160 140 280 136 330 168 C340 176 340 190 330 196 C280 226 160 226 110 182 Z" fill="#5a8fc0" {LINE}/>'
            '<path d="M120 190 C170 214 270 214 330 190 C280 226 160 226 120 190 Z" fill="#dfeffa"/>'
            '<path d="M170 168 C210 158 260 158 300 166" fill="none" stroke="#8fc3ea" stroke-width="6" stroke-linecap="round"/>')
    eye = f'<circle cx="306" cy="176" r="10" fill="#fff" {THIN}/><circle cx="308" cy="176" r="5" fill="{EYE}"/>'
    fin = (f'<path d="M200 188 C150 250 140 300 170 330 C200 300 240 250 252 196 Z" fill="#b7d9f2" {LINE}/>'
           '<path d="M210 196 L176 312 M226 200 L198 300 M240 200 L222 278" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round"/>')
    fin_top_lines = '<path d="M232 144 L262 58 M244 148 L276 76" stroke="#8fc3ea" stroke-width="4" stroke-linecap="round"/>'
    return (sea + splash + trail + fin_back + fin_top_lines + tail + body + eye + fin
            + sparkle(360, 70, 0.9) + sparkle(60, 80, 0.6, "#ffd36b"))


def flying_squirrel():
    """飛鼠: a big-eyed flying squirrel gliding spread-eagle, the furry skin flaps stretched wide between its front and back legs."""
    tree = (f'<rect x="8" y="20" width="40" height="360" rx="10" fill="#b5835a" {LINE}/>'
            '<path d="M20 90 q10 10 0 30 M26 250 q10 10 0 30" stroke="#8b5e3a" stroke-width="4" fill="none"/>'
            f'<ellipse cx="66" cy="50" rx="16" ry="9" transform="rotate(-20 66 50)" fill="#8fd07d" {THIN}/>')
    glide = '<path d="M54 330 Q90 310 118 290" fill="none" stroke="#d9c7b0" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 12"/>'
    tail = f'<path d="M190 290 C170 330 186 372 220 376 C236 360 230 320 214 290 Z" fill="#c9a27e" {LINE}/>'
    membrane = (f'<path d="M96 124 Q150 150 166 130 L234 130 Q250 150 304 124 Q284 200 310 290 Q250 270 236 296 '
                f'L164 296 Q150 270 90 290 Q116 200 96 124 Z" fill="#d8b590" {LINE}/>'
                '<path d="M126 158 Q200 176 274 158 M120 260 Q200 244 280 260" fill="none" stroke="#c9a27e" stroke-width="4" stroke-linecap="round"/>')
    belly = '<ellipse cx="200" cy="216" rx="46" ry="74" fill="#f4e3cc"/>'
    paws = "".join(f'<circle cx="{x}" cy="{y}" r="14" fill="#c9a27e" {THIN}/>' for x, y in [(94, 122), (306, 122), (88, 292), (312, 292)])
    head = (f'<path d="M160 104 L152 56 L186 84 Z M240 104 L248 56 L214 84 Z" fill="#c9a27e" {LINE}/>'
            f'<ellipse cx="200" cy="114" rx="56" ry="48" fill="#d8b590" {LINE}/>'
            '<ellipse cx="200" cy="132" rx="34" ry="24" fill="#f4e3cc"/>'
            f'<circle cx="176" cy="108" r="15" fill="{EYE}"/><circle cx="224" cy="108" r="15" fill="{EYE}"/>'
            '<circle cx="181" cy="102" r="5" fill="#fff"/><circle cx="229" cy="102" r="5" fill="#fff"/>'
            '<ellipse cx="200" cy="128" rx="6" ry="4.5" fill="#5a4436"/>'
            f'<path d="M193 136 q7 6 14 0" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>'
            f'<ellipse cx="160" cy="134" rx="9" ry="6" fill="{BLUSH}" opacity=".7"/><ellipse cx="240" cy="134" rx="9" ry="6" fill="{BLUSH}" opacity=".7"/>')
    wind = '<path d="M330 180 h40 M340 210 h44 M326 240 h36" stroke="#d9c7b0" stroke-width="5" stroke-linecap="round"/>'
    return tree + glide + wind + tail + membrane + belly + paws + head + sparkle(350, 60, 0.8)


def hummingbird():
    """蜂鳥: a tiny green hummingbird hovering at a red trumpet flower, its long thin beak in the flower and its wings a blur."""
    stem = (f'<path d="M400 40 Q330 60 322 140" fill="none" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>'
            '<path d="M400 40 Q330 60 322 140" fill="none" stroke="#6fae5e" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M352 56 C330 30 300 40 296 60 C320 70 340 66 352 56 Z" fill="#8fd07d" {THIN}/>')
    flower = (f'<path d="M318 136 L332 134 Q350 196 334 236 Q300 256 276 232 Q300 196 318 136 Z" fill="#e8504a" {LINE}/>'
              f'<path d="M276 232 Q262 250 270 266 Q290 258 300 250 Q312 268 330 262 Q336 248 334 236" fill="#f47f78" {THIN}/>'
              f'<path d="M314 140 l4 -12 l10 0 l2 10" fill="#8fd07d" {THIN}/>')
    wings = ('<path d="M170 170 C140 90 160 40 200 40 C200 90 196 130 186 170 Z" fill="#cfeae0" opacity=".75"/>'
             '<path d="M164 172 C110 110 110 60 140 50 C160 90 172 130 178 170 Z" fill="#cfeae0" opacity=".55"/>'
             f'<path d="M172 168 C150 100 170 56 204 52 C204 96 198 132 188 168 Z" fill="none" stroke="{INK}" stroke-width="3" opacity=".6"/>'
             '<path d="M120 70 q-14 20 0 40 M214 40 q14 20 0 40 M104 96 q-10 14 0 28" fill="none" stroke="#d9c7b0" stroke-width="4" stroke-linecap="round"/>')
    tail = f'<path d="M110 268 L80 318 L104 312 L110 330 L126 300 Z" fill="#4fb3a2" {LINE}/>'
    body = (f'<path d="M110 270 C100 220 150 170 200 172 C232 174 244 196 236 216 C224 246 170 278 110 270 Z" fill="#6cc4a4" {LINE}/>'
            '<path d="M140 262 C170 256 206 236 226 214 C220 240 180 266 140 262 Z" fill="#f4fbf6"/>')
    head = (f'<circle cx="222" cy="186" r="30" fill="#4fb3a2" {LINE}/>'
            '<path d="M206 206 Q224 224 246 202 Q238 220 222 222 Z" fill="#e8504a"/>'
            f'<path d="M248 180 L292 196 L248 190 Z" fill="#5a4436" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            f'<circle cx="232" cy="180" r="6" fill="{EYE}"/><circle cx="234" cy="178" r="2" fill="#fff"/>')
    return (shadow(170, 360, 80, 7) + stem + flower + wings + tail + body + head
            + sparkle(70, 200, 0.8) + sparkle(260, 320, 0.6, "#f48f9b"))


def accordion():
    """風琴: an accordion with its red pleated bellows stretched out between a piano-key side and a button side, with straps."""
    folds = []
    n = 8
    x0, x1 = 128, 272
    for i in range(n):
        xa = x0 + (x1 - x0) * i / n
        xb = x0 + (x1 - x0) * (i + 0.5) / n
        xc = x0 + (x1 - x0) * (i + 1) / n
        folds.append(f'<path d="M{xa:.1f} 104 L{xb:.1f} 92 L{xb:.1f} 312 L{xa:.1f} 300 Z" fill="#e8504a" {THIN}/>'
                     f'<path d="M{xb:.1f} 92 L{xc:.1f} 104 L{xc:.1f} 300 L{xb:.1f} 312 Z" fill="#f47f78" {THIN}/>')
    left = (f'<rect x="40" y="80" width="92" height="244" rx="14" fill="#5a8fc0" {LINE}/>'
            f'<rect x="58" y="96" width="56" height="212" rx="4" fill="#ffffff" {THIN}/>'
            + "".join(f'<path d="M58 {y} H114" stroke="#c9b8a6" stroke-width="2.5"/>' for y in range(122, 308, 26))
            + "".join(f'<rect x="58" y="{y - 6}" width="32" height="12" rx="2" fill="#3b2f2f"/>' for y in (122, 148, 200, 226, 252)))
    right = (f'<rect x="268" y="80" width="92" height="244" rx="14" fill="#5a8fc0" {LINE}/>'
             + "".join(f'<circle cx="{x}" cy="{y}" r="8" fill="#fffaf0" {THIN}/>' for x in (294, 334) for y in range(112, 300, 34))
             + '<path d="M282 92 V312" stroke="#7aaadb" stroke-width="5" stroke-linecap="round"/>')
    strap = (f'<path d="M86 80 Q86 46 120 46 H280 Q314 46 314 80" fill="none" stroke="{INK}" stroke-width="16" stroke-linecap="round"/>'
             '<path d="M86 80 Q86 46 120 46 H280 Q314 46 314 80" fill="none" stroke="#c99a72" stroke-width="8" stroke-linecap="round"/>')
    return (shadow(200, 352, 170, 10) + strap + "".join(folds) + left + right
            + _note(366, 46, 0.8, "#f7b3c6") + _note(30, 360, 0.7, "#a9dcc8"))


def buoy():
    """浮標: a red-and-white striped sea buoy bobbing on the waves, with a glowing light on its little tower and ripples around it."""
    glow = '<circle cx="200" cy="62" r="40" fill="#ffe8a3" opacity=".7"/>'
    tower = (f'<path d="M160 214 L176 90 H224 L240 214 Z" fill="#ffffff" {LINE}/>'
             '<path d="M168 150 H232 L236 182 H164 Z" fill="#e8504a"/>'
             f'<path d="M160 214 L176 90 H224 L240 214 Z" fill="none" {LINE}/>'
             f'<rect x="176" y="50" width="48" height="40" rx="8" fill="#ffd36b" {LINE}/>'
             f'<path d="M170 50 Q200 24 230 50 Z" fill="#e8504a" {THIN}/>')
    clip = '<defs><clipPath id="buoyclip"><ellipse cx="200" cy="244" rx="120" ry="64"/></clipPath></defs>'
    float_ = (f'<ellipse cx="200" cy="244" rx="120" ry="64" fill="#ffffff"/>'
              '<g clip-path="url(#buoyclip)"><rect x="60" y="180" width="80" height="140" fill="#e8504a"/>'
              '<rect x="260" y="180" width="80" height="140" fill="#e8504a"/></g>'
              f'<ellipse cx="200" cy="244" rx="120" ry="64" fill="none" {LINE}/>'
              '<path d="M110 216 Q140 196 180 194" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>')
    sea = (f'<path d="M20 262 Q60 246 100 262 T180 262 T260 262 T340 262 Q362 270 380 262 V336 Q380 368 348 368 H52 Q20 368 20 336 Z" fill="#8fc3ea" opacity=".93"/>'
           f'<path d="M20 262 Q60 246 100 262 T180 262 T260 262 T340 262 Q362 270 380 262 V336 Q380 368 348 368 H52 Q20 368 20 336 Z" fill="none" {LINE}/>'
           '<ellipse cx="200" cy="298" rx="140" ry="18" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>'
           '<ellipse cx="200" cy="330" rx="160" ry="22" fill="none" stroke="#fff" stroke-width="5" opacity=".55"/>')
    rays = "".join(f'<path d="M{200 + 50 * math.cos(math.radians(a)):.1f} {68 + 50 * math.sin(math.radians(a)):.1f} L{200 + 70 * math.cos(math.radians(a)):.1f} {68 + 70 * math.sin(math.radians(a)):.1f}" '
                   'stroke="#ffc94a" stroke-width="6" stroke-linecap="round"/>' for a in (-160, -125, -55, -20))
    return glow + rays + tower + clip + float_ + sea + sparkle(60, 100, 0.8) + sparkle(350, 150, 0.6, "#8fc3ea")


def airship():
    """飛船: a long round blimp airship with tail fins, a striped band and a little gondola with windows and a propeller, among clouds."""
    clouds = (f'<path d="M30 330 q0 -30 34 -30 q10 -26 40 -16 q26 -6 34 20 q30 4 22 26 Z" fill="#ffffff" {THIN}/>'
              f'<path d="M280 70 q0 -24 28 -24 q10 -22 34 -12 q24 -2 26 18 q22 6 14 18 Z" fill="#ffffff" {THIN}/>')
    fins = (f'<path d="M78 160 L28 104 L50 100 L104 146 Z" fill="#ffb86b" {LINE}/>'
            f'<path d="M78 196 L28 252 L50 256 L104 210 Z" fill="#ffb86b" {LINE}/>')
    env = (f'<ellipse cx="206" cy="178" rx="160" ry="76" fill="#cfe9fb" {LINE}/>'
           '<path d="M70 196 Q206 236 350 196" fill="none" stroke="#a9d3f2" stroke-width="10"/>'
           '<path d="M110 132 Q190 100 280 116" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".8"/>'
           '<path d="M200 104 Q190 178 200 252 M260 108 Q256 178 260 248 M140 112 Q130 178 140 244" fill="none" stroke="#a9d3f2" stroke-width="4"/>'
           f'<ellipse cx="206" cy="178" rx="160" ry="76" fill="none" {LINE}/>'
           f'<path d="M62 178 L22 172 L22 184 Z" fill="#ffb86b" {THIN}/>')
    gondola = (f'<path d="M170 250 L160 270 M250 250 L260 270" stroke="{INK}" stroke-width="5"/>'
               f'<rect x="140" y="266" width="140" height="44" rx="18" fill="#ffd36b" {LINE}/>'
               + "".join(f'<rect x="{x}" y="276" width="22" height="18" rx="5" fill="#ffffff" {THIN}/>' for x in (158, 190, 222, 252))
               + f'<rect x="112" y="282" width="30" height="10" rx="4" fill="#9aa0ad" {THIN}/>'
               f'<ellipse cx="108" cy="287" rx="7" ry="26" fill="#d7dbe3" {THIN}/>')
    return shadow(206, 372, 90, 7) + clouds + fins + env + gondola + sparkle(360, 300, 0.8) + sparkle(50, 50, 0.6, "#ffd36b")


def _maple_leaf(x, y, s, rot, col):
    lobes = [(-90, 1.0), (-35, 0.82), (20, 0.55), (160, 0.55), (215, 0.82)]
    pts = []
    for ang, ln in lobes:
        for da, f in [(-14, 0.5), (-6, 0.8), (0, 1.0), (6, 0.8), (14, 0.5)]:
            a = math.radians(ang + da)
            pts.append((math.cos(a) * 40 * ln * f, math.sin(a) * 40 * ln * f))
        a = math.radians(ang + 26)
        pts.append((math.cos(a) * 12, math.sin(a) * 12))
    pts = pts[:-1] + [(0, 14)]
    d = "M" + " L".join(f"{px:.1f} {py:.1f}" for px, py in pts) + " Z"
    return (f'<g transform="translate({x},{y}) rotate({rot}) scale({s})">'
            f'<path d="M0 10 L0 40" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="{d}" fill="{col}" stroke="{INK}" stroke-width="{3.5 / s:.1f}" stroke-linejoin="round"/>'
            '<path d="M0 6 V-30 M0 0 L22 -16 M0 0 L-22 -16" stroke="#fff" stroke-width="2.5" opacity=".5" fill="none"/></g>')


def maple_tree():
    """楓樹: a tree with a round red-and-orange crown made of maple leaves, maple leaves drifting down."""
    trunk = (f'<path d="M184 360 L188 250 Q170 220 140 210 L150 200 Q180 210 196 228 Q210 200 240 190 L246 200 Q220 216 214 250 L218 360 Z" fill="#b5835a" {LINE}/>'
             '<path d="M200 300 V350" stroke="#8b5e3a" stroke-width="4" stroke-linecap="round"/>')
    crown = (f'<path d="M80 200 Q40 150 80 110 Q80 50 150 50 Q200 10 250 50 Q320 50 320 110 Q360 150 320 200 Q300 240 240 226 '
             f'Q200 250 160 226 Q100 240 80 200 Z" fill="#f48a5a" {LINE}/>')
    leaves = []
    for x, y, r, c in [(110, 120, -20, "#e8504a"), (170, 80, 10, "#ffb86b"), (240, 80, -10, "#e8504a"), (300, 130, 20, "#ffd36b"),
                       (150, 170, 0, "#ffd36b"), (210, 140, 15, "#e8504a"), (270, 190, -15, "#e8504a"), (110, 190, 25, "#ffb86b"), (200, 200, -5, "#ffb86b")]:
        leaves.append(_maple_leaf(x, y, 0.85, r, c))
    falling = _maple_leaf(70, 300, 0.6, -30, "#e8504a") + _maple_leaf(330, 280, 0.65, 35, "#ffb86b") + _maple_leaf(300, 360, 0.45, 70, "#ffd36b")
    ground = '<ellipse cx="200" cy="362" rx="120" ry="12" fill="#000" opacity=".07"/>'
    return ground + trunk + crown + "".join(leaves) + falling + sparkle(50, 60, 0.7)


def hotel():
    """飯店: a tall hotel with a sign showing a bed and stars, a red awning over a glass entrance, and a rolling suitcase out front."""
    bldg = f'<rect x="96" y="80" width="208" height="270" rx="8" fill="#f2e2c4" {LINE}/>'
    wins = "".join(f'<rect x="{x}" y="{y}" width="30" height="26" rx="4" fill="#bfe3fb" {THIN}/>'
                   for x in (118, 160, 210, 252) for y in (98, 140, 182, 224))
    sign = (f'<rect x="110" y="12" width="180" height="76" rx="16" fill="#5a8fc0" {LINE}/>'
            '<rect x="120" y="22" width="160" height="56" rx="10" fill="none" stroke="#ffd36b" stroke-width="4"/>'
            '<rect x="138" y="58" width="124" height="12" rx="3" fill="#fff"/>'
            '<rect x="138" y="34" width="14" height="36" rx="3" fill="#fff"/>'
            '<circle cx="170" cy="46" r="10" fill="#fff"/>'
            '<path d="M186 58 V44 Q186 36 196 36 H250 Q262 36 262 48 V58 Z" fill="#fff"/>'
            '<rect x="248" y="58" width="14" height="14" rx="3" fill="#fff"/>')
    awning = (f'<path d="M140 268 H260 L272 294 H128 Z" fill="#e8504a" {LINE}/>'
              + "".join(f'<path d="M{x} 268 L{x - 4} 294" stroke="#fff" stroke-width="7"/>' for x in (164, 196, 228)))
    door = (f'<rect x="154" y="294" width="92" height="56" fill="#cfe9fb" {THIN}/>'
            '<path d="M200 294 V350" stroke="#8a6a55" stroke-width="4"/>'
            f'<circle cx="192" cy="324" r="3" fill="{INK}"/><circle cx="208" cy="324" r="3" fill="{INK}"/>')
    case = (f'<rect x="300" y="282" width="62" height="78" rx="10" fill="#f7a8b8" {LINE}/>'
            f'<path d="M318 282 V262 H344 V282" fill="none" {THIN}/>'
            '<path d="M314 296 V346 M348 296 V346" stroke="#ee98ae" stroke-width="5"/>'
            f'<circle cx="312" cy="364" r="6" fill="#5a4436"/><circle cx="350" cy="364" r="6" fill="#5a4436"/>')
    bush = (f'<path d="M50 352 q-10 -40 26 -40 q10 -24 36 -6 q22 6 10 46 Z" fill="#8fd07d" {THIN}/>')
    return shadow(200, 356, 180, 8) + bldg + wins + sign + awning + door + bush + case


def canvas_tote():
    """帆布袋: a beige canvas tote bag with two long handles, stitched edges and a little leaf print."""
    straps = (f'<path d="M132 130 Q132 30 176 30 Q204 30 204 130" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
              '<path d="M132 130 Q132 30 176 30 Q204 30 204 130" fill="none" stroke="#e3cfa8" stroke-width="13" stroke-linecap="round"/>'
              f'<path d="M196 130 Q196 46 236 46 Q268 46 268 130" fill="none" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
              '<path d="M196 130 Q196 46 236 46 Q268 46 268 130" fill="none" stroke="#e3cfa8" stroke-width="13" stroke-linecap="round"/>')
    bag = (f'<path d="M78 120 H322 L334 350 Q200 362 66 350 Z" fill="#f2e2c4" {LINE}/>'
           '<path d="M84 140 H316 M76 336 Q200 346 324 336" fill="none" stroke="#c9b08a" stroke-width="3" stroke-dasharray="8 6"/>'
           '<path d="M100 160 Q110 260 96 330" fill="none" stroke="#e8d6b4" stroke-width="6" stroke-linecap="round"/>')
    tabs = f'<rect x="122" y="118" width="22" height="30" rx="3" fill="#e3cfa8" {THIN}/><rect x="256" y="118" width="22" height="30" rx="3" fill="#e3cfa8" {THIN}/>'
    print_ = (f'<circle cx="200" cy="244" r="58" fill="#a9dcc8" {THIN}/>'
              f'<path d="M200 284 C160 260 168 214 200 196 C232 214 240 260 200 284 Z" fill="#6fae5e" {THIN}/>'
              '<path d="M200 284 V206 M200 250 L182 232 M200 236 L216 222" stroke="#cfeab0" stroke-width="4" stroke-linecap="round" fill="none"/>')
    return shadow(200, 360, 140, 9) + straps + bag + tabs + print_ + sparkle(352, 90, 0.8) + sparkle(50, 70, 0.6, "#8fc3ea")


def judge():
    """法官: a judge in a black robe with a white collar, raising a wooden gavel over the sound block on the bench, scales on the front."""
    robe = (f'<path d="M110 214 Q200 190 290 214 L300 300 H100 Z" fill="#3b3550" {LINE}/>'
            f'<path d="M176 200 L200 236 L224 200 Z" fill="#ffffff" {THIN}/>'
            '<path d="M182 206 V290 M218 206 V290" stroke="#5a8fc0" stroke-width="8"/>')
    head = _head(200, 138, 1.0, "#d7dbe3")
    glasses = (f'<circle cx="184" cy="148" r="13" fill="none" stroke="{INK}" stroke-width="3.5"/>'
               f'<circle cx="216" cy="148" r="13" fill="none" stroke="{INK}" stroke-width="3.5"/>'
               f'<path d="M197 148 H203" stroke="{INK}" stroke-width="3.5"/>')
    arm = _arm("M270 222 Q316 220 318 168", "#3b3550", 22) + f'<circle cx="318" cy="160" r="16" fill="{SKIN}" {THIN}/>'
    gavel = (f'<g transform="translate(318,150) rotate(-30)">'
             f'<rect x="-6" y="-8" width="12" height="70" rx="5" fill="#b5835a" {THIN} transform="rotate(180)"/>'
             f'<rect x="-40" y="-92" width="80" height="34" rx="10" fill="#c48a5a" {LINE}/>'
             '<path d="M-28 -92 V-58 M28 -92 V-58" stroke="#ffd36b" stroke-width="6"/></g>')
    bench = (f'<rect x="30" y="270" width="340" height="100" rx="10" fill="#c99a72" {LINE}/>'
             f'<rect x="30" y="262" width="340" height="18" rx="6" fill="#b5835a" {LINE}/>')
    block = f'<ellipse cx="120" cy="262" rx="40" ry="11" fill="#8b5e3a" {THIN}/><rect x="80" y="248" width="80" height="14" fill="#a8754a" {THIN}/><ellipse cx="120" cy="248" rx="40" ry="11" fill="#c48a5a" {THIN}/>'
    scales = (f'<path d="M200 296 V350 M176 350 H224 M150 308 H250" stroke="#ffd36b" stroke-width="7" stroke-linecap="round"/>'
              '<path d="M150 308 L136 336 H164 Z M250 308 L236 336 H264 Z" fill="none" stroke="#ffd36b" stroke-width="5" stroke-linejoin="round"/>'
              '<path d="M132 336 Q150 350 168 336 M232 336 Q250 350 268 336" fill="#ffd36b" stroke="#ffd36b" stroke-width="5"/>')
    return robe + head + glasses + arm + gavel + bench + block + scales + sparkle(60, 90, 0.8)


def school_shop():
    """福利社: a school snack shop window: a striped awning over shelves of snacks, drinks, bread and notebooks, with a counter in front."""
    wall = f'<rect x="30" y="40" width="340" height="320" rx="12" fill="#fdf3e1" {LINE}/>'
    awning = (f'<path d="M20 60 H380 V104 Q362 124 344 104 Q326 124 308 104 Q290 124 272 104 Q254 124 236 104 Q218 124 200 104 '
              f'Q182 124 164 104 Q146 124 128 104 Q110 124 92 104 Q74 124 56 104 Q38 124 20 104 Z" fill="#ffffff" {LINE}/>'
              + "".join(f'<path d="M{x} 62 H{x + 36} V104 Q{x + 27} 120 {x + 18} 112 Q{x + 9} 120 {x} 104 Z" fill="#4fb3a2"/>' for x in range(20, 380, 72))
              + f'<path d="M20 60 H380" {LINE}/>')
    window = f'<rect x="56" y="128" width="288" height="150" rx="6" fill="#e9dccb" {THIN}/>'
    shelves = '<path d="M56 196 H344 M56 270 H344" stroke="#c99a72" stroke-width="7"/>'
    snacks = []
    for i, (x, c) in enumerate([(82, "#f7a8b8"), (128, "#ffd36b"), (174, "#8fc3ea"), (220, "#ffb86b")]):
        snacks.append(f'<path d="M{x - 18} 146 L{x + 18} 146 L{x + 14} 192 L{x - 14} 192 Z" fill="{c}" {THIN}/>'
                      f'<path d="M{x - 18} 146 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" fill="none" stroke="{INK}" stroke-width="2.5"/>'
                      f'<circle cx="{x}" cy="170" r="7" fill="#fff" opacity=".85"/>')
    books = (f'<rect x="258" y="140" width="22" height="54" rx="3" fill="#8fd07d" {THIN}/><rect x="282" y="146" width="22" height="48" rx="3" fill="#b9a3e8" {THIN}/>'
             f'<rect x="306" y="140" width="22" height="54" rx="3" fill="#f48f9b" {THIN}/>')
    drinks = "".join(f'<rect x="{x}" y="218" width="26" height="50" rx="4" fill="{c}" {THIN}/>'
                     f'<path d="M{x + 18} 218 L{x + 24} 204" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
                     f'<path d="M{x + 18} 218 L{x + 24} 204" stroke="{INK}" stroke-width="1.5"/>'
                     f'<rect x="{x + 4}" y="234" width="18" height="16" rx="3" fill="#fff" opacity=".85"/>'
                     for x, c in [(70, "#a9dcc8"), (102, "#f7a8b8"), (134, "#ffd36b")])
    bread = (f'<path d="M190 268 Q186 230 224 228 Q262 230 258 268 Z" fill="#e8b77c" {THIN}/>'
             '<path d="M206 240 l8 8 M222 236 l8 8 M238 240 l8 8" stroke="#c48a5a" stroke-width="4" stroke-linecap="round"/>'
             f'<path d="M272 268 Q270 236 300 236 Q330 236 328 268 Z" fill="#f3d39a" {THIN}/>')
    counter = (f'<rect x="40" y="282" width="320" height="78" rx="8" fill="#e8b77c" {LINE}/>'
               '<path d="M52 300 H348" stroke="#f6d3a6" stroke-width="5" stroke-linecap="round"/>')
    pencils = "".join(f'<g transform="translate({x},270) rotate({r})"><rect x="-5" y="-34" width="10" height="34" fill="{c}" {THIN}/>'
                      f'<path d="M-5 -34 L0 -44 L5 -34 Z" fill="#f3d9b5" {THIN}/></g>' for x, r, c in [(300, -8, "#8fc3ea"), (312, 6, "#f48f9b")])
    jar = (f'<rect x="80" y="246" width="66" height="44" rx="10" fill="#e6f4fd" {THIN}/>'
           + "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="{c}"/>' for x, y, c in [(96, 270, "#f48f9b"), (112, 278, "#ffd36b"), (128, 268, "#8fd07d"), (104, 258, "#b9a3e8")]))
    coin = f'<circle cx="214" cy="322" r="14" fill="#ffd36b" {THIN}/><circle cx="244" cy="326" r="14" fill="#ffd36b" {THIN}/>'
    return (shadow(200, 362, 170, 8) + wall + window + "".join(snacks) + books + shelves + drinks + bread + pencils + counter
            + jar + coin + awning)


def gorilla():
    """大猩猩: a big dark gorilla with a grey face, standing tall and beating its chest with both fists."""
    legs = (f'<path d="M136 300 Q120 360 150 366 H184 Q190 330 180 300 Z" fill="#4a4550" {LINE}/>'
            f'<path d="M264 300 Q280 360 250 366 H216 Q210 330 220 300 Z" fill="#4a4550" {LINE}/>')
    body = f'<path d="M90 160 Q100 110 200 104 Q300 110 310 160 Q330 250 290 310 Q200 340 110 310 Q70 250 90 160 Z" fill="#4a4550" {LINE}/>'
    chest = (f'<path d="M140 176 Q170 168 198 178 Q200 222 170 232 Q140 230 136 206 Z" fill="#8a8494" {THIN}/>'
             f'<path d="M260 176 Q230 168 202 178 Q200 222 230 232 Q260 230 264 206 Z" fill="#8a8494" {THIN}/>'
             f'<ellipse cx="200" cy="270" rx="50" ry="34" fill="#6a6472" opacity=".8"/>')
    arms = (_outlined("M108 160 Q50 214 86 252 Q118 274 160 230", "#4a4550", 46)
            + _outlined("M292 160 Q350 214 314 252 Q282 274 240 230", "#4a4550", 46)
            + f'<circle cx="166" cy="222" r="30" fill="#5a5560" {LINE}/><circle cx="234" cy="222" r="30" fill="#5a5560" {LINE}/>'
            + '<path d="M148 210 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0 M216 210 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0" fill="none" stroke="#3b3640" stroke-width="3" stroke-linecap="round"/>')
    head = (f'<path d="M140 90 Q140 30 200 26 Q260 30 260 90 Q262 140 200 146 Q138 140 140 90 Z" fill="#4a4550" {LINE}/>'
            f'<path d="M156 92 Q156 60 200 60 Q244 60 244 92 Q246 136 200 138 Q154 136 156 92 Z" fill="#9a94a2" {THIN}/>'
            '<path d="M158 78 Q200 62 242 78" fill="none" stroke="#4a4550" stroke-width="10" stroke-linecap="round"/>'
            f'<circle cx="182" cy="90" r="7" fill="{EYE}"/><circle cx="218" cy="90" r="7" fill="{EYE}"/>'
            '<circle cx="184" cy="88" r="2.4" fill="#fff"/><circle cx="220" cy="88" r="2.4" fill="#fff"/>'
            '<ellipse cx="192" cy="110" rx="5" ry="4" fill="#4a4550"/><ellipse cx="208" cy="110" rx="5" ry="4" fill="#4a4550"/>'
            f'<path d="M186 124 Q200 132 214 124" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>'
            f'<ellipse cx="166" cy="114" rx="9" ry="6" fill="{BLUSH}" opacity=".6"/><ellipse cx="234" cy="114" rx="9" ry="6" fill="{BLUSH}" opacity=".6"/>')
    beat = ('<path d="M114 190 q-16 6 -26 -2 M112 214 q-20 4 -30 -6 M286 190 q16 6 26 -2 M288 214 q20 4 30 -6" fill="none" '
            'stroke="#ffc94a" stroke-width="6" stroke-linecap="round"/>')
    return shadow(200, 368, 130, 9) + legs + body + chest + arms + head + beat + sparkle(56, 70, 0.8) + sparkle(350, 70, 0.7, "#8fc3ea")


def flute():
    """笛子: a Chinese bamboo flute lying diagonally, with its round holes, bamboo joints and a red tassel, playing notes."""
    g = ['<g transform="translate(200,200) rotate(-24)">']
    g.append(f'<rect x="-176" y="-20" width="352" height="40" rx="20" fill="#f3d39a" {LINE}/>')
    g.append('<path d="M-160 -8 H160" stroke="#fff6dc" stroke-width="7" stroke-linecap="round"/>')
    for x in (-130, 60, 150):
        g.append(f'<rect x="{x - 6}" y="-22" width="12" height="44" rx="4" fill="#d9a86c" {THIN}/>')
    g.append(f'<ellipse cx="-96" cy="0" rx="9" ry="7" fill="#5a4436"/>')
    g.append(f'<ellipse cx="-50" cy="0" rx="9" ry="6" fill="#f7f0e0" stroke="#c9b8a6" stroke-width="2.5"/>')
    for x in (-6, 22, 50, 86, 114, 140)[:6]:
        g.append(f'<circle cx="{x if x < 60 else x - 10}" cy="0" r="7" fill="#5a4436"/>')
    g.append('</g>')
    tassel = (f'<path d="M348 128 Q356 170 344 200" fill="none" stroke="#e8504a" stroke-width="4"/>'
              f'<circle cx="344" cy="204" r="9" fill="#ffd36b" {THIN}/>'
              f'<path d="M336 210 L330 262 L344 252 L352 266 L358 210 Z" fill="#e8504a" {THIN}/>')
    return (shadow(200, 330, 150, 9) + "".join(g) + tassel + _note(80, 120, 1.0, "#f7b3c6") + _note(150, 80, 0.8, "#a9dcc8")
            + _note(240, 320, 0.8, "#8fc3ea") + sparkle(60, 300, 0.7))


def marbles():
    """彈珠: shiny glass marbles with coloured swirls inside, scattered and rolling."""
    def marble(x, y, r, base, swirl):
        return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{base}" {LINE}/>'
                f'<path d="M{x - r * 0.7} {y + r * 0.2} Q{x - r * 0.2} {y - r * 0.6} {x + r * 0.2} {y} Q{x + r * 0.5} {y + r * 0.5} {x + r * 0.75} {y - r * 0.1}" '
                f'fill="none" stroke="{swirl}" stroke-width="{r * 0.28:.1f}" stroke-linecap="round"/>'
                f'<path d="M{x - r * 0.5} {y + r * 0.55} Q{x} {y + r * 0.2} {x + r * 0.4} {y + r * 0.6}" fill="none" stroke="{swirl}" stroke-width="{r * 0.16:.1f}" stroke-linecap="round" opacity=".8"/>'
                f'<ellipse cx="{x - r * 0.38}" cy="{y - r * 0.42}" rx="{r * 0.26}" ry="{r * 0.16}" transform="rotate(-35 {x - r * 0.38} {y - r * 0.42})" fill="#fff" opacity=".9"/>'
                f'<circle cx="{x + r * 0.42}" cy="{y + r * 0.42}" r="{r * 0.07}" fill="#fff" opacity=".8"/>')
    out = [shadow(200, 352, 170, 10)]
    for x, y, r, b, s in [(130, 170, 70, "#cfe9fb", "#5a8fc0"), (262, 150, 58, "#d6f0e6", "#e8504a"), (220, 278, 64, "#fbe0e8", "#4fb3a2"),
                          (90, 300, 44, "#fff2c2", "#b9a3e8"), (330, 290, 40, "#e8e0fb", "#ffb86b")]:
        out.append(shadow(x, y + r * 0.92, r * 0.8, 7))
        out.append(marble(x, y, r, b, s))
    out.append('<path d="M370 250 h20 M366 266 h16" stroke="#d9c7b0" stroke-width="5" stroke-linecap="round"/>')
    return "".join(out) + sparkle(56, 70, 0.8) + sparkle(350, 60, 0.6, "#f48f9b")


ART = {
    "shadow-puppets": shadow_puppets,
    "steamed-bun": steamed_bun,
    "ferris-wheel": ferris_wheel,
    "potato": potato,
    "papaya": papaya,
    "magician": magician,
    "horse-carriage": horse_carriage,
    "party-mask": party_mask,
    "wood-logs": wood_logs,
    "thumb": thumb,
    "yarn": yarn,
    "mochi": mochi,
    "xylophone": xylophone,
    "wooden-clogs": wooden_clogs,
    "macaron": macaron,
    "flour": flour,
    "dough": dough,
    "postcard": postcard,
    "oyster": oyster,
    "peony": peony,
    "steering-wheel": steering_wheel,
    "magnifying-glass": magnifying_glass,
    "vending-machine": vending_machine,
    "phoenix": phoenix,
    "waiter": waiter,
    "tapioca-pearls": tapioca_pearls,
    "sugar-cube": sugar_cube,
    "sewing-machine": sewing_machine,
    "flying-fish": flying_fish,
    "flying-squirrel": flying_squirrel,
    "hummingbird": hummingbird,
    "accordion": accordion,
    "buoy": buoy,
    "airship": airship,
    "maple-tree": maple_tree,
    "hotel": hotel,
    "canvas-tote": canvas_tote,
    "judge": judge,
    "school-shop": school_shop,
    "gorilla": gorilla,
    "flute": flute,
    "marbles": marbles,
}


def render(name):
    img = rasterize(svg_doc(ART[name]()))
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name + ".webp")
    img.save(path, "WEBP", quality=86, method=6)
    return path, img


if __name__ == "__main__":
    args = list(sys.argv[1:])
    sheet_path = None
    if "--sheet" in args:
        at = args.index("--sheet")
        sheet_path = args[at + 1]
        del args[at:at + 2]
    done = []
    for n in args or list(ART):
        p, img = render(n)
        done.append((n, img))
        print(p, os.path.getsize(p), "bytes")
    if sheet_path:
        sheet(done, sheet_path, {})
