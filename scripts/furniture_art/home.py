from kit import *
import paint as fpaint
def curtain(A,c,pat):
    A.line('M4 6.500 H106',WD[3],3.4); A.line('M4 6.200 H106',WD[0],2.2); 
    for x in (3.5,106.5): sh(A,ell(x,6.5,2.8),GO,1.6,.7)
    for sx in (1,-1):
        p=tf('M6 8 H40 C38 30 33 44 33 56 C33 66 36 74 37.500 80 Q32 82.500 29 80 Q25 82.500 21.500 80 Q17 82.500 13.500 80 Q9 82.500 6 80Z',sx=sx,at=(55,0)); m=sh(A,p,c,7)
        for d in ('M14 9 Q12 45 13.500 80','M22 9 Q20 45 21.500 80','M31 9 Q27 40 29 80'): A.line(tf(d,sx=sx,at=(55,0)),c[1],1.1,op=.55,clip=m)
        for x in (9.500,18,26.500): A.put(A.blur(m*A.mask(tf(rr(x-1.5,10,3,68,1.5),sx=sx,at=(55,0))),1)*.35,'#ffffff')
        pat(A,sx,m)
        A.shape(tf('M5 48 Q20 53 34.500 50 L34 55 Q20 58 5 53Z',sx=sx,at=(55,0)),CR[0],CR[1],ink=CR[3],w=.7,rim=1.5)
        for x in range(8,40,7): sh(A,tf(ell(x,7,1.7,2),sx=sx,at=(55,0)),GO,1,.6)
def curtain_pink(A): curtain(A,PK,lambda A,sx,m:[A.put(A.mask(tf(heart(x,y,.55),sx=sx,at=(55,0)))*.85*m,'#fff6f4') for x,y in ((12,22),(24,32),(33,18),(12,40),(12,66),(24,72),(29,62))])
def curtain_yellow(A): curtain(A,YE,lambda A,sx,m:[A.put(A.mask(tf(ell(x,y,1.900),sx=sx,at=(55,0)))*.9*m,'#fffdf4') for x,y in ((12,20),(23,28),(34,18),(12,38),(26,42),(12,64),(23,72),(31,63))])
def frame(A):
    m=sh(A,rr(2.5,2.5,49,41,6),GO,4); A.line(rr(5.5,5.5,43,35,4),'#fff3cf',1,op=.8); sh(A,rr(9,9,36,28,2.500),SK,3)
    q=A.mask(rr(9.5,9.5,35,27,2.2)); A.fill('M6 38 Q16 20 26 29 Q36 20 50 38Z',GR[0],GR[1],GR[2],rim=4,clip=q); spot(A,17,16,3.2,.9,0); A.fill(ell(38,16,3.4),YE[0],YE[1],YE[2],rim=2)
    sh(A,heart(27,29,1.250),PK,2.5,.8)
def clock(A):
    sh(A,ell(24,24,21.500),PK,5); sh(A,ell(24,24,16.500),CR,5,.7)
    for i in range(12): a=i*math.pi/6; r=1.25 if i%3==0 else .65; A.put(A.mask(ell(24+13.2*math.sin(a),24-13.2*math.cos(a),r)),hx(PK[1] if i%3==0 else CR[1]))
    A.line('M24 24 V14.500','#6d5446',2); A.line('M24 24 L30.500 27.800','#6d5446',2.2); sh(A,ell(24,24,2),GO,1,.7); gleam(A,'M6.500 17 Q10 8.500 18 5.6',1.7,.8)
def flags(A,x0,x1,y,sag,h,n,cols,w=.8):
    f=lambda t:(x0+(x1-x0)*t,y+sag*4*t*(1-t)); A.line([(np.array([f(t) for t in np.linspace(0,1,60)]),False)],WD[1],1.1)
    for i in range(n):
        a,b=f((i+.14)/n),f((i+.86)/n); c=((a[0]+b[0])/2,(a[1]+b[1])/2+h); P=soften([a,b,c],1.3); co=cols[i%len(cols)]; m=sh(A,P,co,3,w)
        if i%2: [A.put(A.mask(ell(c[0]+dx,c[1]+dy,1))*.9*m,'#fffdf6') for dx,dy in ((-4,-h*.72),(4,-h*.72),(0,-h*.45))]
        else: A.put(A.mask(heart(c[0],c[1]-h*.62,.55))*.9*m,'#fffdf6')
    for q in (f(0),f(1)): fl(A,ell(q[0],q[1],1.6),PK,1)
def bunting(A): flags(A,4,146,6,7,20,6,[RD,YE,MT,BL,PK,LI],.75)
def mobile(A):
    A.line('M35 0 V9',WD[1],1.4); sh(A,rr(7,8,56,4.500,2.2),WD,2,.8); sh(A,ell(35,9.5,3.4),PK,2,.7)
    for d in ('M11 13 V27','M35 13 V37','M59 13 V24'): A.line(d,'#b99b86',.9)
    sh(A,star(11,35.500,10,.52),YE,4); face(A,11,35.500,2.600,1.1,.13,ck=False,w=.7)
    m=sh(A,ell(35,46,8.500),BL,4); A.line('M27 45 Q35 49 43 44',BL[2],1.6,op=.8,clip=m); A.line('M28 50 Q35 53.500 42 49',BL[2],1.200,op=.7,clip=m); spot(A,32,42,2)
    sh(A,'M62 24 C52 24 50.500 38 58 42 C62 44 67 42.500 69 39.500 C62 40.500 57.500 32 62 24Z',YE,3)
    for x,y in ((23,24),(47,28)): fl(A,star(x,y,2.600,.45),PK,1)
def pendant(A):
    A.line('M32 0 V30',WD[1],1.6); glow(A,32,64,8,op=.6); sh(A,ell(32,62,8.5,6.500),('#fff6cf','#f6d98c','#fffdf0','#c9a256'),3)
    m=sh(A,'M7 60 C7 38 20 29 32 29 C44 29 57 38 57 60 Q57 62.500 54.500 62.500 H9.500 Q7 62.500 7 60Z',MT,8); A.line('M7.500 56 Q32 60 56.500 56','#fffdf6',1.8,op=.9,clip=m)
    for x,y in ((19,47),(32,41),(45,47),(32,51)): A.put(A.mask(ell(x,y,1.700))*.9*m,'#fffdf6')
    sh(A,rr(27.500,24.500,9,6,2),GO,2); gleam(A,'M12 49 Q15 38 24 33.500',2)
def shelf(A):
    ground(A,35,84,32,1.8); m=sh(A,rr(3,3,64,79,5),WD,6)
    for y in (8,34,60): sh(A,rr(8,y,54,21 if y<60 else 17,2.500),('#c99c71','#a37650','#dcb78f','#8a6444'),5,.6)
    for x,h,c in ((11,16,RD),(17.5,18.5,BL),(24,15,YE),(30.500,17.5,MT)): sh(A,rr(x,28.500-h,5.8,h,1.2),c,1.800,.7); A.line(f'M{x+1} {31.5-h} H{x+4.800}','#fffdf6',1)
    sh(A,ell(50,23,5.8),PK,3,.7); spot(A,48,20.500,1.5)
    sh(A,rr(12,43,14,12,2),CR,3,.7); fl(A,heart(19,49.500,.8),RD,1.500); sh(A,'M39 54.800 L40.500 47 H53 L54.500 54.800Z',LI,2.500,.7)
    for r in (-35,0,35): leaf(A,46.700,47,9,3,r,GR,.6)
    for x,c in ((14,OR),(28,LI)): sh(A,rr(x,64,12,12.500,2.200),c,2.500,.7); A.line(f'M{x+3.500} 69.500 H{x+8.500}','#fffdf6',1.3)
    sh(A,ell(51,71,5.600),YE,3,.7); A.line('M45.600 70.500 Q51 73.500 56.400 70.500','#fffdf6',1.1)
    grain(A,m,('M5.500 10 V75','M64.500 12 V70'))
def toybox(A):
    ground(A,39,55.8,36,1.8)
    m=sh(A,'M5 20 H73 L70.500 51 Q70 55 66 55 H12 Q8 55 7.500 51Z',PK,7)
    # toys looking out
    sh(A,ell(17,12,8.500),YE,4,.8); A.line('M9.500 10 Q17 15 24.500 10','#fffdf6',1.5,op=.9)
    sh(A,ell(39.500,11,9.500,8.500),WD,4,.8); [sh(A,ell(39.5+e*7,4,3.200),WD,2,.7) for e in (-1,1)]; fl(A,ell(39.500,14,3.600,2.600),CR,1.500); face(A,39.500,10.500,3.600,1.2,.12,w=.7)
    sh(A,soften([(55,20),(62,1.500),(69,20)],1.500),MT,3.500,.8)
    sh(A,rr(2.500,17,73,9,3.500),RD,3.500); gleam(A,'M7 19.500 H30',1.400)
    for x in (16,39,62): A.put(A.mask(star(x,41,5,.5))*.95,'#fffaf2')
    A.line('M9 31 Q39 34 69 31',PK[1],.8,op=.6,clip=m)
def tent(A):
    ground(A,48,83.200,45,1.800)
    A.fill(poly((30,83),(66,83),(48,14)),'#b9876a','#8c5f49','#d3a78a',rim=9); glow(A,48,72,9,'#ffe3a4',.5)
    m=sh(A,'M48 8 C40 30 24 60 4 82 Q3 84.500 7 84.500 H89 Q93 84.500 92 82 C72 60 56 30 48 8Z M48 22',RD,8) if 0 else None
    for sx in (1,-1):
        p=tf('M48 8 C40 32 22 62 3.500 81 Q3 84 7 84 H31 C40 68 46 46 48 24Z',sx=sx,at=(48,0)); m=sh(A,p,PK,8)
        for d in ('M48 10 C40 40 28 66 17 84','M46 24 C40 50 33 68 26 84'): A.line(tf(d,sx=sx,at=(48,0)),'#fffaf4',3.200,op=.75,clip=m)
        A.line(p,PK[3],.85)
        A.line(tf('M31 83.500 C40 68 46 46 48 24',sx=sx,at=(48,0)),'#fffaf4',1.600)
    A.line('M48 9 V1.500',WD[3],1.300); sh(A,'M48.500 1 Q54 .500 58.500 3.500 Q54 5.500 48.500 7.500Z',YE,1.600,.7)
    sh(A,star(48,16,4.600,.5),YE,2,.7)
def sofa(A):
    ground(A,48,62,44,1.6); [sh(A,rr(x,52,5,9,1.8),WD,2,.7) for x in (12,79)]
    sh(A,'M14 34 V18 C14 8 24 5 48 5 C72 5 82 8 82 18 V34Z',MT,9); [A.line(f'M{x} 8 Q{x-1} 20 {x} 32',MT[1],1,op=.6) for x in (36.500,59.5)]
    sh(A,rr(17,31,31,13,5),('#d6f0e1','#9fd0b6','#f3fbf6','#61917a'),4,.75); sh(A,rr(48,31,31,13,5),('#d6f0e1','#9fd0b6','#f3fbf6','#61917a'),4,.75)
    sh(A,rr(9,40,78,15,5),MT,5)
    for sx in (1,-1): sh(A,tf('M3 32 C3 23 19 23 19 32 V50 Q19 56 11 56 Q3 56 3 50Z',sx=sx,at=(48,0)),MT,5)
    sh(A,tf(rr(41,17,15,15,4),rot=8,at=(48,24)),YE,4,.75); fl(A,heart(48.500,25,.9),('#fffaf2','#f3dfc0','#ffffff'),1.500); gleam(A,'M20 14 Q26 8.800 38 8.200',1.600)
def lamp(A):
    ground(A,23,93.500,14,1.600); glow(A,23,31,13,op=.6); sh(A,ell(23,90,12.500,3.800),WD,2.500); sh(A,rr(21.300,32,3.400,57,1.500),WD,1.500,.7); sh(A,ell(23,60,3,2.600),GO,1.500,.6)
    m=sh(A,'M14.500 4 Q23 2 31.500 4 L41 30 Q23 36 5 30Z',('#fff0c4','#f3cd86','#fffbe9','#b98f52'),7); A.line('M6.500 27.500 Q23 33 39.500 27.500',PK[0],2.400,clip=m); [A.put(A.mask(star(x,y,2.500,.5))*.9*m,'#f6b8a6') for x,y in ((17,13),(28,16),(18.5,22))]
    A.line('M32 32.500 V41',WD[1],.8); fl(A,ell(32,42,1.500),RD,.8)
def bed(A):
    ground(A,52,62,48,1.500); [sh(A,rr(x,50,5,11,2),WD,2,.7) for x in (10,90)]
    m=sh(A,'M4 54 V20 C4 9 25 9 25 20 V54Z',WD,6); fl(A,heart(14.500,24,1.100),PK,2)
    sh(A,'M96 54 V32 C96 26 103 26 103 32 V54Z',WD,3.500,.8)
    sh(A,rr(8,37,91,15,4),('#fffaf0','#ead9c2','#ffffff',CR[3]),4)
    sh(A,ell(28,33.500,14,7.500,-6),('#ffffff','#dfe3ee','#ffffff','#a3adbf'),4); A.line('M20 32 Q28 29.500 35 32','#d3dae6',.9)
    m=sh(A,'M39 34 C54 28 84 28 98 34 Q100.500 44 99.500 53 Q92 56.500 84 53.500 Q76 56.500 68 53.500 Q60 56.500 52 53.500 Q45 56 38.500 53 Q36 43 39 34Z',BL,7)
    sh(A,'M38.500 34 C54 28 84 28 98.500 34 L99.200 40 C84 34.500 54 34.500 37.200 40Z',('#fffaf6','#e3e4ee','#ffffff','#9fb0cc'),3,.7)
    for x,y in ((47,45),(60,42),(73,47),(86,43),(93,49),(53,51)): A.put(A.mask(star(x,y,2.400,.5))*.95*m,'#fffbe6')
def piano(A):
    ground(A,42,74,34,1.500); [sh(A,rr(x,48,5,26,2),WD,2,.7) for x in (9,70)]; [sh(A,ell(x,73,3.6,2),GO,1,.6) for x in (39,46)]; A.line('M42.500 52 V72',WD[1],1.400)
    m=sh(A,'M5 10 Q5 4 11 4 H73 Q79 4 79 10 V48 Q79 52 75 52 H9 Q5 52 5 48Z',PK,8); sh(A,rr(3,2.500,78,6,3),('#f5a7ba','#d5829a','#fcd9e0',PK[3]),2.500,.8)
    sh(A,rr(28,11,28,15,2),CR,3,.7); [A.line(f'M31 {y} H53',CR[1],.7) for y in (15,18.500,22)]; [A.put(A.mask(ell(x,y,1.300,1)),'#8d6f7a') for x,y in ((35,18),(41,15.500),(47,21.500))]
    sh(A,rr(7,30,70,17,2.500),('#fffdf8','#e6dccf','#ffffff','#9b8378'),3,.8)
    for i in range(1,10): A.line(f'M{7+i*7} 31 V46.500','#cfc1b4',.8)
    for i in (1,2,4,5,6,8,9): fl(A,rr(5.200+i*7,30.500,3.600,9.500,.9),DK,1.200)
    gleam(A,'M9 12 Q10 10.500 22 10.500',1.500); [A.put(A.mask(star(x,18,2.800,.5))*.9*m,'#fff6ee') for x in (17,67)]
def rug(A,cols,ink):
    A.soft(ell(110,28.500,108,20.500),'#6b5a6e',.0,1); R=[(107,22.500),(84,17.600),(61,12.700),(38,8)]
    for x in np.linspace(0,math.pi*2,64,endpoint=False): A.line(f'M{110+105*math.cos(x)} {25+21.5*math.sin(x)} L{110+109.300*math.cos(x)} {25+24.300*math.sin(x)}',ink,.9,op=.7)
    for i,((a,b),c) in enumerate(zip(R,cols)): sh(A,ell(110,25,a-1,b-.5),c,7,.55)
def rainbow(A):
    rug(A,[RD,YE,MT,BL],'#e2a49c')
    A.put(A.blur(A.mask(ell(86,15,40,3)),3)*.35,'#ffffff')
def cloudrug(A):
    cloud=[(36,29,33,15),(70,20,34,15),(110,17,40,15.500),(150,20,34,15),(184,29,33,15),(110,33,78,14)]
    U=np.maximum.reduce([A.mask(ell(*q)) for q in cloud]); A.put(np.clip((A.blur(U,.9)-.28)*5,0,1),hx('#8da9d6')); puff(A,[(x,y,a-.6,b-.6) for x,y,a,b in cloud],'#f4f9ff','#b3caee','#b3caee',7)
    for x,y,r in ((70,22,1),(120,18,1),(155,28,1),(45,31,1),(100,33,1)): sh(A,star(x,y,5.800,.5),[YE,PK,YE,LI,PK][(x//7)%5],1.500,.55)
    A.line('M52 27 Q60 20 70 26',BL[1],.9,taper=True,op=.6); A.line('M130 32 Q140 24 150 31',BL[1],.9,taper=True,op=.6)
def grassrug(A):
    rng=np.random.default_rng(3)
    for t in np.linspace(0,2*math.pi,110,endpoint=False): x,y=110+103*math.cos(t),25+20*math.sin(t); A.line(f'M{x} {y} q{2.500*math.cos(t)} {-3+3*math.sin(t)} {4*math.cos(t)+rng.uniform(-1,1)} {3.800*math.sin(t)-1.500}',GR[1],1.500,taper=True)
    sh(A,ell(110,25,104,20.500),GR,12,.5)
    for i in range(46): r=rng.random()**.5; t=rng.uniform(0,6.28); x,y=110+94*r*math.cos(t),26+16*r*math.sin(t); [A.line(f'M{x} {y} q{d*.5} -2.500 {d} -4',GR[1] if d else GR[2],.9,taper=True,op=.8) for d in (-2,0,2)]
    for x,y,c in ((58,20,PK),(86,33,WH),(126,16,YE),(150,30,PK),(170,20,WH),(40,29,YE),(108,24,LI)): flower(A,x,y,1.100,c,GO if c!=YE else OR,5,.45)
def ball(A):
    m=A.mask(ell(20,20,17.500)); ground(A,20,38.300,12,1)
    cs=[RD,YE,BL,CR,MT,PK]
    for i in range(6):
        a,b=i*math.pi/3-.5,(i+1)*math.pi/3-.5; c=(17,15); q=[c]
        for t in np.linspace(a,b,10): q.append((20+26*math.cos(t),20+26*math.sin(t)))
        A.fill(poly(*q),cs[i][0],cs[i][1],cs[i][2],rim=3,k=.3,clip=m); 
        A.line(f'M17 15 Q{(17+20+22*math.cos(a))/2+3*math.sin(a)} {(15+20+22*math.sin(a))/2-3*math.cos(a)} {20+20*math.cos(a)} {20+20*math.sin(a)}','#fffaf2',1.200,clip=m)
    s=np.clip(A.blur(1-np.roll(np.roll(m,-int(2*fpaint.S),0),-int(2*fpaint.S),1),4)*1.300,0,1)*m; A.put(s*.45,'#a86f6a'); sh(A,ell(17,15,3),WH,1.500,.6); A.line(ell(20,20,17.500),'#a4766a',.9); spot(A,11.500,10,3,.85)
def block(A,x,y,s,c,f):
    sh(A,rr(x,y,s,s,3.2),c,4,.9); A.line(rr(x+2.4,y+2.4,s-4.800,s-4.800,2),'#ffffff',.9,op=.7); f(x+s/2,y+s/2)
def blocks(A):
    ground(A,28,48,25,1.300)
    block(A,3,24.500,23,BL,lambda x,y:fl(A,star(x,y+.5,6.500,.5),YE,2.500)); block(A,29,24.500,23,YE,lambda x,y:fl(A,ell(x,y,5.200),RD,2.500)); block(A,16.500,2,22.500,PK,lambda x,y:fl(A,heart(x,y+.8,1.400),('#fffaf6','#f0d0d4','#ffffff'),2))
def teddy(A):
    ground(A,25,52.300,16,1.200)
    for e in (-1,1): sh(A,ell(25+e*9.500,48,6.500,4.500,e*-15),WD,3); fl(A,ell(25+e*10,47.500,2.800,2),CR,1.200)
    sh(A,ell(25,39.500,12.500,12),WD,6); fl(A,ell(25,41.500,7.500,7.500),CR,3)
    for e in (-1,1): sh(A,ell(25+e*12,8.500,6.200),WD,3); fl(A,ell(25+e*12,9,3.400),PK,1.500)
    sh(A,'M25 4.500 C38 4.500 43 13 42 21 C41 28.500 34 32 25 32 C16 32 9 28.500 8 21 C7 13 12 4.500 25 4.500Z',WD,7)
    fl(A,ell(25,24,6.200,4.800),CR,2.500); fl(A,ell(25,21.600,2,1.500),DK,.8); face(A,25,18,8,2.100,.2,my=6.300)
    for e in (-1,1): sh(A,tf('M14 32 C8 34 7 42 11 44.500 C15 45.500 18 41 18 35Z',sx=e,at=(25,0)),WD,3)
    sh(A,'M25 34 C19 29.500 16.500 32 17.500 35.500 C18.500 38.500 22.500 37 25 35 C27.500 37 31.500 38.500 32.500 35.500 C33.500 32 31 29.500 25 34Z',RD,2,.8)
N='curtain-pink curtain-yellow frame clock bunting mobile pendant shelf toybox tent sofa lamp bed piano rainbow cloudrug grassrug ball blocks teddy'
if __name__=='__main__': run(globals(),N.split())
