"""The painted places of the pets (js/places.js): img/places/<place>-wide.webp for the picture on the home page,
the shop and the feeding page, <place>-tall.webp for the whole screen, and the parts that move.

Drawn with numpy and Pillow only: soft shapes, a little paper grain, a thin uneven line, like the pets.
Developer computer only. python3 scripts/place_art.py wide|tall|parts [place ...]
"""
import math, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','places')
MODE=sys.argv[1] if len(sys.argv)>1 else 'wide'; WIDE=MODE!='tall'
S,UW,UH=(3,440,260) if WIDE else (2,402,880); NW=UW*S; NH=UH*S
def hx(c):
    if isinstance(c,str):
        c=c.lstrip('#'); c=c if len(c)==6 else ''.join(q*2 for q in c); return np.array([int(c[i:i+2],16) for i in (0,2,4)],np.float32)/255
    return np.asarray(c,np.float32)
def mix(a,b,t): return hx(a)*(1-t)+hx(b)*t
def flat(d,n=18):
    """SVG path -> list of (points, closed)"""
    tok=re.findall(r'[MmLlCcSsQqTtHhVvZz]|-?\d*\.?\d+',d); i=0; out=[]; cur=None; p=np.zeros(2); st=p; last=None; cmd=None
    def num():
        nonlocal i; v=float(tok[i]); i+=1; return v
    while i<len(tok):
        if tok[i].isalpha(): cmd=tok[i]; i+=1
        r=cmd.islower(); C=cmd.upper(); o=p if r else np.zeros(2)
        if C=='Z':
            if cur: out.append((np.array(cur),True)); cur=None; p=st
            last=None; continue
        if C=='M':
            if cur: out.append((np.array(cur),False))
            p=np.array([num(),num()])+o; st=p; cur=[p]; cmd='l' if r else 'L'; last=None; continue
        if cur is None: cur=[p]
        if C=='L': p=np.array([num(),num()])+o; cur.append(p); last=None
        elif C=='H': p=np.array([num()+o[0],p[1]]); cur.append(p); last=None
        elif C=='V': p=np.array([p[0],num()+o[1]]); cur.append(p); last=None
        elif C in 'CS':
            a=np.array([num(),num()])+o if C=='C' else (2*p-last if last is not None else p)
            b=np.array([num(),num()])+o; e=np.array([num(),num()])+o
            t=np.linspace(0,1,n+1)[1:,None]; cur+=list((1-t)**3*p+3*(1-t)**2*t*a+3*(1-t)*t*t*b+t**3*e); p=e; last=b
        elif C in 'QT':
            a=np.array([num(),num()])+o if C=='Q' else (2*p-last if last is not None else p)
            e=np.array([num(),num()])+o; t=np.linspace(0,1,n+1)[1:,None]
            cur+=list((1-t)**2*p+2*(1-t)*t*a+t*t*e); p=e; last=a
    if cur: out.append((np.array(cur),False))
    return out
def ell(cx,cy,rx,ry=None,rot=0):
    ry=ry or rx; t=np.linspace(0,2*math.pi,73)[:-1]; x=rx*np.cos(t); y=ry*np.sin(t); a=math.radians(rot)
    return [(np.stack([cx+x*math.cos(a)-y*math.sin(a),cy+x*math.sin(a)+y*math.cos(a)],1),True)]
def tf(path,dx=0,dy=0,s=1,rot=0,at=(128,128),sx=1):
    if isinstance(path,str): path=flat(path)
    a=math.radians(rot); R=np.array([[math.cos(a),-math.sin(a)],[math.sin(a),math.cos(a)]]); at=np.array(at,float)
    return [(((p-at)*np.array([s*sx,s]))@R.T+at+np.array([dx,dy]),c) for p,c in path]
def P(path): return flat(path) if isinstance(path,str) else path
rng=np.random.default_rng(7)
_g=np.asarray(Image.fromarray((rng.random((NH//3,NW//3))*255).astype(np.uint8)).resize((NW,NH),Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.4)),np.float32)/255-.5
_w=np.asarray(Image.fromarray((rng.random((UH//10+1,UW//10+1))*255).astype(np.uint8)).resize((NW,NH),Image.BICUBIC),np.float32)/255-.5
YY,XX=np.mgrid[0:NH,0:NW].astype(np.float32)/S
class Art:
    def __init__(s): s.c=np.zeros((NH,NW,3),np.float32); s.a=np.zeros((NH,NW),np.float32); s.T=dict()
    def mask(s,path):
        im=Image.new('L',(NW,NH)); d=ImageDraw.Draw(im)
        for p,_ in P(path): d.polygon([tuple(q) for q in p*S],fill=255)
        return np.asarray(im,np.float32)/255
    def blur(s,m,r): return np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r*S)),np.float32)/255
    def put(s,m,col):
        """col: rgb or HxWx3"""
        col=hx(col) if isinstance(col,str) else col
        a=m+s.a*(1-m); k=np.where(a>1e-4,m/np.maximum(a,1e-4),0)[...,None]
        s.c=s.c*(1-k)+col*k; s.a=a
    def fill(s,path,base,shade=None,light=None,rim=9,k=.6,hi=(.36,.26),hk=.55,clip=None):
        m=s.mask(path); 
        if clip is not None: m=m*clip
        ys,xs=np.nonzero(m>.5)
        if not len(ys): return m
        x0,x1,y0,y1=xs.min()/S,xs.max()/S,ys.min()/S,ys.max()/S; b=hx(base)
        shade=mix(b,'#8a5a3c',.28) if shade is None else hx(shade); light=mix(b,'#ffffff',.55) if light is None else hx(light)
        off=int(rim*.35*S); sh=np.roll(np.roll(m,-off,0),-off,1); R=1-s.blur(sh,rim); R=np.clip(R*1.25,0,1)**1.5
        cx=x0+(x1-x0)*hi[0]; cy=y0+(y1-y0)*hi[1]; r=max(x1-x0,y1-y0)*.62
        L=np.clip(1-np.hypot(XX-cx,YY-cy)/r,0,1)**1.3
        col=b+(light-b)*(L*hk)[...,None]; col=col+(shade-col)*(R*k)[...,None]
        col=np.clip(col+(_g*.035+_w*.03)[...,None],0,1); s.put(m,col); return m
    def soft(s,path,col,op=.5,r=4,clip=None):
        m=s.blur(s.mask(path),r)*op
        if clip is not None: m=m*clip
        s.put(m*(s.a>.5) if clip is None else m,hx(col))
    def line(s,path,col='#8b6a52',w=1.9,taper=False,op=.92,clip=None):
        im=Image.new('L',(NW,NH)); d=ImageDraw.Draw(im)
        for p,c in P(path):
            if c: p=np.vstack([p,p[:1]])
            seg=np.hypot(*np.diff(p,axis=0).T); L=np.concatenate([[0],np.cumsum(seg)]); n=max(2,int(L[-1]*S/1.6)); q=np.linspace(0,L[-1],n)
            x=np.interp(q,L,p[:,0]); y=np.interp(q,L,p[:,1]); t=q/max(L[-1],1e-6)
            ww=w*(1+.16*np.sin(t*9+p[0,0])+.1*np.sin(t*23))
            if taper: ww=ww*(.35+.65*np.sin(np.clip(t,0,1)*math.pi)**.6)
            for a,b,r in zip(x*S,y*S,ww*S/2): d.ellipse((a-r,b-r,a+r,b+r),fill=255)
        m=np.asarray(im.filter(ImageFilter.GaussianBlur(.18*S)),np.float32)/255*op
        if clip is not None: m=m*clip
        s.put(m,hx(col))
    def shape(s,path,base,shade=None,light=None,ink=None,w=1.65,**kw):
        m=s.fill(path,base,shade,light,**kw); ink=mix(base,'#5d3c28',.62) if ink is None else ink
        s.line(path,ink,w,clip=None if kw.get('clip') is None else s.blur(kw['clip'],.3)); return m
    # face
    def eye(s,x,y,r=8.4,mood='happy'):
        if mood=='sleepy': s.line(f'M{x-9} {y} Q{x} {y+8} {x+9} {y}','#4a342b',2.7); return
        m=s.fill(ell(x,y,r*.93,r*1.08),'#46322a','#2b1d18','#6a4c3d',rim=3,hi=(.5,.85),hk=.7)
        s.put(s.mask(ell(x+r*.22,y-r*.42,r*.34,r*.36)),'#ffffff'); s.put(s.mask(ell(x-r*.3,y+r*.45,r*.14))*.75,'#ffffff')
    def cheek(s,x,y,rx=12.5,ry=10,col='#f79c8c',op=.6): s.soft(ell(x,y,rx,ry),col,op,1.6)
    def smile(s,x,y,k=1,col='#6e4a3c',w=1.7): s.line(f'M{x-10.5*k} {y-1*k} C{x-9*k} {y+5.5*k} {x-2*k} {y+6*k} {x} {y+1*k} C{x+2*k} {y+6*k} {x+9*k} {y+5.5*k} {x+10.5*k} {y-1*k}',col,w)
    def openm(s,x,y,k=1):
        p=f'M{x-7*k} {y} Q{x} {y+2.5*k} {x+7*k} {y} Q{x+6.5*k} {y+12*k} {x} {y+12.5*k} Q{x-6.5*k} {y+12*k} {x-7*k} {y}Z'
        m=s.fill(p,'#b5564c','#8f3f38','#c86a5e',rim=3); s.put(s.mask(ell(x,y+10.5*k,4.6*k,4*k))*m,'#f59a90'); s.line(p,'#7a4238',1.6)
    def sparkle(s,x,y,k=1,col='#f9d86a'):
        s.put(s.mask(tf('M0 -12 C1.5 -3 3 -1.5 12 0 C3 1.5 1.5 3 0 12 C-1.5 3 -3 1.5 -12 0 C-3 -1.5 -1.5 -3 0 -12Z',x,y,k,at=(0,0))),col)
    def im(s,size=512):
        a=np.dstack([s.c,s.a]); prem=a.copy(); prem[...,:3]*=a[...,3:]
        ch=[Image.fromarray(prem[...,i]).resize(size if isinstance(size,tuple) else (size,size),Image.LANCZOS) for i in range(4)]
        q=np.clip(np.dstack([np.asarray(c) for c in ch]),0,1); al=q[...,3:]; rgb=np.where(al>1e-3,q[...,:3]/np.maximum(al,1e-3),0)
        return Image.fromarray((np.clip(np.dstack([rgb,al]),0,1)*255+.5).astype(np.uint8),'RGBA')

# ---------- the places ----------
W,H=(440,260) if WIDE else (402,880); SZ=(1100,650) if WIDE else (804,1760)
HZ=126 if WIDE else 513          # where the far edge of the ground is
GD=H-HZ                          # how deep the ground is
K=1 if WIDE else 1.45            # size of things far away
TOP=0 if WIDE else 200           # what a normal phone shows starts here
def grad(A,m,stops,k=.05):
    ys=np.array([p for p,_ in stops],float); cs=np.array([hx(c) for _,c in stops]); y=YY[:,0]
    g=np.stack([np.interp(y,ys,cs[:,i]) for i in range(3)],1)[:,None,:]*np.ones((1,NW,1),np.float32)
    A.put(m,np.clip(g+(_w*k*.45+_g*.03)[...,None],0,1))
full=np.ones((NH,NW),np.float32)
def sky(A,*c):
    n=len(c)-1; grad(A,full,[(0,c[0])]+[(TOP+(HZ+6-TOP)*i/n,x) for i,x in enumerate(c)])
def blob(A,parts,col,shade,r=5,op=1):
    m=np.zeros((NH,NW),np.float32)
    for x,y,a,b in parts: m=np.maximum(m,A.mask(ell(x,y,a,b)))
    m=A.blur(m,1.1); sh=np.clip(A.blur(1-np.roll(m,-4*S,0),r)*1.3,0,1)
    A.put(m*op,np.clip(hx(col)+(hx(shade)-hx(col))*(sh[...,None]*.8)+(_w*.03)[...,None],0,1))
def cloud(A,x,y,s=1,col='#ffffff',shade='#d5e4f3',op=.95):
    blob(A,[(x+a*s,y+b*s,c*s,d*s) for a,b,c,d in ((-34,8,24,13),(-12,-3,24,19),(14,0,23,17),(36,9,22,12),(0,13,48,10))],col,shade,r=9*s,op=op)
def edge(y,amp,n,ph,r=None):
    x=np.linspace(-20,W+20,220); yy=y+amp*np.sin(x/W*n*6.283+ph)+amp*.4*np.sin(x/W*n*11.7+ph*2.3)
    return [(np.vstack([np.stack([x,yy],1),[[W+20,H+20],[-20,H+20]]]),True)]
def land(A,y,amp,n,ph,top,bot,shade=None,depth=None,k=.09,soft=.7):
    """ground from a wavy edge down, with a soft lit rim"""
    p=edge(y,amp,n,ph)
    if shade: A.soft(tf(p,dy=-2.5),shade,.55,2.2,clip=full)
    m=A.blur(A.mask(p),soft); grad(A,m,[(y-amp,top),(y+(depth or GD),bot)],k); return m
R=np.random.default_rng(11)
def u(a,b): return R.uniform(a,b)
def tuft(A,x,y,h=9,n=5,a='#a8cf8f',b='#c2dea2',sp=1):
    for i in range(n):
        d=(i/(n-1)-.5)*2; A.line(f'M{x+d*2.5*sp} {y} Q{x+d*4*sp} {y-h*.6} {x+d*h*.75*sp} {y-h*(1-.25*abs(d))}',a if i%2 else b,1.9 if h<16 else 2.6,taper=True,op=.95)
def corner(A,cols=('#a8cf8f','#c2dea2'),h=40,y=None):
    y=y or H-4
    for bx in (6,W-6): tuft(A,bx,y,h*(1 if WIDE else 1.5),13,cols[0],cols[1],1.6)
def pebbles(A,n,y0,c='#ded3c4',d='#b9aa98',l='#f6f0e6'):
    for i in range(n):
        x=u(8,W*.26) if i%2 else u(W*.74,W-8); y=u(y0,H-6); a=u(2.5,6)*(1 if WIDE else 1.5); A.fill(ell(x,y,a,a*.6,u(-15,15)),c,d,l,rim=2.5)
def specks(A,n,y0,cols,lo=.4,hi=1,op=.5):
    q=1 if WIDE else 2.2
    for i in range(int(n*q)): A.put(A.mask(ell(u(0,W),u(y0,H),u(lo,hi)))*op,cols[i%len(cols)])
def daisy(A,x,y,s,c,mid='#f6cf6a'):
    A.line(f'M{x} {y} q{1*s} {5*s} 0 {9*s}','#9cc583',1.4*s**.5)
    for k in range(6):
        t=k*1.047; A.fill(ell(x+3*s*math.cos(t),y+2.6*s*math.sin(t),2.1*s,1.7*s),c,mix(c,'#c98a7a',.25),rim=1.5)
    A.fill(ell(x,y,1.7*s,1.5*s),mid,'#e0a94a',rim=1)
def hills(A,rows):
    for y,amp,n,ph,a,b in rows: land(A,HZ+y*K,amp*K,n,ph,a,b,None,40*K,.06)
def save(A,name): 
    im=A.im(SZ).convert('RGB'); im.save(f'{OUT}/{name}-{MODE}.webp',quality=82 if WIDE else 78,method=6); print(name,MODE,os.path.getsize(f'{OUT}/{name}-{MODE}.webp')//1024,'KB')
def tree(A,x,y,s,c,d,l,trunk='#c9a988'):
    A.line(f'M{x} {y} V{y-22*s}',trunk,4.5*s**.8); 
    A.fill(ell(x-8*s,y-24*s,11*s,10*s),c,d,l,rim=5*s); A.fill(ell(x+8*s,y-25*s,11*s,10*s),c,d,l,rim=5*s); A.fill(ell(x,y-34*s,13*s,12*s),c,d,l,rim=6*s)
def pine(A,x,y,s,c,d,l=None,snow=None):
    A.line(f'M{x} {y} V{y-10*s}','#c3a68c',4*s**.8)
    for i,(w,t) in enumerate(((17,0),(14,13),(10,26))):
        b=y-7*s-t*s; p=f'M{x} {b-22*s} Q{x+w*.35*s} {b-8*s} {x+w*s} {b} Q{x} {b+5*s} {x-w*s} {b} Q{x-w*.35*s} {b-8*s} {x} {b-22*s}Z'
        A.fill(p,c,d,l,rim=5*s)
        if snow: A.fill(f'M{x} {b-22*s} Q{x+w*.35*s} {b-10*s} {x+w*.75*s} {b-4.500*s} Q{x+w*.35*s} {b-1*s} {x+w*.15*s} {b-7*s} Q{x-w*.1*s} {b-2*s} {x-w*.4*s} {b-6*s} Q{x-w*.6*s} {b-3*s} {x-w*.75*s} {b-4.500*s} Q{x-w*.35*s} {b-10*s} {x} {b-22*s}Z',snow,'#d9e6f3',rim=3*s)
def yard():
    A=Art(); sky(A,'#bfe1f8','#d8eefb','#f3f8ee')
    for a in ((90,58,.95),(330,40,.7)) if WIDE else ((95,330,1.25),(318,270,1),(240,120,.9)): cloud(A,*a)
    hills(A,[(-20,9,1.1,.4,'#cfe6cf','#bcdcb4'),(-6,7,1.6,2.2,'#c0dfb0','#a9d095')])
    for x,s in ((.05,.9),(.16,.65),(.86,.75),(.97,1)): tree(A,x*W,HZ+9*K,s*K,'#b4d99c','#93c47c','#d8edc0')
    land(A,HZ+10*K,3*K,1.4,.6,'#c4e2a4','#a6d189','#eaf5d6')
    for i in range(26 if WIDE else 46):
        x,y=u(0,W),HZ+GD*(.2+.75*R.random()); tuft(A,x,y,u(5,8)*(1 if WIDE else 1.4),3,'#98c67d','#d3eab6')
    for x,y,s,c in ((.09,.5,1.2,'#ffffff'),(.19,.8,1.4,'#fbc9d0'),(.04,.86,1.3,'#fff0c4'),(.92,.55,1.2,'#fbc9d0'),(.83,.83,1.4,'#ffffff'),(.965,.88,1.3,'#d9cdf3')): daisy(A,x*W,HZ+GD*y,s*(1.25 if WIDE else 2),c)
    corner(A,h=26); save(A,'yard')
def beach():
    A=Art(); sky(A,'#bfe0f7','#d5ecfa','#fdf0dc')
    if not WIDE:
        for a in ((92,330,1.2),(312,275,.95),(210,120,.9)): cloud(A,*a)
    k=K; ox=W*.64
    A.soft(tf('M-34 2 Q-6 -22 26 -18 Q48 -34 76 -20 Q108 -22 136 2Z',ox,HZ,k,at=(0,0)),'#a9c9d6',.75,2.5)
    A.fill(tf('M-8 2 Q10 -14 32 -12 Q50 -26 72 -14 Q96 -12 114 2Z',ox,HZ,k,at=(0,0)),'#b4d6ba','#8fbfae','#d9ecc8',rim=6,k=.5)
    for x,y,s in ((38,-13,1),(49,-16,1.25),(62,-13,.9)):
        s*=k; x=ox+x*k; y=HZ+y*k; A.line(f'M{x} {y} q{1.5*s} {-7*s} {3*s} {-11*s}','#9c8a72',1.3)
        for dx,dy in ((-8,-1),(-6,-5),(8,-1),(6,-5),(0,-7)): A.line(f'M{x+3*s} {y-11*s} q{dx*.5*s} {dy*s-2} {dx*s} {dy*.3*s}','#86b58a',1.8,taper=True)
    A.soft(f'M{W*.03} {HZ+2} Q{W*.1} {HZ-12*k} {W*.18} {HZ-5*k} Q{W*.23} {HZ-10*k} {W*.28} {HZ+2}Z','#bcd5de',.6,2.5)
    sh=48 if WIDE else 96    # sea, then wet and dry sand
    m=A.mask([(np.array([[-20,HZ+1],[W+20,HZ+1],[W+20,H+9],[-20,H+9]],float),True)]); grad(A,m,[(HZ,'#8ccbe6'),(HZ+sh*.4,'#9bd6ea'),(HZ+sh,'#c2eaef')],.07)
    for i in range(46 if WIDE else 80):
        q=R.random()**1.1; x=u(-5,W); y=HZ+2+(sh-4)*q; w=u(7,24)*(.5+q)*k; A.line(f'M{x} {y} q{w/2} -1.4 {w} 0','#ffffff' if i%3 else '#6fb6d6',1.2,taper=True,op=.5 if i%3 else .35)
    A.soft(edge(HZ+sh-3,3.5*k,2.3,.7),'#e9cf9f',.85,1.6,clip=full); m=A.blur(A.mask(edge(HZ+sh+2,3.5*k,2.3,.7)),1); grad(A,m,[(HZ+sh,'#f3dfb4'),(HZ+sh+28*k,'#f8e6be'),(H,'#f2d8a4')],.09)
    x=np.linspace(-20,W+20,220); yy=HZ+sh-5+3.5*k*np.sin(x/W*2.3*6.283+.7)+1.4*k*np.sin(x/W*2.3*11.7+1.6)
    if not WIDE: A.put(A.blur(A.mask([(np.vstack([np.stack([x,yy],1),np.stack([x,yy+5+2*np.sin(x/21)],1)[::-1]]),True)]),.6)*.95,'#ffffff')
    y0=HZ+sh+14
    for i in range(12 if WIDE else 34): x=u(-10,W); y=u(y0,H-8); w=u(26,70)*k; A.line(f'M{x} {y} q{w*.25} -3 {w*.5} 0 t{w*.5} 0','#e2c48c',1.8,taper=True,op=.55)
    specks(A,150,y0-4,['#cfa971','#fff7e0'])
    def shell(x,y,s,rot,c,d):
        p=tf('M0 9 C-13 6 -14 -6 -8 -10 C-4 -13 4 -13 8 -10 C14 -6 13 6 0 9Z',x,y,s,rot,at=(0,0)); A.soft(tf(p,dx=1.5,dy=2.5),'#c9a56c',.4,1.6); A.shape(p,c,d,ink=mix(d,'#8a5a4a',.35),w=1.1,rim=3)
        for a in (-6,-2.2,2.2,6): A.line(tf(f'M0 8 Q{a*.7} -1 {a} {-10+abs(a)*.25}',x,y,s,rot,at=(0,0)),mix(d,'#8a5a4a',.25),.9,op=.7)
    q=1 if WIDE else 1.5; f=lambda t:HZ+sh+(H-HZ-sh)*t
    shell(W*.13,f(.47),1.1*q,-18,'#fbd6cf','#eba99e'); shell(W*.21,f(.78),.8*q,24,'#fdeccf','#e3c08c'); shell(W*.85,f(.57),1.2*q,14,'#e7dcf5','#bda9df')
    pebbles(A,6,f(.3)); corner(A,('#a8c98a','#c3d99c'),44); save(A,'beach')
def forest():
    A=Art(); sky(A,'#d3ead8','#e4f3e0','#f7fbea')
    for i in range(5): # soft light between the trees
        x=W*(.12+.2*i); A.put(A.blur(A.mask([(np.array([[x+30,-5],[x+62*K,-5],[x+4*K,HZ+20],[x-52*K,HZ+20]],float),True)]),7)*.32,hx('#fffdf0'))
    for lay,(c,d,l,s,op) in enumerate((('#cfe5d3','#bcd9c3','#e4f2e4',1.25,.8),('#b5d7b4','#9ac79c','#d6ecd0',1.6,1))):
        for i in range(8 if WIDE else 6):
            x=W*((i+.5*lay)/(7.2 if WIDE else 5.2))+u(-8,8); 
            if lay and .3<x/W<.7: continue
            pine(A,x,HZ+(4+lay*9)*K,s*K*u(.9,1.15)*(1 if WIDE else 1.15),c,d,l)
    land(A,HZ+8*K,4*K,1.3,1.1,'#bfddA0'.lower(),'#9cc781','#e3f2cc')
    p=f'M{W*.47} {HZ+9*K} Q{W*.5} {HZ+GD*.3} {W*.36} {H+4} H{W*.66} Q{W*.6} {HZ+GD*.3} {W*.525} {HZ+9*K}Z'; m=A.blur(A.mask(p),2.5)*.75; grad(A,m,[(HZ,'#ecdcb4'),(H,'#e3cda0')],.1)
    for i in range(22 if WIDE else 44):
        x=u(0,W*.34) if i%2 else u(W*.68,W); tuft(A,x,HZ+GD*(.2+.75*R.random()),u(5,8)*(1 if WIDE else 1.5),3,'#8dbd76','#cbe6ac')
    def fern(x,y,s,sx):
        for a in (-64,-38,-12,14,40):
            q=tf('M0 0 Q-2 -18 0 -36',x,y,s,a*.9*sx,at=(0,0)); A.line(q,'#86b46f',1.6*s**.5); P0=q[0][0]
            for t in range(3,18,2):
                px,py=P0[t]; g=(1-t/20)*9*s
                for z in (-1,1): 
                    b=math.radians(a*.9*sx+z*58-90); A.line(f'M{px} {py} L{px+g*math.cos(b)} {py+g*math.sin(b)}','#9dc985' if z>0 else '#aed596',2.6*s**.6,taper=True)
    q=1 if WIDE else 1.7
    fern(W*.04,H-8,1.2*q,1); fern(W*.965,H-6,1.2*q,1); fern(W*.985,HZ+GD*.5,.75*q,1); fern(W*.01,HZ+GD*.52,.7*q,1)
    for x,y,s in ((.15,.86,1),(.86,.9,1.1)):
        x*=W; y=HZ+GD*y; s*=q; A.fill(tf('M-3 0 Q-4 -7 -2 -10 H2 Q4 -7 3 0Z',x,y,s,at=(0,0)),'#fdf3df','#dfc8a5',rim=2); A.shape(tf('M-9 -8 Q-8 -19 0 -19 Q8 -19 9 -8 Q0 -5 -9 -8Z',x,y,s,at=(0,0)),'#f6b3a4','#e08a78',ink='#c97f6c',w=1.1,rim=3)
        for dx,dy in ((-4,-11),(2,-14),(5,-10)): A.put(A.mask(ell(x+dx*s,y+dy*s,1.5*s,1.2*s)),'#fffaf0')
    save(A,'forest')
def snow():
    A=Art(); sky(A,'#c3d9f2','#d9e8f8','#f3f1f8')
    for a in ((84,48,.8),(350,40,.65)) if WIDE else ((95,320,1.2),(310,262,1),(200,120,.9)): cloud(A,*a,col='#ffffff',shade='#ccdcf0',op=.8)
    for x,w,h,c,d in ((.2,95,64,'#cbdcf0','#b2c8e4'),(.62,120,80,'#d3e2f3','#b9cee8'),(.95,90,58,'#cbdcf0','#b2c8e4')):
        x*=W; w*=K; h*=K; b=HZ+12*K; A.fill(f'M{x-w} {b} Q{x-w*.35} {b-h*.55} {x-5*K} {b-h} Q{x} {b-h-5*K} {x+6*K} {b-h+1} Q{x+w*.45} {b-h*.5} {x+w} {b}Z',c,d,'#e6eff9',rim=12)
        A.fill(f'M{x-w*.3} {b-h*.62} Q{x-w*.15} {b-h*.85} {x-5*K} {b-h} Q{x} {b-h-5*K} {x+6*K} {b-h+1} L{x+w*.32} {b-h*.6} Q{x+w*.2} {b-h*.52} {x+w*.12} {b-h*.66} Q{x} {b-h*.5} {x-w*.12} {b-h*.64} Q{x-w*.2} {b-h*.54} {x-w*.3} {b-h*.62}Z','#ffffff','#e2ecf8',rim=4)
    for x,s in ((.04,1.1),(.14,.8),(.24,.6),(.82,.7),(.91,1),(1.0,1.2)): pine(A,x*W,HZ+13*K,s*K,'#b7d3cf','#98bdbd','#d6e8e2',snow='#ffffff')
    land(A,HZ+10*K,5*K,1.2,.3,'#ffffff','#e3edf9','#ffffff'); 
    for y,a,ph in ((.3,.5,1.5),(.62,.5,3.4)): 
        m=A.blur(A.mask(edge(HZ+GD*y,5*K,1.1,ph)),2.5)*a; grad(A,m,[(HZ+GD*y,'#ffffff'),(HZ+GD*(y+.35),'#dbe7f6')],.05)
    for i in range(30 if WIDE else 60):
        x,y=u(0,W),u(HZ+20*K,H-4); A.put(A.mask(tf('M0 -4 C.5 -1 1 -.5 4 0 C1 .5 .5 1 0 4 C-.5 1 -1 .5 -4 0 C-1 -.5 -.5 -1 0 -4Z',x,y,u(.3,.8)*(1 if WIDE else 1.4),at=(0,0)))*.8,'#b9d2ee' if i%2 else '#ffffff')
    q=1 if WIDE else 1.6
    for x,y,s in ((.05,.93,1.2),(.95,.95,1.3)): blob(A,[(x*W,HZ+GD*y,40*s*q,17*s*q),(x*W+(20 if x<.5 else -20)*q,HZ+GD*y+5,30*s*q,12*s*q)],'#ffffff','#cfdff2',r=8)
    for x,y in ((.1,.8),(.9,.82)):
        for t in (-26,0,26): A.line(tf('M0 0 Q1 -10 0 -20 M0 -9 L5 -14 M0 -12 L-5 -17',x*W,HZ+GD*y+8*q,q,t,at=(0,0)),'#c7a78d',1.6); 
        for dx,dy in ((-8,-19),(0,-22),(8,-18)): A.fill(ell(x*W+dx*q,HZ+GD*y+8*q+dy*q,2.6*q),'#f3a39a','#d97f78',rim=1.5)
    save(A,'snow')
def sea():
    A=Art(); c=['#c5eef5','#a5dff0','#86cbe6']; grad(A,full,[(0,c[0]),(TOP+20,c[0]),(HZ*.8+TOP*.2,c[1]),(HZ+30,c[2])],.07)
    for i in range(6): 
        x=W*(.02+.19*i)+u(-9,9); w=u(16,36)*K; A.put(A.blur(A.mask([(np.array([[x+20,-9],[x+20+w*.6,-9],[x-60*K+w*1.6,HZ+20],[x-60*K,HZ+20]],float),True)]),6)*.26,hx('#ffffff'))
    A.soft(f'M-20 {HZ+20*K} V{HZ-34*K} Q{W*.08} {HZ-52*K} {W*.16} {HZ-22*K} Q{W*.24} {HZ-8*K} {W*.3} {HZ+20*K}Z','#7cbfdc',.6,3,clip=full); A.soft(f'M{W+20} {HZ+20*K} V{HZ-44*K} Q{W*.9} {HZ-54*K} {W*.84} {HZ-18*K} Q{W*.76} {HZ-6*K} {W*.7} {HZ+20*K}Z','#7cbfdc',.6,3,clip=full)
    for x,h,cc in ((.05,58,'#7fc6b4'),(.1,42,'#93d0b9'),(.15,30,'#7fc6b4'),(.85,34,'#93d0b9'),(.905,52,'#7fc6b4'),(.955,66,'#93d0b9')):
        x*=W; h*=K; b=HZ+18*K; A.line(f'M{x} {b} C{x-9*K} {b-h*.3} {x+9*K} {b-h*.55} {x} {b-h*.75} S{x-4*K} {b-h} {x+2*K} {b-h}',cc,6*K,taper=True,op=.8)
    land(A,HZ+12*K,4*K,1.7,.9,'#fbeccb','#edd3a0','#fff6df')
    for i in range(10 if WIDE else 24): x=u(-10,W); y=u(HZ+24*K,H-8); w=u(26,60)*K; A.line(f'M{x} {y} q{w*.25} -3 {w*.5} 0 t{w*.5} 0','#dcbd85',1.8,taper=True,op=.5)
    for i in range(7): x=u(0,W); y=HZ+GD*(.25+.7*R.random()); A.soft(ell(x,y,u(24,60)*K,u(3,6)*K),'#ffffff',.3,3)
    specks(A,120,HZ+18*K,['#cfa971','#fff7e0']); pebbles(A,10,HZ+GD*.35,'#cfd9de','#a9bac4','#eef4f6')
    q=1 if WIDE else 1.6
    def coral(x,y,s,c,d):
        for a,l in ((-42,24),(-18,36),(8,40),(32,28)):
            p=tf(f'M0 0 Q{-2} {-l*.5} 0 {-l}',x,y,s,a,at=(0,0)); A.line(p,d,8.5*s); 
        for a,l in ((-42,24),(-18,36),(8,40),(32,28)):
            p=tf(f'M0 0 Q{-2} {-l*.5} 0 {-l}',x,y,s,a,at=(0,0)); A.line(p,c,6*s,op=1); A.fill(tf(ell(0,-l,4),x,y,s,a,at=(0,0)),mix(c,'#ffffff',.35),c,rim=2)
    coral(W*.055,H-2,1.05*q,'#f9b9ae','#e3958a'); coral(W*.95,H,1.1*q,'#d6c4f0','#b39fd9'); save(A,'sea')
def space():
    A=Art(); grad(A,full,[(0,'#3b437d'),(TOP,'#434b8a'),(TOP+(HZ-TOP)*.6,'#6263a6'),(HZ+10,'#9d8cc6')],.09)
    for x,y,a,b,c in ((.25,.3,.4,.14,'#8b7fd0'),(.75,.55,.45,.13,'#c78fc6'),(.5,.1,.5,.1,'#5b78bd')): A.soft(ell(x*W,TOP+(HZ-TOP)*y,a*W,b*(HZ-TOP)*1.6,-14),c,.4,18,clip=full)
    for i in range(70 if WIDE else 170):
        x,y=u(0,W),u(0,HZ-2); r=u(.4,1.1)*(1 if WIDE else 1.35); A.put(A.mask(ell(x,y,r))*u(.5,1),['#ffffff','#fff3c4','#d9e6ff'][i%3])
    for i in range(9 if WIDE else 20): A.sparkle(u(0,W),u(TOP,HZ-14),u(.25,.55)*(1 if WIDE else 1.3),['#fff3c4','#ffffff'][i%2])
    px,py,r=W*.86,TOP+(HZ-TOP)*(.34 if WIDE else .42),17*K; A.soft(ell(px,py,r*1.5),'#f7c9b9',.3,9,clip=full); m=A.fill(ell(px,py,r),'#f6c3ad','#cf8f98','#fde6cf',rim=8)
    for dy,h,c in ((-6,2.4,'#fbdcc4'),(2,3.2,'#e9a9a0'),(9,2,'#fbdcc4')): A.fill(ell(px,py+dy*K,r*1.2,h*K,-8),c,clip=m,rim=2)
    A.line(ell(px,py,r*1.65,r*.36,-14),'#fbe6c4',2.6,clip=1-m*(YY<py+(XX-px)*-.25))
    hills(A,[(0,6,1.2,.5,'#b9abdc','#a294cc')]); land(A,HZ+12*K,4*K,1.5,2,'#ddd3f0','#b9abd9','#f3edfb')
    q=1 if WIDE else 1.6
    for x,y,a in ((.13,.42,17),(.3,.72,12),(.88,.5,20),(.72,.86,13),(.05,.86,16),(.95,.9,14),(.62,.3,8)):
        x*=W; y=HZ+GD*y; a*=q; A.fill(ell(x,y,a,a*.36),'#a99acb','#c6b9e2','#9788bd',rim=4); A.line(f'M{x-a} {y} A1 1 0 0 0 {x} {y}' if 0 else ell(x,y+1.2,a*1.06,a*.42),'#ede6f8',1.6,op=.8)
    specks(A,110,HZ+18*K,['#9d8ec4','#ffffff'],op=.45); pebbles(A,8,HZ+GD*.35,'#cdc1e4','#a493c8','#ece5f7'); save(A,'space')
def candy():
    A=Art(); sky(A,'#fbd3e4','#fde4ee','#fff6ea')
    for a in ((88,50,.95),(338,38,.72)) if WIDE else ((95,325,1.25),(312,268,1),(210,120,.9)): cloud(A,*a,col='#fff4f8',shade='#f6bfd6')
    hills(A,[(-20,11,1.3,.8,'#fbd9e6','#f5c1d6'),(-5,9,1.7,2.7,'#fdeccf','#f8dcb0')])
    for x,s,c in ((.06,1.1,'#f5a3b6'),(.17,.75,'#a9dccb'),(.85,.8,'#a9dccb'),(.95,1.15,'#f5a3b6')): # striped canes far off
        x*=W; s*=K; b=HZ+14*K; p=f'M{x} {b} V{b-36*s} a7 7 0 0 1 0 0 C{x} {b-50*s} {x+15*s} {b-50*s} {x+15*s} {b-37*s}'; p=f'M{x} {b} V{b-36*s} C{x} {b-50*s} {x+15*s} {b-50*s} {x+15*s} {b-37*s}'
        A.line(p,mix(c,'#ffffff',.2),6.5*s); q=np.vstack([z for z,_ in flat(p,14)]); d=np.hypot(*np.diff(q,axis=0).T); L=np.r_[0,np.cumsum(d)]; m=A.mask([(np.zeros((3,2)),True)])
        im=Art(); im.line(p,'#fff',6.200*s,op=1)
        for t in np.arange(3*s,L[-1],8*s): xx,yy=np.interp(t,L,q[:,0]),np.interp(t,L,q[:,1]); A.line(f'M{xx-4*s} {yy+3*s} L{xx+4*s} {yy-3*s}','#fffaf5',2.800*s,clip=im.a)
    m=land(A,HZ+10*K,4*K,1.4,.2,'#d8f0df','#b8e2ce','#ffffff')
    # icing that runs down from the far edge
    x=np.linspace(-10,W+10,240); n=11 if WIDE else 8; yy=HZ+10*K+4*K*np.sin(x/W*1.4*6.283+.2)+1.6*K*np.sin(x/W*1.4*11.7+.46); lo=yy+(7+7*np.maximum(0,np.sin(x/W*n*3.1416*1.0))**.6*(1+.5*np.sin(x/37)))*K
    A.shape([(np.vstack([np.stack([x,yy-1],1),np.stack([x,lo],1)[::-1]]),True)],'#ffffff','#f8d9e4','#ffffff',ink='#f0c2d2',w=1.1,rim=5)
    cs=['#f59ab0','#f8cf6e','#8fc9ea','#ffffff','#b7a2e4']; q=1 if WIDE else 1.6
    for i in range(46 if WIDE else 90):
        x,y=u(0,W),u(HZ+34*K,H-4)
        if .32<x/W<.68 and y<HZ+GD*.8 and i%3: continue
        A.line(tf(f'M-3 0 L3 0',x,y,q,u(0,180),at=(0,0)),cs[i%5],2.200*q**.7,op=.9)
    for x,y,r,c,d in ((.06,.9,13,'#f9b4c5','#e58ea6'),(.17,.97,9,'#fbe3a0','#e8bf62'),(.94,.88,14,'#c9b8ef','#a48fd8'),(.83,.97,9,'#a7dcf2','#7cbbdc')):
        x*=W; y=HZ+GD*y; r*=q; A.soft(ell(x,y+r*.9,r*1.1,r*.3),'#7fb79f',.35,2,clip=full); A.shape(ell(x,y,r),c,d,ink=mix(d,'#8a5a4a',.3),w=1.2,rim=r*.5); A.line(f'M{x-r*.45} {y-r*.35} Q{x-r*.2} {y-r*.7} {x+r*.15} {y-r*.65}','#ffffff',2,taper=True)
    save(A,'candy')
def fair():
    A=Art(); sky(A,'#bcdcf6','#dcecf9','#fff1dc')
    for a in ((112,34,.7),(300,52,.6)) if WIDE else ((95,300,1.15),(312,262,.95),(210,120,.9)): cloud(A,*a)
    b=HZ+12*K; cx,r=W*.8,38*K; cy=b-46*K
    for t in range(10):
        a=t*.6283; A.line(f'M{cx} {cy} L{cx+r*math.cos(a)} {cy+r*math.sin(a)}','#d3c5e3',1.4,op=.8)
    A.line(ell(cx,cy,r),'#c9b9de',3,op=.9); A.line(ell(cx,cy,r*.72),'#d9cde8',1.5,op=.9); A.line(f'M{cx} {cy} L{cx-20*K} {b} M{cx} {cy} L{cx+20*K} {b}','#c9b9de',3.5,op=.9)
    for t in range(10):
        a=t*.6283; A.fill(ell(cx+r*math.cos(a),cy+r*math.sin(a)+3*K,4.4*K,3.9*K),['#f7bcb1','#fbe3a6','#b8dcef','#c6e4bb'][t%4],rim=2)
    def tent(x,s,c,d):
        s*=K; y=b; A.fill(tf('M-26 0 V-22 H26 V0Z',x,y,s,at=(0,0)),'#fffaf0','#ecd9c2',rim=5)
        for z in (-26,-8,10): A.fill(tf(f'M{z} 0 V-22 H{z+9} V0Z',x,y,s,at=(0,0)),c,d,rim=3)
        A.fill(tf('M-31 -20 Q-10 -34 0 -48 Q10 -34 31 -20 Z',x,y,s,at=(0,0)),'#fffaf0','#ecd9c2',rim=5); 
        for p in ('M-31 -20 Q-10 -34 0 -48 Q-9 -32 -17 -20Z','M-5 -20 Q-3 -34 0 -48 Q3 -34 5 -20Z','M31 -20 Q10 -34 0 -48 Q9 -32 17 -20Z'): A.fill(tf(p,x,y,s,at=(0,0)),c,d,rim=3)
        for z in range(-26,30,10): A.fill(tf(ell(z,-19,5,4),x,y,s,at=(0,0)),c if z%20 else '#fffaf0',d,rim=2)
        A.line(tf('M0 -48 V-58',x,y,s,at=(0,0)),'#c7a78d',1.4); A.fill(tf('M0 -58 L11 -54.500 L0 -51Z',x,y,s,at=(0,0)),'#fbd98a',rim=1.500)
    tent(W*.09,1.15,'#f9bdb0','#e99c90'); tent(W*.28,.8,'#b9d9ee','#96c0dd'); hills(A,[(9,2,2,1,'#c9e4ad','#b4d797')])
    land(A,HZ+16*K,3*K,1.3,.5,'#cbe5ac','#aed792','#edf6da')
    p=f'M{W*.44} {HZ+17*K} Q{W*.45} {HZ+GD*.4} {W*.2} {H+4} H{W*.8} Q{W*.58} {HZ+GD*.4} {W*.56} {HZ+17*K}Z'; m=A.blur(A.mask(p),2.5)*.8; grad(A,m,[(HZ,'#fbebc8'),(H,'#f3d9a8')],.1)
    cs=['#f59ab0','#f8cf6e','#8fc9ea','#b7a2e4','#ffffff']; q=1 if WIDE else 1.6
    for i in range(44 if WIDE else 90):
        x,y=u(0,W),u(HZ+26*K,H-4); A.put(A.mask(tf([(np.array([[-2,-1.2],[2,-1.2],[2,1.2],[-2,1.2]]),True)],x,y,q,u(0,180),at=(0,0)))*.9,cs[i%5])
    corner(A,h=26); save(A,'fair')
def castle():
    A=Art(); grad(A,full,[(0,'#e6def0'),(TOP,'#ebe4f3'),(HZ,'#f6eee9')],.06)
    bh=(20 if WIDE else 34); y=(HZ+16*K)%bh-bh; row=0
    while y<HZ+14*K:
        A.line(f'M-5 {y} H{W+5}','#d5c8e0',1.2,op=.6); bw=bh*2.1
        for i in range(-1,int(W/bw)+2):
            x=i*bw+(row%2)*bw/2; A.line(f'M{x} {y} V{y+bh}','#d5c8e0',1.2,op=.6)
            if R.random()<.16: A.put(A.mask([(np.array([[x+1,y+1],[x+bw-1,y+1],[x+bw-1,y+bh-1],[x+1,y+bh-1]]),True)])*.35,hx('#d9cbe6' if R.random()<.5 else '#ffffff'))
        y+=bh; row+=1
    def arch(x,s):
        s*=K; b=HZ-22*K; p=tf('M-17 0 V-36 Q-17 -58 0 -58 Q17 -58 17 -36 V0Z',x,b,s,at=(0,0)); m=A.mask(p); grad(A,m,[(b-58*s,'#bfe0f7'),(b,'#eef8ff')])
        A.fill(tf('M-20 0 Q-8 -16 4 -8 Q12 -14 22 -4 V4 H-20Z',x,b,s,at=(0,0)),'#c5e0ab','#9dc78d',rim=4,clip=m); A.soft(tf(ell(3,-34,9,4),x,b,s,at=(0,0)),'#ffffff',.9,1.5,clip=m)
        for z in ('M0 -58 V0','M-17 -26 H17'): A.line(tf(z,x,b,s,at=(0,0)),'#fffaf2',2.4)
        A.line(p,'#c9b6d6',6.500*s**.5); A.line(p,'#fffaf5',3.800*s**.5); A.line(tf('M-22 1 H22',x,b,s,at=(0,0)),'#c9b6d6',7*s**.5); A.line(tf('M-21 0 H21',x,b,s,at=(0,0)),'#fffaf5',4*s**.5)
    if WIDE: arch(W*.16,1.02); arch(W*.84,1.02)
    else: arch(W*.16,1); arch(W*.84,1)
    fy=HZ+14*K; m=A.mask([(np.array([[-5,fy],[W+5,fy],[W+5,H+5],[-5,H+5]],float),True)]); grad(A,m,[(fy,'#efe2d6'),(H,'#e0cdbd')],.06)
    vy=fy-(60 if WIDE else 220); ys=[fy]; st=(9 if WIDE else 20)
    while ys[-1]<H+20: ys.append(ys[-1]+st); st*=1.32
    n=9
    for r in range(len(ys)-1):
        for i in range(-n,n):
            if (i+r)%2: continue
            xs=lambda j,yv: W/2+j*(W/7)*((yv-vy)/(H-vy))
            A.put(A.mask([(np.array([[xs(i,ys[r]),ys[r]],[xs(i+1,ys[r]),ys[r]],[xs(i+1,ys[r+1]),ys[r+1]],[xs(i,ys[r+1]),ys[r+1]]]),True)])*.55,hx('#fbf5ee'))
    g=lambda yv,w:w*((yv-vy)/(H-vy)); p=[(np.array([[W/2-g(fy,W*.3),fy],[W/2+g(fy,W*.3),fy],[W/2+g(H+5,W*.3),H+5],[W/2-g(H+5,W*.3),H+5]]),True)]; m=A.mask(p); grad(A,m,[(fy,'#f0a7a3'),(H,'#e48f90')],.09)
    for s in (-1,1): A.line(f'M{W/2+s*g(fy,W*.265)} {fy} L{W/2+s*g(H+5,W*.265)} {H+5}','#fbe2a6',2.6 if WIDE else 4)
    A.line(f'M-5 {fy} H{W+5}','#c9b0a4',3); A.line(f'M-5 {fy-5*K} H{W+5}','#fffaf5',4*K); A.line(f'M-5 {fy-9*K} H{W+5}','#d9c6d8',1.6)
    A.put(np.clip((40-XX)/70,0,1)*.12+np.clip((XX-W+40)/70,0,1)*.12,hx('#a07fb0')); save(A,'castle')
def valley():
    """恐龍谷: a green valley with a small sleepy volcano, big old leaves and a nest of straw."""
    A=Art(); sky(A,'#c6e6f2','#ddf0ee','#fbf4dd')
    for a in ((74,44,.85),(196,30,.6)) if WIDE else ((92,300,1.15),(200,120,.9)): cloud(A,*a)
    hills(A,[(-26,10,1.2,.9,'#cfe5d6','#b9d8bd')])
    # the volcano far off, right of the middle, with a soft puff over it
    x,b,k=W*(.72 if WIDE else .7),HZ+10*K,K
    A.fill(tf('M-74 0 Q-34 -22 -17 -62 Q0 -69 17 -62 Q34 -22 74 0Z',x,b,k,at=(0,0)),'#c9a690','#a98270','#e6cdb6',rim=13)
    m=A.mask(tf('M-74 0 Q-34 -22 -17 -62 Q0 -69 17 -62 Q34 -22 74 0Z',x,b,k,at=(0,0)))
    A.fill(tf('M-19 -66 H19 L24 -48 Q17 -38 12 -50 Q8 -30 2 -46 Q-4 -36 -8 -50 Q-14 -40 -24 -48Z',x,b,k,at=(0,0)),'#f8b183','#e98d6c','#fcd9a0',rim=5,clip=m)
    A.fill(tf(ell(0,-62.5,16.5,4.6),x,b,k,at=(0,0)),'#f39a72','#dd7a5e','#fbd08c',rim=3)
    for px,py,r,o in ((2,-76,9,.95),(11,-88,12,.9),(-3,-97,10,.8),(9,-108,8,.6)): blob(A,[(x+px*k,b+py*k,r*k,r*.85*k)],'#fffaf2','#e7dcd8',r=4*k,op=o)
    hills(A,[(-4,8,1.6,2.4,'#bfdfae','#a5cf92')])
    # tall palms of long ago at both sides
    def palm(x,y,s,sx=1):
        A.line(tf('M0 0 Q5 -22 1 -46',x,y,s,at=(0,0),sx=sx),'#b9987a',5.5*s**.8); 
        for z in (-9,-18,-27,-36): A.line(tf(f'M-1 {z} q3 2.5 6 0',x,y,s,at=(0,0),sx=sx),'#9d7f63',1.2,op=.7)
        for a,l in ((-104,30),(-66,34),(-30,30),(8,28),(42,33),(82,33),(112,27)):
            q=tf(f'M0 0 Q{l*.12} {-l*.62} 0 {-l}',x+1*s*sx,y-46*s,s,a,at=(0,0)); A.line(q,'#8dbf83',7.5*s**.8,taper=True); A.line(q,'#b4d99c',3.2*s**.8,taper=True,op=.8)
    for x,s,sx in ((.055,1.12,1),(.165,.78,1),(.95,1.02,-1)): palm(x*W,HZ+13*K,s*K,sx)
    land(A,HZ+10*K,4*K,1.3,.4,'#c6e0a0','#a2cb86','#eaf4d0')
    q=1 if WIDE else 1.7
    # three footprints lead into the valley
    for x,y,s,r in ((.33,.3,.62,18),(.4,.52,.86,4),(.3,.8,1.1,14)):
        x*=W; y=HZ+GD*y
        for e in ((0,0,7,5.4,0),(-6.5,-6.4,2.5,3.6,-24),(0,-8.6,2.6,3.9,0),(6.5,-6.4,2.5,3.6,24)): A.put(A.blur(A.mask(tf(ell(e[0],e[1],e[2],e[3],e[4]),x,y,s*q,r,at=(0,0))),.5)*.5,hx('#86b06d'))
    for i in range(24 if WIDE else 46): 
        x=u(0,W*.3) if i%2 else u(W*.7,W); tuft(A,x,HZ+GD*(.2+.75*R.random()),u(5,8)*(1 if WIDE else 1.5),3,'#8dbd76','#cfe8b0')
    # big leaves in the corners
    def leaf(x,y,s,a,c,d):
        p=tf('M0 0 C-15 -13 -15 -35 0 -52 C15 -35 15 -13 0 0Z',x,y,s,a,at=(0,0)); A.shape(p,c,d,mix(c,'#ffffff',.4),ink=mix(d,'#4c6b45',.35),w=1.2,rim=5*s)
        A.line(tf('M0 -2 V-46',x,y,s,a,at=(0,0)),mix(d,'#ffffff',.15),1.3*s**.5,op=.8)
        for z in (-14,-24,-34): A.line(tf(f'M0 {z} l-8 -7 M0 {z} l8 -7',x,y,s,a,at=(0,0)),mix(d,'#ffffff',.15),.9*s**.5,op=.7)
    for bx,z in ((W*.02,1),(W*.98,-1)):
        for a,l,c,d in ((68,.8,'#9fcf8d','#77ad6c'),(38,1,'#b2da98','#86bb78'),(8,.92,'#a5d391','#7cb271')): leaf(bx,H+3,l*q*(1 if WIDE else .95),a*z,c,d)
    pebbles(A,8,HZ+GD*.4,'#d8cdbd','#b3a48f','#f2ebdf'); save(A,'valley')
def market():
    """夜市: a street at dusk, strings of lamps and red lanterns, small stalls with light in them on both sides."""
    A=Art(); sky(A,'#4a4680','#7d6199','#d98f9b','#ffd9a8')
    for x,y,a,b,c in ((.3,.55,.45,.13,'#f3a9a4'),(.78,.4,.4,.11,'#a779ab')): A.soft(ell(x*W,TOP+(HZ-TOP)*y,a*W,b*(HZ-TOP)*1.5,-8),c,.35,14,clip=full)
    # the town far off, some windows lit
    b=HZ+12*K; hs=((-.02,.1,52),(.075,.09,38),(.16,.11,60),(.265,.08,34),(.34,.1,44),(.435,.07,28),(.5,.09,36),(.585,.1,50),(.68,.08,34),(.755,.11,62),(.86,.08,42),(.935,.1,56))
    for i,(x,w,h) in enumerate(hs):
        x*=W; w*=W; h*=K*(1 if WIDE else 1.25); c=('#8f6f9c','#a07aa0','#86699a')[i%3]
        A.fill([(np.array([[x,b],[x,b-h],[x+w,b-h],[x+w,b]],float),True)],c,mix(c,'#5a4a80',.4),mix(c,'#ffd9b0',.35),rim=8)
        for r in range(int(h/(11*K))):
            for q in range(2 if WIDE else 2):
                if R.random()<.62: xx=x+w*(.24+.36*q); yy=b-h+(5+11*r)*K; A.put(A.mask([(np.array([[xx,yy],[xx+w*.17,yy],[xx+w*.17,yy+5*K],[xx,yy+5*K]],float),True)])*.85,hx('#ffe3a0'))
    # stalls: striped roof, warm inside, a counter
    def stall(x,s,c,d,sx=1):
        t=lambda p: tf(p,x,b+5*K,s*K,at=(0,0),sx=sx)
        A.put(np.clip(1-np.hypot((XX-x)/(56*s*K),(YY-(b-20*s*K))/(44*s*K)),0,1)**1.4*.75,hx('#ffe2a0'))
        for z in (-27,27): A.line(t(f'M{z} 0 V-40'),'#a87a68',2.600*s)
        A.fill(t('M-27 -2 V-38 H27 V-2Z'),'#fff0bf','#f6c27e','#fffbe6',rim=8)
        for z,g in ((-17,'#f7a99c'),(-6,'#a9d9c4'),(5,'#f9d27e'),(16,'#b7c8f0')): A.fill(t(ell(z,-15,4.500,4)),g,mix(g,'#9a5a5a',.3),rim=2)
        A.fill(t('M-30 -13 H30 V2 H-30Z'),'#e6b391','#c08a72','#f8d6b6',rim=5)
        for z in (-20,-6,8): A.line(t(f'M{z} -11 V1'),'#c99a80',1.2,op=.6)
        A.fill(t('M-26 -54 H26 L36 -34 H-36Z'),'#fff6e8','#ecd0bc',rim=5)
        for i in range(0,6,2): A.fill(t(f'M{-26+i*8.67} -54 H{-26+(i+1)*8.67} L{-36+(i+1)*12} -34 H{-36+i*12}Z'),c,d,rim=4)
        for i in range(6): A.fill(t(ell(-30+i*12,-34,6,4.6)),c if i%2==0 else '#fff6e8',d if i%2==0 else '#ecd0bc',rim=2)
    if WIDE: rows=((.3,.8,'#a6d8c6','#74b29c',1),(.7,.8,'#fbd282','#e2a852',1),(.115,1.28,'#f79c92','#db6d68',1),(.885,1.28,'#b9b4ec','#8f88cc',1))
    else: rows=((.36,.72,'#a6d8c6','#74b29c',1),(.66,.72,'#fbd282','#e2a852',1),(.12,1.15,'#f79c92','#db6d68',1),(.9,1.15,'#b9b4ec','#8f88cc',1))
    for r in rows: stall(r[0]*W,*r[1:])
    # the street, light on it
    land(A,HZ+14*K,1.2*K,1.1,.4,'#f0c9a4','#c99c9a','#ffe6bf',soft=.6)
    A.soft(ell(W/2,HZ+GD*(.34 if WIDE else .3),W*.42,GD*(.24 if WIDE else .2)),'#ffe9c0',.75,16,clip=full)
    vy=HZ-(26 if WIDE else 60); st=(8 if WIDE else 15); ys=[HZ+15*K]
    while ys[-1]<H+20: ys.append(ys[-1]+st); st*=1.34
    for y in ys[1:]: A.line(f'M-5 {y} Q{W/2} {y-2} {W+5} {y}','#b58a8c',1.100 if WIDE else 1.500,op=.42)
    for r in range(len(ys)-1):
        for j in range(-9,10):
            z=(j+.5*(r%2))*W/7; g=lambda yv:W/2+z*(yv-vy)/(H-vy)*1.35; A.line(f'M{g(ys[r])} {ys[r]} L{g(ys[r+1])} {ys[r+1]}','#b58a8c',1.100 if WIDE else 1.500,op=.36)
            if R.random()<.12: A.put(A.mask([(np.array([[g(ys[r]),ys[r]],[g(ys[r])+W/7*(ys[r]-vy)/(H-vy)*1.35,ys[r]],[g(ys[r+1])+W/7*(ys[r+1]-vy)/(H-vy)*1.35,ys[r+1]],[g(ys[r+1]),ys[r+1]]],float),True)])*.3,hx('#ffe4c8' if j%2 else '#c79aa6'))
    # strings with lamps and red lanterns
    def light(x,y,r,c,op=.6): A.put(np.clip(1-np.hypot(XX-x,YY-y)/r,0,1)**1.6*op,hx(c))
    def lantern(x,y,s):
        light(x,y,30*s,'#ffcf86',.7); A.line(f'M{x} {y-19*s} V{y-10*s}','#8a5a4c',1.2*s**.5)
        A.fill(ell(x,y,11.500*s,10*s),'#ff9078','#d9524c','#ffd9a0',rim=5*s,hi=(.5,.5),hk=.9)
        for z in (-6,0,6): A.line(f'M{x+z*.4*s} {y-9.500*s} Q{x+z*1.4*s} {y} {x+z*.4*s} {y+9.500*s}','#c2483f',.9*s**.5,op=.6)
        for yy in (-11,8.500): A.fill([(np.array([[x-5*s,y+yy*s],[x+5*s,y+yy*s],[x+5*s,y+(yy+2.800)*s],[x-5*s,y+(yy+2.800)*s]]),True)],'#ffd77c','#d99c3e',rim=1)
        A.line(f'M{x} {y+11*s} V{y+18*s}','#d9524c',1.900*s**.6)
    def string(y0,y1,sag,n,big,s):
        q=[(t,y0+(y1-y0)*t+sag*4*t*(1-t)) for t in np.linspace(-.03,1.03,60)]; A.line([(np.array([[t*W,y] for t,y in q]),False)],'#6b5078',1.400*s**.5)
        for i in range(n):
            t=(i+.5)/n; y=y0+(y1-y0)*t+sag*4*t*(1-t)
            if i in big: lantern(t*W,y+19*s,s)
            else: light(t*W,y+4*s,11*s,'#ffe9a8',.8); c=['#ffe08a','#ffb9a8','#bfe6d2','#ffe08a','#cfc6ff'][i%5]; A.fill(ell(t*W,y+4*s,3.200*s,3.900*s),c,mix(c,'#c97a5a',.3),'#ffffff',rim=1.500*s)
    if WIDE: string(14,6,20,13,(1,4,8,11),1.05)
    else: string(TOP+62,TOP+40,46,11,(1,4,6,9),1.75); string(TOP-30,TOP+4,40,9,(2,6),1.5)
    save(A,'market')
def hatch():
    A=Art(); grad(A,full,[(0,'#fbe6c8'),(TOP,'#fdebd0'),(HZ+20,'#fbe0bb')],.06); pw=36*K
    for i in range(int(W/pw)+2):
        x=i*pw-8; A.line(f'M{x} -5 V{HZ+20*K}','#e9c596',1.800,op=.8)
        for j in range(3): y=u(TOP,HZ); A.line(f'M{x+u(6,pw-8)} {y} q{u(-3,3)} {12*K} 0 {24*K}','#ecca9d',1.200,taper=True,op=.7)
    A.soft(ell(W*.5,HZ-20*K,W*.36,(HZ-TOP)*.55),'#fff8e6',.75,16,clip=full)
    fy=HZ+16*K; m=A.mask([(np.array([[-5,fy],[W+5,fy],[W+5,H+5],[-5,H+5]],float),True)]); grad(A,m,[(fy,'#f0cf9f'),(H,'#ebc58f')],.08); A.line(f'M-5 {fy} H{W+5}','#c99b69',3)
    q=1 if WIDE else 1.5
    for i in range(230 if WIDE else 420): # straw on the floor
        t=R.random(); x=u(-10,W+10); y=fy+3*K+(H-fy)*t; l=u(9,20)*q*(.6+.6*t); a=u(-28,28); A.line(tf(f'M{-l/2} 0 Q0 {u(-3,3)} {l/2} 0',x,y,1,a,at=(0,0)),['#f8e2a8','#f2d48c','#fbecc2','#e8c47a'][i%4],1.7*q**.7,op=.8)
    def bale(x,y,s):
        A.shape(tf('M-26 0 V-24 Q-26 -28 -22 -28 H22 Q26 -28 26 -24 V0 Q0 3 -26 0Z',x,y,s,at=(0,0)),'#f5d990','#dcb35f','#fcedbd',ink='#c79d55',w=1.3,rim=6)
        for i in range(16): z=u(-23,18); A.line(tf(f'M{z} {u(-25,-3)} q4 -1 8 0',x,y,s,at=(0,0)),'#dfb869',1.200,op=.8)
        for z in (-10,10): A.line(tf(f'M{z} -28 V1',x,y,s,at=(0,0)),'#e8a08c',2.200*s**.5)
    bale(W*.075,HZ+GD*(.34 if WIDE else .2),1.05*K); bale(W*.93,HZ+GD*(.36 if WIDE else .21),1.1*K); bale(W*.95,HZ+GD*(.36 if WIDE else .21)-28*K,.8*K); save(A,'hatch')
def room():
    A=Art()   # over the wallpaper (css): soft light, a low wall panel and the floor; the wall stays open
    A.put(np.clip(1-np.hypot((XX-W*.75)/(W*.48),(YY-TOP-(HZ-TOP)*.45)/((HZ-TOP)*1.1)),0,1)*.6,hx('#fffaf0'))
    A.put(np.clip((60-XX)/90,0,1)*.13,hx('#d59c80'))
    y0=HZ+16*K; y1=y0+38*K; box=lambda a,b:[(np.array([[-5,a],[W+5,a],[W+5,b],[-5,b]],float),True)]
    grad(A,A.mask(box(y0,y1))*.95,[(y0,'#fffaf3'),(y1,'#fbecdf')],.05); n=12 if WIDE else 8; pw=(W+4)/n
    for i in range(n):
        x=i*pw+5*K-4; p=[(np.array([[x,y0+9*K],[x+pw*.74,y0+9*K],[x+pw*.74,y1-8*K],[x,y1-8*K]],float),True)]; A.line(p,'#ecd5c3',1.3*K); A.soft(tf(p,dy=1.2),'#ffffff',.35,1)
    A.line(f'M-5 {y0} H{W+5}','#e8cdb8',2.6*K); A.line(f'M-5 {y0+3*K} H{W+5}','#ffffff',1.5*K); A.line(f'M-5 {y1-2} H{W+5}','#e3c3a8',3*K)
    grad(A,A.mask(box(y1,H+5)),[(y1,'#edc89c'),(y1+30*K,'#f3d4ab'),(H,'#eec795')],.1)
    ys=[y1]; st=11 if WIDE else 21
    while ys[-1]<H: ys.append(ys[-1]+st); st*=1.32
    for i,(a,b) in enumerate(zip(ys,ys[1:])):
        if i: A.line(f'M-5 {a} H{W+5}','#dcb183',1.5*K,op=.7)
        for j in range(5): 
            x=(30,80,10,60,38,90,20)[i%7]+j*W*.24; f=lambda y:W/2+(x-W/2)*(1+.5*(y-y1)/(H-y1)); A.line(f'M{f(a)} {a} L{f(b)} {b}','#dcb183',1.3*K,op=.65)
    for i in range(34 if WIDE else 90): x=u(0,W-20); y=u(y1+4,H-4); w=u(12,42)*K; A.line(f'M{x} {y} q{w/2} {u(-1.5,1.5)} {w} 0','#e0b688',1.1*K,taper=True,op=.45)
    d=(H-y1)*(1 if WIDE else .55); A.soft(f'M{W*.57} {y1+4} L{W*.755} {y1+4} L{W*.68} {y1+d*.86} L{W*.43} {y1+d*.86}Z','#fff6d8',.6,3,clip=full)
    im=A.im(SZ); im.save(f'{OUT}/room-{MODE}.webp',quality=82 if WIDE else 78,method=6); print('room',MODE,os.path.getsize(f'{OUT}/room-{MODE}.webp')//1024,'KB')
F=dict(room=room,yard=yard,beach=beach,forest=forest,snow=snow,sea=sea,space=space,candy=candy,fair=fair,castle=castle,valley=valley,market=market,hatch=hatch)
def prop(A,k):
    if k=='basket':
        # basket of wool, left; plant right
        A.soft(ell(48,240,38,7),'#9c6a3c',.3,3)
        for x,y,c,d,rr in ((36,205,'#f7c4c9','#e39aa5',14),(58,203,'#c8e2f2','#98c2dc',13),(47,196,'#fbe3a6','#e7bf6b',12)):
            A.shape(ell(x,y,rr),c,d,ink=mix(d,'#8a5a4a',.3),w=1.1,rim=4)
            for k in (-6,-2,2,6): A.line(f'M{x-rr*.7} {y+k} Q{x} {y+k-6} {x+rr*.7} {y+k}',mix(d,'#ffffff',.2),1,op=.7)
        A.shape('M16 210 H80 L73 240 Q48 245 23 240Z','#e6c394','#c3986a',ink='#b48a60',w=1.4,rim=6)
        for k in range(4): A.line(f'M{18+k*1.6} {217+k*6.500} Q48 {221+k*6.500} {78-k*1.6} {217+k*6.500}','#cba574',1.300,op=.8)
        A.line('M14 210 H82','#d9b482',5); A.line('M14 209 H82','#f3dab4',1.800)
    else:
        px=402; A.soft(ell(px,242,24,5),'#9c6a3c',.3,3)
        for a,l in ((-50,46),(-26,62),(0,70),(24,62),(48,46)): A.shape(tf(f'M{px} 214 C{px-11} {214-l*.5} {px-7} {214-l*.9} {px} {214-l} C{px+7} {214-l*.9} {px+11} {214-l*.5} {px} 214Z',rot=a*.8,at=(px,216)),'#b9d9a0','#8dbb7c','#e0f0c8',ink='#86ab74',w=1.200,rim=4); A.line(tf(f'M{px} 214 V{214-l*.85}',rot=a*.8,at=(px,216)),'#93bb80',.9,op=.7)
        A.shape(f'M{px-18} 212 H{px+18} L{px+13} 242 Q{px} 246 {px-13} 242Z','#f7b8a6','#e08f7b',ink='#c97f6c',w=1.300,rim=6); A.line(f'M{px-20} 213 H{px+20}','#fbd0c2',5)

# The parts that move or stand on their own: foam, clouds, the window, the basket and the plant.
def parts():
    # moving parts: foam lines and clouds
    for k,(y,amp,op) in enumerate(((172,3.500,.95),(158,2,.55))):
        B=Art(); x=np.linspace(0,440,221); yy=y+amp*np.sin(x/440*2*math.pi*(2+k)+k)+amp*.45*np.sin(x/440*2*math.pi*(5+k))
        up=np.stack([x,yy],1); th=(3.2 if k==0 else 1.6)*(1+.5*np.sin(x/440*2*math.pi*7)); lo=np.stack([x,yy+th+1.200],1)[::-1]
        B.put(B.blur(B.mask([(np.vstack([up,lo]),True)]),.5)*op,'#ffffff')
        im=B.im(SZ); y0,y1=im.getbbox()[1],im.getbbox()[3]; im.crop((0,y0,1100,y1)).save(f'{OUT}/foam{k}.webp',quality=86)
    for name,x,s in (('cloud1',95,1),('cloud2',330,.7)):
        A=Art(); cloud(A,x,40,s); im=A.im(SZ); im.crop(im.getbbox()).save(f'{OUT}/{name}.webp',quality=86)
    # window with a view (own canvas part): sky, hills, tree
    B=Art(); wp=[(np.array([[268,18],[378,18],[378,104],[268,104]],float),True)]; m=B.mask(wp); grad(B,m,[(18,'#bfe0f7'),(80,'#eef8ff')])
    B.fill('M260 88 Q296 66 330 84 Q356 70 390 86 V110 H260Z','#c5e0ab','#9dc78d','#e6f3cf',rim=5,clip=m); B.fill('M260 98 Q310 84 390 100 V110 H260Z','#aed394','#8dbd7c',rim=4,clip=m)
    B.line('M352 92 V74','#b08d6e',3,clip=m); B.fill(ell(352,66,14,13),'#a5cf8e','#7fb574','#d3ebb8',rim=5,clip=m)
    B.soft(ell(296,38,15,6),'#ffffff',.9,2,clip=m); B.soft(ell(306,33,9,7),'#ffffff',.9,2,clip=m)
    for p in ('M323 18 V104','M268 60 H378'): B.line(p,'#ead2ba',4.500); B.line(p,'#fffaf2',2.500)
    B.line(wp,'#dcc0a4',7); B.line(wp,'#fffaf2',4.500); B.line('M260 107 H386','#dcc0a4',8); B.line('M261 105.500 H385','#fffaf2',4)
    im=B.im(SZ); im.crop(im.getbbox()).save(f'{OUT}/window.webp',quality=86)
    for k in ('basket','plant'):
        A=Art(); prop(A,k); im=A.im(SZ); im.crop(im.getbbox()).save(f'{OUT}/{k}.webp',quality=86,method=6)
if __name__=='__main__':
    if MODE=='parts': parts()
    else:
        for n in sys.argv[2:] or F: R=np.random.default_rng(11); F[n]()
