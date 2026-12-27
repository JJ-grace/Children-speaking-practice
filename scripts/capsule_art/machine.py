"""The 扭蛋機 of js/capsule-machine.js: the creature whose nose is the knob, its faces and the capsules.
Run: python3 scripts/capsule_art/machine.py (all) or with names, such as: front eyes."""
import os; os.environ.update(PS='4',PW='320',PH='450')
from paint import *
from paint import _w,_g
from pathlib import Path
OUT=str(Path(__file__).resolve().parents[2]/'img/capsule')
SZ=(960,1350)
C='#f8a08c'; CD='#e07763'; CI='#a55647'; Y='#ffd884'; YD='#eeb155'; YI='#ab7b3a'
def out(A,n,size=SZ,crop=None):
    im=A.im(size)
    if crop: im=im.crop(crop)
    im.save(f'{OUT}/{n}.webp',quality=90,method=6)
def grad(A,m,stops,k=.03):
    ys=np.array([p for p,_ in stops]); cs=np.array([hx(c) for _,c in stops]); y=YY[:,0]
    g=np.stack([np.interp(y,ys,cs[:,i]) for i in range(3)],1)[:,None,:]*np.ones((1,NW,1),np.float32)
    A.put(m,np.clip(g+(_w*k)[...,None],0,1))
dome='M44 232 C22 196 18 158 30 122 C48 70 100 40 160 40 C220 40 272 70 290 122 C302 158 298 196 276 232Z'
def back():
    A=Art(); m=A.mask(dome); grad(A,m,[(40,'#f3fbff'),(140,'#dff1fb'),(236,'#c6e2f1')])
    A.soft('M50 236 Q160 196 270 236Z','#8fb9cf',.45,9,clip=m); out(A,'m-back')
def front(happy=True):
    A=Art()
    # glass: rim light and shine
    m=A.mask(dome); inner=A.blur(1-m,9)*m; A.put(np.clip(inner*.85,0,1),hx('#ffffff'))
    A.line(dome,'#7fa9bf',2.2)
    A.put(A.blur(A.mask('M52 150 C50 108 78 76 112 64 C120 62 122 70 115 74 C88 88 70 112 68 150 C67 160 53 160 52 150Z'),1.2)*.8,'#ffffff')
    A.put(A.blur(A.mask(ell(63,180,7,9)),1)*.75,'#ffffff'); A.put(A.blur(A.mask('M262 118 C270 138 272 160 268 180 C266 184 262 182 262 178 C264 158 262 140 255 122Z'),1.2)*.55,'#ffffff')
    # cap with a star
    A.shape('M100 62 C106 38 132 30 160 30 C188 30 214 38 220 62 Q160 44 100 62Z',C,CD,'#ffd0c0',ink=CI,rim=9)
    star=tf('M0 -20 L5.8 -7.400 19 -6 9 3 12 16 0 9 -12 16 -9 3 -19 -6 -5.800 -7.400Z',160,26,.95,at=(0,0)); A.shape(star,Y,YD,'#fff2c8',ink=YI,rim=6)
    # feet
    for x in (92,228): A.shape(f'M{x-34} 408 Q{x-38} 440 {x-12} 441 L{x+14} 441 Q{x+38} 440 {x+34} 408Z',CD,'#c25d4d',C,ink=CI,rim=6)
    # small arms
    for sx in (1,-1): A.shape(tf('M34 292 C12 294 -2 312 4 334 C8 346 24 344 28 332 C30 322 36 318 44 318Z',sx=sx,at=(160,300)),C,CD,'#ffd0c0',ink=CI,rim=8)
    body='M62 226 L258 226 C288 226 300 252 302 300 C304 352 298 392 282 408 C268 422 52 422 38 408 C22 392 16 352 18 300 C20 252 32 226 62 226Z'
    b=A.shape(body,C,CD,'#ffc9b8',ink=CI,rim=20,w=2,hi=(.3,.12))
    A.soft('M50 246 C36 262 32 290 34 316 C38 320 42 318 43 312 C44 288 50 268 62 254Z','#ffffff',.55,2.5,clip=b)
    # yellow collar under the glass
    A.soft('M34 240 Q160 262 286 240 L286 250 Q160 272 34 250Z','#a04b3c',.3,4)
    col='M38 216 Q160 232 282 216 Q296 226 288 241 Q160 260 32 241 Q24 226 38 216Z'
    A.shape(col,Y,YD,'#fff2c8',ink=YI,rim=7,w=1.8)
    for i in range(7): x=62+i*32.700; A.put(A.mask(ell(x,234.500+3.500*(1-((x-160)/110)**2),3.600))*.85,'#fff7e0')
    # muzzle
    mz='M160 292 C214 292 252 318 252 352 C252 386 212 404 160 404 C108 404 68 386 68 352 C68 318 106 292 160 292Z'
    A.shape(mz,'#fff1dd','#ecca9f','#fffdf6',ink='#c48a6a',rim=12,w=1.500)
    for sx in(-1,1): A.soft(ell(160+sx*114,318,17,13),'#f57f74',.5,2.5)
    out(A,'m-front')
def eyes():
    A=Art()
    for x in (88,232): A.eye(x,281,11.500)
    out(A,'m-eyes')
    A=Art()
    for x,s in ((88,1),(232,-1)): A.line(f'M{x-11*s} {271} Q{x+4*s} {278} {x+12*s} {282} Q{x+2*s} {286} {x-11*s} {293}','#4a342b',3.4)
    out(A,'m-squeeze')
    A=Art()
    for x in (88,232): A.line(f'M{x-12} 285 Q{x} 269 {x+12} 285','#4a342b',3.4)
    out(A,'m-smile')
    A=Art()
    for x in (88,232): A.line(f'M{x-12} 278 Q{x} 290 {x+12} 278','#4a342b',3.2)
    out(A,'m-sleep')
def mouth():
    A=Art(); A.line('M128 383 Q160 399 192 383','#9a5a48',2.8); A.line('M125 379 q2 5 6 6 M195 379 q-2 5 -6 6','#9a5a48',2.2); out(A,'m-shut')
    A=Art(); p='M114 356 Q160 346 206 356 Q214 384 195 399 Q160 410 125 399 Q106 384 114 356Z'
    m=A.shape(p,'#8f4a44','#6b322f','#a85c54',ink='#7a3c34',rim=9,w=2)
    A.fill('M124 396 Q160 372 196 396 Q180 410 160 410 Q140 410 124 396Z','#f59a90','#dd7a72',clip=m,rim=5); out(A,'m-open')
def nose():
    A=Art(); cx,cy=160,225
    A.shape(ell(cx,cy,62),'#fffaf0','#e3cba8','#ffffff',ink='#b08a62',rim=12,w=2.2)
    A.line(ell(cx,cy,51),'#e9d2ae',2)
    for i in range(8):
        a=i*math.pi/4+.39; A.put(A.mask(ell(cx+51*math.cos(a),cy+51*math.sin(a),2.6)),'#e7bf82')
    h='M106 206 Q100 206 100 225 Q100 244 106 244 L142 244 Q160 256 178 244 L214 244 Q220 244 220 225 Q220 206 214 206 L178 206 Q160 194 142 206Z'
    A.soft(tf(h,dy=6,s=.9,at=(160,225)),'#8a5a35',.4,4); h=tf(h,s=.9,at=(160,225)); A.shape(h,Y,YD,'#fff4cc',ink=YI,rim=9,w=2.2); A.soft(tf('M110 212 L140 212 Q160 202 180 212 L208 212 Q180 217 160 214 Q140 217 110 217Z',s=.9,at=(160,225)),'#ffffff',.75,1.5)
    A.shape(ell(cx,cy,11),'#fff2c8','#e9b25c',ink=YI,rim=4,w=1.6)
    im=A.im((960,1350)); im.crop((480-204,675-204,480+204,675+204)).resize((360,360),Image.LANCZOS).save(OUT+'/nose.webp',quality=90)
COL=dict(pink=('#f9a3ae','#e2788a'),yellow=('#ffd46e','#eaa945'),mint=('#9ddcc0','#66b594'),blue=('#97cdf0','#5f9fd0'),lilac=('#cbb6f0','#9d82d3'),orange=('#fbb27a','#e58849'))
def caps():
    for n,(c,d) in COL.items():
        ink=mix(d,'#5d3c28',.45)
        # whole small one, for the dome
        A=Art(); cx,cy,r=160,225,100; al=ell(cx,cy,r); m=A.mask(al)
        A.put(m*.80,hx('#f8fdff')); A.put(np.clip(A.blur(1-m,14)*m*.9,0,1),hx('#cfe3ee'))
        lo=f'M{cx-r} {cy} Q{cx} {cy+30} {cx+r} {cy} L{cx+r+9} {cy+r+9} L{cx-r-9} {cy+r+9}Z'; A.fill(lo,c,d,clip=m,rim=22)
        A.line(f'M{cx-r} {cy} Q{cx} {cy+30} {cx+r} {cy}',mix(d,'#ffffff',.55),9,clip=m); A.line(f'M{cx-r} {cy+5} Q{cx} {cy+35} {cx+r} {cy+5}',ink,3.5,clip=m,op=.6)
        A.put(A.blur(A.mask(ell(cx-40,cy-48,24,14,-35)),2)*.95,'#ffffff'); A.put(A.blur(A.mask(ell(cx-46,cy+52,12,7,40)),2)*.5,'#ffffff')
        A.line(al,ink,5); im=A.im(SZ); im.crop((480-309,675-309,480+309,675+309)).resize((200,200),Image.LANCZOS).save(f'{OUT}/cap-{n}.webp',quality=90)
        # big one in two halves
        A=Art(); m=A.mask(al); lo=f'M{cx-r-1} {cy} Q{cx} {cy+34} {cx+r+1} {cy} L{cx+r+9} {cy+r+9} L{cx-r-9} {cy+r+9}Z'
        inside=ell(cx,cy,r,17); A.fill(inside,mix(d,'#5d3c28',.18),mix(d,'#5d3c28',.4),rim=6); im=A.im(SZ); box=(480-330,675-330,480+330,675+330); im.crop(box).resize((440,440),Image.LANCZOS).save(f'{OUT}/big-{n}-in.webp',quality=90)
        A=Art(); A.fill(lo,c,d,clip=m,rim=18,hi=(.3,.3)); q=np.clip(A.a,0,1)
        lip=f'M{cx-r-3} {cy-3} Q{cx} {cy+31} {cx+r+3} {cy-3} L{cx+r+3} {cy+9} Q{cx} {cy+45} {cx-r-3} {cy+9}Z'
        A.line(f'M{cx-r} {cy+4} C{cx-r+2} {cy+56} {cx-56} {cy+r} {cx} {cy+r} C{cx+56} {cy+r} {cx+r-2} {cy+56} {cx+r} {cy+4}',ink,2.4)
        A.shape(lip,mix(c,'#ffffff',.35),d,'#ffffff',ink=ink,rim=4,w=2); A.put(A.blur(A.mask(ell(cx-58,cy+48,8,17,-35)),1.5)*.6,'#ffffff')
        A.im(SZ).crop(box).resize((440,440),Image.LANCZOS).save(f'{OUT}/big-{n}-lo.webp',quality=90)
    A=Art(); cx,cy,r=160,225,100; up=f'M{cx-r} {cy} C{cx-r} {cy-56} {cx-56} {cy-r} {cx} {cy-r} C{cx+56} {cy-r} {cx+r} {cy-56} {cx+r} {cy} Q{cx} {cy+34} {cx-r} {cy}Z'
    m=A.mask(up); A.put(m*.34,hx('#eef9ff')); A.put(np.clip(A.blur(1-m,9)*m*.9,0,1),hx('#ffffff')); A.line(up,'#86aec4',2.4)
    A.put(A.blur(A.mask('M84 206 C84 176 104 150 130 140 C138 138 140 146 133 149 C112 160 99 180 98 206 C97 213 84 213 84 206Z'),1.2)*.95,'#ffffff'); A.put(A.blur(A.mask(ell(222,176,5,12,-28)),1.2)*.7,'#ffffff')
    A.im(SZ).crop((480-330,675-330,480+330,675+330)).resize((440,440),Image.LANCZOS).save(OUT+'/big-up.webp',quality=90)
import sys
for f in (sys.argv[1:] or ['back','front','eyes','mouth','nose','caps']): globals()[f]()
