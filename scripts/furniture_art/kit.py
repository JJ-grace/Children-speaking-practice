"""The furniture of the pets' places (js/furniture-art.js): img/furniture/<name>.webp, in the soft style of the pets.

One file for each group of places. Developer computer only, needs numpy and Pillow:
  python3 scripts/furniture_art/candy.py            all of its pieces
  python3 scripts/furniture_art/candy.py cake lolli only these
A drawing function has the name of the piece and draws in the units of its size there; keep the size, since the
stylesheet places the piece by it. This file holds the colours (body, shade, light, line) and small helpers.
"""
from paint import *
import paint as fpaint
PK=('#f8bccb','#dd8da5','#fff0f3','#ab6a7c'); CR=('#fef3e1','#e6cda6','#fffdf7','#ab8763'); BI=('#ecc798','#c4925f','#fbe6c6','#946a45'); MT=('#c4e8d3','#8ec4a8','#edfaf1','#61917a')
RD=('#f08a83','#cb5a58','#fcc4bd','#a24c4a'); BL=('#c2dcf5','#90b4dd','#eef7ff','#6484ae'); LI=('#d9caf4','#aa97d8','#f3ecff','#7d6ba8'); YE=('#fbdf97','#e3b45c','#fff5d3','#a98040'); WH=('#fffdf9','#e9d9d6','#ffffff','#b89a92'); OR=('#fbc794','#e2975a','#ffe9d2','#a86a3c')
def sh(A,p,c,rim=5,w=.85,**k): return A.shape(p,c[0],c[1],c[2],ink=c[3],rim=rim,w=w,**k)
def fl(A,p,c,rim=4,**k): return A.fill(p,c[0],c[1],c[2],rim=rim,**k)
def gleam(A,p,w=1.6,op=.75,clip=None): A.line(p,'#ffffff',w,taper=True,op=op,clip=clip)
def rr(x,y,w,h,r): return f'M{x+r} {y} H{x+w-r} Q{x+w} {y} {x+w} {y+r} V{y+h-r} Q{x+w} {y+h} {x+w-r} {y+h} H{x+r} Q{x} {y+h} {x} {y+h-r} V{y+r} Q{x} {y} {x+r} {y}Z'
def ground(A,cx,y,rx,ry=2.4,op=.3): A.put(A.blur(A.mask(ell(cx,y,rx,ry)),1.1)*op,hx('#6b5a6e'))
def berry(A,x,y,s=1,c=RD):
    sh(A,ell(x,y,4.3*s,4.5*s),c,2.4*s,.7); A.put(A.blur(A.mask(ell(x-1.4*s,y-1.7*s,1*s,.8*s,-30)),.15)*.8,'#ffffff')
def strawb(A,x,y,s=1):
    sh(A,tf('M0 5.4 C-5 2.5 -6 -3 -2.8 -4.3 C-1.500 -4.8 1.500 -4.8 2.8 -4.3 C6 -3 5 2.5 0 5.4Z',x,y,s,at=(0,0)),RD,2.6*s,.7)
    for a,b in ((-2,-1),(1.8,-1.2),(0,1.5)): A.put(A.mask(ell(x+a*s,y+b*s,.45*s,.65*s)),'#ffe9a8')
    fl(A,tf('M-3.4 -4.2 Q-1.5 -6.6 0 -5 Q1.5 -6.6 3.4 -4.2 Q1.500 -2.6 0 -3.4 Q-1.500 -2.6 -3.4 -4.2Z',x,y,s,at=(0,0)),('#a9d694','#6fa95e','#d8efbc'),1.2)
def drip(x0,x1,y,h,n,r,up=3):
    """icing: flat rounded top, n round drops of changing length"""
    w=(x1-x0)/n; L=[.7,1,.6,.95,.55,.9,.75,1,.6]; d=f'M{x0} {y+up} Q{x0} {y} {x0+up} {y} H{x1-up} Q{x1} {y} {x1} {y+up} V{y+h*.5}'
    x=x1
    for i in range(n):
        b=y+h*(.55+.45*L[i%9]); d+=f' C{x} {b+h*.18} {x-w} {b+h*.18} {x-w} {y+h*.5}'; x-=w
    return d+'Z'
SPR=['#f39bb0','#8fc9ea','#fbd27c','#b9a4e6','#94d0ae']
def sprinkle(A,pts,l=2.6,w=1.1):
    for i,(x,y,a) in enumerate(pts):
        r=math.radians(a); A.line(f'M{x-l/2*math.cos(r)} {y-l/2*math.sin(r)} L{x+l/2*math.cos(r)} {y+l/2*math.sin(r)}',SPR[i%5],w)
def balloon1(A,x,y,rx,ry,c):
    sh(A,tf('M-1.8 2.8 L0 -.4 L1.8 2.8 Q0 3.6 -1.8 2.8Z',x,y+ry,1,at=(0,0)),c,1,.7)
    sh(A,f'M{x} {y-ry} C{x+rx*1.18} {y-ry} {x+rx*1.2} {y+ry*.35} {x} {y+ry} C{x-rx*1.2} {y+ry*.35} {x-rx*1.18} {y-ry} {x} {y-ry}Z',c,6)
    A.put(A.blur(A.mask(ell(x-rx*.4,y-ry*.45,rx*.17,ry*.24,28)),.5)*.85,'#ffffff')
GR=('#b5dba0','#7fb573','#dcf0c8','#5f8a55'); DG=('#9ccb98','#68a274','#cbe6c2','#4f7d5b'); GY=('#d3dae6','#9ba8bd','#f3f6fb','#707d94'); WD=('#e6bd92','#b98a5c','#f6dfc0','#8a6444'); TR=('#cfa27a','#9d7350','#e8cbaa','#75543a')
GO=('#f8d78c','#d9a54c','#fff1c6','#a17a38'); SA=('#f4deb0','#d5b277','#fdf3d6','#a5834f'); ST=('#d8cdc4','#aa9b90','#f1ebe5','#83746a'); DK=('#6d5a55','#4d3e3b','#93807a','#463734'); SK=('#cfe9f8','#93c0de','#f1faff','#6b95b3')
def tube(pts,n=160):
    pts=np.array(pts,float); q=np.vstack([2*pts[0]-pts[1],pts,2*pts[-1]-pts[-2]]); out=[]
    for i in range(1,len(q)-2):
        t=np.linspace(0,1,max(4,n//(len(pts)-1)),endpoint=False)[:,None]; a,b,c,d=q[i-1:i+3]; out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t**2+(-a+3*b-3*c+d)*t**3))
    x=np.vstack(out+[pts[-1:]]); g=np.gradient(x,axis=0); g/=np.maximum(np.hypot(*g.T)[:,None],1e-6); return x,np.stack([-g[:,1],g[:,0]],1)
def limb(pts,w0,w1=None,cap=True):
    """a smooth tube through points, round at both ends"""
    x,nn=tube(pts); w=np.linspace(w0,w0 if w1 is None else w1,len(x))[:,None]; a=x+nn*w; b=(x-nn*w)[::-1]
    def arc(c,p,r):
        t0=math.atan2(*(p-c)[::-1]); t=t0-np.linspace(0,math.pi,14)[1:-1]; return np.stack([c[0]+r*np.cos(t),c[1]+r*np.sin(t)],1)
    parts=[a]+([arc(x[-1],a[-1],float(w[-1,0]))] if cap else [])+[b]+([arc(x[0],b[-1],float(w[0,0]))] if cap else []); return [(np.vstack(parts),True)]
def poly(*p): return [(np.array(p,float),True)]
def soften(p,r=2,n=5):
    """round the corners of a polygon"""
    p=np.array(p,float); out=[]
    for i in range(len(p)):
        a,b,c=p[i-1],p[i],p[(i+1)%len(p)]; u=a-b; v=c-b; ru=min(r,np.hypot(*u)/2.1); rv=min(r,np.hypot(*v)/2.1); s=b+u/np.hypot(*u)*ru; e=b+v/np.hypot(*v)*rv
        for t in np.linspace(0,1,n): out.append((1-t)**2*s+2*(1-t)*t*b+t*t*e)
    return [(np.array(out),True)]
def star(x,y,r,k=.5,rot=0,rd=None):
    p=[(x+(r if i%2==0 else r*k)*math.sin(i*math.pi/5+rot),y-(r if i%2==0 else r*k)*math.cos(i*math.pi/5+rot)) for i in range(10)]; return soften(p,rd or r*.22)
def heart(x,y,s=1): return tf('M0 4 C-7 -1 -5 -6.5 0 -3 C5 -6.5 7 -1 0 4Z',x,y,s,at=(0,0))
def grain(A,m,lines,c=WD,w=.7,op=.6):
    for l in lines: A.line(l,c[1],w,taper=True,op=op,clip=m)
def spot(A,x,y,r,op=.8,rot=-30): A.put(A.blur(A.mask(ell(x,y,r,r*.7,rot)),r*.2)*op,'#ffffff')
def face(A,x,y,gap,r=2.4,k=.3,mood='happy',ck=True,w=.9,my=None):
    """the pets' face, small: eyes gap apart, mouth under them"""
    for e in (-1,1):
        A.fill(ell(x+e*gap,y,r*.93,r*1.08),'#46322a','#2b1d18','#6a4c3d',rim=1,hi=(.5,.85),hk=.7); A.put(A.mask(ell(x+e*gap+r*.22,y-r*.42,r*.36)),'#ffffff'); A.put(A.mask(ell(x+e*gap-r*.3,y+r*.45,r*.15))*.75,'#ffffff')
        if ck: A.soft(ell(x+e*(gap+r*1.500),y+r*1.7,r*1.35,r*1.05),'#f79c8c',.6,r*.2)
    A.smile(x,y+(my or r*1.6),k,w=w)
def rays(A,x,y,r0,r1,n,c,w): 
    for i in range(n): a=i*2*math.pi/n; A.line(f'M{x+r0*math.cos(a)} {y+r0*math.sin(a)} L{x+r1*math.cos(a)} {y+r1*math.sin(a)}',c,w)
def flower(A,x,y,s,c,mid=YE,n=5,w=.6):
    for i in range(n): a=i*2*math.pi/n-math.pi/2; sh(A,ell(x+3.1*s*math.cos(a),y+3.1*s*math.sin(a),2.5*s,2.1*s,math.degrees(a)),c,1.5*s,w)
    sh(A,ell(x,y,1.9*s),mid,1.2*s,w)
def leaf(A,x,y,L,W,rot,c=GR,w=.7):
    p=tf(f'M0 0 C{-W} {-L*.3} {-W*.8} {-L*.8} 0 {-L} C{W*.8} {-L*.8} {W} {-L*.3} 0 0Z',x,y,1,rot,at=(0,0)); sh(A,p,c,W*.7,w); A.line(tf(f'M0 {-L*.1} V{-L*.8}',x,y,1,rot,at=(0,0)),c[1],w*.8,taper=True,op=.8)
def puff(A,parts,col='#ffffff',shade='#dfe6f3',ink='#b9c4d8',r=4,op=1):
    m=np.zeros_like(A.a)
    for p in parts: m=np.maximum(m,A.mask(ell(*p)))
    k=np.clip((A.blur(m,.45)-.5)*6+.5,0,1); inn=np.clip((A.blur(m,.65)-.62)*8,0,1); A.put(k*op,hx(ink)); s=np.clip(A.blur(1-np.roll(m,-int(1.6*fpaint.S),0),r)*1.4,0,1)[...,None]
    A.put(inn*op,np.clip(hx(col)+(hx(shade)-hx(col))*s+(fpaint._w*.03)[...,None],0,1))
def glow(A,x,y,r,c='#ffe9a8',op=.5): A.put(A.blur(A.mask(ell(x,y,r)),r*.45)*op,hx(c))
def flame(A,x,y,h,w):
    p=f'M{x} {y-h} C{x+w*.35} {y-h*.7} {x+w*.62} {y-h*.5} {x+w*.5} {y-h*.22} C{x+w*.42} {y-h*.02} {x+w*.2} {y} {x} {y} C{x-w*.2} {y} {x-w*.46} {y-h*.02} {x-w*.5} {y-h*.25} C{x-w*.52} {y-h*.42} {x-w*.38} {y-h*.48} {x-w*.32} {y-h*.62} C{x-w*.2} {y-h*.55} {x-w*.12} {y-h*.62} {x} {y-h}Z'
    sh(A,p,('#fbb878','#ec8a55','#ffdca6','#c9704a'),w*.22,.8); fl(A,tf(p,dy=-h*.02,s=.55,at=(x,y)),('#ffe9a0','#fbc76a','#fffbe0'),w*.12)
def draw(job):
    f,n=job; w,h=BOX[n]; canvas(w,h); A=Art()
    try: f(A)
    except Exception as e: import traceback; return n+': '+traceback.format_exc()[-300:]
    k=400/max(w,h); A.im((round(w*k),round(h*k))).save(f'{OUT}/{n}.webp',quality=86,method=6); return n
def run(g,names):
    import sys
    from multiprocessing import Pool
    with Pool(4) as p: print(p.map(draw,[(g[n.replace('-','_')],n) for n in (sys.argv[1:] or names)],chunksize=1))
import os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); OUT=os.path.join(ROOT,'img','furniture')
# every piece is drawn in the size that js/furniture-art.js gives it
BOX={n:(float(w),float(h)) for n,w,h in re.findall(r'"([\w-]+)": \[(\d+), (\d+)\]',open(os.path.join(ROOT,'js','furniture-art.js'),encoding='utf-8').read())}
