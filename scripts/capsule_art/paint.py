"""A small painter for picture-book drawings (numpy and Pillow): soft shaded edges and an uneven line.
PS = pixels for each unit, PW and PH = the size in units (environment)."""
import re, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
import os
S=int(os.environ.get('PS',5)); UW=int(os.environ.get('PW',256)); UH=int(os.environ.get('PH',256)); NW=UW*S; NH=UH*S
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
