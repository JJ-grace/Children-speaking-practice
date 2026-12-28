from kit import *
import paint as fpaint
def cottoncloud(A):
    parts=[(17,29,14,12),(30,19,14.5,14.5),(46,20,12.5,12.5),(56,30,12,10.5),(36,31,27,11)]
    m=np.zeros_like(A.a)
    for p in parts: m=np.maximum(m,A.mask(ell(*p)))
    m=A.blur(m,.5); k=np.clip((m-.5)*6+.5,0,1); inn=np.clip((A.blur(m,.7)-.62)*8,0,1)
    A.put(k,hx(PK[1])*.35+hx(PK[3])*.25+hx('#ffffff')*.4)
    s=np.clip(A.blur(1-np.roll(m,-int(2*fpaint.S),0),5)*1.5,0,1)[...,None]; col=hx('#fdd5e0')+(hx('#eda4ba')-hx('#fdd5e0'))*s
    A.put(inn,np.clip(col+(fpaint._w*.05+fpaint._g*.04)[...,None],0,1))
    for x,y,r in ((26,14,7),(44,15,5.5),(13,25,5.5)): A.put(A.blur(A.mask(ell(x,y,r,r*.7,-20)),2.2)*.75*inn,'#ffffff')
    for p in ('M22 33 C20 27 27 23 32 26 C36 29 32 34 28 32','M44 34 C41 28 47 24 52 27 C55 30 52 34 48 33','M35 17 C33 12 39 10 42 13'): A.line(p,'#e39ab1',.9,taper=True,op=.8)
def skybow(A):
    cols=['#f5a9ab','#fac79a','#fbe3a2','#bfe3bd','#b5d8f0','#cdbdec']
    for i,c in enumerate(cols):
        ro,ri=58-i*5.6,58-(i+1)*5.6-.5; t=np.linspace(math.pi,2*math.pi,70); p=np.vstack([np.stack([70+ro*np.cos(t),64+ro*np.sin(t)],1),np.stack([70+ri*np.cos(t),64+ri*np.sin(t)],1)[::-1]])
        A.fill([(p,True)],c,mix(c,'#b98a86',.3),mix(c,'#ffffff',.6),rim=3,k=.35)
    t=np.linspace(math.pi,2*math.pi,80)
    for r,c in ((58,'#cf8a8c'),(24,'#9d8cc4')): A.line([(np.stack([70+r*np.cos(t),64+r*np.sin(t)],1),False)],c,.8,op=.75)
    m=A.mask([(np.vstack([np.stack([70+54*np.cos(t[20:36]),64+54*np.sin(t[20:36])],1),np.stack([70+51*np.cos(t[20:36]),64+51*np.sin(t[20:36])],1)[::-1]]),True)]); A.put(A.blur(m,.8)*.5,'#ffffff')
    for cx in (22,118):
        m=np.zeros_like(A.a)
        for x,y,a,b in ((-11,3,9,7.5),(-2,-4,10,9),(9,1,9.500,8.5),(0,5,18,6.5)): m=np.maximum(m,A.mask(ell(cx+x,62+y,a,b)))
        k=np.clip((A.blur(m,.4)-.5)*6+.5,0,1); inn=np.clip((A.blur(m,.6)-.6)*8,0,1); A.put(k,hx('#c9b3c4')); s=np.clip(A.blur(1-np.roll(m,-int(1.5*fpaint.S),0),3.5)*1.4,0,1)[...,None]
        A.put(inn,np.clip(hx('#ffffff')+(hx('#e6d9ec')-hx('#ffffff'))*s+(fpaint._w*.03)[...,None],0,1))
def balloons(A):
    for d in ('M18 45 Q22 66 35 88','M52 43 Q48 66 35 88','M35 55 Q34 72 35 88'): A.line(d,'#b99b86',.8)
    balloon1(A,18,24,15,19,RD); balloon1(A,52,22,15,19,BL); balloon1(A,35,35,15.5,19.5,YE)
    fl(A,'M35 86 C30 81 27 84 29 87 C31 89 33 88 35 86 C39 81 43 84 41 87 C39 89 37 88 35 86Z',PK,1.5); A.line('M34.500 87 Q32 91 33 94 M35.500 87 Q38 91 37 94','#d98ea4',1)
def lolli(A):
    ground(A,30,101,9,1.600)
    m=sh(A,rr(27.4,54,5.2,47,2.4),CR,2.4)
    for y in (66,76,86,96): A.line(f'M27.8 {y+2} L32.2 {y-2}','#f3c3cd',1.6,op=.8,clip=m)
    m=sh(A,ell(30,31,28,28),PK,9)
    t=np.linspace(0,1,150)
    for o in range(3):   # soft swirl
        a=t*4.6+o*2.094; r=3+t*24; w=.6+t*3.6; x=30+r*np.cos(a); y=31+r*np.sin(a); nx,ny=np.cos(a+.5),np.sin(a+.5)
        p=np.vstack([np.stack([x+nx*w,y+ny*w],1),np.stack([x-nx*w,y-ny*w],1)[::-1]]); A.fill([(p,True)],'#fffafa','#f3cfd8','#ffffff',rim=2.5,clip=m)
    A.line(ell(30,31,28,28),PK[3],.85); A.put(A.blur(A.mask(ell(17,18,3,6.5,38)),1)*.85,'#ffffff')
    fl(A,'M30 60 C22 54 18 57 19 62 C20 67 27 65 30 62 C33 65 40 67 41 62 C42 57 38 54 30 60Z',MT,2.6); A.line('M30 60 C22 54 18 57 19 62 C20 67 27 65 30 62 C33 65 40 67 41 62 C42 57 38 54 30 60Z',MT[3],.8); sh(A,ell(30,61,2.8,3),MT,1.4)
def candle(A,x,y,h=11):
    A.put(A.blur(A.mask(ell(x,y-h-4,6.5,7)),2.2)*.5,'#ffe9a8')
    m=sh(A,rr(x-1.700,y-h,3.4,h+1,1.1),BL,1.4,.7)
    for q in (2,5.5,9): A.line(f'M{x-1.6} {y-h+q+1.4} L{x+1.6} {y-h+q-.6}','#ffffff',1,op=.85,clip=m)
    fl(A,f'M{x} {y-h-8} C{x+3.6} {y-h-4} {x+2.4} {y-h-.6} {x} {y-h-.4} C{x-2.4} {y-h-.6} {x-3.6} {y-h-4} {x} {y-h-8}Z',('#fbc26b','#ee8f55','#fff0b8'),1.6)
def cake(A):
    ground(A,45,86.5,42,2.6)
    sh(A,ell(45,85,42,3.2),WH,2.4,.75)
    m=sh(A,'M7 55 Q7 50 12 50 H78 Q83 50 83 55 V80 Q83 85 45 85.500 Q7 85 7 80Z',CR,9)
    A.soft('M7 71 Q45 77 83 71 V74.500 Q45 80 7 74.500Z','#f3b6c2',.85,.35,clip=m)
    m2=sh(A,drip(7,83,49,14,8,3),PK,5); gleam(A,'M13 51.8 H40',1.5)
    m=sh(A,'M22 29 Q22 25 26 25 H64 Q68 25 68 29 V49 Q68 52 45 52.500 Q22 52 22 49Z',('#fff6f0','#ecd0c4','#ffffff','#b48a80'),7)
    sh(A,drip(22,68,24,11,5,3),('#cdeadb','#95c8ae','#f2fbf6','#6a9a83'),4); gleam(A,'M28 26.600 H42',1.3)
    for x in (16,30.5,59.5,74): strawb(A,x,46.5,1.1)
    for x,y,c in ((14,68,LI),(29,69.500,YE),(45,69.500,BL),(61,69.500,YE),(76,68,LI)): sh(A,ell(x,y,2.3,2.3),c,1.2,.6)
    for x in (31,59): strawb(A,x,22,1)
    candle(A,45,25)
def cakehouse(A):
    ground(A,50,100.5,44,2.6)
    W='M18 52 L50 25 L82 52 V96 Q82 100 78 100 H22 Q18 100 18 96Z'
    # chimney
    sh(A,rr(66,17,9,18,1.5),('#f6d2a6','#cf9d6c','#fdebd0','#946a45'),3); sh(A,'M64.500 20 Q63.500 14.500 70.5 14.500 Q77.500 14.500 76.500 20 Q74.5 23.500 72.500 20.5 Q70.500 24.500 68.500 20.5 Q66 23 64.500 20Z',WH,2,.75)
    for x,y,r in ((71,10,2.4),(74.500,5.500,3)): A.put(A.blur(A.mask(ell(x,y,r)),.7)*.8,'#ffffff')
    sh(A,W,BI,10)
    # window in the gable
    sh(A,ell(50,45,5.5,5.500),('#fff0b8','#f0c878','#fffbe6','#b08a5c'),2.6); A.line('M50 40 V50 M45 45 H55','#ffffff',1.2)
    # door and windows
    A.line('M40.500 100 V78 Q40.500 68.500 50 68.500 Q59.500 68.500 59.500 78 V100','#fffaf2',2.2); sh(A,'M42.500 99.500 V79 Q42.500 70.500 50 70.500 Q57.500 70.500 57.500 79 V99.500Z',PK,4); A.put(A.mask(ell(54.600,87,1.1)),YE[1]); fl(A,tf('M0 3 C-5 -.500 -3 -4.500 0 -2 C3 -4.500 5 -.500 0 3Z',50,79,.9,at=(0,0)),('#fffaf6','#f0ccd4','#ffffff'),1)
    for x in (29.5,70.5):
        sh(A,rr(x-6,72,12,12,3),('#fff0b8','#f0c878','#fffbe6','#b08a5c'),3); A.line(f'M{x} 72.500 V83.500 M{x-5.5} 78 H{x+5.5}','#ffffff',1.2)
        sh(A,f'M{x-7.5} 84 H{x+7.5} Q{x+8} 87.500 {x+4.6} 86.600 Q{x+2.3} 89.500 {x} 86.600 Q{x-2.3} 89.500 {x-4.6} 86.600 Q{x-8} 87.500 {x-7.5} 84Z',WH,1.5,.65)
    # roof of icing with sweets
    R='M50 17.500 Q53 17.500 55.500 20 L93 52 Q96.500 56.500 91.500 59.500 Q87.500 61.500 84.500 57.500 Q81.500 61.500 77.500 57 Q75 57.500 72.500 53 Q69.500 54 67.500 49.500 Q64.500 50 62.500 45.500 Q59.500 45.500 57.500 41 Q53.500 39.500 50 35 Q46.500 39.500 42.500 41 Q40.500 45.500 37.500 45.500 Q35.500 50 32.500 49.500 Q30.500 54 27.500 53 Q25 57.500 22.500 57 Q18.500 61.500 15.500 57.500 Q12.500 61.500 8.500 59.500 Q3.500 56.500 7 52 L44.500 20 Q47 17.500 50 17.500Z'
    A.soft(tf(R,dy=2.4),'#8a5f45',.28,1.4,clip=A.mask(W)); sh(A,R,('#fff7f8','#eccdd6','#ffffff','#b98d98'),4.500)
    for i,(x,y) in enumerate(((16,51.500),(26,43),(36,34.600),(64,34.600),(74,43),(84,51.500))): berry(A,x,y,.72,[RD,YE,MT,LI,YE,BL][i])
    strawb(A,50,24.500,1.25)
    for x in (13.5,87): # sugar bushes at the foot
        for dx,c in ((-4,MT),(4,PK)): sh(A,f'M{x+dx-4.6} 99.500 Q{x+dx-4.6} 91 {x+dx} 91 Q{x+dx+4.6} 91 {x+dx+4.6} 99.500 Q{x+dx} 101 {x+dx-4.6} 99.500Z',c,3,.75)
def donut(A):
    ground(A,40,66.5,30,2.6)
    sh(A,ell(40,37,36.5,29.5),BI,11)
    m=sh(A,'M40 7 C63 7 76.500 20 76 34 C75.5 43 68 38 64.500 43 C61 48.500 56 41.500 51 46 C46.500 51 41.500 44.500 37 48.500 C31.500 52.500 28 43.500 22.500 45 C16.500 46.500 15.500 39 10 40 C4 40.500 4 34 4.500 30 C7 16 21 7 40 7Z',PK,8)
    p=ell(40,28.5,11,7); A.fill(p,'#d9a06c','#b57b4c','#ecc298',rim=5); A.soft(ell(40,26.5,9.500,4.500),'#8a5a3c',.45,1.6); A.put(A.blur(A.mask(ell(40,33,8,2.4)),1)*.5,'#fbe6c6'); A.line(p,PK[3],.8)
    sprinkle(A,[(15,27,40),(24,18,-30),(36,13,10),(50,14,50),(62,21,-20),(69,31,70),(58,34,20),(20,36,-50),(31,39,30),(46,40,-10),(27,27,80),(55,25,-60),(66,40,10)],3.6,1.5)
    gleam(A,'M12 24 Q19 12.500 33 10',2.4,.8)
def icecream(A):
    K='M9 44 H47 L30.5 88 Q28 92 25.5 88Z'; m=sh(A,K,BI,6)
    for i in range(-1,7): A.line(f'M{2+i*8} 42 L{26+i*8} 92','#c4925f',.8,op=.7,clip=m); A.line(f'M{54-i*8} 42 L{30-i*8} 92','#c4925f',.8,op=.7,clip=m)
    A.soft('M9 44 H47 L45 50 Q28 55 11 50Z','#8a5a3c',.3,1.6,clip=m)
    def scoop(x,y,r,c): 
        sh(A,f'M{x-r} {y} A0 0 0'.split(' A')[0]+f' C{x-r} {y-r*1.32} {x+r} {y-r*1.32} {x+r} {y} C{x+r+1.5} {y+r*.45} {x+r*.62} {y+r*.72} {x+r*.42} {y+r*.5} C{x+r*.2} {y+r*.95} {x-r*.2} {y+r*.9} {x-r*.35} {y+r*.52} C{x-r*.6} {y+r*.8} {x-r-1.5} {y+r*.45} {x-r} {y}Z',c,6); gleam(A,f'M{x-r*.66} {y-r*.2} Q{x-r*.55} {y-r*.75} {x-r*.1} {y-r*.84}',1.8)
    scoop(28,40,19,('#fff3d9','#ecd09c','#fffdf4','#b08e5c'))
    scoop(17.5,28,14.5,PK); scoop(38.5,28,14.5,MT); 
    sprinkle(A,[(11,27,40),(17,33,-20),(24,25,70),(33,31,10),(40,24,-50),(46,30,30),(20,20,0),(38,35,60)],2.4,1.1)
    A.line('M28 9 Q29 3.500 34 2.500','#8a6a4c',1); berry(A,28,12.500,1.35)
def candyjar(A):
    ground(A,35,87,28,2.2)
    J='M19 17 H51 C61 23 66 30 66 38 V79 Q66 86 58 86 H12 Q4 86 4 79 V38 C4 30 9 23 19 17Z'
    m=A.mask(J); A.put(m*.8,np.clip(hx('#eaf6fb')+(fpaint._w*.04)[...,None],0,1)); e=np.clip(A.blur(1-m,4)*1.6,0,1)*m; A.put(e*.55,'#a9cbdd')
    g=[(12,79,RD),(23,80,YE),(34.500,79,LI),(46,80,MT),(57.500,79,PK),(17.500,70,BL),(29,70.500,PK),(40.500,70,OR),(52,70.500,BL),(12,62,MT),(23.500,61,LI),(35,61.500,RD),(46.500,61,YE),(57.5,62,LI),(29,52.500,YE),(41,52.500,PK)]
    for i,(x,y,c) in enumerate(g):
        sh(A,ell(x,y,5.6),c,3,.7,clip=A.blur(m,.2)); A.put(A.mask(ell(x-1.7,y-1.9,1.2,.9,-30))*.85,'#ffffff')
    A.put(A.blur(m,.1)*.12,'#ffffff'); A.line(J,'#7f9fb4',1)
    A.put(A.blur(A.mask('M9.500 40 C9.500 32 14 27.500 18 25 C16 31 14.500 38 14.500 48 V66 Q12 68 9.500 66Z'),.7)*.7*m,'#ffffff')
    sh(A,rr(15,4,40,14,4.500),PK,5); A.line('M15.500 13.500 Q35 16.500 54.500 13.500','#dd8da5',.9,op=.8); gleam(A,'M20 7.500 H34',1.7)
    A.put(A.mask(rr(20,36,0.01,0.01,0.001))*0,'#ffffff')
def candy(A):
    for sx in (1,-1):
        w=tf('M46 15 L57.500 5.500 Q55.500 10 58.500 15 Q55.500 20 57.500 24.500Z',sx=sx,at=(30,15)); sh(A,w,YE,3)
        for y in (9.5,15,20.5): A.line(tf(f'M47.500 15 L55.5 {y}',sx=sx,at=(30,15)),YE[3],.7,taper=True,op=.7)
    p=ell(30,15,17,12.5); m=sh(A,p,PK,5.5)
    for x in (20.500,30.500,40.500): A.fill(f'M{x-3} 1 Q{x+3.5} 15 {x-3} 29 H{x+1.6} Q{x+8} 15 {x+1.6} 1Z','#fffafa','#f3cfd8','#ffffff',rim=1.6,clip=m)
    A.line(p,PK[3],.85); gleam(A,'M18 10 Q23 4.800 31 4.8',1.8,.85)
def cookie(A):
    t=np.linspace(0,2*math.pi,90)[:-1]; r=20.6+.55*np.sin(t*7)+.4*np.sin(t*11+1); p=[(np.stack([23+r*np.cos(t),22.500+r*np.sin(t)],1),True)]
    A.put(A.blur(A.mask(ell(24,42.5,15,2)),1)*.25,hx('#6b5a6e')); sh(A,p,('#efcb98','#c8955c','#fbe7c4','#946a45'),7)
    for x,y,s,a in ((14,14.500,1,20),(27,11,.85,-20),(34.500,20.500,1,40),(22,23,1.1,0),(12.500,29,.85,-30),(25,34,1,15),(35,31,.75,-10)): sh(A,ell(x,y,3.3*s,2.8*s,a),('#8f604a','#6a4030','#c39079','#5f3b2c'),1.6,.6)
    for x,y in ((19,18),(30,27),(17,35),(29.5,16)): A.line(f'M{x} {y} q1.500 1 2.8 .2','#c8955c',.7,op=.7)
def cupcake(A):
    ground(A,25,53.7,15,1.500)
    C='M8 30 H42 L38 51 Q25 55 12 51Z'; m=sh(A,C,BL,4)
    for i in range(6): x=11.5+i*5.4; A.line(f'M{x} 31 L{25+(x-25)*.8} 53','#ffffff' if i%2 else BL[1],1.5 if i%2 else .9,op=.85,clip=m)
    for p in ('M25 34.500 C10 36 2 32 4 26 C6 20.500 14 20.500 25 20.500 C36 20.500 44 20.500 46 26 C48 32 40 36 25 34.500Z','M25 26 C14 27 8.500 24 10.500 19 C12.500 14.500 18 15 25 15 C32 15 37.500 14.500 39.500 19 C41.500 24 36 27 25 26Z','M25 18.500 C18.500 19 15.500 16.500 17 13.500 C19 9.800 22 9.500 25 9.500 C28 9.500 31 9.800 33 13.500 C34.500 16.500 31.500 19 25 18.500Z'): sh(A,p,PK,3.5)
    gleam(A,'M7 26 Q9 22.500 15 22.500',1.3); gleam(A,'M13 19.500 Q14.500 17 19 16.800',1.2)
    sprinkle(A,[(12,29,30),(20,31,-20),(30,29,50),(39,28,-40),(18,22,60),(30,21,10),(35,20,-60)],2.4,1.1)
    berry(A,25,7,1.05)
if __name__=='__main__': run(globals(),'cottoncloud skybow balloons lolli cake cakehouse donut icecream candyjar candy cookie cupcake'.split())
