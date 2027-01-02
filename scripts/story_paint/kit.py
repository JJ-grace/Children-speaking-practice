"""Friends, faces, backgrounds and small things for the story pictures. See paint.py."""
import sys
from paint import *

# colour, shade, light, line
RED = ("#ee7f78", "#c65653", "#fbbdb5", "#a14945")
PINK = ("#f8bccb", "#dd8da5", "#fff0f3", "#ab6a7c")
ORANGE = ("#fbc08a", "#e2935a", "#ffe6cc", "#a86a3c")
YELLOW = ("#fbdc8c", "#e3b254", "#fff5d3", "#a98040")
GREEN = ("#b0d99a", "#7bb26e", "#dcf0c8", "#5f8a55")
MINT = ("#c4e8d3", "#8ec4a8", "#edfaf1", "#61917a")
BLUE = ("#aed2f2", "#7fa9d6", "#e4f2ff", "#5d80ab")
SKY = ("#cfe9f8", "#93c0de", "#f1faff", "#6b95b3")
LILAC = ("#d9caf4", "#aa97d8", "#f3ecff", "#7d6ba8")
CREAM = ("#fef3e1", "#e6cda6", "#fffdf7", "#ab8763")
WHITE = ("#fffdf9", "#e6dcd8", "#ffffff", "#a89388")
WOOD = ("#e2b88c", "#b5865a", "#f6dfc0", "#86603f")
BARK = ("#c99b72", "#98704d", "#e6c8a6", "#75543a")
GREY = ("#d3dae6", "#9ba8bd", "#f3f6fb", "#707d94")
DARK = ("#6d5a55", "#4d3e3b", "#93807a", "#463734")
SAND = ("#f4deb0", "#d5b277", "#fdf3d6", "#a5834f")

# Points in the 256 px picture of each friend: where a tear starts, the eyebrows (outer to inner end), the box of
# the mouth and the colour around it. No mouth for 波波: a beak stays as it is.
FACES = {
    "dog": dict(skin=(255, 239, 213), mouth=(94, 118, 132, 141), frown=(104, 128, 124, 138), brows=[((70, 99), (91, 91)), ((159, 99), (138, 91))], tears=[(80, 118), (150, 118)]),
    "bobo": dict(skin=None, mouth=None, frown=None, brows=[((71, 96), (92, 89)), ((164, 97), (143, 90))], tears=[(82, 117), (152, 118)]),
    "cat": dict(skin=(243, 235, 228), mouth=(86, 118, 114, 131), frown=(92, 121, 108, 128), brows=[((61, 99), (80, 93)), ((143, 101), (124, 95))], tears=[(73, 118), (132, 121)]),
    "panda": dict(skin=(252, 249, 239), mouth=(101, 115, 131, 127), frown=(107, 119, 123, 126), brows=[((76, 86), (97, 79)), ((159, 86), (138, 79))], tears=[(89, 114), (150, 116)]),
    "rabbit": dict(skin=(255, 251, 243), mouth=(95, 143, 125, 154), frown=(102, 145, 118, 152), brows=[((70, 125), (88, 119)), ((150, 126), (132, 120))], tears=[(82, 144), (140, 146)]),
    "dino": dict(skin=(216, 231, 207), mouth=(77, 116, 127, 131), frown=(90, 119, 114, 128), brows=[((56, 96), (76, 90)), ((138, 97), (118, 91))], tears=[(68, 117), (126, 118)]),
    "leopard": dict(skin=(254, 243, 222), mouth=(87, 122, 119, 133), frown=(95, 125, 111, 131), brows=[((64, 96), (84, 90)), ((146, 96), (126, 90))], tears=[(76, 117), (135, 117)]),
}


@lru_cache(None)
def friend(kind, mood):
    """happy, eat, sleepy, jump are painted already; cry, worry, angry, wow, ouch, laugh, shout are drawn over the happy face."""
    if mood in ("happy", "eat", "sleepy", "jump"):
        return load(f"pets/{kind}-{mood}")
    if mood == "hold":
        return no_berry(kind)
    f, k, ink = FACES[kind], 4, (90, 64, 46, 255)
    im = load(f"pets/{kind}-happy")
    big = im.resize((im.width * k, im.height * k), Image.LANCZOS)
    d = ImageDraw.Draw(big)

    def stroke(a, b):
        d.line((a[0] * k, a[1] * k, b[0] * k, b[1] * k), fill=ink, width=3 * k)
        for x, y in (a, b):
            d.ellipse((x * k - 6, y * k - 6, x * k + 6, y * k + 6), fill=ink)
    if f["mouth"]:
        x0, y0, x1, y1 = f["mouth"]
        d.rounded_rectangle((x0 * k, y0 * k, x1 * k, y1 * k), radius=6 * k, fill=f["skin"] + (255,))
        a, b, c, e = f["frown"]
        if mood == "wow":
            m = (a + c) / 2
            d.ellipse(((m - 6) * k, (b - 1) * k, (m + 6) * k, (b + 13) * k), fill=(181, 86, 76, 255), outline=(122, 66, 56, 255), width=2 * k)
        elif mood in ("laugh", "shout"):
            m = (a + c) / 2
            d.pieslice(((m - 12) * k, (b - 13) * k, (m + 12) * k, (b + 13) * k), 0, 180, fill=(181, 86, 76, 255), outline=(122, 66, 56, 255), width=2 * k)
            d.pieslice(((m - 7) * k, (b + 3) * k, (m + 7) * k, (b + 12) * k), 0, 360, fill=(245, 154, 144, 255))
        elif mood == "ouch":
            pts = [(a + (c - a) * i / 24, (b + e) / 2 + 2.6 * math.sin(i / 24 * math.pi * 4)) for i in range(25)]
            d.line([(x * k, y * k) for x, y in pts], fill=ink, width=3 * k, joint="curve")
        else:
            d.arc((a * k, b * k, c * k, (e + (e - b)) * k), 200, 340, fill=ink, width=3 * k)
    for (ox, oy), (ix, iy) in f["brows"] if mood != "laugh" else ():
        if mood in ("angry", "shout"):
            stroke((ox, oy - 5), (ix, iy + 9))
        elif mood == "wow":
            m, y = (ox + ix) / 2, min(oy, iy) - 5
            stroke((ox, y + 3), (m, y))
            stroke((m, y), (ix, y + 2))
        else:
            stroke((ox, oy), (ix, iy))
    if mood == "cry":
        for x, y in f["tears"]:
            drop, edge = (150, 210, 245, 255), (95, 170, 220, 255)
            d.polygon([(x * k, y * k), ((x - 5) * k, (y + 10) * k), ((x + 5) * k, (y + 10) * k)], fill=drop)
            d.ellipse(((x - 5) * k, (y + 5) * k, (x + 5) * k, (y + 15) * k), fill=drop, outline=edge, width=k)
    return big.resize(im.size, Image.LANCZOS)


EYES = {"rabbit": ((83, 138), (132.5, 138.5))}     # the middle of the eyes in the happy picture
APRON = {"rabbit": (171, 226, 112, 44)}       # top, bottom, middle and half the width
EAT_MOUTH = {"dog": (111, 126), "cat": (102, 124), "dino": (94, 122), "leopard": (104, 128)}


@lru_cache(None)
def no_berry(kind):
    """the eat picture without the strawberry: its place is filled from the plain colours around it"""
    a = np.asarray(load(f"pets/{kind}-eat"), np.float32).copy()
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    cx, cy = held(kind)
    yy, xx = np.mgrid[0:256, 0:256]
    near = np.hypot(xx - cx, (yy - cy) * .9) < 30
    red = (r > 150) & (g < 140) & (b < 130) & (r - g > 55)
    leaf_ = (g > b + (38 if kind == "dino" else 25)) & (g > r - 12) & (g < 195)
    m = Image.fromarray((((red | leaf_) & near & (a[..., 3] > 120)) * 255).astype(np.uint8))
    m = np.asarray(m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(13))) > 0
    m[: int(cy - 24)] = False                    # the mouth and the nose stay
    c, light = a[..., :3], a[..., :3].mean(-1)
    ok = ~m & (a[..., 3] > 250) & ~red & ~leaf_
    if kind != "panda":
        ok &= light > np.percentile(light[ok & near], 45) if (ok & near).any() else ok
    k = ok.astype(np.float32)

    def blur(v, rad):
        for ax in (0, 1, 0, 1):
            q = np.cumsum(np.pad(v, [(rad + 1, rad) if i == ax else (0, 0) for i in (0, 1)]), axis=ax)
            n = v.shape[ax]
            v = (np.take(q, range(2 * rad + 1, n + 2 * rad + 1), ax) - np.take(q, range(n), ax)) / (2 * rad + 1)
        return v
    out, todo = c.copy(), m.copy()
    for rad in (4, 8, 14, 24):
        kb = blur(k, rad)
        cb = np.stack([blur(c[..., i] * k, rad) for i in range(3)], -1)
        now = todo & (kb > .12)
        out[now] = cb[now] / kb[now][:, None]
        todo &= ~now
    if kind == "panda":
        out[m] = np.where((yy < 146)[..., None], (252, 249, 239), (78, 72, 73))[m]
    s = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32)[..., None] / 255
    a[..., :3] = out * s + c * (1 - s)
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")
    if kind in EAT_MOUTH:                        # the open mouth was cut by the strawberry: a small smile instead
        x, y = EAT_MOUTH[kind]
        big = im.resize((1024, 1024), Image.LANCZOS)
        d = ImageDraw.Draw(big)
        d.ellipse(((x - 11) * 4, (y - 3) * 4, (x + 11) * 4, (y + 13) * 4), fill=FACES[kind]["skin"] + (255,))
        for q in (-1, 1):
            d.arc(((x + q * 5 - 5) * 4, (y - 6) * 4, (x + q * 5 + 5) * 4, (y + 4) * 4), 20, 160, fill=(110, 78, 62, 255), width=8)
        im = big.resize((256, 256), Image.LANCZOS)
    return im


@lru_cache(None)
def held(kind):
    """where the strawberry is in the eat picture (256 px): anything drawn there is held instead"""
    a = np.asarray(load(f"pets/{kind}-eat"), np.float32)
    m = (a[..., 3] > 200) & (a[..., 0] > 200) & (a[..., 1] < 125) & (a[..., 2] < 125)
    y, x = np.nonzero(m)
    return (float((x.min() + x.max()) / 2), float((y.min() + y.max()) / 2) - 4)


class Pet:
    """A friend in the picture. x, y is where its feet touch; size is the side of its square picture."""

    def __init__(s, A, kind, mood, x, y, size=220, flip=False, rot=0, clip=None, shadow=True, mult=None, op=1):
        s.A, s.kind, s.x, s.y, s.size, s.flip, s.rot = A, kind, x, y, size, flip, rot
        if shadow:
            A.soft(ell(x, y - size * .035, size * .33, size * .05), "#6b5a4e", .26, size * .022, clip=clip)
        A.pic(friend(kind, mood), x, y, w=size, flip=flip, rot=rot, anchor=(.5, .95), clip=clip, mult=mult, op=op)

    def p(s, sx, sy):
        """the place in the picture of a point of the 256 px sprite"""
        k = s.size / 256
        dx, dy, a = (sx - 128) * k * (-1 if s.flip else 1), (sy - 243.2) * k, math.radians(s.rot)
        return s.x + dx * math.cos(a) - dy * math.sin(a), s.y + dx * math.sin(a) + dy * math.cos(a)

    def on(s, sx, sy, k=1, rot=0):
        """a group at that point, in the size of the sprite, turned with the friend"""
        x, y = s.p(sx, sy)
        return s.A.at(x, y, s=s.size / 256 * k, rot=s.rot + rot, flip=s.flip)

    def hand(s, k=1, rot=0):
        return s.on(*held(s.kind), k=k, rot=rot)


# ---------- places ----------

def grown_up(A, kind, x, y, size=330, flip=False, c=BLUE):
    """The same friend as a grown-up: big, with glasses and an apron."""
    f = Pet(A, kind, "happy", x, y, size, flip=flip)
    (lx, ly), (rx, ry) = EYES[kind]
    with f.on(0, 0):
        # apron: straps, bib, the tie around the waist, the skirt with a pocket
        top, low, mid, half = APRON[kind]
        waist = top + 22
        for q in (-1, 1):
            A.line(curve((mid + q * 17, top + 3), (mid + q * 24, top - 5), (mid + q * 34, top - 10)), c[0], 6, op=1)
            A.line(curve((mid + q * 17, top + 3), (mid + q * 24, top - 5), (mid + q * 34, top - 10)), c[3], 1.2, op=.5)
        A.shape(f"M{mid - 20} {top} H{mid + 20} L{mid + 23} {waist + 2} H{mid - 23} Z", c, rim=5, w=1.8)
        A.shape(f"M{mid - 30} {waist} H{mid + 30} C{mid + half} {waist + 6} {mid + half + 2} {low - 10} {mid + half - 2} {low - 2} Q{mid} {low + 7} {mid - half + 2} {low - 2} C{mid - half - 2} {low - 10} {mid - half} {waist + 6} {mid - 30} {waist} Z", c, rim=7, w=1.8)
        A.line(curve((mid - half - 9, waist - 3), (mid, waist + 4), (mid + half + 9, waist - 3)), c[3], 3, op=.9)
        A.shape(rr(mid - 13, waist + 8, 26, 17, 4), CREAM, rim=3, w=1.3)
        A.flat(heart(mid, waist + 16, .36), "#ef8f96")
        for ex, ey in ((lx, ly), (rx, ry)):
            A.line(ell(ex, ey, 13.5), "#8a6350", 2.6, op=1)
        A.line(curve((lx + 13, ly - 3), ((lx + rx) / 2, ly - 7), (rx - 13, ry - 3)), "#8a6350", 2.4, op=1)
    return f


def place(A, name, ox=.5, scale=1.0, up=0):
    """one of the painted places behind the scene; ox 0..1 chooses the part"""
    im = load(f"places/{name}-wide")
    h = H * scale
    w = im.width * h / im.height
    A.pic(im, -(w - W) * ox, -up, h=h, anchor=(0, 0))


def room(A, wall="#fdf1dc", floor="#ecc9a0", y=400, skirt=True, pattern=None):
    b = hx(wall)
    A.fill(rr(-40, -40, W + 80, y + 40), b, mix(b, "#8a6a55", .18), mix(b, "#ffffff", .6), rim=60, k=.35)
    if pattern:
        col = mix(b, pattern, .35)
        for j, yy in enumerate(range(40, int(y) - 30, 62)):
            for xx in range(30 + (j % 2) * 40, W + 40, 80):
                A.flat(heart(xx, yy, .55), col, .8)
    f = hx(floor)
    A.fill(rr(-40, y, W + 80, H - y + 60), f, mix(f, "#8a5a3c", .25), mix(f, "#ffffff", .5), rim=30, k=.4, hi=(.5, .1))
    ln = mix(f, "#8a5a3c", .3)
    n, yy, k = 0, y, 26
    while yy < H:
        A.line(seg((0, yy), (W, yy + 1)), ln, 1.6, op=.5)
        for xx in range((n * 137) % 220 - 60, W, 260):
            A.line(seg((xx, yy), (xx - 6, min(H, yy + k))), ln, 1.4, op=.45)
        yy += k
        k *= 1.35
        n += 1
    if skirt:
        A.fill(rr(-20, y - 22, W + 40, 22), "#fffaf2", "#e2cdb8", rim=6)
        A.line(seg((0, y), (W, y)), "#b8957a", 2)
        A.line(seg((0, y - 22), (W, y - 22)), "#d9c0a8", 1.6)


def tiles(A, wall="#dff1f2", floor="#bcd9e0", y=400):
    """a bathroom or a kitchen"""
    room(A, wall, floor, y, skirt=False)
    ln = mix(wall, "#5f93a3", .3)
    for x in range(0, W, 64):
        A.line(seg((x, 0), (x, y)), ln, 1.4, op=.5)
    for yy in range(16, y, 64):
        A.line(seg((0, yy), (W, yy)), ln, 1.4, op=.5)
    A.line(seg((0, y), (W, y)), mix(floor, "#4d6f7a", .5), 2.4)


def window(A, x, y, w=150, h=130, kind="day", frame=WOOD):
    """x, y is the middle; kind day, night, rain, dusk or cloud"""
    top, low = {"day": ("#bfe0f7", "#eef8ff"), "night": ("#2c3563", "#4c5388"), "rain": ("#a9bccb", "#d3dee6"),
                "dusk": ("#e9b9a6", "#fbe0b8"), "cloud": ("#b9c6d2", "#e2e9ee")}[kind]
    A.shape(rr(x - w / 2 - 9, y - h / 2 - 9, w + 18, h + 18, 9), frame, rim=8)
    box = rr(x - w / 2, y - h / 2, w, h, 4)
    c = A.region(box)
    n = 10
    for i in range(n):
        A.flat(rr(x - w / 2 - 2, y - h / 2 + h * i / n, w + 4, h / n + 1.5), mix(top, low, i / (n - 1)), clip=c)
    if kind == "night":
        A.soft(ell(x + w * .2, y - h * .15, 26), "#fff3b0", .35, 9, clip=c)
        A.flat(ell(x + w * .2, y - h * .15, 17), "#fff0b5", clip=c)
        A.flat(ell(x + w * .2 + 9, y - h * .15 - 5, 14), mix(top, low, .3), clip=c)
        for a, b in ((-.3, -.25), (-.15, .15), (.35, .25), (-.38, .3)):
            A.flat(star(x + w * a, y + h * b, 4.5), "#fff3c4", clip=c)
    if kind == "day":
        for a, b, r in ((-.2, -.1, 14), (-.08, -.16, 18), (.06, -.1, 13)):
            A.soft(ell(x + w * a, y + h * b, r, r * .8), "#ffffff", .9, 2.5, clip=c)
        A.fill(f"M{x - w / 2 - 10} {y + h * .34} Q{x - w * .1} {y + h * .1} {x + w / 2 + 10} {y + h * .3} V{y + h} H{x - w / 2 - 10}Z", "#bfe0a8", clip=c)
    if kind == "rain":
        for i in range(16):
            xx, yy = x - w / 2 + (i * 53) % w, y - h / 2 + (i * 37) % h
            A.line(seg((xx, yy), (xx - 4, yy + 15)), "#f4fbff", 2, op=.8, clip=c)
    A.line(seg((x, y - h / 2), (x, y + h / 2)), frame[0], 6)
    A.line(seg((x - w / 2, y), (x + w / 2, y)), frame[0], 6)
    A.line(box, frame[3], 1.8)


def rug(A, x, y, rx=250, ry=52, c=PINK):
    A.soft(ell(x, y + 5, rx, ry), "#7a5a48", .22, 5)
    A.shape(ell(x, y, rx, ry), c, rim=20)
    A.line(ell(x, y, rx - 20, ry - 9), "#ffffff", 3, op=.7)


def cloud(A, x, y, s=1, col="#ffffff", shade="#d5e0ec"):
    with A.at(x, y, s=s):
        ps = [ell(-34, 4, 34, 26), ell(6, -14, 42, 36), ell(44, 6, 32, 24), ell(4, 14, 66, 20)]
        m = np.zeros((NH, NW), np.float32)
        for p in ps:
            m = np.maximum(m, A.region(p))
        m = A._blur(m, 2 * s)
        yy = np.mgrid[0:NH, 0:NW][0].astype(np.float32) / S
        A._put((0, 0, NW, NH), np.clip((m - .3) * 2, 0, 1), hx(col) + (hx(shade) - hx(col)) * np.clip((yy - y) / (34 * s) + .1, 0, 1)[..., None])


def sun(A, x, y, r=40):
    A.soft(ell(x, y, r * 1.6), "#fff2b8", .7, r * .4)
    for i in range(12):
        a = i * math.pi / 6
        A.line(seg((x + math.cos(a) * r * 1.25, y + math.sin(a) * r * 1.25), (x + math.cos(a) * r * 1.6, y + math.sin(a) * r * 1.6)), "#f3bd4f", 6)
    A.shape(ell(x, y, r), YELLOW, rim=r * .4)


def furn(A, name, x, y, w=None, h=None, **kw):
    A.pic(f"furniture/{name}", x, y, w=w, h=h, **kw)


def tree(A, x, y, h=300, flip=False):
    A.soft(ell(x, y, h * .3, h * .04), "#5f6b4a", .3, 6)
    furn(A, "tree", x, y + h * .03, h=h, flip=flip)


# ---------- signs of what is happening ----------

def q_mark(A, x, y, s=1, col="#e9837f"):
    with A.at(x, y, s=s):
        for c, w in (("#ffffff", 17), (col, 9.5)):
            A.line(curve((-13, -16), (-6, -30), (9, -29), (13, -15), (2, -3), (0, 9)), c, w, op=1)
            A.flat(ell(0, 26, w * .62), c)


def bang(A, x, y, s=1, col="#f0a04b"):
    with A.at(x, y, s=s):
        for c, g in (("#ffffff", 4), (col, 0)):
            A.flat(soften([(-8 - g, -30 - g), (8 + g, -30 - g), (4 + g, 10 + g), (-4 - g, 10 + g)], 5), c)
            A.flat(ell(0, 24, 6.5 + g), c)


def note(A, x, y, s=1, col="#8d7fd0", two=False):
    with A.at(x, y, s=s):
        A.line(seg((8, 0), (8, -34)), col, 4.5, op=1)
        A.flat(ell(0, 0, 10, 7.5, -18), col)
        if two:
            A.line(seg((34, -6), (34, -40)), col, 4.5, op=1)
            A.flat(ell(26, -6, 10, 7.5, -18), col)
            A.line(seg((8, -34), (34, -40)), col, 8, op=1)
        else:
            A.line(curve((8, -34), (18, -26), (20, -14)), col, 4.5, op=1)


def sparkle(A, x, y, s=1, col="#f8cf5c"):
    A.flat(tf("M0 -16 C2 -4 4 -2 16 0 C4 2 2 4 0 16 C-2 4 -4 2 -16 0 C-4 -2 -2 -4 0 -16Z", x, y, s), col)


def zzz(A, x, y, s=1, col="#8d7fd0"):
    for i, (dx, dy, k) in enumerate(((0, 0, .7), (24, -28, 1), (56, -62, 1.35))):
        with A.at(x + dx * s, y + dy * s, s=s * k):
            A.line(seg((-9, -10), (9, -10), (-9, 10), (9, 10)), "#ffffff", 9, op=.9)
            A.line(seg((-9, -10), (9, -10), (-9, 10), (9, 10)), col, 5, op=1)


def moves(A, pts, col="#a08c7c", w=4):
    """little lines beside something that moves: (x0, y0, x1, y1)"""
    for a, b, c, d in pts:
        A.line(seg((a, b), (c, d)), col, w, taper=True, op=.75)


def arrow(A, *pts, col="#e8923f", w=6):
    """a curved line with a head at its last point"""
    p = curve(*pts)[0][0]
    A.line([(p, False)], col, w, op=1)
    a = math.degrees(math.atan2(*(p[-1] - p[-6])[::-1]))
    A.flat(tf(poly((w * 2.4, 0), (-w * .6, -w * 1.8), (-w * .6, w * 1.8)), *p[-1], rot=a), col)


def bubble(A, x, y, w, h, tx, ty, thought=False):
    """a speech bubble around x, y pointing to tx, ty; draw what is said after it"""
    body = ell(x, y, w / 2, h / 2)
    if thought:
        for t, r in ((.28, 13), (.62, 8.5), (.9, 5)):
            ax, ay = x + (tx - x) * .45, y + h * .42
            A.shape(ell(ax + (tx - ax) * t, ay + (ty - ay) * t, r), WHITE, rim=4, w=2.4)
        A.shape(body, WHITE, rim=8, w=3)
        return
    a = math.atan2(ty - y, tx - x)
    p = [(x + math.cos(a + d) * w * .38, y + math.sin(a + d) * h * .38) for d in (-.3, .3)]
    A.shape(poly(p[0], (tx, ty), p[1]), WHITE, rim=4, w=3)
    A.shape(body, WHITE, rim=8, w=3)
    A.flat(ell(x, y, w / 2 - 4, h / 2 - 4), "#fffdf9")


# ---------- things ----------

def table(A, x, y, w=330, h=130, c=WOOD, top=26, deep=0):
    """x is the middle, y the floor under the front legs. deep: how much of its top is seen from above"""
    A.soft(ell(x, y, w * .5, 12), "#6b4a3a", .28, 7)
    for sx in (-1, 1):
        A.shape(rr(x + sx * (w / 2 - 34) - 10, y - h + 10, 20, h - 10, 6), c, rim=8)
    if deep:
        A.shape(soften([(x - w / 2 + deep * .55, y - h - deep), (x + w / 2 - deep * .55, y - h - deep), (x + w / 2, y - h + 8), (x - w / 2, y - h + 8)], 12), (c[2], c[0], "#fdeedb", c[3]), rim=20)
    A.shape(rr(x - w / 2, y - h - top / 2, w, top + 4, 12), c, rim=9)
    A.line(seg((x - w / 2 + 16, y - h - 3), (x + w / 2 - 40, y - h - 3)), c[2], 3, taper=True, op=.7)


def plate(A, x, y, rx=56, c=WHITE):
    A.soft(ell(x, y + 5, rx, rx * .24), "#6b4a3a", .3, 4)
    A.shape(ell(x, y, rx, rx * .26), c, rim=8, w=2.2)
    A.line(ell(x, y - 1, rx * .72, rx * .15), "#cfc2bb", 1.6, op=.8)


def leaf(A, x, y, L=40, w=16, rot=0, c=GREEN):
    with A.at(x, y, rot=rot):
        A.shape(f"M0 0 C{-w} {-L * .3} {-w * .8} {-L * .8} 0 {-L} C{w * .8} {-L * .8} {w} {-L * .3} 0 0Z", c, rim=w * .4, w=2)
        A.line(seg((0, -3), (0, -L * .8)), c[1], 1.8, taper=True)


def tuft(A, x, y, s=1, c="#8fc07f"):
    for dx, a in ((-7, -18), (0, 0), (7, 18)):
        A.line(curve((x + dx * s * .4, y), (x + dx * s * .8, y - 9 * s), (x + dx * s * 1.5, y - 17 * s)), c, 3.2 * s, taper=True)


def drops(A, pts, col="#8ecbee"):
    for x, y, s in pts:
        A.shape(tf("M0 -12 C5 -4 9 1 8 6 C7 13 -7 13 -8 6 C-9 1 -5 -4 0 -12Z", x, y, s), (col, "#5fa6d6", "#e6f6ff", "#5a96c2"), rim=4, w=1.8)


# ---------- bigger things several stories use ----------

def above(A, y):
    """a clip: only what is above y (somebody behind a table or in bed)"""
    return A.region(rr(-50, -50, W + 100, y + 50))


def door(A, x, y, w=190, h=330, c=MINT, frame=WOOD, inside=None, open_=False):
    """x is the middle, y the floor. open_: the doorway, inside(clip) paints what is behind it"""
    A.shape(rr(x - w / 2 - 16, y - h - 16, w + 32, h + 16, 8), frame, rim=9)
    box = rr(x - w / 2, y - h, w, h, 3)
    if open_:
        m = A.region(box)
        inside(m)
        A.line(box, frame[3], 2)
        lx = x + w / 2
        A.shape(poly((lx, y - h), (lx + 64, y - h - 14), (lx + 64, y + 26), (lx, y)), c, rim=12)
        A.shape(ell(lx + 50, y - h * .46, 7), YELLOW, rim=3, w=1.8)
        return m
    A.shape(box, c, rim=16)
    for a, b in ((.08, .36), (.52, .4)):
        A.shape(rr(x - w * .34, y - h * (1 - a), w * .68, h * b, 10), (c[0], c[2], c[1], c[1]), rim=6, w=1.8)
    A.shape(ell(x + w * .4, y - h * .46, 10), YELLOW, rim=4, w=2)


def curtain(A, x, y, w, h, c=LILAC, dots="#fffdf4"):
    """x is the left side, y the top"""
    n = max(3, round(w / 42))
    d = f"M{x} {y} H{x + w} L{x + w + 4} {y + h}"
    for i in range(n):
        x1 = x + w - w * (i + 1) / n
        d += f" Q{x1 + w / n / 2} {y + h + 12} {x1} {y + h}"
    A.shape(d + "Z", c, rim=16)
    m = A.region(d + "Z")
    for i in range(n * 2 - 1):
        xx = x + w * (i + 1) / (2 * n)
        A.line(curve((xx, y + 6), (xx + 3 * (-1) ** i, y + h * .5), (xx, y + h)), c[1] if i % 2 else c[2], 5, op=.55, clip=m)
    for i in range(int(w * h / 5200)):
        xx, yy = x + (i * 61 + 24) % w, y + 30 + (i * 97) % (h - 40)
        A.flat(star(xx, yy, 8), dots, .85, clip=m)


def rail(A, x0, x1, y):
    A.shape(rr(x0, y - 5, x1 - x0, 10, 5), WOOD, rim=4, w=2)
    for x in (x0, x1):
        A.shape(ell(x, y, 10), YELLOW, rim=4, w=2)


def gift(A, x, y, s=1, c=PINK, r=YELLOW, open_=False):
    with A.at(x, y, s=s):
        A.shape(rr(-46, -70, 92, 70, 6), c, rim=12)
        A.fill(rr(-9, -70, 18, 70), r[0], r[1], r[2], rim=5)
        if open_:
            A.shape(ell(0, -70, 45, 8), (c[1], c[3], c[1], c[3]), rim=5, w=2)
            with A.at(78, -4, rot=24):
                A.shape(rr(-52, -20, 104, 20, 6), c, rim=8)
                A.fill(rr(-9, -20, 18, 20), r[0], r[1], r[2], rim=4)
        else:
            A.shape(rr(-52, -86, 104, 22, 6), c, rim=8)
            A.fill(rr(-9, -86, 18, 22), r[0], r[1], r[2], rim=5)
            for q in (-1, 1):
                A.shape(tf("M0 0 C8 -30 42 -34 38 -12 C36 2 14 4 0 0Z", 0, -88, sx=q), r, rim=6, w=2)
            A.shape(ell(0, -89, 8), r, rim=4, w=2)


def straw_hat(A, x, y, s=1, rot=0, band=PINK, up=False):
    """x, y is the middle of the brim. up: hanging upside down, open to the sky"""
    st_ = ("#f6d99a", "#d9ae62", "#fff0c9", "#a27c3e")
    with A.at(x, y, s=s, rot=rot):
        if up:
            A.shape("M-44 0 C-44 58 -30 66 0 66 C30 66 44 58 44 0Z", st_, rim=14)
            m = A.region("M-44 0 C-44 58 -30 66 0 66 C30 66 44 58 44 0Z")
            A.fill("M-46 6 Q0 30 46 6 V24 Q0 48 -46 24Z", band[0], band[1], band[2], rim=5, clip=m)
            A.shape(ell(0, 0, 80, 15), st_, rim=8)
            A.shape(ell(0, -1, 44, 8), (st_[1], st_[3], st_[1], st_[3]), rim=5, w=2)
        else:
            A.shape(ell(0, 0, 80, 17), st_, rim=9)
            A.shape("M-44 0 C-46 -52 -30 -62 0 -62 C30 -62 46 -52 44 0 Q0 16 -44 0Z", st_, rim=14)
            m = A.region("M-44 0 C-46 -52 -30 -62 0 -62 C30 -62 46 -52 44 0 Q0 16 -44 0Z")
            A.fill("M-50 -20 Q0 0 50 -20 V2 Q0 22 -50 2Z", band[0], band[1], band[2], rim=5, clip=m)


def mirror(A, x, y, rx=105, ry=135, c=PINK):
    A.soft(ell(x + 6, y + 8, rx + 14, ry + 14), "#7a6a5a", .25, 8)
    A.shape(ell(x, y, rx + 16, ry + 16), c, rim=12)
    A.shape(ell(x, y, rx, ry), ("#dceff7", "#a9cfe0", "#f7fdff", "#7f9fae"), rim=20, w=2)
    return A.region(ell(x, y, rx - 1, ry - 1))


def shine(A, x, y, rx, ry, clip=None):
    for d, w in ((-.45, 12), (-.2, 6)):
        A.line(seg((x + rx * d, y - ry * .62), (x + rx * (d - .3), y - ry * .1)), "#ffffff", w, op=.55, clip=clip)


def towel(A, pts, c=BLUE):
    A.shape(pts, c, rim=12)


def torch(A, x, y, s=1, rot=0, on=True):
    """points to the right"""
    with A.at(x, y, s=s, rot=rot):
        A.shape(rr(-52, -11, 60, 22, 7), RED, rim=7)
        A.shape(poly((6, -12), (26, -20), (26, 20), (6, 12)), YELLOW, rim=5)
        A.shape(ell(27, 0, 6, 20), ("#fff8cf", "#f6d878", "#ffffff", "#b38b3e") if on else GREY, rim=4, w=2)
        A.shape(rr(-30, -15, 14, 7, 3), WHITE, rim=2, w=1.6)


def bed(A, x, y, w=430, c=WOOD):
    """a bed from the side: x its left end, y the floor. Returns the top of the mattress"""
    A.soft(ell(x + w / 2, y, w * .52, 12), "#4a3a4a", .3, 7)
    A.shape(rr(x + 6, y - 78, w - 12, 48, 8), WHITE, rim=12)
    A.shape(rr(x, y - 44, w, 26, 8), c, rim=8)
    for q in (x + 10, x + w - 30):
        A.shape(rr(q, y - 24, 20, 24, 5), c, rim=6)
    A.shape(rr(x - 14, y - 178, 28, 178, 12), c, rim=10)
    A.shape(rr(x + w - 12, y - 112, 24, 112, 10), c, rim=10)
    return y - 78


def quilt(A, path, c=BLUE, mark="#fffdf4", what=star, rim=22):
    A.shape(path, c, rim=rim)
    m = A.region(path)
    p = np.vstack([q for q, _ in A.pts(path)])
    lo, up = p.min(0), p.max(0)
    for j, yy in enumerate(np.arange(lo[1] + 18, up[1], 40)):
        for xx in np.arange(lo[0] + 18 + (j % 2) * 30, up[0], 60):
            q = [(np.asarray(what(xx, yy, 9)[0][0]), True)]
            w = A._win(q, 2)
            if w:
                A._put(w, A._mask(q, w) * .85, hx(mark), m)


def in_bed(A, kind, mood, x, y, size=210, w=430, c=BLUE, up=0, what=star, mark="#fffdf4", wear=None):
    """somebody in bed: the head on the pillow, the rest under the quilt"""
    top = bed(A, x, y, w)
    A.shape(soften([(x + 18, top - 34), (x + 128, top - 46), (x + 138, top + 6), (x + 16, top + 6)], 18), CREAM, rim=10)
    fy = top + size * .33 - up
    p = Pet(A, kind, mood, x + 108, fy, size, shadow=False, clip=above(A, top + 24))
    if wear:
        wear(p)
    quilt(A, f"M{x + 44} {top - 6 - up * .2} C{x + 100} {top + 14} {x + 150} {top + 10} {x + 176} {top - 16} C{x + 250} {top - 34} {x + w - 90} {top - 30} {x + w - 22} {top - 12} Q{x + w - 8} {top + 30} {x + w - 16} {y - 26} H{x + 40} Q{x + 34} {top + 20} {x + 44} {top - 6 - up * .2}Z", c, mark, what)
    return p


def cast(A, kind, mood, x, y, size, long=.55, lean=.5, col="#3f4a3a", op=.42, flip=False):
    """the shadow a friend throws on the ground, down and to the side from its feet"""
    im = friend(kind, mood)
    a = im.split()[3]
    if mood == "jump":                          # without the little stars around it
        a = a.filter(ImageFilter.MinFilter(15)).filter(ImageFilter.MaxFilter(15))
    if flip:
        a = a.transpose(Image.FLIP_LEFT_RIGHT)
    a = a.crop((0, 0, 256, 243)).transpose(Image.FLIP_TOP_BOTTOM)
    k = size / 256 * S
    w, h = round(256 * k), round(243 * k * long)
    a = a.resize((w, h), Image.LANCZOS)
    pad = int(h * abs(lean)) + 2
    big = Image.new("L", (w + 2 * pad, h))
    big.paste(a, (pad, 0))
    big = big.transform(big.size, Image.AFFINE, (1, -lean, 0, 0, 1, 0), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
    im = Image.new("RGBA", big.size, tuple(int(v * 255) for v in hx(col)) + (0,))
    im.putalpha(big)
    A.pic(im, x, y, w=big.width / S, anchor=(.5, 0), op=op)


def apple(A, x, y, r=30, bite=False):
    with A.at(x, y, s=r / 30):
        d = "M0 -20 C-10 -30 -33 -27 -32 -2 C-31 20 -14 32 0 26 C14 32 31 20 32 -2 C33 -27 10 -30 0 -20Z"
        A.shape(d, RED, rim=12)
        if bite:
            m = A.region(d)
            A.flat(ell(30, -6, 17), "#fff3d6", clip=m)
            A.line(ell(30, -6, 17), "#d8b98a", 2.4, clip=m)
        A.line(curve((0, -20), (2, -30), (7, -37)), BARK[1], 4.5)
        leaf(A, 5, -30, 22, 9, 62)


def path_ground(A, pts, c=SAND):
    """a walking path over the grass"""
    A.fill(pts, c[0], c[1], c[2], rim=16, k=.5)


def house(A, x, y, s=1, wall=CREAM, roof=RED, lit=False):
    with A.at(x, y, s=s):
        A.shape(rr(-70, -100, 140, 100, 4), wall, rim=14)
        A.shape(soften([(-92, -94), (0, -172), (92, -94)], 8), roof, rim=12)
        A.shape(rr(-18, -58, 36, 58, 6), WOOD, rim=7)
        for q in (-46, 46):
            A.shape(rr(q - 14, -72, 28, 28, 4), YELLOW if lit else SKY, rim=5, w=2)


def scissors(A, x, y, s=1, rot=0):
    with A.at(x, y, s=s, rot=rot):
        for q in (-1, 1):
            with A.at(0, 0, rot=q * 17):
                A.shape(poly((-6, 0), (6, 0), (2, -82), (-1, -82)), GREY, rim=4, w=2)
                A.line(ell(q * -4, 32, 14, 20), RED[3], 11, op=1)
                A.line(ell(q * -4, 32, 14, 20), RED[0], 7, op=1)
        A.shape(ell(0, 2, 5), YELLOW, rim=2, w=1.6)


STORIES = {}


def story(f):
    """register a story: a function that returns its four drawing functions, named after its id"""
    STORIES[f.__name__.replace("_", "-")] = f
    return f


def render(job):
    name, n = job
    try:
        A = Art()
        STORIES[name]()[n - 1](A)
        badge(A, n)
        return A.save(f"{name}-{n}")
    except Exception:
        import traceback
        return f"{name}-{n}: " + traceback.format_exc()[-600:]


def run():
    from multiprocessing import Pool
    jobs = []
    for a in sys.argv[1:] or list(STORIES):
        name, _, n = a.partition(":")
        jobs += [(name, int(n))] if n else [(name, i) for i in (1, 2, 3, 4)]
    os.makedirs(OUT, exist_ok=True)
    with Pool(4) as p:
        for r in p.imap(render, jobs, chunksize=1):
            print(r)
