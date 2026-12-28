from kit import *
import paint as fpaint
def sun(A):
    glow(A,30,30,18,'#ffe7a0',.5)
    for i in range(12):
        L=1 if i%2 else 1.18; p=tf(f'M-3.300 -19 Q0 {-26*L+1} 0 {-24.500*L} Q0 {-26*L+1} 3.300 -19Z',30,30,1,i*30,at=(0,0)); sh(A,p,('#fbd27c','#eda94f','#fff0c0','#c98a3c'),2,.8)
    sh(A,ell(30,30,17.500),('#fcdc8c','#efb457','#fff6d4','#c08a3c'),7); face(A,30,28,6.500,2.300,.33,w=1)
def kite(A):
    A.line('M30 57 C40 62 21 69 30 76 C36 81 28 86 31 91',WD[1],1.100)
    m=A.mask(soften([(30,2),(56,29),(30,58),(4,29)],2))
    for q,c in (([(30,2),(30,29),(4,29)],PK),([(30,2),(56,29),(30,29)],YE),([(4,29),(30,29),(30,58)],BL),([(30,29),(56,29),(30,58)],MT)): A.fill(poly(*q),c[0],c[1],c[2],rim=5,clip=m)
    A.line('M30 3 V57 M5 29 H55','#fffaf2',1.300); A.line(soften([(30,2),(56,29),(30,58),(4,29)],2),'#a9807a',.95)
    face(A,30,26.500,7,2.300,.32,w=1)
    for y,x,c in ((67,26,PK),(80,31.500,YE)): sh(A,tf('M0 0 C-7 -6 -10 -3 -9 0 C-10 3 -7 6 0 0 C7 -6 10 -3 9 0 C10 3 7 6 0 0Z',x,y,1,-12,at=(0,0)),c,2,.8); sh(A,ell(x,y,1.600),c,1,.6)
def fence(A,c,rail,deco=None):
    for y in (24,42): sh(A,rr(0.5,y,239,6.500,2),rail,2.500,.6)
    for i in range(10):
        x=2.500+i*24; m=sh(A,f'M{x+1} 58.500 Q{x} 58.500 {x} 57 V15.500 Q{x} 13.500 {x+2} 11.500 L{x+7.500} 4 Q{x+9.500} 2 {x+11.500} 4 L{x+17} 11.500 Q{x+19} 13.500 {x+19} 15.500 V57 Q{x+19} 58.500 {x+18} 58.500Z',c,5,.65)
        A.line(f'M{x+5} 17 Q{x+4} 34 {x+5.500} 52',c[1],.7,taper=True,op=.55); A.line(f'M{x+13.500} 21 Q{x+15} 36 {x+13} 55',c[1],.7,taper=True,op=.55)
        for y in (27.300,45.300): fl(A,ell(x+9.500,y,1.200),GY,.8)
        if deco: deco(A,i,x+9.500)
    for i in range(24): x=4+i*10.100; [A.line(f'M{x} 60 q{d*.5} -3 {d} -5.500',GR[1],1,taper=True) for d in (-2.500,0,2.500)]
def fence_wood(A): fence(A,WD,('#dcb083','#b18254','#efd0a8','#8a6444'))
def fence_flower(A):
    def deco(A,i,x):
        A.line(f'M{x} 57 Q{x-3} 46 {x} {38-i%2*9}',GR[1],1.100); leaf(A,x-1,50,6,2.500,-50,GR,.5); leaf(A,x-.5,46,6,2.500,50,GR,.5); flower(A,x,35-i%2*9,1.250,[PK,YE,LI,WH,OR][i%5],GO if i%5!=1 else OR,5,.55)
    fence(A,('#fffaf3','#ead9cc','#ffffff','#b79f90'),('#fbf1e6','#e2cfc0','#ffffff','#b79f90'),deco)
def crown_(A,c,parts,ink=.9):
    m=np.zeros_like(A.a)
    for p in parts: m=np.maximum(m,A.mask(ell(*p)))
    k=np.clip((A.blur(m,.5)-.5)*6+.5,0,1); inn=np.clip((A.blur(m,.8)-.68)*7,0,1); A.put(k,hx(c[3])); s=np.clip(A.blur(1-np.roll(np.roll(m,-int(3*fpaint.S),0),-int(2*fpaint.S),1),8)*1.300,0,1)[...,None]
    A.put(inn,np.clip(hx(c[0])+(hx(c[1])-hx(c[0]))*s+(fpaint._w*.07+fpaint._g*.04)[...,None],0,1))
    for x,y,a,b in parts: A.put(A.blur(A.mask(ell(x-a*.28,y-b*.35,a*.45,b*.35)),3)*.6*inn,hx(c[2]))
    return inn
def tree(A,ap=False):
    ground(A,50,125,26,2.200)
    m=sh(A,'M42 70 C44 92 43 110 36 124.500 Q43 126.500 50 124 Q57 126.500 65 124.500 C58 110 57 92 59 70Z',TR,6); grain(A,m,('M48 84 Q49 104 46 121','M54 80 Q53 100 56 119'),TR,.9)
    A.line('M51 78 Q58 70 66 66',TR[1],2.600,taper=True); 
    m=crown_(A,GR,[(26,58,23,20),(74,58,23,20),(50,60,24,17),(34,32,22,21),(66,32,22,21),(50,24,22,21)])
    for d in ('M20 60 Q24 66 32 64','M60 66 Q68 70 76 64','M34 40 Q41 46 49 41','M60 36 Q67 41 74 35','M44 20 Q50 25 57 20'): A.line(d,GR[1],1.200,taper=True,op=.8)
    if ap:
        for x,y in ((28,54),(47,46),(70,52),(38,27),(63,24),(84,63),(55,68)): sh(A,f'M{x} {y-4} C{x+6} {y-7} {x+7.500} {y+1} {x+4} {y+4.500} Q{x} {y+7} {x-4} {y+4.500} C{x-7.500} {y+1} {x-6} {y-7} {x} {y-4}Z',RD,3,.8); A.line(f'M{x} {y-4} q.5 -2.500 2 -3.500',TR[3],.9); spot(A,x-2,y-1.500,1.200)
    else:
        for x,y in ((28,48),(62,18),(80,52),(44,58)): A.line(f'M{x} {y} q2 -2 4 0 q2 -2 4 0',GR[2],1.200,taper=True,op=.8)
def appletree(A): tree(A,True)
def sunflower(A):
    ground(A,36,118,15,1.500)
    for d in ('M28 32 Q26 76 30 118','M49 52 Q51 86 44 118'): A.line(d,GR[3],3.200); A.line(d,GR[0],1.900)
    for x,y,L,W,r in ((28,78,17,8,-62),(29,94,17,8,58),(49.500,86,16,7.500,64),(47,102,15,7,-58)): leaf(A,x,y,L,W,r)
    for x,y,s in ((28,22,1),(48,48,.88)):
        for i in range(14): sh(A,tf('M0 -9 C-5 -13 -3.500 -18 0 -20.500 C3.500 -18 5 -13 0 -9Z',x,y,s,i*360/14,at=(0,0)),('#fbd27c','#eda94f','#fff0c0','#c08a3c'),2,.7)
        sh(A,ell(x,y,10.500*s),('#c08a62','#946244','#dcb08c','#75543a'),4,.8); face(A,x,y-1.500*s,3.700*s,1.500*s,.2,w=.8)
def swing(A):
    ground(A,54,110,50,1.800)
    for x0,x1 in ((24,8),(30,42),(84,100),(78,66)): 
        c=WD if x0 in(24,84) else TR; sh(A,limb([(x0,9),((x0+x1)/2,58),(x1,107)],3.200),c,3)
    for x in (43,65): A.line(f'M{x} 12 V78','#c3a688',1.500); [fl(A,ell(x,y,1.500,2),GO,1) for y in (18,75)]
    sh(A,rr(36,76,36,7.500,3),RD,3); gleam(A,'M40 78.200 H56',1.200)
    sh(A,rr(13,4,82,9.500,4.200),WD,4); [flower(A,x,8.500,1.300,c,GO,5,.6) for x,c in ((22,PK),(54,WH),(86,PK))]
def slide(A):
    ground(A,62,102,54,1.800)
    for x in (12,37): sh(A,rr(x,26,5.500,75,2.300),BL,2.500)
    for y in (44,57,70,83): sh(A,rr(15,y,24,4,1.800),('#fffaf3','#e4d8d0','#ffffff','#a99a92'),1.800,.8)
    P=[(30,34),(46,36),(62,52),(76,76),(91,92),(107,95)]; sh(A,limb(P,9.500,7.500),MT,5); x,nn=tube(P); A.put(A.blur(A.mask([(np.vstack([x+nn*4.500,(x-nn*4)[::-1]]),True)]),1.200)*.45,'#8ec4a8'); A.line([(x-nn*7.200,False)],'#ffffff',1.600,op=.8); A.line([(x+nn*6.500,False)],MT[1],1,op=.8)
    sh(A,rr(94,98,6,5,1.500),MT,2,.8)
    sh(A,rr(10,18,37,14,3),CR,4); sh(A,'M5 20 Q7 4 28.500 3 Q50 4 52 20 Q48 24 44.500 20.500 Q41 24 36.500 20.500 Q32.500 24 28.500 20.500 Q24.500 24 20.500 20.500 Q16 24 12.500 20.500 Q9 24 5 20Z',YE,4)
    for d in ('M20.500 20 Q21 9 25 4','M36.500 20 Q36 9 32 4'): A.line(d,'#fffaf0',2.200,op=.8)
def flowerbed(A):
    ground(A,110,52,100,2.500,.2); m=sh(A,'M4 36 C10 22 60 17 110 17 C160 17 210 22 216 36 C212 49 160 54 110 54 C60 54 8 49 4 36Z',('#c89a74','#99694a','#e0bd9c','#7a563c'),9,.65)
    rng=np.random.default_rng(5)
    for i in range(30): A.put(A.mask(ell(rng.uniform(14,206),rng.uniform(27,48),1.300,.8))*.6*m,hx('#8a5f45' if i%2 else '#e3c4a4'))
    fs=[(20,24,PK),(52,17,YE),(84,20,LI),(116,14,PK),(148,19,WH),(180,17,OR),(202,25,PK),(36,32,WH),(68,30,RD),(100,32,YE),(132,31,BL),(164,32,PK)]
    for x,y,c in fs:
        A.line(f'M{x} {y} V{y+11}',GR[1],1.300); leaf(A,x,y+11,7,3,-52,GR,.5); leaf(A,x,y+11,7,3,52,GR,.5); flower(A,x,y,1.550,c,GO if c!=YE else OR,5,.55)
def pond(A):
    rng=np.random.default_rng(8); cs=[ST,('#e6dcd2','#b9a99c','#f8f3ee','#8f8076'),('#cbd3da','#9ba7b3','#eaf0f4','#76838f')]
    sh(A,ell(110,28,97,19.500),SK,12,.55); 
    for x,y,w in ((70,24,26),(140,34,30),(96,38,18),(158,22,18)): A.line(f'M{x-w/2} {y} q{w/4} -2.500 {w/2} 0 t{w/2} 0','#ffffff',1.200,taper=True,op=.8)
    for i,t in enumerate(np.linspace(0,2*math.pi,40,endpoint=False)): 
        sh(A,ell(110+99*math.cos(t),28+20*math.sin(t),8.500+rng.uniform(-1,1.500),4.300,0),cs[i*7%3],2.500,.5)
    for x,y,r in ((62,34,11),(150,28,12),(120,18,8)):
        sh(A,f'M{x} {y} L{x+r*.95} {y-r*.18} A0 0 0'.split(' A')[0]+f' C{x+r*.8} {y-r*.55} {x-r} {y-r*.6} {x-r} {y} C{x-r} {y+r*.55} {x+r*.9} {y+r*.6} {x+r} {y+r*.12}Z',GR,3,.55)
    flower(A,150,25,1.500,PK,GO,7,.5); A.fill(ell(92,27,8,3.600,-8),OR[0],OR[1],OR[2],rim=2); A.fill(tf('M0 0 L-6 -3 L-5 0 L-6 3Z',85,28,1,at=(0,0)),OR[0],OR[1],rim=1); A.put(A.mask(ell(97,25.800,.8)),'#46322a')
def sandbox(A):
    ground(A,110,55.500,104,1.800)
    sh(A,soften([(26,8),(194,8),(216,53),(4,53)],3),WD,5,.65); m=sh(A,soften([(33,13),(187,13),(203,45),(17,45)],3),SA,8,.55)
    A.soft('M30 13 H190 L193 19 H27Z','#a5834f',.35,2,clip=m)
    rng=np.random.default_rng(2)
    for i in range(50): A.put(A.mask(ell(rng.uniform(22,198),rng.uniform(18,43),.7))*.6*m,hx('#c79f63' if i%2 else '#fffaf0'))
    for x in (60,110,160): A.line(f'M{x+(x-110)*.12} 46.500 V52.500',WD[1],.8,op=.6)
    c=('#f0d49b','#cfa865','#fbeecb','#a5834f'); sh(A,'M88 40 C92 28 104 25 112 25 C122 25 134 29 138 40 Q112 45 88 40Z',c,5,.6)
    sh(A,soften([(106,27),(109,16),(120,16),(123,27)],1.500),c,3,.6); A.line('M114.500 16 V7','#a5834f',1.100); sh(A,'M114.500 6 L124 9 L114.500 12.500Z',RD,1.500,.6)
    sh(A,soften([(48,24),(66,24),(63.500,39),(50.500,39)],1.800),BL,3,.65); fl(A,ell(57,24.200,8.200,2.300),SA,1); A.line('M49 24 Q57 12 65 24',BL[3],1.200); fl(A,star(57,32,3.200,.5),('#fffbe6','#f0dca8','#ffffff'),1)
    A.line('M168 20 L156 36',RD[1],2.200); sh(A,tf('M-4 0 H4 L3.500 7 Q0 11 -3.500 7Z',155,36,1,35,at=(0,0)),RD,2,.6)
def bucket(A):
    ground(A,22,46.300,13,1); A.line('M6 14 C8 -1 36 -1 38 14',GY[3],2); A.line('M6 14 C8 -1 36 -1 38 14',GY[0],1)
    m=sh(A,'M5 14 H39 L34.500 43 Q34 46 31 46 H13 Q10 46 9.500 43Z',BL,5); sh(A,ell(22,14,17.500,4.300),('#f1f8fe','#b9d0ea','#ffffff',BL[3]),2.500,.8); fl(A,ell(22,14.700,14.500,2.900),SA,1.500)
    A.line('M6.500 21.500 Q22 25.500 37.500 21.500','#ffffff',1.500,op=.85,clip=m); sh(A,star(22,33,6.500,.52),YE,2.500,.8); [sh(A,ell(x,14,1.900),GO,1,.6) for x in (5.500,38.500)]
def wateringcan(A):
    ground(A,29,44.500,19,1); 
    A.line('M12 17 C1 16 1 35 11 36',MT[3],3.600); A.line('M12 17 C1 16 1 35 11 36',MT[0],2.200); A.line('M18 12 C22 1 36 1 40 12',MT[3],3.200); A.line('M18 12 C22 1 36 1 40 12',MT[0],1.900)
    sh(A,soften([(45,27),(55,13),(58,15.500),(48,37)],1.500),MT,2.500); sh(A,soften([(51,11.500),(56,6.500),(63,13.500),(59.500,17.500)],1.800),MT,2.200)
    sh(A,'M12 15 Q12 11.500 16 11.500 H42 Q46 11.500 46 15 L48.500 40 Q48.500 44 44.500 44 H13.500 Q9.500 44 9.500 40Z',MT,6); flower(A,29,28,2.100,YE,OR,6,.7); gleam(A,'M15 15.500 Q22 13.800 30 13.800',1.300)
    for x,y in ((62,20.500),(59.500,23.500)): fl(A,ell(x,y,.9,1.300),BL,.6)
def mushroom(A):
    ground(A,22,42.300,11,1); m=sh(A,'M14.500 24 Q17 33 13.500 40 Q22 44 30.500 40 Q27 33 29.500 24Z',CR,4); A.soft('M12 24 H32 V28 Q22 31 12 28Z','#8a5a3c',.35,1,clip=m); face(A,22,33,4,1.400,.18,w=.7)
    m=sh(A,'M2.500 23 C2 8 13 2 22 2 C31 2 42 8 41.500 23 Q41 26.500 36 27 Q22 29 8 27 Q3 26.500 2.500 23Z',RD,7)
    for x,y,a,b in ((13,13,4,3.500),(27,8.500,3.800,3.200),(34.500,18,3.200,3.200),(20.500,21,2.800,2.500),(6.500,21,2,2.300)): A.fill(ell(x,y,a,b),'#fffaf4','#ecd4cd',rim=1.500,clip=m)
def gull(A):
    W=('#ffffff','#d6dfec','#ffffff','#93a2b8'); G=('#c3cfdf','#94a5bd','#e6edf5','#7d8ca3')
    for sx,r in ((1,0),(-1,0)):
        sh(A,tf('M30 18 C22 8 12 3 2.500 6 C7 9 9 11 10.500 14 C17 16 23 21 29 23Z',sx=sx,at=(30,0)),G,4,.8); fl(A,tf('M27 19 C20 12 13 8 7 7.500 C11 11 12 13 13 14.500 C19 16 23 19 27 21Z',sx=sx,at=(30,0)),W,2)
    sh(A,'M30 11 C36 11 38.500 15 38 20 C37 28 33 32 30 32 C27 32 23 28 22 20 C21.500 15 24 11 30 11Z',W,4,.8); face(A,30,17,3.900,1.400,.01,w=.1); sh(A,'M27.800 19.500 Q30 18.300 32.200 19.500 Q31.500 23 30 23.500 Q28.500 23 27.800 19.500Z',OR,1.200,.7)
def parasol(A):
    ground(A,36,88.300,13,1.300); sh(A,rr(33.500,12,3.400,75,1.600),WD,1.500,.8)
    P='M3 36 C6 15 20 5 35 5 C50 5 64 15 67 36 Q61 31.500 56.500 36 Q51 31.500 46 36 Q40.500 31.500 35 36 Q29.500 31.500 24 36 Q19 31.500 13.500 36 Q9 31.500 3 36Z'; m=sh(A,P,RD,8)
    for a,b,c in (('M35 5 C22 10 15 22 13.500 36 Q19 31.500 24 36 C24 24 28 12 35 5Z',CR,0),('M35 5 C48 10 55 22 56.500 36 Q51 31.500 46 36 C46 24 42 12 35 5Z',CR,0)): A.fill(a,'#fffaf0','#ecd9c4',rim=4,clip=m); A.line(a,'#cf9a92',.7,op=.7)
    A.line(P,RD[3],.95); sh(A,ell(35,4.500,2.600),YE,1.300,.8); gleam(A,'M10 25 Q15 14 24 9.500',1.700,.7)
def surfboard(A):
    ground(A,20,94,11,1.300); P='M20 2 C31 14 35.500 34 34.500 54 C34 74 29.500 88 26.500 94 H13.500 C10.500 88 6 74 5.500 54 C4.500 34 9 14 20 2Z'; m=sh(A,P,SK,8)
    A.fill('M0 58 Q12 50 20 58 T40 58 V70 Q30 63 20 70 T0 70Z',BL[0],BL[1],BL[2],rim=3,clip=m); A.fill('M0 70 Q12 62 20 70 T40 70 V96 H0Z',PK[0],PK[1],PK[2],rim=4,clip=m); A.line('M0 58 Q12 50 20 58 T40 58 M0 70 Q12 62 20 70 T40 70','#ffffff',1.500,clip=m); A.line('M20 5 V93','#ffffff',1.100,op=.7,clip=m)
    flower(A,20,34,3,PK,YE,5,.8); A.line(P,SK[3],.95); gleam(A,'M9.500 44 Q10 26 17 13',1.700)
def palmleaf(A,x,y,pts,w,c):
    q,nn=tube([(x,y)]+pts); t=np.linspace(0,1,len(q)); wd=(w*np.sin(np.clip(t*1.02,0,1)*math.pi)**.75+.1)[:,None]; z=1-.22*(np.arange(len(q))//5%2)[:,None]; p=[(np.vstack([q+nn*wd*z,(q-nn*wd*z)[::-1]]),True)]; sh(A,p,c,w*.7,.8); A.line([(q[6:-8],False)],c[1],1,taper=True)
def palm(A):
    ground(A,48,107.500,24,2); P=[(46,107),(45,86),(49,64),(47,42)]; m=sh(A,limb(P,8.500,5,False),TR,5)
    for y in range(52,104,9): A.line(f'M36 {y} Q47 {y+5} 60 {y-1}',TR[1],1.100,op=.8,clip=m)
    for pts,w in (([(28,28),(8,40)],6.500),([(66,30),(84,46)],6.500),([(27,16),(4,18)],7),([(70,18),(87,24)],7),([(36,12),(26,4)],6),([(56,14),(66,4)],6.500)): palmleaf(A,47,40,pts,w,GR if w!=7 else DG)
    for x,y in ((42,43),(52,44),(47,48)): sh(A,ell(x,y,4.600),('#b98a62','#8a5f42','#d9b592','#6d4c36'),2.500,.8); spot(A,x-1.500,y-1.500,1)
def deckchair(A):
    ground(A,43,61.500,34,1.400)
    for d in ([(19,42),(30,60)],[(30,42),(18,60)],[(62,46),(71,60)],[(70,45),(60,60)]): sh(A,limb([d[0],((d[0][0]+d[1][0])/2,(d[0][1]+d[1][1])/2),d[1]],1.700),WD,1.500,.8)
    P=[(10,7),(18,26),(30,40),(50,42),(74,39)]; m=sh(A,limb(P,5.500,4),MT,4); x,nn=tube(P)
    for o in (-2,1.800): A.line([(x+nn*o,False)],'#fffdf6',1.700,op=.9,clip=m)
    sh(A,tf(rr(4,4,13,9,4),rot=62,at=(11,9)),YE,3,.8)
def sandcastle(A):
    ground(A,40,64,36,1.500); c=SA
    def tower(x,w,y,b=63):
        m=sh(A,f'M{x} {b} V{y} H{x+w*.22} V{y+3.500} H{x+w*.39} V{y} H{x+w*.61} V{y+3.500} H{x+w*.78} V{y} H{x+w} V{b}Z',c,5); return m
    m=tower(27,26,17); A.line('M40 17 V5',c[3],1.100); sh(A,'M40 2.500 L51 6 L40 10Z',RD,1.800,.7); sh(A,'M36.500 32 V28.500 Q36.500 25 40 25 Q43.500 25 43.500 28.500 V32Z',('#b98d58','#94693c','#d4ad7a','#8a673a'),1.500,.6)
    tower(4,20,31); tower(56,20,31)
    m=sh(A,'M14 63.500 V42 H20 V45.500 H26 V42 H34 V45.500 H46 V42 H54 V45.500 H60 V42 H66 V63.500Z',c,6); sh(A,'M33 63.500 V55 Q33 48.500 40 48.500 Q47 48.500 47 55 V63.500Z',('#b98d58','#94693c','#d4ad7a','#8a673a'),3,.7)
    rng=np.random.default_rng(4); a=A.a.copy()
    for i in range(60): A.put(A.mask(ell(rng.uniform(5,75),rng.uniform(20,62),.55))*.6*(a>.99),hx('#c79f63' if i%2 else '#fffaf0'))
    fl(A,star(14,48,4,.5),OR,1.500); shellp(A,24,57,.35,PK); shellp(A,57,57,.35,LI)
def shellp(A,x,y,s,c,w=None):
    p=tf('M0 13 C-4 13 -5 11 -4 9 C-12 7 -17 2 -17 -2 Q-18.5 -7 -14 -8.500 Q-13 -13.500 -8.500 -13 Q-6 -16.500 -2.600 -14.500 Q0 -17 2.600 -14.500 Q6 -16.500 8.500 -13 Q13 -13.500 14 -8.500 Q18.5 -7 17 -2 C17 2 12 7 4 9 C5 11 4 13 0 13Z',x,y,s,at=(0,0)); m=sh(A,p,c,6*s,w or .6)
    for a in (-14,-8.500,-2.800,2.800,8.500,14): A.line(tf(f'M0 9 Q{a*.6} -2 {a} {-13.5+abs(a)*.38}',x,y,s,at=(0,0)),c[1],1.300*s**.6 if s<1 else 1.100,op=.85,clip=m)
    return m
def shell(A):
    ground(A,20,31.500,11,.9); shellp(A,20,17,1.060,PK,.95); spot(A,11,9,2,.8)
def starfish(A):
    ground(A,20,35.500,12,.9); P=star(20,20.500,18,.52,rd=6); m=sh(A,P,OR,5,.95)
    for i in range(5):
        a=i*2*math.pi/5
        for r in (8.500,12): A.put(A.mask(ell(20+r*math.sin(a),20.500-r*math.cos(a),1.150-.05*r+.3))*.85,'#fff3dc')
    face(A,20,19.500,3.700,1.600,.2,w=.8)
def boat(A):
    P='M5 47 H91 C88 57 80 65 72 66 H24 C16 65 8 57 5 47Z'
    sh(A,rr(47,3,3,46,1.400),WD,1.500,.8); sh(A,'M52 6 C68 18 78 32 80 42 H52Z',('#fffaf2','#e6dbd3','#ffffff','#a89a94'),7); A.line('M53 24 Q62 25.500 68.500 23.500 M53 33 Q66 35 75.500 32.500',RD[0],2,op=.85); sh(A,'M45.500 12 C36 22 26 34 20 42 H45.500Z',YE,6); fl(A,heart(38,34,1.100),('#fffaf0','#f3dfb8','#ffffff'),2); sh(A,'M50 3 L60 5.500 L50 9Z',RD,1.500,.7)
    m=sh(A,P,PK,7); A.line('M9 53.500 H87','#fffaf4',2.400,op=.9,clip=m); [sh(A,ell(x,59,2.500),SK,1.200,.7) for x in (34,48,62)]
    for x in (10,34,58,78): A.line(f'M{x-8} 67 q4 -3 8 0 q4 3 8 0','#8fc4e0',1.500,taper=True)
N='sun kite fence-wood fence-flower tree appletree sunflower swing slide flowerbed pond sandbox bucket wateringcan mushroom gull parasol surfboard palm deckchair sandcastle boat shell starfish'
if __name__=='__main__': run(globals(),N.split())
