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
# ---- the second toy of each place ----
def wall(top,bot,h,rx,ry,cy,cx=128):   # the front half of a round tub: from the rim down
    return f'M{cx-rx} {cy} C{cx-rx} {cy+ry*1.3} {cx+rx} {cy+ry*1.3} {cx+rx} {cy} L{cx+rx-bot} {cy+h} C{cx+rx-bot} {cy+h+ry*1.3} {cx-rx+bot} {cy+h+ry*1.3} {cx-rx+bot} {cy+h}Z'
def ball(A,x,y,r,i,clip=None): A.shape(ell(x,y,r),RAIN[i],RD[i],'#ffffff',ink=mix(RD[i],'#5d3c28',.3),w=1.3,rim=6,**({} if clip is None else {'clip':clip})); A.put(A.mask(ell(x-r*.34,y-r*.4,r*.24,r*.16,-30))*(1 if clip is None else clip)*.9,'#ffffff')
def pool():
    I='#4f7f9c'; A=Art(); A.shape(ell(128,128,112,34),'#9ad2ee','#5fa5cf','#d9f1fb',ink=I,rim=8,w=2); m=A.fill(ell(128,130,94,25),'#5b86ab','#3f668a',rim=9)
    r=np.random.default_rng(3)
    for k in range(26): t=r.random()*6.28; q=r.random()**.5; ball(A,128+86*q*math.cos(t),126+18*q*math.sin(t),13,k%6)
    out(A,'pool-back')
    A=Art(); b=wall(0,10,62,114,26,128); m=A.shape(b,'#8fcdee','#4f97c4','#d9f1fb',ink=I,rim=14,w=2)
    for k,c in enumerate((0,2,3)): A.line(f'M{16+k*3} {150+k*17} C{24+k*3} {186+k*17} {232-k*3} {186+k*17} {240-k*3} {150+k*17}',RAIN[c],9,clip=m,op=.95)
    A.line(b,I,2)
    for x,k in ((54,1),(92,4),(134,0),(176,2),(212,5)): ball(A,x,142+15*math.sin(math.pi*(x-14)/228)+2,15,k)
    A.shape(f'M10 126 C10 178 246 178 246 126 L234 124 C232 162 24 162 22 124Z','#ffe08a','#eeb155','#fff6da',ink='#ab7b3a',rim=5,w=1.9)
    out(A,'pool')
    for i in range(6): A=Art(); ball(A,128,128,104,i); A.im(56).save(f'{OUT}/ball{i}.webp',quality=90)
def chick():
    A=Art(); I='#a87a2c'
    A.shape('M84 206 L70 232 Q92 242 116 232 L112 206Z M150 206 L148 232 Q172 242 196 230 L180 204Z','#f7a558','#d97f36',ink='#a45c22',rim=5,w=2)
    A.shape('M196 128 C224 112 244 112 250 122 C246 150 226 172 200 176Z','#ffd65e','#e9a93a',ink=I,rim=6,w=2)
    b='M112 34 C158 34 176 66 178 94 C210 104 222 132 220 160 C216 200 176 216 130 216 C82 216 48 196 44 158 C42 136 50 120 56 108 C46 70 68 34 112 34Z'
    A.shape(b,'#ffe07a','#efb23e','#fff7cf',ink=I,rim=17,w=2.2)
    A.shape('M104 38 Q96 14 112 10 Q116 22 118 34 Q124 14 138 18 Q134 32 126 40Z','#ffd65e','#e9a93a',ink=I,rim=4,w=1.9)
    A.shape('M118 142 C148 126 184 138 190 162 C176 190 136 192 120 172Z','#ffd04f','#e39c2e','#fff0b0',ink=I,rim=7,w=2)
    A.shape('M58 88 L20 98 Q30 112 60 110Z','#f7a558','#d97f36',ink='#a45c22',rim=5,w=2)
    A.eye(84,80,9.6); A.cheek(104,102,12,9); out(A,'chick',300)
    A=Art(); I='#7787a5'; A.shape('M118 128 L138 128 L136 244 L120 244Z','#b8c4da','#8492b2',ink=I,rim=5,w=3)
    A.shape('M128 132 C96 150 36 142 34 92 C36 46 96 40 128 74 C160 40 220 46 222 92 C220 142 160 150 128 132Z','#d5deee','#94a3c2','#ffffff',ink=I,rim=10,w=4)
    for x in (80,176): A.a*=1-A.mask(ell(x,94,20,18)); A.line(ell(x,94,20,18),I,4)
    A.im(130).save(OUT+'/chick-key.webp',quality=90)
def surf():
    I='#3f7f9f'; A=Art()
    A.shape('M14 200 L20 232 C40 246 216 246 236 232 L242 200Z','#ffd884','#eeb155','#fff6da',ink='#ab7b3a',rim=9,w=2)
    w='M12 204 C10 126 38 44 118 30 C160 24 190 44 194 72 C178 62 158 66 152 84 C146 112 188 150 244 158 L244 204 C190 226 62 226 12 204Z'
    m=A.shape(w,'#7fcbe8','#3f95bf','#dff6fd',ink=I,rim=16,w=2.2)
    for k,(o,c) in enumerate(((0,'#b5e6f6'),(1,'#5fb3d8'),(2,'#b5e6f6'))): A.line(f'M{30+k*20} 206 C{26+k*22} {138+k*8} {58+k*18} {72+k*14} {128+k*4} {58+k*12}',c,6-k,op=.85,clip=m,taper=True)
    foam='M110 34 C120 14 144 12 154 24 C170 16 190 26 190 40 C206 42 212 62 200 74 C194 86 178 82 176 72 C164 78 152 70 154 58 C140 62 128 56 128 46 C118 48 108 44 110 34Z'
    A.shape(foam,'#ffffff','#cfe6f2','#ffffff',ink=I,rim=8,w=2)
    out(A,'surf')
    A=Art(); f='M6 206 C10 188 30 186 40 194 C50 180 76 180 86 194 C98 180 124 180 134 194 C146 180 172 182 182 194 C194 182 218 184 226 196 C238 190 250 196 250 208 L244 222 C200 240 60 240 14 222Z'
    A.shape(f,'#f4fcff','#a9d6ea','#ffffff',ink=I,rim=9,w=2); A.line('M40 214 Q60 206 80 214 T120 214 T160 214 T204 214','#7fc4e0',3.4,op=.8)
    for x,k in ((62,0),(128,2),(194,3)): A.shape(ell(x,236-abs(x-128)*.06,8,7),RAIN[k],RD[k],ink='#ab7b3a',w=1.3,rim=3)
    out(A,'surf-front')
    A=Art(); A.shape('M8 128 C40 92 200 88 250 118 C214 156 60 164 8 128Z','#ffb0b8','#e2788a','#ffe4e6',ink='#a85868',rim=12,w=3.4); A.line('M18 128 C80 122 170 116 242 119','#fff6e0',9); A.shape(star(196,122,1.05,8),'#ffe08a','#eeb155',ink='#ab7b3a',w=2.4,rim=4); out(A,'surf-board',300)
def log():
    I='#7a5432'; A=Art()
    for x in (34,222): A.shape(f'M{x-20} 236 L{x-8} 150 L{x+8} 150 L{x+20} 236 Q{x} 246 {x-20} 236Z','#e6b98a','#bd8655',ink='#8f6238',rim=6,w=2)
    b='M34 112 L222 112 C238 112 246 138 246 160 C246 184 238 208 222 208 L34 208 C18 208 10 184 10 160 C10 138 18 112 34 112Z'
    m=A.shape(b,'#c08a58','#83552f','#e6bd8c',ink=I,rim=20,w=2.2)
    for y in (128,146,166,186): A.line(f'M20 {y} Q80 {y-5} 128 {y} T236 {y}','#9a6b40',2.4,op=.55,clip=m)
    for x in (12,244): A.shape(ell(x,160,11,48),'#f3d3a4','#d0a068','#fff0d4',ink=I,rim=6,w=2); A.line(ell(x,160,6,30),'#c08a58',2); A.line(ell(x,160,2.5,13),'#c08a58',2)
    out(A,'log')
    A=Art(); A.shape(ell(128,128,96,62),'#a06f43','#744a28','#c79a68',ink='#6a4526',rim=12,w=8); A.line(ell(128,128,58,34),'#6a4526',8); A.line(ell(128,128,22,12),'#6a4526',8); A.im(90).save(OUT+'/log-knot.webp',quality=90)
def moto():
    I='#5c648a'; A=Art()
    A.shape('M96 206 C96 190 240 184 246 200 C252 224 240 234 222 234 L118 234 C102 234 96 222 96 206Z','#6b7596','#454d6e','#98a2c4',ink='#3e4562',rim=8,w=2)
    for x in (122,152,182,212): A.shape(ell(x,214,11),'#dfe5f4','#a3aece',ink='#3e4562',rim=4,w=1.6)
    A.shape('M6 214 C2 222 6 236 20 236 L88 236 C94 236 94 226 88 226 L26 226 C18 226 16 220 18 212Z','#ffe08a','#eeb155',ink='#ab7b3a',rim=4,w=2)
    A.line('M52 228 L70 196',I,8); A.line('M52 228 L70 196','#a9b6d6',5)
    b='M22 178 C24 148 52 132 92 130 C104 130 112 138 122 146 C160 150 210 148 240 158 C250 172 248 194 236 202 L62 206 C36 206 22 196 22 178Z'
    m=A.shape(b,'#f58f86','#d2584f','#ffd3cc',ink='#9b4540',rim=14,w=2.2); A.fill('M20 184 C90 190 170 176 246 176 L246 196 C170 194 90 206 24 200Z','#fff3df','#e0cfae',clip=m,rim=5); A.line(b,'#9b4540',2.2)
    A.shape('M124 146 C160 132 214 134 240 150 C236 162 150 164 124 146Z','#6b7596','#454d6e','#98a2c4',ink='#3e4562',rim=6,w=2)
    A.shape('M54 136 C58 104 78 92 96 90 C94 108 96 124 104 134Z','#d6f0fa','#9ccbe2','#ffffff',ink=I,rim=5,w=1.9)
    A.line('M104 132 L120 104',I,8); A.line('M104 132 L120 104','#98a2c4',4.6); A.shape(ell(122,102,9),'#454d6e',ink='#3e4562',w=1.5,rim=3)
    A.eye(48,164,7.6); A.cheek(66,178,9,7); A.smile(38,180,.7); A.shape(star(184,190,.62),'#ffe08a','#eeb155',ink='#ab7b3a',w=1.3,rim=3)
    out(A,'moto')
def fan(c,d,l,ink,up):   # a scallop: ribs from the hinge
    A=Art(); s=-1 if up else 1; y=lambda v: 128+s*v
    b=f'M18 {y(-8)} C14 {y(30)} 30 {y(44)} 34 {y(52)} C40 {y(74)} 62 {y(72)} 68 {y(84)} C82 {y(100)} 100 {y(90)} 110 {y(100)} C122 {y(108)} 134 {y(108)} 146 {y(100)} C156 {y(90)} 174 {y(100)} 188 {y(84)} C194 {y(72)} 216 {y(74)} 222 {y(52)} C226 {y(44)} 242 {y(30)} 238 {y(-8)} C190 {y(8)} 66 {y(8)} 18 {y(-8)}Z'
    m=A.shape(b,c,d,l,ink=ink,rim=14,w=2.2)
    for x0,x1,v in ((52,34,50),(80,68,80),(108,108,96),(148,148,96),(176,188,80),(204,222,50)): A.line(f'M{x0} {y(4)} L{x1} {y(v)}',d,3.4,op=.75,clip=m,taper=True)
    A.line(b,ink,2.2); return A
def shell():
    A=fan('#f9b3c4','#dc7f9a','#ffe6ec','#a85870',True); out(A,'shell-top')
    A=Art(); A.shape(ell(128,120,112,27),'#ffe9ee','#eeb3c2','#ffffff',ink='#a85870',rim=9,w=2.2); A.fill(ell(128,122,96,19),'#f3bccb','#cf839b',rim=8); out(A,'shell-in')
    A=fan('#f9b3c4','#dc7f9a','#ffe6ec','#a85870',False); A.eye(94,162,8.4); A.eye(162,162,8.4); A.cheek(72,174,11,8); A.cheek(184,174,11,8); A.openm(128,168,1.3); out(A,'shell')
    A=Art(); A.shape(ell(128,128,100),'#fbf7ff','#c7bbe0','#ffffff',ink='#8f83b0',rim=30,w=6); A.put(A.blur(A.mask(ell(94,88,24,15,-35)),3)*.95,'#ffffff'); A.im(120).save(OUT+'/pearl.webp',quality=90)
    for i,(c,d) in enumerate(((RAIN[4],RD[4]),(RAIN[2],RD[2]),(RAIN[5],RD[5]))):
        A=Art(); k=mix(d,'#5d3c28',.35); n='M96 196 L96 62 L196 40 L196 172 M96 86 L196 64'
        A.line(n,k,34); A.line(n,c,20)
        for x,y in ((72,200),(172,178)): A.shape(ell(x,y,34,27,-18),c,d,ink=k,rim=8,w=7)
        A.im(70).save(f'{OUT}/note{i}.webp',quality=90)
def disco():
    A=Art(); I='#6f6aa0'; c=ell(128,128,112); m=A.fill(c,'#c9cdf2','#7d79b8','#ffffff',rim=30)
    r=np.random.default_rng(5); n=8
    for j in range(n):
        y0=-1+2*j/n; y1=-1+2*(j+1)/n; w=math.sqrt(max(0,1-((y0+y1)/2)**2)); k=max(3,int(round(11*w)))
        for i in range(k):
            a0=-math.pi/2+math.pi*i/k; a1=-math.pi/2+math.pi*(i+1)/k; g=2.4
            x0=128+112*w*math.sin(a0)+g; x1=128+112*w*math.sin(a1)-g
            if x1-x0<4: continue
            q=int(r.integers(0,6)); t=r.random(); col=mix(RAIN[q],'#ffffff',.15+.5*t); f=.72+.28*math.cos((a0+a1)/2)*(1-.35*abs((y0+y1)/2))
            A.fill(f'M{x0:.1f} {128+112*y0+g:.1f} H{x1:.1f} V{128+112*y1-g:.1f} H{x0:.1f}Z',np.clip(col*f,0,1),np.clip(col*f*.82,0,1),clip=m,rim=4)
    A.line(c,I,4); A.put(A.blur(A.mask(ell(84,74,26,15,-35)),4)*.8,'#ffffff'); A.im(300).save(OUT+'/disco-ball.webp',quality=90)
    A=Art(); I='#ab7b3a'; p='M22 238 L22 96 C22 24 74 8 128 8 C182 8 234 24 234 96 L234 238'
    A.line(p,I,15); A.line(p,'#ffd884',11); A.line(p,'#fff3cd',3,op=.9)
    for k,(x,y) in enumerate(((22,206),(22,160),(24,112),(42,58),(80,20),(176,20),(214,58),(232,112),(234,160),(234,206))): A.shape(ell(x,y,7.4),RAIN[k%6],RD[k%6],ink=I,w=1.3,rim=3)
    A.line('M128 12 V52','#8b86b8',4); out(A,'disco')
def jelly():
    A=Art(); I='#a85868'; A.shape(ell(128,222,112,22),'#ffffff','#cfd8e6','#ffffff',ink='#8d9ab2',rim=8,w=2)
    b='M54 74 C60 50 196 50 202 74 C206 116 218 176 222 204 C222 230 34 230 34 204 C38 176 50 116 54 74Z'
    m=A.shape(b,'#ff9fae','#dd6480','#ffe0e4',ink=I,rim=26,w=2.2); A.a=np.where(A.a>.98,.93+.07*(1-m),A.a)
    A.fill('M54 74 C60 50 196 50 202 74 C206 92 200 104 190 96 C182 90 176 112 164 110 C152 108 152 92 140 96 C130 100 130 122 116 120 C102 118 106 94 94 94 C82 94 80 112 68 108 C56 104 52 88 54 74Z','#fff1cf','#e8c98e','#ffffff',clip=m,rim=8); A.line('M54 88 C54 104 66 112 74 104 C82 94 88 90 96 94 C106 98 102 118 116 120 C130 122 130 100 140 96 C152 92 152 108 164 110 C176 112 182 90 190 96 C198 102 204 96 202 82','#c79a5c',1.8)
    A.line(b,I,2.2); A.eye(96,158,9); A.eye(160,158,9); A.cheek(72,174,12,9); A.cheek(184,174,12,9); A.smile(128,172,1.2)
    A.put(A.blur(A.mask('M62 128 C60 150 56 176 54 192 C62 196 66 190 68 178 C70 160 72 146 72 130 C70 122 64 122 62 128Z'),1.6)*.7,'#ffffff')
    A.shape(ell(128,66,62,13),'#fff6e0','#ecd3a4','#ffffff',ink='#c79a5c',rim=5,w=1.6)
    out(A,'jelly')
def car(n,c,d,l,ink):
    A=Art(); A.shape('M58 120 C58 60 198 60 198 120 L198 150 L58 150Z',mix(d,'#5d3c28',.12),mix(d,'#3a2a3a',.4),ink=ink,rim=9,w=2.4); out(A,n+'-back',300)
    A=Art(); A.shape('M14 188 C14 170 242 170 242 188 L238 222 C236 244 20 244 18 222Z','#6b7596','#454d6e','#98a2c4',ink='#3e4562',rim=9,w=2.4)
    b='M34 142 C44 120 212 120 222 142 C234 166 236 188 230 200 C222 216 34 216 26 200 C20 188 22 166 34 142Z'
    m=A.shape(b,c,d,l,ink=ink,rim=17,w=2.4); A.fill('M112 116 H144 V220 H112Z','#fff6e6','#e6d3b4',clip=m,rim=4); A.line(b,ink,2.4)
    for x in (70,186): A.shape(ell(x,168,22,21),'#fffdf2','#e2d8c0',ink=ink,rim=6,w=2.2); A.eye(x,169,10)
    A.cheek(46,190,11,8); A.cheek(210,190,11,8); A.smile(128,186,1.3); A.shape(star(128,150,.7),'#ffe08a','#eeb155',ink='#ab7b3a',w=1.5,rim=3)
    out(A,n,300)
def bump(): car('bump','#8fc4f0','#4f8fc8','#e0f1fc','#3f6d98'); car('bump2','#ffb26b','#dd7f35','#ffe8cc','#a05a24')
def boom():
    A=Art(); I='#4a4488'
    b='M28 170 C10 150 14 118 36 100 L160 20 C176 12 214 58 206 78 L98 180 C76 196 46 190 28 170Z'
    m=A.shape(b,'#8f88d8','#5a53a2','#c4c0f4',ink=I,rim=18,w=2.2)
    for k,(x,y) in enumerate(((66,96),(112,66))): A.fill(f'M{x-14} {y-10} L{x+6} {y-22} L{x+66} {y+52} L{x+50} {y+70}Z',('#ffe08a','#f9a3ae')[k],('#eeb155','#e2788a')[k],clip=m,rim=5)
    A.line(b,I,2.2); A.shape(ell(184,48,18,42,-42),'#3f396f','#2a2550','#5d5698',ink=I,rim=8,w=2); A.line(ell(184,48,24,48,-42),'#ffd884',7); A.line(ell(184,48,28,52,-42),'#ab7b3a',1.8); A.line(ell(184,48,20,44,-42),'#ab7b3a',1.6)
    A.eye(62,138,8.6); A.eye(98,120,8.6); A.cheek(50,158,10,8); A.cheek(112,136,10,8); A.smile(84,146,.9)
    out(A,'cannon')
    A=Art(); I='#ab7b3a'; A.shape(ell(128,128,104),'#ffd884','#eeb155','#fff6da',ink=I,rim=16,w=6); A.a*=1-A.mask(ell(128,128,72))*0
    A.shape(ell(128,128,74),'#f7a0a8','#dd7884','#ffd8dc',ink='#a85868',rim=14,w=5)
    for r in range(4): A.line(tf('M128 58 V198',rot=r*45,at=(128,128)),'#fff3df',11)
    A.shape(ell(128,128,24),'#ffe08a','#eeb155',ink=I,rim=7,w=5); A.im(150).save(OUT+'/cannon-wheel.webp',quality=90)
def rex():   # it runs: the legs are pictures of their own, the pet sits on its back
    C='#f79a86'; D='#d9634f'; L='#ffdcd2'; I='#99483c'; A=Art()
    for x,y,k,r in ((104,24,.8,34),(121,46,.95,62),(122,76,.9,96),(196,120,.9,20),(218,130,.72,18),(236,135,.55,16)): A.shape(tf(f'M{x-13} {y+10} Q{x-2} {y-18} {x+6} {y-16} Q{x+14} {y-4} {x+13} {y+10}Z',s=k,rot=r,at=(x,y)),'#ffe08a','#eeb155',ink='#ab7b3a',rim=4,w=1.8)
    b='M84 92 C96 104 104 116 116 118 C136 112 164 112 184 120 C208 130 230 138 254 134 C250 160 222 176 198 180 C186 206 150 218 118 210 C84 202 66 176 64 142 C62 120 68 104 84 92Z'
    m=A.shape(b,C,D,L,ink=I,rim=16,w=2.2); A.fill('M58 128 C76 134 92 160 100 178 C112 200 140 208 168 208 L120 226 L56 196Z','#fff3e0','#e8cfae',clip=m,rim=6)
    for x,y in ((172,140),(196,150),(152,158),(178,168)): A.fill(ell(x,y,7,5.4),'#e97f69','#d9634f',clip=m,rim=3)
    A.line(b,I,2.2)
    h='M62 22 C92 16 118 34 122 64 C124 92 108 112 82 114 C58 118 28 116 14 106 C2 98 4 78 14 70 C22 62 32 62 36 50 C40 34 48 24 62 22Z'
    m=A.shape(h,C,D,L,ink=I,rim=15,w=2.2); A.fill('M6 92 C28 104 64 104 92 92 L98 124 L6 124Z','#fff3e0','#e8cfae',clip=m,rim=5)
    A.line(h,I,2.2); A.line('M10 90 C30 102 62 102 88 86 Q92 82 90 78',I,2.2)
    for x in (26,44,62): A.shape(f'M{x-5} {96+(4 if x==44 else 3)} L{x} {107+(3 if x==44 else 2)} L{x+6} {96+(4 if x==44 else 2)}Z','#ffffff','#e6dccb',ink=I,w=1.2,rim=2)
    A.fill(ell(17,78,2.6,2.2),I); A.eye(64,60,10.4); A.cheek(92,74,11,9,'#e0503f',.55); out(A,'rex')
    A=Art(); A.shape('M196 88 C160 82 104 96 74 124 C48 122 30 134 38 146 C28 156 36 170 52 166 C58 180 76 178 80 166 C110 166 168 160 200 142Z',C,D,L,ink=I,rim=12,w=8); A.im(110).save(OUT+'/rex-arm.webp',quality=90)
    for n,k in (('rex-leg',0),('rex-leg2',.16)):
        A=Art(); c,d,l=(mix(q,'#6d3a48',k) for q in (C,D,L))
        A.shape('M92 30 C132 6 188 28 190 78 C190 112 168 128 160 150 C156 170 160 186 162 204 C164 226 146 234 120 234 C92 236 62 236 54 226 C48 212 66 200 92 196 C104 192 108 180 104 160 C100 140 82 120 78 92 C74 62 78 42 92 30Z',c,d,l,ink=I,rim=18,w=4)
        for x in (60,82,106): A.shape(ell(x,226,9,8),'#fff6da','#e4c994',ink='#ab7b3a',w=2.4,rim=4)
        A.im(150).save(f'{OUT}/{n}.webp',quality=90)
    A=Art(); q='M128 214 C92 214 84 178 100 150 C92 122 60 104 48 70 C52 56 68 58 76 68 C88 84 98 96 110 104 C112 80 110 56 118 34 C124 22 136 22 140 34 C148 56 144 80 148 104 C160 96 170 84 182 68 C190 58 206 56 210 70 C198 104 166 122 158 150 C172 178 164 214 128 214Z'
    A.fill(q,'#c98a45','#a86a2c',rim=10); A.im(72).save(OUT+'/rex-print.webp',quality=90)
def lift():   # the long neck is a lift: it slides up out of the collar with the pet on the head
    C='#9fd0f2'; D='#5f9fd0'; L='#e0f3fe'; I='#44769d'; A=Art()
    A.shape('M206 142 C230 134 246 112 252 90 C262 116 250 168 212 186Z',C,D,L,ink=I,rim=8,w=2.2)
    for x,k in ((92,.18),(176,.18)): A.shape(f'M{x-16} 186 L{x-15} 226 Q{x} 238 {x+17} 226 L{x+18} 186Z',mix(C,'#3d4f7c',k),mix(D,'#3d4f7c',k),ink=I,rim=7,w=2.2)
    b='M30 150 C30 112 82 98 132 98 C186 98 226 120 226 158 C226 196 182 212 128 212 C72 212 30 196 30 150Z'
    m=A.shape(b,C,D,L,ink=I,rim=18,w=2.2); A.fill('M20 178 C70 200 186 200 236 178 L236 226 L20 226Z','#fff6e6','#e2d2b4',clip=m,rim=6); A.line(b,I,2.2)
    for x in (58,204): 
        A.shape(f'M{x-19} 180 L{x-18} 230 Q{x} 244 {x+19} 230 L{x+20} 180 Q{x} 168 {x-19} 180Z',C,D,L,ink=I,rim=8,w=2.2)
        for k in (-10,1,12): A.shape(ell(x+k,232,5,4.4),'#fff6da','#e4c994',ink='#ab7b3a',w=1.3,rim=2)
    q='M106 100 C128 94 178 96 202 110 L204 168 C176 180 130 180 104 170Z'
    A.shape(q,'#f9a3ae','#e2788a','#ffe0e4',ink='#a85868',rim=8,w=2.2); A.line('M108 162 C134 172 176 172 200 160','#fff3df',4)
    for x,y in ((128,134),(155,137),(182,134)): A.shape(ell(x,y,11.5),'#fff3df','#d9bd92','#ffffff',ink='#a85868',w=1.8,rim=5)
    A.shape('M32 118 C40 134 92 138 104 120 C110 128 110 142 104 148 C88 162 44 158 32 146 C26 138 26 126 32 118Z','#ffe08a','#eeb155','#fff6da',ink='#ab7b3a',rim=6,w=2.2)
    out(A,'lift')
    A=Art(); q='M88 -20 C94 80 92 180 88 280 L168 280 C164 180 162 80 168 -20Z'; m=A.shape(q,C,D,L,ink=I,rim=16,w=4); A.fill('M80 -20 L104 -20 C110 80 108 180 104 280 L80 280Z','#fff6e6','#e2d2b4',clip=m,rim=5)
    for x,y,r in ((140,30,11),(152,84,9),(134,130,11),(150,186,10),(136,232,9)): A.fill(ell(x,y,r,r*.9),'#6fb1e0','#4b8dc2',clip=m,rim=4)
    A.line(q,I,4); A.im(300).save(OUT+'/lift-neck.webp',quality=90)
    A=Art()
    for x,r in ((160,-8),(192,10)): A.line(f'M{x} 96 L{x+r} 54',I,17); A.line(f'M{x} 96 L{x+r} 54',C,11); A.shape(ell(x+r,48,13),'#ffe08a','#eeb155',ink='#ab7b3a',w=3,rim=5)
    h='M150 78 C200 70 236 96 236 134 C236 172 208 190 168 190 C142 192 116 200 84 200 C44 200 18 186 18 160 C18 134 46 124 78 122 C98 118 110 84 150 78Z'
    m=A.shape(h,C,D,L,ink=I,rim=20,w=3.4); A.fill('M10 172 C60 196 130 184 176 176 L200 220 L10 220Z','#fff6e6','#e2d2b4',clip=m,rim=6); A.line(h,I,3.4)
    A.line('M22 166 C52 188 100 182 128 168',I,3.2); A.fill(ell(38,146,4,3.4),I); A.eye(142,122,14); A.cheek(168,154,16,12); out(A,'lift-head',260)
def ride():   # 搖搖車: a goldfish to ride on, on the box with the coin slot
    C='#ff9d80'; D='#e0644c'; L='#ffd8c2'; I='#a4483a'; A=Art()
    A.shape('M98 70 L96 128 L160 128 L158 70Z','#cfd6e6','#98a4c0',ink='#66738f',rim=5,w=2)
    A.shape('M36 122 C36 112 220 112 220 122 L228 186 C228 206 28 206 28 186Z','#8fcaee','#5596cc','#d6eefb',ink='#437aa4',rim=10,w=2.2)
    A.line('M34 138 C90 150 166 150 222 138','#fff6dc',5,op=.95)
    A.shape('M108 154 H148 V182 H108Z','#ffe08a','#eeb155','#fff6da',ink='#ab7b3a',rim=5,w=1.8); A.line('M128 160 V176','#7d5a45',4)
    for x in (64,192): A.shape(star(x,168,.8),'#ffe08a','#eeb155',ink='#ab7b3a',rim=3,w=1.6)
    out(A,'ride-box')
    A=Art()   # the far side: tail, back fin, steering wheel
    A.shape('M196 140 C214 110 236 92 252 94 C250 116 246 132 238 146 C248 162 252 180 248 196 C228 196 206 178 194 158Z',C,D,L,ink=I,rim=9,w=2.4)
    for d in ('M206 142 Q224 122 242 110','M206 152 Q226 162 240 180'): A.line(d,'#fff0dc',3,taper=True)
    A.line('M100 132 L88 92','#7d8aa6',9); A.line('M100 132 L88 92','#cfd6e6',5.4); A.line(ell(85,86,9,21,24),'#5d4a42',9); A.line(ell(85,86,9,21,24),'#8a7266',4.6); out(A,'ride-back')
    A=Art()   # the near side of the fish; the pet sits behind it
    b='M20 150 C22 116 46 96 76 100 C88 102 94 114 104 120 C126 130 156 128 176 116 C188 110 202 118 206 136 C208 168 184 210 118 210 C56 210 18 186 20 150Z'
    m=A.shape(b,C,D,L,ink=I,rim=18,w=2.4); A.fill('M12 176 C60 200 150 204 208 166 L208 222 L12 222Z','#fff4e2','#ecd2b0',clip=m,rim=7)
    for x,y in ((122,150),(146,146),(168,142),(134,166),(158,162),(180,156)): A.line(f'M{x} {y-9} q9 9 0 18','#e0644c',2.4,clip=m)
    A.line(b,I,2.4); A.line('M106 122 C128 132 156 130 174 118','#ffe08a',6); A.line('M106 118 C128 128 156 126 174 114',I,1.8)
    A.shape('M96 172 C100 196 126 210 146 202 C146 186 130 172 110 168Z',C,D,L,ink=I,rim=6,w=2.2); A.eye(56,142,12); A.cheek(80,164,13,10); A.openm(36,160,.9)
    out(A,'ride')
def lantern():   # 走馬燈: the pictures on the drum inside go round, and their light goes round the place
    A=Art(); I='#8a4a34'
    m=A.shape('M56 58 H200 L200 206 H56Z','#fff3c4','#ffd287','#fffdee',ink=I,rim=22,w=2.2); out(A,'lantern-back')
    A=Art()
    A.shape('M128 2 C134 10 138 14 138 22 H118 C118 14 122 10 128 2Z','#ffe08a','#eeb155',ink='#ab7b3a',rim=4,w=1.8)
    A.shape('M118 20 H138 C150 34 190 38 226 44 C232 50 230 58 222 60 H34 C26 58 24 50 30 44 C66 38 106 34 118 20Z','#f4837c','#cf5553','#ffc6bc',ink='#9c4644',rim=8,w=2.2); A.line('M36 56 H220','#ffe08a',4)
    for x in (52,103,153,204): A.shape(f'M{x-5} 58 H{x+5} V208 H{x-5}Z','#f4837c','#cf5553','#ffc6bc',ink='#9c4644',rim=3,w=1.8)
    A.shape('M36 204 H220 C228 206 230 216 224 220 L212 236 H44 L32 220 C26 216 28 206 36 204Z','#f4837c','#cf5553','#ffc6bc',ink='#9c4644',rim=8,w=2.2); A.line('M40 216 H216','#ffe08a',4)
    for x in (30,226):
        A.line(f'M{x} 60 V74','#ab7b3a',2.4); A.shape(ell(x,82,9),'#ffe08a','#eeb155',ink='#ab7b3a',rim=4,w=1.6)
        for k in (-4,0,4): A.line(f'M{x+k*.5} 90 L{x+k} 112','#cf5553',2.4)
    out(A,'lantern')
    INK='#a8513c'   # four pictures cut from paper
    def cut(n,parts,eye):
        A=Art()
        for p in parts: A.fill(p,INK,'#8a3e30','#c8705a',rim=8)
        A.fill(ell(*eye,8),'#ffe9b0','#ffe9b0',rim=1); A.im(150).save(f'{OUT}/cut-{n}.webp',quality=90)
    cut('fish',['M20 128 C40 76 130 66 176 122 C196 96 224 82 242 82 C228 110 228 146 242 176 C222 176 194 160 176 136 C132 190 40 180 20 128Z','M92 78 C104 50 138 48 150 66 L150 92Z','M96 172 L128 206 L142 164Z'],(62,118))
    cut('rabbit',[ell(150,166,66,50),ell(84,112,40,36),'M80 86 C60 44 62 14 78 12 C96 14 104 50 102 86Z','M96 88 C98 44 116 18 130 24 C142 34 128 70 116 94Z',ell(216,150,18,18),'M100 196 H190 L200 222 H92Z'],(68,108))
    cut('horse',['M44 92 C54 58 92 44 112 60 C124 84 126 108 150 112 C186 106 214 116 218 146 L228 220 H204 L194 172 H146 L128 220 H104 L108 160 C94 146 88 128 86 110 L58 122 C44 118 38 104 44 92Z','M96 52 C120 34 146 62 142 104 L120 108 C122 84 114 66 96 62Z','M210 126 C240 126 246 160 238 190 C226 176 220 160 208 150Z','M80 60 L84 34 L102 54Z'],(76,82))
    cut('bird',['M28 120 L56 108 C70 76 118 78 126 108 C150 134 192 130 232 108 C226 156 190 190 140 190 C92 190 66 160 62 130Z','M110 128 C130 84 170 54 206 52 C204 96 180 132 142 148Z','M124 186 L118 222 M150 186 L152 222'],(82,106))
def pow():
    A=Art(); q=[]
    for i in range(20): a=i*math.pi/10; r=118 if i%2==0 else 66; q.append((128+r*math.cos(a),128+r*math.sin(a)))
    A.shape([(np.array(q),True)],'#fff0a8','#ffc24a','#ffffff',ink='#d98a2c',rim=16,w=6); A.im(120).save(OUT+'/pow.webp',quality=90)
def all_():   # the toys of several parts in one picture, for their button and as the shape in the capsule
    from PIL import Image
    def join(n,parts,size=220):
        S=Image.new('RGBA',(512,512))
        for f,x,y,w in parts: m=Image.open(f'{OUT}/{f}.webp').convert('RGBA'); m=m.resize((w*2,w*2),Image.LANCZOS); T=Image.new('RGBA',(512,512)); T.paste(m,(x*2,y*2)); S=Image.alpha_composite(S,T)
        S.resize((size,size),Image.LANCZOS).save(f'{OUT}/{n}-all.webp',quality=90)
    join('pool',[('pool-back',0,0,256),('pool',0,0,256)]); join('shell',[('shell-top',0,-16,256),('shell-in',0,0,256),('pearl',92,54,72),('shell',0,0,256)])
    join('disco',[('disco',0,0,256),('disco-ball',82,50,92)]); join('cannon',[('cannon',0,0,256),('cannon-wheel',48,132,108)]); join('chick',[('chick-key',160,34,84),('chick',0,0,256)]); join('surf',[('surf',0,0,256),('surf-front',0,0,256)]); join('bump',[('bump-back',0,-10,256),('bump',0,-10,256)])
    join('ride',[('ride-box',0,40,256),('ride-back',22,-30,212),('ride',22,-30,212)]); join('lantern',[('lantern-back',0,0,256),('cut-fish',58,94,84),('cut-rabbit',120,88,84),('lantern',0,0,256)]); join('rex',[('rex-leg2',118,136,112),('rex-leg',86,140,112),('rex',0,-8,256),('rex-arm',50,104,60)]); join('lift',[('lift-neck',18,40,100),('lift',0,14,256),('lift-head',-2,-24,124)])
SECOND=['pool','chick','surf','log','moto','shell','disco','jelly','bump','boom','pow','rex','lift','ride','lantern','all_']
ALL=['base','tramp','bubble','whale','fly','snow','horse','floaty','candy','balloon','hat']+SECOND
for f in sys.argv[1:] or ALL: globals()[f]()
