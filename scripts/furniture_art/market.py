from kit import *
import paint as fpaint
BR=('#c79a7c','#93694f','#ecccb4','#6e4c38'); TE=('#eec9a2','#c99a6e','#fbe8cf','#8a6448'); LN=('#ff9580','#d9544c','#ffd3a8','#a03c36'); GF=('#ff9d7c','#e0664c','#ffd6bc','#a84a38')
def glow(A,x,y,r,c='#ffe9a8',op=.5):
    """light that is gone at r, so it never ends at the edge of the picture"""
    A.put(np.clip(1-np.hypot(fpaint.XX-x,fpaint.YY-y)/r,0,1)**1.3*op,hx(c))
def awning(A,x0,x1,y,h,c,n=7,out=5):
    """a striped roof that widens to the front, with round flaps"""
    w=(x1-x0)/n; W=(x1-x0+2*out)/n; p=f'M{x0} {y} H{x1} L{x1+out} {y+h} H{x0-out}Z'; m=fl(A,p,WH,4)
    for i in range(0,n,2): A.fill(f'M{x0+i*w} {y} H{x0+(i+1)*w} L{x0-out+(i+1)*W} {y+h} H{x0-out+i*W}Z',c[0],c[1],c[2],rim=4,clip=m)
    A.line(p,c[3],.85)
    for i in range(n): sh(A,f'M{x0-out+i*W} {y+h-.4} H{x0-out+(i+1)*W} V{y+h+2.5} Q{x0-out+(i+.5)*W} {y+h+9.5} {x0-out+i*W} {y+h+2.5}Z',c if i%2==0 else WH,2,.8)
def stall(A,c,front,top=32,x0=10,x1=102):
    """posts, light inside, a counter with a front board; the roof comes last (call awning after the goods)"""
    ground(A,56,109.5,50,1.5); glow(A,56,58,54,'#ffe2a0',.95)
    for x in (x0+1,x1-5): sh(A,rr(x,top,4,74,1),WD,1.5,.8)
    m=fl(A,rr(x0+5,top+8,x1-x0-10,40,1),('#fff3c8','#f8cf8e','#fffceb'),8); A.line(f'M{x0+5} {top+30} H{x1-5}','#e3b478',.9,op=.6)
    q=sh(A,rr(x0+1,78,x1-x0-2,30,3),front,7); 
    for i in range(1,6): A.line(f'M{x0+1+i*(x1-x0-2)/6} 82 V107',front[1],.8,op=.55,clip=q)
    sh(A,rr(x0-4,73,x1-x0+8,7.5,2.5),WD,2.5); return q
def cup(A,x,y,s=1,straw=PK,c=TE):
    g=lambda p:tf(p,x,y,s,at=(0,0)); A.line(g('M1.5 -13 L4.5 -23'),straw[3],2.6*s); A.line(g('M1.5 -13 L4.5 -23'),straw[0],1.6*s)
    m=sh(A,g('M-6.5 -13 H6.5 L5 0 Q4.8 1.2 3.6 1.2 H-3.6 Q-4.8 1.2 -5 0Z'),c,2.6*s,.75)
    for a,b in ((-3,-1),(0,-.6),(3,-1),(-1.6,-3),(1.6,-3),(0,-5)): A.fill(g(ell(a,b,1.35)),'#6b4a40','#40281f',rim=.5*s,clip=m)
    sh(A,g('M-7.4 -14.8 H7.4 V-12 H-7.4Z'),WH,1*s,.7)
def lantern(A,x,y,rx,ry,c=LN,tassel=True,w=.85):
    """a round paper lantern, light inside"""
    glow(A,x,y,min(rx*1.7,rx+7),'#ffdf96',.8); A.line(f'M{x} {y-ry-rx*.5} V{y-ry}',GO[3],w*1.2)
    m=sh(A,ell(x,y,rx,ry),c,rx*.4,w); A.put(A.blur(A.mask(ell(x,y+ry*.1,rx*.55,ry*.5)),rx*.28)*.75*m,hx('#fff0b0'))
    for k in (-.62,-.24,.24,.62): A.line(f'M{x+k*rx*.5} {y-ry*.95} Q{x+k*rx*1.45} {y} {x+k*rx*.5} {y+ry*.95}',c[1],w*.9,op=.7,clip=m)
    A.line(ell(x,y,rx,ry),c[3],w)
    for yy in (y-ry-rx*.12,y+ry-rx*.14): sh(A,rr(x-rx*.42,yy,rx*.84,rx*.26,rx*.07),GO,rx*.1,w*.85)
    if tassel: [A.line(f'M{x} {y+ry+rx*.1} Q{x+k*rx*.12} {y+ry+rx*.4} {x+k*rx*.16} {y+ry+rx*.78}',c[1],w*1.1) for k in (-1,0,1)]
def redlantern(A):
    lantern(A,32,40,25,21); A.line('M32 0 V10',GO[3],1.2); face(A,32,38,8.5,2.9,.4,w=1.1); gleam(A,'M12 34 Q14 25 20 22',2)
def lampstring(A):
    q=[(t*150,5+4*t*(1-t)*15) for t in np.linspace(0,1,40)]; A.line([(np.array(q),False)],'#8a6d8e',1.3); cs=(YE,RD,MT,OR,BL,PK,YE,LI)
    for i,c in enumerate(cs):
        t=(i+.5)/8; x=t*150; y=5+4*t*(1-t)*15; glow(A,x,y+10,14,c[0],.9); sh(A,rr(x-2.3,y-.5,4.6,4.4,1),DK,1,.7); sh(A,f'M{x} {y+3} C{x+7} {y+5} {x+6.5} {y+16.5} {x} {y+17} C{x-6.5} {y+16.5} {x-7} {y+5} {x} {y+3}Z',c,3,.85); spot(A,x-2,y+8,1.3,.9)
def skylantern(A):
    glow(A,28,60,20,'#ffd98a',1); P='M10 26 C10 8 20 3 28 3 C36 3 46 8 46 26 L43 66 H13Z'; m=sh(A,P,OR,9); A.put(A.blur(A.mask(ell(28,60,14,17)),6)*.9*m,hx('#fff2ae'))
    for a,b in ((20,21.5),(36,34.5)): A.line(f'M{a} 7 Q{a-1 if a<28 else a+1} 36 {b} 66',OR[1],.8,op=.6,clip=m)
    A.line(P,OR[3],.95); face(A,28,30,8.5,2.9,.45,w=1.1); sh(A,rr(11,64,34,4,1.5),GO,1.5,.8); A.line('M15 68 L26 74 M41 68 L30 74',GO[3],.8); flame(A,28,77,9,8)
def teastall(A):
    c=BR; stall(A,c,TE); [cup(A,x,73,s,k) for x,s,k in ((28,.95,PK),(43,.95,BL),(86,.95,MT))]
    sh(A,rr(57,54,19,19,4),SK,4); [A.fill(ell(a,b,2.2),'#6b4a40','#40281f',rim=.8) for a,b in ((61,70),(66,70.5),(71,70),(63.5,66.5),(68.5,66.5),(73,66.8),(61,63.5),(66,63))]; sh(A,rr(55.5,50.5,22,5,2),PK,2,.8)
    [ (sh(A,ell(x,93,7.5),WH,2.5,.8),fl(A,heart(x,94,1),RD,1.5)) for x in (56,)]; 
    for x in (24,88): sh(A,ell(x,93,5.5),YE,2,.8); fl(A,star(x,93,3.6),WH,1)
    awning(A,14,98,32,17,c); cup(A,56,33,1.35)
def takostall(A):
    stall(A,RD,CR); sh(A,rr(20,66,72,8.5,2),DK,2.5,.8)
    for i in range(7):
        x=25.5+i*10; sh(A,ell(x,66,4.9,4.6),('#e8b070','#b87a40','#fadcab','#84552c'),2.2,.75); A.fill(f'M{x-4} 65 Q{x-3.5} 61 {x} 61.2 Q{x+3.5} 61 {x+4} 65 Q{x+2} 66.5 {x+1} 65 Q{x-1} 67 {x-2} 65Z','#8a4e34','#5a2e1e',rim=1); A.line(f'M{x-2.6} 64 L{x-1} 62 L{x+.6} 64 L{x+2.4} 62.4','#fff6de',.8)
    [A.line(f'M{x} 58 C{x-3} 55 {x+3} 53 {x} 50','#ffffff',1.6,taper=True,op=.8) for x in (36,56,76)]
    # a paper boat of three on the front board
    [sh(A,ell(x,91,5),('#e8b070','#b87a40','#fadcab','#84552c'),2.2,.75) for x in (48,56,64)]; [A.line(f'M{x-3} 89 L{x-1} 87.4 L{x+1} 89 L{x+3} 87.4','#8a4e34',1.4) for x in (48,56,64)]; m=sh(A,'M40 92 L44 101 H68 L72 92 Q56 96 40 92Z',WH,2.5,.8); [A.fill(f'M{x} 90 H{x+4} V103 H{x}Z',RD[0],RD[1],clip=m,rim=1) for x in (43,51,59,67)]; A.line('M40 92 L44 101 H68 L72 92 Q56 96 40 92Z',RD[3],.8)
    awning(A,14,98,32,17,RD)
    # an octopus waves from the roof
    for sx in (1,-1): [sh(A,tf(limb(p,2.6,1.6),sx=sx,at=(56,0)),PK,1.5,.75) for p in ([(50,26),(42,31),(38,24)],[(52,28),(47,34),(42,33)])]
    sh(A,'M56 2 C67 2 72 10 71 18 C71 27 65 31 56 31 C47 31 41 27 41 18 C40 10 45 2 56 2Z',PK,6); face(A,56,17,6.2,2.3,.33,w=1)
def lampstall(A):
    stall(A,YE,('#c9b2e8','#9c80cc','#eadff8','#6e569c')); 
    for x,y,r,c in ((26,62,7,LN),(43,65,6,('#ffd27a','#e6a03c','#fff2c0','#a5742c')),(69,65,6,('#9fdcc0','#5fae90','#e0f7ec','#43806a')),(86,62,7,('#ffb0c0','#e27a94','#ffe4ea','#a4566c'))): lantern(A,x,y,r,r*.85,c,False,.75)
    [fl(A,star(x,94,4.2),YE,1.5) for x in (22,39,73,90)]
    awning(A,14,98,34,16,YE)
    # the big one on the roof is a rabbit
    for sx in (1,-1): sh(A,tf('M50 12 C45 4 45 -1 49 1 C54 3 55 8 55 13Z',sx=sx,dy=2,at=(56,0)),WH,2,.8); fl(A,tf('M50.500 11 C47.500 6 47.500 3 49.500 4 C52 5.500 53 8.500 53 12Z',sx=sx,dy=2,at=(56,0)),PK,1)
    lantern(A,56,23,13,10.5,LN,False); face(A,56,22,5,1.9,.25,w=.8)
def ringtoss(A):
    ground(A,56,81.5,52,1.5); m=sh(A,'M16 36 H96 L108 74 Q108 80 102 80 H10 Q4 80 4 74Z',('#a9dcc0','#6cb394','#dff5e8','#4b8069'),9); fl(A,'M20 40 H92 L101 70 H11Z',('#d3f0e0','#9ed2b8','#f3fcf7'),6,clip=m)
    # bottles and prizes in three rows
    def bottle(x,y,c): sh(A,tf('M-2.2 -17 H2.2 V-11 C5.5 -9 5.5 -6 5.5 -2 V0 Q5.5 2 3 2 H-3 Q-5.500 2 -5.500 0 V-2 C-5.500 -6 -5.500 -9 -2.200 -11Z',x,y,1.05,at=(0,0)),c,2.4,.8); sh(A,rr(x-2.9,y-20,5.8,3,1),GO,1,.7); gleam(A,f'M{x-3} {y-6} V{y-1}',1.1)
    def hoop(x,y,rx,c): A.line(ell(x,y,rx,rx*.34),c[3],3.2); A.line(ell(x,y,rx,rx*.34),c[0],2)
    for x,c in ((30,BL),(47.5,YE),(64.5,PK),(82,LI)): bottle(x,46,c)
    hoop(47.5,38,7.5,RD)
    for x,c in ((24,OR),(88,MT)): bottle(x,65,c)
    # a small bear as the big prize
    LR=(-1,1); [sh(A,ell(56+s*8.5,43,4.6),BI,2,.8) for s in LR]; sh(A,ell(56,64,10.5,8.5),BI,4); sh(A,ell(56,51,12,10.5),BI,5); face(A,56,50,5,2,.25,w=.8); [sh(A,ell(56+s*8,70,4.5,3.4),BI,1.6,.75) for s in LR]; sh(A,'M56 61 L49 57.500 V64.500Z M56 61 L63 57.500 V64.500Z',RD,1.4,.7)
    hoop(88,57,7.5,YE); hoop(33,73.5,8,BL); hoop(75,74,8,PK)
    A.line('M16 36 H96',('#4b8069'),1); 
    # a sign with hoops
    [sh(A,rr(x,8,3.4,30,1),WD,1.4,.75) for x in (22,86.6)]; sh(A,rr(16,2,80,16,5),WH,4); [hoop(x,10,6.5,c) for x,c in ((31,RD),(48,YE),(64,MT),(81,BL))]
def koi(A,x,y,s,rot=0,sx=1,c=GF):
    k=lambda p:tf(p,x,y,s,rot,at=(0,0),sx=sx); sh(A,k('M5 0 C9 -5 14 -5 15 -3.5 C12.500 -1 12.500 1 15 3.5 C14 5 9 5 5 0Z'),c,1.2*s,.7); sh(A,k('M-8 0 C-6.500 -5 3 -6 7 0 C3 6 -6.500 5 -8 0Z'),c,2.2*s,.8); A.fill(k(ell(-4,-1,1,1.1)),'#46322a'); A.line(k('M-.8 -2 q2 2 0 4'),c[3],.6,op=.8)
def fishpool(A):
    ground(A,56,75.5,52,1.5); W=SK; b='M3 40 Q6 58 14 70 Q16 74 22 74 H90 Q96 74 98 70 Q106 58 109 40Z'; m=sh(A,b,BL,8); [flower(A,x,y,1.05,WH,w=.5) for x,y in ((24,62),(40,66),(56,67),(72,66),(88,62))]
    sh(A,ell(56,40,53,17),BL,5); q=sh(A,ell(56,40.5,47,13),('#bfe6f8','#7fbfe0','#ecf9ff',BL[3]),7,.8); [A.line(d,'#ffffff',1.2,taper=True,clip=q) for d in ('M22 38 q7 -3 14 0','M66 33 q8 -3 15 0','M52 49 q8 -3 16 0')]
    koi(A,34,44,1.15,-8,1); koi(A,60,37,1.05,10,-1,('#fff6ee','#e6cfc2','#ffffff','#a8786a')); koi(A,80,43,1.15,-6,1); koi(A,47,34,.8,0,-1,('#5f5a78','#3d3954','#9892b8','#2f2b44'))
    # a paper scoop with a jumping fish, and a bowl
    A.line('M82 30 L100 8',PK[3],4); A.line('M82 30 L100 8',PK[0],2.6); sh(A,ell(76,24,13,8.5,-18),PK,2,.9); fl(A,ell(76,24,10,6,-18),WH,2); A.line(ell(76,24,10,6,-18),PK[3],.7); koi(A,73,14,1.1,-24,1)
    [A.put(A.mask(ell(x,y,r)),hx('#8fcdea')) for x,y,r in ((60,18,1.4),(63,10,1),(86,10,1.2))]
    sh(A,'M8 22 H34 Q33 33 21 33 Q9 33 8 22Z',MT,3,.85); sh(A,ell(21,22,13,3.8),('#dff3fb','#9fd0e6','#ffffff',MT[3]),2,.8); koi(A,21,21.5,.62,0,1)
def marbles(A):
    ground(A,42,109.5,34,1.5); [sh(A,rr(x,84,5,25,1.5),WD,1.8,.8) for x in (12,67)]
    m=sh(A,rr(6,10,72,80,7),RD,9); q=sh(A,rr(12,17,60,58,5),('#fdf0c8','#ecc98a','#fffbe8',RD[3]),7)
    for i,(x,c) in enumerate(((18,BL),(30,MT),(42,YE),(54,PK),(66,LI))): sh(A,rr(x-5,64,10,11,2),c,2.2,.75); fl(A,star(x,69.5,3),WH,1)
    for r,(y,xs) in enumerate(((30,(24,36,48,60)),(40,(18,30,42,54,66)),(50,(24,36,48,60)),(58,(18,30,42,54,66)))): [A.fill(ell(x,y,1.35),GO[1],GO[3],GO[2],rim=.5) for x in xs]
    [ (sh(A,ell(x,y,3.4),c,1.6,.75),A.put(A.mask(ell(x-1,y-1.1,.9)),'#ffffff')) for x,y,c in ((30,25,BL),(54,35.5,MT),(41,45,RD),(61,54,LI))]
    # lamps on top, a face, a knob and a tray with marbles
    sh(A,'M14 11 Q42 -7 70 11 Z',YE,4); face(A,42,6.6,5,1.7,.22,w=.8); [(glow(A,x,y,6,c[0],.9),sh(A,ell(x,y,2.3),c,1,.6)) for x,y,c in ((9.500,22,YE),(9.500,36,MT),(9.500,50,BL),(74.500,22,YE),(74.500,36,PK),(74.500,50,OR))]
    sh(A,rr(12,78,46,8,3.5),DK,2.5,.8); [sh(A,ell(x,81.5,2.9),c,1.3,.65) for x,c in ((18,BL),(24.5,YE),(31,MT),(37.5,PK))]; sh(A,ell(68,82,5.2),GO,2,.85); A.line('M68 82 L73 78',GO[3],2)
def tanghulu(A):
    ground(A,20,70.4,8,.9); A.line('M20 4 V70',WD[3],2.6); A.line('M20 4 V70',WD[0],1.5)
    for y,c in ((13,RD),(26.5,RD),(40,RD),(53,RD)):
        sh(A,ell(20,y,8.6,7.6),('#f4736e','#c43f42','#ffb8ae','#96302f'),4,.9); A.line(f'M13.5 {y+4.6} Q20 {y+8.6} 26.500 {y+4.6}','#ffd9a8',1,op=.8); A.put(A.blur(A.mask(ell(16.6,y-3,2.6,1.6,-28)),.3)*.95,'#ffffff')
    fl(A,tf('M0 0 C-5 -1 -6 -5 -4 -6 C-2 -6 0 -3 0 0 C0 -3 2 -6 4 -6 C6 -5 5 -1 0 0Z',20,6.2,1,at=(0,0)),GR,1.5); A.line(tf('M0 0 C-5 -1 -6 -5 -4 -6 C-2 -6 0 -3 0 0 C0 -3 2 -6 4 -6 C6 -5 5 -1 0 0Z',20,6.2,1,at=(0,0)),GR[3],.7)
def roastcorn(A):
    ground(A,28,58.4,19,.9); g=lambda p:tf(p,0,-2,.95,38,at=(28,30)); A.line(g('M28 48 V66'),WD[3],4.2); A.line(g('M28 48 V65'),WD[0],2.8)
    P=g('M28 -4 C37 -2 40.500 14 40.500 28 C40.500 42 36 51 28 51 C20 51 15.500 42 15.500 28 C15.500 14 19 -2 28 -4Z'); m=sh(A,P,('#ffdc7a','#e3a53c','#fff3c0','#a06f26'),7); R=np.random.default_rng(4)
    for i,x in enumerate((19,23.5,28,32.5,37)):
        for j in range(12): A.line(g(ell(x,-1+j*4.6+(i%2)*2.3,2.2,2.2)),'#cf9330',.55,op=.75,clip=m)
    for i in range(22): A.put(A.blur(A.mask(g(ell(R.uniform(17,39),R.uniform(2,48),R.uniform(1,2.1),R.uniform(1,1.7)))),.35)*.6*m,hx('#a8622c'))
    gleam(A,g('M21 8 Q19 22 20.500 34'),2,.75); A.line(P,'#a06f26',.95)
    sh(A,g('M28 54 C18 54 12 44 12 32 C18 36 24 42 28 50 C32 42 38 36 44 32 C44 44 38 54 28 54Z'),GR,4,.9)
def fishbag(A):
    ground(A,24,64.6,15,.9); P='M19 17 C18 24 6 28 4 42 C2 56 10 63 24 63 C38 63 46 56 44 42 C42 28 30 24 29 17Z'; A.put(A.mask(P)*.55,hx('#eef9ff')); w='M4.500 38 Q14 34 24 38 T43.500 38 C46 56 38 62.500 24 62.500 C10 62.500 2 56 4.500 38Z'; m=fl(A,w,('#c2e8f8','#86c4e2','#eefaff'),7); A.line('M4.500 38 Q14 34 24 38 T43.500 38','#ffffff',1.3)
    koi(A,20,47,1.35,-6,1); koi(A,31,56,.95,8,-1,('#fff6ee','#e6cfc2','#ffffff','#a8786a')); [A.line(ell(x,y,r),'#ffffff',.8) for x,y,r in ((10,43,1.6),(12.5,39.5,1),(37,45,1.4))]
    A.line(P,'#7fb2cc',1.1); A.put(A.blur(A.mask(ell(10.5,33,2,5,28)),.5)*.9,'#ffffff')
    sh(A,'M18 6 C14 8 13 12 17 17 H31 C35 12 34 8 30 6 Q24 10 18 6Z',('#eef9ff','#b9dcec','#ffffff','#7fb2cc'),2.5,.8); A.line('M17 16.500 H31',RD[3],3.4); A.line('M17 16.500 H31',RD[0],2.2); A.line('M30 16 C40 14 40 2 30 2 C24 2 22 8 24 14',RD[3],1.9); A.line('M30 16 C40 14 40 2 30 2 C24 2 22 8 24 14',RD[0],1)
N='redlantern lampstring skylantern teastall takostall lampstall ringtoss fishpool marbles tanghulu roastcorn fishbag'
if __name__=='__main__': run(globals(),N.split())
