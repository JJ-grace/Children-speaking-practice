"""The toys of the 扭蛋機 (js/toys.js, js/toy-play.js). Run: python3 scripts/capsule_art/toys.py, or with names."""
import os; os.environ.update(PS='5',PW='256',PH='256')
from paint import *
import sys
from pathlib import Path
OUT=str(Path(__file__).resolve().parents[2]/'img/toys')
def out(A,n,s=420): A.c=np.clip(A.c*.93+hx('#fff4e6')*.07,0,1); A.im(s).save(f'{OUT}/{n}.webp',quality=90,method=6)
K='#7d5a45'
def star(x,y,s,r=0): return tf('M0 -20 L5.8 -7.400 19 -6 9 3 12 16 0 9 -12 16 -9 3 -19 -6 -5.800 -7.400Z',x,y,s,r,at=(0,0))
RAIN=['#f7a0a8','#fbc37f','#ffe08a','#a9dcb4','#9fd0f2','#cbb8f0']
RD=['#dd7884','#e39a4e','#e6b650','#74b98b','#68a6d3','#a08bd2']
def base():   # every toy from the machine stands on this round plate; bought furniture has none
    A=Art(); A.soft(ell(128,152,118,34),'#8a5a35',.01,2)
    side='M14 134 L14 150 C14 172 66 186 128 186 C190 186 242 172 242 150 L242 134Z'
    A.shape(side,'#f3bb5e','#d8953e',ink='#ab7b3a',rim=8,w=2); A.shape(ell(128,134,114,33),'#ffe09a','#f3bf68','#fff6d8',ink='#ab7b3a',rim=8,w=2)
    A.line(ell(128,134,99,26),'#fff3cd',2.4,op=.9)
    for i in range(9):
        t=(i+.5)/9*math.pi; A.put(A.mask(ell(128+110*math.cos(t),146+32*math.sin(t),4.4,4))*.9,'#fff7e0')
    out(A,'base')
def tramp():
    A=Art()
    for x,y in ((40,150),(216,150),(84,166),(172,166)): A.shape(f'M{x-6} {y-6} L{x-7} {y+44} Q{x} {y+52} {x+7} {y+44} L{x+6} {y-6}Z','#a9b6d6','#7887b0',ink='#5f6c90',rim=4)
    A.shape('M10 134 L10 146 C10 172 62 190 128 190 C194 190 246 172 246 146 L246 134Z','#7fc4ea','#4f97c4','#c8ebfa',ink='#4f7f9c',rim=8,w=2)
    for i in range(6):
        t=(i+.5)/6*math.pi; A.shape(star(128+113*math.cos(t),148+37*math.sin(t),.42),'#ffe08a','#eeb155',ink='#ab7b3a',w=1,rim=2)
    A.shape(ell(128,134,118,37),'#a5d9f3','#66add6','#e2f6fd',ink='#4f7f9c',rim=8,w=2)
    A.shape(ell(128,135,92,26),'#6a7fb4','#4b5f94','#8fa2d2',ink='#46588a',rim=9,w=1.8); A.line(ell(128,135,60,15),'#9fb0dc',1.6,op=.7)
    out(A,'tramp')
def bubble():
    A=Art()
    A.shape('M60 206 L52 226 Q60 232 72 228 L78 206Z M178 206 L184 228 Q196 232 204 226 L196 206Z','#8fcfb8','#5fa58b',ink='#4d8570',rim=4)
    A.shape('M150 118 C176 112 186 92 190 74 L214 82 C210 116 192 142 160 148Z','#ffd884','#eeb155',ink='#ab7b3a',rim=6)
    horn='M170 76 C176 44 196 26 226 22 C246 34 252 62 240 88 C222 98 188 94 170 76Z'
    A.shape(horn,'#ffe3a3','#eeb155','#fff6da',ink='#ab7b3a',rim=8,w=1.9); A.shape(ell(236,54,15,34,14),'#c98f4b','#a36d33','#e0b06c',ink='#ab7b3a',rim=5)
    b='M104 90 C156 90 196 118 198 162 C200 200 160 214 124 214 C84 214 46 200 46 162 C46 120 66 90 104 90Z'
    m=A.shape(b,'#a9e0cb','#6db79b','#e2f8ee',ink='#4d8570',rim=16,w=2)
    A.fill(ell(118,176,50,34),'#fffaf0','#e2d2b4',clip=m,rim=8); 
    for e in (88,142): A.eye(e,136,7.6)
    A.cheek(72,152,10,8); A.cheek(158,152,10,8); A.smile(115,146,.9)
    A.shape(ell(118,180,17),'#f9a3ae','#e2788a','#ffd3d8',ink='#a85868',rim=5); A.shape(star(118,180,.5),'#fff6da','#f0d9a0',ink='#c08a7a',w=1,rim=2)
    A.shape('M96 92 Q92 70 104 62 Q118 70 114 92Z','#f9a3ae','#e2788a',ink='#a85868',rim=4)
    out(A,'bubble')
    A=Art(); c=ell(128,128,100); m=A.mask(c); A.put(m*.16,hx('#dff3ff')); rim=np.clip(A.blur(1-m,16)*m*1.25,0,1)
    ang=(np.arctan2(YY-128,XX-128)+math.pi)/(2*math.pi)*6; cols=np.array([hx(c) for c in RAIN+RAIN[:1]]); i=np.clip(ang.astype(int),0,5); f=(ang-i)[...,None]
    A.put(rim,cols[i]*(1-f)*.75+cols[i+1]*f*.75+.25); A.line(c,'#8fbfda',2.4,op=.75); A.put(A.blur(A.mask(ell(90,84,24,13,-40)),2)*.95,'#ffffff'); A.put(A.blur(A.mask(ell(170,176,10,6,-40)),2)*.7,'#ffffff'); A.im(140).save(OUT+'/bub.webp',quality=90)
def whale():
    B='#93c8ec'; D='#5a98c9'; I='#4a789c'; A=Art()
    A.shape('M196 150 C214 146 220 128 214 110 C204 104 196 96 196 82 C212 82 224 90 228 100 C234 90 244 84 256 86 C254 102 244 110 234 114 C240 146 226 176 200 186Z',B,D,'#c8e8fa',ink=I,rim=7,w=1.9)
    b='M112 92 C170 92 212 128 212 172 C212 206 176 224 114 224 C48 224 14 204 14 166 C14 122 56 92 112 92Z'
    m=A.shape(b,B,D,'#d4eefb',ink=I,rim=18,w=2)
    A.fill('M6 178 C50 192 130 200 206 178 L216 236 L6 236Z','#fffaf0','#dfd8cc',clip=m,rim=8)
    for k in (0,1,2): A.line(f'M{46+k*14} {192+k*2} Q{58+k*18} {206+k*3} {84+k*22} {216-k*2}','#cfc4b4',1.8,clip=m)
    A.line(b,I,2); A.shape('M128 184 C134 204 156 214 172 208 C172 194 156 182 140 178Z',B,D,ink=I,rim=5)
    for e in (52,112): A.eye(e,150,8.6)
    A.cheek(36,168,11,9); A.cheek(132,166,11,9); A.smile(82,162,1)
    A.shape(ell(112,96,18,6),'#4a789c','#3a6284',ink=I,rim=3); out(A,'whale')
def balloon():
    A=Art(); I='#a86a5a'; e='M128 4 C196 4 238 50 238 104 C238 152 186 190 158 222 L98 222 C70 190 18 152 18 104 C18 50 60 4 128 4Z'; m=A.fill(e,'#fff8ee','#e6d2bc','#ffffff',rim=22)
    for i in range(6):
        t0,t1=-1+i/3,-1+(i+1)/3; t0=-1.6 if i==0 else t0; t1=1.6 if i==5 else t1; side=lambda t: [(128+110*t*math.sin(min(1,max(0,(y-0)/112))*math.pi/2)*(1 if y<112 else 1-(y-112)/110*.73),y) for y in range(0,226,6)]
        A.fill([(np.array(side(t0)+side(t1)[::-1],float),True)],RAIN[i],RD[i],clip=m,rim=9)
    A.soft(ell(82,64,18,34,28),'#ffffff',.6,6,clip=m); A.line(e,I,2.2)
    A.shape('M94 216 L162 216 L158 232 L98 232Z','#ffd884','#eeb155',ink='#ab7b3a',rim=4); out(A,'balloon')
    A=Art(); A.shape('M44 92 Q128 108 212 92 L198 196 Q194 214 176 216 L80 216 Q62 214 58 196Z','#e6b98a','#bd8655','#f7ddb8',ink='#8f6238',rim=14,w=3)
    for y in (122,148,174,198): A.line(f'M{50+(y-92)*.13} {y} Q128 {y+14} {206-(y-92)*.13} {y}','#c08a58',3,op=.75)
    for x in (84,112,144,172): A.line(f'M{x} 104 L{128+(x-128)*.86} 214','#c99762',2.6,op=.65)
    A.shape('M38 82 Q128 100 218 82 Q226 94 216 104 Q128 122 40 104 Q30 94 38 82Z','#f9a3ae','#e2788a','#ffd8dc',ink='#a85868',rim=6,w=2.6); out(A,'basket',300)
def hat():
    P='#7f78c8'; D='#5a53a2'; I='#4a4488'; A=Art(); A.shape(ell(128,92,112,30),P,D,'#a9a3e6',ink=I,rim=8,w=2); A.shape(ell(128,92,86,21),'#3f396f','#2f2a57','#544d8c',ink=I,rim=9,w=1.8); out(A,'hat-back')
    A=Art(); b='M44 98 C60 116 196 116 212 98 L196 212 C192 236 64 236 60 212Z'; m=A.shape(b,P,D,'#aca6ea',ink=I,rim=16,w=2)
    A.fill('M36 110 C70 134 186 134 220 110 L218 132 C186 156 70 156 38 132Z','#f9a3ae','#e2788a',clip=m,rim=6)
    for x,y,s,r in ((92,184,.62,-12),(142,198,.5,10),(172,168,.7,8),(120,160,.36,0)): A.shape(star(x,y,s,r),'#ffe08a','#eeb155','#fff6da',ink='#ab7b3a',w=1.2,rim=3)
    A.line(b,I,2)
    br='M16 92 C16 118 70 126 128 126 C186 126 240 118 240 92 C240 108 214 113 214 92 C200 118 56 118 42 92 C42 113 16 108 16 92Z'
    A.shape('M16 92 C16 109 66 122 128 122 C190 122 240 109 240 92 C236 100 226 100 214 92 C206 104 170 113 128 113 C86 113 50 104 42 92 C30 100 20 100 16 92Z',P,D,'#b8b2f0',ink=I,rim=4,w=1.9); out(A,'hat')

def fly():
    A=Art(); I='#6f8f9f'
    A.shape('M44 206 Q40 228 60 232 Q128 244 196 232 Q216 228 212 206Z','#b98a5c','#8a6038',ink='#7a5432',rim=6)
    j='M70 74 L186 74 C188 88 218 96 220 130 L216 206 C214 226 42 226 40 206 L36 130 C38 96 68 88 70 74Z'; m=A.mask(j)
    A.put(m*.95,hx('#33497a')); A.put(np.clip(1-np.hypot((XX-128)/110,(YY-170)/90),0,1)*m*.95,hx('#7f9a72'))
    A.fill('M30 196 Q80 178 128 192 Q180 178 226 196 L226 236 L30 236Z','#8fc08a','#5f9368',clip=m,rim=8)
    for x,h in ((62,34),(78,46),(180,42),(198,30),(94,24)): A.line(f'M{x} 200 Q{x+4} {200-h*.6} {x-6} {200-h}','#7fb57c',4,taper=True)
    for x,y in ((82,126),(150,112),(176,150),(112,160),(140,180)): A.soft(ell(x,y,17),'#fff2a0',.75,7,clip=m); A.put(A.mask(ell(x,y,6)),'#fffbe0')
    A.put(np.clip(A.blur(1-m,7)*m,0,1)*.7,hx('#dff1fb')); A.line(j,I,2.4); A.put(A.blur(A.mask('M54 132 C56 112 68 106 78 102 C84 101 84 108 80 111 C68 118 64 128 64 144 C63 152 54 150 54 132Z'),1.2)*.85,'#ffffff')
    A.shape('M62 46 Q128 34 194 46 L196 76 Q128 90 60 76Z','#ffd884','#eeb155','#fff6da',ink='#ab7b3a',rim=8,w=2)
    A.shape(star(128,62,.7),'#fff8e6','#f2d9a0',ink='#ab7b3a',w=1.3,rim=3); out(A,'fly')
def snow():
    A=Art(); I='#5f8fae'
    for x in (62,178): A.shape(f'M{x-22} 206 L{x+22} 206 L{x+26} 232 Q{x} 240 {x-26} 232Z','#8fa9c9','#6883a8',ink='#526b8e',rim=5)
    A.shape('M70 78 C66 40 78 22 96 18 L160 18 C178 22 190 40 186 78Z','#8ec3e6','#5a98c5','#d9effb',ink=I,rim=9,w=1.9); A.shape(ell(128,24,42,13),'#4f7397','#3b5a7a','#6d92b6',ink=I,rim=6)
    b='M58 74 L198 74 C222 74 230 92 230 120 L230 180 C230 206 220 216 196 216 L60 216 C36 216 26 206 26 180 L26 120 C26 92 34 74 58 74Z'
    m=A.shape(b,'#eaf5fc','#b2cfe4','#ffffff',ink=I,rim=16,w=2); A.fill('M20 188 Q128 204 236 188 L236 222 L20 222Z','#8ec3e6','#5a98c5',clip=m,rim=6)
    for k in range(9): x=36+k*23; A.fill(ell(x,76,16,11+3*(k%2)),'#ffffff','#d3e4f0',rim=4)
    A.line(b,I,1.4,op=.6)
    A.eye(84,130,9); A.eye(172,130,9); A.cheek(62,150,11,9); A.cheek(194,150,11,9); A.smile(128,146,1.1)
    for r in range(3): A.line(tf('M128 158 V186',rot=r*60,at=(128,172)),'#7fb7de',4)
    out(A,'snow')
    A=Art()
    for c,w in (('#7fb3d9',30),('#ffffff',17)):
        for r in range(3): A.line(tf('M128 28 V228',rot=r*60,at=(128,128)),c,w)
        for r in range(6): A.line(tf('M100 44 L128 76 L156 44',rot=r*60,at=(128,128)),c,w-3)
    A.im(80).save(OUT+'/flake.webp',quality=90)
def horse():
    O='#fbb98a'; D='#e58f5c'; I='#a8653e'; A=Art()
    A.shape('M22 196 C40 236 90 246 128 246 C166 246 216 236 234 196 L220 190 C204 218 164 228 128 228 C92 228 52 218 36 190Z','#8fcfd6','#5aa3ac','#d3f1f3',ink='#467f87',rim=6,w=1.9)
    A.shape('M96 206 L88 232 L104 236 L112 210Z M150 210 L158 236 L172 232 L164 204Z','#8fcfd6','#5aa3ac',ink='#467f87',rim=4)
    TL='M176 186 C222 206 250 172 230 146 C216 132 194 144 202 160 C206 168 216 166 216 158'; A.line(TL,I,17); A.line(TL,O,13)
    b='M58 104 C60 148 74 210 128 214 C176 214 200 186 194 158 C188 136 160 130 136 138 C116 142 108 120 112 100Z'
    m=A.shape(b,O,D,'#ffe3cb',ink=I,rim=13,w=2)
    A.fill('M60 122 C66 160 80 204 122 210 C98 184 88 150 86 116Z','#ffedd6','#ecc79f',clip=m,rim=5)
    A.shape('M132 142 Q156 124 188 146 Q184 164 162 166 Q138 164 132 142Z','#f58f86','#d9645f',ink='#a24f4a',rim=5)
    for k,(x,y,r) in enumerate(((112,34,-10),(124,56,20),(126,82,40),(122,106,60))): A.shape(tf(f'M{x-10} {y+10} Q{x+4} {y-22} {x+14} {y+4} Q{x+6} {y+16} {x-10} {y+10}Z',rot=r,at=(x,y)),'#ffe08a','#eeb155',ink='#ab7b3a',rim=4,w=1.5)
    h='M82 24 C112 22 128 44 126 74 C124 104 98 116 76 108 C64 103 52 99 40 100 C32 101 26 100 18 106 C8 110 0 102 4 92 C8 84 14 82 22 82 C36 81 46 72 50 54 C54 36 66 26 82 24Z'
    A.shape(h,O,D,'#ffe3cb',ink=I,rim=12,w=2); A.eye(76,62,9.6); A.cheek(92,84,11,9); A.line('M46 92 Q56 98 64 94',I,1.8)
    A.shape('M96 58 Q112 62 112 76 Q104 84 94 78 Q100 68 96 58Z','#ffe08a','#eeb155',ink='#ab7b3a',w=1.4,rim=3); out(A,'horse')
def floaty():
    A=Art(); I='#5d6592'
    A.shape('M46 196 L30 232 Q46 240 62 234 L76 200Z M180 200 L194 234 Q210 240 226 232 L210 196Z','#a9b3d8','#7c87b6',ink=I,rim=5)
    A.shape('M20 160 C20 204 72 220 128 220 C184 220 236 204 236 160Z','#c3cbe8','#8b96c4','#eef1fb',ink=I,rim=12,w=2)
    A.shape(ell(128,160,110,32),'#e3e8f8','#aab4da','#ffffff',ink=I,rim=9,w=2); A.shape(ell(128,158,82,21),'#a7f0e4','#5fc4bb','#eafffb',ink='#4c9d96',rim=9,w=1.8)
    A.put(np.clip(1-np.hypot((XX-128)/78,(YY-158)/19),0,1)*.9*A.mask(ell(128,158,82,21)),hx('#ffffff'))
    for i,(x,y) in enumerate(((50,194),(84,206),(128,210),(172,206),(206,194))): A.shape(ell(x,y,8,7),[RAIN[0],RAIN[2],RAIN[3],RAIN[2],RAIN[0]][i],[RD[0],RD[2],RD[3],RD[2],RD[0]][i],ink=I,w=1.3,rim=3)
    out(A,'floaty')
def candy():
    A=Art(); I='#a85868'
    A.shape('M52 212 L46 232 Q60 240 78 234 L82 212Z M174 212 L178 234 Q196 240 210 232 L204 212Z','#e2788a','#bd586a',ink=I,rim=4)
    A.line('M128 40 V22','#b98a5c',5); A.shape(ell(128,18,13),'#f58f86','#d9645f',ink='#a24f4a',rim=4)
    c='M28 112 C28 62 72 36 128 36 C184 36 228 62 228 112Z'; m=A.shape(c,'#fff6ea','#e8cdb8','#ffffff',ink=I,rim=14,w=2)
    for i in (0,2,4):
        a0,a1=-1+i*.4,-1+(i+1)*.4; p=lambda t:[(128+104*t*math.sin((y-34)/78*math.pi/2),y) for y in range(34,116,6)]
        A.fill([(np.array(p(a0*1.1)+p(a1*1.1)[::-1],float),True)],'#f9a3ae','#e2788a',clip=m,rim=8)
    A.line(c,I,2)
    b='M40 116 L216 116 L212 196 Q210 216 190 218 L66 218 Q46 216 44 196Z'; mm=A.shape(b,'#ffc9d0','#ec95a2','#fff0f2',ink=I,rim=14,w=2)
    A.eye(92,154,8.6); A.eye(164,154,8.6); A.cheek(72,170,10,8); A.cheek(184,170,10,8); A.openm(128,166,1.25)
    for k in range(7): x=28+k*33.300; A.shape(f'M{x-17} 106 L{x+17} 106 Q{x+17} 126 {x} 128 Q{x-17} 126 {x-17} 106Z','#fffaf0' if k%2 else '#a9dcc8','#e6d2bc' if k%2 else '#74b98b',ink=I,w=1.5,rim=4)
    out(A,'candy')
    for i,(c,d) in enumerate(((RAIN[0],RD[0]),(RAIN[2],RD[2]),(RAIN[3],RD[3]),(RAIN[4],RD[4]))):
        A=Art(); k=mix(d,'#5d3c28',.35)
        for s in (1,-1): A.shape(tf('M60 128 L14 86 Q30 128 14 170Z',sx=s),c,d,ink=k,rim=10,w=6)
        m=A.shape(ell(128,128,74),c,d,ink=k,rim=20,w=7); A.line('M84 90 Q120 130 96 184 M140 60 Q176 120 150 196','#ffffff',11,op=.75,clip=m); A.im(84).save(f'{OUT}/candy{i}.webp',quality=90)
ALL=['base','tramp','bubble','whale','fly','snow','horse','floaty','candy','balloon','hat']
for f in sys.argv[1:] or ALL: globals()[f]()
