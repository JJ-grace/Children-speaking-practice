(function (root, factory) {
  const api = factory(typeof require === "function" && typeof module === "object" ? require("./silly-art.js") : root.BOBO.sillyArt);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.sillyScene = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (art) {
  // What 胡說機 (js/silly.js) shows: the play for every sentence (scene), the curtain before it, the pictures on the
  // three reels (item) and the photos. A play is made of parts, none is drawn by hand for one sentence: how it is done
  // (騎 抱 追 戴), the prank of the thing at TB seconds (恐龍 sneezes, 布丁 shakes, 章魚 sits down on the face, 臭襪子 smells)
  // and what the person loses by it, which the thing then wears. Turned round, the thing does it to the person.
  // Nobody is hurt: whoever falls gets up and laughs.
  const { INK, E, L, P, TIE, rep, e, limb, at, wool, ACC } = art;
  const AC = art.ACTORS, R = art, sk = art.skew;
  const PE=new Set(['ama','baba','bao','king']);const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ez=x=>{x=cl(x);return x*x*(3-2*x)};
  const TB=2.5; // the moment it goes wrong
  const star=(x,y,r,c='#ffd84a')=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0-1L.3-.3 1 0 .3.3 0 1-.3.3-1 0-.3-.3Z" fill="${c}" stroke="${INK}" stroke-width="${2/r}"/>`;
  const cloud=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><ellipse cx="55" cy="44" rx="50" ry="17"/><circle cx="38" cy="32" r="19"/><circle cx="68" cy="27" r="24"/></g>`;
  const puff=(x,y,r,c='#fff',op=1,st=INK)=>`<g opacity="${op}"><g fill="${c}" stroke="${st}" stroke-width="3.5"><circle cx="${x-r*.7}" cy="${y+r*.15}" r="${r*.55}"/><circle cx="${x+r*.7}" cy="${y+r*.1}" r="${r*.5}"/><circle cx="${x}" cy="${y-r*.3}" r="${r*.72}"/><circle cx="${x+r*.1}" cy="${y+r*.35}" r="${r*.6}"/></g><circle cx="${x}" cy="${y}" r="${r*.72}" fill="${c}"/></g>`;
  const mod=(a,b)=>((a%b)+b)%b;
  // the place, sliding by as they run
  function place(W,H,g,sx,stink=0){let o=`<defs><linearGradient id="sil-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#f4fbff"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sil-sky)"/>`;
   [[40,.12,.75],[230,.2,.9]].forEach(([x,y,k])=>{o+=cloud(mod(x-sx*.15,W+140)-110,H*y,k)});
   const hw=260;for(let i=-1;i<4;i++){const x=i*hw-mod(sx*.35,hw);o+=`<path d="M${x} ${g}Q${x+hw/2} ${g-86} ${x+hw} ${g}Z" fill="#cdebb0"/>`}
   for(let i=0;i<3;i++){const x=mod(i*190+30-sx*.7,570)-60;o+=at(x,g-4,P('M-10 0L-7-56H7L10 0Z','#c08f63')+wool(0,-88,38,34,10,18,stink>.5?'#c3cf8a':'#a5d98a'),0,.72)}
   o+=`<rect x="-4" y="${g-4}" width="${W+8}" height="${H-g+8}" fill="#a9dd8c"/><path d="M0 ${g-4}H${W}" stroke="${INK}" stroke-width="4"/>`;
   for(let i=0;i<5;i++){const x=mod(i*96+40-sx,480)-40,c=['#ff9db4','#fff','#ffd95f'][i%3],y=g+18+(i%2)*9;const d=stink*70;o+=at(x,y+10,L('M0 0V-12','#72b457',3.5)+at(0,-14,rep(5,j=>`<circle cx="${5*Math.cos(j*1.257)}" cy="${5*Math.sin(j*1.257)}" r="3.600" fill="${stink>.5?'#c9b48a':c}"/>`)+`<circle r="3" fill="#ffb02e"/>`),d)}
   return o}
  function curtain(W,H,open){const c='#e0655f',d='#c44d4b';const sw=22,half=W/2+4;const w=mix(half,sw,ez(open));const fold=(x0,w,f)=>{const n=6;let s=`<path d="M${x0} 0H${x0+w}V${H-6}`;for(let i=0;i<n;i++)s+=`q${-w/n/2} 9 ${-w/n} 0`;s+=`Z" fill="${c}" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/>`;for(let i=1;i<n;i++)s+=`<path d="M${x0+w*i/n} 8V${H-12}" stroke="${d}" stroke-width="${Math.max(1.5,w/40)}" stroke-linecap="round"/>`;return s};
   let o=fold(-4,w+4)+fold(W-w,w+4);const n=8;let v=`M-4-4H${W+4}V20`;for(let i=0;i<n;i++)v+=`q${-(W+8)/n/2} 24 ${-(W+8)/n} 0`;return o+`<path d="${v}Z" fill="${c}" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M-4 9H${W+4}" stroke="#ffcf4a" stroke-width="5"/>`}
  // a does v to b. t in seconds. rev: the thing does it to the person, and wears what it got
  function scene(a,v,b,t,W,H,o={}){const rev=!PE.has(a);const per=rev?b:a,thing=rev?a:b;const g=H-44;const K=o.K||Math.min(H/300*.87,W/357*.97);
   const z=rev?-9:t-TB,q=rev?0:cl((t-1.7)/.8);const burst=z>=0;const dec=cl(1-(z-1.1)/1.2);
   const enter=o.still?1:ez(t/.45);const run=(v==='ride'||v==='chase');const stopAt=burst&&!(v==='chase')?0:0;
   const sx=run?(burst&&v==='ride'&&thing!=='pud'?TB*190+40*ez(z/.6):t*190)*(1):0;const ph=run?(burst&&v==='ride'&&thing!=='pud'?TB*13:t*13):t*3;
   // ---- moods
   let pm='laugh',tm='happy',po={},to={};const shake=thing==='pud'&&!rev?Math.sin(t*26)*mix(3,17,q)*(burst?Math.max(.25,dec):1)*(q>0?1:.5):thing==='pud'?Math.sin(t*15)*5:0;
   if(rev){tm='laugh';to.acc=per;po.lost=true;pm=v==='chase'?(Math.sin(t*3)>-.2?'shock':'tears'):v==='ride'?(t%2.2<1.3?'strain':'tears'):(t%2.4<1?'shock':'tears');if(o.pm)pm=o.pm;if(per==='king'&&pm==='squint')pm='happy'}
   else{pm=v==='wear'?'smug':v==='hug'?'love':'laugh';if(v==='chase')tm=t%1.4<.8?'laugh':'smug';
    if(q>.35&&!burst)pm=v==='chase'?'laugh':'shock';
    if(burst){po.lost=true;pm=z<.9?'shock':z<1.5?'dizzy':'tears'}
    if(thing==='dino'){tm=burst?(z<.55?'sneeze':'laugh'):q>.05?'inhale':tm;to.hy=burst?(z<.5?6:0):-10*q;to.tilt=burst?(z<.5?8:0):-12*q;if(burst&&z<1.7)po.blow=1}
    if(thing==='pud'){to.skew=shake;tm=burst?'laugh':q>.05?'strain':tm;if(burst&&z<1.5)pm=z<.5?'shock':'dizzy'}
    if(thing==='oct'){tm=burst?(z<1?'smug':'laugh'):q>.05?'smug':tm;if(burst){pm=z<1?'shock':z<1.5?'dizzy':'tears';if(z>1)po.marks=true}}
    if(thing==='sock'){tm=burst?'laugh':q>.05?'strain':tm;if(q>.3)po.green=burst?.75*cl((2.1-z)/.8):q*.6;if(burst)pm=z<.45?'sick':z<1.5?'dizzy':'tears'}
    const tl=thing==='oct'?1.25:.62;if(z>tl)to.acc=per}
   if(thing==='pud'&&rev)to.skew=shake;
   to.p=ph;po.p=ph;if(run&&!rev||rev&&v==='chase')to.run=1;
   const Pk=AC[per].k,Tk=AC[thing].k;const flat=thing==='sock'&&burst;const fall=flat?ez((z-.45)/.35)*(1-ez((z-1.45)/.35)):0;
   const A=AC[a],B=AC[b],ao=rev?to:po,bo=rev?po:to;ao.mood=rev?tm:pm;bo.mood=rev?pm:tm;
   let out='',pp=[0,0],tp=[0,0];const bob=run?Math.abs(Math.sin(ph))*9:0;const cx=W*(v==='ride'?.5:.53);
   const inX=(1-enter)*-W*.7;const sh=(y)=>rev?0:0;
   if(v==='ride'){const bk=(rev?.98*(b==='bao'?1.1:1):(b==='oct'||b==='pud'?1.12:1))*K*(rev?B.k:Tk),ak=(rev?.62:.8)*K*A.k*(rev&&a==='oct'?1.15:1);const m=B.mount(bo);const shx=!rev&&thing==='dino'&&burst?-34*K*Math.sin(cl(z/.7)*Math.PI):0;
    const kick=rev?0:run?Math.sin(ph)*5:0;const x=cx+inX+(rev?-8:b==='dino'?-14:b==='sock'?-4:6)*K;const by=g+8-bob*K;const jig=thing==='pud'&&!rev?(-m.seat[1])*Math.tan(-(to.skew||0)*Math.PI/180)*bk:0;
    out+=at(x,by,m.all,0,bk,-bk);const sxp=x-m.seat[0]*bk+jig+shx,syp=by+m.seat[1]*bk+(rev?4:22)*K-(run?Math.abs(Math.sin(ph+.6))*7*K:0)-(thing==='pud'&&!rev&&burst?24*K*Math.abs(Math.sin(t*9))*Math.max(.15,dec):0);
    const wave=Math.sin(t*9)*12;Object.assign(ao,rev?{hL:[-62,-112+wave*.6],hR:[62,-112-wave*.6],fL:[-34,-6],fR:[34,-6]}:{hL:[-46,-58],hR:[54,-122+wave],fL:[-42,-8],fR:[42,-8]});
    if(!rev&&q>.3&&!flat){ao.hL=[-62,-118+wave];ao.hR=[62,-118-wave]}
    const rr=shx?-26*Math.sin(cl(z/.7)*Math.PI):Math.sin(ph)*4+(thing==='pud'&&!rev?-(to.skew||0)*.9:0)-fall*86;
    out+=at(sxp+fall*52*K,syp-fall*26*K,A.stand(ao).all,rr,ak);
    pp=[sxp,syp-134*ak];tp=rev?[sxp,syp-118*ak]:[x+(thing==='dino'?88:thing==='sock'?53:0)*bk,by-(thing==='dino'?80:thing==='sock'?94:60)*bk]}
   if(v==='chase'){const ak=.84*K*A.k*(a==='bao'?1.12:1)*(a==='oct'||a==='pud'?1.1:1),bk=.84*K*B.k*(b==='bao'?1.12:1)*(b==='oct'||b==='pud'?1.1:1);const s=Math.sin(ph),c=Math.cos(ph);
    const back=!rev&&burst?(thing==='dino'?-46*Math.sin(cl(z/1.1)*Math.PI):0):0;const ax=W*(rev?.3:.29)+inX*.6+back*K,bx=W*.73+inX*.6;
    const legs={fL:[-20+22*s,-Math.max(0,c)*18],fR:[20-22*s,-Math.max(0,-c)*18]},legb={fL:[-20+22*c,-Math.max(0,s)*18],fR:[20-22*c,-Math.max(0,-s)*18]};
    Object.assign(ao,legs,rev?{hL:[56,-96+s*8],hR:[84,-76-s*8]}:{hL:[40,-98+s*8],hR:[74,-82-s*8]},{armsOver:!rev});Object.assign(bo,legb,{hL:[-62,-112+s*12],hR:[62,-112-s*12]});
    if(!rev&&burst&&!fall){ao.hL=[-60,-116];ao.hR=[60,-116]}
    if(a==='oct'||b==='oct'){(rev?ao:bo).hL=rev?[40,-70]:[-76,-84];}
    for(let i=0;i<3;i++){const u=mod(t*2.6+i/3,1);out+=puff(ax-46*K-u*40*K,g-6*K-u*14*K,(5+9*u)*K,'#fff',1-u,'#d8cbb8')+puff(bx-44*K-u*34*K,g-6*K-u*12*K,(4+7*u)*K,'#fff',1-u,'#d8cbb8')}
    const jb=thing==='pud'&&!rev?(q*26+(burst?20*dec:0))*Math.abs(Math.sin(t*9))*K:0;
    const A1=at(ax+fall*40*K+(thing==='pud'&&burst?Math.sin(t*26)*3:0),g+6-Math.abs(s)*9*K*(1-fall)-fall*12*K,sk(thing==='pud'&&burst&&!rev?shake:0,A.stand(ao).all),(rev?8:10)*(1-fall)-fall*84+(back?-22*Math.sin(cl(z/1.1)*Math.PI):0),ak),B1=at(bx,g+6-Math.abs(c)*10*K-jb,B.stand(bo).all,10+(rev?0:0),bk);const js=!rev&&thing==='oct'&&burst?ez(z/.22)*(1-ez((z-.9)/.3)):0;if(js>0){const fx0=mix(bx,ax+22*K,js),fy0=mix(g+6,g-112*ak,js)-Math.sin(js*Math.PI)*40*K;out+=A1+at(fx0,fy0,js>.5?B.hat({...bo,hug:1}).all:B.stand(bo).all,10+Math.sin(t*22)*5*js,bk*.92)}else out+=rev?A1+B1:B1+A1;pp=rev?[bx,g-120*bk]:[ax+10,g-130*ak];tp=rev?[ax,g-118*ak]:[bx+12,g-(thing==='dino'?112:66)*bk]}
   if(v==='hug'){const ak=(rev?1.16:1.18)*K*A.k*(a==='bao'?1.15:1)*(a==='pud'||a==='oct'?1.18:1);const tgt=rev?(a==='dino'?74:a==='sock'?92:84):{dino:94,sock:94,pud:86,oct:86}[b];const top=rev?178:{dino:160,pud:128,oct:118,sock:160}[b];const bk=ak*tgt/top;
    const sw=Math.sin(t*3.2)*(burst?2:6);const x=cx+inX+6-(rev?{dino:0,pud:22,oct:22,sock:14}[a]:0)*K;const pop=burst&&thing==='dino'?-20*Math.sin(cl(z/.6)*Math.PI):0;
    Object.assign(bo,rev?{hL:[-58,-112+Math.sin(t*9)*14],hR:[58,-112-Math.sin(t*9)*14],fL:[-24+Math.sin(t*9)*7,0],fR:[24+Math.sin(t*9)*7,0]}:{hL:[-64,-84+Math.sin(t*7)*8],hR:[64,-84-Math.sin(t*7)*8]});bo.noWhiff=0;
    const so=A.stand({...ao,faceUp:rev&&(a==='pud'||a==='oct')?1:0,hL:[-20,-50],hR:[20,-50]});const wide=(rev?50:{dino:52,pud:72,oct:74,sock:50}[b]);const ox=rev?{dino:0,pud:46,oct:48,sock:34}[a]:0;const sy=rev?{dino:-76,pud:-62,oct:-44,sock:-76}[a]:-82,s0=rev?{dino:32,pud:50,oct:44,sock:32}[a]:24;
    const col=PE.has(a)?{ama:'#c3a9ea',baba:'#8cc8ee',bao:'#bfe6f7',king:'#e25a55'}[a]:{dino:R.MINT,pud:R.YEL,oct:R.COR,sock:R.SO}[a];const hc=PE.has(a)?(a==='bao'?'#ffe3cb':R.SKIN):col;
    const hy=rev?{dino:-42,pud:-36,oct:-30,sock:-44}[a]:{dino:-46,pud:-26,oct:-26,sock:-36}[b];const arm=s=>rev&&a!=='dino'&&s<0?limb(-s0,sy+14,-s0+4,-8,ox-20,-20,15,col)+E(ox-18,-20,10.5,10.5,hc):rev&&a!=='dino'?limb(ox+38,-46,ox+46,-14,ox+12,-22,15,col)+E(ox+12,-22,10.5,10.5,hc):limb(s*s0,sy,s*(wide+16)+ox*(s>0?1.1:.4),(sy+hy)/2+10,s*15+ox,hy,15,col)+E(s*13+ox,hy,10.5,10.5,hc);
    const bb=at(ox,rev?-14:-10,B.stand(bo).all,Math.sin(t*9)*4,tgt/top);
    const grp=at(0,0,so.body+(so.head||'')+ (rev&&(a==='pud'||a==='oct')?'':''));
    const back=so.body+so.head;const fore=s=>{const x1=s*s0,y1=sy,cx1=s*(wide+16)+ox*(s>0?1.1:.4),cy1=(sy+hy)/2+10,x2=s*15+ox,y2=hy;const h=.56,m=(a,b)=>a+(b-a)*h;const qx=m(cx1,x2),qy=m(cy1,y2),px=m(m(x1,cx1),qx),py=m(m(y1,cy1),qy);return limb(px,py,qx,qy,x2,y2,15,col)+E(s*13+ox,hy,10.5,10.5,hc)};
    const split=!rev||a==='dino';out+=at(x+fall*78*K,g+4-fall*30*K,sk(thing==='pud'?(rev?0:shake*.6):0,(split?so.body+arm(-1)+arm(1)+so.head+bb+fore(-1)+fore(1):back+bb+arm(-1)+arm(1))),sw+pop-fall*80,ak);
    pp=[x,g-(rev?tgt*.8:134)*ak];tp=[x,g-(rev?118:60)*ak]}
   if(v==='wear'){const ak=(rev?1.1:.95)*(thing==='sock'||per==='king'?.86:1)*K*A.k*(a==='bao'?1.15:1)*(a==='pud'||a==='oct'?1.2:1);const sw=Math.sin(t*4)*(burst?2:5);const x=cx+inX;const hk=rev?{ama:.62,baba:.62,bao:.72,king:.6}[b]*(a==='dino'?.95:.95):{dino:.66,pud:.84,oct:.82,sock:1.0}[b]*(a==='bao'?1.12:1);
    const top=rev?{dino:-150,pud:-128,oct:-112,sock:-154}[a]-(b==='king'?24:0):(a==='bao'?-172:-166);const hop=burst&&thing==='dino'?-30*Math.sin(cl(z/.6)*Math.PI):0;
    Object.assign(ao,{hat:!rev,hL:rev?[-64,-90]:[-46,-52],hR:rev?[64,-96+Math.sin(t*9)*12]:[58,-116+Math.sin(t*8)*10]});if(a==='king'||a==='baba')ao.lost=ao.lost||a==='king';
    if(!rev&&q>.3&&!flat){ao.hL=[-50,-120+Math.sin(t*20)*8];ao.hR=[50,-120-Math.sin(t*20)*8]}
    bo.hug=burst&&thing==='oct'&&z<1?1:0;
    const hatG=at(rev?10:0,top+hop+(burst&&thing==='oct'&&z<1?34:0),B.hat(bo).all,rev?Math.sin(t*6)*7:-sw*.8,hk);
    out+=at(x+fall*96*K,g+4-fall*26*K,sk(thing==='pud'&&!rev?shake*.5:0,A.stand(ao).all+hatG),sw-fall*80,ak);
    pp=[x,g-(rev?top*-1+30:134)*ak];tp=[x,g+(top-(rev?-30:50))*ak]}
   // ---- what the thing does
   let fx='',bk2='';
   if(!rev){const hx=v==='ride'?tp[0]+46*K:tp[0];
    if(thing==='dino'&&burst&&z<.9){const dir=v==='chase'?-1:1;const u=cl(z/.5);const x0=tp[0]+dir*34*K,y0=tp[1]+18*K;fx+=`<g opacity="${cl((.9-z)/.35)}">`+[0,1,2].map(i=>puff(x0+dir*(24+u*(40+i*36))*K,y0+(i-1)*12*K-6*K,(10+u*(11+i*7))*K)).join('')+[-24,-8,8,24].map(r=>L(`M${x0+dir*20*K*Math.cos(r/57)} ${y0+20*K*Math.sin(r/57)}L${x0+dir*(50+70*u)*K*Math.cos(r/57)} ${y0+(50+70*u)*K*Math.sin(r/57)}`,'#fff',5)).join('')+'</g>'}
    if(thing==='sock'&&q>.05){const u=burst?1:q;const f=burst?cl((3.6-z)/.8):1;[[-62,-30],[58,-50],[-20,-96],[70,24],[-84,24],[24,-84]].forEach(([dx,dy],i)=>{const r=(16+(i%3)*9)*u*K;const pf=puff(tp[0]+dx*K*(.6+.75*u)+4*Math.sin(t*4+i),tp[1]+dy*K*(.6+.75*u)-4*Math.cos(t*3+i),r,'#c5d98d',(i%2?.95:.62)*f,'#8fa96a');if(i%2)bk2+=pf;else fx+=pf})}
    if(thing==='pud'&&q>.1&&(z<1.9))fx+=[-1,1].map(s=>L(`M${tp[0]+s*88*K} ${tp[1]-26*K}q${s*12*K} ${26*K} 0 ${52*K}M${tp[0]+s*102*K} ${tp[1]-14*K}q${s*9*K} ${15*K} 0 ${30*K}`,'#fff',5)).join('');
    if(thing==='oct'&&burst&&z<1&&v!=='wear'&&v!=='chase'){const [x,y]=pp;const s=ez(z/.22)*(1-ez((z-.85)/.15));const wig=Math.sin(t*22)*5;const k=(v==='hug'?1.15:.82)*K;if(s>.05)fx+=at(x,y+(v==='hug'?40:30)*K,[[-60,30,-84,-10,-34,-34],[60,30,84,-10,34,-34],[-34,40,-70,10,-8,-8],[40,40,74,18,12,2]].map(([x1,y1,cx2,cy2,x2,y2],i)=>limb(x1*.9,y1+20,cx2,cy2+wig,x2*s,y2*s-10+wig*(i%2?-1:1),15,R.COR)+e(x2*s,y2*s-10+wig*(i%2?-1:1),4,4,'#ffc9c0')).join(''),0,k)}
    if(thing==='oct'&&z>=1&&z<1.35){const u=(z-1)/.35;fx+=rep(8,i=>{const a=i*.785;return L(`M${pp[0]+Math.cos(a)*(50+20*u)*K} ${pp[1]+Math.sin(a)*(50+20*u)*K}L${pp[0]+Math.cos(a)*(66+34*u)*K} ${pp[1]+Math.sin(a)*(66+34*u)*K}`,'#ffcf4a',6)})}
    // their own thing flies over
    const t0=thing==='oct'?.85:0,t1=thing==='oct'?1.25:.62;if(z>t0&&z<t1){const u=(z-t0)/(t1-t0);const x=mix(pp[0],tp[0],u),y=mix(pp[1],tp[1]-10*K,u)-Math.sin(u*Math.PI)*58*K;const sp=per==='king'?at(0,20,ACC.king(18),0):per==='baba'?at(0,-18,R.TIE,0,1):per==='bao'?ACC.bao(20,{my:0}):ACC.ama(18);fx+=at(x,y,sp,u*360,.9*K)}
   }
   if(rev&&t>.3)fx+=[[.12,.3],[.9,.26],[.2,.14],[.82,.12]].map(([x,y],i)=>{const b=.6+.4*Math.sin(t*7+i*2);return star((x*(W-60)+30).toFixed(1),(y*H+26).toFixed(1),(8*b*K).toFixed(1))}).join('');
   const stink=!rev&&thing==='sock'?ez((z+.2)/.5):0;const jolt=burst&&z<.25&&thing==='dino'?Math.sin(t*80)*3:0;
   return `<g transform="translate(${jolt} 0)">${place(W,H,g,sx,stink)}${bk2}${out}${fx}</g>`}
  // a doll with no face and a box: what to do, with nobody in it
  const DO='#f6eee2',box=(x,y,s,r=0)=>at(x,y,`<rect x="${-s/2}" y="${-s}" width="${s}" height="${s}" rx="8" fill="#c9d6de" stroke="${INK}" stroke-width="4" stroke-dasharray="9 7"/>`,r);
  const dhead=(x,y,r=27)=>E(x,y,r,r*.94,DO);const body=(x,y,h=46,r=0)=>at(x,y,P(`M-17 0Q-22 ${-h*.6} -12 ${-h}H12Q22 ${-h*.6} 17 0Z`,DO),r);
  const VERB={
   ride:box(0,0,78)+`<path d="M-58 -20h-14M-58 -40h-22M-58 -60h-14" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`+limb(-10,-82,-28,-74,-30,-54,12,DO)+limb(10,-82,28,-74,30,-54,12,DO)+body(0,-76,44)+limb(-12,-114,-32,-108,-30,-88,11,DO)+limb(12,-114,34,-124,38,-146,11,DO)+dhead(0,-142),
   hug:limb(-9,-28,-10,-16,-12,-6,13,DO)+limb(9,-28,10,-16,12,-6,13,DO)+body(0,-22,58)+dhead(0,-112,31)+box(0,-16,58)+limb(-15,-76,-62,-56,-10,-42,13,DO)+limb(15,-76,62,-56,10,-42,13,DO),
   chase:`<path d="M-76 -40h-16M-70 -62h-22M-76 -84h-14" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`+limb(-30,-36,-50,-30,-56,-10,12,DO)+limb(-22,-36,-2,-26,2,-8,12,DO)+body(-26,-28,50,16)+limb(-12,-74,10,-76,26,-84,11,DO)+limb(-16,-66,6,-62,24,-66,11,DO)+dhead(-8,-104)+box(60,-14,44,10)+`<path d="M42-4q-4 6-10 6M58 -2q-4 6-10 6" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
   wear:limb(-9,-28,-10,-16,-12,-6,13,DO)+limb(9,-28,10,-16,12,-6,13,DO)+limb(-13,-60,-42,-50,-20,-34,12,DO)+body(0,-22,46)+limb(13,-62,40,-66,42,-92,12,DO)+dhead(0,-92,29)+box(0,-114,48,-6)};
  const ITEM=id=>VERB[id]?at({chase:-1,ride:6}[id]||0,{chase:42}[id]||60,VERB[id],0,{chase:.64,ride:.74}[id]||.84):id==='king'||id==='ama'||id==='baba'||id==='bao'?at(0,62,AC[id].stand({hL:[-40,-52],hR:[40,-52]}).all,0,{bao:.72,king:.63}[id]||.66):at(0,id==='dino'||id==='sock'?60:50,AC[id].stand({}).all,0,{dino:.74,pud:.78,oct:.8,sock:.74}[id]);

  // The photo of a play, at its funniest moment. 4 : 3, or as high as the page of the album wants it.
  const photo=(a,v,b,high=.75)=>{const t=b==='sock'?3.1:v==='ride'&&b==='oct'?3.9:2.74,h=304*high;return `<svg viewBox="18 22 304 ${h.toFixed(0)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${scene(a,v,b,t,340,h+18,{still:1})}</svg>`};

  return { TB, scene, curtain, item: ITEM, photo };
});
