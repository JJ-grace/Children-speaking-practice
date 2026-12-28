"""The nine hard stories added on 2026-12-28. See paint.py for how to run it."""
import random

from kit import *

BOX = ("#e3bb86", "#b98a55", "#f6dcb4", "#8a6440")


# ---------- 紙箱太空船 ----------

def carton(A, x, y, s=1, ship=False, stars=False, win=True, clipper=None):
    """a big paper box, open on top; x, y is the middle of its floor. ship: with a nose, wings and fire"""
    with A.at(x, y, s=s):
        if ship:
            for q in (-1, 1):
                A.shape(tf("M0 0 L62 26 L62 -34 L0 -84Z", 136, -14, sx=q) if q > 0 else tf("M0 0 L62 26 L62 -34 L0 -84Z", -136, -14, sx=-1), RED, rim=12)
        A.shape(poly((-140, -190), (140, -190), (140, 0), (-140, 0)), BOX, rim=26)
        A.line(seg((0, -190), (0, 0)), BOX[1], 3, op=.35)
        A.fill(rr(-20, -190, 40, 44), "#f3e3c0", "#d9c08e", rim=5, op=.8)
        if win:
            A.shape(ell(62, -96, 44), WHITE, rim=8)
            A.shape(ell(62, -96, 33), SKY, rim=10, w=2)
            A.line(curve((42, -100), (50, -114), (64, -120)), "#ffffff", 5, taper=True)
        if stars:
            for a, b, r in ((-92, -140, 17), (-34, -58, 14), (-104, -44, 13)):
                A.shape(star(a, b, r), YELLOW, rim=4, w=2)
            A.shape("M-60 -122 C-84 -116 -84 -78 -56 -76 C-46 -76 -40 -80 -36 -86 C-54 -84 -66 -102 -60 -122Z", YELLOW, rim=5, w=2)


def flaps(A, x, y, s=1, front=False):
    with A.at(x, y, s=s):
        if front:
            return
        for q in (-1, 1):
            A.shape(tf("M140 -190 L214 -236 L206 -178 L140 -160Z", sx=q), (BOX[1], None, BOX[0], BOX[3]), rim=10)
        A.shape(poly((-140, -190), (-118, -222), (118, -222), (140, -190)), (BOX[1], "#94693c", BOX[0], BOX[3]), rim=16)


def flame(A, x, y, h, w):
    p = f"M{x} {y + h} C{x + w * .5} {y + h * .7} {x + w * .6} {y + h * .3} {x + w * .4} {y} H{x - w * .4} C{x - w * .6} {y + h * .3} {x - w * .5} {y + h * .7} {x} {y + h}Z"
    A.shape(p, ORANGE, rim=9, w=2.2)
    A.fill(tf(p, s=.55, at=(x, y)), "#fff0a8", "#fbd06a", rim=4)


def moon_(A, x, y, r):
    c = ("#fdeeb4", "#e6cb79", "#fffbe2", "#b8984a")
    A.soft(ell(x, y, r * 1.25), "#fff3b8", .5, r * .25)
    A.shape(ell(x, y, r), c, rim=r * .35)
    for a, b, k in ((-.35, -.3, .2), (.3, .1, .26), (-.2, .4, .15), (.25, -.5, .12)):
        A.fill(ell(x + r * a, y + r * b, r * k, r * k * .85), "#eed78f", "#d3b765", "#fbeeb9", rim=4)


@story
def pic_box():
    def den(A):
        room(A, "#e6effa", pattern="#a9c3e4")

    def one(A):
        den(A)
        flaps(A, 540, 560, 1.15)
        carton(A, 540, 560, 1.15, win=False)
        Pet(A, "dino", "happy", 190, 565, 330)
        bubble(A, 250, 135, 270, 180, 200, 330, thought=True)
        with A.at(250, 138, rot=32):
            furn(A, "rocket", 0, 74, h=148)

    def two(A):
        den(A)
        flaps(A, 400, 530, 1.1)
        carton(A, 400, 530, 1.1, stars=True)
        p = Pet(A, "panda", "hold", 130, 580, 290)
        with p.hand():
            with A.at(10, -2, rot=58):
                A.shape(rr(-6, -44, 12, 52, 3), BLUE, rim=3, w=2)
                A.shape(poly((-6, -44), (6, -44), (0, -58)), BLUE, rim=2, w=1.6)
        c = Pet(A, "cat", "happy", 650, 580, 290)
        A.shape(limb([(596, 520), (560, 490), (524, 456)], 17, 15), ("#f3efec", "#cfc6c1", "#ffffff", "#8d827b"), rim=8)
        with A.at(712, 170, rot=14):
            A.shape(ell(0, 0, 40), YELLOW, rim=9)
            A.flat(ell(0, 0, 20), "#e6effa")
            A.line(ell(0, 0, 20), YELLOW[3], 2.4)
            A.shape(rr(34, -8, 34, 16, 2), (YELLOW[2], YELLOW[0], "#ffffff", YELLOW[3]), rim=3, w=2)

    def crew(A, x, y, s=1, mood="jump", boxed=1.25):
        """the three of them looking out of the box"""
        flaps(A, x, y, boxed)
        top = y - 190 * boxed
        clip = A.region(rr(-60, -60, W + 120, top + 74))
        for k, dx, sz in (("panda", -108, 215), ("cat", 112, 215), ("dino", 2, 235)):
            Pet(A, k, mood, x + dx, top + 96, sz, clip=clip, shadow=False)
        carton(A, x, y, boxed, ship=True, stars=True)

    def three(A):
        place(A, "space", .5)
        A.soft(rr(-80, 350, 960, 400), "#454a8e", 1, 40)
        for i in range(46):
            x, y = (i * 173 + 40) % 800, (i * 97 + 30) % 590
            A.flat(ell(x, y, 1.6 + i % 3 * .8), "#fff6d0", .85)
        moon_(A, 660, 140, 96)
        for q in (-80, 0, 80):
            flame(A, 330 + q, 520, 74, 46)
        with A.at(0, 0):
            crew(A, 330, 524, mood="laugh")
        for i, (n, x, y) in enumerate((("3", 548, 330), ("2", 624, 380), ("1", 700, 430))):
            A.shape(ell(x, y, 37), WHITE, rim=8)
            text(A, x, y, n, 46, ("#e9837f", "#e8a13d", "#7fa9d6")[i])

    def four(A):
        place(A, "yard", .4)
        house(A, 640, 460, 1.35)
        for q in (-54, 0, 54):
            flame(A, 250 + q, 402, 50, 34)
        crew(A, 250, 404, mood="happy", boxed=.95)
        arrow(A, (430, 210), (520, 220), (590, 260), w=8)
        bubble(A, 640, 120, 250, 150, 420, 140)
        A.soft(ell(640, 166, 60, 8), "#6b4a3a", .3, 4)
        A.shape("M580 118 H700 C698 158 672 172 640 172 C608 172 582 158 580 118Z", RED, rim=12)
        A.shape("M586 118 C590 78 620 66 640 66 C664 66 692 80 694 118 Q640 132 586 118Z", WHITE, rim=12)
        for a, b in ((612, 96), (640, 84), (664, 98), (630, 108), (654, 112)):
            A.line(seg((a - 3, b), (a + 4, b + 2)), "#d8cec6", 3)
        for x in (614, 640, 666):
            A.line(curve((x, 60), (x + 6, 52), (x, 44)), "#cdbfb5", 3.500, taper=True)
    return one, two, three, four


# ---------- 雪人的鼻子 ----------

def carrot(A, x, y, s=1, rot=0):
    with A.at(x, y, s=s, rot=rot):
        for r in (-24, 0, 24):
            leaf(A, 0, -34, 34, 10, r, GREEN)
        A.shape("M-17 -34 Q0 -44 17 -34 Q14 20 0 46 Q-14 20 -17 -34Z", ("#f59a4e", "#d4733a", "#ffc894", "#a8562c"), rim=8)
        for a, b in ((-12, -16), (4, 0), (-6, 16)):
            A.line(seg((a, b), (a + 10, b + 1)), "#d4733a", 3)


def snowman(A, x, y, s=1, nose=False, body=2):
    snow = ("#ffffff", "#c3d4ea", "#ffffff", "#8fa5c2")
    with A.at(x, y, s=s):
        A.soft(ell(0, 0, 110, 14), "#8ea3c4", .5, 8)
        A.shape(ell(0, -84, 98, 88), snow, rim=34)
        if body < 2:
            return
        for q in (-1, 1):
            A.line(curve((q * 82, -120), (q * 124, -150), (q * 160, -184)), BARK[1], 9, op=1)
            A.line(seg((q * 134, -158), (q * 160, -152)), BARK[1], 7, op=1)
        A.shape(ell(0, -214, 74, 68), snow, rim=28)
        for q in (-1, 1):
            A.flat(ell(q * 25, -226, 8, 9), "#4a3c40")
            A.flat(ell(q * 25 + 3, -230, 2.6), "#ffffff")
            A.soft(ell(q * 44, -202, 12, 8), "#f7a9a0", .7, 3)
        A.line("M-20 -186 Q0 -170 20 -186", "#4a3c40", 5)
        for b in (-118, -88, -58):
            A.shape(ell(0, b, 7), DARK, rim=2, w=1.4)
        A.shape("M-62 -164 Q0 -132 62 -164 L64 -146 Q0 -114 -64 -146Z", RED, rim=6)
        A.shape("M28 -140 L52 -148 L62 -92 L36 -88Z", RED, rim=6)
        if nose:
            with A.at(0, -208, rot=78, s=.92):
                A.shape("M-12 0 Q0 -10 12 0 Q10 -42 0 -66 Q-10 -42 -12 0Z", ("#f59a4e", "#d4733a", "#ffc894", "#a8562c"), rim=6, w=2)


def scarf(p, c=BLUE):
    with p.on(110, 164):
        p.A.shape("M-54 -14 Q0 14 54 -14 L56 4 Q0 32 -56 4Z", c, rim=6)
        p.A.shape("M24 10 L46 4 L52 48 L30 52Z", c, rim=6)


@story
def pic_snowman():
    def hill(A, ox=.5):
        place(A, "snow", ox)

    def flakes(A):
        for i in range(26):
            A.flat(ell((i * 131 + 60) % 800, (i * 83 + 20) % 420, 3 + i % 3), "#ffffff", .9)

    def one(A):
        hill(A, .4)
        flakes(A)
        A.fill("M-20 520 C200 480 560 500 820 470 V560 C560 590 200 570 -20 620Z", "#c9d0de", "#a3adc2", "#e6eaf2", rim=16)
        A.soft(ell(400, 548, 260, 14), "#5d6b86", .4, 8)
        A.shape("M130 540 V330 Q132 286 180 284 H600 Q640 286 652 330 L676 430 Q684 440 682 460 V540Z", YELLOW, rim=30)
        A.fill(rr(134, 450, 546, 26), RED[0], RED[1], RED[2], rim=7)
        for i, k in enumerate(("bobo", "dog", "rabbit")):
            x = 218 + i * 138
            box = rr(x - 56, 312, 112, 116, 14)
            A.shape(box, SKY, rim=14)
            Pet(A, k, "laugh" if k != "bobo" else "happy", x, 462 if k == "rabbit" else 452, 150, clip=A.region(box), shadow=False)
            A.line(box, YELLOW[3], 3)
        A.shape("M592 316 H620 L650 420 H592Z", SKY, rim=10)
        for x in (238, 574):
            A.shape(ell(x, 540, 46), DARK, rim=14)
            A.shape(ell(x, 540, 20), GREY, rim=7, w=2)
        arrow(A, (706, 380), (745, 350), (772, 300), w=8)

    def two(A):
        hill(A)
        snowman(A, 330, 470, 1.35, body=1)
        with A.at(560, 560):
            A.soft(ell(0, 0, 90, 12), "#8ea3c4", .5, 7)
            A.shape(ell(0, -70, 78, 74), ("#ffffff", "#c3d4ea", "#ffffff", "#8fa5c2"), rim=28)
        p = Pet(A, "dog", "jump", 130, 580, 290)
        scarf(p, GREEN)
        p = Pet(A, "rabbit", "jump", 700, 585, 280, flip=True)
        scarf(p)
        arrow(A, (560, 380), (500, 260), (380, 210), w=7)
        moves(A, [(596, 584, 660, 588), (470, 574, 510, 576)], "#9db0cc", 6)

    def three(A):
        hill(A, .6)
        snowman(A, 260, 560, 1.45)
        with A.at(260, 256):
            A.line(ell(0, 0, 25), "#e8923f", 5, dash=9, op=1)
        p = Pet(A, "rabbit", "hold", 590, 580, 330, flip=True)
        scarf(p)
        x, y = p.p(98, 160)
        carrot(A, x - 60, y + 34, 1.45, 78)
        arrow(A, (478, 440), (450, 300), (318, 252), w=7)

    def four(A):
        hill(A, .4)
        snowman(A, 300, 500, 1.3, nose=True)
        p = Pet(A, "dog", "jump", 110, 580, 270)
        scarf(p, GREEN)
        p = Pet(A, "rabbit", "jump", 490, 585, 260)
        scarf(p)
        b = Pet(A, "bobo", "hold", 700, 590, 260, flip=True)
        x, y = b.p(96, 130)
        x, y = x - 24, y + 66
        with A.at(x, y):
            A.soft(ell(-74, -34, 40), "#fff6c4", .9, 14)
            A.shape(rr(-50, -32, 100, 68, 10), DARK, rim=12)
            A.shape(rr(-14, -46, 34, 16, 4), DARK, rim=5, w=2)
            A.shape(ell(-4, 2, 25), GREY, rim=7)
            A.shape(ell(-4, 2, 15), BLUE, rim=5, w=2)
            A.flat(ell(-9, -4, 4.5), "#ffffff")
        for i in range(8):
            a = i * math.pi / 4
            A.line(seg((x - 78 + math.cos(a) * 16, y - 60 + math.sin(a) * 16), (x - 78 + math.cos(a) * 36, y - 60 + math.sin(a) * 36)), "#f3bd4f", 6, taper=True, op=1)
    return one, two, three, four


# ---------- 找螢火蟲 ----------

def fly(A, x, y, r=7, body=False):
    A.soft(ell(x, y, r * 4.2), "#e6f58a", .55, r * 1.9)
    A.soft(ell(x, y, r * 1.7), "#fbffc4", .95, r * .5)
    A.flat(ell(x, y, r * .75), "#fffff0")


@story
def firefly():
    NIGHT = "#6a72ae"

    def wood(A, ox=.5):
        place(A, "forest", ox)

    def moon(A, x=650, y=90):
        A.soft(ell(x, y, 60), "#fff3b0", .4, 22)
        A.flat(ell(x, y, 34), "#fff2bc")

    def one(A):
        wood(A)
        for k, x, y, s, m in (("bobo", 470, 470, 220, "happy"), ("cat", 300, 530, 240, "jump"), ("rabbit", 130, 585, 250, "jump")):
            Pet(A, k, m, x, y, s)
        A.dark(NIGHT, [(300, 450, 330, .85)])
        moon(A)
        for i in range(22):
            A.flat(star((i * 149 + 90) % 800, (i * 47 + 14) % 170, 4 + i % 3), "#fff3c4", .9)
        bubble(A, 640, 260, 210, 140, 545, 370, thought=True)
        with A.at(640, 262):
            A.soft(ell(0, 0, 66, 40), "#3f467c", 1, 6)
            for a, b in ((-34, -8), (8, 14), (34, -14), (-6, -22)):
                fly(A, a, b, 6)

    def two(A):
        wood(A, .3)
        Pet(A, "bobo", "happy", 120, 560, 210)
        p = Pet(A, "cat", "hold", 300, 580, 320)
        x, y = p.p(104, 172)
        cone = A.region(poly((x + 60, y - 22), (830, 210), (830, 520), (x + 60, y)), 6)
        A.dark("#565d9a", [cone * .95, (300, 460, 210, .85), (120, 470, 160, .75)])
        A._put((0, 0, NW, NH), cone * .3, hx("#fff3b8"))
        torch(A, x + 24, y - 6, 1.3, -6)
        q_mark(A, 430, 200, 1.4)
        arrow(A, (690, 290), (740, 340), (716, 420), w=7)
        arrow(A, (716, 420), (670, 380), (690, 290), w=7)

    def three(A):
        wood(A, .7)
        c = Pet(A, "cat", "happy", 300, 575, 300)
        b = Pet(A, "bobo", "happy", 560, 580, 300)
        A.dark("#565d9a", [(300, 460, 230, .75), (560, 460, 230, .75)])
        moon(A)
        torch(A, 420, 566, 1.3, 4, on=False)
        with A.at(420, 505):
            A.line(ell(0, 0, 30), "#e5605c", 7, op=1)
            A.line(seg((-21, -21), (21, 21)), "#e5605c", 7, op=1)
            A.fill(ell(0, 0, 1), "#ffffff")
        for i in range(3):
            A.flat(ell(388 + i * 34, 200, 10), "#dfe4ff", .95)

    def four(A):
        wood(A, .4)
        Pet(A, "cat", "jump", 200, 580, 280)
        Pet(A, "bobo", "jump", 420, 590, 250)
        Pet(A, "rabbit", "jump", 620, 585, 270)
        A.dark("#4d548f", [(200, 480, 200, .85), (420, 490, 190, .85), (620, 480, 200, .85)])
        spots = random.Random(5)
        put = []
        while len(put) < 34:
            x, y = spots.uniform(30, 770), spots.uniform(70, 545)
            if (x < 110 and y < 120) or any(math.hypot(x - a, y - b) < 66 for a, b in put) or any(math.hypot(x - a, y - b) < 78 for a, b in ((200, 440), (420, 480), (620, 450))):
                continue
            put.append((x, y))
            fly(A, x, y, 5 + len(put) % 4)
    return one, two, three, four


# ---------- 玩具換故事書 ----------

def book(A, x, y, s=1, open_=False, c=BLUE):
    with A.at(x, y, s=s):
        if open_:
            A.shape("M-66 -34 Q-34 -50 0 -34 Q34 -50 66 -34 V34 Q34 18 0 34 Q-34 18 -66 34Z", c, rim=8)
            A.shape("M-60 -36 Q-32 -50 0 -34 V28 Q-32 14 -60 28Z", CREAM, rim=6, w=2)
            A.shape("M60 -36 Q32 -50 0 -34 V28 Q32 14 60 28Z", CREAM, rim=6, w=2)
        else:
            A.shape(rr(-48, -60, 96, 120, 8), c, rim=14)
            A.fill(rr(-48, -60, 14, 120, 5), c[1], rim=4)
            A.shape(rr(-20, -40, 56, 58, 6), CREAM, rim=6, w=2)
            A.shape(star(8, -12, 20), YELLOW, rim=5, w=2)
            A.line(seg((-14, 34), (30, 34)), CREAM[0], 6, op=1)


def coin(A, x, y, r=16):
    A.shape(ell(x, y, r), YELLOW, rim=5, w=2.2)
    A.line(ell(x, y, r * .62), YELLOW[1], 2)


@story
def pic_swap():
    def market(A, ox=.4):
        place(A, "yard", ox)
        path_ground(A, "M-20 400 H820 V620 H-20Z")

    def stall(A, x0=250, x1=780, items=("teddy", "train", "ball", "blocks")):
        w = x1 - x0
        for q in (x0 + 8, x1 - 20):
            A.shape(rr(q, 130, 12, 420, 4), WOOD, rim=5)
        n = 8
        for i in range(n):
            a = x0 - 14 + (w + 28) * i / n
            b = (w + 28) / n
            A.shape(f"M{a} 100 H{a + b} V152 Q{a + b / 2} 182 {a} 152Z", RED if i % 2 else CREAM, rim=9, w=2)
        A.shape(rr(x0 - 14, 86, w + 28, 22, 8), RED, rim=7)

    def counter(A, x0=250, x1=780, y=440):
        A.shape(rr(x0 - 6, y, x1 - x0 + 12, 24, 8), WOOD, rim=8)
        quilt(A, rr(x0, y + 22, x1 - x0, 110, 4), BLUE)

    def one(A):
        market(A)
        stall(A)
        Pet(A, "rabbit", "happy", 516, 460, 270, clip=above(A, 440), shadow=False)
        counter(A)
        furn(A, "teddy", 312, 446, h=112)
        furn(A, "ball", 392, 444, h=74)
        furn(A, "train", 640, 446, w=138)
        furn(A, "blocks", 744, 446, h=78)
        for x, y, s in ((300, 290, 1.3), (650, 330, 1.3), (420, 330, 1)):
            sparkle(A, x, y, s)
        for x, y, r in ((130, 540, 26), (96, 500, 15), (170, 492, 18), (150, 578, 13)):
            A.soft(ell(x, y, r), "#ffffff", .5, 3)
            A.line(ell(x, y, r), "#7fb8da", 2.6)
        A.shape("M50 520 H210 L196 590 H64Z", MINT, rim=14)
        A.fill(ell(130, 520, 78, 13), "#e6f7ff", "#a9d3ec", rim=6)
        for x, y, r in ((92, 512, 17), (128, 504, 22), (166, 512, 16)):
            A.shape(ell(x, y, r), ("#ffffff", "#d5e9f5", "#ffffff", "#9fc4da"), rim=5, w=1.8)

    def two(A):
        market(A)
        d = Pet(A, "dog", "worry", 210, 570, 370)
        counter(A, 440, 790, 420)
        furn(A, "train", 610, 428, w=280)
        # three coins in hand, six wanted
        bubble(A, 330, 130, 380, 170, 250, 290, thought=True)
        for i in range(6):
            x, y = 222 + i * 44, 130
            if i < 2:
                coin(A, x, y, 19)
            else:
                A.line(ell(x, y, 18), "#b59a7a", 3, dash=6, op=1)
        for q in ((92, 206), (126, 210)):
            x, y = d.p(*q)
            coin(A, x, y, 17)
        A.flat(heart(610, 250, 1.8), "#ee8f9a")

    def three(A):
        market(A)
        r = Pet(A, "rabbit", "happy", 170, 565, 310)
        d = Pet(A, "dog", "happy", 640, 565, 330, flip=True)
        x, y = r.p(150, 212)
        furn(A, "train", x + 34, y + 62, w=170)
        x, y = d.p(120, 206)
        book(A, x - 20, y - 8, 1.05)
        arrow(A, (280, 250), (400, 190), (520, 250), w=11)
        arrow(A, (520, 330), (400, 385), (290, 335), w=11, col="#6fa9d8")

    def four(A):
        place(A, "yard", .8)
        tree(A, 400, 420, 330)
        r = Pet(A, "rabbit", "happy", 190, 565, 320)
        x, y = r.p(108, 206)
        book(A, x, y, 1.25, open_=True)
        Pet(A, "dog", "jump", 600, 520, 300)
        furn(A, "train", 600, 596, w=230)
        moves(A, [(440, 560, 474, 560), (430, 584, 470, 584)], w=6)
        A.flat(heart(150, 190, 1.6), "#ee8f9a")
        note(A, 480, 250, 1.3, "#7fa9d6", True)
    return one, two, three, four


# ---------- 牆上的怪獸 ----------

def coat(A, x, y, s=1, c=GREEN, shade=False):
    """a coat with a hood hanging on something; x, y is the top of the hood"""
    parts = ["M0 0 C-34 0 -44 24 -40 48 C-60 54 -84 70 -96 96 L-128 200 L-92 214 L-72 160 L-78 262 H78 L72 160 L92 214 L128 200 L96 96 C84 70 60 54 40 48 C44 24 34 0 0 0Z",
             "M-22 6 L-36 -34 L-4 -4Z", "M22 6 L36 -34 L4 -4Z"]
    with A.at(x, y, s=s):
        if shade:
            m = np.zeros((NH, NW), np.float32)
            for q in parts:
                m = np.maximum(m, A.region(q))
            return m
        for q in parts[1:]:
            A.shape(q, c, rim=6)
        A.shape(parts[0], c, rim=18)
        A.shape("M0 14 C-22 14 -28 32 -24 50 Q0 66 24 50 C28 32 22 14 0 14Z", (c[1], None, c[0], c[3]), rim=8, w=2)
        A.line(seg((0, 64), (0, 260)), c[3], 3)
        for b in (92, 140, 188, 236):
            A.shape(ell(10, b, 6.5), YELLOW, rim=3, w=1.8)
        for q in (-1, 1):
            A.shape(tf(rr(18, 176, 38, 40, 8), sx=q), c, rim=6, w=2)


@story
def monster():
    WALL, FLOOR = "#cfd8ee", "#c9a07a"

    def bedroom(A):
        room(A, WALL, FLOOR)

    def moonlight(A):
        window(A, 180, 150, 150, 150, "night")

    def shade(A, op=.62):
        """the big dark shape on the wall, thrown by the coat and the moon"""
        m = coat(A, 590, 70, 1.35, shade=True)
        A._put((0, 0, NW, NH), A._blur(m * above(A, 392), 2.5) * op, hx("#2a2c4e"))

    def one(A):
        bedroom(A)
        moonlight(A)
        in_bed(A, "leopard", "wow", 60, 560, 270, 420, BLUE)
        A.dark("#8f97c6", [(180, 150, 150), A.region(ell(590, 220, 230, 220), 40) * .75, (180, 420, 190, .75)])
        A._put((0, 0, NW, NH), A.region(poly((255, 90), (800, 0), (800, 400), (420, 400), (255, 225)), 14) * .22, hx("#eef1ff"))
        shade(A)

    def two(A):
        bedroom(A)
        bed(A, 130, 580, 560)
        p = Pet(A, "leopard", "worry", 400, 570, 400, shadow=False, clip=above(A, 455))
        quilt(A, "M190 470 C200 330 250 220 400 214 C550 220 604 330 612 470 L650 560 H150Z M190 470", BLUE)
        hole = "M400 258 C318 262 288 318 292 366 C296 410 340 424 400 424 C460 424 504 410 508 366 C512 318 482 262 400 258Z"
        A.shape(hole, ("#4f5c86", "#3b4669", "#6d7aa3", "#3b4669"), rim=20)
        Pet(A, "leopard", "worry", 418, 534, 400, shadow=False, clip=A.region(hole))
        A.line(hole, BLUE[3], 5)
        A.dark("#8f97c6", [(400, 350, 260, .8)])
        for q in (-1, 1):
            for r in (0, 20):
                A.line(curve((400 + q * (236 + r), 400), (400 + q * (246 + r), 425), (400 + q * (236 + r), 450)), "#dfe6ff", 6, taper=True)
        bubble(A, 660, 130, 230, 190, 520, 240, thought=True)
        with A.at(660, 134, s=.62):
            c = ("#7d7a9c", "#5b5878", "#a19dbd", "#4a4766")
            A.shape("M-78 96 C-92 20 -80 -70 0 -76 C80 -70 92 20 78 96 L52 76 L26 98 L0 76 L-26 98 L-52 76Z", c, rim=22)
            for q in (-1, 1):
                A.shape(tf("M34 -66 L58 -112 L66 -46Z", sx=q), c, rim=7)
                A.shape(ell(q * 27, -22, 18), WHITE, rim=4, w=2)
                A.flat(ell(q * 24, -20, 8), "#3a3340")
            A.shape("M-34 18 H34 Q30 48 0 50 Q-30 48 -34 18Z", ("#5a3444", "#432433", "#7a4a5c", "#3f2230"), rim=6, w=2)
            for q in (-16, 16):
                A.flat(poly((q - 8, 19), (q + 8, 19), (q, 32)), "#ffffff")

    def chair(A, x, y):
        for q in (-52, 44):
            A.shape(rr(x + q, y - 250, 14, 250, 5), WOOD, rim=6)
        for b in (-236, -190):
            A.shape(rr(x - 52, y + b, 110, 18, 6), WOOD, rim=6)
        A.shape(rr(x - 68, y - 124, 140, 22, 8), WOOD, rim=8)
        for q in (-62, 54):
            A.shape(rr(x + q, y - 104, 14, 104, 5), WOOD, rim=6)

    def three(A):
        bedroom(A)
        window(A, 120, 150, 120, 130, "night")
        A.shape(rr(396, 0, 6, 46), DARK, rim=2, w=1.4)
        A.shape("M352 90 C356 54 442 54 446 90Z", MINT, rim=9)
        A.shape(ell(399, 98, 20, 18), ("#fff6c8", "#f8dd86", "#ffffff", "#c9a256"), rim=5, w=2)
        A.soft(ell(399, 130, 190), "#fff3b8", .5, 70)
        chair(A, 600, 575)
        coat(A, 602, 296, .98)
        Pet(A, "leopard", "wow", 150, 580, 270)
        Pet(A, "bobo", "happy", 380, 575, 270)
        for a, b, c, d in ((484, 300, 456, 280), (478, 350, 446, 350), (724, 300, 752, 280), (730, 350, 762, 350)):
            moves(A, [(a, b, c, d)], "#e8923f", 7)

    def four(A):
        bedroom(A)
        window(A, 170, 140, 140, 130, "night")
        A.soft(ell(660, 560, 130, 12), "#4a3a4a", .35, 7)
        A.shape(rr(540, 110, 240, 446, 10), WOOD, rim=22)
        A.shape(rr(560, 134, 200, 392, 5), ("#a87a52", "#7d5636", "#c79a70", "#6d4b30"), rim=22)
        rail(A, 562, 758, 164)
        A.line(curve((660, 164), (668, 178), (660, 188)), GREY[3], 5, op=1)
        coat(A, 660, 190, .72)
        for q, sx in ((540, -1), (780, 1)):
            A.shape(poly((q, 114), (q + sx * 60, 96), (q + sx * 60, 574), (q, 550)), WOOD, rim=12)
        in_bed(A, "leopard", "sleepy", 40, 560, 270, 420, BLUE)
        A.dark("#aeb4dc", [(170, 140, 140), (660, 330, 230, .85), (160, 420, 190, .8)])
        zzz(A, 290, 300, 1.3)
    return one, two, three, four


# ---------- 等一下，電梯 ----------

def greens(A, x, y, s=1):
    """a full shopping bag"""
    with A.at(x, y, s=s):
        A.soft(ell(0, 0, 56, 8), "#6b4a3a", .3, 5)
        for a, b, r in ((-26, -92, -16), (0, -98, 4), (24, -90, 18)):
            leaf(A, a, b + 24, 66, 26, r, GREEN)
        A.shape(tf("M-9 0 Q0 -8 9 0 Q8 40 0 62 Q-8 40 -9 0Z", 34, -108, rot=14), ("#f59a4e", "#d4733a", "#ffc894", "#a8562c"), rim=5, w=2)
        A.shape("M-52 -78 H52 L46 0 H-46Z", CREAM, rim=14)
        A.shape(ell(0, -36, 19, 17), RED, rim=6, w=2)
        leaf(A, 0, -50, 15, 7, 40)
        A.line(curve((-30, -78), (-22, -112), (0, -122), (22, -112), (30, -78)), CREAM[3], 6)


@story
def lift():
    WALL = "#f4e8d6"

    def hall(A, gap, ox=560, w=300, dark=False, floor="1"):
        """the lift at ox, its doors gap wide open; returns the clip of its inside"""
        room(A, WALL, "#d9cbb8")
        A.shape(rr(ox - w / 2 - 26, 112, w + 52, 388, 8), GREY, rim=14)
        box = rr(ox - w / 2, 136, w, 362, 3)
        A.shape(box, ("#fbf0dc", "#d8c5a4", "#fffaf0", GREY[3]), rim=26)
        m = A.region(box)
        A.shape(rr(ox - 44, 62, 88, 44, 8), DARK, rim=7)
        text(A, ox, 84, floor, 32, "#ffd98a")
        A.shape(rr(ox + w / 2 + 36, 280, 34, 66, 8), WHITE, rim=6)
        A.shape(ell(ox + w / 2 + 53, 300, 9), YELLOW, rim=3, w=1.8)
        A.shape(ell(ox + w / 2 + 53, 326, 9), GREY, rim=3, w=1.8)
        return m, box

    def doors(A, m, gap, ox=560, w=300):
        for q in (-1, 1):
            x0 = ox + q * gap / 2
            x1 = ox + q * w / 2
            A.shape(rr(min(x0, x1), 136, abs(x1 - x0), 362, 1), GREY, rim=16, clip=m)
            A.line(seg((x0, 140), (x0, 496)), GREY[3], 3, clip=m)

    def panda(A, x, y, s=300, mood="happy", flip=False):
        Pet(A, "panda", mood, x, y, s, flip)
        k = s / 300
        greens(A, x - 108 * k, y + 6, 1.12 * k)
        greens(A, x + 112 * k, y + 6, 1.12 * k)

    def one(A):
        place(A, "yard", .2)
        path_ground(A, "M-20 430 H820 V620 H-20Z")
        for x, c in ((70, RED), (210, YELLOW)):
            A.shape(rr(x - 56, 270, 112, 160, 4), WOOD, rim=12)
            for i in range(4):
                a = x - 66 + i * 33
                A.shape(f"M{a} 230 H{a + 33} V262 Q{a + 16} 280 {a} 262Z", c if i % 2 else CREAM, rim=6, w=2)
            for i in range(4):
                A.shape(ell(x - 36 + i * 24, 318, 14), (RED, GREEN, ORANGE, YELLOW)[(i + (x > 100)) % 4], rim=5, w=1.8)
        panda(A, 470, 565, 330, "worry")
        drops(A, [(380, 260, 1.4), (580, 270, 1.2)], "#a9d8f0")
        for i in range(3):
            A.soft(ell(220 - i * 50, 566 + (i % 2) * 14, 17 - i * 3, 8), "#c7a36c", .6, 3)

    def two(A):
        m, box = hall(A, 250, 540)
        d = Pet(A, "dino", "happy", 530, 500, 270, clip=m, flip=True)
        doors(A, m, 236, 540)
        with A.at(-50, 0):
            A.shape(rr(712, 270, 52, 96, 10), WHITE, rim=7)
            for b in (296, 340):
                A.shape(ell(738, b, 15), YELLOW if b == 296 else GREY, rim=5, w=2)
            for q in (-1, 1):
                A.flat(poly((738 + q * 3, 289), (738 + q * 10, 296), (738 + q * 3, 303)), "#7a5a28")
            A.shape(limb([(632, 404), (676, 372), (724, 312)], 16, 13), ("#cde8d2", "#9dc6ab", "#e8f7ea", "#6f9c84"), rim=8)
            moves(A, [(762, 270, 780, 252), (768, 300, 790, 300)], "#e8923f", 6)
        panda(A, 175, 580, 270, "wow")

    def three(A):
        room(A, "#e9edf4", "#cfc3b4", skirt=False)
        for x in (200, 400, 600):
            A.line(seg((x, 0), (x, 400)), "#b9c3d3", 3)
        A.shape(rr(0, 300, 800, 14, 6), GREY, rim=5)
        panda(A, 220, 580, 290)
        Pet(A, "dino", "happy", 500, 580, 280, flip=True)
        with A.at(0, 60):
            A.shape(rr(626, 90, 140, 330, 16), WHITE, rim=14)
            A.shape(rr(652, 108, 88, 44, 6), DARK, rim=6)
            text(A, 696, 130, "5", 34, "#ffd98a")
            for i, n in enumerate("563412"):
                x, y = 664 + (i % 2) * 62, 198 + (i // 2) * 76
                on = n == "5"
                if on:
                    A.soft(ell(x, y, 40), "#ffd56b", .9, 9)
                A.shape(ell(x, y, 27), YELLOW if on else GREY, rim=8, w=2.4)
                text(A, x, y, n, 32, "#7a4a20" if on else "#5d6a80")
        A.shape(limb([(572, 486), (612, 420), (650, 286)], 17, 13), ("#cde8d2", "#9dc6ab", "#e8f7ea", "#6f9c84"), rim=8)

    def four(A):
        m, box = hall(A, 0, 620, 240, floor="5")
        doors(A, m, 0, 620, 240)
        p = Pet(A, "panda", "happy", 210, 575, 330)
        greens(A, 66, 585, 1.1)
        greens(A, 330, 590, 1.1)
        Pet(A, "dino", "jump", 580, 575, 310)
        with A.at(398, 372, rot=-14, s=1.25):
            b = ("#fbe07a", "#dcb23f", "#fff3bd", "#a07f2c")
            A.shape("M-58 -18 C-46 22 16 40 60 4 Q68 -2 62 -10 C30 8 -22 0 -42 -30 Q-56 -34 -58 -18Z", b, rim=10)
            A.shape("M-58 -18 Q-60 -36 -52 -42 L-44 -38 L-42 -28Z", BARK, rim=3, w=2)
            A.line(curve((-48, -14), (-6, 14), (52, 0)), b[1], 3, taper=True)
        A.shape(limb([(268, 474), (308, 430), (346, 388)], 18, 15), ("#5b5453", "#3d3838", "#7d7472", "#2f2a2a"), rim=8)
        for x, y, s in ((300, 210, 1.5), (420, 250, 1.1)):
            A.flat(heart(x, y, s), "#ee8f9a")
    return one, two, three, four


# ---------- 斷掉的蠟筆 ----------

CR_ = ("#ee6a62", "#c2474a", "#ffaca2", "#96393b")


def crayon(A, x, y, s=1, rot=0, part="all"):
    """point up; part: all, top, low"""
    with A.at(x, y, s=s, rot=rot):
        y0, y1 = {"all": (-70, 70), "top": (-70, 0), "low": (0, 70)}[part]
        top = [(-15, y0 + (26 if part != "low" else 0)), (-15, y1), (15, y1), (15, y0 + (26 if part != "low" else 0))]
        if part == "top":
            top = [(-15, -44), (-15, 0), (-8, -9), (0, 3), (8, -8), (15, 2), (15, -44)]
        if part == "low":
            top = [(-15, 2), (-15, 70), (15, 70), (15, 2), (8, -8), (0, 3), (-8, -9)]
        A.shape(poly(*top), CR_, rim=8)
        if part != "low":
            A.shape(poly((-11, -44), (11, -44), (5, -68), (-5, -68)), CR_, rim=5)
        a, b = {"all": (-30, 52), "top": (-32, -14), "low": (14, 54)}[part]
        A.fill(rr(-15, a, 30, b - a, 1), "#fff3e6", "#ecd2bd", rim=5)
        A.line(seg((-15, a), (15, a)), CR_[3], 2)
        A.line(seg((-15, b), (15, b)), CR_[3], 2)


def paper(A, x, y, w, h, rot=0):
    with A.at(x, y, rot=rot):
        A.soft(rr(-w / 2 + 4, -h / 2 + 6, w, h, 4), "#6b4a3a", .3, 5)
        A.shape(rr(-w / 2, -h / 2, w, h, 4), WHITE, rim=12, w=2)


def scribble_apple(A, x, y, r):
    d = tf("M0 -20 C-10 -30 -33 -27 -32 -2 C-31 20 -14 32 0 26 C14 32 31 20 32 -2 C33 -27 10 -30 0 -20Z", x, y, r / 30)
    m = A.region(d)
    A.flat(d, "#f7a9a0", .75)
    for i in range(int(r / 3.2)):
        yy = y - r + i * 7
        A.line(curve((x - r * 1.15, yy + 10), (x, yy - 6), (x + r * 1.15, yy + 8)), CR_[0], 5, op=.75, clip=m)
    A.line(d, CR_[1], max(4, r * .06), op=1)
    A.line(curve((x, y - r * .7), (x + r * .06, y - r), (x + r * .2, y - r * 1.2)), CR_[1], max(4, r * .07), op=1)


@story
def pic_crayon():
    def play(A):
        room(A, "#fdf0d0", pattern="#f1cb80")

    def one(A):
        play(A)
        window(A, 400, 130, 170, 120)
        Pet(A, "panda", "angry", 160, 560, 330)
        Pet(A, "cat", "angry", 640, 560, 330, flip=True)
        crayon(A, 350, 340, 1.35, -52, "low")
        crayon(A, 452, 330, 1.35, 60, "top")
        for i in range(8):
            a = i * math.pi / 4 + .2
            A.line(seg((402 + math.cos(a) * 30, 262 + math.sin(a) * 26), (402 + math.cos(a) * 62, 262 + math.sin(a) * 54)), "#e8923f", 8, taper=True, op=1)

    def two(A):
        play(A)
        for k, x, f in (("panda", 210, False), ("cat", 590, True)):
            Pet(A, k, "angry", x, 560, 350, flip=f, rot=-7 if not f else 7)
        for x, q in ((110, -1), (690, 1)):
            for i in range(3):
                y = 180 + i * 0
            with A.at(x, 176):
                A.shape("M-34 8 C-50 -4 -36 -26 -18 -20 C-10 -40 20 -38 24 -18 C44 -22 52 2 34 10 C20 20 -20 20 -34 8Z", ("#c9ccd8", "#9599ad", "#eceef5", "#74788c"), rim=9)
        crayon(A, 372, 560, .95, 80, "low")
        crayon(A, 432, 520, .95, 40, "top")
        A.line(seg((400, 150), (400, 440)), "#d8b98a", 5, dash=12, op=.9)

    def three(A):
        play(A)
        table(A, 400, 690, 820, 170, top=36, deep=130)
        c = Pet(A, "cat", "happy", 560, 470, 310, clip=above(A, 440), shadow=False)
        p = Pet(A, "panda", "wow", 220, 470, 310, clip=above(A, 440), shadow=False)
        paper(A, 420, 462, 280, 92)
        A.line(curve((312, 466), (350, 446), (390, 478), (430, 446), (468, 474)), CR_[0], 9, op=1)
        crayon(A, 498, 420, 1.15, -160 + 20, "top")
        crayon(A, 236, 400, 1.15, 64, "low")
        sparkle(A, 400, 300, 1.8)
        sparkle(A, 340, 250, 1.2)
        A.flat(heart(410, 190, 1.7), "#ee8f9a")

    def four(A):
        play(A)
        paper(A, 400, 260, 350, 370)
        scribble_apple(A, 400, 290, 124)
        with A.at(450, 160, rot=58):
            leaf(A, 0, 0, 62, 24, 0)
        c = Pet(A, "cat", "hold", 660, 580, 290, flip=True)
        x, y = c.p(100, 168)
        crayon(A, x - 34, y + 20, .8, -40, "top")
        p = Pet(A, "panda", "hold", 140, 580, 290)
        x, y = p.p(100, 168)
        crayon(A, x + 34, y + 14, .8, 40, "low")
        for x, y, s in ((160, 170, 1.6), (650, 190, 1.6), (90, 260, 1.1)):
            sparkle(A, x, y, s)
    return one, two, three, four


# ---------- 鹹鹹的果汁 ----------

def jar(A, x, y, s=1, c=BLUE, label=None):
    with A.at(x, y, s=s):
        A.soft(ell(0, 0, 46, 7), "#6b4a3a", .3, 4)
        A.shape("M-40 -92 H40 Q48 -84 46 -70 V-8 Q44 0 34 0 H-34 Q-44 0 -46 -8 V-70 Q-48 -84 -40 -92Z", ("#f0f7fb", "#c4d8e2", "#ffffff", "#86a2b0"), rim=12)
        A.fill("M-42 -66 H42 V-8 Q40 -4 32 -4 H-32 Q-40 -4 -42 -8Z", "#fffefa", "#e6e0d8", rim=8)
        A.shape(rr(-42, -112, 84, 24, 7), c, rim=7)
        A.line(seg((-34, -78), (-34, -20)), "#ffffff", 6, taper=True)
        if label:
            A.shape(rr(-30, -62, 60, 48, 6), WHITE, rim=5, w=2)
            if label == "candy":
                furn(A, "candy", 0, -22, w=52)
            else:
                with A.at(0, -38, rot=38, s=.92):
                    A.shape("M-10 -8 L-13 18 Q0 22 13 18 L10 -8Z", SKY, rim=4, w=1.6)
                    A.shape("M-11 -8 Q0 -24 11 -8Z", GREY, rim=3, w=1.6)
                    for a, b in ((-5, -28), (3, -32), (9, -26), (-1, -38)):
                        A.flat(ell(a, b, 2), "#7f93a8")


def juice(A, x, y, s=1, level=1.0):
    with A.at(x, y, s=s):
        A.fill("M-28 -92 H28 L23 0 H-23Z", "#eef7fb", "#c2dbe8", "#ffffff", rim=7, op=.8)
        t = -8 - 66 * level
        A.fill(poly((-24 - 2 * level, t), (24 + 2 * level, t), (21, -4), (-21, -4)), ORANGE[0], ORANGE[1], ORANGE[2], rim=8)
        A.line("M-28 -92 L-23 0 H23 L28 -92", "#86a9bd", 2.6)
        A.line(ell(0, -92, 28, 6), "#86a9bd", 2.2)


@story
def salty():
    def kitchen(A):
        tiles(A, "#fdf0dc", "#e8d2b4")

    def blender(A, x, y, s=1):
        with A.at(x, y, s=s):
            A.shape("M-44 0 L-36 -52 H36 L44 0Z", RED, rim=12)
            A.shape(ell(0, -24, 11), YELLOW, rim=4, w=2)
            A.shape("M-50 -190 H50 L36 -52 H-36Z", ("#eef7fb", "#bcd6e4", "#ffffff", "#86a9bd"), rim=10)
            A.fill("M-44 -140 H44 L34 -56 H-34Z", ORANGE[0], ORANGE[1], ORANGE[2], rim=10)
            for a, b in ((-18, -116), (14, -100), (-4, -78), (24, -124)):
                A.flat(ell(a, b, 6), "#fff0cc", .8)
            A.shape(rr(-54, -206, 108, 18, 6), RED, rim=6)
            A.line(curve((50, -170), (84, -150), (74, -96), (40, -84)), "#86a9bd", 8)

    def one(A):
        kitchen(A)
        d = Pet(A, "dog", "happy", 200, 520, 330, clip=above(A, 455), shadow=False)
        table(A, 400, 700, 840, 200, top=40, deep=90)
        blender(A, 440, 480, 1.1)
        jar(A, 590, 484, 1.15, BLUE)
        jar(A, 706, 484, 1.15, PINK)
        # a big spoon of the white stuff, and what he takes it for
        with A.at(330, 280, rot=14):
            A.shape(rr(-124, -7, 110, 14, 6), GREY, rim=5)
            A.shape(ell(14, 2, 40, 21), GREY, rim=7)
            A.shape("M-20 -4 Q14 -48 48 -4 Q14 12 -20 -4Z", ("#ffffff", "#dcd6d2", "#ffffff", "#a39a94"), rim=8, w=2)
        for i in range(9):
            A.flat(ell(366 + (i * 13) % 50, 300 + i * 6, 2.6), "#ffffff")
        bubble(A, 160, 100, 200, 140, 200, 250, thought=True)
        furn(A, "candy", 160, 134, w=130)

    def two(A):
        kitchen(A)
        window(A, 620, 160, 170, 140)
        p = Pet(A, "panda", "ouch", 390, 580, 460)
        for q, r in ((-1, 1), (1, 1)):
            x, y = p.p(118 + q * 62, 92)
            for a in (-16, 0, 16):
                A.line(seg((x, y + a), (x + q * 26, y + a * 1.8)), "#8a7a74", 5, taper=True)
        x, y = p.p(66, 196)
        juice(A, x - 10, y + 56, 1.55, .72)
        A.shape(ell(x + 14, y + 8, 34, 26, -20), ("#5b5453", "#3d3838", "#7d7472", "#2f2a2a"), rim=9)
        drops(A, [(230, 210, 1.5), (560, 220, 1.5)], "#a9d8f0")
        with A.at(130, 170):
            A.shape(ell(0, 0, 66), WHITE, rim=9, w=3)
            jar(A, 0, 44, .8, BLUE)

    def three(A):
        kitchen(A)
        window(A, 400, 150, 190, 140)
        d = Pet(A, "dog", "laugh", 190, 575, 350, rot=-6)
        p = Pet(A, "panda", "laugh", 612, 575, 350, rot=6)
        juice(A, 372, 592, 1.15, .4)
        juice(A, 442, 592, 1.15, .4)
        for x, y, s, t in ((90, 200, 1.4, True), (400, 300, 1.5, False), (710, 200, 1.4, True)):
            note(A, x, y, s, "#e9837f" if t else "#7fa9d6", t)

    def four(A):
        kitchen(A)
        Pet(A, "dog", "happy", 118, 480, 270, clip=above(A, 418), shadow=False)
        Pet(A, "panda", "happy", 690, 480, 270, clip=above(A, 418), shadow=False)
        table(A, 400, 700, 840, 200, top=40, deep=130)
        jar(A, 304, 540, 1.95, BLUE, "salt")
        jar(A, 502, 540, 1.95, PINK, "candy")
        for x, y, s in ((400, 190, 1.7), (400, 330, 1.3), (330, 240, 1)):
            sparkle(A, x, y, s)
    return one, two, three, four


# ---------- 長高了才能坐 ----------

def ruler(A, x, y, mark, h=400):
    """a tall giraffe-yellow measuring board; mark: how high a rider has to be"""
    A.soft(ell(x, y, 60, 9), "#5f6b4a", .4, 6)
    A.shape(rr(x - 34, y - h, 68, h, 10), YELLOW, rim=14)
    for i in range(int(h / 26)):
        A.line(seg((x - 34, y - 20 - i * 26), (x - (6 if i % 2 else 16), y - 20 - i * 26)), YELLOW[3], 3)
    A.shape(rr(x - 34, y - mark - 7, 190, 14, 5), RED, rim=5)


def track(A, pts, c=BLUE, legs=460):
    p = curve(*pts, n=24)
    q = p[0][0]
    for i in range(6, len(q), 22):
        A.line(seg((q[i][0], q[i][1]), (q[i][0], legs)), WHITE[3], 5, op=.7)
        A.line(seg((q[i][0], q[i][1]), (q[i][0], legs)), "#fffaf2", 2.6)
    A.line(p, c[3], 17, op=1)
    A.line(p, c[0], 12, op=1)
    A.line([(q - (0, 11), False)], RED[3], 6, op=1)
    A.line([(q - (0, 11), False)], RED[0], 3.6, op=1)


def car(A, x, y, s=1, rot=0, c=RED, rider=None, size=190, mood="jump"):
    with A.at(x, y, s=s, rot=rot):
        if rider:
            clip = A.region(rr(-200, -400, 400, 372))
            A.pic(friend(rider, mood), 0, 44, w=size, anchor=(.5, .95), clip=clip)
        for q in (-44, 44):
            A.shape(ell(q, 0, 14), DARK, rim=5, w=2)
        A.shape("M-78 -62 Q-84 -8 -62 -6 H66 Q92 -10 82 -40 Q60 -44 50 -62 Q0 -44 -78 -62Z", c, rim=12)
        A.shape(star(-18, -28, 15), YELLOW, rim=4, w=2)


@story
def pic_coaster():
    def fair(A, ox=.4):
        place(A, "fair", ox)

    def ride(A):
        track(A, [(330, 250), (420, 90), (520, 240), (600, 330), (690, 180), (770, 60), (860, 160)], legs=400)
        car(A, 455, 118, .52, 44)
        car(A, 700, 158, .5, -56, YELLOW)

    def one(A):
        fair(A)
        ride(A)
        Pet(A, "leopard", "worry", 250, 575, 280)
        ruler(A, 420, 580, 290, 390)
        A.line(seg((120, 346), (386, 346)), "#8a7a6a", 4, dash=9, op=1)
        arrow(A, (330, 338), (331, 320), (330, 300), w=6)

    def two(A):
        fair(A, .3)
        furn(A, "carousel", 430, 575, h=560)
        A.soft(ell(420, 575, 240, 18), "#5f6b4a", .3, 9)
        Pet(A, "leopard", "happy", 350, 470, 190, shadow=False, rot=-4)
        with A.at(352, 500, s=1.15):
            hs = ("#fffaf2", "#e2d0c4", "#ffffff", "#a48b7c")
            for q in (-46, -26, 30, 50):
                A.shape(limb([(q, -8), (q + 6, 26), (q - 4, 50)], 9, 7), hs, rim=5, w=2)
            A.shape(ell(0, -24, 72, 32), hs, rim=13)
            A.shape("M44 -36 C52 -76 66 -104 92 -104 C116 -102 132 -84 128 -72 C116 -62 102 -68 96 -62 C92 -40 80 -16 62 -12Z", hs, rim=11)
            A.shape("M50 -44 C52 -84 70 -112 92 -110 C78 -96 70 -72 66 -44Z", PINK, rim=6, w=2)
            A.flat(ell(102, -84, 4.5), "#46322a")
            A.shape("M-70 -30 C-100 -30 -104 0 -92 18 C-84 4 -74 0 -64 -12Z", PINK, rim=6, w=2)
            A.shape("M-34 -58 Q0 -40 32 -58 L36 -18 Q0 -4 -36 -18Z", BLUE, rim=8, w=2)
        A.shape(rr(396, 180, 10, 260, 4), YELLOW, rim=4, w=1.6)
        Pet(A, "bobo", "jump", 690, 575, 250)
        note(A, 740, 200, 1.4, "#e9837f", True)
        note(A, 160, 220, 1.3, "#7fa9d6")

    def three(A):
        fair(A)
        ride(A)
        Pet(A, "leopard", "laugh", 220, 582, 345)
        ruler(A, 420, 580, 290, 390)
        A.line(seg((120, 262), (386, 262)), "#5f9d5a", 4, dash=9, op=1)
        with A.at(560, 480):
            A.shape(ell(0, 0, 52), GREEN, rim=12)
            A.line(seg((-22, 2), (-6, 20), (26, -20)), "#ffffff", 11, op=1)
        for x, y, s in ((90, 200, 1.5), (330, 190, 1.4)):
            sparkle(A, x, y, s)

    def four(A):
        fair(A, .8)
        for x, y, s in ((120, 80, 1), (640, 60, 1.1)):
            cloud(A, x, y, s)
        track(A, [(-40, 250), (90, 300), (260, 410), (430, 470), (600, 420), (740, 260), (860, 120)], legs=620)
        car(A, 418, 454, 1.7, 2, RED, "leopard", 210)
        moves(A, [(60, 200, 190, 262), (40, 260, 150, 310), (90, 380, 200, 430)], "#ffffff", 9)
        for x, y, s in ((250, 160, 1.7), (600, 200, 1.7), (690, 120, 1.2)):
            sparkle(A, x, y, s)
    return one, two, three, four


if __name__ == "__main__":
    run()
