#!/usr/bin/env python3
"""Draw the three friends that only come out of an egg: 小企鵝, 小貓頭鷹 and 小海豹.

Same look as the painted friends in img/pets: soft pastel bodies with a light top, a thin
warm-brown line, round dark eyes with a white glint and pink cheeks. Four pictures each
(happy, eat, sleepy, jump), 256 x 256 WebP, written to img/pets/. Developer computer only.

Needs: Python 3, Pillow and cairosvg.

    python3 scripts/egg_pet_art.py                  # all of them
    python3 scripts/egg_pet_art.py --sheet out.png  # also a contact sheet next to 波波 and 咪咪
"""
import io
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "img", "pets")
INK = "#9b7a63"
LW = 2.6
LINE = f'stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round" stroke-linecap="round"'


def line(w):
    return f'stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'
CHEEK = '<ellipse cx="{x}" cy="{y}" rx="13" ry="9" fill="#f6a3a0" opacity=".55"/>'
MOODS = ["happy", "eat", "sleepy", "jump"]


def grad(gid, light, dark):
    return (f'<radialGradient id="{gid}" cx="38%" cy="30%" r="80%">'
            f'<stop offset="0" stop-color="{light}"/><stop offset="1" stop-color="{dark}"/></radialGradient>')


def sparkle(x, y, s=1.0):
    return (f'<path transform="translate({x},{y}) scale({s})" d="M0 -12 C1.5 -3 3 -1.5 12 0 C3 1.5 1.5 3 0 12 '
            f'C-1.5 3 -3 1.5 -12 0 C-3 -1.5 -1.5 -3 0 -12 Z" fill="#f7da6b"/>')


def sparkles():
    return "".join(sparkle(x, y, s) for x, y, s in [(34, 60, 1.1), (222, 54, 1.0), (24, 150, .8), (232, 140, .9), (46, 222, .7), (214, 224, .8)])


def eyes(lx, rx, y, mood, r=7.5):
    if mood == "sleepy":
        return "".join(f'<path d="M{x - 9} {y} q9 7 18 0" fill="none" {line(3)}/>' for x in (lx, rx))
    out = ""
    for x in (lx, rx):
        out += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#3f3029"/><circle cx="{x + 2.4}" cy="{y - 2.6}" r="{r * .33}" fill="#fff"/>'
    return out


def strawberry(x, y):
    return (f'<g transform="translate({x},{y})"><path d="M0 -14 C14 -14 18 2 0 18 C-18 2 -14 -14 0 -14Z" fill="#ec5f5b" {LINE}/>'
            f'<path d="M-8 -14 l4 -6 4 4 4 -4 4 6z" fill="#7cc274" {line(1.6)}/>'
            + "".join(f'<circle cx="{a}" cy="{b}" r="1.3" fill="#fde6a0"/>' for a, b in [(-5, -4), (4, -6), (0, 3), (-6, 6), (6, 5)])
            + "</g>")


def doc(body, defs=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 256 256">'
            f'<defs>{defs}</defs>{body}</svg>')


# ---------- 小企鵝 ----------

def penguin(mood):
    defs = grad("pg-body", "#8395b4", "#5f7194") + grad("pg-belly", "#ffffff", "#f3ece0")
    jump = mood == "jump"
    lift = -14 if jump else 0
    t = f'translate(128 {140 + lift}) scale({0.86 if jump else 1}) translate(-128 -140)'
    if jump:
        wings = (f'<path d="M62 132 C38 118 30 96 36 86 C48 90 62 106 72 122Z" fill="url(#pg-body)" {LINE}/>'
                 f'<path d="M194 132 C218 118 226 96 220 86 C208 90 194 106 184 122Z" fill="url(#pg-body)" {LINE}/>')
    else:
        wings = (f'<path d="M58 138 C44 160 46 186 58 196 C66 184 70 160 70 142Z" fill="url(#pg-body)" {LINE}/>'
                 f'<path d="M198 138 C212 160 210 186 198 196 C190 184 186 160 186 142Z" fill="url(#pg-body)" {LINE}/>')
    feet = (f'<ellipse cx="104" cy="226" rx="17" ry="8" fill="#f6ad63" {LINE}/>'
            f'<ellipse cx="152" cy="226" rx="17" ry="8" fill="#f6ad63" {LINE}/>')
    if jump:
        feet = (f'<ellipse cx="100" cy="226" rx="15" ry="8" fill="#f6ad63" {LINE} transform="rotate(-18 100 226)"/>'
                f'<ellipse cx="156" cy="226" rx="15" ry="8" fill="#f6ad63" {LINE} transform="rotate(18 156 226)"/>')
    body = f'<path d="M128 34 C192 34 210 92 208 150 C206 200 176 226 128 226 C80 226 50 200 48 150 C46 92 64 34 128 34Z" fill="url(#pg-body)" {LINE}/>'
    belly = '<path d="M128 104 C170 104 184 140 182 172 C180 206 158 220 128 220 C98 220 76 206 74 172 C72 140 86 104 128 104Z" fill="url(#pg-belly)"/>'
    mask = '<path d="M128 62 C150 56 176 70 178 96 C180 118 160 128 128 126 C96 128 76 118 78 96 C80 70 106 56 128 62Z" fill="url(#pg-belly)"/>'
    cheeks = CHEEK.format(x=92, y=108) + CHEEK.format(x=164, y=108)
    beak = '<path d="M118 100 Q128 94 138 100 Q128 114 118 100Z" fill="#f6ad63" stroke="#c98444" stroke-width="1.6" stroke-linejoin="round"/>'
    mouth = ""
    if jump:
        beak = ('<path d="M117 98 Q128 92 139 98 L128 104Z" fill="#f6ad63" stroke="#c98444" stroke-width="1.6" stroke-linejoin="round"/>'
                '<path d="M119 106 Q128 120 137 106Z" fill="#f08a6e" stroke="#c98444" stroke-width="1.6" stroke-linejoin="round"/>')
    extra = strawberry(128, 128) if mood == "eat" else ""
    tuft = f'<path d="M124 36 C120 26 128 20 134 24" fill="none" {LINE}/>'
    inner = feet + body + belly + wings + mask + tuft + eyes(106, 150, 90, mood) + cheeks + beak + mouth + extra
    if mood == "eat":
        inner = feet + body + belly + wings + mask + tuft + eyes(106, 150, 90, "happy") + cheeks + beak
        inner += f'<path d="M78 150 C92 138 108 132 120 134 C112 146 96 154 82 156Z" fill="url(#pg-body)" {LINE}/>' + extra
    return doc((sparkles() if jump else "") + f'<g transform="{t}">{inner}</g>', defs)


# ---------- 小貓頭鷹 ----------

def owl(mood):
    defs = grad("ow-body", "#e2b98c", "#c4925f") + grad("ow-belly", "#fff7ea", "#f6e6cc") + grad("ow-face", "#fffaf1", "#f8ead4")
    jump = mood == "jump"
    lift = -14 if jump else 0
    t = f'translate(128 {140 + lift}) scale({0.86 if jump else 1}) translate(-128 -140)'
    ears = (f'<path d="M66 70 L60 30 L96 52Z" fill="url(#ow-body)" {LINE}/>'
            f'<path d="M190 70 L196 30 L160 52Z" fill="url(#ow-body)" {LINE}/>')
    body = f'<path d="M128 40 C188 40 208 88 206 146 C204 200 174 226 128 226 C82 226 52 200 50 146 C48 88 68 40 128 40Z" fill="url(#ow-body)" {LINE}/>'
    belly = '<path d="M128 128 C164 128 178 156 176 182 C174 208 154 220 128 220 C102 220 82 208 80 182 C78 156 92 128 128 128Z" fill="url(#ow-belly)"/>'
    scallops = "".join(f'<path d="M{x - 9} {y} q9 8 18 0" fill="none" stroke="#e2c39c" stroke-width="2.2" stroke-linecap="round"/>'
                       for x, y in [(110, 158), (128, 158), (146, 158), (119, 176), (137, 176), (110, 194), (128, 194), (146, 194)])
    face = ('<circle cx="100" cy="98" r="27" fill="url(#ow-face)" stroke="#e8cfa8" stroke-width="2"/>'
            '<circle cx="156" cy="98" r="27" fill="url(#ow-face)" stroke="#e8cfa8" stroke-width="2"/>')
    if jump:
        wings = (f'<path d="M58 128 C34 112 28 88 36 78 C50 84 62 102 70 120Z" fill="#c4925f" {LINE}/>'
                 f'<path d="M198 128 C222 112 228 88 220 78 C206 84 194 102 186 120Z" fill="#c4925f" {LINE}/>')
    else:
        wings = (f'<path d="M56 128 C42 152 46 184 62 198 C70 180 72 154 70 134Z" fill="#c4925f" {LINE}/>'
                 f'<path d="M200 128 C214 152 210 184 194 198 C186 180 184 154 186 134Z" fill="#c4925f" {LINE}/>')
    feet = "".join(f'<path d="M{x - 12} 222 q4 8 8 0 q4 8 8 0 q4 8 8 0" fill="#f6b56a" {line(2)}/>' for x in (106, 150))
    beak = '<path d="M120 112 Q128 106 136 112 L128 126Z" fill="#f6ad63" stroke="#c98444" stroke-width="1.6" stroke-linejoin="round"/>'
    if jump:
        beak += '<path d="M122 127 Q128 136 134 127Z" fill="#f08a6e" stroke="#c98444" stroke-width="1.4" stroke-linejoin="round"/>'
    cheeks = CHEEK.format(x=84, y=124) + CHEEK.format(x=172, y=124)
    look = eyes(102, 154, 98, "happy" if mood == "eat" else mood, r=9)
    extra = ""
    if mood == "eat":
        extra = f'<path d="M84 160 C98 146 112 140 122 142 C116 154 100 162 88 164Z" fill="#c4925f" {LINE}/>' + strawberry(128, 146)
    inner = feet + ears + body + belly + scallops + wings + face + look + cheeks + beak + extra
    return doc((sparkles() if jump else "") + f'<g transform="{t}">{inner}</g>', defs)


# ---------- 小海豹 ----------

def seal(mood):
    defs = grad("se-body", "#e6eef4", "#b9c9d6") + grad("se-belly", "#ffffff", "#eef3f7")
    jump = mood == "jump"
    lift = -14 if jump else 0
    t = f'translate(128 {140 + lift}) scale({0.86 if jump else 1}) translate(-128 -140)'
    tail = (f'<path d="M150 214 C176 214 200 206 214 190 C220 206 214 222 204 228 C196 222 182 222 150 226Z" fill="#b9c9d6" {LINE}/>')
    body = (f'<path d="M128 50 C180 50 200 96 196 140 C194 172 182 200 160 214 C150 222 140 226 122 226 '
            f'C84 226 56 210 54 172 C52 120 74 50 128 50Z" fill="url(#se-body)" {LINE}/>')
    belly = '<path d="M122 140 C152 140 166 164 162 188 C158 208 142 220 122 220 C98 220 82 208 82 186 C82 160 96 140 122 140Z" fill="url(#se-belly)" opacity=".9"/>'
    spots = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="#a9bccb" opacity=".55"/>' for x, y, a, b in [(170, 74, 6, 4), (182, 92, 4, 3), (70, 84, 5, 3.5)])
    if jump:
        flips = (f'<path d="M70 134 C46 124 34 106 38 94 C52 98 66 112 78 126Z" fill="#b9c9d6" {LINE}/>'
                 f'<path d="M178 132 C200 120 212 102 208 90 C194 96 182 110 172 124Z" fill="#b9c9d6" {LINE}/>')
    else:
        flips = (f'<path d="M72 160 C58 176 52 196 62 206 C74 200 84 184 86 168Z" fill="#b9c9d6" {LINE}/>'
                 f'<path d="M172 160 C186 176 192 196 182 206 C170 200 160 184 158 168Z" fill="#b9c9d6" {LINE}/>')
    nose = ('<ellipse cx="128" cy="114" rx="7" ry="5" fill="#5a4640"/>'
            '<path d="M128 119 v5" stroke="#5a4640" stroke-width="2" stroke-linecap="round"/>')
    muzzle = ('<ellipse cx="118" cy="124" rx="12" ry="9" fill="#fbfdff"/><ellipse cx="138" cy="124" rx="12" ry="9" fill="#fbfdff"/>'
              + "".join(f'<circle cx="{x}" cy="{y}" r="1.5" fill="#8d9fae"/>' for x, y in [(112, 122), (116, 127), (140, 122), (144, 127)]))
    whisk = "".join(f'<path d="M{a} {b} L{c} {d}" stroke="#a7b6c2" stroke-width="1.6" stroke-linecap="round"/>'
                    for a, b, c, d in [(104, 122, 86, 118), (104, 127, 86, 130), (152, 122, 170, 118), (152, 127, 170, 130)])
    mouth = ""
    if jump:
        mouth = '<path d="M120 130 Q128 144 136 130Z" fill="#f08a8a" stroke="#c97b7b" stroke-width="1.4" stroke-linejoin="round"/>'
    cheeks = CHEEK.format(x=90, y=116) + CHEEK.format(x=166, y=116)
    look = eyes(106, 150, 98, "happy" if mood == "eat" else mood, r=8)
    extra = ""
    if mood == "eat":
        extra = f'<path d="M80 168 C94 152 108 144 118 146 C112 160 98 168 86 170Z" fill="#b9c9d6" {LINE}/>' + strawberry(128, 148)
    inner = tail + body + belly + spots + flips + muzzle + whisk + nose + mouth + look + cheeks + extra
    return doc((sparkles() if jump else "") + f'<g transform="{t}">{inner}</g>', defs)


DRAW = {"penguin": penguin, "owl": owl, "seal": seal}


def render(svg):
    import cairosvg
    big = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode("utf-8")))).convert("RGBA")
    return big.resize((256, 256), Image.LANCZOS)


def main(argv):
    sheet = argv[argv.index("--sheet") + 1] if "--sheet" in argv else None
    done = {}
    for name, fn in DRAW.items():
        for mood in MOODS:
            img = render(fn(mood))
            img.save(os.path.join(OUT, f"{name}-{mood}.webp"), "WEBP", quality=90, method=6)
            done[(name, mood)] = img
    if sheet:
        rows = ["bobo", "cat"] + list(DRAW)
        page = Image.new("RGBA", (256 * 4, 256 * len(rows)), (246, 242, 236, 255))
        for r, name in enumerate(rows):
            for c, mood in enumerate(MOODS):
                img = done.get((name, mood)) or Image.open(os.path.join(OUT, f"{name}-{mood}.webp")).convert("RGBA")
                page.alpha_composite(img, (c * 256, r * 256))
        page.convert("RGB").save(sheet)


if __name__ == "__main__":
    main(sys.argv[1:])
