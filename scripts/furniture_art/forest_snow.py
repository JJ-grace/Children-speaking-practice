from kit import *
from yard_beach import crown_,shellp
import paint as fpaint
def bird(A):
    for x in (18,25): A.line(f'M{x} 33 V37.500 M{x-2} 38.500 L{x} 37 L{x+2.500} 38.500',OR[3],1)
    sh(A,'M10 20 C4 17 1.500 13 2 9.500 C7 10 12 13 15 17Z',BL,3)
    sh(A,'M34 4 C42 4 45 11 43 17 C42 28 34 35 22 35 C11 35 5 29 6 22 C8 16 16 17 21 16 C25 14 25 4 34 4Z',BL,7); fl(A,'M29 21 C34 21 38 20 40 18 C39 27 32 33.500 22 33.500 C17 33.500 13 32 11 30 C20 31 27 28 29 21Z',CR,4)
    sh(A,'M11 20.500 C16 17 24 18 27 22 C25 28.500 17 30 12 26.500 C10 24.500 10 22 11 20.500Z',('#a3c6ec','#769fd1','#d5e7fa',BL[3]),3,.8); A.line('M14.500 25 Q19 27 24 23',BL[3],.7,op=.7)
    A.line('M33 4 Q32 1.500 34.500 1',BL[3],.9); sh(A,'M42.500 11 L47.300 13.500 L42.500 16Z',OR,1,.7); A.fill(ell(36.500,11.500,1.900,2.200),'#46322a','#2b1d18','#6a4c3d',rim=1); A.put(A.mask(ell(37,10.600,.7)),'#ffffff'); A.soft(ell(36,16,2.600,2),'#f79c8c',.65,.5)
def butterfly(A):
    for sx,(c,d) in ((1,(PK,LI)),(-1,(PK,LI))):
        g=lambda p:tf(p,sx=sx,at=(25,0)); sh(A,g('M24 20 C16 2 4 1 2.500 8 C1.500 16 10 22 24 21.500Z'),c,5); sh(A,g('M24 21.500 C14 21 7 25 8.500 31.500 C11 38.500 20 35 24.500 24Z'),d,4)
        fl(A,g(ell(9.500,10,3.800,3,35)),CR,2); fl(A,g(ell(14.500,29,2.800,2.200,-30)),CR,1.500); fl(A,g(ell(15.500,15.500,1.700)),YE,1); A.line(g('M24 12 Q22 6 18 4.500'),WD[3],.9); fl(A,g(ell(18,4.300,1.200)),YE,.7)
    sh(A,'M25 10 C27.500 10 28 13 27.500 16 Q28 28 25 33.500 Q22 28 22.500 16 C22 13 22.500 10 25 10Z',('#c99c78','#976c4e','#e8cbaa','#75543a'),2,.7); face(A,25,14,1.100,.65,.07,ck=False,w=.5)
def moon(A):
    glow(A,21,23,11,'#ffefb0',.5); sh(A,'M30 3 C16 1.500 3.500 10 3.500 23 C3.500 35 13 42.500 24 41.500 C32 41 38.500 37 41 32 C31 35 21 30 19.500 20.500 C18.500 13 22.500 6 30 3Z',YE,6,.95)
    A.line('M8 21.500 q1.800 2 3.800 0','#6a4c3d',1.100); A.line('M10 28 q2.500 2.500 5 .5','#8b5c4a',1); A.soft(ell(8.500,26,2.200,1.700),'#f79c8c',.6,.5); fl(A,star(34,13,4.200,.5),YE,1.500); fl(A,star(29.500,22.500,2.400,.5),YE,1)
def pinetree(A,x,top,base,w,c,n=3,dec=None):
    h=(base-top)/(n+.35); m=None; B=[]
    for i in range(n-1,-1,-1):
        y0=top+h*i*.92-(3 if i else 0); y1=top+h*(i+1.35); ww=w*(.5+.5*i/(n-1)); B.append((y0,y1,ww))
        k=4; pts=f'M{x} {y0} Q{x+ww*.3} {(y0+y1)/2} {x+ww} {y1-2}'
        st=2*ww/k; xx=x+ww
        for j in range(k): pts+=f' Q{xx-st*.5} {y1+5-abs(j-1.500)*1.200} {xx-st} {y1-2+(0 if j==k-1 else 1.500)}'; xx-=st
        pts+=f' Q{x-ww*.3} {(y0+y1)/2} {x} {y0}Z'; m=sh(A,pts,c,7)
        for a in (-.45,0,.42): A.line(f'M{x+a*ww} {y1-h*.34} q{a*5} 3 {a*9} 6',c[1],1.100,taper=True,op=.7)
    return B
def pine(A):
    ground(A,35,101.500,20,1.800); m=sh(A,'M30.500 82 H39.500 L41.500 101 Q35 103 28.500 101Z',TR,3); pinetree(A,35,3,86,31,DG)
    for x,y in ((26,44),(44,60),(22,72),(47,79)): A.line(f'M{x} {y} v2.500',TR[3],.8); fl(A,ell(x,y+4,2,2.800),TR,1.200)
def xmastree(A):
    ground(A,35,97.500,19,1.800); m=sh(A,rr(29,84,12,13,2.500),RD,3); A.line('M29.500 89.500 H40.500','#fff6ee',1.500); 
    pinetree(A,35,12,83,31,DG)
    for d in ('M24 34 Q36 42 45 32','M17 56 Q36 66 51 53','M9 77 Q36 90 60 75'): A.line(d,'#ffeeb5',1.800,op=.95)
    for x,y,c in ((30,30,RD),(41,43,YE),(24,46,BL),(33,55,PK),(48,64,RD),(20,68,YE),(36,74,LI),(51,78,BL),(24,82,PK)): sh(A,ell(x,y,3.100),c,1.700,.7); spot(A,x-1,y-1.100,.8)
    glow(A,35,9,8,op=.4); sh(A,star(35,9.500,8.300,.5),YE,3,.9)
def treehouse(A):
    ground(A,46,107.500,26,2); m=sh(A,'M38 68 C39 84 38 97 32 106.500 Q46 109 59 106.500 C53 97 52 84 53 68Z',TR,6); grain(A,m,('M43 78 Q44 94 41 104','M49 78 Q48 92 51 104'),TR,.9)
    crown_(A,GR,[(22,34,18,17),(68,34,18,17),(33,18,19,16),(58,18,19,16),(45,34,26,20)])
    [A.line(d,GR[1],1.100,taper=True,op=.8) for d in ('M26 12 Q31 17 38 13','M56 11 Q62 16 69 12','M10 32 Q14 37 21 34')]
    sh(A,rr(15,70,61,5.500,2),WD,2.500,.8); m=sh(A,rr(20,45,51,26,2),WD,6); [A.line(f'M20.500 {y} H70.500',WD[1],.8,op=.6,clip=m) for y in (51.500,58,64.500)]
    sh(A,'M45.500 23 Q48 23 50 25 L78 44 Q80.500 47.500 76.500 48.500 H14.500 Q10.500 47.500 13 44 L41 25 Q43 23 45.500 23Z',RD,6); [A.line(f'M{x} {y} q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0',RD[1],.9,op=.7) for x,y in ((34,34),(28,41),(40,41))]
    sh(A,'M39 70.500 V59 Q39 52 45.500 52 Q52 52 52 59 V70.500Z',YE,3,.8); A.put(A.mask(ell(49.500,62.500,.9)),YE[3]); [ (sh(A,ell(x,57.500,4.300),('#fff0b8','#f0c878','#fffbe6',WD[3]),2,.7),A.line(f'M{x} 53.500 V61.500 M{x-4} 57.500 H{x+4}','#ffffff',.9)) for x in (29.500,61.500)]
    for x in (66,74): A.line(f'M{x} 74 L{x+2} 107',WD[3],2.200); A.line(f'M{x} 74 L{x+2} 107',WD[0],1.300)
    [A.line(f'M{66.500+i*.45} {80+i*6.500} H{74.500+i*.45}',WD[3],1.500) for i in range(5)]
def logbench(A):
    ground(A,42,43.800,37,1.400); [sh(A,rr(x,26,9,17.500,3),TR,3,.8) for x in (13,62)]
    m=sh(A,'M14 9 H68 C79 9 82 14 82 20 C82 27 79 32 68 32 H14Z',TR,7); grain(A,m,('M24 14 Q46 12 72 15','M26 21 Q50 23 78 20','M24 28 Q48 26 70 28.500'),TR,1)
    sh(A,ell(13,20.500,10.500,11.800),('#f6dfc0','#d9b48a','#fdf0dc',TR[3]),4); [A.line(ell(13,20.500,a,b),WD[1],.8,op=.7) for a,b in ((7.300,8.300),(4.200,4.800),(1.400,1.600))]
    A.line('M60 9 Q61 5 59.500 3.500',GR[3],.9); leaf(A,60,8,7,3,42,GR,.6); leaf(A,60,8,7,3,-34,GR,.6)
    for x,y in ((40,29),(47,31)): sh(A,f'M{x-3} {y} Q{x-3} {y-4} {x} {y-4} Q{x+3} {y-4} {x+3} {y}Z',RD,1.500,.6); fl(A,rr(x-1,y,2,3,.8),CR,.7)
def campfire(A):
    glow(A,32,30,14,'#ffd59a',.5); ground(A,32,58,28,1.300)
    flame(A,32,48,44,31)
    for a,b in (((8,54),(55,44)),((56,54),(9,44))):
        m=sh(A,limb([a,((a[0]+b[0])/2,(a[1]+b[1])/2),b],3.700),TR,3); A.line(f'M{a[0]} {a[1]-1} L{b[0]} {b[1]-1}',TR[2],.9,taper=True,op=.7); sh(A,ell(a[0],a[1],3,3.600),('#f6dfc0','#d9b48a','#fdf0dc',TR[3]),1.500,.7); A.line(ell(a[0],a[1],1.300,1.600),WD[1],.6)
    for x,s in ((6,1),(16,.85),(27,1),(38,.9),(49,1),(58,.8)): sh(A,ell(x,57,5.500*s,2.700*s),ST,1.700,.7)
def flower_(A):
    ground(A,20,48,9,.9); A.line('M20 24 Q18.500 38 20 48',GR[3],2.500); A.line('M20 24 Q18.500 38 20 48',GR[0],1.400); leaf(A,19.500,44,13,6,-58,GR,.8); leaf(A,19.500,40,11,5,56,GR,.8)
    for i in range(6): a=i*math.pi/3; sh(A,ell(20+8.500*math.sin(a),15-8.500*math.cos(a),5.800,6.200,math.degrees(a)),PK,3,.9)
    sh(A,ell(20,15,6),YE,2.500,.9); face(A,20,14.300,2.300,.95,.13,w=.7)
def pinecone(A):
    ground(A,17,40.500,10,.8); C=('#b98a63','#85593c','#dab58f','#66452f'); H=('#e3c19a','#b98a60','#f6e2c6','#66452f')
    A.line('M17 4 V1',C[3],2)
    sh(A,'M17 3 C24 6 30 20 30 30 C30 36 23 39 17 39 C11 39 4 36 4 30 C4 20 10 6 17 3Z',C,5,.8)
    for r in range(7):   # from the top down, each row over the one above it
        y=6+r*4.700; w=(3,6.500,9.800,12.200,13,11.500,7.500)[r]; n=(1,2,3,4,3,4,3)[r]
        for i in range(n):
            x=17+(i-(n-1)/2)*w*2/n; k=w/n*1.150; sh(A,f'M{x-k*.55} {y-2.500} Q{x-k*1.150} {y+1.500} {x-k*.8} {y+3.600} Q{x} {y+6.800} {x+k*.8} {y+3.600} Q{x+k*1.150} {y+1.500} {x+k*.55} {y-2.500}Z',C,2,.65); fl(A,ell(x,y+3.200,k*.42,1),H,.6)
def flake(A,x,y,r,c='#8fb6de',w=.9):
    for i in range(3):
        a=i*math.pi/3; dx,dy=r*math.sin(a),r*math.cos(a); A.line(f'M{x-dx} {y-dy} L{x+dx} {y+dy}',c,w)
        for s in (1,-1):
            px,py=x+dx*.6*s,y+dy*.6*s
            for b in (.7,-.7): A.line(f'M{px} {py} l{r*.35*math.sin(a+b)*s} {r*.35*math.cos(a+b)*s}',c,w*.8)
def snowcloud(A):
    puff(A,[(15,21,13,11),(28,13,15,12.500),(45,13,14,12),(57,21,12,10.500),(35,24,29,8.500)],'#ffffff','#cfdcf0','#97abc9',6); face(A,35,17.500,6.500,1.900,.26,w=.9)
    for x,y,r in ((15,40,4.500),(34,44,4.800),(53,39.500,4.500)): flake(A,x,y,r)
def aurora(A):
    x=np.linspace(4,196,260)
    for j,(c,d,y0,h,ph) in enumerate((('#7fe0bb','#b6f2da',30,24,0),('#8fb4f5','#cfdcff',38,26,1.100),('#cf9bef','#eacfff',45,24,2.300))):
        b=y0+5*np.sin(x/200*7+ph); lay=np.zeros_like(A.a); top=b-h*(.75+.25*np.sin(x/200*13+ph))
        m=A.mask([(np.vstack([np.stack([x,top],1),np.stack([x,b],1)[::-1]]),True)]); 
        by=np.interp(fpaint.XX[0],x,b)[None,:]; g=np.clip(1-(by-fpaint.YY)/h,0,1)**.8; ex=np.clip(np.minimum(fpaint.XX-4,196-fpaint.XX)/26,0,1); st=.88+.12*np.sin(fpaint.XX*.9+ph*3+np.sin(fpaint.XX*.21)*3)
        A.put(np.clip(A.blur(m,.8)*g*ex*st*1.100,0,1),hx(c)); A.line([(np.stack([x,b],1)[14:-14],False)],d,1.300,taper=True,op=.8)
    for a,b,r in ((30,9,3),(82,7,2.200),(128,10,3),(172,8,2.400)): A.sparkle(a,b,r/12,'#ffffff')
def snowman(A):
    W=('#ffffff','#cddbee','#ffffff','#8ea4c4'); ground(A,30,87.500,22,1.700)
    for sx in (1,-1): A.line(tf('M14 52 L4 42 M7 45 L3 47 M8.500 46.500 L8.500 40',sx=sx,at=(30,0)),TR[3],1.500)
    sh(A,ell(30,65,23,22),W,8); sh(A,ell(30,29,17,16),W,6)
    for y in (57,66): fl(A,ell(30,y,1.900),DK,1)
    sh(A,'M14 41 Q30 49 46 41 Q48 46 45 48.500 Q30 55 15 48.500 Q12 46 14 41Z',RD,2.800,.8); sh(A,'M37 49 L44 47.500 L47 62 L38.500 63.500Z',RD,2.500,.8); [A.line(d,'#fff4ee',1.400) for d in ('M22 45.500 L21.500 51','M31 47 V52.500','M39.500 57.500 L45.800 56.300')]
    face(A,30,27.500,6.800,2,.3,my=7.500,w=.9); sh(A,'M29 30 L39.500 32.500 L29 34Z',OR,1.200,.7)
    sh(A,'M18 4 Q30 0 42 4 L41 16 Q30 19 19 16Z',BL,4); A.fill('M19 11.500 Q30 14.500 41 11.500 L41 16 Q30 19 19 16Z',RD[0],RD[1],RD[2],rim=1.500); sh(A,'M10 16 Q30 22.500 50 16 Q51 19 48 20 Q30 26 12 20 Q9 19 10 16Z',BL,2,.8)
def igloo(A):
    W=('#f7fbff','#c3d6ec','#ffffff','#8ba6ca'); ground(A,50,68,47,1.700); P='M4 66 C4 32 26 12 50 12 C74 12 96 32 96 66 Q96 68 94 68 H6 Q4 68 4 66Z'; m=sh(A,P,W,10)
    rows=[(55,8),(42,7),(30,5),(20,3)]; pb=68
    for i,(y,n) in enumerate(rows):
        A.line(f'M3 {y+2} Q50 {y-2.500} 97 {y+2}','#a9c1de',1.100,op=.85,clip=m)
        for k in range(n): x=50+(k+.5-n/2+(.25 if i%2 else -.05))*96/n*(1-.07*i); A.line(f'M{x} {y} L{50+(x-50)*1.050} {pb}','#a9c1de',1.100,op=.85,clip=m)
        pb=y
    sh(A,'M27 68 V52 C27 36 73 36 73 52 V68Z',W,5); sh(A,'M34 68 V54 C34 43 66 43 66 54 V68Z',('#7f98be','#56709c','#a9bfdd','#5a749e'),6); glow(A,50,64,8,'#ffe3a4',.55)
    puff(A,[(7,64,8,5),(17,66,8,4)],'#ffffff','#d5e2f2','#a9c1de',2); puff(A,[(93,64,7,5),(84,66,8,4)],'#ffffff','#d5e2f2','#a9c1de',2)
def stove(A):
    ground(A,30,74.300,24,1.300); [sh(A,rr(x,64,5,10,1.800),DK,2,.7) for x in (10,45)]; c=('#b9c4da','#8493b2','#e3e9f4','#5f6d8b')
    m=sh(A,rr(23,1,14,24,2),c,4); A.line('M23 9 H37',c[3],1); [A.put(A.blur(A.mask(ell(x,y,r)),.6)*.7,'#ffffff') for x,y,r in ()]
    sh(A,rr(3,20,54,6.500,3),c,3); sh(A,rr(6,25,48,41,6),c,8); sh(A,ell(30,45,17,15.500),GO,4,.8); m=sh(A,ell(30,45,13.500,12.300),('#8a5548','#5b342d','#b57a5f','#56342c'),4,.7); glow(A,30,49,8,'#ffb869',.55); flame(A,30,56,19,14); A.line(ell(30,45,13.500,12.300),'#56342c',.8)
    [fl(A,ell(x,62,1.700),GO,.9) for x in (13,47)]; gleam(A,'M10 33 Q10 28 16 27.800',1.400)
def sled(A):
    ground(A,46,48.500,40,1.200)
    for y,o in ((38,0),(45,0)): pass
    A.line('M5 44.500 H76 C86 44.500 88 38 86 32',GO[3],3.600); A.line('M5 44.500 H76 C86 44.500 88 38 86 32',GO[0],2); [sh(A,rr(x,30,4,14,1.500),WD,1.500,.7) for x in (22,64)]
    m=sh(A,'M10 25 H78 Q82 25 81 28 L79 32 Q78 34 75 34 H14 Q11 34 10.500 32 L8.500 28 Q8 25 10 25Z',RD,3.500); sh(A,'M14 7 Q20 4 24 9 L27 25 H15 Q13 25 12.500 22Z',RD,3.500); fl(A,heart(19,17,.8),('#fff6f0','#f0d0cc','#ffffff'),1.200); A.line('M13 28 H76','#fff4ee',1.500,op=.9)
    sh(A,'M30 25 Q29 17 40 17 H62 Q71 17 70 25Z',BL,3,.8); [fl(A,star(x,21.500,2.200,.5),('#fffbe6','#f0dca8','#ffffff'),.8) for x in (39,50,61)]
    A.line('M79 28 Q88 22 86 12',WD[3],1)
def rink(A):
    sh(A,ell(55,21,53,17.500),('#e8f2fb','#b9cfe8','#ffffff','#8ba6ca'),6,.8); m=sh(A,ell(55,20,46.500,14),('#c9e4f8','#92bbdf','#f1faff','#7f9fc6'),8,.6); [A.line(d,'#ffffff',1.400,taper=True,op=.95,clip=m) for d in ('M20 18 Q34 10 50 14','M56 25 Q72 30 88 21','M32 26 Q40 22 48 26 Q52 30 46 31','M66 12 Q76 12 84 16')]
    A.sparkle(74,18,.28,'#ffffff'); A.sparkle(27,23,.22,'#ffffff')
    for x,y in ((6,32),(104,31),(16,36)): puff(A,[(x,y,6,3.500)],'#ffffff','#d5e2f2','#a9c1de',1.500)
def snowball(A):
    W=('#ffffff','#c9d9ee','#ffffff','#8ea4c4'); ground(A,31,32.300,27,1.100)
    for x,y,r in ((25,10.500,9.300),(13,22.500,10.300),(35,22.500,10.300),(53,26.500,6)): sh(A,ell(x,y,r),W,r*.5,.95)
    [A.line(d,'#c3d4ea',.9,taper=True,op=.9) for d in ('M8 27 Q13 30 18 27.500','M30 27 Q35 30 40 27.500','M21 14 Q25 16.500 29 14')]; A.sparkle(21,7,.22,'#e6f0fb')
def mittens(A):
    A.line('M16 41 C18 50 38 50 40 41','#d9a25a',1) if 0 else None
    for sx,c,x in ((1,RD,0),(-1,BL,0)):
        g=lambda p:tf(p,sx=sx,at=(28,0)); m=sh(A,g('M8 32 V22 C2.500 21 1 16 3 13 C5 10 8.500 12 9.500 15 C9.500 6 13 2.500 18 2.500 C23 2.500 25.500 7 25.500 14 V32Z'),c,5); A.line(g('M8.200 20.500 Q10.500 19 9.600 14.500'),c[3],.8)
        sh(A,g(rr(6.500,30.500,20.500,11,3.500)),('#fffaf4','#e6dbd8','#ffffff','#a99a98'),3,.8); [A.line(g(f'M{q} 33 V39.500'),'#d9cbc8',1) for q in (11,15,19,23)]
        flake(A,28+(17.500-28)*sx,17,5,'#fffaf4',1.200)
def cocoa(A):
    ground(A,22,46.500,15,1); A.line('M35 18 C48 15 48 36 34 36',PK[3],4.800); A.line('M35 18 C48 15 48 36 34 36',PK[0],3.200)
    sh(A,'M4 13 H38 L36.500 39 Q36 46 29 46 H13 Q6 46 5.500 39Z',PK,6); sh(A,ell(21,13,17,4.500),PK,2.500,.8); fl(A,ell(21,13.500,14.500,3.300),('#a9765a','#7c5140','#c99a7c'),2)
    for x,y,a in ((15,12,8),(23,13.200,-12),(28,11,16)): sh(A,tf(rr(x-3,y-2.800,6,4.500,1.500),rot=a,at=(x,y)),WH,1.500,.6)
    fl(A,heart(20,30,1.900),('#fffaf6','#f0d0d4','#ffffff'),2.500); [A.line(d,'#cbb3a8',1.300,taper=True,op=.85) for d in ('M14 7 Q11 4.500 14 1','M24 7 Q21 4 24 .800')]
flower__=flower_
N='bird butterfly moon pine treehouse logbench campfire flower pinecone snowcloud aurora snowman xmastree igloo stove sled rink snowball mittens cocoa'
if __name__=='__main__': g=dict(globals()); g['flower']=flower_; run(g,N.split())
