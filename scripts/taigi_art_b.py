#!/usr/bin/env python3
"""Pictures for 學台語's 相反詞, 心情 and 身體的感覺 (TY, 2026-12-24).

Same 繪本風 as scripts/word_art.py. The two pictures of an opposite pair show the same thing
with only that one difference (a big ball, a small ball), so the child compares and does not
name the thing. The feelings are one child whose face, colour and props change.

    python3 scripts/taigi_art_b.py                  # every picture in this part
    python3 scripts/taigi_art_b.py --sheet out.png  # also a contact sheet
"""
import base64
import io
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from word_art import LINE, THIN, SKIN, INK, rasterize, shadow, sheet, sparkle, svg_doc  # noqa: E402
from zhuyin_art import OUT  # noqa: E402

EYE="#5a4436";BL="#f7a8a0"
def pic(n,x,y,s,extra=''):
    b=io.BytesIO();Image.open(os.path.join(OUT, n + '.webp')).convert('RGBA').save(b,'PNG')
    return f'<image {extra} xlink:href="data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}" x="{x}" y="{y}" width="{s}" height="{s}"/>'
def st(w=5): return f'stroke="{EYE}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'
def head(hair="#7a4e36",top="#8fc3ea",dy=0,skin=SKIN):
    body=f'<path d="M92 388 C96 326 146 304 200 304 C254 304 304 326 308 388 Z" fill="{top}" {LINE}/>'
    ears=f'<ellipse cx="96" cy="196" rx="18" ry="24" fill="{skin}" {LINE}/><ellipse cx="304" cy="196" rx="18" ry="24" fill="{skin}" {LINE}/>'
    h=f'<ellipse cx="200" cy="184" rx="106" ry="112" fill="{skin}" {LINE}/>'
    hr=f'<path d="M94 170 C88 86 146 52 204 54 C266 54 314 96 306 172 C292 142 270 128 246 118 C214 136 160 138 134 124 C114 136 102 150 94 170 Z" fill="{hair}" {LINE}/>'
    return shadow(200,390,116,8)+body+ears+h+hr
def cheeks(o=.8,r=17,c=BL): return f'<ellipse cx="136" cy="226" rx="{r}" ry="{r*.65}" fill="{c}" opacity="{o}"/><ellipse cx="264" cy="226" rx="{r}" ry="{r*.65}" fill="{c}" opacity="{o}"/>'
def eyes(y=192,r=10): return ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*1.2}" fill="{EYE}"/><circle cx="{x+3}" cy="{y-4}" r="{r*.36}" fill="#fff"/>' for x in(160,240))
def drop(x,y,s=1,c="#8ecbf2"): return f'<path transform="translate({x} {y}) scale({s})" d="M0 -18 C10 -4 13 3 13 9 A13 13 0 0 1 -13 9 C-13 3 -10 -4 0 -18 Z" fill="{c}" stroke="#5a9fce" stroke-width="3"/>'
def bubble(inner,flip=False):
    g=f'<ellipse cx="318" cy="72" rx="76" ry="62" fill="#fff" {THIN}/><circle cx="282" cy="142" r="9" fill="#fff" {THIN}/><circle cx="268" cy="160" r="5" fill="#fff" {THIN}/>'
    return g+inner
def small(g,s=.86,dx=-16,dy=54): return f'<g transform="translate({dx} {dy}) scale({s})">{g}</g>'

def happy():
    return head(top="#f6c453")+cheeks(.9,20)+f'<path d="M144 194 q16 -20 32 0 M224 194 q16 -20 32 0" fill="none" {st(6)}/><path d="M160 226 Q200 238 240 226 Q236 272 200 272 Q164 272 160 226 Z" fill="#e97a7a" {st(4.5)}/><path d="M176 260 q24 -14 48 0 q-10 12 -24 12 q-14 0 -24 -12z" fill="#f9b7c6"/>'+sparkle(52,90,1.3)+sparkle(350,80,1.5)+sparkle(346,220,.9,"#f48f9b")
def sad():
    return head(top="#8fc3ea")+cheeks(.5)+f'<path d="M140 164 q14 -14 34 -14 M260 164 q-14 -14 -34 -14" fill="none" {st(6)}/>'+eyes(196)+drop(142,236,1.1)+drop(266,250,1.2)+f'<path d="M172 262 Q200 236 228 262" fill="none" {st(6)}/>'
def angry():
    return head(top="#e8706a",skin="#ffc9b4")+cheeks(.95,22,"#ee7d6e")+f'<path d="M134 160 L180 180 M266 160 L220 180" fill="none" {st(9)}/>'+eyes(200)+f'<path d="M168 258 Q200 232 232 258" fill="none" {st(7)}/>'+''.join(f'<path transform="translate({x} {y}) scale({k} 1)" d="M0 0 q-16 -14 0 -26 q16 -10 2 -28 M22 6 q-14 -12 0 -24" fill="none" stroke="#e8706a" stroke-width="8" stroke-linecap="round"/>' for x,y,k in((66,110,1),(334,110,-1)))
def scared():
    hands=''.join(f'<ellipse cx="{x}" cy="276" rx="26" ry="30" fill="{SKIN}" {LINE}/>' for x in(116,284))
    return head(top="#a9dcc8",skin="#fdeadb")+f'<path d="M140 146 q18 -16 36 -8 M260 146 q-18 -16 -36 -8" fill="none" {st(6)}/>'+''.join(f'<circle cx="{x}" cy="190" r="22" fill="#fff" {st(4)}/><circle cx="{x}" cy="192" r="6" fill="{EYE}"/>' for x in(158,242))+f'<path d="M172 250 q7 -12 14 0 t14 0 t14 0 t14 0" fill="none" {st(6)}/>'+hands+drop(330,130,1.1)+drop(66,150,.9)+'<path d="M34 230 q10 10 0 20 q-10 10 0 20 M366 230 q-10 10 0 20 q10 10 0 20" fill="none" stroke="#a7b8d8" stroke-width="7" stroke-linecap="round"/>'
def shy():
    hands=''.join(f'<g transform="translate({x} 262) rotate({r})"><rect x="-24" y="-34" width="48" height="66" rx="22" fill="{SKIN}" {LINE}/><path d="M-8 -30 v20 M8 -30 v20" {THIN}/></g>' for x,r in((152,24),(248,-24)))
    return head(top="#f9b7c6",skin="#ffd8c4")+cheeks(1,30,"#f28a86")+f'<path d="M146 190 q14 12 28 0 M226 190 q14 12 28 0" fill="none" {st(6)}/>'+f'<path d="M184 238 q16 12 32 0" fill="none" {st(5)}/>'+hands+'<path d="M40 150 l24 10 M36 184 h26 M360 150 l-24 10 M364 184 h-26" stroke="#f28a86" stroke-width="7" stroke-linecap="round"/>'
def hungry():
    base=head(top="#8fc3ea")+cheeks(.5)+f'<path d="M140 168 q14 -12 32 -10 M260 168 q-14 -12 -32 -10" fill="none" {st(6)}/>'+eyes(196)+f'<path d="M180 254 Q200 238 220 254" fill="none" {st(6)}/>'+drop(228,266,.7)
    hand=f'<ellipse cx="172" cy="366" rx="28" ry="18" fill="{SKIN}" {LINE}/><ellipse cx="228" cy="366" rx="28" ry="18" fill="{SKIN}" {LINE}/><path d="M150 334 l10 -12 l10 12 l10 -12 l10 12 M210 334 l10 -12 l10 12 l10 -12 l10 12" fill="none" stroke="#e8706a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    return small(base+hand)+bubble(pic('rice-bowl',272,22,94))
def full():
    belly=(shadow(200,390,130,8)+f'<path d="M160 186 C70 206 40 388 200 390 C360 388 330 206 240 186 Z" fill="#f6c453" {LINE}/>'
      f'<path d="M160 262 q40 20 80 0" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".55"/>')
    hd=(f'<g transform="translate(56 -18) scale(.72)"><ellipse cx="96" cy="196" rx="18" ry="24" fill="{SKIN}" {LINE}/><ellipse cx="304" cy="196" rx="18" ry="24" fill="{SKIN}" {LINE}/><ellipse cx="200" cy="184" rx="106" ry="112" fill="{SKIN}" {LINE}/>'
      f'<path d="M94 170 C88 86 146 52 204 54 C266 54 314 96 306 172 C292 142 270 128 246 118 C214 136 160 138 134 124 C114 136 102 150 94 170 Z" fill="#7a4e36" {LINE}/>'
      +cheeks(.9,20)+f'<path d="M142 188 q17 -18 34 0 M224 188 q17 -18 34 0" fill="none" {st(7)}/><path d="M166 232 Q200 268 234 232" fill="none" {st(7)}/><circle cx="246" cy="236" r="6" fill="#fff" {st(2.5)}/></g>')
    arm=''.join(f'<g transform="translate({x} 326) scale({k} 1)"><path d="M-46 -96 Q-92 -8 -8 2" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/><path d="M-46 -96 Q-92 -8 -8 2" fill="none" stroke="#ffd978" stroke-width="30" stroke-linecap="round"/><ellipse cx="-2" cy="2" rx="24" ry="20" fill="{SKIN}" {LINE}/></g>' for x,k in((168,1),(232,-1)))
    bowl=lambda x,y:f'<g transform="translate({x} {y}) scale(.9)"><path d="M-34 0 H34 Q30 34 0 34 Q-30 34 -34 0Z" fill="#fff" {LINE}/><ellipse cx="0" cy="0" rx="34" ry="8" fill="#f3e9da" {THIN}/><path d="M-26 16 q26 8 52 0" fill="none" stroke="#8fc3ea" stroke-width="5"/></g>'
    return belly+hd+arm+bowl(362,356)+bowl(362,330)+bowl(362,304)
def thirsty():
    base=head(top="#a9dcc8",skin="#ffd3b8")+cheeks(.9,20,"#ee8d7e")+f'<path d="M144 196 q16 10 32 0 M224 196 q16 10 32 0" fill="none" {st(6)}/><path d="M170 238 Q200 226 230 238 Q226 262 200 262 Q174 262 170 238Z" fill="#c9605f" {st(4)}/><path d="M184 250 q16 -8 32 0 V282 a16 16 0 0 1 -32 0 Z" fill="#f79aa5" {st(4)}/>'+drop(112,150,.8)+drop(286,152,.8)
    cup=f'<path d="M290 34 H346 L338 112 H298 Z" fill="#eaf6ff" {THIN}/><path d="M293 58 H343 L338 112 H298 Z" fill="#8ecbf2"/><path d="M290 34 H346 L338 112 H298 Z" fill="none" {THIN}/>'
    return small(base)+bubble(cup)
def big():
    return pic('ball',84,62,316)+pic('mouse',2,268,116)
def tiny():
    return pic('ball',214,300,76)+pic('mouse',80,262,116)
def cup(hot):
    c="#ef8068" if hot else "#7fbce8"; l="#a8653f" if hot else "#bfe3fa"
    g=shadow(200,368,110,10)+f'<path d="M286 210 q62 -6 58 46 q-4 46 -70 44" fill="none" stroke="{INK}" stroke-width="24"/><path d="M286 210 q62 -6 58 46 q-4 46 -70 44" fill="none" stroke="{c}" stroke-width="14"/><path d="M96 176 H298 V300 Q296 364 230 364 H164 Q98 364 96 300 Z" fill="{c}" {LINE}/><ellipse cx="197" cy="176" rx="101" ry="24" fill="#fff" {LINE}/><ellipse cx="197" cy="180" rx="84" ry="16" fill="{l}"/><path d="M118 220 v70" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".6"/>'
    if hot: g+=''.join(f'<path d="M{x} 142 q-22 -24 0 -48 q22 -24 0 -50" fill="none" stroke="#ef8068" stroke-width="12" stroke-linecap="round" opacity="{o}"/>' for x,o in((140,.6),(198,.9),(256,.6)))+f'<path d="M190 236 C214 262 236 276 226 306 C220 326 178 328 170 304 C164 286 180 280 178 262 C186 268 190 256 190 236Z" fill="#ffd36b" {THIN}/>'
    else:
        g+=''.join(f'<g transform="translate({x} {y}) rotate({r})"><rect x="-27" y="-27" width="54" height="54" rx="10" fill="#e6f6ff" stroke="#5a9fce" stroke-width="5"/><path d="M-14 -12 h14" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>' for x,y,r in((150,156,-14),(208,140,12),(250,164,-8)))
        g+='<g transform="translate(198 286)" stroke="#fff" stroke-width="9" stroke-linecap="round">'+''.join(f'<path transform="rotate({a})" d="M0 0 V-40 M-11 -32 L0 -22 L11 -32" fill="none"/>' for a in range(0,360,60))+'</g>'
    return g
def many(n):
    pos=[(44,222),(112,240),(184,240),(252,222),(78,158),(148,170),(218,158),(114,100),(182,100)] if n>1 else [(148,226)]
    pl=f'<ellipse cx="200" cy="310" rx="184" ry="52" fill="#fff" {LINE}/><ellipse cx="200" cy="306" rx="140" ry="34" fill="none" stroke="#bcd7f5" stroke-width="6"/>'
    return shadow(200,366,160,10)+pl+''.join(pic('apple',x,y,104) for x,y in reversed(pos))

def teeth(y):
    """Gritted teeth: a small white mouth with lines."""
    return (f'<rect x="164" y="{y}" width="72" height="30" rx="13" fill="#fff" {st(5)}/>'
            f'<path d="M166 {y + 15} H234 M182 {y + 1} V{y + 29} M200 {y + 1} V{y + 29} M218 {y + 1} V{y + 29}" fill="none" {st(3.5)}/>')


# ---------- 相反詞 ----------
HAIR = "#7a4e36"


def zig(x, y, s=1.0, c="#e8706a"):
    return f'<path transform="translate({x} {y}) scale({s})" d="M-14 -20 L4 -6 L-6 2 L14 20" fill="none" stroke="{c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'


def balloon(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M0 62 q-14 34 4 60 q12 22 -4 44" fill="none" {THIN}/>'
            f'<path d="M0 60 C-46 40 -58 6 -54 -16 C-48 -48 -24 -62 0 -62 C24 -62 48 -48 54 -16 C58 6 46 40 0 60 Z" fill="#ef8068" {LINE}/>'
            f'<path d="M-9 68 L0 58 L9 68 Z" fill="#ef8068" {THIN}/><path d="M-32 -20 q4 -20 20 -26" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/></g>')


def grass(y=352):
    return f'<path d="M10 {y} Q200 {y - 24} 390 {y} V392 H10 Z" fill="#bfe3a8" stroke="#9cc98a" stroke-width="4" stroke-linejoin="round"/>'


def high():
    return grass() + pic("house", 14, 196, 176) + balloon(292, 74) + "".join(
        f'<path d="M{x} 300 v-52 M{x - 14} 264 l14 -18 l14 18" fill="none" stroke="#5a9fce" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"/>' for x, o in ((292, .9),))


def low():
    return grass() + pic("house", 14, 196, 176) + balloon(292, 226, .82)


def pencil(length):
    x0 = 200 - length / 2
    x1 = 200 + length / 2
    return (shadow(200, 262, length / 2, 9)
            + f'<rect x="{x0}" y="166" width="30" height="68" rx="12" fill="#f48f9b" {LINE}/>'
            + f'<rect x="{x0 + 28}" y="166" width="18" height="68" fill="#cfd6e2" {LINE}/>'
            + f'<rect x="{x0 + 46}" y="166" width="{length - 46 - 52}" height="68" fill="#f6c453" {LINE}/>'
            + f'<path d="M{x0 + 50} 189 H{x1 - 54} M{x0 + 50} 212 H{x1 - 54}" stroke="#dba53a" stroke-width="4"/>'
            + f'<path d="M{x1 - 52} 166 L{x1} 200 L{x1 - 52} 234 Z" fill="#f3d9b5" {LINE}/>'
            + f'<path d="M{x1 - 18} 188 L{x1} 200 L{x1 - 18} 212 Z" fill="#5a4436"/>')


def lift(heavy):
    """The same child with a rock, or a feather, held up over the head."""
    face_ = (cheeks(.95, 22, "#ee7d6e") + f'<path d="M140 172 L176 186 L140 200 M260 172 L224 186 L260 200" fill="none" {st(6)}/>'
             + teeth(230) + drop(94, 120, 1.1) + drop(306, 120, 1.1)
             if heavy else cheeks(.9, 20) + f'<path d="M144 194 q16 -20 32 0 M224 194 q16 -20 32 0" fill="none" {st(6)}/><path d="M168 236 Q200 262 232 236" fill="none" {st(6)}/>')
    body = f'<g transform="translate(60 138) scale(.7)">{head(top="#8fc3ea", skin="#ffc9b4" if heavy else SKIN)}{face_}</g>'
    if heavy:
        arms = "".join(f'<path d="M{a} 372 Q{b} 270 {c} 158" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/><path d="M{a} 372 Q{b} 270 {c} 158" fill="none" stroke="{SKIN}" stroke-width="25" stroke-linecap="round"/>' for a, b, c in ((132, 70, 96), (268, 330, 304)))
        rock = (f'<path d="M58 150 C40 96 84 30 150 26 C196 8 262 14 296 46 C350 62 366 118 338 150 C300 168 96 168 58 150 Z" fill="#a9adb8" {LINE}/>'
                '<path d="M96 76 q26 -26 60 -26" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".6"/>'
                f'<path d="M214 60 l22 26 l-10 26 M292 92 l-22 14" fill="none" {THIN}/>')
        return arms + body + rock
    arm = f'<path d="M268 372 Q346 300 318 196" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/><path d="M268 372 Q346 300 318 196" fill="none" stroke="{SKIN}" stroke-width="25" stroke-linecap="round"/>'
    return (body + arm + f'<g transform="rotate(24 316 90)">{pic("feather", 236, 10, 160)}</g>'
            + '<path d="M214 70 q-16 12 0 24 M196 96 q-14 10 0 20" fill="none" stroke="#a7b8d8" stroke-width="7" stroke-linecap="round"/>')


def fast():
    lines = "".join(f'<path d="M{a} {y} H{b}" stroke="#8ecbf2" stroke-width="10" stroke-linecap="round"/>' for a, b, y in ((16, 108, 150), (34, 98, 200), (10, 112, 250), (40, 104, 300)))
    dust = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#efe4d3" {THIN}/>' for x, y, r in ((60, 346, 16), (92, 352, 22), (124, 346, 15)))
    return shadow(250, 366, 110, 9) + lines + dust + f'<g transform="rotate(14 250 220)">{pic("rabbit", 98, 54, 300)}</g>'


def slow():
    dots = "".join(f'<ellipse cx="{x}" cy="352" rx="9" ry="6" fill="#c9b49a"/>' for x in (26, 54, 82))
    return dots + pic("turtle", 76, 70, 310)


def towel(wet):
    bar = f'<path d="M40 70 H360" stroke="{INK}" stroke-width="18" stroke-linecap="round"/><path d="M40 70 H360" stroke="#d9a877" stroke-width="9" stroke-linecap="round"/>'
    c = "#5f9fd0" if wet else "#a9d4f3"
    edge = "Q118 312 136 296 T172 296 T208 296 T244 296 T282 292" if wet else "H282"
    cloth = f'<path d="M118 62 H282 V292 {"" if not wet else ""} L282 292 H118 Z" fill="{c}" {LINE}/><path d="M118 250 H282 M118 268 H282" stroke="#fff" stroke-width="6" opacity=".8"/>'
    if wet:
        folds = f'<path d="M156 84 V240 M200 84 V240 M244 84 V240" stroke="#3f7cab" stroke-width="5" stroke-linecap="round" opacity=".6"/>'
        water = drop(142, 322, 1.2) + drop(200, 330, 1.4) + drop(256, 320, 1.2) + drop(172, 350, .8)
        pool = '<ellipse cx="200" cy="374" rx="120" ry="16" fill="#8ecbf2" stroke="#5a9fce" stroke-width="4"/>'
        return bar + cloth + folds + pool + water
    return bar + cloth + pic("sun", 262, 78, 132) + '<path d="M84 180 q-14 14 0 28 q14 14 0 28 M52 170 q-14 14 0 28 q14 14 0 28" fill="none" stroke="#f0b429" stroke-width="7" stroke-linecap="round"/>' + f'<path d="M148 100 q4 -14 20 -16" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".9"/>'


def shoe(new):
    a, b = ("#ef6f6c", "#fff") if new else ("#b9a08c", "#d8cbb8")
    g = (shadow(200, 324, 160, 10)
         + f'<path d="M52 158 C80 176 128 172 150 142 C176 196 236 214 312 226 C348 232 358 260 354 286 H50 C42 240 44 196 52 158 Z" fill="{a}" {LINE}/>'
         + f'<path d="M46 282 H356 Q360 318 336 318 H64 Q42 318 46 282 Z" fill="{b}" {LINE}/>'
         + f'<path d="M160 176 l24 -18 M184 194 l24 -18 M212 208 l22 -18" stroke="{b}" stroke-width="11" stroke-linecap="round"/>'
         + f'<path d="M288 224 Q290 262 352 264" fill="none" {THIN}/>')
    if new:
        return g + '<path d="M72 204 q-6 30 0 54" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>' + sparkle(330, 120, 2) + sparkle(250, 86, 1.4) + sparkle(56, 100, 1.5)
    hole = f'<path d="M306 236 q20 -8 34 8 q8 18 -8 26 q-26 2 -32 -10 q-4 -16 6 -24 Z" fill="#5a4436" {THIN}/><ellipse cx="322" cy="256" rx="14" ry="10" fill="{SKIN}" {THIN}/>'
    patch = f'<g transform="rotate(-10 110 228)"><rect x="80" y="204" width="62" height="50" rx="6" fill="#8fb7a4" {THIN}/><path d="M86 198 v12 M104 198 v12 M122 198 v12 M86 248 v12 M104 248 v12 M122 248 v12" {THIN}/></g>'
    dirt = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * .6}" fill="#8a6a4d" opacity=".7"/>' for x, y, r in ((196, 252, 16), (232, 236, 9), (96, 300, 14), (250, 302, 18)))
    return g + dirt + patch + hole + f'<path d="M204 178 q30 -30 20 -56" fill="none" stroke="{b}" stroke-width="7" stroke-linecap="round"/>'


def taste(sweet):
    if sweet:
        f = cheeks(1, 22) + f'<path d="M144 192 q16 -20 32 0 M224 192 q16 -20 32 0" fill="none" {st(6)}/><path d="M162 232 Q200 272 238 232" fill="none" {st(6)}/><path d="M206 250 q16 22 32 -8" fill="#f79aa5" {st(4)}/>'
        return small(head(top="#f6c453") + f, .84, -20, 60) + pic("candy", 214, -4, 180) + "".join(f'<path transform="translate({x} {y}) scale({s})" d="M0 12 C-22 -2 -16 -20 0 -10 C16 -20 22 -2 0 12 Z" fill="#f48f9b"/>' for x, y, s in ((40, 70, 1.3), (186, 38, 1), (330, 230, 1.2)))
    f = cheeks(.4) + f'<path d="M138 178 L178 192 L140 204 M262 178 L222 192 L260 204" fill="none" {st(6)}/><path d="M160 244 q10 -14 20 0 t20 0 t20 0 t20 0" fill="none" {st(6)}/><path d="M186 250 h28 v22 a14 14 0 0 1 -28 0 Z" fill="#9dc183" {st(4)}/>'
    return small(head(top="#8fc3ea", skin="#e8ecc4") + f, .84, -20, 60) + pic("bitter-melon", 216, 0, 176)


def smell(good):
    if good:
        f = cheeks(1, 20) + f'<path d="M142 196 q18 -18 36 0 M222 196 q18 -18 36 0" fill="none" {st(6)}/><path d="M170 244 Q200 266 230 244" fill="none" {st(6)}/>'
        air = "".join(f'<path d="M{x} {y} q-14 -14 0 -26 q14 -14 0 -28" fill="none" stroke="#f79ab6" stroke-width="8" stroke-linecap="round"/>' for x, y in ((236, 150), (262, 130)))
        return small(head(top="#a9dcc8") + f, .84, -26, 60) + pic("flower", 226, 130, 190) + air
    f = cheeks(.4) + f'<path d="M138 178 L178 192 L140 204 M262 178 L222 192 L260 204" fill="none" {st(6)}/><path d="M172 262 Q200 244 228 262" fill="none" {st(6)}/>'
    hand = f'<path d="M150 330 Q150 270 190 236" fill="none" stroke="{INK}" stroke-width="42" stroke-linecap="round"/><path d="M150 330 Q150 270 190 236" fill="none" stroke="{SKIN}" stroke-width="32" stroke-linecap="round"/><ellipse cx="190" cy="222" rx="13" ry="22" fill="{SKIN}" {THIN}/><ellipse cx="211" cy="222" rx="13" ry="22" fill="{SKIN}" {THIN}/>'
    air = "".join(f'<path d="M{x} {y} q-16 -16 0 -32 q16 -16 0 -32" fill="none" stroke="#9fb84a" stroke-width="9" stroke-linecap="round"/>' for x, y in ((276, 176), (312, 166), (348, 176)))
    flies = "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="#5a4436"/><ellipse cx="{x - 5}" cy="{y - 7}" rx="6" ry="3.5" fill="#dbe9f3" stroke="#5a4436" stroke-width="2"/>' for x, y in ((250, 128), (376, 120)))
    return small(head(top="#a9dcc8", skin="#e8ecc4") + f + hand, .84, -26, 60) + pic("socks", 230, 178, 176) + air + flies


def room(lit):
    wall = "#fff1bf" if lit else "#3d4668"
    line = LINE if lit else 'stroke="#222a45" stroke-width="5" stroke-linejoin="round"'
    glow = '<circle cx="200" cy="150" r="120" fill="#fff7d6"/><circle cx="200" cy="150" r="82" fill="#ffe99a"/>' if lit else ""
    shade = "#ffd34d" if lit else "#59628a"
    rays = '<path d="M200 262 v26 M118 232 l-18 20 M282 232 l18 20 M86 160 h-28 M314 160 h28" stroke="#f0b429" stroke-width="9" stroke-linecap="round"/>' if lit else ""
    bulb = f'<circle cx="200" cy="184" r="18" fill="{"#fffbe6" if lit else "#7c86ad"}" {line}/>'
    lamp = f'<path d="M200 26 V96" {line}/><path d="M166 96 H234 L270 178 H130 Z" fill="{shade}" {line}/>'
    bed = f'<rect x="60" y="312" width="280" height="46" rx="12" fill="{"#8fc3ea" if lit else "#4c567d"}" {line}/><rect x="74" y="288" width="78" height="38" rx="14" fill="{"#fff" if lit else "#6b759c"}" {line}/>'
    eyes_ = "" if lit else '<g fill="#fff"><ellipse cx="246" cy="296" rx="9" ry="11"/><ellipse cx="274" cy="296" rx="9" ry="11"/></g><g fill="#222a45"><circle cx="247" cy="297" r="4.5"/><circle cx="273" cy="297" r="4.5"/></g>'
    return f'<rect x="22" y="22" width="356" height="356" rx="30" fill="{wall}" {line}/>' + glow + rays + bulb + lamp + bed + eyes_


def glass(full_):
    body = 'M112 60 H288 L268 350 Q266 364 250 364 H150 Q134 364 132 350 Z'
    water = '<path d="M116 92 Q158 78 200 92 T284 92 L267 348 Q266 360 250 360 H150 Q134 360 133 348 Z" fill="#8ecbf2"/><path d="M116 92 Q158 78 200 92 T284 92" fill="none" stroke="#5a9fce" stroke-width="5"/>' + drop(96, 120, 1.1) + drop(306, 128, 1.1) if full_ else ""
    return (shadow(200, 372, 90, 9) + f'<path d="{body}" fill="{"#eaf6ff" if full_ else "#fbfdff"}"/>' + water + f'<path d="{body}" fill="none" {LINE}/>'
            + '<path d="M142 120 L152 300" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".75"/>'
            + ("" if full_ else '<path d="M142 120 L152 300" stroke="#cfe0ea" stroke-width="7" stroke-linecap="round"/>'))


def house_at(far_):
    sky = f'<rect x="20" y="20" width="360" height="360" rx="30" fill="#dff1fb" {LINE}/>'
    land = f'<path d="M22 190 Q120 160 200 186 T378 180 V352 Q378 378 350 378 H50 Q22 378 22 350 Z" fill="#bfe3a8" stroke="#9cc98a" stroke-width="4"/>'
    if far_:
        road = '<path d="M130 378 C150 300 250 280 214 236 C196 214 206 200 212 190 H222 C222 204 226 212 246 236 C300 296 260 320 290 378 Z" fill="#f1dfc0" stroke="#d2b98f" stroke-width="4"/>'
        return sky + land + road + pic("house", 186, 130, 66) + '<path d="M60 90 q14 -18 30 -4 q20 -10 26 10 h-62 q-6 -2 6 -6Z" fill="#fff"/>'
    road = '<path d="M130 378 L160 340 H236 L290 378 Z" fill="#f1dfc0" stroke="#d2b98f" stroke-width="4"/>'
    return sky + land + road + pic("house", 40, 24, 320)


def book(h):
    y = 300 - h
    pages = "".join(f'<path d="M76 {y + 14 + i * 13} H318" stroke="#d8c9b0" stroke-width="3"/>' for i in range(max(1, int((h - 12) / 13))))
    return (shadow(200, 316, 160, 10)
            + f'<rect x="66" y="{y}" width="262" height="{h}" fill="#fff8ea" {LINE}/>' + pages
            + f'<path d="M338 {y - 18} H76 Q44 {y - 18} 44 {y + 6} V{300 - 6} Q44 {300 + 12} 76 {300 + 12} H338 V{300 - 4} H78 Q62 {300 - 4} 62 {300 - 14} V{y + 12} Q62 {y} 78 {y} H338 Z" fill="#e8706a" {LINE}/>')


def car_top(x, y, c):
    return (f'<g transform="translate({x} {y})"><rect x="-30" y="-52" width="60" height="104" rx="22" fill="{c}" {LINE}/>'
            f'<path d="M-20 -22 Q0 -34 20 -22 L16 -6 H-16 Z M-18 32 Q0 40 18 32 L15 20 H-15 Z" fill="#dff1fb" {THIN}/></g>')


def road(wide_):
    g = f'<rect x="20" y="20" width="360" height="360" rx="30" fill="#bfe3a8" {LINE}/>'
    if wide_:
        g += '<rect x="50" y="23" width="300" height="354" fill="#c9ccd6"/><path d="M50 23 V377 M350 23 V377" stroke="#fff" stroke-width="7"/>'
        g += '<path d="M150 40 V377 M250 40 V377" stroke="#fff" stroke-width="7" stroke-dasharray="30 24"/>'
        return g + car_top(100, 240, "#ef8068") + car_top(200, 150, "#f6c453") + car_top(300, 250, "#8fc3ea")
    g += '<rect x="158" y="23" width="84" height="354" fill="#c9ccd6"/><path d="M158 23 V377 M242 23 V377" stroke="#fff" stroke-width="6"/>'
    return g + car_top(200, 200, "#f6c453") + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#8fd07d" {THIN}/>' for x, y, r in ((72, 90, 30), (112, 128, 24), (70, 280, 32), (116, 320, 22), (300, 70, 28), (332, 118, 24), (296, 220, 30), (336, 300, 28)))


def poke(x, y, r):
    """A pointing hand, the fingertip at x, y."""
    return (f'<g transform="translate({x} {y}) rotate({r})"><rect x="-15" y="-104" width="30" height="108" rx="15" fill="{SKIN}" {LINE}/>'
            f'<rect x="-34" y="-150" width="76" height="72" rx="26" fill="{SKIN}" {LINE}/><path d="M-6 -84 v14 M14 -84 v14" {THIN}/>'
            f'<rect x="-26" y="-196" width="60" height="52" rx="10" fill="#8fc3ea" {LINE}/></g>')


def soft():
    p = (f'<path d="M44 212 Q40 184 72 188 Q132 196 156 214 Q200 296 244 214 Q268 196 328 188 Q360 184 356 212 Q368 280 356 340 Q354 366 326 360 Q200 346 74 360 Q46 366 44 340 Q32 280 44 212 Z" fill="#c9e4fb" {LINE}/>'
         '<path d="M74 218 Q66 280 76 332 M326 218 Q334 280 324 332" fill="none" stroke="#8fbde3" stroke-width="5" stroke-dasharray="10 10" stroke-linecap="round"/>')
    return shadow(200, 372, 160, 9) + p + poke(200, 252, 0) + '<path d="M120 172 q-12 -14 -26 -10 M280 172 q12 -14 26 -10" fill="none" stroke="#8fbde3" stroke-width="7" stroke-linecap="round"/>'


def hard():
    r = (f'<path d="M50 350 C30 290 74 226 146 222 C190 206 264 212 296 238 C352 254 376 318 350 350 C300 372 100 372 50 350 Z" fill="#a9adb8" {LINE}/>'
         '<path d="M92 276 q22 -26 54 -28" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".6"/>'
         f'<path d="M246 270 l24 22 l-8 28 M316 300 l-18 14" fill="none" {THIN}/>')
    hit = '<path d="M150 186 l-30 -18 M160 160 l-18 -28 M250 186 l30 -18 M240 160 l18 -28" stroke="#f0b429" stroke-width="10" stroke-linecap="round"/>'
    return shadow(200, 372, 160, 9) + r + poke(200, 208, 0) + hit


def clean():
    return pic("hand", 40, 40, 320) + sparkle(70, 90, 2) + sparkle(338, 130, 2) + sparkle(326, 300, 1.4, "#8ecbf2") + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e6f6ff" stroke="#8ecbf2" stroke-width="4" opacity=".95"/>' for x, y, r in ((62, 300, 20), (92, 338, 12), (350, 60, 14)))


def dirty():
    mud = "".join(f'<path transform="translate({x} {y}) scale({s})" d="M-20 -4 Q-22 -18 -6 -16 Q4 -28 14 -14 Q28 -10 20 4 Q24 18 6 14 Q-6 24 -14 12 Q-28 10 -20 -4 Z" fill="#8a6a4d" stroke="#6d523a" stroke-width="3"/>' for x, y, s in ((196, 232, 1.7), (250, 282, 1.3), (214, 122, .9), (170, 146, .8), (258, 138, .85), (104, 214, .9), (214, 300, .9), (292, 170, .7)))
    flies = "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#5a4436"/><ellipse cx="{x - 6}" cy="{y - 8}" rx="8" ry="4.5" fill="#dbe9f3" stroke="#5a4436" stroke-width="2.5"/>' for x, y in ((60, 110), (346, 96), (330, 330)))
    return pic("hand", 40, 40, 320) + mud + flies


def path_(curved):
    d = "M200 372 C200 300 70 300 90 230 C108 170 300 196 306 120 C308 80 260 60 250 28" if curved else "M200 372 V28"
    return (f'<rect x="20" y="20" width="360" height="360" rx="30" fill="#bfe3a8" {LINE}/><g fill="none" stroke-linecap="butt">'
            f'<path d="{d}" stroke="#8d93a3" stroke-width="76"/><path d="{d}" stroke="#c9ccd6" stroke-width="66"/><path d="{d}" stroke="#fff" stroke-width="7" stroke-dasharray="24 20"/></g>'
            f'<rect x="20" y="20" width="360" height="360" rx="30" fill="none" {LINE}/>')


def door(open_):
    frame = f'<rect x="92" y="34" width="216" height="330" rx="10" fill="#c4935f" {LINE}/>'
    floor = shadow(200, 372, 140, 9)
    if open_:
        inside = f'<rect x="112" y="54" width="176" height="310" fill="#dff1fb" {LINE}/><path d="M114 270 Q200 236 286 270 V362 H114 Z" fill="#bfe3a8"/><circle cx="246" cy="110" r="24" fill="#ffd34d"/>'
        leaf = f'<path d="M112 54 L28 84 V384 L112 364 Z" fill="#e2ac74" {LINE}/><path d="M96 92 L44 108 V206 L96 196 Z M96 224 L44 236 V340 L96 326 Z" fill="none" {THIN}/><circle cx="42" cy="222" r="9" fill="#f6c453" {THIN}/>'
        return floor + frame + inside + leaf
    leaf = f'<rect x="112" y="54" width="176" height="310" fill="#e2ac74" {LINE}/><rect x="136" y="80" width="128" height="106" rx="8" fill="none" {THIN}/><rect x="136" y="224" width="128" height="112" rx="8" fill="none" {THIN}/><circle cx="268" cy="206" r="11" fill="#f6c453" {THIN}/>'
    return floor + frame + leaf


# ---------- 心情 ----------
def like():
    f = cheeks(1, 22) + f'<path d="M144 188 q16 -20 32 0 M224 188 q16 -20 32 0" fill="none" {st(6)}/><path d="M168 230 Q200 256 232 230" fill="none" {st(6)}/>'
    hearts = "".join(f'<path transform="translate({x} {y}) scale({s})" d="M0 14 C-26 -4 -18 -24 0 -12 C18 -24 26 -4 0 14 Z" fill="#ef6f8a" stroke="#c94f6b" stroke-width="2"/>' for x, y, s in ((58, 96, 1.7), (340, 84, 2), (352, 180, 1.2), (44, 184, 1)))
    arms = "".join(f'<path d="M{a} 372 Q{b} 330 {c} 326" fill="none" stroke="{INK}" stroke-width="36" stroke-linecap="round"/><path d="M{a} 372 Q{b} 330 {c} 326" fill="none" stroke="#f6a9b9" stroke-width="26" stroke-linecap="round"/><ellipse cx="{c}" cy="324" rx="18" ry="16" fill="{SKIN}" {THIN}/>' for a, b, c in ((106, 110, 158), (294, 290, 242)))
    return head(top="#f6a9b9", dy=0) + f + pic("bear", 112, 232, 176) + arms + hearts


def worried():
    f = cheeks(.4) + f'<path d="M138 172 q14 -16 36 -16 M262 172 q-14 -16 -36 -16" fill="none" {st(7)}/>' + eyes(198, 9) + f'<path d="M176 250 Q200 238 224 252" fill="none" {st(6)}/>'
    hand = f'<path d="M322 392 Q330 320 282 262" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/><path d="M322 392 Q330 320 282 262" fill="none" stroke="{SKIN}" stroke-width="30" stroke-linecap="round"/>'
    knot = '<path d="M150 34 c-30 -30 40 -46 44 -12 c4 30 -50 26 -34 -4 c18 -30 74 -16 60 14 c-14 24 -52 0 -26 -20 c22 -18 58 2 48 22" fill="none" stroke="#7d6a8f" stroke-width="7" stroke-linecap="round"/>'
    return f'<g transform="translate(20 40) scale(.9)">{head(top="#b9a7dd")}{f}{hand}</g><g transform="translate(-96 -6) scale(1.5)">{knot}</g>'


def nervous():
    f = (cheeks(.7, 18) + f'<path d="M142 158 q16 -12 34 -6 M258 158 q-16 -12 -34 -6" fill="none" {st(6)}/>' + eyes(190, 8)
         + teeth(228))
    sweat = drop(104, 132, 1.1) + drop(300, 124, 1.2) + drop(278, 92, .8)
    heart = f'<path transform="translate(200 346) scale(1.7)" d="M0 14 C-26 -4 -18 -24 0 -12 C18 -24 26 -4 0 14 Z" fill="#ef6f6c" {THIN}/><path d="M142 326 q-14 20 0 40 M258 326 q14 20 0 40 M124 318 q-20 28 0 56 M276 318 q20 28 0 56" fill="none" stroke="#ef6f6c" stroke-width="6" stroke-linecap="round"/>'
    return head(top="#d9f0e6") + f + sweat + heart + '<path d="M50 200 q10 10 0 20 q-10 10 0 20 M350 200 q-10 10 0 20 q10 10 0 20" fill="none" stroke="#a7b8d8" stroke-width="7" stroke-linecap="round"/>'


def bored():
    f = cheeks(.4) + f'<path d="M142 190 H178 M222 190 H258" {st(7)}/><path d="M150 192 a14 12 0 0 0 22 0 M230 192 a14 12 0 0 0 22 0" fill="{EYE}"/><path d="M176 246 H224" {st(6)}/>'
    h = f'<g transform="translate(-4 84) rotate(-12 200 200) scale(.92)">{head()[head().index('<ellipse cx="96"'):]}{f}</g>'
    table = f'<rect x="10" y="330" width="380" height="42" rx="12" fill="#d9a877" {LINE}/>'
    arm = f'<path d="M60 336 Q140 296 250 330" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/><path d="M60 336 Q140 296 250 330" fill="none" stroke="#c9d3a8" stroke-width="30" stroke-linecap="round"/>'
    clock = f'<circle cx="324" cy="76" r="52" fill="#fff" {LINE}/><path d="M324 76 V44 M324 76 H346" {st(6)}/><circle cx="324" cy="76" r="5" fill="{EYE}"/>'
    return h + table + arm + clock + "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="#b7a998"/>' for x, y in ((60, 60), (90, 60), (120, 60)))


def curious():
    f = cheeks(.9, 18) + f'<path d="M142 152 q16 -14 34 -4 M224 142 q18 -10 34 6" fill="none" {st(6)}/>' + eyes(188, 11) + f'<ellipse cx="200" cy="244" rx="13" ry="16" fill="#c9605f" {st(4)}/>'
    lens = (f'<g transform="rotate(20 250 200)"><rect x="240" y="258" width="22" height="104" rx="11" fill="#8fc3ea" {LINE}/><circle cx="250" cy="196" r="64" fill="#e6f6ff" {LINE}/>'
            f'<circle cx="250" cy="196" r="64" fill="none" stroke="#f0b429" stroke-width="13"/><circle cx="250" cy="196" r="71" fill="none" {THIN}/></g>'
            f'<ellipse cx="250" cy="196" rx="26" ry="31" fill="{EYE}"/><circle cx="260" cy="184" r="10" fill="#fff"/>')
    q = '<g transform="translate(332 66)" fill="none" stroke="#f0913a" stroke-width="13" stroke-linecap="round"><path d="M-18 -18 a20 20 0 1 1 28 18 q-10 6 -10 16"/><path d="M0 40 v1"/></g>'
    return head(top="#f6c453") + f + lens + q


# ---------- 身體的感覺 ----------
def tired():
    f = cheeks(.9, 20, "#ee8d7e") + f'<path d="M142 196 q18 12 36 0 M222 196 q18 12 36 0" fill="none" {st(6)}/><path d="M140 178 q18 -10 36 -2 M260 178 q-18 -10 -36 -2" fill="none" {st(5)}/><ellipse cx="200" cy="250" rx="17" ry="14" fill="#c9605f" {st(4)}/>'
    puff = f'<path d="M296 236 q10 -22 32 -12 q24 -12 30 10 q22 6 10 24 q-10 16 -30 8 q-20 12 -32 -4 q-18 -6 -10 -26 Z" fill="#fff" {THIN}/>'
    arms = "".join(f'<path d="M{a} 330 Q{b} 372 {b} 412" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round"/><path d="M{a} 330 Q{b} 372 {b} 412" fill="none" stroke="{SKIN}" stroke-width="24" stroke-linecap="round"/>' for a, b in ((104, 84), (296, 316)))
    down = '<path d="M46 150 V206 M32 190 l14 18 l14 -18" fill="none" stroke="#a7b8d8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'
    return f'<g transform="translate(26 44) rotate(9 180 220) scale(.9)">{head(top="#a9dcc8", skin="#ffd3b8")}{arms}{f}{drop(110, 128)}{drop(292, 130)}{drop(256, 88, .8)}</g>' + puff + down


def sleepy():
    f = cheeks(.8, 18) + f'<path d="M142 188 q18 14 36 0 M222 188 q18 14 36 0" fill="none" {st(6)}/><ellipse cx="200" cy="246" rx="24" ry="28" fill="#c9605f" {st(4.5)}/><path d="M182 260 q18 -12 36 0 q-6 14 -18 14 q-12 0 -18 -14Z" fill="#f79aa5"/>' + drop(262, 210, .7)
    pil = f'<path d="M70 330 Q60 312 84 312 Q200 326 316 312 Q340 312 330 330 Q342 354 330 378 Q336 394 316 392 Q200 380 84 392 Q64 394 70 378 Q58 354 70 330 Z" fill="#fff" {LINE}/>'
    z = "".join(f'<path transform="translate({x} {y}) scale({s})" d="M-12 -14 H12 L-12 14 H12" fill="none" stroke="#7b9bd1" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' for x, y, s in ((300, 128, .8), (326, 92, 1.1)))
    return head(top="#b9c9ea") + f + pil + pic("moon", 6, 2, 104) + z


def pain():
    f = (cheeks(.7, 18) + f'<path d="M140 180 L176 192 L142 204 M260 180 L224 192 L258 204" fill="none" {st(6)}/>'
         f'<path d="M160 270 Q164 230 200 230 Q236 230 240 270 Q220 256 200 256 Q180 256 160 270 Z" fill="#c9605f" {st(4.5)}/>' + drop(126, 226, 1.1) + drop(276, 226, 1.1))
    band = (f'<ellipse cx="248" cy="82" rx="40" ry="32" fill="#ffb3a0" {LINE}/><g transform="rotate(38 250 84)"><rect x="210" y="70" width="80" height="28" rx="14" fill="#f7d9ae" {THIN}/><rect x="236" y="70" width="28" height="28" fill="#fbecd2" {THIN}/></g>')
    return head(top="#8fc3ea") + f + band + zig(326, 64, 1.2) + zig(342, 128, .9) + zig(188, 34, .9)


def itch():
    f = cheeks(.6) + f'<path d="M142 176 L176 188 L142 200" fill="none" {st(6)}/><path d="M222 190 q18 -16 36 0" fill="none" {st(6)}/><path d="M166 244 q9 -12 18 0 t18 0 t18 0 t16 0" fill="none" {st(6)}/>'
    spots = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ef6f6c" stroke="#d04f4c" stroke-width="3"/><circle cx="{x - 2}" cy="{y - 3}" r="{r * .3}" fill="#fff" opacity=".8"/>' for x, y, r in ((130, 232, 13), (156, 260, 9), (270, 236, 10)))
    hand = f'<path d="M64 390 Q40 320 86 270" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/><path d="M64 390 Q40 320 86 270" fill="none" stroke="{SKIN}" stroke-width="30" stroke-linecap="round"/>' + "".join(f'<path d="M{a} {b} L{c} {d}" stroke="{INK}" stroke-width="22" stroke-linecap="round"/><path d="M{a} {b} L{c} {d}" stroke="{SKIN}" stroke-width="14" stroke-linecap="round"/>' for a, b, c, d in ((84, 262, 108, 236), (96, 272, 122, 250), (102, 286, 130, 270)))
    scratch = '<path d="M58 214 q-12 -8 -10 -22 M78 200 q-10 -10 -6 -24 M36 238 q-14 -4 -18 -18" fill="none" stroke="#f0913a" stroke-width="7" stroke-linecap="round"/>'
    return head(top="#f6c453") + f + spots + hand + scratch + pic("mosquito", 282, 26, 116)


def sick():
    f = (cheeks(1, 24, "#ee7d6e") + f'<path d="M142 192 q18 12 36 0 M222 192 q18 12 36 0" fill="none" {st(6)}/><path d="M140 172 q16 -10 32 -8 M260 172 q-16 -10 -32 -8" fill="none" {st(5)}/><path d="M172 252 Q200 238 228 252" fill="none" {st(6)}/>'
         f'<g transform="rotate(24 226 248)"><rect x="216" y="240" width="92" height="17" rx="8" fill="#fff" {THIN}/><rect x="222" y="245" width="50" height="7" rx="3" fill="#ef6f6c"/></g>')
    ice = f'<path d="M136 92 Q134 62 170 60 Q200 50 232 60 Q266 62 264 92 Q262 116 200 116 Q138 116 136 92 Z" fill="#9fd3f5" {LINE}/><rect x="182" y="34" width="36" height="28" rx="8" fill="#ef8068" {LINE}/>'
    pil = f'<path d="M24 216 Q14 128 74 128 H326 Q386 128 376 216 Q372 300 330 300 H70 Q28 300 24 216 Z" fill="#fff" {LINE}/>'
    quilt = f'<path d="M14 322 Q200 276 386 322 V376 Q386 392 368 392 H32 Q14 392 14 376 Z" fill="#8fc3ea" {LINE}/><path d="M20 344 Q200 298 380 344" fill="none" stroke="#fff" stroke-width="8" opacity=".8"/>'
    return pil + head(top="#d9f0e6", skin="#ffd0bd") + f + ice + quilt


ART = {
    "opp-big": big, "opp-small": tiny, "opp-high": high, "opp-low": low,
    "opp-long": lambda: pencil(350), "opp-short": lambda: pencil(150),
    "opp-heavy": lambda: lift(True), "opp-light": lambda: lift(False), "opp-fast": fast, "opp-slow": slow,
    "opp-hot": lambda: cup(True), "opp-cold": lambda: cup(False), "opp-wet": lambda: towel(True), "opp-dry": lambda: towel(False),
    "opp-new": lambda: shoe(True), "opp-old": lambda: shoe(False), "opp-sweet": lambda: taste(True), "opp-bitter": lambda: taste(False),
    "opp-fragrant": lambda: smell(True), "opp-stinky": lambda: smell(False), "opp-bright": lambda: room(True), "opp-dark": lambda: room(False),
    "opp-full": lambda: glass(True), "opp-empty": lambda: glass(False), "opp-many": lambda: many(9), "opp-few": lambda: many(1),
    "opp-far": lambda: house_at(True), "opp-near": lambda: house_at(False), "opp-thick": lambda: book(150), "opp-thin": lambda: book(22),
    "opp-wide": lambda: road(True), "opp-narrow": lambda: road(False), "opp-soft": soft, "opp-hard": hard, "opp-clean": clean, "opp-dirty": dirty,
    "opp-straight": lambda: path_(False), "opp-curved": lambda: path_(True), "opp-open": lambda: door(True), "opp-closed": lambda: door(False),
    "feel-happy": happy, "feel-sad": sad, "feel-angry": angry, "feel-scared": scared, "feel-shy": shy,
    "feel-like": like, "feel-worried": worried, "feel-nervous": nervous, "feel-bored": bored, "feel-curious": curious,
    "feel-hungry": hungry, "feel-full": full, "feel-thirsty": thirsty, "feel-tired": tired, "feel-sleepy": sleepy,
    "feel-pain": pain, "feel-itch": itch, "feel-sick": sick,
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
    print(len(done), "pictures")
    if sheet_path:
        sheet(done, sheet_path, {})
