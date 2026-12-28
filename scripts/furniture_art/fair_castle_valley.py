from kit import *
from yard_beach import palmleaf
import paint as fpaint
def balloon(A):
    for d in ('M20 42 Q26 70 30 95','M41 40 Q36 70 30 95'): A.line(d,'#b99b86',.9)
    balloon1(A,19,23,16.500,20,RD); balloon1(A,41,21,16.500,20,BL); fl(A,heart(19,24,1.500),('#fffaf6','#f3cfca','#ffffff'),2); fl(A,star(41,21,6.500,.5),('#fffbe6','#f0dca8','#ffffff'),2)
def fireworks(A):
    def burst(x,y,r,cs,n=12):
        glow(A,x,y,r*.7,cs[0],.35)
        for i in range(n):
            a=i*2*math.pi/n; R=r*(1 if i%2 else .78); c=cs[i%len(cs)]; dx,dy=math.cos(a),math.sin(a); A.line(f'M{x+dx*R*.25} {y+dy*R*.25} L{x+dx*R*.82} {y+dy*R*.82}',c,1.500,taper=True); A.put(A.mask(ell(x+dx*R,y+dy*R,1.250)),hx(c))
        fl(A,ell(x,y,1.900),YE,1)
    burst(27,27,24,['#f08a9c','#f8b27c']); burst(65,20,18,['#7fb0e6','#a78be0']); burst(66,48,10.500,['#7cc79a','#f3c45e'],10)
    [fl(A,star(x,y,2.600,.45),c,1) for x,y,c in ((47,46,YE),(8,53,PK),(85,40,YE),(46,6,LI))]
def teacup(A):
    ground(A,46,68.300,42,1.300); sh(A,ell(46,62,44,6),('#fdf3f5','#e6c9d2','#ffffff',PK[3]),3); A.line(ell(46,61.500,37,4),PK[0],1,op=.9)
    A.line('M76 23 C96 18 94 48 70 46',PK[3],6.500); A.line('M76 23 C96 18 94 48 70 46',PK[0],4.700)
    m=sh(A,'M8 14 H80 C80 40 70 60 58 63 H30 C18 60 8 40 8 14Z',PK,9); sh(A,ell(44,14,36,7.500),('#fff7f4','#e8cfd0','#ffffff',PK[3]),3,.8); A.fill(ell(44,15.500,31,5),'#f3d9c0','#d5ab88','#fbeadb',rim=3); A.line('M20 16 Q32 13 44 15.500','#fff6ec',1,taper=True)
    for x,c in ((20,WH),(44,YE),(68,WH)): pass
    A.fill('M6 25 Q44 36 82 25 V30 Q44 41 6 30Z','#fffaf4','#ecd4d8',rim=1.500,clip=m)
    [ (sh(A,ell(x,y,5.200),c,2.200,.7),fl(A,heart(x,y+.6,.6),WH,.8)) for x,y,c in ((23,43,BL),(44,46.500,YE),(65,43,MT))]; gleam(A,'M13 24 Q15 36 20 44',1.600,.6)
def ferris(A):
    ground(A,50,108.300,33,1.500); cx,cy,r=50,46,37
    for a,b in (((cx,cy),(24,107)),((cx,cy),(76,107))): sh(A,limb([a,((a[0]+b[0])/2,(a[1]+b[1])/2),b],2.200),BL,1.800,.8)
    A.line('M34 85 H66',BL[3],3); A.line('M34 85 H66',BL[0],1.600); sh(A,rr(17,104.500,66,4.500,2),GO,2,.8)
    for i in range(8): a=i*math.pi/4; A.line(f'M{cx} {cy} L{cx+r*math.cos(a)} {cy+r*math.sin(a)}',LI[3],1.900); A.line(f'M{cx} {cy} L{cx+r*math.cos(a)} {cy+r*math.sin(a)}',LI[0],1)
    for q in (r,r-7): A.line(ell(cx,cy,q),LI[3],2.700 if q==r else 1.800); A.line(ell(cx,cy,q),LI[0],1.500 if q==r else .9)
    sh(A,ell(cx,cy,6.500),YE,3,.8); fl(A,heart(cx,cy+.6,.9),RD,1.200)
    for i,c in enumerate((RD,YE,MT,BL,PK,OR,LI,GR)):
        a=i*math.pi/4; x=cx+r*math.cos(a); y=cy+r*math.sin(a)+1; sh(A,f'M{x-6.500} {y+1} H{x+6.500} Q{x+6.500} {y+8} {x+3} {y+8} H{x-3} Q{x-6.500} {y+8} {x-6.500} {y+1}Z',c,2.200,.8); A.fill(rr(x-5,y-3,10,4,.5),'#fdf6ea','#e3d2c0',rim=1); A.line(f'M{x-5} {y-3} V{y+1} M{x+5} {y-3} V{y+1}',c[3],.7); sh(A,f'M{x-7.300} {y-2.500} Q{x} {y-10.500} {x+7.300} {y-2.500} Q{x} {y-4} {x-7.300} {y-2.500}Z',c,1.700,.8)
def popcorn(A):
    ground(A,35,90.500,21,1.300); rng=np.random.default_rng(6); K=('#fff6dc','#ecd29c','#fffdf4','#b9935a')
    for x,y in ((20,31),(30,34),(41,34),(51,31),(14,37),(56,37),(25,22),(36,24),(47,22),(31,13),(41,14),(36,6.500),(19,27.500),(52,27)):
        m=np.zeros_like(A.a)
        for dx,dy,rr_ in ((-3,-1,4),(3,-1.500,4),(0,2.500,4.200),(0,-3,3.500)): m=np.maximum(m,A.mask(ell(x+dx,y+dy,rr_)))
        k=np.clip((A.blur(m,.3)-.45)*8,0,1); inn=np.clip((A.blur(m,.5)-.66)*9,0,1); A.put(k,hx(K[3])); s=np.clip(A.blur(1-np.roll(m,-int(1.2*fpaint.S),0),2.200)*1.300,0,1)[...,None]; A.put(inn,hx(K[0])+(hx(K[1])-hx(K[0]))*s); A.put(A.mask(ell(x+.5,y+.8,1.300,1))*.7,hx('#eebf6e'))
    P='M9 38 Q14 35 18.500 38 Q23 35 27.500 38 Q31.500 35 35 38 Q39 35 43 38 Q47.500 35 52 38 Q56 35 61 38 L54.500 87 Q54 90 51 90 H19 Q16 90 15.500 87Z'; m=sh(A,P,WH,7)
    for i in range(-2,3): x=35+i*10.500; w=2.900; b=35+(x-35)*.8; A.fill(f'M{x-w} 30 H{x+w} L{b+w*.8} 92 H{b-w*.8}Z',RD[0],RD[1],RD[2],rim=4,clip=m)
    A.line(P,RD[3],.95); sh(A,ell(35,63,11.500),CR,3,.8); fl(A,star(35,63,8,.5),YE,3); A.line(star(35,63,8,.5),YE[3],.7)
def train(A):
    ground(A,55,68,52,1.400); A.line('M44 53 H60',DK[0],3); [puff(A,[p],'#ffffff','#dde3ee','#b6c0d2',2) for p in ((44,6,5,4),(52,3.500,3.200,2.500))]
    sh(A,soften([(37,14),(47,14),(45,27),(39,27)],1.500),DK,3,.8); sh(A,rr(35.500,10.500,13,5,2),GO,2,.8)
    sh(A,rr(8,14,23,30,3),RD,5); sh(A,rr(12.500,19,14,12,2.500),SK,3,.8); sh(A,'M4 14 Q4 8 9 8 H31 Q35.500 8 35.500 14Z',BL,3); m=sh(A,'M8 32 H46 Q54 32 54 42 V56 H8Z',RD,6); sh(A,ell(52.500,40,3,4.500),YE,1.800,.8); A.fill('M8 49 H55 V52.500 H8Z',GO[0],GO[1],GO[2],rim=1.200,clip=m); face(A,38,40.500,4.500,1.600,.2,w=.8)
    sh(A,rr(60,24,46,32,5),MT,7); sh(A,'M57.500 25 Q58 18 64 18 H102 Q108 18 108.500 25Z',YE,3); [ (sh(A,rr(x,29.500,16,12,3),SK,3,.8)) for x in (65,85)]; A.fill(rr(61,48,44,3.500,1),'#fffaf2','#dfe8dd',rim=1)
    for x,r in ((18,8.500),(39,8.500),(71,8),(95,8)): sh(A,ell(x,59,r),('#8c7a86','#665662','#b5a5af','#54454f'),3); sh(A,ell(x,59,r*.62),GO,2,.7); fl(A,ell(x,59,1.500),RD,.8)
def carousel(A):
    ground(A,50,102,46,1.500); [sh(A,rr(x,38,3.200,54,1.400),GO,1.500,.7) for x in (12,84.800)]; sh(A,rr(43,38,14,54,2),CR,5,.8); [fl(A,heart(50,y,.9),PK,1.500) for y in (54,68,82)]
    def horse(x,y,c,mane,sx):
        g=lambda p:tf(p,x-50,y-50,.92,at=(50,50),sx=sx); A.line(g('M50 20 V76'),GO[3],2); A.line(g('M50 20 V76'),GO[0],1.100)
        for d in ('M42 55 L38 65','M46 56 L46 66','M56 56 L60 65','M58 54 L64 61'): A.line(g(d),c[3],3.400); A.line(g(d),c[0],2)
        A.line(g('M38 50 Q31 52 32 60'),mane[1],3,taper=True); sh(A,g('M39 48 C42 44 52 46 56 45 C58 40 59 36 62 33 L65 31 C70 33 73 38 73 41 C71 44 67 43 65 42 C64 48 62 56 56 57.500 C48 59 38 59 37 53 C36.500 50 38 49 39 48Z'),c,4,.8)
        sh(A,g('M62 32 C56 34 54 40 54 45 C57 44 60 40 63 37Z'),mane,2,.6); sh(A,g('M45 45.500 Q50 48 55 45.500 L54 52 Q50 54 46 52Z'),RD,1.500,.6); A.put(A.mask(g(ell(66,37,1.100,1.300))),'#46322a')
    horse(27,64,('#fffaf6','#e3d3d6','#ffffff','#a58d94'),PK,1); horse(74,70,('#fbe6cf','#dcb893','#fff6ea','#a07c5c'),LI,1)
    sh(A,rr(5,91,90,9.500,3.500),PK,4); [sh(A,ell(x,95.700,2),YE,1,.6) for x in range(14,90,12)]; sh(A,rr(12,87.500,76,4.500,2),GO,2,.7)
    P='M50 8 C58 20 78 30 95 36 Q95 43 88.500 43 Q82 43 82 38 Q81 44 74 44 Q67 44 66 38.500 Q65 45 58 45 Q51 45 50 39 Q49 45 42 45 Q35 45 34 38.500 Q33 44 26 44 Q19 44 18 38 Q18 43 11.500 43 Q5 43 5 36 C22 30 42 20 50 8Z'; m=sh(A,P,RD,6)
    for a,b,c,d in ((18,34,30,46),(66,82,54,70)): A.fill(f'M50 6 Q{(a+50)/2} 26 {a} 48 H{b} Q{(b+50)/2+1} 26 50 6Z','#fffaf2','#eed9cf',rim=4,clip=m)
    A.line('M5 36 Q50 42 95 36','#ffe3a0',1.600,clip=m); A.line(P,RD[3],.95); sh(A,star(50,6.500,6,.5),YE,2,.8)
def ticket(A):
    P='M4 5 H56 Q58 5 58 7 V12.500 Q53.500 13.500 53.500 18 Q53.500 22.500 58 23.500 V29 Q58 31 56 31 H4 Q2 31 2 29 V23.500 Q6.500 22.500 6.500 18 Q6.500 13.500 2 12.500 V7 Q2 5 4 5Z'; ground(A,30,32.800,25,.9); sh(A,P,YE,5); A.line('M9 8.500 H51 M9 27.500 H51','#fff6d6',1,op=.9)
    [A.put(A.mask(ell(17.500,y,.8)),hx(YE[1])) for y in (8.500,12,15.500,19,22.500,26)]; sh(A,star(35.500,18.500,8,.5),RD,3,.8); [fl(A,ell(x,y,1),c,.6) for x,y,c in ((24,12,BL),(24,24,MT),(47,12,PK),(47,24,LI))]; fl(A,heart(12,18.500,.7),PK,1)
def pinwheel(A):
    ground(A,25,82.800,8,.9); sh(A,rr(23.300,27,3.400,55,1.500),WD,1.500,.8)
    for i,c in enumerate((RD,YE,MT,BL)):
        r=i*90; sh(A,tf('M25 25 L25 3 Q36 3 41 13 Q36 21 25 25Z',rot=r,at=(25,25)),c,4,.9); fl(A,tf('M25 25 L25 5 Q26 15 33 20.500Z',rot=r,at=(25,25)),(mix(c[0],'#ffffff',.45),c[0],'#ffffff'),3)
    sh(A,ell(25,25,3.300),WH,1.700,.8)
    sh(A,'M25 50 C19 46 16 48 17 52 C18 55 23 53.500 25 51 C27 53.500 32 55 33 52 C34 48 31 46 25 50Z',PK,1.500,.7)
def cottoncandy(A):
    ground(A,22,78.800,7,.9); m=sh(A,'M17 42 H27 L23.500 77 Q22 79 20.500 77Z',WH,3); [A.line(f'M16 {y} L28 {y-4}',RD[0],1.500,clip=m) for y in (52,59,66,73)]
    parts=[(13,31,10,10),(31,31,10,10),(11,20,9.500,9.500),(33,20,9.500,9.500),(22,11,12,9.500),(22,38,12,8),(22,24,14,14)]; m=np.zeros_like(A.a)
    for p in parts: m=np.maximum(m,A.mask(ell(*p)))
    m=A.blur(m,.5); A.put(np.clip((m-.5)*6+.5,0,1),hx(PK[1])*.35+hx(PK[3])*.25+hx('#ffffff')*.4); inn=np.clip((A.blur(m,.7)-.62)*8,0,1); s=np.clip(A.blur(1-np.roll(np.roll(m,-int(1.5*fpaint.S),0),-int(1.5*fpaint.S),1),5)*1.400,0,1)[...,None]
    A.put(inn,np.clip(hx('#fdd5e0')+(hx('#eda4ba')-hx('#fdd5e0'))*s+(fpaint._w*.06)[...,None],0,1)); [A.put(A.blur(A.mask(ell(x,y,r,r*.7,-20)),1.800)*.75*inn,'#ffffff') for x,y,r in ((18,9,5),(9,19,4.500),(28,20,5))]
    [A.line(p,'#e39ab1',1.100,taper=True,op=.85) for p in ('M14 27 C12 22 18 18 22 21 C26 24 22 29 18 27','M28 36 C26 32 31 29 34 32','M24 13 C23 9 29 8 31 11')]
# castle
def castleflags(A):
    sh(A,rr(3,6,144,4.500,2),GO,2,.8); [sh(A,ell(x,8.200,3.800),GO,2,.8) for x in (4.500,145.500)]
    for x,c,k in ((12,RD,0),(58,BL,1),(104,LI,2)):
        m=sh(A,f'M{x} 9.500 H{x+34} V52 L{x+17} 41 L{x} 52Z',c,6); A.line(f'M{x+2.500} 11 V46.500 L{x+17} 37.500 L{x+31.500} 46.500 V11','#fff3d0',1.100,op=.85); sh(A,rr(x-1,5.500,36,5.500,2),GO,2,.75)
        (fl(A,star(x+17,24,8,.5),YE,2.500) if k!=1 else sh(A,f'M{x+9} 30 L{x+8} 18.500 L{x+13} 23 L{x+17} 16 L{x+21} 23 L{x+26} 18.500 L{x+25} 30Z',YE,2.500,.7))
def stainedglass(A):
    P='M3 82 V34 C3 14 16 2.500 33 2.500 C50 2.500 63 14 63 34 V82Z'; Q='M8 77.500 V34 C8 18 19 7.500 33 7.500 C47 7.500 58 18 58 34 V77.500Z'; sh(A,P,ST,5); m=A.mask(Q)
    for q,c in (([(33,40),(33,0),(0,0),(0,50)],PK),([(33,40),(33,0),(70,0),(70,50)],LI),([(33,40),(0,50),(0,80),(33,80)],MT),([(33,40),(70,50),(70,80),(33,80)],BL)): A.fill(poly(*q),c[0],c[1],c[2],rim=7,k=.4,clip=m)
    for d in ('M33 40 V7','M33 40 L8 49','M33 40 L58 49','M33 40 V78','M8 64 L33 78','M58 64 L33 78','M12.500 22 L33 40','M53.500 22 L33 40'): A.line(d,'#94827a',1.300,clip=m)
    A.line(Q,'#94827a',1.300); sh(A,ell(33,40,12),YE,4,.9); fl(A,heart(33,41.800,1.900),RD,3); A.line(heart(33,41.800,1.900),RD[3],.7); A.put(A.blur(A.mask('M14 72 L30 12 L37 12 L21 72Z'),1.500)*m*.25,'#ffffff')
def chandelier(A):
    glow(A,45,30,15,'#ffe9a8',.3); A.line('M45 0 V40',GO[3],2); A.line('M45 0 V40',GO[0],1.100); [A.line(d,GO[1],.9,op=.9) for d in ('M45 4 L14 42','M45 4 L76 42')]
    for sx in (1,-1): A.line(tf('M45 60 C28 66 12 58 13 42',sx=sx,at=(45,0)),GO[3],4.600); A.line(tf('M45 60 C28 66 12 58 13 42',sx=sx,at=(45,0)),GO[0],3)
    sh(A,ell(45,48,5,12),GO,3); sh(A,ell(45,61,7,4),GO,2.500,.8)
    for x,y in ((13,41),(45,36),(77,41)): sh(A,rr(x-6,y-1,12,4,1.800),GO,1.500,.8); sh(A,rr(x-3.200,y-14,6.400,13.500,1.500),CR,2,.8); glow(A,x,y-20,6,'#ffe39a',.5); flame(A,x,y-14,10,6.500)
    for x,y,c,s in ((23,66,BL,1),(45,72,PK,1.200),(67,66,BL,1)): A.line(f'M{x} {y-7} V{y-4}',GO[3],.8); sh(A,f'M{x} {y-5.500*s} L{x+4*s} {y+.500*s} L{x} {y+8*s} L{x-4*s} {y+.500*s}Z',c,2,.8); A.line(f'M{x-4*s} {y+.5*s} H{x+4*s}','#ffffff',.7,op=.8)
def fireplace(A):
    ground(A,50,94.500,45,1.400); m=sh(A,'M10 16 H90 V91 Q90 94 87 94 H13 Q10 94 10 91Z',ST,8); cs=[('#e6d8d4','#c0aaa4','#f6eeeb','#94827a'),('#d6ccda','#ab9db3','#efe9f2','#94827a'),('#dcd2c8','#b3a497','#f3ede7','#94827a')]
    for r,y in enumerate(range(18,94,13)):
        for i in range(6): x=11+(i-(.5 if r%2 else 0))*16; sh(A,rr(x,y,15,12,2),cs[(i*2+r)%3],2.500,.5,clip=m)
    sh(A,'M25 94 V56 C25 34 75 34 75 56 V94Z',cs[0],4,.8); q='M30 94 V57 C30 41 70 41 70 57 V94Z'; sh(A,q,('#7d5a50','#533833','#a47c6c','#4b322d'),8); glow(A,50,78,14,'#ffb869',.55)
    flame(A,50,87,31,22); [ (sh(A,limb([(x0,y),((x0+x1)/2,(y+y1)/2),(x1,y1)],3.200),TR,2,.8)) for x0,y,x1,y1 in ((37,90,62,85),(63,90,38,85))]
    sh(A,rr(2.500,8,95,10,3),WD,4); A.line('M6 10.500 H92',WD[2],1.200,op=.8)
    A.line('M8 18 Q29 30 50 19 Q71 30 92 18',DG[3],3); A.line('M8 18 Q29 30 50 19 Q71 30 92 18',DG[0],1.900); [fl(A,ell(x,y,1.900),c,1) for x,y,c in ((18,22.500,RD),(29,24.500,YE),(40,22.500,RD),(60,22.500,YE),(71,24.500,RD),(82,22.500,YE))]
def armor(A):
    ground(A,35,110.300,21,1.400); [sh(A,rr(x,84,10,20,3),GY,3) for x in (22,38)]; [sh(A,rr(x,101,14.500,8.500,3.500),GY,3) for x in (18.500,37)]
    for sx in (1,-1): sh(A,tf(limb([(14,52),(8,62),(8,74)],4.700),sx=sx,at=(35,0)),GY,3); sh(A,tf(ell(8,79,5),sx=sx,at=(35,0)),('#f3f1ee','#c8c2c4','#ffffff',GY[3]),2.500,.8); sh(A,tf(ell(15.500,49.500,8,7),sx=sx,at=(35,0)),GY,3)
    sh(A,'M18 46 Q35 41 52 46 L54 82 Q54 87 49 87 H21 Q16 87 16 82Z',GY,8); sh(A,'M20 48 H50 L50 78 L35 86 L20 78Z',('#c5dbf5','#8fb0dc','#e9f3fd',BL[3]),6,.8); A.line('M23 51 H47 V76 L35 82.500 L23 76Z','#fff3d0',1,op=.85); fl(A,heart(35,65,2),RD,3.500); A.line(heart(35,65,2),RD[3],.8)
    sh(A,'M36 11 C34 1 46 -1 52 4 C58 9 56 17 51 18 C52 12 46 10 41 12Z',RD,4); sh(A,'M35 9 C48 9 54 18 54 29 C54 39 47 45 35 45 C23 45 16 39 16 29 C16 18 22 9 35 9Z',GY,7)
    sh(A,rr(19,22,32,13,5.500),DK,4,.8); [(A.put(A.mask(ell(x,28.500,3,3.600)),'#ffffff'),A.fill(ell(x+.3,29,1.900,2.400),'#46322a','#2b1d18','#6a4c3d',rim=1),A.put(A.mask(ell(x+.9,28,.7)),'#ffffff')) for x in (28,42)]; A.line('M35 10 V21.500',GY[3],1.100,op=.8); A.smile(35,38.500,.33,w=1); [A.soft(ell(x,38,3,2.200),'#f79c8c',.6,.6) for x in (24.500,45.500)]; gleam(A,'M20 20 Q22 14 28 12',1.700)
def harp(A):
    ground(A,34,102.300,26,1.300)
    for i in range(7): x=22+i*5.600; A.line(f'M{x} {29.5-3*math.sin(i/6*3.1)+(-2 if i>3 else 0)} V{93-i*9.300}','#c9b8e6',1)
    sh(A,limb([(17,95),(30,86),(47,66),(58,44),(62,26)],5.500,4),GO,4.500); sh(A,limb([(14,28),(26,29),(38,24),(48,14),(60,11),(66,18),(62,27)],4.600,4.200),GO,4); sh(A,rr(9,22,8.500,75,3.500),GO,4); A.line('M13.200 30 V90',GO[2],1.500,op=.7)
    sh(A,rr(4,92,36,9.500,4),GO,4); [flower(A,x,96.700,1.200,c,WH,5,.5) for x,c in ((13,PK),(22,LI),(31,PK))]; sh(A,star(13,14.500,10,.5),PK,4); spot(A,10.500,11.500,1.300); fl(A,heart(60,15,.9),PK,1.200)
def magicmirror(A):
    ground(A,32,106.300,21,1.300); sh(A,rr(27,80,10,20,3),LI,3); sh(A,'M8 104 Q8 96 20 96 H44 Q56 96 56 104 Q56 106 54 106 H10 Q8 106 8 104Z',LI,4)
    sh(A,ell(32,46,28,37.500),LI,5); [A.put(A.mask(ell(32+25*math.cos(t),46+34.300*math.sin(t),1.250)),hx('#fff3cf')) for t in np.linspace(0,2*math.pi,22,endpoint=False)]; p=ell(32,46,21.500,30.500); m=sh(A,p,('#dcf0fb','#a9cde4','#f7fcff',LI[3]),8)
    for a,w in ((0,7),(12,3)): A.put(A.blur(A.mask(poly((14+a,70),(44+a,14),(44+a+w,14),(14+a+w,70))),.6)*m*.6,'#ffffff')
    A.sparkle(42,60,.5,'#fff0b0'); A.sparkle(24,66,.3,'#fff0b0'); A.sparkle(40,30,.28,'#fff0b0'); [sh(A,ell(x,46,4.200),PK,2,.8) for x in (4.800,59.200)]; sh(A,star(32,9,8.800,.5),YE,3); sh(A,ell(32,84,4),PK,2,.8)
def dragon(A):
    ground(A,46,94,34,1.500); G=('#aee0b0','#74b283','#d9f3d3','#558766'); C=('#fff0c4','#ecce8b','#fffbe8','#a98a4e')
    sh(A,limb([(66,82),(84,86),(98,76),(100,58),(92,50)],7.500,3),G,4); sh(A,soften([(88,56),(84,42),(99,45)],2.500),OR,2.500,.8)
    sh(A,'M62 52 C66 30 82 18 104 18 C99 26 100 31 103 38 C95 37 90 41 89 49 C82 46 76 50 74 58Z',LI,5); [A.line(d,LI[3],.9,taper=True,op=.8) for d in ('M66 50 Q80 30 100 20','M68 53 Q82 40 99 36')]
    sh(A,'M52 44 C72 46 80 64 76 80 C74 91 62 93 50 93 C38 93 28 90 28 78 C27 60 34 46 52 44Z',G,8); fl(A,'M46 54 C60 56 64 68 62 80 C60 90 52 91 46 91 C38 91 33 88 33 78 C32 64 38 54 46 54Z',C,5); [A.line(d,C[1],1.200,op=.8) for d in ('M35.500 66 Q47 69 60 65','M34 75 Q47 78.500 62 74','M36 84 Q47 87 59 83')]
    for x,y in ((36,90),(63,90)): sh(A,ell(x,y,10,5.500),G,3,.8); [A.fill(ell(x+d,y+2,1.500,1.200),C[0],C[1],rim=.6) for d in (-5,0,5)]
    [sh(A,soften(p,1.500),C,2.500,.8) for p in ([(20,16),(17,2),(30,11)],[(42,11),(53,1),(53,16)])]
    sh(A,'M36 8 C54 8 64 20 63 34 C62 47 52 54 36 54 C20 54 9 48 8 35 C7 20 18 8 36 8Z',G,9); fl(A,ell(35,42,16,9),('#cdeec6','#97cf9f','#eafae4'),4); face(A,35,29,12,3.100,.55,w=1.200,my=13); [A.put(A.mask(ell(x,37.500,1,1.300)),hx(G[3])) for x in (31,39)]; [sh(A,soften([(x-1.500,45.800),(x+1.500,45.500),(x,48.800)],.4),WH,.6,.5) for x in (27.500,42.500)]
    [fl(A,ell(x,y,r),G,1) if 0 else A.put(A.mask(ell(x,y,r))*.5,hx(G[1])) for x,y,r in ((20,20,2),(26,15,1.500),(53,22,1.800))]
    for sx,x0 in ((1,30),(-1,66)): sh(A,tf(limb([(0,0),(-7,5),(-8,13)],4,3.700),x0,60,sx=sx,at=(0,0)),G,2.500,.8)
def throne(A):
    ground(A,42,108.300,33,1.500); [sh(A,rr(x,94,8.500,14,3),GO,3) for x in (9,66.500)]; [ (sh(A,rr(x,14,7.500,56,3),GO,3),sh(A,ell(x+3.700,12,5),BL,2.500,.8)) for x in (16,60.500)]
    sh(A,'M20 74 V24 C20 8 64 8 64 24 V74Z',GO,5); m=sh(A,'M25.500 74 V28 C25.500 15 58.500 15 58.500 28 V74Z',RD,6,.8); [A.put(A.mask(ell(x,y,1.500))*m,hx('#ffe3a0')) for x,y in ((34,32),(50,32),(42,40),(34,48),(50,48),(42,56))]
    sh(A,soften([(30,15),(28,3),(36,9),(42,.8),(48,9),(56,3),(54,15)],1.300),YE,3,.9); [fl(A,ell(x,11,1.500),c,.8) for x,c in ((35,PK),(42,RD),(49,PK))]
    sh(A,rr(10,80,64,16,4),GO,4); sh(A,rr(15,66,54,17,6),RD,5); gleam(A,'M20 69.500 H42',1.500); [sh(A,rr(x,54,14,38,6),GO,4) for x in (5,65)]; [sh(A,ell(x,60,4.600),PK,2,.7) for x in (12,72)]; [A.line(f'M{x} 70 V88',GO[1],1.200,op=.6) for x in (12,72)]; fl(A,heart(42,89.500,1),PK,1.500)
def jewel(A):
    ground(A,30,50.500,15,1); P=soften([(14,4),(46,4),(57,18),(30,49),(3,18)],1.800); m=A.mask(P)
    for q,c in (([(14,4),(22,18),(3,18)],'#cfe9fa'),([(14,4),(46,4),(38,18),(22,18)],'#f0faff'),([(46,4),(57,18),(38,18)],'#a9cff0'),([(3,18),(22,18),(30,50)],'#a5d0f0'),([(22,18),(38,18),(30,50)],'#c8e6f8'),([(38,18),(57,18),(30,50)],'#86b7e4')): A.fill(poly(*q),c,mix(c,'#6a9ccc',.45),mix(c,'#ffffff',.6),rim=4,clip=m)
    for d in ('M3 18 H57','M14 4 L22 18 L30 49','M46 4 L38 18 L30 49','M22 18 L30 4 L38 18'): A.line(d,'#ffffff',1,op=.85,clip=m)
    A.line(P,BL[3],1); A.sparkle(12,12,.42,'#ffffff'); A.sparkle(50,37,.4,'#fff0b0'); A.sparkle(7,39,.28,'#fff0b0')
def wand(A):
    ground(A,24,82.800,6,.8); m=sh(A,rr(22,34,4.200,48,2),PK,2); [A.line(f'M21 {y+2} L27 {y-2}','#fffaf4',1.200,clip=m) for y in (50,58,66,74)]
    sh(A,'M24 42 C15 36 10 39 12 45 C13.500 49 21 47 24 43.500 C27 47 34.500 49 36 45 C38 39 33 36 24 42Z',LI,2.500,.8); A.line('M22 45 Q17 53 19 61 M26 45 Q31 53 29 61',LI[1],1.500,taper=True); sh(A,ell(24,43,2.600),LI,1.300,.7)
    glow(A,24,20,13,'#ffefb0',.4); sh(A,star(24,20.500,18.500,.52,rd=4.500),YE,5); face(A,24,20,4.700,1.800,.24,w=.9); spot(A,20,10,1.600); [A.sparkle(x,y,.28,'#fff3c0') for x,y in ((5,32),(43,34),(42,5))]
def crown(A):
    ground(A,31,44.500,24,1); P='M7 38 L4 13 Q3.500 11 6 12.500 L18 21.500 L29.500 5 Q31 3 32.500 5 L44 21.500 L56 12.500 Q58.500 11 58 13 L55 38Z'; m=sh(A,P,GO,6,.95); [sh(A,ell(x,y,r),c,1.700,.8) for x,y,r,c in ((4.800,10.500,3.300,PK),(31,4,3.500,RD),(57.200,10.500,3.300,PK))]
    sh(A,rr(6,33.500,50,10,3.500),GO,3.500,.9); [sh(A,ell(x,38.500,r),c,1.700,.7) for x,r,c in ((15,2.500,BL),(31,3.200,RD),(47,2.500,BL))]; [A.put(A.mask(ell(x,38.500,.9)),hx('#fff6d8')) for x in (23,39)]; sh(A,heart(31,25.500,1.100),RD,2,.7); gleam(A,'M9.500 19 L11 30',1.400,.7)
# valley
def dragonfly(A):
    for rot,L,W,y in ((-68,40,9,24),(70,40,9,24),(-104,33,7.500,30),(106,33,7.500,30)):
        p=tf(f'M0 0 C{-W} {-L*.35} {-W} {-L} 0 {-L} C{W} {-L} {W} {-L*.35} 0 0Z',42,y,1,rot,at=(0,0)); m=A.mask(p); A.put(m*.82,hx('#e3f3fb')); e=np.clip(A.blur(1-m,3.500)*1.600,0,1)*m; A.put(e*.6,hx('#9fc9e6')); A.line(p,'#7ca6c8',.95); [A.line(tf(f'M0 {-L*.15} Q{d} {-L*.55} {d*1.1} {-L*.86}',42,y,1,rot,at=(0,0)),'#9fc9e6',.7,taper=True,op=.9) for d in (-W*.4,0,W*.4)]
    B=('#a6cff0','#6f9fd2','#dbeefb','#4f78a6')
    for i,(x,y) in enumerate(((63,64),(58.500,57),(54,50),(49.500,43.500))): sh(A,ell(x,y,4.600-.2*(3-i),5.200-.2*(3-i),-34),B if i%2 else MT,2,.8)
    sh(A,ell(44,34,9,9.500,-30),GR,4); [A.line(d,GR[3],1.100) for d in ('M36 8 Q33 2.500 28 3','M44 7 Q46 2 51 2.500')]; [fl(A,ell(x,y,1.500),YE,.8) for x,y in ((28,3),(51,2.500))]
    sh(A,ell(40,18,13,12),GR,5); face(A,40,16.500,5.500,2.300,.32,w=1)
def ptero(A):
    O=('#fbc9a0','#e29a68','#ffe6cf','#a86a48')
    for sx in (1,-1):
        g=lambda p:tf(p,sx=sx,at=(55,0)); m=sh(A,g('M50 30 C40 22 30 14 12 10 Q3 9 2 15 C3 24 5 32 9 40 Q13 33 20 38 Q24 33 32 41 Q38 38 46 46Z'),OR,5); [A.line(g(d),OR[3],.9,taper=True,op=.75,clip=m) for d in ('M50 30 Q28 18 9 39','M50 32 Q34 24 21 37','M50 34 Q40 30 33 40')]; A.line(g('M50 30 C40 22 30 14 12 10'),OR[3],1.800,taper=True); A.line(g('M51 55 L49 62 M49 62 l-3 1.500 M49 62 l1 2.500'),OR[3],1.500)
    sh(A,'M58 14 C62 5 72 3 80 6 C76 12 70 17 64 20Z',RD,3); sh(A,'M55 32 C64 32 68 40 67 47 C66 55 61 59 55 59 C49 59 44 55 43 47 C42 40 46 32 55 32Z',O,5); fl(A,ell(55,48.500,7.500,8.500),CR,3)
    sh(A,ell(55,22,14.500,13),O,6); sh(A,'M46 25 C38 24 31 27 27.500 31 C34 33 44 33 50 29.500Z',YE,2.500,.8); A.line('M30.500 30.500 Q40 29.500 48 28.500',YE[3],.8); face(A,57,20.500,6.500,2.500,.01,w=.1)
def dinoballoon(A):
    for d in ('M26 58 L32 82','M54 58 L48 82','M36 62 L37 82','M44 62 L43 82'): A.line(d,'#b99b86',.95)
    for i in range(9): a=math.radians(-90+(i-4)*22); x,y=40+31*math.cos(a),37+29*math.sin(a); sh(A,tf('M-4.500 2 L0 -6.500 L4.500 2Z',x,y,1,math.degrees(a)+90,at=(0,0)),OR,2.200,.8)
    P='M40 8 C60 8 72 19 72 34 C72 48 60 58 51 66 H29 C20 58 8 48 8 34 C8 19 20 8 40 8Z'; m=sh(A,P,GR,10)
    for d in ('M40 6 C24 16 22 48 35 68 H45 C58 48 56 16 40 6Z',): A.fill(d,'#cdeabb','#93c587','#ecf8e0',rim=5,k=.35,clip=m); A.line(d,GR[1],.9,op=.7,clip=m)
    A.line(P,GR[3],.95); face(A,40,34,10,3.200,.5,w=1.200); spot(A,21,21,3,.6)
    m=sh(A,'M27 82 H53 L50 101 Q49.500 103 47 103 H33 Q30.500 103 30 101Z',WD,4); [A.line(f'M28 {y} H53',WD[1],1,op=.75,clip=m) for y in (88,93,98)]; [A.line(f'M{x} 83 V103',WD[1],.8,op=.5,clip=m) for x in (35,40,45)]; sh(A,rr(24.500,79,31,5.500,2.500),TR,2.500,.8)
def egg(A,x,y,r,c,sp,rot=0):
    p=tf(f'M0 {-r*1.25} C{r*.75} {-r*1.25} {r} {-r*.25} {r} {r*.2} C{r} {r*.85} {r*.5} {r*1.05} 0 {r*1.05} C{-r*.5} {r*1.05} {-r} {r*.85} {-r} {r*.2} C{-r} {-r*.25} {-r*.75} {-r*1.25} 0 {-r*1.25}Z',x,y,1,rot,at=(0,0)); m=sh(A,p,c,r*.45)
    for dx,dy,q in ((-.45,-.35,.24),(.42,-.55,.17),(.3,.25,.28),(-.35,.5,.2),(.0,-.95,.14),(-.75,.1,.13)): A.fill(ell(x+dx*r,y+dy*r,q*r,q*r*.9),sp[0],sp[1],rim=r*.1,k=.4,clip=m)
    A.line(p,c[3],.9); spot(A,x-r*.45,y-r*.8,r*.14); return m
def dinonest(A):
    ground(A,54,70,46,1.500); [A.line(d,TR[3] if i%2 else WD[3],2,taper=True) for i,d in enumerate(('M12 44 L4 32','M20 42 L15 27','M96 44 L104 32','M88 42 L93 27','M30 40 L29 30','M78 40 L79 30'))]
    egg(A,33,32,13.500,('#fff3dc','#e6cda6','#fffdf7','#ab8763'),MT,-10); egg(A,76,32,13.500,('#e9f3fc','#bdd3ea','#ffffff','#7f9cbf'),PK,10)
    [sh(A,soften(p,1),OR,1.700,.8) for p in ([(47,14),(48,4),(53,10)],[(51,11),(54.500,1.500),(58,11)],[(56,10),(61,4),(62,14)])]; sh(A,ell(54.500,25,14.500,13.500),GR,6); face(A,54.500,24,6,2.500,.35,w=1)
    sh(A,'M38 38 L43 32 L48 37.500 L54 32 L60 37.500 L66 32 L71 38 C70 48 62 52 54.500 52 C47 52 39 48 38 38Z',WH,3,.8)
    P='M4 42 C20 47 88 47 104 42 C103 60 86 70 54 70 C22 70 5 60 4 42Z'; m=sh(A,P,('#e3bd88','#b38750','#f5dfb8','#8a6438'),8); rng=np.random.default_rng(9)
    for i in range(34): x=rng.uniform(4,100); y=rng.uniform(45,68); a=rng.uniform(-.5,.5); L=rng.uniform(9,17); A.line(f'M{x} {y} q{L*.5} {-2+L*a*.5} {L} {L*a}','#a2743f' if i%2 else '#f7e4c0',1.100,taper=True,op=.8,clip=m)
    A.line(P,'#8a6438',.95)
def dinofossil(A):
    ground(A,47,98.300,42,1.500); m=sh(A,'M7 97 C1 88 2 74 7 66 C5 50 11 34 19 26 C24 10 40 3 55 5 C70 5 80 16 82 30 C90 42 91 58 88 68 C93 78 92 90 87 97 Q47 100 7 97Z',ST,12); [A.line(d,ST[1],1.100,taper=True,op=.7,clip=m) for d in ('M12 58 Q18 52 16 40','M80 70 Q86 62 83 48','M66 12 Q72 18 74 26')]
    B=('#fffaf0','#e3d6c4','#ffffff','#a08f80')
    A.soft('M24 30 C30 12 64 12 70 34 C84 50 76 88 48 88 C24 88 18 60 24 30Z','#9a897c',.35,4)
    sh(A,limb([(36,48),(46,52),(58,58),(68,70),(70,84)],3.500,2),B,2,.8)
    for i,(x,y,L) in enumerate(((37,52,18),(44.500,54,22),(52,57,21),(59.500,62,16))): sh(A,limb([(x,y),(x-2.500,y+L*.55),(x+1.500,y+L)],2,1.500),B,1.500,.7)
    sh(A,limb([(33,52),(25,58),(22,68)],2.400,2),B,1.500,.8)
    sh(A,'M28 22 C36 12 52 14 58 24 C64 30 74 32 73 38 C72 43 62 42 56 42 C54 48 44 50 36 48 C26 46 22 32 28 22Z',B,5); fl(A,ell(41,29,5,5.500),('#7c685c','#5b4a41','#a18c7f'),2.500); fl(A,ell(65,35.500,1.300,1),('#7c685c','#5b4a41','#a18c7f'),.5); A.line('M52 42 l2.500 -2.500 l2.500 2.500 l2.500 -2.500 l2.500 2.500 l2.500 -2.500 l2.500 2',B[3],.9)
    for x,sx in ((13,1),(81,-1)): [leaf(A,x+d*sx,97.500,15-abs(d)*1.300,5.500,(d*6-2)*sx,GR,.8) for d in (-4,3,0)]
def dinoslide(A):
    ground(A,58,105.500,52,1.500); [sh(A,limb([(x,58),(x-2*(1 if x<20 else -1),82),(x-4*(1 if x<20 else -1),105)],2.500),GO,2.500,.8) for x in (17,34)]; [sh(A,rr(13.500,y,24,4,1.800),('#fffaf3','#e4d8d0','#ffffff','#a99a92'),1.500,.8) for y in (68,79,90)]
    T=MT; P=[(20,16),(22,40),(28,58),(46,68),(65,84),(85,95),(103,95)]; sh(A,limb(P,8.500,6),T,5); x,nn=tube(P[2:]); A.put(A.blur(A.mask([(np.vstack([x+nn*4,(x-nn*3.500)[::-1]]),True)]),1.200)*.5,'#8ec4a8'); A.line([(x-nn*6.200,False)],'#ffffff',1.600,op=.8)
    [A.fill(ell(a,b,2.200),YE[0],YE[1],YE[2],rim=1) for a,b in ((18,34),(24,47),(17,50))]; [sh(A,soften([(a,b),(a-6,b+3),(a,b+7)],1),OR,1.500,.7) for a,b in ((13,22),(14,31),(15,40))]
    sh(A,'M10 14 C10 5 20 2 28 3 C38 4 45 9 45 15 C45 21 38 24 30 24 C18 25 10 22 10 14Z',T,5); A.fill(ell(27,10.500,2.600,3),'#46322a','#2b1d18','#6a4c3d',rim=1); A.put(A.mask(ell(27.800,9.200,1)),'#ffffff'); A.soft(ell(31,17,3.500,2.500),'#f79c8c',.65,.7); A.line('M36 19 q3.500 .5 6 -2','#5d8a72',1.100); A.put(A.mask(ell(41.500,11.500,.8)),hx(MT[3]))
def treefern(A):
    ground(A,42,109.800,20,1.700); P=[(43,110),(41,90),(44,70),(42,48)]; m=sh(A,limb(P,7.500,5.500,False),TR,5); [A.line(f'M33 {y} Q42 {y+5} 53 {y-1}',TR[1],1.200,op=.8,clip=m) for y in range(56,108,8)]
    for pts,w,c in (([(20,38),(4,54)],6.500,DG),([(64,38),(80,54)],6.500,DG),([(20,24),(3,28)],7,GR),([(64,24),(81,28)],7,GR),([(28,16),(16,6)],6.500,DG),([(56,16),(68,6)],6.500,DG),([(41,22),(42,3)],7,GR)): palmleaf(A,42,46,pts,w,c)
    for sx in (1,-1): A.line(tf('M38 46 C30 48 28 56 33 58 C37 59 38 54 34.500 53.500',sx=sx,at=(42,0)),GR[3],2.200); A.line(tf('M38 46 C30 48 28 56 33 58 C37 59 38 54 34.500 53.500',sx=sx,at=(42,0)),GR[0],1.200)
    [sh(A,ell(x,y,4.300),c,2,.8) for x,y,c in ((36.500,48,RD),(47.500,48.500,YE))]
def hotspring(A):
    ground(A,56,76.300,50,1.300)
    for x,h in ((36,1),(56,1.200),(76,1)): A.line(f'M{x} {28} C{x-7} {28-9*h} {x+7} {28-14*h} {x} {28-22*h}','#ffffff',4,taper=True,op=.8); A.line(f'M{x} {28} C{x-7} {28-9*h} {x+7} {28-14*h} {x} {28-22*h}','#a9d3e8',1.300,taper=True,op=.8)
    m=sh(A,ell(56,50,45,19),SK,12); A.line('M22 47 Q32 42 42 46 M30 58 Q40 63 52 58 M60 42 Q68 39 76 42','#ffffff',1.800,taper=True)
    [sh(A,ell(x,y,1.900),('#f1faff','#b9dcee','#ffffff','#8fbdd6'),1,.6) for x,y in ((44,53),(63,60),(34,51))]
    q='M62 48 C62 34 90 34 90 48 Q88 54 76 54 Q64 54 62 48Z'; sh(A,q,GR,4); [sh(A,ell(x,37,3.700),GR,1.500,.8) for x in (69,83)]; face(A,76,43.500,6,2,.33,w=1); A.line('M58 53 Q66 57 76 56 Q86 57 94 52','#ffffff',1.600,taper=True); sh(A,rr(70,31.500,12,4,1.500),WH,1.500,.7)
    cs=[ST,('#e8ded4','#bcab9e','#f8f3ee','#8f8076'),('#cbbfb8','#9a8a82','#e8e0da','#776860')]
    for i,(x,y,a,b) in enumerate(((12,42,9,7.500),(100,42,9,7.500),(9,55,8.500,7.500),(103,55,8.500,7.500),(20,66,11,8),(92,66,11,8),(39,71,12,6.500),(73,71,12,6.500),(56,72,9,5.500))): sh(A,ell(x,y,a,b),cs[i*2%3],4,.9)
def trirocker(A):
    ground(A,60,94,50,1.300); B=BL; [sh(A,limb([(a,60),(b,74),(b,82)],4.500),B,3,.8) for a,b in ((44,40),(84,88))]
    sh(A,limb([(8,78),(24,87),(58,91),(92,87),(110,78)],3.600),GO,3); 
    sh(A,limb([(94,54),(108,50),(112,38)],6,3),B,3); sh(A,'M44 36 C62 30 88 32 98 44 C104 56 98 72 80 74 C62 76 44 74 40 62Z',B,9); [A.put(A.mask(ell(x,y,r))*.45,hx(B[1])) for x,y,r in ((92,58,3),(86,66,2.200),(95,50,1.800))]
    sh(A,'M56 33 C66 29 80 30 86 35 L83 55 Q70 60 58 55Z',RD,4); A.line('M58 52 Q70 56 83 51.500','#fff0b8',1.600); sh(A,'M60 35 Q71 28 84 36 Q72 42 60 35Z',PK,2.500,.8); fl(A,star(70,47,4.500,.5),YE,1.700)
    F=[(math.cos(math.radians(a))*r+36,math.sin(math.radians(a))*r+38) for i in range(9) for a,r in ((-150+i*30-0,33),(-135+i*30,24))]
    sh(A,soften(F[:17]+[(36,46)],2.500),LI,6); sh(A,ell(34,43,22,19),B,8)
    [sh(A,soften(p,1.300),('#fffaf0','#e8d9bf','#ffffff','#a99676'),2,.8) for p in ([(19,30),(12,14),(27,25)],[(41,25),(50,11),(51,29)])]; sh(A,soften([(28,46),(32,36),(37,46)],1.300),('#fffaf0','#e8d9bf','#ffffff','#a99676'),2,.8); face(A,33,42,11.500,3,.45,w=1.100,my=10)
    sh(A,limb([(50,40),(58,31),(55,25)],2.200),GO,1.500,.7)
def bone(A):
    ground(A,33,38.600,20,.8); C=('#fffaf0','#e6d6bd','#ffffff','#a89478'); U=np.zeros_like(A.a)
    for p in (limb([(13,12),(32,19.500),(50,27)],4.800),ell(9,16.500,6),ell(14.500,7.200,6),ell(48.500,32.500,6),ell(55,23.500,6)): U=np.maximum(U,A.mask(p))
    k=np.clip((A.blur(U,.4)-.3)*7,0,1); A.put(k,hx(C[3])); inn=np.clip((A.blur(U,.7)-.68)*9,0,1); s=np.clip(A.blur(1-np.roll(np.roll(U,-int(1.3*fpaint.S),0),-int(1*fpaint.S),1),3.500)*1.300,0,1)[...,None]; A.put(inn,np.clip(hx(C[0])+(hx(C[1])-hx(C[0]))*s+(fpaint._w*.04)[...,None],0,1)); gleam(A,'M19 11.500 L42 20.500',1.500,.9); [A.line(d,C[1],1,taper=True) for d in ('M44 27 q2 2 2 4','M20 17.500 q-2 1 -3 3')]
def footstone(A):
    ground(A,34,44,30,1.200); sh(A,'M3 25 V30 Q6 43 34 43 Q62 43 65 30 V25Z',('#cbbfb4','#9d8d80','#e5dcd4',ST[3]),5); sh(A,ell(34,24,31.500,16),('#e9dfd4','#c2b2a3','#f9f4ee',ST[3]),8); I=('#b8a393','#93806f','#cbb9ab')
    def dent(p): A.fill(p,I[0],I[1],I[2],rim=2.500); A.line(tf(p,0,.7),'#fbf6f0',.8,op=.7); 
    dent('M34 37 C27 38 22 35 24 29 C26 23.500 30 21 34 21 C38 21 42 23.500 44 29 C46 35 41 38 34 37Z')
    for x,y,r in ((20,20.500,-28),(34,13.500,0),(48,20.500,28)): dent(tf('M0 6 C-4.500 5 -4.500 -1 0 -7 C4.500 -1 4.500 5 0 6Z',x,y,1,r,at=(0,0)))
def dinoegg(A):
    ground(A,23,54.300,13,1); egg(A,23,30.500,20.500,('#fff3dc','#e6cda6','#fffdf7','#ab8763'),MT)
    for x,y,r,c in ((14,24,4.500,MT),(31,20,3.600,OR),(29.500,37,5.500,PK),(15,41,4,OR)): A.fill(ell(x,y,r,r*.9),c[0],c[1],c[2],rim=1.800)
    spot(A,13.500,13.500,2.500)
N='balloon fireworks teacup ferris popcorn train carousel ticket pinwheel cottoncandy castleflags stainedglass chandelier fireplace armor harp magicmirror dragon throne jewel wand crown dragonfly ptero dinoballoon dinonest dinofossil dinoslide treefern hotspring trirocker bone footstone dinoegg'
if __name__=='__main__': run(globals(),N.split())
