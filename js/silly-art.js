(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.sillyArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The eight in 胡說機 (js/silly.js), as in the sketches TY said yes to on 2027-01-02: 阿嬤 爸爸 寶寶 國王, 恐龍 布丁
  // 章魚 臭襪子. Each can be drawn in three ways: stand, mount (somebody rides on it) and hat (somebody wears it), so any
  // of them can do anything to any other, both ways round. 0,0 is the middle of the lowest line, up is minus. mount
  // looks to the left; turned round it runs to the right. What a person loses (ACC) is what the thing then wears.
  const INK='#7a5a48',S=`stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const E=(x,y,rx,ry,f,r=0,s=S)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${r?`transform="rotate(${r} ${x} ${y})"`:''} ${s}/>`;
  const e=(x,y,rx,ry,f,r=0)=>E(x,y,rx,ry,f,r,'');
  const P=(d,f,s=S)=>`<path d="${d}" fill="${f}" ${s}/>`;
  const wool=(cx,cy,rx,ry,n,r,f)=>{const p=Array.from({length:n},(_,i)=>{const a=i/n*6.2832;return [cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]});let d=`M${p[0].map(v=>v.toFixed(1))}`;for(let i=1;i<=n;i++)d+=`A${r} ${r} 0 0 1 ${p[i%n].map(v=>v.toFixed(1))}`;return P(d+'Z',f)};
  const DK='#4a342a';
  const at=(x,y,g,r=0,k=1,kx)=>`<g transform="translate(${x.toFixed?x.toFixed(1):x} ${y.toFixed?y.toFixed(1):y})${r?` rotate(${(+r).toFixed(1)})`:''}${k!==1||kx?` scale(${(kx||k)} ${k})`:''}">${g}</g>`;
  const limb=(x1,y1,cx,cy,x2,y2,w,f)=>{const d=`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w+7}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round"/>`};
  // The same outline gets the same name, so several drawings on one page do not take each other's.
  const hash=(d)=>{let h=7;for(let i=0;i<d.length;i+=1)h=(h*31+d.charCodeAt(i))%2147483647;return h.toString(36)};
  const clip=(d,g)=>{const id=`sil-${hash(d)}`;return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${g}</g>`};
  const L=(d,c=INK,w=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // ---------- faces. origin between the eyes
  function face(m,dx=18,o={}){const my=o.my||15;let g='';
   const cheek=o.noBlush?'':e(-dx-11,10,8,5,'#ff9d8f')+e(dx+11,10,8,5,'#ff9d8f');
   const dots=(r=5.5)=>[-dx,dx].map(x=>e(x,-1,r,r*1.18,DK)+e(x-1.8,-3.4,2,2,'#fff')).join('');
   const arcs=[-dx,dx].map(x=>L(`M${x-8} 2q8-12 16 0`,DK,4.5)).join('');
   const big=`<path d="M-14 ${my-3}H14Q14 ${my+20} 0 ${my+20}T-14 ${my-3}Z" fill="#b8453f" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`+e(0,my+14,7,4.5,'#ff9d8f');
   const sq=[-1,1].map(s=>L(`M${s*(dx+7)} -8L${s*(dx-5)} -1L${s*(dx+7)} 6`,DK,4.5)).join('');
   if(m==='happy')g=cheek+dots()+L(`M-7 ${my}q7 8 14 0`,INK,3.5);
   if(m==='laugh')g=cheek+arcs+big;
   if(m==='tears')g=cheek+arcs+big+[-1,1].map(s=>P(`M${s*(dx+10)} 2q${s*22}-4 ${s*26} 14q-2 8-${s>0?10:-10} 2Z`,'#9fdcff',`stroke="${INK}" stroke-width="2.5"`)).join('');
   if(m==='shock')g=[-dx-1,dx+1].map(x=>E(x,-7,15,18,'#fff')+e(x,-6,4.5,5,DK)).join('')+E(0,my+9,8,11,'#b8453f')+L(`M${-dx-12} -33q10-8 20-4M${dx+12} -33q-10-8-20-4`,DK,4);
   if(m==='strain')g=cheek+sq+`<rect x="-15" y="${my-2}" width="30" height="13" rx="6" fill="#fff" stroke="${INK}" stroke-width="3.5"/>`+L(`M-6 ${my-1}v11M5 ${my-1}v11`,INK,2.5);
   if(m==='dizzy')g=cheek+[-dx,dx].map(x=>e(x,-2,13,13,'#fff')+`<path d="M${x} -2q4-4 5 1t-7 5t-8-8t12-6t9 12" fill="none" stroke="${DK}" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="-2" r="13" fill="none" stroke="${INK}" stroke-width="3"/>`).join('')+L(`M-14 ${my+4}q5-7 9 0t9 0t9 0`,INK,4);
   if(m==='smug')g=cheek+[-dx,dx].map(x=>e(x,0,6,6.5,DK)+P(`M${x-10} -9H${x+10}V-1H${x-10}Z`,o.lid||'#ffe0c4','')+L(`M${x-9} -1h18`,DK,4)).join('')+L(`M${-dx-9} -17q9-7 17-2M${dx+9} -20q-9-7-17-1`,DK,4)+L(`M-8 ${my+2}q10 9 20-3`,INK,4);
   if(m==='sick')g=[-dx,dx].map(x=>L(`M${x-7} -7l14 12M${x+7} -7l-14 12`,DK,4.5)).join('')+L(`M-14 ${my+2}q7-7 14 0t14 0`,INK,4)+P(`M0 ${my+1}q0 17 8 17t8-17Z`,'#ff8f9c',`stroke="${INK}" stroke-width="3"`);
   if(m==='inhale')g=cheek+[-dx,dx].map(x=>L(`M${x-8} -4q8 7 16 0`,DK,4.5)).join('')+L(`M${-dx-9} -17l16-4M${dx+9} -17l-16-4`,DK,4)+E(2,my+6,9,8,'#b8453f');
   if(m==='sneeze')g=cheek+sq+`<path d="M-19 ${my-5}H19Q24 ${my+24} 0 ${my+26}T-19 ${my-5}Z" fill="#b8453f" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`+e(0,my+18,10,5,'#ff9d8f');
   if(m==='love')g=cheek+arcs+L(`M-7 ${my}q7 8 14 0`,INK,3.5);
   if(m==='squint')g=cheek+[-dx,dx].map(x=>L(`M${x-8} 0h16`,DK,4.5)).join('')+L(`M-8 ${my+4}q8-6 16 0`,INK,3.5);
   return g}
  // ---------- what each person loses, and the thing then wears. origin between the eyes of the wearer; u=dx
  const ACC={
   ama:(dx)=>[-dx,dx].map(x=>`<circle cx="${x}" cy="-1" r="15.5" fill="#dff3ff" fill-opacity=".18" stroke="#8a6a3c" stroke-width="4.5"/>`).join('')+L(`M${-dx+15} -3q${dx-15}-5 ${2*dx-30} 0M${-dx-15} -3l-9-4M${dx+15} -3l9-4`,'#8a6a3c',4.5),
   baba:(dx,o={})=>`<g transform="translate(0 ${o.y!=null?o.y:-24})">`+P(`M${-dx-26} -8Q0-20 ${dx+26}-8L${dx+27} 6Q0-6 ${-dx-27} 6Z`,'#e5504d')+P(`M${dx+22} -8l20 30q4 12-7 12l-20-34Z`,'#e5504d')+L(`M${dx+27} 10l8-5M${dx+33} 21l9-5`,'#ffd0c9',3.5)+`</g>`,
   bao:(dx,o={})=>at(0,o.my||17,E(0,0,15,10,'#ff9db4')+E(0,0,6.5,6,'#ffd95f')+`<circle cx="0" cy="9" r="8" fill="none" stroke="#e8708f" stroke-width="4"/>`),
   king:(dx,o={})=>at(0,o.top||-42,CROWN)};
  const CROWN=P('M-30 4L-36-28L-17-12L0-36L17-12L36-28L30 4Q0 12-30 4Z','#ffcf4a')+E(-36,-30,4.5,4.5,'#ff8fa3')+E(0,-38,5.5,5.5,'#7cc9f2')+E(36,-30,4.5,4.5,'#ff8fa3')+e(-13,-3,4,4,'#e5504d')+e(0,-1,4,4,'#58b58a')+e(13,-3,4,4,'#e5504d');
  const TIE=P('M-8-4H8L5 6H-5Z','#e5504d')+P('M-5 6H5L10 34L0 43L-10 34Z','#e5504d')+L('M-7 18l9-7M-8 31l15-11','#ffd0c9',3.5);
  const SKIN='#ffe0c4';
  // ---------- people
  const W={
   ama:{k:1,skin:SKIN,top:'#c3a9ea',low:'#9a8176',shoe:'#f5a3b5'},
   baba:{k:1.06,skin:SKIN,top:'#8cc8ee',low:'#5f7fae',shoe:'#8a6350'},
   bao:{k:.8,skin:'#ffe3cb',top:'#bfe6f7',low:'#fffaf2',shoe:'#ffe3cb'},
   king:{k:1.04,skin:SKIN,top:'#e25a55',low:'#e25a55',shoe:'#8a6350'}};
  const tint=(c,g)=>{if(!g)return c;const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const a=h(c),b=h('#a9d38a');return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*g).toString(16).padStart(2,'0')).join('')};
  const suckers=`<g fill="none" stroke="#ef7f86" stroke-width="4">${[[-30,-16,7],[-36,8,6],[31,-20,7],[38,4,6],[-12,-28,6],[10,-30,7],[25,24,6],[-24,26,7]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc3bd"/>`).join('')}</g>`;
  function head(id,o={}){const w=W[id],sk=tint(w.skin,o.green);const m=o.mood||'happy';const bl=o.blow||0;let g='';const lost=o.lost,hat=o.hat;
   const A=(h)=>lost?'':h;
   if(id==='ama'){const G='#cfcaca';
    if(!hat)g+=bl?at(34,-44,E(0,0,19,17,G)+L('M-10-2q10-10 20 0',"#aaa3a3",3),30)+L('M26-34q30-10 52 2M30-26q30 0 48 16','#aaa3a3',5):E(0,-52,19,17,G)+L('M-10-55q10-10 20 0','#aaa3a3',3);
    g+=E(0,0,49,45,G);g+=E(0,6,43,39,sk);
    g+=P('M-45 0C-46-52 46-52 45 0C36-12 24-26 0-27C-24-26-36-12-45 0Z',G)+L('M-20-34q-12 8-16 18M20-34q12 8 16 18','#aaa3a3',3);
    g+=at(0,6,face(lost&&m==='happy'?'squint':m,18,{my:14,lid:sk})+(lost?'':ACC.ama(18))+L('M-36 13l7 3M-35 20l8 0M36 13l-7 3M35 20l-8 0','#dba98c',2.5));}
   if(id==='baba'){const B='#6b4632';g+=E(-45,6,9,11,sk)+E(45,6,9,11,sk)+E(0,2,45,42,sk);
    g+=bl?P('M-45-4C-46-46-20-50 0-48C40-50 64-62 84-56Q70-46 74-42Q60-40 66-32Q46-34 45-4C38-18 30-26 8-28C-20-28-38-18-45-4Z',B):P('M-46-2C-50-50-18-54 0-52C26-56 50-44 46-2C40-16 34-24 22-28C6-20-18-20-30-27C-38-20-42-12-46-2Z',B);
    g+=at(0,6,L('M-25-17q7-5 14-1M25-17q-7-5-14-1',B,4)+face(m,18,{lid:sk}));}
   if(id==='bao'){g+=E(-48,6,8,10,sk)+E(48,6,8,10,sk)+E(0,0,48,44,sk);if(!hat)g+=bl?L('M0-43q20-10 42-4','#6b4632',5):L('M0-43C-2-62 22-64 18-50C15-42 4-48 8-54','#6b4632',5);
    g+=at(0,4,face(m,20,{lid:sk})+(lost||['laugh','tears','shock','sneeze','strain','sick','dizzy'].includes(m)?'':ACC.bao(20)));}
   if(id==='king'){const B='#8a5a3c';
    g+=P(bl?'M-46 2C-50 40-20 56 6 54C40 62 70 50 88 58Q74 40 82 30Q60 30 46 2Z':'M-47 0C-54 46-26 66 0 66S54 46 47 0Z',B)+E(0,-4,43,39,sk);
    g+=P('M-43-6C-44-48 44-48 43-6C36-24 24-32 0-32S-36-24-43-6Z',B)+P('M-34 22Q-18 8 0 15Q18 8 34 22Q30 40 0 40T-34 22Z',B)+at(0,-2,face(m,18,{my:m==='happy'||m==='smug'||m==='love'?22:18,lid:sk}));
    if(!lost)g+=at(0,-36,CROWN);}
   if(o.marks)g+=suckers;
   if(o.sweat)g+=P('M50-34q12 16 0 20q-12-4 0-20Z','#9fdcff',`stroke="${INK}" stroke-width="3"`)+P('M-54-20q9 12 0 15q-9-3 0-15Z','#9fdcff',`stroke="${INK}" stroke-width="3"`);
   return g}
  function person(id,o={}){const w=W[id];const sk=tint(w.skin,o.green);
   const hL=o.hL||[-50,-50],hR=o.hR||[50,-50],fL=o.fL||[-17,0],fR=o.fR||[17,0];
   const sh=24,sy=-82;const bend=(s,h)=>o.bend==='in'?[s*52,(sy+h[1])/2+16]:[s*(sh+Math.abs(h[0]))*.62+s*6,(sy+h[1])/2+ (h[1]<sy?10:-2)];
   const arm=(s,h)=>{const [cx,cy]=bend(s,h);return limb(s*sh,sy,cx,cy,h[0],h[1],15,w.top)+(id==='king'?E(h[0]*.96,h[1]*.985,11,10,'#fffaf2'):'')+E(h[0],h[1],10.5,10.5,sk)};
   const leg=(s,f)=>{const pant=id==='baba'?w.low:sk;return limb(s*13,-32,s*15+(f[0]-s*15)*.35,-20+f[1]*.3,f[0],f[1]-8,15,pant)+E(f[0]+s*3,f[1]-5,15,9,w.shoe)};
   const arms=arm(-1,hL)+arm(1,hR);const legs=leg(-1,fL)+leg(1,fR);
   let t='';const TD='M-23-95Q-36-92-37-60L-39-28Q0-20 39-28L37-60Q36-92 23-95Z';
   if(id==='ama')t=P(TD,w.top)+P('M-38-46L-46-20Q0-8 46-20L38-46Q0-38-38-46Z',w.low)+L('M0-92V-43','#9d80cf',3)+e(7,-76,3.5,3.5,'#fff3c4')+e(7,-58,3.5,3.5,'#fff3c4');
   if(id==='baba')t=P(TD,w.top)+P('M-39-44L-40-24Q0-16 40-24L39-44Q0-36-39-44Z',w.low)+L('M0-20V-30',INK,3)+P('M-20-97L0-82L20-97L12-74L0-82L-12-74Z','#fff',`stroke="${INK}" stroke-width="3" stroke-linejoin="round"`)+(o.lost?'':at(o.blow?14:0,-80,TIE,o.blow?-70:0,.98));
   if(id==='bao')t=P(TD,w.top)+P('M-40-52L-43-22Q-20-10 0-16Q20-10 43-22L40-52Q0-44-40-52Z',w.low)+L('M-41-42l10 8M41-42l-10 8','#d8cdbb',3)+P('M-22-96Q-24-66 0-64T22-96Z','#fff3c4')+e(0,-79,7,5,'#ffb65c')+e(4,-83,3.5,3.5,'#ffb65c');
   if(id==='king')t=P('M-23-95Q-40-92-44-50L-54-8Q0 6 54-8L44-50Q40-92 23-95Z',w.top)+P('M-11-95L-13-4Q0 0 13-4L11-95Z','#fffaf2')+[[-70],[-46],[-22]].map(([y],i)=>e(i%2?4:-4,y,3,4,'#6b5a52')).join('')+P('M-54-8L-52-20Q0-6 52-20L54-8Q0 6-54-8Z','#fffaf2')+P('M-32-96Q0-76 32-96Q36-76 0-68T-32-96Z','#fffaf2')+[-18,0,18].map((x,i)=>e(x,i===1?-77:-83,2.500,3.500,'#6b5a52')).join('');
   const back=id==='king'?P(`M-26-94Q-62-50-66-2Q0 12 66-2Q62-50 26-94Z`,'#c8433f'):'';
   const H=at(o.hx||0,-134+(o.hy||0),head(id,o),o.tilt||0,id==='bao'?1.12:1);
   const body=(o.noLegs?'':legs)+t;
   return {k:w.k,body:back+body,arms,head:H,all:back+body+(o.armsOver?H+arms:arms+H)}}
  // on hands and knees, facing left; lying on something = hat
  function crawl(id,o={}){const w=W[id],sk=tint(w.skin,o.green);const p=o.p||0,s=Math.sin(p),c=Math.cos(p);const h=o.flat?0:34;const B='M-70-8C-80-54-50-64-10-64S84-66 92-34Q92-4 62 0H-50Q-68 2-70-8Z';
   const hand=(x,d)=>limb(x,-20,x+d*6,h*.5-6,x+d*13,o.flat?22:h-9,15,w.top)+E(x+d*13-3,o.flat?25:h-7,11,9,sk);
   const knee=(x,d)=>o.flat?limb(x,-16,x+6,4,x+4,18,15,id==='baba'?w.low:sk)+E(x+4,24,10,12,w.shoe):limb(x,-16,x-4+d*8,h-6,x+22+d*8,h-11,16,id==='baba'?w.low:sk)+E(x+36+d*8,h-13,9,13,w.shoe);
   const low=clip(B,P('M26-80H120V20H26Z',w.low,id==='bao'?'':'')+L('M26-70V8',INK,4)+(id==='ama'?'':'')+(id==='king'?P('M-90-80H120V20H-90Z',w.top,'')+P('M-90-12H120V14H-90Z','#fffaf2','')+rep(7,i=>e(-54+i*23,-5,3,4,'#6b5a52')):''));
   const g=hand(-26,-s)+knee(44,-c)+P(B,w.top)+low+P(B,'none')+hand(-50,s)+knee(62,c)+(id==='baba'&&!o.lost?at(-52,-20,TIE,o.flat?0:-8,.9):'');
   return {k:w.k,all:at(0,-h,g+at(-84,-60+(o.hy||0),head(id,o),o.tilt||0,.98)),seat:[20,-64-h],eye:[-84,-54-h]}}
  // ---------- things
  const MINT='#a9dcc0',TEAL='#6fb9a4',CREAM='#f4f7dc';
  const plate=(x,y,r,k=1)=>at(x,y,P('M-13 6Q-12-18 0-24Q12-18 13 6Z',TEAL),r,k);
  function dinoHead(o={}){const g=o.green;const F=MINT;return E(0,-2,46,39,F)+P('M-38 8C-44-4 44-4 38 8C48 34 24 40 0 40S-48 34-38 8Z','#bce6cf',``)+L('M-45 4C-50 32-24 40 0 40S50 32 45 4')+e(-7,6,2.5,3.2,INK)+e(7,6,2.5,3.2,INK)+e(-22,-28,6,4,TEAL,-20)+e(24,-27,5,4,TEAL,20)+at(0,-5,face(o.mood||'happy',24,{my:o.mood==='sneeze'?18:20,lid:MINT}))}
  const wear=(acc,dx,o)=>acc?ACC[acc](dx,o):'';
  const DINO={k:1.04,
   stand(o={}){const hL=o.hL||[-52,-62],hR=o.hR||[52,-62],fL=o.fL||[-22,0],fR=o.fR||[22,0];
    const arm=(s,h)=>limb(s*32,-78,s*(Math.abs(h[0])+30)*.6,(h[1]-78)/2+6,h[0],h[1],15,MINT)+E(h[0],h[1],9,9,MINT);const arms=arm(-1,hL)+arm(1,hR);
    const body=P('M20-20Q64-14 84-44Q92-58 84-66Q72-48 40-52Z',MINT)+plate(74,-60,40,.55)+plate(56,-46,20,.6)+[fL,fR].map((f,i)=>limb((i?1:-1)*18,-24,f[0],f[1]/2-14,f[0],f[1]-10,20,MINT)+E(f[0]+(i?4:-4),f[1]-6,19,10,MINT)).join('')+P('M-34-88C-54-50-50-14 0-14S54-50 34-88Z',MINT)+clip('M-34-88C-54-50-50-14 0-14S54-50 34-88Z',e(0,-44,27,34,CREAM))+P('M-34-88C-54-50-50-14 0-14S54-50 34-88Z','none');
    const H=at(0,-118+(o.hy||0),plate(-26,-34,-34,.8)+plate(0,-40,0)+plate(26,-34,34,.8)+dinoHead(o)+at(0,-5,wear(o.acc,24,{my:22,top:-36,y:-20})),o.tilt||0);
    return {body,arms,head:H,all:body+(o.armsOver?H+arms:arms+H),top:-158}},
   mount(o={}){const p=o.p||0,h=o.flat?0:20;const BD='M-98-22C-98-60-62-74 0-74S104-64 104-26Q104 2 74 2H-68Q-98 2-98-22Z';
    const paw=(x,d)=>o.flat?P(`M${x-13}-14V14a13 12 0 0 0 26 0V-14`,MINT):limb(x,-14,x+d*4,2,x+d*14,h-12,24,MINT)+E(x+d*14-4,h-7,17,9,MINT);
    const s=Math.sin(p),c=Math.cos(p);
    const g=(o.flat?'':paw(-48,-s)+paw(50,-c))+P('M84-40Q140-46 156-84Q168-50 140-20Q116 0 80-4Z',MINT)+plate(146,-62,50,.5)+plate(124,-42,34,.6)+plate(-36,-70,-10,.95)+(o.rider?'':plate(0,-76,0,1.15))+(o.rider?'':plate(36,-74,8,1.05))+plate(70,-64,20,.85)+P(BD,MINT)+clip(BD,e(0,8,96,22,CREAM)+e(10,-50,10,7,TEAL)+e(-20,-40,7,5,TEAL)+e(50,-44,9,6,TEAL))+P(BD,'none')+paw(-30,s)+paw(68,c);
    return {all:at(0,-h,g+at(-88,-58+(o.hy||0),plate(-16,-38,-16,.7)+plate(12,-38,12,.8)+dinoHead(o)+at(0,-5,wear(o.acc,24,{my:22,top:-36,y:-20})),o.tilt||0)),seat:[18,-70-h]}},
   hat(o={}){const r=DINO.mount({...o,flat:1});return {all:at(6,-16,r.all)}}};
  const YEL='#ffdc7c',CAR='#b06a34';
  const PB='M-46-100C-50-60-62-30-66-6Q-64 6 0 6T66-6C62-30 50-60 46-100Z',PT='M-46-100C-46-116 46-116 46-100C48-84 50-72 50-66Q42-52 34-66Q26-80 18-62Q10-44 0-60Q-8-74-18-62Q-30-46-38-64Q-44-72-50-62C-49-74-48-86-46-100Z';
  function pudBody(o){return P(PB,YEL)+clip(PB,P('M30-120H80V20H44Q56-40 30-120Z','#f7c95e','')+e(-44,-30,7,20,'#fff0b8',10))+P(PT,CAR)+L('M-30-101Q-16-107 2-106','#dba06a',6)+P(PB,'none')+at(o.faceUp?-14:0,o.faceUp?-42:-34,face(o.mood||'happy',20,{lid:YEL})+wear(o.acc,20,{my:17,top:-72,y:-38}))}
  const sk=(a,g)=>`<g transform="skewX(${(a||0).toFixed(1)})">${g}</g>`;
  const PUD={k:.98,
   stand(o={}){const hL=o.hL||[-78,-46],hR=o.hR||[78,-46],fL=o.fL||[-22,0],fR=o.fR||[22,0];
    const arm=(s,h)=>limb(s*52,-50,s*(Math.abs(h[0])+50)*.56,(h[1]-50)/2+8,h[0],h[1],11,YEL)+E(h[0],h[1],9,9,YEL);const arms=arm(-1,hL)+arm(1,hR);
    const body=[fL,fR].map((f,i)=>limb((i?1:-1)*22,-26,f[0],f[1]/2-12,f[0],f[1]-8,11,YEL)+E(f[0]+(i?4:-4),f[1]-5,14,8,'#f59d6c')).join('')+at(0,-22,sk(o.skew,pudBody(o)));
    return {body,arms,head:'',all:(o.armsOver?body+arms:arms+body),top:-132}},
   mount(o={}){return {all:at(0,-6,sk(o.skew,pudBody(o)),0,o.sq||1.02,1.3),seat:[0,-104]}},
   hat(o={}){return {all:at(0,-2,sk(o.skew,pudBody(o)),0,.95,1.1)}}};
  const COR='#f59a93',CO2='#ffc9c0';
  const tent=(x1,y1,cx,cy,x2,y2,w=17,curl=1)=>limb(x1,y1,cx,cy,x2,y2,w,COR)+[.45,.65,.85].map(t=>{const q=(a,b,c)=>(1-t)*(1-t)*a+2*t*(1-t)*b+t*t*c;return e(q(x1,cx,x2),q(y1,cy,y2)+2,3.4,3.4,CO2)}).join('');
  const DOME='M-50-34C-64-100-32-118 0-118S64-100 50-34Q42-18 0-18T-50-34Z';
  const octoTop=o=>P(DOME,COR)+e(-26,-96,9,6,CO2,-30)+e(-38,-80,5,4,CO2)+at(o.faceUp?-10:0,o.faceUp?-68:-58,face(o.mood||'happy',20,{lid:COR})+wear(o.acc,20,{my:17,top:-52,y:-28}));
  const OCT={k:1,
   stand(o={}){const p=o.p||0;const hL=o.hL||[-78,-66],hR=o.hR||[78,-66];const w=i=>Math.sin(p+i*1.7)*(o.run?12:5);
    const legs=[[-34,-74,-62],[34,74,62],[-20,-38,-38],[20,38,38],[-4,-12,-10],[6,12,12]].map(([a,c,b],i)=>tent(a,-34,c,-20,b+w(i),-9-(o.run?Math.max(0,w(i+2)):0))).join('');
    const arms=[[-1,hL],[1,hR]].map(([s,h])=>tent(s*42,-40,s*(Math.abs(h[0])+46)*.6,(h[1]-40)/2+14,h[0],h[1],16)).join('');const body=legs+octoTop(o);
    return {body,arms,head:'',all:o.armsOver?body+arms:arms+body,top:-118}},
   mount(o={}){const p=o.p||0;const r=OCT.stand({...o,run:1,p,hL:[-94,-16+10*Math.sin(p)],hR:[94,-16-10*Math.sin(p)]});return {all:at(0,0,r.all,0,o.sq||1,1.12),seat:[0,-110]}},
   hat(o={}){const q=o.hug||0;const t=[[-44,-84,-74,26],[44,84,74,26],[-30,-58,-56,50],[30,58,56,50]].map(([a,cx,x,y],i)=>tent(a,-30,cx,-22,x+(i%2?-1:1)*18*q,y+8*Math.sin((o.p||0)+i),15)).join('');return {all:at(0,12,t+octoTop(o)+(q?'':''))}}};
  const SO='#fffaf0',SB='#8fbfe8',SG='#8fa96a';
  // the sock standing on its foot: cuff on top, toe to the left
  const SK='M-34-122H34V-52C36-36 40-30 40-18C40 2 22 8 4 8H-62C-92 8-96-30-66-34C-44-38-36-46-34-60Z';
  const stripe=g=>clip(SK,P('M-50-98H50V-82H-50Z',SB,'')+P('M-50-20H-20Q-16-46-44-60','none','')+P('M6 20C-2-10 20-30 60-24V20Z','#f6a96c','')+P('M-62-60L-52 20H-100V-60Z','#f6a96c','')+e(20,-42,9,7,'#d5dcae')+e(-28,-14,10,6,'#d5dcae'));
  const cuff=P('M-38-130Q0-138 38-130V-112Q0-104-38-112Z',SB)+L('M-20-131v17M0-132v18M20-131v17','#6fa3d0',3);
  const toe=E(-82,-16,11,10,'#ffe0c4')+L('M-88-22q5-4 9 0',INK,2.5);
  const sockBody=o=>P(SK,SO)+stripe(o)+P(SK,'none')+toe+cuff+at(0,-66,face(o.mood||'happy',16,{lid:SO})+wear(o.acc,16,{my:17,top:-60,y:-30}));
  const whiff=(x,y,r,k=1,p=0)=>at(x,y,L(`M0 0q${8+3*Math.sin(p)}-9 0-18t0-18`,SG,6),r,k);
  const SOCK={k:1.02,
   stand(o={}){const hL=o.hL||[-62,-60],hR=o.hR||[62,-60],fL=o.fL||[-32,0],fR=o.fR||[18,0];const arm=(s,h)=>limb(s*33,-62,s*(Math.abs(h[0])+30)*.58,(h[1]-62)/2+8,h[0],h[1],11,SO)+E(h[0],h[1],9,9,SO);const arms=arm(-1,hL)+arm(1,hR);
    const body=[fL,fR].map((f,i)=>limb(i?16:-34,-24,f[0],f[1]/2-12,f[0],f[1]-8,11,SO)+E(f[0]-4,f[1]-5,14,8,'#8fbfe8')).join('')+at(4,-26,sockBody(o));
    const st=o.noWhiff?'':whiff(-52,-118,-24,1,o.p)+whiff(58,-122,24,1,(o.p||0)+2);
    return {body:body+st,arms,head:'',all:(o.armsOver?body+arms:arms+body)+st,top:-156}},
   mount(o={}){const p=o.p||0,s=Math.sin(p),c=Math.cos(p);const M='M-84-128H-22V-70C-20-62 0-60 30-60H62C106-60 110 2 66 2H-40C-76 2-86-20-84-50Z';
    const g=[[-52,s],[44,c]].map(([x,d])=>limb(x,-16,x,2,x+d*13,10,13,SO)+E(x+d*13-4,13,15,8,SB)).join('')+P(M,SO)+clip(M,P('M-90-104H-10V-88H-90Z',SB,'')+P('M58-70H130V20H58Q40-30 58-70Z','#f6a96c','')+P('M-100-34Q-50-30-46 20H-100Z','#f6a96c','')+e(12,-26,13,9,'#d5dcae'))+P(M,'none')+E(92,-30,12,11,'#ffe0c4')+P('M-90-136Q-53-144-16-136V-118Q-53-110-90-118Z',SB)+at(-53,-74,face(o.mood||'happy',16,{lid:SO})+wear(o.acc,16,{my:17,top:-58,y:-30}));
    return {all:at(0,-20,g+whiff(-98,-140,-24,1,p)+whiff(-6,-146,20,1,p+2)),seat:[22,-76]}},
   hat(o={}){// a nightcap: the cuff around the head, the foot hangs over to the right
    const H='M-46 4C-48-50-38-92 4-102C34-108 52-96 66-76L96-34C108-8 74 12 58-12L36-44C40-28 46-12 46 4Z';
    return {all:P(H,SO)+clip(H,P('M-60-40H46V-26H-60Z',SB,'')+P('M58-60L120-50V20H56L48-36Z','#f6a96c','')+P('M20-110L70-110L50-80Q36-92 14-90Z','#f6a96c','')+e(22,-62,9,6,'#d5dcae'))+P(H,'none')+E(88,-12,11,10,'#ffe0c4')+P('M-52 12Q0 2 52 12V-6Q0-16-52-6Z',SB)+at(-4,-62,face(o.mood||'happy',15,{lid:SO})+wear(o.acc,15,{my:17,top:-40,y:-28}),0,.92)+whiff(-54,-70,-22,1,o.p)+whiff(20,-112,10,1,(o.p||0)+2)}}};
  const pw=id=>({k:W[id].k,stand:o=>({...person(id,o),top:id==='king'&&!o.lost?-178:-176}),mount:o=>{const r=crawl(id,o);return r},hat:o=>({all:at(4,-20,crawl(id,{...o,flat:1}).all)})});
  const ACTORS={ama:pw('ama'),baba:pw('baba'),bao:pw('bao'),king:pw('king'),dino:DINO,pud:PUD,oct:OCT,sock:SOCK};

  return { INK, rep, E, e, P, wool, L, at, limb, skew: sk, ACTORS, ACC, TIE, SKIN, MINT, YEL, COR, SO };
});
