"""The nine middle stories added on 2026-12-28. See paint.py for how to run it."""
from kit import *


# ---------- 第一天上學 ----------

def bag_behind(A, x, y, size, c=RED, flip=False):
    """a school bag on the back of a friend; draw it first"""
    k = size / 256
    with A.at(x + (-1 if flip else 1) * 44 * k, y - 78 * k, s=k):
        A.shape(rr(-44, -44, 88, 92, 22), c, rim=16)
        A.shape(rr(-20, 8, 58, 32, 10), c, rim=8)


def blackboard(A, x, y, w=300, h=150):
    A.shape(rr(x - w / 2 - 10, y - 10, w + 20, h + 20, 8), WOOD, rim=8)
    A.shape(rr(x - w / 2, y, w, h, 4), ("#6fa287", "#4f7f68", "#8fbca3", "#466f5b"), rim=16)
    with A.at(x, y + h / 2):
        A.line(ell(-84, 0, 26), "#fdf6dc", 5, op=.9)
        for i in range(8):
            a = i * math.pi / 4
            A.line(seg((-84 + math.cos(a) * 34, math.sin(a) * 34), (-84 + math.cos(a) * 46, math.sin(a) * 46)), "#fdf6dc", 5, op=.9)
        A.line(heart(4, 4, 2), "#f9c4cf", 5, op=.9)
        A.line("M62 30 V-6 L92 -34 L122 -6 V30Z", "#cfe6f7", 5, op=.9)


@story
def school():
    BAG, SIZE = BLUE, 290

    def hall(A, m=None):
        room(A, "#e7f2dd", "#e3c9a4", pattern="#a9cf8f")

        def inside(m):
            A.flat(rr(380, 60, 330, 430), "#fdeccb", clip=m)
            A.flat(rr(380, 420, 330, 80), "#e2b583", clip=m)
            A.fill(rr(560, 130, 130, 110, 4), "#6fa287", "#4f7f68", "#8fbca3", clip=m)
            A.line(heart(620, 184, 2), "#f9c4cf", 5, clip=m)
            A.pic("furniture/shelf", 470, 440, h=170, clip=m)
        door(A, 540, 490, 260, 390, YELLOW, inside=inside, open_=True)
        A.shape(rr(250, 110, 110, 80, 8), CREAM, rim=8)
        furn(A, "sun", 305, 184, h=66)

    def kid(A, mood, x, y, flip=False, size=SIZE):
        bag_behind(A, x, y, size, BAG, flip)
        p = Pet(A, "rabbit", mood, x, y, size, flip)
        return p

    def one(A):
        hall(A)
        kid(A, "worry", 190, 570)
        for x, y, s in ((74, 300, .9), (300, 330, .9)):
            drops(A, [(x, y, s)], "#a9d8f0")

    def two(A):
        hall(A)
        Pet(A, "leopard", "jump", 520, 535, 330)
        moves(A, [(348, 330, 330, 306), (338, 362, 312, 350), (352, 300, 346, 272)], "#e8923f", 6)
        kid(A, "wow", 160, 575)

    def three(A):
        room(A, "#fdeccb", "#e2b583", pattern="#f3c57a")
        blackboard(A, 470, 40, 330, 150)
        rug(A, 520, 520, 270, 62, MINT)
        furn(A, "blocks", 420, 500, h=130)
        furn(A, "train", 590, 560, w=190)
        furn(A, "ball", 700, 470, h=100)
        furn(A, "teddy", 560, 455, h=130)
        Pet(A, "leopard", "happy", 110, 500, 240)
        kid(A, "happy", 270, 580)
        A.flat(heart(330, 270, 1.4), "#ee8f9a")

    def four(A):
        place(A, "yard", .2)
        A.shape(rr(330, 130, 470, 300, 6), CREAM, rim=26)
        A.shape(soften([(300, 150), (340, 80), (820, 80), (820, 150)], 10), RED, rim=16)
        for x in (376, 476, 690):
            A.shape(rr(x, 190, 70, 76, 6), SKY, rim=9)
        A.shape(rr(570, 300, 100, 130, 8), YELLOW, rim=12)
        A.shape(ell(620, 116, 34), WHITE, rim=8)
        A.line(seg((620, 94), (620, 116), (636, 126)), INK, 5, op=1)
        path_ground(A, "M-20 440 H820 V620 H-20Z")
        kid(A, "jump", 200, 570)
        Pet(A, "leopard", "jump", 560, 570, 290)
        bubble(A, 190, 160, 210, 130, 205, 300)
        with A.at(190, 160):
            A.shape(rr(-62, -22, 124, 54, 4), CREAM, rim=10)
            A.shape(soften([(-74, -16), (-60, -44), (60, -44), (74, -16)], 6), RED, rim=7)
            A.shape(rr(-12, 0, 24, 32, 4), YELLOW, rim=5, w=2)
            for q in (-44, 28):
                A.shape(rr(q, -8, 18, 18, 3), SKY, rim=4, w=2)
            A.shape(ell(0, -31, 11), WHITE, rim=3, w=1.8)
            A.line(seg((0, -38), (0, -31), (5, -28)), INK, 2.4, op=1)
        A.flat(heart(388, 330, 1.7), "#ee8f9a")
    return one, two, three, four


# ---------- 帽子變成鳥窩 ----------

def bird(A, x, y, s=1, flip=False, baby=False):
    c = BLUE
    if baby:
        c = ("#fbe08f", "#e6b957", "#fff6d2", "#a98040")
        with A.at(x, y, s=s):
            A.line(curve((-6, -66), (-10, -80), (-2, -84)), c[3], 3)
            A.line(curve((2, -66), (4, -82), (12, -84)), c[3], 3)
            A.shape(ell(0, -30, 40, 38), c, rim=16)
            for q in (-1, 1):
                A.flat(ell(q * 15, -38, 5, 5.8), "#46322a")
                A.flat(ell(q * 15 + 1.6, -40, 1.9), "#ffffff")
                A.soft(ell(q * 25, -28, 7, 5), "#f79c8c", .7, 2)
            A.shape("M-12 -30 L0 -38 L12 -30 L0 -12Z", ORANGE, rim=4, w=2)
            A.line(seg((-10, -29), (10, -29)), ORANGE[3], 2)
        return
    with A.at(x, y, s=s, flip=flip):
        A.shape("M-46 -20 L-86 -34 L-76 -10Z", c, rim=7)
        for q in (-8, 10):
            A.line(seg((q, 0), (q, 14)), ORANGE[3], 4)
        A.shape(ell(0, -30, 46, 40), c, rim=16)
        A.fill(ell(8, -16, 26, 20), "#f4faff", rim=6)
        A.shape("M-34 -34 C-20 -54 14 -44 10 -22 C-4 -8 -30 -14 -34 -34Z", (c[1], None, c[0], c[3]), rim=8, w=2)
        A.flat(ell(18, -42, 5.4, 6.2), "#46322a")
        A.flat(ell(20, -44, 2), "#ffffff")
        A.soft(ell(24, -28, 8, 6), "#f79c8c", .7, 2)
        A.shape("M38 -42 L62 -34 L38 -26Z", ORANGE, rim=4, w=2)


@story
def pic_nest():
    BAND = RED

    def garden(A, trunk=690):
        place(A, "yard", .4)
        A.soft(ell(trunk, 500, 130, 18), "#5f6b4a", .35, 8)
        A.shape(f"M{trunk - 20} 230 C{trunk - 110} 236 {trunk - 210} 226 {trunk - 330} 246 C{trunk - 210} 256 {trunk - 100} 268 {trunk - 20} 290Z", BARK, rim=9)
        A.shape(f"M{trunk - 44} 505 C{trunk - 30} 380 {trunk - 34} 250 {trunk - 50} 120 H{trunk + 60} C{trunk + 40} 250 {trunk + 36} 380 {trunk + 54} 505 Q{trunk} 520 {trunk - 44} 505Z", BARK, rim=20)
        for x, y, r in ((trunk - 150, 70, 100), (trunk + 10, 20, 130), (trunk + 130, 90, 100), (trunk - 30, 110, 90)):
            A.shape(ell(x, y, r, r * .8), GREEN, rim=30, w=2.6)
        A.fill(ell(trunk - 10, 60, 130, 80), GREEN[0], GREEN[0], GREEN[2], rim=10)
        for x, y, q in ((trunk - 300, 240, -50), (trunk - 250, 252, 160), (trunk - 90, 262, 170)):
            leaf(A, x, y, 38, 14, q)

    def hat(A, x=440, y=262, s=1.15):
        A.line(curve((x - 60 * s, y), (x - 30 * s, y - 30), (x + 5, y - 32), (x + 34 * s, y - 28), (x + 60 * s, y)), BAND[3], 4)
        straw_hat(A, x, y + 2, s, up=True, band=BAND)

    def twigs(A, x, y, s=1):
        for i in range(17):
            a = (i * 37) % 160 - 80
            xx = x + ((i * 23) % 88 - 44) * s
            A.line(curve((xx - 24 * s, y + (i % 4) * 4 - 6), (xx, y - 12 + (i % 3) * 5), (xx + 24 * s, y - 4 + a * .06)), (BARK[1], BARK[0], WOOD[0])[i % 3], 5 * s, taper=True, op=1)

    def one(A):
        garden(A)
        hat(A)
        Pet(A, "panda", "happy", 150, 560, 300, flip=True)
        moves(A, [(268, 400, 318, 400), (276, 450, 336, 450), (268, 500, 318, 500)], w=5)

    def two(A):
        garden(A)
        hat(A)
        twigs(A, 440, 256, 1.45)
        bird(A, 436, 254, 1.05)
        with A.at(502, 214, rot=-14):
            A.line(curve((-26, 4), (0, -4), (34, 2)), BARK[1], 6)
        sparkle(A, 300, 170, 1.1)

    def three(A):
        garden(A)
        hat(A)
        twigs(A, 440, 256, 1.45)
        bird(A, 436, 254, 1.05)
        Pet(A, "panda", "happy", 210, 565, 330)
        for x, y, s in ((300, 200, 1.5), (250, 160, 1)):
            A.flat(heart(x, y, s), "#ee8f9a")

    def four(A):
        place(A, "yard", .4)
        A.shape("M820 150 C640 180 380 170 -20 206 C380 214 640 238 820 250Z", BARK, rim=14)
        for x, y, q in ((90, 196, -30), (150, 208, 160), (690, 160, -20), (740, 236, 165), (640, 236, 200)):
            leaf(A, x, y, 62, 24, q)
        A.line(curve((230, 330), (270, 200), (400, 180), (530, 200), (570, 330)), BAND[3], 7)
        for x, y, s in ((292, 318, 1.5), (508, 318, 1.5), (400, 312, 1.65)):
            bird(A, x, y, s, baby=True)
        straw_hat(A, 400, 340, 2.7, up=True, band=BAND)
        twigs(A, 400, 344, 2.4)
        bird(A, 656, 168, 1.25, flip=True)
        note(A, 200, 130, 1.1, "#e9837f")
        note(A, 540, 110, 1, "#7fa9d6", True)
    return one, two, three, four


# ---------- 曬棉被 ----------

QUILT = PINK


def pole(A, x0, x1, y, foot=540):
    for x in (x0, x1):
        A.shape(rr(x - 8, y - 20, 16, foot - y + 20, 6), WOOD, rim=6)
        A.soft(ell(x, foot, 30, 7), "#5f6b4a", .4, 5)
    A.shape(rr(x0 - 26, y - 8, x1 - x0 + 52, 16, 8), BARK, rim=6)


def hang(A, x0, x1, y, long, c=QUILT):
    d = f"M{x0} {y - 12} Q{(x0 + x1) / 2} {y - 18} {x1} {y - 12} L{x1 + 6} {y + long} Q{(x0 * .3 + x1 * .7)} {y + long + 14} {(x0 + x1) / 2} {y + long + 2} Q{(x0 * .7 + x1 * .3)} {y + long + 14} {x0 - 6} {y + long}Z"
    quilt(A, d, c, what=lambda a, b, r: heart(a, b, 1.1))
    A.line(seg((x0 - 4, y + long - 26), (x1 + 4, y + long - 26)), "#fffaf4", 7, op=.8, clip=A.region(d))


@story
def pic_quilt():
    def yard(A, grey=False):
        place(A, "yard", .3)

    def one(A):
        yard(A)
        sun(A, 665, 96, 52)
        pole(A, 180, 620, 230)
        hang(A, 214, 586, 230, 220)
        Pet(A, "bobo", "happy", 110, 580, 250)
        Pet(A, "rabbit", "jump", 690, 580, 250)

    def two(A):
        yard(A)
        A.soft(ell(400, 548, 270, 30), "#4f6b45", .5, 10)
        A.shape("M400 130 L640 555 H160Z", ("#8d5f72", "#6f4659", "#a87889", "#6f4659"), rim=40)
        A.soft(ell(400, 470, 130, 90), "#e6a9b8", .35, 30)
        Pet(A, "rabbit", "happy", 400, 556, 330)
        for q in (-1, 1):
            d = tf("M0 118 C-60 230 -200 430 -290 548 Q-246 566 -210 552 Q-180 566 -150 552 C-110 440 -40 260 0 166Z", 400, 0, sx=q)
            quilt(A, d, QUILT, what=lambda a, b, r: heart(a, b, 1.1))
        A.shape(rr(40, 116, 720, 16, 8), BARK, rim=6)
        for x in (60, 740):
            A.shape(rr(x - 8, 100, 16, 460, 6), WOOD, rim=6)
        sun(A, 690, 60, 30)

    def three(A):
        yard(A)
        A.dark("#a9b1c2")
        for x, y, s in ((170, 110, 1.9), (400, 80, 2.3), (640, 120, 2)):
            cloud(A, x, y, s, "#a3abbd", "#767e95")
        moves(A, [(40, 250, 180, 240), (560, 230, 740, 218), (30, 330, 130, 324), (660, 300, 780, 294)], "#e8eef5", 6)
        pole(A, 60, 250, 330)
        b = Pet(A, "bobo", "wow", 330, 580, 280)
        r = Pet(A, "rabbit", "wow", 640, 580, 270)
        quilt(A, "M330 440 C420 400 560 400 646 446 C668 466 668 520 640 540 C540 572 430 570 336 540 C312 520 312 464 330 440Z", QUILT, what=lambda a, b, r: heart(a, b, 1.1))
        for y in (478, 512):
            A.line(curve((326, y), (480, y + 20), (650, y)), QUILT[1], 5, op=.8)
        drops(A, [(110, 230, 1), (300, 210, 1), (520, 250, 1), (720, 230, 1)], "#c7e3f5")

    def four(A):
        room(A, "#c9c4ea", "#c49a86")
        window(A, 610, 160, 190, 160, "night")
        rug(A, 420, 560, 300, 34, LILAC)
        in_bed(A, "rabbit", "sleepy", 130, 545, 290, 560, QUILT, what=lambda a, b, r: heart(a, b, 1.1))
        A.dark("#a3a8d4", [(610, 160, 190), (240, 380, 230, .75)])
        zzz(A, 380, 260, 1.2)
        for x, y in ((470, 330), (560, 315), (640, 330)):
            A.line(curve((x, y), (x + 8, y - 14), (x, y - 28), (x + 8, y - 42)), "#ffd9a8", 5, taper=True, op=.8)
    return one, two, three, four


# ---------- 會動的貝殼 ----------

SHELL = ("#f6c9a8", "#dc9470", "#ffeadb", "#a9684a")


def conch(A, x, y, s=1, legs=False, eyes=False, flip=False):
    """a pointed shell, its opening to the right; x, y is under its middle"""
    with A.at(x, y, s=s, flip=flip):
        if legs:
            for i, (a, b, c, d) in enumerate(((38, -20, 60, 6), (54, -26, 84, 2), (66, -34, 104, -6), (20, -16, 34, 8))):
                p = [(a, b), ((a + c) / 2 + 8, min(b, d) - 16), (c, d)]
                A.line(curve(*p), RED[3], 12, op=1)
                A.line(curve(*p), RED[0], 8, op=1)
            for q, r in ((0, 1), (1, .8)):
                with A.at(100, -52 + q * 26, s=r):
                    A.shape("M-34 6 C-20 -14 4 -18 18 -10 L34 -24 C40 -8 30 8 14 12 L28 14 C16 26 -18 24 -34 6Z", RED, rim=7, w=2.2)
        if eyes:
            for q in (56, 78):
                A.line(curve((q - 4, -48), (q, -66), (q + 4, -80)), RED[3], 8, op=1)
                A.line(curve((q - 4, -48), (q, -66), (q + 4, -80)), RED[0], 5, op=1)
                A.shape(ell(q + 4, -84, 9.5), ("#46322a", "#2b1d18", "#6a4c3d", "#33241e"), rim=3, w=1.4)
                A.flat(ell(q + 7, -87, 3), "#ffffff")
        A.shape("M-118 -10 C-90 -50 -40 -92 16 -98 C62 -100 84 -66 78 -36 C72 -6 30 2 -10 0 C-50 0 -90 0 -118 -10Z", SHELL, rim=20)
        m = A.region("M-118 -10 C-90 -50 -40 -92 16 -98 C62 -100 84 -66 78 -36 C72 -6 30 2 -10 0 C-50 0 -90 0 -118 -10Z")
        for a, b in ((-84, -14), (-54, -22), (-20, -30), (16, -40)):
            A.line(curve((a - 8, -110), (a + 20, -60), (a, 10)), SHELL[1], 5, op=.75, clip=m)
        for a, b in ((-70, -26), (-40, -44), (-6, -56), (-32, -18), (2, -22), (-94, -14)):
            A.flat(ell(a, b, 5), "#fff6ee", .85, clip=m)
        A.shape(ell(56, -42, 22, 32, 16), ("#b5674e", "#8a4636", "#d08a70", "#8a4a38"), rim=8, w=2)


@story
def shell():
    def beach(A, ox=.3):
        place(A, "beach", ox)

    def one(A):
        beach(A)
        p = Pet(A, "leopard", "hold", 300, 560, 390)
        x, y = p.p(118, 190)
        conch(A, x + 14, y + 6, 1.25)
        for x, y, s in ((520, 330, 1.4), (120, 300, 1.1), (480, 420, 1)):
            sparkle(A, x, y, s)

    def two(A):
        beach(A, .6)
        Pet(A, "leopard", "wow", 160, 520, 270)
        conch(A, 480, 545, 2, legs=True)
        moves(A, [(735, 420, 765, 400), (742, 470, 778, 468), (560, 580, 580, 596), (640, 580, 664, 594)], "#c65653", 6)
        bang(A, 310, 250, 1.3)

    def three(A):
        beach(A, .3)
        Pet(A, "bobo", "happy", 660, 580, 290, flip=True)
        Pet(A, "leopard", "wow", 130, 575, 260)
        conch(A, 390, 572, 1.05, legs=True, eyes=True)
        bubble(A, 400, 170, 380, 220, 610, 340)
        with A.at(390, 226, s=1.25):
            A.shape("M-118 -10 C-90 -50 -40 -92 16 -98 C62 -100 84 -66 78 -36 C72 -6 30 2 -10 0 C-50 0 -90 0 -118 -10Z", ("#fdeadd", "#eec3aa", "#ffffff", SHELL[3]), rim=12)
            A.shape(ell(-4, -46, 42, 34), RED, rim=11)
            A.shape("M-46 -34 C-70 -34 -84 -20 -96 -14 C-76 -8 -56 -12 -38 -22Z", RED, rim=6, w=2)
            for q in (-1, 1):
                A.flat(ell(-4 + q * 15, -52, 5.4, 6.4), "#46322a")
                A.flat(ell(-2 + q * 15, -54, 2), "#ffffff")
                A.soft(ell(-4 + q * 27, -40, 7, 5), "#ffd0c4", .9, 1.5)
            A.line("M-14 -38 Q-4 -28 6 -38", "#7a302c", 3)
            for a in (46, 58, 68):
                A.line(curve((36, -30), (a, -34), (a + 14, -8)), RED[3], 7, op=1)

    def four(A):
        beach(A, .8)
        Pet(A, "leopard", "jump", 200, 560, 350)
        conch(A, 590, 520, 1.05, legs=True, eyes=True)
        for i in range(7):
            A.flat(ell(470 - i * 22, 540 + (i % 2) * 14, 4, 3), "#c79a5c", .8)
        moves(A, [(352, 300, 378, 276), (360, 334, 392, 322)], "#e8923f", 6)
        A.flat(heart(440, 270, 1.4), "#ee8f9a")
    return one, two, three, four


# ---------- 停電的晚上 ----------

def bird_shadow(A, x, y, s=1, col="#7b6a72", op=.85):
    """a flying bird made with two hands, looking to the right"""
    with A.at(x, y, s=s):
        d = [ell(0, 4, 50, 25, -8), ell(50, -14, 23, 21), "M66 -24 L98 -12 L66 -2Z", "M-36 -4 L-104 -14 L-88 6 L-108 24 L-34 20Z",
             "M-24 -4 C-46 -40 -58 -78 -46 -104 C-34 -98 -30 -90 -28 -82 C-26 -94 -20 -102 -10 -104 C-8 -94 -6 -88 -4 -80 C2 -90 8 -94 16 -92 C24 -60 26 -30 20 0Z"]
        m = np.zeros((NH, NW), np.float32)
        for q in d:
            m = np.maximum(m, A.region(q))
        m = m * (1 - A.region(ell(56, -18, 4.5)))
        A._put((0, 0, NW, NH), A._blur(m, 1.2) * op, hx(col))


@story
def blackout():
    def den(A):
        room(A, "#f6e4c6", "#d9ad82")
        furn(A, "sofa", 640, 480, w=330)
        A.shape(rr(396, 0, 6, 46), DARK, rim=2, w=1.4)
        A.shape("M352 90 C356 54 442 54 446 90Z", MINT, rim=9)

    def lamp(A):
        A.shape(ell(399, 98, 20, 18), ("#fff6c8", "#f8dd86", "#ffffff", "#c9a256"), rim=5, w=2)
        A.soft(ell(399, 110, 120), "#fff3b8", .5, 50)

    def one(A):
        den(A)
        A.shape(ell(399, 98, 18, 16), GREY, rim=5, w=2)
        Pet(A, "rabbit", "worry", 270, 560, 330)
        A.dark("#5a609a", [(270, 440, 230, .7)])
        for x, y in ((132, 300), (408, 330)):
            drops(A, [(x, y, 1)], "#a9d8f0")

    def beam(A, x, y, cx, cy, r):
        """the light of the torch at x, y on the wall around cx, cy"""
        d = math.atan2(cy - y, cx - x)
        nx, ny = -math.sin(d), math.cos(d)
        cone = A.region(poly((x + nx * 8, y + ny * 8), (cx + nx * r, cy + ny * r), (cx - nx * r, cy - ny * r), (x - nx * 8, y - ny * 8)), 5)
        disc = A.region(ell(cx, cy, r), 4)
        return cone, disc

    def lit(A, x, y, cx, cy, r, *more):
        cone, disc = beam(A, x, y, cx, cy, r)
        A.dark("#5a609a", [cone * .4, disc, *more])
        A._put((0, 0, NW, NH), disc * .35, hx("#fff3b8"))
        A._put((0, 0, NW, NH), cone * .16, hx("#fff3b8"))

    def two(A):
        den(A)
        Pet(A, "rabbit", "happy", 130, 575, 270)
        p = Pet(A, "bobo", "hold", 330, 575, 300)
        x, y = p.p(100, 168)
        lit(A, x + 50, y - 30, 600, 190, 140, (330, 470, 210, .85), (130, 480, 190, .8))
        torch(A, x + 16, y - 10, 1.2, -36)

    def three(A):
        den(A)
        Pet(A, "rabbit", "wow", 110, 580, 240)
        b = Pet(A, "bobo", "hold", 270, 585, 250)
        x, y = b.p(100, 168)
        Pet(A, "panda", "happy", 660, 590, 310, flip=True)
        lit(A, x + 50, y - 30, 560, 165, 158, (590, 480, 220, .85), (270, 480, 170, .8), (110, 480, 170, .8))
        bird_shadow(A, 560, 205, 1.25)
        torch(A, x + 14, y - 8, 1.05, -42)
        blk = ("#5b5453", "#3d3838", "#7d7472", "#2f2a2a")
        # both arms reach into the light, crossed at the wrists, the fingers spread like two wings
        dark = ("#4d4746", "#332e2f", "#6f6665", "#241f20")

        def hand(cx, cy, rot, side):
            with A.at(cx, cy, rot=rot):
                for a, k in ((-46, 40), (-16, 50), (14, 50), (42, 42)):
                    r = math.radians(a)
                    A.shape(limb([(math.sin(r) * 10, -math.cos(r) * 10), (math.sin(r) * k, -math.cos(r) * k)], 10.5, 9.5), dark, rim=5, w=2)
                r = math.radians(82 * side)
                A.shape(limb([(math.sin(r) * 8, -math.cos(r) * 8), (math.sin(r) * 36, -math.cos(r) * 36)], 10, 9), dark, rim=5, w=2)
                A.shape(ell(0, 0, 25, 24), dark, rim=8, w=2)
                A.fill(ell(0, 0, 21, 20), dark[0], dark[1], dark[2], rim=6)
                A.flat(ell(0, 3, 11, 9), "#a58f8c", .9)

        A.shape(limb([(592, 530), (524, 516), (474, 436)], 25, 20), blk, rim=9)
        A.shape(limb([(594, 508), (560, 480), (538, 424)], 25, 20), blk, rim=9)
        hand(466, 408, -30, 1)
        hand(532, 396, 26, -1)

    def four(A):
        den(A)
        lamp(A)
        r = Pet(A, "rabbit", "jump", 300, 565, 330)
        Pet(A, "panda", "happy", 560, 580, 260)
        bubble(A, 130, 180, 220, 150, 235, 330)
        with A.at(130, 186, s=.68):
            A.soft(ell(0, 0, 120, 80), "#fff0b0", .9, 14)
            bird_shadow(A, 0, 34, 1.05)
        torch(A, 700, 575, 1, -8, on=False)
    return one, two, three, four


# ---------- 跳水坑 ----------

def pool(A, x, y, rx, ry, splash=0):
    A.shape(ell(x, y, rx, ry), ("#a9d3ec", "#79b0d3", "#dff2fc", "#6a9dbd"), rim=ry * .6, w=2.4)
    A.line(curve((x - rx * .55, y - ry * .2), (x - rx * .1, y - ry * .42), (x + rx * .3, y - ry * .3)), "#ffffff", 5, taper=True, op=.8)


def boots(p, s=1.0, pts=((62, 220), (150, 224))):
    for i, q in enumerate(pts):
        with p.on(*q, k=s):
            p.A.shape("M-20 -36 H18 V-8 C32 -4 38 8 34 18 H-20 Q-26 18 -24 8Z", YELLOW, rim=9)
            p.A.line(seg((-20, -28), (18, -28)), "#fffdf4", 5)


@story
def puddle():
    def street(A, ox=.35):
        place(A, "yard", ox)
        path_ground(A, "M-20 440 C200 424 560 432 820 420 V620 H-20Z")

    def one(A):
        street(A)
        for x, y, a, b in ((180, 520, 130, 26), (460, 480, 110, 20), (640, 556, 150, 28), (380, 575, 70, 14)):
            pool(A, x, y, a, b)
        furn(A, "skybow", 420, 250, w=420, op=.85)
        cloud(A, 640, 90, 1.5)
        for i, (x, y) in enumerate(((110, 380), (690, 370))):
            Pet(A, ("dino", "cat")[i], "happy", x, y + 60, 210)

    def two(A):
        street(A)
        pool(A, 400, 540, 250, 46)
        p = Pet(A, "dino", "jump", 400, 540, 370, shadow=False)
        boots(p, 1.05, ((72, 220), (166, 222)))
        for q in (-1, 1):
            for x0, r, h, w in ((70, 50, 250, 22), (110, 110, 240, 26), (150, 150, 170, 24), (180, 150, 90, 20)):
                A.shape(tf(f"M0 0 C6 {-h * .55} {r * .5} {-h * .9} {r} {-h} C{r + 16} {-h + 4} {r + 14} {-h + 22} {r + 2} {-h + 24} C{r * .62} {-h * .76} {w + 8} {-h * .4} {w} 2Z", 400 + q * x0, 542, sx=q), ("#bfe3f6", "#86bfe0", "#f1fbff", "#6ba6c9"), rim=8, op=.92)
        drops(A, [(110, 230, 1.7), (175, 170, 1.4), (690, 230, 1.7), (630, 160, 1.4), (90, 340, 1.3), (715, 340, 1.3), (250, 120, 1.1), (560, 110, 1.2)])

    def three(A):
        street(A, .7)
        pool(A, 640, 520, 180, 34)
        d = Pet(A, "dino", "wow", 650, 520, 220)
        c = Pet(A, "cat", "ouch", 280, 565, 400)
        A.shape(ell(285, 566, 170, 20), ("#a9d3ec", "#79b0d3", "#dff2fc", "#6a9dbd"), rim=9, w=2)
        for q in ((60, 60), (150, 40), (40, 130), (170, 120), (70, 175), (128, 190), (100, 20), (190, 160), (110, 82)):
            x, y = c.p(*q)
            drops(A, [(x, y, 1.35)])
        for q in ((26, 170), (182, 196)):
            x, y = c.p(*q)
            A.line(seg((x, y), (x, y + 34)), "#6ba6c9", 5, taper=True)

    def four(A):
        street(A, .7)
        pool(A, 700, 470, 110, 20)
        c = Pet(A, "cat", "happy", 500, 570, 350)
        d = Pet(A, "dino", "worry", 210, 575, 340, flip=True)
        with c.on(100, 30):
            A.shape("M-74 30 C-66 -26 66 -30 76 28 C86 70 84 110 78 132 C64 140 54 120 56 96 C50 66 -46 66 -52 96 C-52 122 -60 140 -76 130 C-84 108 -84 70 -74 30Z", PINK, rim=14)
            A.line(curve((-78, 112), (-66, 118), (-54, 110)), "#fffaf4", 6)
            A.line(curve((56, 110), (68, 118), (80, 112)), "#fffaf4", 6)
        x, y = c.p(24, 128)
        A.shape(limb([(x - 74, y + 26), (x - 30, y + 14), (x + 6, y - 8)], 17, 15), ("#cde8d2", "#9dc6ab", "#e8f7ea", "#6f9c84"), rim=8)
        A.flat(heart(350, 180, 1.5), "#ee8f9a")
    return one, two, three, four


# ---------- 搖搖的牙齒 ----------

def big_mouth(p, tooth="loose", s=1.0, at=(103, 133)):
    """an open mouth on 小石虎 with the upper teeth: loose, gone, new"""
    A = p.A
    with p.on(*at, k=s):
        d = "M-30 -8 Q0 -14 30 -8 Q33 22 0 28 Q-33 22 -30 -8Z"
        A.shape(d, ("#b5564c", "#8f3f38", "#c86a5e", "#7a4238"), rim=5, w=2)
        m = A.region(d)
        A.fill(ell(0, 26, 17, 11), "#f59a90", clip=m)
        for q in (-18, 18):
            A.shape(rr(q - 8, -12, 16, 15, 5), WHITE, rim=2, w=1.3, clip=m)
        if tooth == "loose":
            with A.at(0, -6, rot=20):
                A.shape(rr(-9, -4, 18, 18, 5), ("#ffffff", "#e5dccf", "#ffffff", "#8d7a68"), rim=2, w=1.5)
        if tooth == "new":
            A.shape(rr(-9.5, -12, 19, 18, 5), ("#ffffff", "#e5dccf", "#ffffff", "#8d7a68"), rim=2, w=1.5, clip=m)


@story
def pic_tooth():
    def home(A):
        room(A, "#e6f0fb", pattern="#a5c1e6")

    def one(A):
        home(A)
        window(A, 670, 150, 150, 130)
        p = Pet(A, "leopard", "worry", 360, 640, 640)
        big_mouth(p)
        for q in (-1, 1):
            x, y = p.p(103 + q * 40, 136)
            for r in (0, 16):
                A.line(curve((x + q * r, y - 20), (x + q * (r + 9), y), (x + q * r, y + 20)), "#e8923f", 6, taper=True, op=1)
        x, y = p.p(178, 60)
        drops(A, [(x, y, 2)], "#a9d8f0")

    def two(A):
        home(A)
        window(A, 670, 150, 150, 130)
        p = Pet(A, "leopard", "wow", 330, 600, 470)
        big_mouth(p, "gone", .8)
        x, y = p.p(150, 180)
        apple(A, x + 40, y + 6, 74, bite=True)
        A.shape(ell(x - 16, y + 48, 32, 25, 20), ("#fdf0da", "#dcb98e", "#ffffff", "#9b7650"), rim=8)
        A.soft(ell(620, 420, 48), "#fff4b8", .8, 18)
        with A.at(620, 420, rot=18, s=1.7):
            A.shape("M-15 -14 C-14 -24 14 -24 15 -14 C16 0 12 8 10 18 C8 24 3 20 0 10 C-3 20 -8 24 -10 18 C-12 8 -16 0 -15 -14Z", ("#ffffff", "#e5dccf", "#ffffff", "#8d7a68"), rim=5, w=2)
        arrow(A, (460, 330), (550, 320), (606, 360), col="#e8923f")

    def three(A):
        tiles(A)
        m = mirror(A, 520, 250, 210, 215)
        p = Pet(A, "leopard", "happy", 525, 560, 470, flip=True, clip=m, shadow=False)
        big_mouth(p, "gone", 1.05)
        shine(A, 520, 250, 210, 215, m)
        x, y = p.p(103, 129)
        A.line(ell(x, y, 27, 27), "#e8923f", 5, dash=9, op=1)
        # from behind, looking in
        with A.at(130, 600, s=1.15):
            c = ("#f3d2a8", "#cf9f6c", "#fbe6cb", "#8c6844")
            A.shape("M-84 -160 L-96 -250 L-28 -206Z", c, rim=12)
            A.shape("M84 -160 L96 -250 L28 -206Z", c, rim=12)
            A.shape("M0 -214 C70 -214 104 -170 100 -118 C98 -74 60 -56 0 -56 C-60 -56 -98 -74 -100 -118 C-104 -170 -70 -214 0 -214Z", c, rim=24)
            A.shape("M-70 -62 C-92 -30 -94 20 -90 40 H90 C94 20 92 -30 70 -62 Q0 -40 -70 -62Z", c, rim=20)
            for a, b, r in ((-30, -196, -8), (0, -200, 0), (30, -196, 8)):
                with A.at(a, b, rot=r):
                    A.fill("M-7 0 Q0 -12 7 0 L4 44 Q0 54 -4 44Z", "#a98060", rim=4)
            for a, b in ((-50, -10), (-10, -26), (38, -6), (0, 16), (60, 22), (-64, 26)):
                A.fill(ell(a, b, 11, 8, 20), "#a98060", rim=4)

    def four(A):
        home(A)
        window(A, 670, 150, 150, 130)
        p = Pet(A, "leopard", "happy", 360, 640, 640)
        big_mouth(p, "new")
        x, y = p.p(103, 126)
        sparkle(A, x - 118, y + 74, 1.5)
        for a, b, s in ((90, 200, 1.7), (640, 330, 1.6), (120, 420, 1.2)):
            sparkle(A, a, b, s)
        # many days have gone by
        with A.at(676, 430):
            A.shape(rr(-70, -50, 140, 124, 10), WHITE, rim=10)
            A.fill(rr(-70, -50, 140, 30, 8), RED[0], RED[1], RED[2], rim=5)
            for i in range(12):
                a, b = -46 + (i % 4) * 31, 0 + (i // 4) * 26
                A.line(seg((a - 7, b), (a - 1, b + 7), (a + 9, b - 8)), "#7bb26e", 4.500, op=1)
    return one, two, three, four


# ---------- 小聲的鼓 ----------

def drum_(A, x, y, s=1):
    with A.at(x, y, s=s):
        A.soft(ell(0, 0, 92, 12), "#6b4a3a", .3, 6)
        A.shape("M-84 -96 V-16 Q0 16 84 -16 V-96Z", RED, rim=20)
        m = A.region("M-84 -96 V-16 Q0 16 84 -16 V-96Z")
        for i in range(-3, 4):
            A.line(seg((i * 28 - 14, -90), (i * 28, 6)), "#fff3cf", 4, clip=m)
            A.line(seg((i * 28 + 14, -90), (i * 28, 6)), "#fff3cf", 4, clip=m)
        for y0 in (-96, -18):
            A.line(curve((-85, y0), (0, y0 + 28), (85, y0)), YELLOW[3], 13, op=1)
            A.line(curve((-85, y0), (0, y0 + 28), (85, y0)), YELLOW[0], 9, op=1)
        A.shape(ell(0, -98, 85, 24), CREAM, rim=11)


def stick(A, x, y, rot, s=1):
    with A.at(x, y, s=s, rot=rot):
        A.shape(rr(-5, -86, 10, 92, 5), WOOD, rim=4, w=2)
        A.shape(ell(0, -88, 11), CREAM, rim=4, w=2)


@story
def drum():
    def living(A):
        room(A, "#fff0d3", pattern="#f1c877")

    def one(A):
        living(A)
        furn(A, "sofa", 650, 470, w=270)
        Pet(A, "panda", "jump", 330, 500, 370)
        drum_(A, 330, 585, 1.25)
        stick(A, 238, 440, -38, 1.2)
        stick(A, 420, 440, 32, 1.2)
        for q in (-1, 1):
            for r in (150, 190, 230):
                A.line(curve((330 + q * r, 420), (330 + q * (r + 22), 470), (330 + q * r, 520)), "#e9837f", 8, taper=True, op=1)
        note(A, 130, 240, 1.9, "#e9837f", True)
        note(A, 560, 210, 2, "#8d7fd0")
        note(A, 640, 280, 1.7, "#7fa9d6", True)

    def nap(A, mood, loud):
        room(A, "#d8ecf4", "#d8b08a", pattern="#9cc7da")
        window(A, 640, 150, 170, 140)
        p = in_bed(A, "cat", mood, 220, 555, 290, 500, MINT)
        return p

    def two(A):
        p = nap(A, "wow", True)
        for i, r in enumerate((30, 80, 130)):
            A.line(curve((20 + r, 200 - i * 14), (56 + r, 270), (20 + r, 340 + i * 14)), "#e9837f", 10, taper=True, op=1)
        note(A, 66, 150, 1.7, "#e9837f", True)
        bang(A, 480, 210, 1.7)

    def three(A):
        living(A)
        furn(A, "sofa", 650, 470, w=270)
        p = Pet(A, "panda", "happy", 330, 500, 370)
        drum_(A, 330, 585, 1.25)
        for q in (-1, 1):
            with A.at(330 + q * 52, 452, flip=q < 0):
                A.shape(limb([(66, -46), (40, -30), (14, -12)], 19, 15), ("#5b5453", "#3d3838", "#7d7472", "#2f2a2a"), rim=8)
                A.shape(limb([(14, -14), (0, 2)], 7), ("#5b5453", "#3d3838", "#7d7472", "#2f2a2a"), rim=4, w=2)
        for x, y in ((250, 412), (410, 412)):
            A.line(curve((x - 18, y + 4), (x, y - 6), (x + 18, y + 4)), "#a9bfd6", 4, taper=True)
        stick(A, 540, 590, 82, 1.1)
        stick(A, 570, 560, 74, 1.1)
        note(A, 560, 270, .8, "#9fb8d6")
        note(A, 128, 300, .8, "#c7a9d6")

    def four(A):
        nap(A, "sleepy", False)
        note(A, 60, 260, .8, "#9fb8d6")
        note(A, 110, 220, .8, "#c7a9d6")
        zzz(A, 460, 260, 1.4)
        A.flat(heart(160, 170, 1), "#ee8f9a")
    return one, two, three, four


# ---------- 拔河比賽 ----------

@story
def pic_tug():
    L, R_ = (("dog", 96), ("dino", 250)), (("cat", 556), ("rabbit", 704))

    def field(A):
        place(A, "yard", .4)
        A.fill("M-20 420 H820 V620 H-20Z", "#eeb48a", "#d08d62", "#fbd3b4", rim=30)
        for y in (446, 580):
            A.line(seg((-10, y), (810, y)), "#fffaf2", 5, op=.85)
        for i in range(11):
            A.shape(poly((i * 80 - 10, 40), (i * 80 + 42, 40), (i * 80 + 16, 86)), (RED, YELLOW, BLUE, GREEN)[i % 4], rim=6, w=2)
        A.line(seg((-10, 40), (810, 40)), WOOD[3], 3)
        A.line(seg((400, 440), (400, 590)), "#fffaf2", 9)

    def rope(A, y, mid, x0=-20, x1=820, sag=0):
        p = curve((x0, y), ((x0 + mid) / 2, y + sag), (mid, y), ((mid + x1) / 2, y + sag), (x1, y))
        A.line(p, SAND[3], 17, op=1)
        A.line(p, SAND[0], 12, op=1)
        q = p[0][0]
        for i in range(0, len(q) - 1, 3):
            A.line(seg((q[i][0] - 4, q[i][1] - 6), (q[i][0] + 5, q[i][1] + 6)), SAND[1], 2.6)
        A.shape(poly((mid - 4, y + 4), (mid + 4, y + 4), (mid + 26, y + 62), (mid, y + 50), (mid - 26, y + 62)), RED, rim=7)

    def team(A, dx, mood_l, mood_r, lean_l=0, lean_r=0, y=562, size=260):
        Pet(A, "bobo", "happy", 402, 440, 120)
        for (k, x) in L:
            Pet(A, k, mood_l, x + dx, y, size, rot=lean_l)
        for (k, x) in R_:
            Pet(A, k, mood_r, x + dx, y, size, rot=lean_r, flip=True)

    def one(A):
        field(A)
        team(A, 0, "happy", "happy")
        rope(A, 578, 402, sag=6)

    def two(A):
        field(A)
        team(A, -56, "laugh", "worry", -12, -16)
        rope(A, 500, 262)
        arrow(A, (470, 190), (360, 190), (220, 190), w=10)
        drops(A, [(420, 300, 1.4), (590, 300, 1.4)], "#a9d8f0")
        moves(A, [(480, 586, 552, 590), (640, 586, 700, 590)], "#b98a66", 7)

    def three(A):
        field(A)
        team(A, 0, "shout", "shout", 8, 16)
        rope(A, 500, 440)
        bubble(A, 600, 170, 300, 140, 620, 300)
        for i, n in enumerate("123"):
            text(A, 520 + i * 80, 170, n, 72, ("#e9837f", "#e8a13d", "#7fa9d6")[i])

    def four(A):
        field(A)
        Pet(A, "bobo", "jump", 300, 440, 130)
        for k, x, r in (("dog", 86, 40), ("dino", 232, 36)):
            Pet(A, k, "ouch", x, 570, 215, rot=r)
        rope(A, 584, 640, sag=6)
        for k, x, r in (("cat", 480, -8), ("rabbit", 668, 8)):
            Pet(A, k, "laugh", x, 566, 290, rot=r)
        for x, y, s in ((400, 180, 1.5), (560, 150, 1.8), (700, 200, 1.5)):
            sparkle(A, x, y, s)
        for i, (x, y) in enumerate(((440, 230), (520, 210), (640, 190), (760, 170), (600, 250), (690, 120), (470, 130))):
            with A.at(x, y, rot=i * 40):
                A.flat(rr(-9, -5, 18, 10, 2), ("#e9837f", "#7fa9d6", "#f0c14f", "#7bb26e")[i % 4])
    return one, two, three, four


if __name__ == "__main__":
    run()
