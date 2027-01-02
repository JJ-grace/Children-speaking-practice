"""The ten easy stories added on 2026-12-28. See paint.py for how to run it."""
from kit import *


# ---------- 好大的泡泡 ----------

def soap(A, x, y, r):
    """a soap bubble"""
    A.soft(ell(x, y, r), "#ffffff", .16, 2)
    A.soft(ell(x - r * .1, y - r * .1, r * .6), "#ffffff", .25, r * .3)
    c = A.region(ell(x, y, r))
    A.line(ell(x, y, r * .9), "#f7b9d6", r * .16, op=.4, clip=c)
    A.line(ell(x + r * .05, y + r * .05, r * .84), "#a9e2f0", r * .14, op=.5, clip=c)
    A.line(ell(x, y, r), "#6fb0d4", max(2, min(4, r * .05)), op=.9)
    A.line(curve((x - r * .68, y - r * .1), (x - r * .52, y - r * .5), (x - r * .12, y - r * .7)), "#ffffff", r * .12, taper=True, op=.95)
    A.flat(ell(x + r * .45, y + r * .45, r * .08), "#ffffff", .9)


def wand(A, x, y, s=1, rot=0):
    with A.at(x, y, s=s, rot=rot):
        A.shape(limb([(0, 0), (0, 62)], 4.500), PINK, rim=3, w=2)
        A.line(ell(0, -20, 19), PINK[3], 9, op=1)
        A.line(ell(0, -20, 19), PINK[0], 5, op=1)


def soap_cup(A, x, y, s=1):
    with A.at(x, y, s=s):
        A.soft(ell(0, 0, 34, 7), "#4f6b45", .35, 4)
        A.shape("M-26 -52 H26 L22 -6 Q21 0 14 0 H-14 Q-21 0 -22 -6Z", BLUE, rim=10)
        A.shape(ell(0, -52, 26, 7), SKY, rim=5, w=2)
        A.flat(star(0, -27, 10), "#fffdf4")


@story
def pic_bubble():
    def yard(A, ox=.3):
        place(A, "yard", ox)

    def one(A):
        yard(A)
        tree(A, 655, 430, 300)
        p = Pet(A, "panda", "hold", 250, 545, 270)
        with p.hand():
            wand(A, 14, -4, .72, 62)
        soap_cup(A, 400, 545, 1.05)
        for x, y, r in ((372, 372, 20), (430, 322, 28), (506, 350, 17), (520, 268, 24), (600, 300, 16), (585, 215, 19), (448, 235, 15)):
            soap(A, x, y, r)

    def two(A):
        yard(A)
        p = Pet(A, "panda", "hold", 190, 560, 270)
        with p.hand():
            wand(A, 14, -4, .72, 62)
        soap(A, 505, 285, 195)
        for x, y, k in ((262, 200, 1), (735, 150, 1.2), (722, 440, .9)):
            sparkle(A, x, y, k)

    def three(A):
        yard(A, .8)
        Pet(A, "panda", "happy", 130, 520, 190)
        d = Pet(A, "dog", "happy", 500, 588, 430)
        x, y = d.p(113, 113)
        soap(A, x, y - 40, 42)
        A.line(curve((205, 320), (265, 200), (400, 210)), "#ffffff", 6, op=.9, dash=14)

    def four(A):
        yard(A, .8)
        Pet(A, "panda", "wow", 130, 520, 190)
        d = Pet(A, "dog", "wow", 500, 588, 430)
        x, y = d.p(113, 113)
        cx, cy = x, y - 34
        A.soft(ell(cx, cy, 40), "#ffffff", .7, 12)
        for i in range(9):
            q = -math.pi * (i - .5) / 7
            r0, r1 = (20, 62)
            A.line(seg((cx + math.cos(q) * r0, cy + math.sin(q) * r0), (cx + math.cos(q) * r1, cy + math.sin(q) * r1)), "#4f9fce", 8, taper=True, op=1)
        drops(A, [(cx - 92, cy - 46, 1.5), (cx - 46, cy - 100, 1.4), (cx + 24, cy - 112, 1.2), (cx + 82, cy - 74, 1.5)])
        bang(A, 712, 190, 1.8)
    return one, two, three, four


# ---------- 叮咚，誰來了 ----------

@story
def doorbell():
    def home(A):
        room(A, "#e6f1ea", pattern="#9ccbb0")
        rug(A, 250, 520, 230, 44, PINK)

    def bell(A, x, y, ring=False):
        A.shape(rr(x - 30, y - 40, 60, 80, 14), WHITE, rim=9)
        A.shape("M%s %s C%s %s %s %s %s %s Z" % (x - 18, y + 12, x - 18, y - 32, x + 18, y - 32, x + 18, y + 12), YELLOW, rim=7)
        A.shape(ell(x, y + 17, 6), YELLOW, rim=3, w=2)
        if ring:
            for q in (-1, 1):
                for r in (48, 68):
                    A.line(curve((x + q * r, y - 26), (x + q * (r + 9), y), (x + q * r, y + 26)), "#e8a13d", 6, taper=True, op=1)
            note(A, x - 96, y - 40, 1.1, "#e9837f")
            note(A, x - 60, y - 84, .9, "#7fa9d6", True)

    def one(A):
        home(A)
        door(A, 650, 470, 170, 330)
        bell(A, 458, 200, True)
        Pet(A, "rabbit", "wow", 230, 540, 270)
        bang(A, 330, 250, 1.1)

    def two(A):
        home(A)
        door(A, 640, 470, 190, 350)
        A.shape(ell(592, 318, 12), GREY, rim=4, w=2.4)
        grown_up(A, "rabbit", 138, 545, 330)
        Pet(A, "rabbit", "happy", 292, 585, 180)
        A.shape(rr(428, 478, 116, 24, 8), WOOD, rim=8)
        for q in (440, 516):
            A.shape(rr(q, 500, 16, 52, 5), WOOD, rim=6)
        b = Pet(A, "bobo", "happy", 486, 482, 210)
        # he has looked, and now he calls her
        for w0, w1 in ((26, 8), (30, 0), (26, -8)):
            x, y = b.p(38, 104 - w1 * 2)
            A.line(seg((x - 12, y - w1), (x - 12 - w0, y - w1 * 2.4)), "#e8a13d", 6, op=1)
        # what he sees through the little hole
        A.line(seg((588, 306), (622, 190)), INK, 3, dash=7)
        A.line(seg((604, 314), (728, 206)), INK, 3, dash=7)
        m = A.region(ell(694, 122, 88))
        A.flat(ell(694, 122, 88), "#cfe8f8")
        A.flat(rr(596, 164, 200, 64), "#bfe0a8", clip=m)
        Pet(A, "dog", "happy", 694, 256, 206, clip=m, shadow=False)
        A.line(ell(694, 122, 88), INK, 6, op=1)

    def three(A):
        room(A, "#e6f1ea", pattern="#9ccbb0")

        def out(m):
            A.pic(load("places/yard-wide"), 400, -60, h=640, anchor=(.5, 0), clip=m)
        m = door(A, 390, 510, 290, 420, inside=out, open_=True)
        d = Pet(A, "dog", "happy", 390, 514, 280, clip=m)
        x, y = d.p(114, 206)
        gift(A, x, y + 14, 1.25)
        Pet(A, "rabbit", "happy", 128, 580, 200)
        grown_up(A, "rabbit", 686, 575, 340, flip=True)

    def four(A):
        home(A)
        window(A, 640, 180, 170, 150)
        r = Pet(A, "rabbit", "happy", 270, 550, 320)
        with r.on(112, 98):
            straw_hat(A, 0, 0, .74)
        gift(A, 455, 560, 1.05, open_=True)
        Pet(A, "dog", "jump", 655, 520, 270)
        sparkle(A, 150, 210, 1.2)
        sparkle(A, 420, 190, 1.4)
        A.flat(heart(470, 270, 1.5), "#ee8f9a")
    return one, two, three, four


# ---------- 白白的鬍子 ----------

def milk(A, x, y, s=1, full=True):
    """a glass; x, y is the middle of its bottom"""
    with A.at(x, y, s=s):
        A.fill("M-30 -96 H30 L25 0 H-25Z", "#eaf5fb", "#c2dbe8", "#ffffff", rim=8, op=.75)
        if full:
            A.fill("M-28 -76 H28 L24 -4 H-24Z", "#fffefb", "#e6e0da", "#ffffff", rim=8)
            A.flat(ell(0, -76, 28, 6), "#ffffff")
        else:
            A.flat("M-25 -14 H25 L24 -4 H-24Z", "#fffefb")
        A.line("M-30 -96 L-25 0 H25 L30 -96", "#86a9bd", 2.6)
        A.line(ell(0, -96, 30, 7), "#86a9bd", 2.4)
        A.line(seg((-19, -84), (-16, -24)), "#ffffff", 5, taper=True, op=.9)


def foam(p, k=.62, at=(97, 117)):
    """the white moustache of 小恐龍"""
    A = p.A
    with p.on(*at):
        d = "M0 -3 C-10 -13 -32 -11 -42 3 C-46 11 -40 15 -34 11 C-24 14 -8 12 0 5 C8 12 24 14 34 11 C40 15 46 11 42 3 C32 -11 10 -13 0 -3Z"
        A.fill(tf(d, s=k), "#fffefb", "#dfe3ea", "#ffffff", rim=5)
        A.line(tf(d, s=k), "#9fb1bd", 2.2)


@story
def pic_moustache():
    def kitchen(A):
        room(A, "#fdeccb", "#e9c49b", pattern="#f3b96a")
        window(A, 640, 160, 170, 140)

    def one(A):
        kitchen(A)
        d = Pet(A, "dino", "hold", 330, 560, 390)
        x, y = d.p(92, 176)
        milk(A, x, y + 28, 1.12)
        A.shape(rr(560, 400, 200, 22, 8), WOOD, rim=8)
        A.shape(rr(580, 420, 18, 150, 5), WOOD, rim=8)
        A.shape(rr(720, 420, 18, 150, 5), WOOD, rim=8)
        A.shape("M618 400 V318 L640 288 H684 L706 318 V400Z", ("#fffdf9", "#dfe2ea", "#ffffff", "#8f9bb0"), rim=14)
        A.fill(rr(620, 346, 84, 34), BLUE[0], BLUE[1], BLUE[2], rim=6)
        A.flat(ell(662, 363, 12, 9), "#ffffff")

    def two(A):
        kitchen(A)
        d = Pet(A, "dino", "happy", 370, 585, 470)
        foam(d)
        milk(A, 660, 545, 1.35, full=False)
        sparkle(A, 130, 250, 1.3)
        sparkle(A, 590, 300, 1.2)

    def three(A):
        tiles(A)
        m = mirror(A, 545, 235, 150, 165)
        d = Pet(A, "dino", "happy", 535, 455, 330, flip=True, clip=m, shadow=False)
        foam(d)
        shine(A, 545, 235, 150, 165, m)
        A.shape(rr(390, 430, 330, 34, 14), WHITE, rim=9)
        A.shape("M420 464 H690 Q680 540 600 545 H510 Q430 540 420 464Z", WHITE, rim=16)
        d = Pet(A, "dino", "jump", 195, 565, 330)
        foam(d, .5, (103, 104))
        for x, y, s in ((75, 215, 1), (330, 205, 1.1)):
            note(A, x, y, s, "#e9837f")

    def four(A):
        tiles(A)
        A.shape(rr(560, 180, 190, 14, 7), WOOD, rim=5)
        A.shape(rr(592, 186, 126, 170, 8), PINK, rim=14)
        A.line(seg((592, 326), (718, 326)), "#fffaf2", 9)
        d = Pet(A, "dino", "hold", 340, 580, 430)
        with d.on(97, 137, .86):
            A.shape("M-40 -14 C-24 -26 18 -26 34 -14 C42 6 36 34 40 60 C20 72 -24 72 -42 60 C-38 34 -48 8 -40 -14Z", BLUE, rim=12)
            A.line("M-41 44 Q0 58 39 44", "#fffdf4", 6)
        for q in ((58, 158), (136, 158)):
            x, y = d.p(*q)
            A.shape(ell(x, y, 22, 17), ("#cde8d2", "#9dc6ab", "#e8f7ea", "#6f9c84"), rim=6, w=2.4)
        sparkle(A, 175, 250, 1.4)
        sparkle(A, 500, 215, 1.2)
    return one, two, three, four


# ---------- 慢慢爬的蝸牛 ----------

def snail_(A, x, y, s=1, flip=False, eat=False):
    """x, y is under the middle of its foot; it looks to the right"""
    body = ("#f7dcae", "#d9ae76", "#fff1d6", "#9c7547")
    with A.at(x, y, s=s, flip=flip):
        A.soft(ell(0, 0, 90, 9), "#5f6b4a", .35, 6)
        for q, r in ((68, -8), (92, 8)):
            A.line(curve((74, -46), (q + 6, -72), (q + r, -92)), body[3], 9, op=1)
            A.line(curve((74, -46), (q + 6, -72), (q + r, -92)), body[0], 5.5, op=1)
            A.shape(ell(q + r, -95, 9), ("#4a342b", "#2f211b", "#6b5145", "#3a2720"), rim=3, w=1.4)
            A.flat(ell(q + r + 2.500, -98, 2.8), "#ffffff")
        A.shape("M-96 0 C-84 -10 -60 -16 -30 -16 L46 -18 C50 -52 66 -62 84 -58 C106 -52 108 -22 92 -6 Q86 0 70 0Z", body, rim=12)
        A.soft(ell(90, -28, 9, 6), "#f79c8c", .7, 2)
        A.line("M84 -36 Q91 -30 98 -36" if not eat else "M88 -36 Q94 -30 100 -36", "#6e4a3c", 3)
        A.shape(ell(-14, -58, 56, 54), ORANGE, rim=20)
        t = np.linspace(0, 2 * math.pi * 2.1, 90)
        r = np.linspace(46, 5, 90)
        A.line([(np.stack([-14 + r * np.cos(t + .6), -56 + r * np.sin(t + .6)], 1), False)], ORANGE[3], 5, op=.8)
        A.line(curve((-52, -78), (-38, -98), (-14, -106)), "#ffffff", 6, taper=True, op=.7)


def garden_path(A, ox=.3):
    place(A, "yard", ox)
    path_ground(A, "M-20 470 C160 440 330 452 480 430 C620 412 720 420 820 402 V506 C700 512 620 520 470 540 C300 562 140 548 -20 580Z")


@story
def snail():
    def trail(A, *pts):
        A.line(curve(*pts), "#ffffff", 9, op=.55)
        A.line(curve(*pts), "#cfe3ea", 4, op=.8)

    def one(A):
        garden_path(A)
        tree(A, 690, 400, 260)
        Pet(A, "leopard", "wow", 190, 500, 280)
        snail_(A, 530, 512, .85)
        bang(A, 330, 235, 1.2)

    def two(A):
        garden_path(A, .6)
        trail(A, (-10, 540), (120, 536), (270, 528))
        snail_(A, 410, 534, 2.1)

    def three(A):
        garden_path(A)
        trail(A, (250, 508), (400, 498), (470, 470), (530, 398), (590, 372))
        Pet(A, "leopard", "happy", 170, 585, 280)
        snail_(A, 668, 374, .85)
        for x, y in ((560, 385), (745, 388), (770, 350), (600, 340)):
            tuft(A, x, y, 1.5)

    def four(A):
        place(A, "yard", .75)
        Pet(A, "leopard", "happy", 160, 470, 210)
        with A.at(668, 572, rot=-6):
            leaf(A, 0, 0, 190, 80, -22)
            for x, y, r in ((-78, -104, 27), (-86, -64, 24)):
                A.pic(load("places/yard-wide").crop((700, 440, 800, 540)), x, y, w=r * 2, anchor=(.5, .5), clip=A.region(ell(x, y, r)))
                A.line(ell(x, y, r), GREEN[3], 2, clip=A.region(tf("M0 0 C-80 -57 -64 -152 0 -190 C64 -152 80 -57 0 0Z", rot=-22)))
        snail_(A, 380, 558, 1.75, eat=True)
        for x, y in ((250, 590), (730, 580), (520, 590)):
            tuft(A, x, y, 2)
    return one, two, three, four


# ---------- 影子跟著我 ----------

@story
def shadow():
    def lawn(A, ox=.35):
        place(A, "yard", ox)

    def one(A):
        lawn(A)
        path_ground(A, "M-20 480 C200 455 560 470 820 450 V560 C560 575 200 560 -20 590Z")
        sun(A, 650, 110, 62)
        Pet(A, "cat", "jump", 330, 530, 300)
        moves(A, [(120, 400, 185, 400), (100, 450, 175, 450), (125, 498, 180, 498)])

    def two(A):
        lawn(A)
        sun(A, 660, 100, 46)
        cast(A, "cat", "happy", 300, 405, 300, .72, .1, op=.62)
        Pet(A, "cat", "happy", 300, 415, 300, shadow=False)
        bang(A, 470, 210, 1.2)

    def three(A):
        lawn(A, .8)
        sun(A, 190, 105, 46)
        cast(A, "cat", "jump", 440, 428, 320, .6, -.35, op=.62)
        Pet(A, "cat", "jump", 420, 420, 320, shadow=False)
        moves(A, [(120, 300, 215, 300), (90, 350, 205, 350), (120, 400, 215, 400)], w=6)
        moves(A, [(190, 500, 260, 500), (180, 545, 255, 545)], "#5a6a52", 5)

    def four(A):
        lawn(A, .5)
        A.soft(ell(420, 500, 370, 78), "#3f5a3a", .5, 12)
        tree(A, 560, 478, 470)
        sun(A, 130, 180, 40)
        Pet(A, "cat", "wow", 280, 530, 280, shadow=False)
        q_mark(A, 420, 330, 1.3)
    return one, two, three, four


# ---------- 大西瓜 ----------

MELON = ("#8ccf8a", "#4f9a5b", "#c4eab8", "#437a4a")
FLESH = ("#f5857f", "#d9605d", "#ffb3a8", "#a94c4a")


def melon(A, x, y, r):
    c = ell(x, y, r, r * .94)
    A.shape(c, MELON, rim=r * .3)
    m = A.region(c)
    for q in (-.75, -.38, 0, .38, .75):
        p = [(x + q * r * math.sin(t) * 1.25 + 4 * math.sin(t * 9 + q * 7), y - r * .94 * math.cos(t)) for t in np.linspace(0, math.pi, 26)]
        A.line(curve(*p, n=4), "#3f8a50", r * .09, op=.85, clip=m)
    A.line(curve((x - r * .6, y - r * .35), (x - r * .4, y - r * .62), (x - r * .1, y - r * .75)), "#ffffff", r * .07, taper=True, op=.7)
    A.line(curve((x, y - r * .92), (x + 6, y - r * 1.06), (x + 20, y - r * 1.1)), MELON[3], 6)


def slice_(A, x, y, s=1, rot=0, rind=False):
    """a piece of watermelon, the skin below"""
    with A.at(x, y, s=s, rot=rot):
        A.shape("M-50 -6 Q0 46 50 -6 L44 -12 Q0 30 -44 -12Z", MELON, rim=6, w=2.2)
        A.fill("M-44 -12 Q0 30 44 -12 L39 -18 Q0 20 -39 -18Z", "#f3fae0", "#cfe3b0", "#ffffff", rim=3)
        if rind:
            A.fill("M-39 -18 Q0 20 39 -18 L35 -22 Q0 14 -35 -22Z", FLESH[0], FLESH[1], FLESH[2], rim=2)
            return
        d = "M-39 -18 Q0 20 39 -18 L4 -78 Q0 -84 -4 -78Z"
        A.shape(d, FLESH, rim=10, w=2)
        for a, b in ((-14, -20), (12, -22), (-2, -38), (-6, -8), (8, -54), (22, -14), (-24, -14)):
            A.flat(ell(a, b, 2.6, 4.2, a), "#5b3a33")


@story
def pic_melon():
    def yard(A, ox=.3):
        place(A, "yard", ox)

    def one(A):
        yard(A)
        p = Pet(A, "leopard", "happy", 390, 545, 400)
        x, y = p.p(112, 196)
        melon(A, x, y, 122)
        for q in (-1, 1):
            A.shape(ell(x + q * 108, y + 14, 30, 24, q * 30), ("#fdf0da", "#dcb98e", "#ffffff", "#9b7650"), rim=8)
        sparkle(A, 150, 230, 1.2)
        sparkle(A, 640, 200, 1.4)

    def two(A):
        yard(A)
        Pet(A, "leopard", "happy", 96, 520, 230)
        Pet(A, "bobo", "happy", 480, 480, 310, clip=above(A, 430))
        table(A, 470, 580, 600, 150, top=30)
        m = ell(262, 372, 84, 80)
        A.shape(m, MELON, rim=22)
        A.shape(ell(294, 376, 52, 74), ("#f3fae0", "#cfe3b0", "#ffffff", "#6d9b61"), rim=8)
        A.shape(ell(296, 377, 43, 64), FLESH, rim=12, w=1.6)
        for a, b in ((282, 350), (304, 342), (316, 372), (288, 384), (308, 408), (284, 412)):
            A.flat(ell(a, b, 3.6, 6), "#5b3a33")
        for i, x in enumerate((598, 650, 704)):
            slice_(A, x, 418, .95, (-6, 0, 7)[i])
        with A.at(556, 296, rot=8):
            A.shape("M-8 0 H8 V74 Q8 108 -8 116Z", GREY, rim=6)
            A.shape(rr(-10, -46, 20, 50, 8), WOOD, rim=6)

    def three(A):
        yard(A, .7)
        for k, x, y, s in (("bobo", 400, 500, 270), ("leopard", 160, 560, 290), ("cat", 640, 560, 290)):
            p = Pet(A, k, "hold", x, y, s)
            with p.hand():
                slice_(A, 2, 4, .72, -8)
        for x, y in ((290, 200), (540, 190)):
            A.flat(heart(x, y, 1.6), "#ee8f9a")

    def four(A):
        yard(A, .7)
        for k, x in (("bobo", 400), ("leopard", 160), ("cat", 640)):
            Pet(A, k, "sleepy" if k != "bobo" else "happy", x, 425, 230, clip=above(A, 402))
        table(A, 400, 700, 800, 150, top=40, deep=150)
        plate(A, 400, 470, 250)
        for x, y, r in ((250, 452, 12), (345, 432, -10), (455, 430, 8), (550, 452, -14), (330, 486, 16), (470, 488, -8)):
            slice_(A, x, y, 1.15, r, rind=True)
    return one, two, three, four


# ---------- 冰塊去哪裡了 ----------

def cube(A, x, y, s=1, rot=0):
    ice = ("#cdeaf8", "#8fc4e2", "#f6fdff", "#5f9dc0")
    with A.at(x, y, s=s, rot=rot):
        A.shape(soften([(-34, -46), (18, -50), (36, -34), (34, 14), (-10, 20), (-34, 8)], 7), ice, rim=12)
        A.fill(poly((-34, -46), (18, -50), (36, -34), (-14, -30)), "#f3fbff", "#c9e6f5", "#ffffff", rim=5, op=.9)
        A.line(seg((-14, -30), (-10, 20)), "#ffffff", 3.4, op=.9)
        A.line(seg((-14, -30), (36, -34)), "#ffffff", 3.4, op=.9)
        A.line(seg((-26, -28), (-24, -6)), "#ffffff", 6, taper=True, op=.95)


@story
def pic_ice():
    def scene(A, sunny=False, mood="happy", x=140):
        room(A, "#fdeedd", pattern="#f2bf9a")
        window(A, 560, 150, 220, 180)
        if sunny:
            sun(A, 590, 128, 32)
            A.soft(poly((470, 240), (650, 240), (690, 440), (250, 440)), "#ffe89a", .62, 12)
        Pet(A, "rabbit", mood, x, 560, 330)
        table(A, 500, 585, 560, 115, top=30, deep=100)
        plate(A, 490, 424, 190)

    def water(A, rx, ry):
        A.shape(ell(490, 422, rx, ry), ("#bfe4f7", "#85c2e4", "#ecf9ff", "#6aa9cd"), rim=7, w=2)
        A.line(curve((490 - rx * .6, 418), (490 - rx * .2, 422), (490 + rx * .1, 417)), "#ffffff", 4, taper=True)

    def one(A):
        scene(A)
        for x, y, s, r in ((420, 408, 1.45, -4), (560, 410, 1.45, 5), (490, 350, 1.4, 2)):
            cube(A, x, y, s, r)

    def two(A):
        scene(A, True)
        water(A, 120, 16)
        for x, y, s, r in ((425, 405, 1.3, -6), (555, 407, 1.3, 6), (490, 352, 1.25, 3)):
            cube(A, x, y, s, r)
        drops(A, [(374, 396, 1.3), (610, 392, 1.3), (520, 392, 1.1), (452, 440, 1.1), (430, 340, 1)])

    def three(A):
        scene(A, True, "wow")
        water(A, 152, 24)
        for x, y, s, r in ((452, 416, .62, -8), (528, 418, .62, 8)):
            cube(A, x, y, s, r)

    def four(A):
        scene(A, True, "wow")
        water(A, 158, 30)
        q_mark(A, 330, 230, 1.5)
    return one, two, three, four


# ---------- 鞋子穿反了 ----------

SHOE = ("#7fb8ea", "#4e8ac6", "#cfe7fb", "#436f9e")


def shoe(A, x, y, s=1, left=True):
    """one shoe from the front, half a heart on the side where the two shoes meet. left: the shoe for the foot on
    the left of the picture; put on the other foot, the two halves are on the outside"""
    with A.at(x, y, s=s, flip=not left):
        d = "M-19 -16 C-19 -27 15 -28 17 -17 C22 -8 31 -2 30 10 C29 22 -20 24 -29 14 C-34 4 -20 -4 -19 -16Z"
        A.shape(d, SHOE, rim=9)
        m = A.region(d)
        A.fill("M-36 9 Q0 20 36 5 V30 H-36Z", WHITE[0], WHITE[1], WHITE[2], rim=4, clip=m)
        A.line(curve((-36, 9), (0, 14), (36, 5)), SHOE[3], 1.6, clip=m)
        A.shape(ell(-1, -19, 16, 6), ("#3f6d9b", "#2f5479", "#5e8dbb", "#36587c"), rim=3, w=1.8)
        for q in (-8, -1):
            A.line(seg((-9, q), (10, q - 1)), "#fffdf4", 3.2, clip=m)
        A.fill(heart(29, -1, 1.05), "#f0706c", "#c94e50", "#ffb0a8", rim=4, clip=m)


def shod(p, right=True, a=(90, 232), b=(138, 232), s=1.0):
    """the two shoes on the front paws of 小狗"""
    for i, q in enumerate((a, b)):
        with p.on(*q):
            shoe(p.A, 0, 0, s, left=(i == 0) == right)


@story
def shoes():
    def hall(A):
        room(A, "#fbe6df", pattern="#eaa492")
        door(A, 650, 470, 170, 330, BLUE)

    def street(A):
        place(A, "yard", .4)
        path_ground(A, "M-20 440 C200 425 560 430 820 415 V600 H-20Z")

    def one(A):
        hall(A)
        rug(A, 300, 545, 240, 40, MINT)
        p = Pet(A, "dog", "happy", 300, 540, 370)
        x, y = p.p(94, 232)
        shoe(A, x - 2, y, 1.45, left=False)
        shoe(A, 520, 545, 1.45, left=True)
        moves(A, [(80, 300, 60, 270), (70, 350, 40, 345), (505, 300, 530, 272), (515, 350, 548, 345)])

    def two(A):
        street(A)
        tree(A, 700, 430, 300)
        p = Pet(A, "dog", "ouch", 330, 555, 390)
        shod(p, False)
        for x, y, q in ((150, 545, -1), (520, 540, 1)):
            A.line(seg((x, y - 30), (x + q * 22, y - 42), (x + q * 8, y - 14), (x + q * 34, y - 24)), "#e5605c", 7, op=1)
        q_mark(A, 150, 215, 1.2)

    def three(A):
        street(A)
        p = Pet(A, "dog", "wow", 190, 570, 330)
        shod(p, False)
        Pet(A, "bobo", "happy", 640, 580, 320, flip=True)
        bubble(A, 420, 150, 330, 210, 575, 330)
        shoe(A, 355, 160, 1.9, left=False)
        shoe(A, 485, 160, 1.9, left=True)
        arrow(A, (362, 96), (420, 74), (478, 96))
        arrow(A, (478, 212), (420, 232), (362, 212))

    def four(A):
        street(A)
        p = Pet(A, "dog", "jump", 430, 540, 400)
        for i, q in enumerate(((62, 212), (176, 214))):
            with p.on(*q):
                shoe(A, 0, 0, 1, left=i == 0)
        moves(A, [(60, 300, 190, 300), (30, 370, 180, 370), (60, 440, 190, 440)], w=8)
        A.soft(ell(110, 560, 40, 18), "#ffffff", .6, 8)
        A.soft(ell(180, 572, 30, 14), "#ffffff", .6, 7)
    return one, two, three, four


# ---------- 剪頭髮 ----------

HAIR = ("#a97c58", "#7c5638", "#cda57f", "#5f402a")


def mop(p, short=False):
    """the hair of 小石虎: long over the eyes, or cut"""
    A = p.A
    with p.on(107, 0):
        if short:
            d = "M-52 66 C-50 34 -26 22 0 22 C28 22 52 34 55 66 Q46 74 40 66 Q32 80 24 68 Q14 82 6 69 Q-4 82 -12 69 Q-22 80 -30 67 Q-40 76 -52 66Z"
        else:
            d = ("M-66 128 C-78 62 -48 14 0 14 C50 14 80 62 70 128 Q62 140 55 124 Q48 142 38 126 Q28 146 18 127 Q8 146 -2 127 "
                 "Q-12 146 -22 126 Q-32 144 -42 124 Q-52 142 -66 128Z")
        A.shape(d, HAIR, rim=16)
        m = A.region(d)
        for i in range(-5, 6):
            A.line(curve((i * 4, 24), (i * 10, 60), (i * 12.5, 132)), HAIR[2] if i % 2 else HAIR[1], 2.4, op=.6, clip=m)


@story
def pic_haircut():
    def one(A):
        room(A, "#e4eefb", pattern="#94b4dd")
        window(A, 150, 170, 150, 140)
        furn(A, "shelf", 660, 470, h=290)
        p = Pet(A, "leopard", "happy", 390, 560, 430)
        mop(p)
        q_mark(A, 590, 130, 1.3)

    def two(A):
        place(A, "yard", .1)
        path_ground(A, "M-20 480 H820 V620 H-20Z")
        A.shape(rr(420, 130, 340, 350, 8), CREAM, rim=26)
        A.shape(soften([(396, 150), (440, 70), (740, 70), (786, 150)], 10), RED, rim=16)
        A.shape(rr(450, 196, 130, 150, 8), SKY, rim=16)
        A.shape(rr(626, 230, 104, 250, 8), MINT, rim=14)
        A.shape(ell(590, 112, 58, 40), WHITE, rim=10)
        scissors(A, 584, 116, .52, 38)
        with A.at(404, 250):
            A.shape(rr(-14, 0, 28, 120, 8), WHITE, rim=6)
            m = A.region(rr(-14, 0, 28, 120, 8))
            for i in range(-1, 7):
                A.line(seg((-20, i * 24 + 16), (20, i * 24 - 2)), RED[0] if i % 2 else BLUE[0], 8, op=1, clip=m)
            A.shape(ell(0, -4, 17, 9), YELLOW, rim=4, w=2)
            A.shape(ell(0, 124, 17, 9), YELLOW, rim=4, w=2)
        p = Pet(A, "leopard", "happy", 150, 580, 290)
        mop(p)
        Pet(A, "bobo", "jump", 345, 580, 260)

    def three(A):
        room(A, "#fdeedd", "#d9e4ea", pattern="#f2bf9a")
        mirror(A, 640, 200, 95, 125, GREY)
        A.shape(rr(170, 480, 300, 34, 14), RED, rim=10)
        A.shape(rr(290, 510, 60, 60, 8), GREY, rim=9)
        A.shape(ell(320, 576, 100, 14), GREY, rim=8)
        p = Pet(A, "leopard", "sleepy", 320, 500, 400, shadow=False)
        mop(p, True)
        with p.on(108, 0):
            A.shape("M-34 146 Q0 160 36 146 C70 170 86 210 92 240 Q0 256 -92 240 C-84 208 -66 168 -34 146Z", ("#f4f9ff", "#c4d6ea", "#ffffff", "#7f98b5"), rim=16)
            for i in range(-2, 3):
                A.line(curve((i * 14, 158), (i * 24, 200), (i * 34, 242)), "#c4d6ea", 3, op=.7)
        Pet(A, "penguin", "happy", 640, 580, 290, flip=True)
        scissors(A, 530, 300, 1.05, -62)
        for x, y, r in ((190, 330, 20), (215, 400, -30), (150, 455, 50), (450, 385, -20), (480, 450, 35), (430, 500, 10), (170, 545, 80), (500, 548, -60), (240, 566, 15), (120, 370, -50)):
            with A.at(x, y, rot=r):
                A.shape("M-20 0 Q0 -16 20 -2 Q2 -4 -20 0Z", HAIR, rim=3, w=2)

    def four(A):
        room(A, "#e4eefb", pattern="#94b4dd")
        window(A, 640, 170, 170, 150)
        p = Pet(A, "leopard", "jump", 390, 560, 440)
        with p.on(106, 6, .86):
            d = "M-50 56 C-48 26 -26 16 0 16 C28 16 52 28 54 58 Q44 66 36 58 Q26 70 16 59 Q6 70 -4 59 Q-14 70 -24 58 Q-36 66 -50 56Z"
            A.shape(d, HAIR, rim=12)
            m = A.region(d)
            for i in range(-4, 5):
                A.line(curve((i * 3, 20), (i * 8, 40), (i * 10, 70)), HAIR[2] if i % 2 else HAIR[1], 2.4, op=.6, clip=m)
        for x, y, s in ((130, 190, 1.6), (180, 420, 1.2), (660, 400, 1.5)):
            sparkle(A, x, y, s)
    return one, two, three, four


# ---------- 露出來的尾巴 ----------

@story
def peekaboo():
    def living(A):
        room(A, "#fff1d6", pattern="#f2c56f")
        furn(A, "lamp", 60, 470, h=260)

    def drape(A, x=520, w=230):
        curtain(A, x, 70, w, 470, LILAC)

    def bar(A):
        rail(A, 470, 780, 62)

    def one(A):
        living(A)
        bar(A)
        curtain(A, 690, 70, 84, 470, LILAC)
        Pet(A, "cat", "sleepy", 230, 545, 300)
        bubble(A, 330, 135, 230, 120, 270, 260)
        for i, n in enumerate("123"):
            text(A, 268 + i * 62, 135, n, 56, ("#e9837f", "#e8a13d", "#7fa9d6")[i])
        Pet(A, "dino", "jump", 560, 545, 290)

    def two(A):
        living(A)
        Pet(A, "cat", "sleepy", 150, 520, 220)
        Pet(A, "dino", "happy", 520, 560, 330, flip=True)
        curtain(A, 520, 70, 250, 490, LILAC)
        bar(A)
        moves(A, [(330, 330, 290, 330), (330, 385, 280, 385), (335, 440, 295, 440)])

    def three(A):
        living(A)
        Pet(A, "dino", "happy", 590, 566, 420, shadow=False, clip=A.region(rr(0, 425, 800, 200)))
        curtain(A, 330, 70, 330, 500, LILAC)
        rail(A, 300, 780, 62)
        for a in ((748, 400, 762, 366), (768, 430, 794, 410), (772, 470, 798, 474)):
            moves(A, [a], "#e8923f", 6)
        Pet(A, "cat", "happy", 150, 565, 250)

    def four(A):
        living(A)
        curtain(A, 688, 70, 90, 490, LILAC)
        rail(A, 470, 780, 62)
        Pet(A, "cat", "jump", 230, 550, 320)
        Pet(A, "dino", "jump", 550, 560, 330)
        note(A, 390, 160, 1.2, "#e9837f")
        note(A, 330, 210, 1, "#7fa9d6")
        sparkle(A, 420, 260, 1.4)
    return one, two, three, four


if __name__ == "__main__":
    run()
