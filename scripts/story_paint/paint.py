"""The soft painted pictures of the newer stories: img/stories/<id>-1.webp to -4.webp, 800 x 600.

Developer computer only, needs numpy and Pillow. Draws in the style of the pets, the places and the furniture, and
puts those finished pictures (img/pets, img/places, img/furniture, img/toys) into the scenes.
  python3 scripts/story_paint/easy.py                 every story of the file
  python3 scripts/story_paint/easy.py pic-bubble      one story (add a number for one picture: pic-bubble:2)
Set STORY_OUT to write somewhere else. This file is the brush, kit.py holds things several stories use.
"""
import math, os, re
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
IMG = os.path.join(ROOT, "img")
OUT = os.environ.get("STORY_OUT") or os.path.join(IMG, "stories")
W, H, S = 800, 600, 2          # units of the picture, and pixels painted for each unit
NW, NH = W * S, H * S
INK = "#7d5f4c"


def hx(c):
    if isinstance(c, str):
        c = c.lstrip("#")
        return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
    return np.asarray(c, np.float32)


def mix(a, b, t):
    return hx(a) * (1 - t) + hx(b) * t


# ---------- shapes: a path is an SVG path string or a list of (points, closed) ----------

def flat(d, n=16):
    tok = re.findall(r"[MmLlCcSsQqTtHhVvZz]|-?\d*\.?\d+", d)
    i, out, cur, p, st, last, cmd = 0, [], None, np.zeros(2), np.zeros(2), None, None

    def num():
        nonlocal i
        v = float(tok[i])
        i += 1
        return v
    while i < len(tok):
        if tok[i].isalpha():
            cmd = tok[i]
            i += 1
        r, C = cmd.islower(), cmd.upper()
        o = p if r else np.zeros(2)
        if C == "Z":
            if cur:
                out.append((np.array(cur), True))
                cur = None
                p = st
            last = None
            continue
        if C == "M":
            if cur:
                out.append((np.array(cur), False))
            p = np.array([num(), num()]) + o
            st, cur, cmd, last = p, [p], "l" if r else "L", None
            continue
        if cur is None:
            cur = [p]
        if C == "L":
            p = np.array([num(), num()]) + o
            cur.append(p)
            last = None
        elif C == "H":
            p = np.array([num() + o[0], p[1]])
            cur.append(p)
            last = None
        elif C == "V":
            p = np.array([p[0], num() + o[1]])
            cur.append(p)
            last = None
        else:
            t = np.linspace(0, 1, n + 1)[1:, None]
            if C in "CS":
                a = np.array([num(), num()]) + o if C == "C" else (2 * p - last if last is not None else p)
                b = np.array([num(), num()]) + o
                e = np.array([num(), num()]) + o
                cur += list((1 - t) ** 3 * p + 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3 * e)
                last = b
            else:
                a = np.array([num(), num()]) + o if C == "Q" else (2 * p - last if last is not None else p)
                e = np.array([num(), num()]) + o
                cur += list((1 - t) ** 2 * p + 2 * (1 - t) * t * a + t * t * e)
                last = a
            p = e
    if cur:
        out.append((np.array(cur), False))
    return out


def P(path):
    return flat(path) if isinstance(path, str) else path


def ell(cx, cy, rx, ry=None, rot=0):
    ry = rx if ry is None else ry
    t = np.linspace(0, 2 * math.pi, 61)[:-1]
    x, y, a = rx * np.cos(t), ry * np.sin(t), math.radians(rot)
    return [(np.stack([cx + x * math.cos(a) - y * math.sin(a), cy + x * math.sin(a) + y * math.cos(a)], 1), True)]


def rr(x, y, w, h, r=0):
    r = min(r, w / 2, h / 2)
    if r <= 0:
        return poly((x, y), (x + w, y), (x + w, y + h), (x, y + h))
    return flat(f"M{x + r} {y} H{x + w - r} Q{x + w} {y} {x + w} {y + r} V{y + h - r} Q{x + w} {y + h} {x + w - r} {y + h} "
                f"H{x + r} Q{x} {y + h} {x} {y + h - r} V{y + r} Q{x} {y} {x + r} {y}Z", 6)


def poly(*p):
    return [(np.array(p, float), True)]


def seg(*p):
    return [(np.array(p, float), False)]


def curve(*pts, n=16):
    """a smooth open line through the points"""
    p = np.array(pts, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    t = np.linspace(0, 1, n, endpoint=False)[:, None]
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1:i + 3]
        out.append(.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (-a + 3 * b - 3 * c + d) * t ** 3))
    return [(np.vstack(out + [p[-1:]]), False)]


def limb(pts, w0, w1=None):
    """a smooth tube through the points, round at both ends"""
    x = curve(*pts, n=20)[0][0]
    g = np.gradient(x, axis=0)
    g /= np.maximum(np.hypot(*g.T)[:, None], 1e-6)
    nn = np.stack([-g[:, 1], g[:, 0]], 1)
    w = np.linspace(w0, w0 if w1 is None else w1, len(x))[:, None]
    a, b = x + nn * w, (x - nn * w)[::-1]

    def arc(c, q, r):
        t = math.atan2(*(q - c)[::-1]) - np.linspace(0, math.pi, 12)[1:-1]
        return np.stack([c[0] + r * np.cos(t), c[1] + r * np.sin(t)], 1)
    return [(np.vstack([a, arc(x[-1], a[-1], float(w[-1, 0])), b, arc(x[0], b[-1], float(w[0, 0]))]), True)]


def soften(p, r=6, n=5):
    """a polygon with round corners"""
    p, out = np.array(p, float), []
    for i in range(len(p)):
        a, b, c = p[i - 1], p[i], p[(i + 1) % len(p)]
        u, v = a - b, c - b
        ru, rv = min(r, np.hypot(*u) / 2.1), min(r, np.hypot(*v) / 2.1)
        s, e = b + u / np.hypot(*u) * ru, b + v / np.hypot(*v) * rv
        out += [(1 - t) ** 2 * s + 2 * (1 - t) * t * b + t * t * e for t in np.linspace(0, 1, n)]
    return [(np.array(out), True)]


def star(x, y, r, k=.5, rot=0, n=5):
    p = [(x + (r if i % 2 == 0 else r * k) * math.sin(i * math.pi / n + rot), y - (r if i % 2 == 0 else r * k) * math.cos(i * math.pi / n + rot))
         for i in range(2 * n)]
    return soften(p, r * .2)


def heart(x, y, s=1):
    return tf("M0 8 C-14 -2 -10 -13 0 -6 C10 -13 14 -2 0 8Z", x, y, s)


def tf(path, dx=0, dy=0, s=1, rot=0, sx=1, at=(0, 0)):
    a = math.radians(rot)
    R = np.array([[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]])
    at = np.array(at, float)
    return [(((p - at) * np.array([s * sx, s])) @ R.T + at + np.array([dx, dy]), c) for p, c in P(path)]


# ---------- paper ----------

_rng = np.random.default_rng(7)


def _noise(m, blur=0):
    im = Image.fromarray((_rng.random((NH // m + 2, NW // m + 2)) * 255).astype(np.uint8)).resize((NW, NH), Image.BICUBIC)
    if blur:
        im = im.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(im, np.float32) / 255 - .5


GRAIN = _noise(5, 1.5) * .03 + _noise(60) * .035


@lru_cache(None)
def load(name):
    return Image.open(os.path.join(IMG, name + ".webp")).convert("RGBA")


class Art:
    def __init__(s, color="#ffffff"):
        s.c = np.ones((NH, NW, 3), np.float32) * hx(color)
        s.stack = [(np.eye(2), np.zeros(2), 1.0)]

    # A group: everything drawn inside is moved, sized, turned or mirrored together.
    #   with A.at(400, 300, s=.8, rot=10, flip=True): draw around 0, 0
    def at(art, x=0, y=0, s=1, rot=0, flip=False):
        class Group:
            def __enter__(g):
                R, t, k = art.stack[-1]
                a = math.radians(rot)
                r = np.array([[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]]) @ np.diag([-s if flip else s, s])
                art.stack.append((R @ r, R @ np.array([x, y], float) + t, k * s))

            def __exit__(g, *e):
                art.stack.pop()
        return Group()

    def pts(s, path):
        R, t, _ = s.stack[-1]
        return [(p @ R.T + t, c) for p, c in P(path)]

    @property
    def k(s):
        return s.stack[-1][2]

    def _win(s, pts, m):
        a = np.vstack([p for p, _ in pts])
        x0, y0 = np.floor((a.min(0) - m) * S).astype(int)
        x1, y1 = np.ceil((a.max(0) + m) * S).astype(int)
        x0, y0, x1, y1 = max(0, x0), max(0, y0), min(NW, x1), min(NH, y1)
        return (x0, y0, x1, y1) if x1 - x0 > 1 and y1 - y0 > 1 else None

    def _mask(s, pts, w):
        x0, y0, x1, y1 = w
        im = Image.new("L", (x1 - x0, y1 - y0))
        d = ImageDraw.Draw(im)
        for p, _ in pts:
            if len(p) > 2:
                d.polygon([tuple(q) for q in p * S - (x0, y0)], fill=255)
        return np.asarray(im, np.float32) / 255

    @staticmethod
    def _blur(m, r):
        return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r * S)), np.float32) / 255

    def _put(s, w, m, col, clip=None):
        x0, y0, x1, y1 = w
        if clip is not None:
            m = m * clip[y0:y1, x0:x1]
        v = s.c[y0:y1, x0:x1]
        col = hx(col) if isinstance(col, str) else col
        v += (col - v) * m[..., None]

    def region(s, path, soft=0):
        """a mask to give as clip="""
        pts = s.pts(path)
        m = s._mask(pts, (0, 0, NW, NH))
        return s._blur(m, soft) if soft else m

    def fill(s, path, base, shade=None, light=None, rim=14, k=.6, hi=(.36, .26), hk=.55, clip=None, op=1):
        pts = s.pts(path)
        rim = rim * s.k
        w = s._win(pts, 2)
        if not w:
            return
        big = s._win(pts, rim * 2)
        x0, y0, x1, y1 = big
        m = s._mask(pts, big)
        a = np.vstack([p for p, _ in pts])
        lo, up = a.min(0), a.max(0)
        b = hx(base)
        shade = mix(b, "#8a5a3c", .28) if shade is None else hx(shade)
        light = mix(b, "#ffffff", .55) if light is None else hx(light)
        off = max(1, int(rim * .35 * S))
        sh = np.zeros_like(m)
        sh[:-off, off:] = m[off:, :-off]
        R = np.clip((1 - s._blur(sh, rim)) * 1.25, 0, 1) ** 1.5
        c = lo + (up - lo) * np.array(hi)
        r = max(1, (up - lo).max() * .62)
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32) / S
        L = np.clip(1 - np.hypot(xx - c[0], yy - c[1]) / r, 0, 1) ** 1.3
        col = b + (light - b) * (L * hk)[..., None]
        col = col + (shade - col) * (R * k)[..., None]
        s._put(big, m * op, np.clip(col + GRAIN[y0:y1, x0:x1, None], 0, 1), clip)

    def flat(s, path, col, op=1, clip=None):
        pts = s.pts(path)
        w = s._win(pts, 2)
        if w:
            s._put(w, s._mask(pts, w) * op, hx(col), clip)

    def soft(s, path, col, op=.5, r=6, clip=None):
        """a blurred patch: glow, shadow, cheek"""
        pts, r = s.pts(path), r * s.k
        w = s._win(pts, r * 3)
        if w:
            s._put(w, s._blur(s._mask(pts, w), r) * op, hx(col), clip)

    def line(s, path, col=INK, w=2.4, taper=False, op=.92, clip=None, dash=None):
        pts, w = s.pts(path), w * s.k
        win = s._win(pts, w + 2)
        if not win:
            return
        x0, y0, x1, y1 = win
        im = Image.new("L", (x1 - x0, y1 - y0))
        d = ImageDraw.Draw(im)
        for p, c in pts:
            if c:
                p = np.vstack([p, p[:1]])
            ln = np.hypot(*np.diff(p, axis=0).T)
            L = np.concatenate([[0], np.cumsum(ln)])
            n = max(2, int(L[-1] * S / 1.4))
            q = np.linspace(0, L[-1], n)
            x, y, t = np.interp(q, L, p[:, 0]), np.interp(q, L, p[:, 1]), q / max(L[-1], 1e-6)
            ww = w * (1 + .13 * np.sin(t * 9 + p[0, 0]) + .08 * np.sin(t * 23))
            if taper:
                ww = ww * (.35 + .65 * np.sin(np.clip(t, 0, 1) * math.pi) ** .6)
            for u, v, r, z in zip(x * S - x0, y * S - y0, ww * S / 2, q):
                if dash and (z / s.k) % (dash * 2) > dash:
                    continue
                d.ellipse((u - r, v - r, u + r, v + r), fill=255)
        m = np.asarray(im.filter(ImageFilter.GaussianBlur(.3 * S)), np.float32) / 255 * op
        s._put(win, m, hx(col), clip)

    def shape(s, path, c, rim=14, w=2.4, **kw):
        """c is (colour, shade, light, line) or one colour"""
        if isinstance(c, str):
            c = (c, None, None, None)
        ink = mix(c[0], "#5d3c28", .62) if c[3] is None else c[3]
        s.fill(path, c[0], c[1], c[2], rim=rim, **kw)
        s.line(path, ink, w, clip=kw.get("clip"))

    def pic(s, im, x, y, h=None, w=None, flip=False, rot=0, op=1, anchor=(.5, 1), clip=None, mult=None):
        """a finished picture; x, y is its bottom centre unless anchor says otherwise. Turned around that point."""
        if isinstance(im, str):
            im = load(im)
        R, t, k = s.stack[-1]
        mirrored = np.linalg.det(R) < 0
        ang = math.degrees(math.atan2(R[1, 0], R[0, 0]) if not mirrored else math.atan2(-R[1, 0], -R[0, 0]))
        size = (h * k / im.height) if h else (w * k / im.width)
        if flip != mirrored:
            im = im.transpose(Image.FLIP_LEFT_RIGHT)
            anchor = (1 - anchor[0], anchor[1])
        im = im.resize((max(1, round(im.width * size * S)), max(1, round(im.height * size * S))), Image.LANCZOS)
        px, py = (R @ np.array([x, y], float) + t) * S
        rot = (-rot if mirrored else rot) + ang
        ax, ay = im.width * anchor[0], im.height * anchor[1]
        if rot % 360:
            pad = int(math.hypot(im.width, im.height)) + 4
            big = Image.new("RGBA", (pad * 2, pad * 2))
            big.paste(im, (round(pad - ax), round(pad - ay)))
            im, ax, ay = big.rotate(-rot, Image.BICUBIC), pad, pad
        left, top = round(px - ax), round(py - ay)
        x0, y0, x1, y1 = max(0, left), max(0, top), min(NW, left + im.width), min(NH, top + im.height)
        if x1 <= x0 or y1 <= y0:
            return
        a = np.asarray(im, np.float32)[y0 - top:y1 - top, x0 - left:x1 - left] / 255
        rgb = a[..., :3] if mult is None else a[..., :3] * hx(mult)
        s._put((x0, y0, x1, y1), a[..., 3] * op, rgb, clip)

    def dark(s, col="#5b6196", lights=(), op=1):
        """night over everything drawn so far; lights are (x, y, r) or (x, y, r, strength) that stay bright"""
        L = np.zeros((NH, NW), np.float32)
        yy, xx = np.mgrid[0:NH, 0:NW].astype(np.float32) / S
        for q in lights:
            if isinstance(q, np.ndarray):
                L = np.maximum(L, q)
                continue
            x, y, r = q[:3]
            L = np.maximum(L, np.clip(1.25 - np.hypot(xx - x, yy - y) / r, 0, 1) ** 1.2 * (q[3] if len(q) > 3 else 1))
        k = (1 - hx(col)) * op
        s.c *= 1 - k * (1 - L)[..., None]

    def save(s, name):
        im = Image.fromarray((np.clip(s.c, 0, 1) * 255 + .5).astype(np.uint8)).resize((W, H), Image.LANCZOS)
        path = os.path.join(OUT, name + ".webp")
        im.save(path, "WEBP", quality=82, method=6)
        return path


FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def text(A, x, y, word, size, col):
    f = ImageFont.truetype(FONT, int(size * S * A.k))
    im = Image.new("RGBA", (int(f.getlength(word)) + 8, int(size * S * A.k * 1.4)))
    ImageDraw.Draw(im).text((4, 0), word, font=f, fill=tuple(int(v * 255) for v in hx(col)) + (255,))
    box = im.getbbox()
    im = im.crop(box)
    A.pic(im, x, y, h=im.height / S / A.k, anchor=(.5, .5))


def badge(A, n):
    """the number of the picture; app.css covers exactly this circle while the order is asked"""
    A.flat(ell(52, 52, 36.5), INK)
    A.flat(ell(52, 52, 31.5), "#ffffff")
    text(A, 52, 52, str(n), 46, "#e0766f")
