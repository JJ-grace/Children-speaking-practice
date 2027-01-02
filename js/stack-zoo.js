(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.stackZoo = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The 21 animals of 動物疊羅漢 (js/stack.js), as in the sketches TY said yes to on 2027-01-02, each lying on its tummy, so
  // that any one can lie on any other, a fish and a giraffe too. 0,0 is the middle of the belly line, up is minus, the
  // head is at the left. k: its size; thick: how much higher it makes the tower; hx, hy: where the head is. The head is drawn
  // after all the bodies, so no face is ever hidden. A game in another language can use them as they are.
  const INK='#7a5a48',S=`stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`,N=`fill="none" ${S}`;
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const E=(x,y,rx,ry,f,r=0,s=S)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${r?`transform="rotate(${r} ${x} ${y})"`:''} ${s}/>`;
  const e=(x,y,rx,ry,f,r=0)=>E(x,y,rx,ry,f,r,'');
  const P=(d,f,s=S)=>`<path d="${d}" fill="${f}" ${s}/>`;
  // eyes: dots, laughing arcs, or surprised
  function eyes(m,dx=16,y=-3,r=5.5){const c='#4a342a';
   if(m==='laugh')return [-dx,dx].map(x=>`<path d="M${x-8} ${y+3}q8-11 16 0" fill="none" stroke="${c}" stroke-width="4.500" stroke-linecap="round"/>`).join('');
   return [-dx,dx].map(x=>e(x,y,r,r*1.15,c)+e(x-1.8,y-2.4,2,2,'#fff')).join('')}
  const blush=(dx=27,y=9,c='#ff9d8f')=>e(-dx,y,7,4.5,c)+e(dx,y,7,4.5,c);
  function mouth(m,y=12,k=1){return m==='laugh'?`<path d="M${-9*k} ${y}h${18*k}q${-1*k} ${13*k} ${-9*k} ${13*k}t${-9*k} ${-13*k}Z" fill="#b8453f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`+e(0,y+9*k,4.5*k,3*k,'#ff9d8f')
   :`<path d="M${-7*k} ${y}q${3.5*k} ${5*k} ${7*k} 0q${3.5*k} ${5*k} ${7*k} 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`}
  const nose=(y=5,c='#5b4034',k=1)=>P(`M${-5*k} ${y-3*k}h${10*k}q0 ${6*k} ${-5*k} ${7*k}q${-5*k} ${-1*k} ${-5*k} ${-7*k}Z`,c,'');
  const BODY='M-98-22C-98-60-62-70 0-70S104-62 104-26Q104 2 74 2H-68Q-98 2-98-22Z';
  // The same outline gets the same name, so that a page drawn twice is the same text.
  const hash=(d)=>{let h=7;for(let i=0;i<d.length;i+=1)h=(h*31+d.charCodeAt(i))%2147483647;return h.toString(36)};
  const clip=(d,inner)=>{const id=`stkc-${hash(d)}`;return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`};
  const loaf=(f,inner='',belly)=>P(BODY,f)+clip(BODY,(belly?e(4,6,96,22,belly):'')+inner)+P(BODY,'none');
  // paws hang over whoever is below
  const paw=(x,f,tip,w=13,l=20)=>P(`M${x-w}-14V${l-10}a${w} ${w*.9} 0 0 0 ${2*w} 0V-14`,f)+(tip?clip(`M${x-w+2}-14V${l-10}a${w-2} ${w*.9-2} 0 0 0 ${2*w-4} 0V-14`,`<rect x="${x-w}" y="${l-10}" width="${2*w}" height="26" fill="${tip}"/>`):'');
  const paws=(f,tip,w,l)=>paw(-30,f,tip,w,l)+paw(66,f,tip,w,l);
  const ear=(x,y,rx,ry,f,i,r=0)=>E(x,y,rx,ry,f,r)+e(x,y+1,rx*.55,ry*.55,i,r);
  const tri=(s,f,i)=>`<g transform="scale(${s} 1)">${P('M12-36Q24-66 34-62Q44-54 42-22Z',f)}${P('M21-38Q28-54 32-53Q37-46 36-30Z',i,'')}</g>`;
  // [body parts behind, body, paws, head]; hx, hy = where the head is
  const A={};
  const def=(id,o)=>{A[id]=Object.assign({hx:-78,hy:-46,k:1,tail:'',paws:'',thick:64},o)};
  const head=(f,rx=44,ry=39)=>E(0,0,rx,ry,f);
  def('cat',{k:.9,tail:P('M96-30C140-26 142-74 122-84C112-88 106-76 114-72C122-64 116-48 92-50Z','#dcd7d3'),body:loaf('#dcd7d3',[0,26,52].map(x=>P(`M${x}-74v22`,'none',`stroke="#b9b1ab" stroke-width="8" stroke-linecap="round"`)).join('')),paws:paws('#dcd7d3','#fff'),
   head:m=>tri(-1,'#dcd7d3','#ffb9b0')+tri(1,'#dcd7d3','#ffb9b0')+head('#e6e1dd')+P('M0-38v12M-12-36v9M12-36v9','none','stroke="#b9b1ab" stroke-width="5" stroke-linecap="round"')+eyes(m)+blush()+nose(5,'#f2877b')+mouth(m,12)+P('M-34 4l-22-4M-34 11l-22 4M34 4l22-4M34 11l22 4','none',`stroke="${INK}" stroke-width="2.500" stroke-linecap="round"`)});
  def('dog',{k:.95,tail:P('M94-40C118-44 134-66 126-76C116-84 110-66 88-58Z','#fbe3ba'),body:loaf('#fbe3ba','','#fff6e2'),paws:paws('#fbe3ba'),
   head:m=>head('#fdebc9')+P('M-30-30C-52-42-66-20-62 6C-60 22-44 24-40 8C-38-6-34-16-26-24Z','#d89b62')+P('M30-30C52-42 66-20 62 6C60 22 44 24 40 8C38-6 34-16 26-24Z','#d89b62')+eyes(m)+blush()+nose(5)+(m==='laugh'?mouth(m,13):mouth(m,12)+P('M-5 17q5 12 10 0Z','#ff8f8f',`stroke="${INK}" stroke-width="2.500"`))});
  def('pig',{tail:`<path d="M100-38c18 6 22-18 10-16s-4 22 18 10" ${N}/>`,body:loaf('#f8b3c5','','#fccbd7'),paws:paws('#f8b3c5','#d9819a'),
   head:m=>P('M-38-16Q-46-50-32-48Q-18-44-10-34Z','#f393ac')+P('M38-16Q46-50 32-48Q18-44 10-34Z','#f393ac')+head('#fbc0cf')+eyes(m,20,-8)+blush(31,6)+E(0,7,16,11,'#f393ac')+e(-5.500,7,2.8,4,INK)+e(5.500,7,2.8,4,INK)+mouth(m,22,.9)});
  def('duck',{k:.85,tail:P('M84-56L128-78Q126-40 92-20Z','#ffd84a'),body:loaf('#ffd84a',P('M-4-46Q40-62 74-40Q62-10 30-12Q0-16-4-46Z','#ffc229')),paws:[20,64].map(x=>P(`M${x}-6L${x-15} 16Q${x} 24 ${x+15} 16Z`,'#f99a3c')).join(''),
   head:m=>P('M-6-36Q-8-58 8-58Q4-50 12-36','#ffd84a')+head('#ffdf63',42,40)+eyes(m,18,-8)+blush(30,6)+(m==='laugh'?P('M-19 8Q0-6 19 8Q14 28 0 28Q-14 28-19 8Z','#f99a3c')+P('M-10 12H10Q6 22 0 22Q-6 22-10 12Z','#b8453f',''):P('M-21 10Q0-8 21 10Q0 24-21 10Z','#f99a3c')+P('M-15 11Q0 15 15 11','none',`stroke="${INK}" stroke-width="2.500"`))});
  def('fish',{k:.95,hx:-52,hy:-36,thick:66,tail:P('M84-34Q112-76 140-72Q128-38 140-2Q110 0 84-34Z','#f57f2e')+P('M108-50l18-10M108-20l18 8','none',`stroke="${INK}" stroke-width="3" stroke-linecap="round"`)+P('M-20-64Q14-92 48-66Z','#f57f2e'),
   body:P('M-112-34C-104-64-62-74-10-74C50-74 92-56 100-34C92-10 50 4-10 4C-62 4-104-6-112-34Z','#fba24d')+P('M-104-22C-70-4 40-2 78-16C50 0 20 2-10 2C-60 2-94-4-104-22Z','#ffe0b0','')+[[20,-48],[20,-24],[46,-48],[46,-24],[68,-36]].map(([x,y])=>P(`M${x}-0`.replace('-0',` ${y-9}`)+'q12 9 0 18','none',`stroke="#dd7420" stroke-width="4" stroke-linecap="round"`)).join(''),
   paws:P('M-16-18Q-6 12 20 12Q22-8 8-20Z','#f57f2e'),
   head:m=>P('M-62 2C-52-28-18-42 30-40Q50-4 36 40C-16 40-52 28-62 2Z','#ffb061')+clip('M-62 2C-52-28-18-42 30-40Q50-4 36 40C-16 40-52 28-62 2Z',e(0,46,80,26,'#ffe0b0'))+P('M-62 2C-52-28-18-42 30-40Q50-4 36 40C-16 40-52 28-62 2Z','none')+`<g transform="translate(-8 2)">`+eyes(m,18,-6)+blush(28,7,'#ff7f5e')+mouth(m,8)+'</g>'});
  def('rabbit',{k:.9,tail:E(106,-34,17,17,'#fff'),body:loaf('#fffaf3','','#fff'),paws:paws('#fffaf3'),
   head:m=>ear(-20,-60,13,34,'#fffaf3','#ffc3c0',-14)+ear(22,-60,13,34,'#fffaf3','#ffc3c0',16)+head('#fffdf8',42,38)+eyes(m)+blush()+nose(4,'#f2877b')+mouth(m,11)});
  def('cow',{k:1.05,tail:`<path d="M98-44Q130-44 126-12" ${N}/>`+E(126,-4,8,13,'#6b4a3a'),body:loaf('#fffdf8',e(10,-56,30,20,'#5f5350')+e(72,-26,22,18,'#5f5350')+e(-22,-4,20,12,'#5f5350')),paws:paws('#fffdf8','#8d7468'),
   head:m=>P('M-24-30Q-44-38-40-60Q-26-54-14-36Z','#ffe3a6')+P('M24-30Q44-38 40-60Q26-54 14-36Z','#ffe3a6')+E(-50,-14,16,9,'#fffdf8',18)+E(50,-14,16,9,'#fffdf8',-18)+head('#fffdf8')+clip('M0-39A44 39 0 0 1 44 0A44 39 0 0 1 20 34Q6-10 0-39Z',e(28,-20,24,24,'#5f5350'))+E(0,0,44,39,'none')+(m==='laugh'?eyes(m,18,-9).replace(/M10 [^"]*/,x=>x)+P('M10-6q8-11 16 0','none','stroke="#fff" stroke-width="4.5" stroke-linecap="round"'):e(18,-8,9,9.500,'#fff')+eyes(m,18,-8))+E(0,17,29,17,'#ffb7bd')+e(-10,12,3.2,4,INK)+e(10,12,3.2,4,INK)+mouth(m,20,.8)});
  def('bird',{k:.8,tail:P('M84-52L134-72L128-50L138-40L90-20Z','#3d8ed6'),body:loaf('#69b5f0',P('M0-48Q44-64 78-38Q66-8 34-10Q6-14 0-48Z','#3d8ed6'),'#fff1df'),paws:[22,62].map(x=>`<path d="M${x}-4v16M${x-9} 19l9-8 9 8" fill="none" stroke="#e98a2b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join(''),
   head:m=>P('M-4-36Q-12-62 4-66Q2-56 12-60Q8-50 14-36','#3d8ed6')+head('#69b5f0',42,40)+clip('M0-40A42 40 0 0 1 0 40A42 40 0 0 1 0-40',e(0,26,32,26,'#fff1df'))+E(0,0,42,40,'none')+eyes(m,18,-7)+blush(30,7)+(m==='laugh'?P('M-10 3H10L0 20Z','#b8453f')+P('M-11 4L0-6L11 4Z','#ffb52e'):P('M-11 3Q0-6 11 3L0 16Z','#ffb52e'))});
  def('monkey',{tail:`<path d="M92-20C140-10 150-60 124-68C106-72 104-50 118-50" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M92-20C140-10 150-60 124-68C106-72 104-50 118-50" fill="none" stroke="#b47a4b" stroke-width="9.500" stroke-linecap="round"/>`,body:loaf('#b47a4b','','#f7d3a8'),paws:paws('#b47a4b','#f7d3a8'),
   head:m=>ear(-46,-2,17,18,'#b47a4b','#f7d3a8')+ear(46,-2,17,18,'#b47a4b','#f7d3a8')+head('#b47a4b',43,40)+P('M0-16C10-30 36-26 33 0C34 26 18 34 0 34S-34 26-33 0C-36-26-10-30 0-16Z','#fbdcb4','')+eyes(m,15,-4)+blush(25,9)+e(-3,7,2,2.500,INK)+e(3,7,2,2.500,INK)+mouth(m,15,1.1)});
  const long=(f,muz,m,x='')=>P('M-34-20C-36-44 36-44 34-20L30 18Q28 40 0 40Q-28 40-30 18Z',f)+x+E(0,24,31,20,muz)+e(-11,17,3.2,4,INK)+e(11,17,3.2,4,INK)+mouth(m,26,.9);
  def('horse',{k:1.08,tail:P('M92-58C132-66 142-22 124 6C120-10 112-16 90-28Z','#7c4a2e'),body:loaf('#d99b61'),paws:paws('#d99b61','#7c4a2e'),
   head:m=>P('M-30-30Q-40-58-26-62Q-14-52-12-36Z','#d99b61')+P('M30-30Q40-58 26-62Q14-52 12-36Z','#d99b61')+long('#d99b61','#f3c999',m,P('M-16-38Q-14-62 6-60Q20-52 12-34Q14-14 2-12Q2-26-16-38Z','#7c4a2e')+eyes(m,21,-8))+blush(33,4)});
  const wool=(cx,cy,rx,ry,n,r,f)=>{const p=Array.from({length:n},(_,i)=>{const a=i/n*6.2832;return [cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]});let d=`M${p[0].map(v=>v.toFixed(1))}`;for(let i=1;i<=n;i++)d+=`A${r} ${r} 0 0 1 ${p[i%n].map(v=>v.toFixed(1))}`;return P(d+'Z',f)};
  def('sheep',{tail:E(106,-36,14,12,'#fffaf0'),body:wool(3,-35,96,33,14,23,'#fffaf0')+[[0,-46],[34,-28],[62,-48]].map(([x,y])=>`<path d="M${x-9} ${y}a9 9 0 0 1 18 0" fill="none" stroke="#dccfbd" stroke-width="4" stroke-linecap="round"/>`).join(''),paws:paws('#f3cfae','#8d6b58',11,20),
   head:m=>E(-46,-4,17,9,'#f3cfae',-16)+E(46,-4,17,9,'#f3cfae',16)+head('#f9dcc0',39,37)+wool(0,-28,30,13,9,13,'#fffaf0')+eyes(m,15,0)+blush(26,11)+nose(8,'#8d6b58',.8)+mouth(m,15,.9)});
  def('chicken',{k:.85,tail:P('M80-54Q96-96 118-90Q112-76 130-76Q120-62 132-54Q116-30 88-24Z','#fffdf8'),body:loaf('#fffdf8',P('M0-46Q40-62 72-40Q62-12 32-12Q4-16 0-46Z','#f3e7d5',`stroke="${INK}" stroke-width="3.500"`)),paws:[22,62].map(x=>`<path d="M${x}-4v16M${x-10} 20l10-9 10 9" fill="none" stroke="#f0932f" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/>`).join(''),
   head:m=>P('M-22-32Q-30-58-12-54Q-6-72 6-56Q22-64 20-34Z','#ef5350')+head('#fffdf8',41,40)+eyes(m,18,-7)+blush(30,6)+P('M-7 16Q-12 34 0 34Q12 34 7 16Z','#ef5350')+(m==='laugh'?P('M-11 4H11L0 20Z','#b8453f')+P('M-12 5L0-5L12 5Z','#ffb52e'):P('M-13 5Q0-7 13 5L0 17Z','#ffb52e'))});
  def('lion',{k:1.05,tail:`<path d="M98-36Q132-34 128-64" ${N} style="stroke-width:5"/>`+P('M128-58Q110-74 130-90Q148-74 128-58Z','#b96f35'),body:loaf('#f8c162','','#fde2a8'),paws:paws('#f8c162','#fde2a8'),
   head:m=>wool(0,0,49,46,12,17,'#c97c3c')+ear(-30,-30,12,12,'#f8c162','#fde2a8')+ear(30,-30,12,12,'#f8c162','#fde2a8')+head('#fbcb72',37,34)+e(0,15,17,13,'#fff3d8')+eyes(m,16,-5)+blush(27,7)+nose(7)+mouth(m,14,.9)});
  def('elephant',{k:1.18,tail:`<path d="M100-44Q124-38 118-14" ${N}/>`+E(118,-8,5,8,'#7f92bd'),body:loaf('#a9bbe2','','#c3d1ef'),paws:paws('#a9bbe2','#f6f0e4',15,18),
   head:m=>ear(-48,-8,29,35,'#a9bbe2','#ffc0cb',-8)+ear(48,-8,29,35,'#a9bbe2','#ffc0cb',8)+head('#b4c5ea',39,38)+eyes(m,19,-8)+blush(28,5)+P('M-11 2C-12 26-14 38-32 34C-42 30-46 40-38 47C-14 56 8 44 11 2Z','#b4c5ea')+P('M-8 16h14M-9 26h13','none','stroke="#8fa2cd" stroke-width="3" stroke-linecap="round"')+(m==='laugh'?P('M13 15q9 4 15-3q0 14-9 13q-6-2-6-10Z','#b8453f',`stroke="${INK}" stroke-width="3"`):P('M14 17q7 3 12-4','none',`stroke="${INK}" stroke-width="3" stroke-linecap="round"`))});
  def('panda',{tail:E(106,-30,13,13,'#fffdf8'),body:loaf('#fffdf8',P('M-66-76H-18V8H-66Z','#57504f','')+P('M66-76H120V8H66Z','#57504f','')),paws:paws('#57504f'),
   head:m=>E(-32,-31,15,15,'#57504f')+E(32,-31,15,15,'#57504f')+head('#fffdf8',45,40)+e(-18,-3,12,14,'#57504f',28)+e(18,-3,12,14,'#57504f',-28)+(m==='laugh'?[-17,17].map(x=>P(`M${x-7} 0q7-10 14 0`,'none','stroke="#fff" stroke-width="4.5" stroke-linecap="round"')).join(''):[-16,16].map(x=>e(x,-4,4.5,5,'#fff')+e(x,-3,2.800,3.300,'#2f2624')).join(''))+blush(32,13)+nose(8)+mouth(m,15)});
  const st=(l,c='#5b4034',w=8)=>P(l,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round"`);
  def('tiger',{k:1.05,tail:`<path d="M94-22C138-16 142-54 130-76" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M94-22C138-16 142-54 130-76" fill="none" stroke="#f9a13c" stroke-width="12" stroke-linecap="round"/>`+st('M126-27l7 8M132-44l10 1'),body:loaf('#f9a13c',st('M-4-74v24M22-74v32M48-74v24M74-74v30M22 4v-14M64 4v-14'),''),paws:paws('#f9a13c','#fff6e6'),
   head:m=>ear(-31,-29,15,14,'#f9a13c','#fff0dc')+ear(31,-29,15,14,'#f9a13c','#fff0dc')+head('#fbab4c',45,40)+st('M0-37v15M-12-35v9M12-35v9M-42-4h10M-41 8h9M42-4h-10M41 8h-9','#5b4034',6)+e(-9,15,13,11,'#fff6e6')+e(9,15,13,11,'#fff6e6')+eyes(m,17,-6)+blush(28,7)+nose(7,'#f2877b')+mouth(m,14)});
  def('bear',{tail:E(104,-38,12,12,'#a06a42'),body:loaf('#a06a42','','#c69167'),paws:paws('#a06a42','#c69167'),
   head:m=>ear(-32,-30,16,15,'#a06a42','#e0b28a')+ear(32,-30,16,15,'#a06a42','#e0b28a')+head('#ad764d',45,40)+e(0,14,19,15,'#efd0ac')+eyes(m,18,-6)+blush(31,7)+nose(7)+mouth(m,14)});
  def('frog',{k:.85,tail:E(84,-26,30,30,'#74c365'),body:loaf('#86cf72','','#e6f5c6'),paws:[-30,70].map(x=>P(`M${x-9}-10V8Q${x-22} 14 ${x-16} 22H${x+16}Q${x+22} 14 ${x+9} 8V-10`,'#86cf72')).join(''),
   head:m=>E(-24,-32,17,17,'#8fd67b')+E(24,-32,17,17,'#8fd67b')+P('M-48 4C-48-44 48-44 48 4C48 30 26 38 0 38S-48 30-48 4Z','#8fd67b')+(m==='laugh'?eyes(m,24,-31):e(-24,-33,10,10,'#fff')+e(24,-33,10,10,'#fff')+eyes(m,23,-32,5.5))+blush(34,5)+(m==='laugh'?P('M-25 7H25Q18 30 0 30T-25 7Z','#b8453f'):P('M-28 6Q0 30 28 6','none'))+e(-4,-6,2,2,INK)+e(4,-6,2,2,INK)});
  const spots=(l,c)=>l.map(([x,y,a,b,r])=>e(x,y,a,b,c,r)).join('');
  def('giraffe',{k:1.02,hx:-116,hy:-92,tail:`<path d="M100-44Q124-40 120-14" ${N}/>`+E(120,-6,6,10,'#a8622f'),
   body:P('M-98-6L-132-84L-98-98L-40-52Z','#fbcf5b')+spots([[-104,-58,9,12,-20],[-76,-44,10,8,30]],'#cf8a3c')+loaf('#fbcf5b',spots([[-50,-20,15,12,20],[-8,-52,17,11,0],[10,-16,14,10,10],[44,-46,15,13,-20],[74,-18,14,12,0],[86,-54,11,9,0]],'#cf8a3c')),paws:paws('#fbcf5b','#a8622f'),
   head:m=>`<g transform="scale(.9)">`+P('M-15-34l-4-22M15-34l4-22','none')+E(-19,-58,7,7,'#a8622f')+E(19,-58,7,7,'#a8622f')+E(-42,-24,17,9,'#fbcf5b',20)+E(42,-24,17,9,'#fbcf5b',-20)+long('#fbcf5b','#ffe9bd',m,e(0,-32,10,6,'#cf8a3c')+eyes(m,20,-9))+blush(32,4)+`</g>`});
  def('zebra',{k:1.05,tail:`<path d="M98-42Q130-40 126-12" ${N}/>`+E(126,-4,8,13,'#4f4746'),body:loaf('#fffdf8',st('M-34-76Q-26-40-36 6M-6-76Q4-40-6 6M22-76Q32-40 22 6M50-76Q60-40 50 6M78-76Q88-40 80 6','#4f4746',11)),paws:paws('#fffdf8','#4f4746'),
   head:m=>P('M-30-30Q-40-58-26-62Q-14-52-12-36Z','#fffdf8')+P('M30-30Q40-58 26-62Q14-52 12-36Z','#fffdf8')+long('#fffdf8','#6b6160',m,st('M-35-13l9-4M35-13l-9-4M-32 4h8M32 4h-8','#4f4746',6)+P('M-10-36Q-14-64 0-66Q14-64 10-36Q6-20 0-16Q-6-20-10-36Z','#4f4746')+eyes(m,18,-7)).replace(new RegExp(`(cx="-?11" cy="17"[^>]*fill=")${INK}`,'g'),'$1#fff').replace(/(M-6.3[^>]*stroke=")#7a5a48/,'$1#fff')+blush(34,8)});
  def('snake',{k:.95,hx:-84,hy:-56,tail:P('M92-16Q128-10 142-34Q138 4 90 4Z','#7cc96b'),
   body:P('M-84-52Q-84-72-52-72H62Q92-72 92-54T62-36H-52Q-84-36-84-52Z','#8ed67c')+P('M-106-18Q-106-40-70-40H76Q108-40 108-18T76 4H-70Q-106 4-106-18Z','#7cc96b')+spots([[-40,-55,10,7,0],[0,-55,10,7,0],[40,-55,10,7,0]],'#4fa653')+spots([[-60,-18,12,8,0],[-16,-18,12,8,0],[28,-18,12,8,0],[72,-18,12,8,0]],'#f4f0a8'),paws:'',
   head:m=>P('M-16 26Q-20 42-2 44Q30 42 26 14','#8ed67c')+head('#8ed67c',42,34)+e(-18,-24,6,4,'#4fa653',-20)+e(16,-25,7,4,'#4fa653',20)+eyes(m,19,-5)+blush(31,7)+(m==='laugh'?mouth(m,8):P('M-10 9q10 8 20 0','none',`stroke="${INK}" stroke-width="3" stroke-linecap="round"`)+P('M0 13v11l-5 6M0 24l5 6','none','stroke="#e8554f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"'))});

  const ids = Object.keys(A);
  const thick = (id) => A[id].thick * A[id].k;
  // What is behind (tail, body, paws) and the head, apart. mood: happy or laugh.
  function part(id, which, mood, flip) {
    const a = A[id];
    const inner = which === "head" ? `<g transform="translate(${a.hx} ${a.hy})">${a.head(mood)}</g>` : a.tail + a.body + a.paws;
    return `<g transform="scale(${flip ? -a.k : a.k} ${a.k})">${inner}</g>`;
  }
  const animal = (id, mood, flip) => part(id, "back", mood, flip) + part(id, "head", mood, flip);

  // ---------- the tower ----------
  const SIDE = [0, 7, -6, 8, -4, 6, -8, 5, -5, 3];
  const PAWS = 16; // the paws of the lowest one hang down this much
  const height = (layers) => PAWS + layers.reduce((sum, id) => sum + thick(id), 0);
  const spot = (layers, index) => [SIDE[index % 10], -height(layers.slice(0, index)), 0];
  // Where each lies after the fall, a soft heap. Even ones look to the left and are at the left side.
  const HEAP = [[-150, -6, -5], [150, -6, 6], [-42, 30, 2], [62, 26, -3], [-128, -92, -10], [130, -96, 10], [-26, -126, -4], [64, -176, 6], [-60, -214, -9], [28, -286, 5]];
  const place = ([x, y, r]) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r}deg)`;
  const one = (layers, index, which, mood) => `<g class="zoo-one" data-${which === "back" ? "layer" : "head"}="${layers[index]}" style="--i:${index};--bend:${(index * index * 0.55).toFixed(1)};transform:${place(spot(layers, index))}"><g class="stk-layer">${part(layers[index], which, mood, index % 2 === 1)}</g></g>`;

  const MAT = `<g class="zoo-mat"><g transform="translate(0 4)">${P("M-318-26C-350-60-300-84-262-74H262C300-84 350-60 318-26C346 30 322 86 262 72Q0 96-262 72C-322 86-346 30-318-26Z", "#ffd3e2")}<path d="M-296 46Q0 84 296 46" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 17"/></g></g>`;
  const STAR = "M0-30C5-30 9-14 13-12S32-12 33-6 20 8 20 13 26 30 20 33 4 24 0 24-15 36-20 33-20 18-20 13-35-1-33-6-17-10-13-12-5-30 0-30Z";
  const star = `<g class="zoo-star"><circle r="44" fill="#fff3b0" opacity=".35"/>${P(STAR, "#ffd84a")}<g transform="translate(0 2) scale(.62)">${eyes("laugh", 14, -2)}${blush(24, 9)}${mouth("laugh", 9, 0.9)}</g></g>`;

  // 0,0 is where the lowest one lies on the grass. end: the pet on top, with the star when all ten are there, and the mat.
  function tower(layers, end, pet, all) {
    const mood = end ? "laugh" : "happy";
    const row = (which) => layers.map((_, index) => one(layers, index, which, mood)).join("");
    const n = layers.length;
    const top = end && n ? `<g class="zoo-one zoo-top" style="--i:${n};--bend:${(n * n * 0.55).toFixed(1)};transform:${place([0, -height(layers), 0])}"><g class="stk-layer">${all ? `<g transform="translate(44 -72) scale(1.15)">${star}</g>` : ""}<image href="${pet}" x="-112" y="-112" width="118" height="118"/></g></g>` : "";
    return `${end && n ? MAT : ""}<g class="stk-pile"><g class="zoo-backs">${row("back")}</g><g class="zoo-heads">${row("head")}</g>${top}</g>`;
  }
  // The places after the fall, for css to move them to.
  function fallen(n) {
    const slots = HEAP.slice(0, n);
    const top = slots.reduce((best, slot) => (slot[1] < best[1] ? slot : best));
    return { each: slots.map(place), top: place([top[0] + 26, top[1] - 60, 4]), high: 190 - top[1] };
  }

  // ---------- where it is ----------
  const tree = (x, k) => `<g transform="translate(${x} 128) scale(${k})">${P("M-10 0L-7-60H7L10 0Z", "#c08f63")}${wool(0, -96, 44, 40, 10, 20, "#a5d98a")}</g>`;
  const hills = `<svg class="zoo-hills" viewBox="0 0 360 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><path d="M-400 130V96Q90 62 200 96T800 84V130Z" fill="#cdebb0"/>${tree(36, 0.62)}${tree(338, 0.78)}</svg>`;
  const balloon = (x, y, c) => `${E(x, y, 17, 21, c, 0, `stroke="${INK}" stroke-width="3"`)}${e(x - 5, y - 7, 4, 5, "#fff")}`;
  // The pet holds them when the tower gets too high for it.
  const balloons = `<svg class="zoo-balloons" viewBox="0 0 100 78" aria-hidden="true" focusable="false"><path d="M56 78L26 46M56 78L54 36M56 78L82 48" stroke="${INK}" stroke-width="2"/>${balloon(24, 28, "#ff9db4")}${balloon(82, 30, "#8fd0f5")}${balloon(53, 23, "#ffd95f")}</svg>`;

  return { INK, S, E, e, P, clip, wool, ids, animal, part, one, tower, height, fallen, hills, balloons };
});
