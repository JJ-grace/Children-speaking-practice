(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./stack-zoo.js") : root.BOBO.stackZoo, inNode ? require("./stack-monster.js") : root.BOBO.stackMonster);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.stackMonsterArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (zoo, rules) {
  // The drawings of 做小怪獸 (js/stack-monster.js has its rules), as in the sketches TY said yes to on 2027-01-02. A monster
  // stands on 0,0, up is minus. It has to look friendly, and like no monster anybody knows: never one single eye.
  const { INK, S, E, e, P, clip, wool } = zoo;
  // The colours of the ice cream game too, so that a word always looks the same.
  const C = { red: "#f0584b", blue: "#58b6ee", yellow: "#ffda4b", green: "#6fc76a", black: "#4b4651", white: "#fffefa", pink: "#ffa3c7", purple: "#ab84de", "orange-color": "#ff9b3f", brown: "#9c6c4a" };
  const arcs=(cx,cy,rx,ry,n,r)=>{const p=Array.from({length:n},(_,i)=>{const a=i/n*6.2832-1.57;return [(cx+Math.cos(a)*rx).toFixed(1),(cy+Math.sin(a)*ry).toFixed(1)]});return 'M'+p[0]+p.map((_,i)=>`A${r} ${r} 0 0 1 ${p[(i+1)%n]}`).join('')+'Z'};
  // top, eye line, half width at the arms (arm y), ears [x,y,turn]
  const SH={
   round:{d:'M0-196C66-196 98-150 98-104C98-44 62-14 0-14S-98-44-98-104C-98-150-66-196 0-196Z',top:-194,eye:-128,w:93,arm:-84,ear:[64,-172,32]},
   tall:{d:'M0-226C56-226 78-186 78-130V-64C78-30 52-14 0-14S-78-30-78-64V-130C-78-186-56-226 0-226Z',top:-224,eye:-160,w:78,arm:-92,ear:[50,-200,28]},
   drop:{d:'M0-214C34-214 48-184 60-150C74-112 104-98 104-62C104-26 68-14 0-14S-104-26-104-62C-104-98-74-112-60-150C-48-184-34-214 0-214Z',top:-212,eye:-142,w:96,arm:-76,ear:[36,-194,24]},
   square:{d:'M-58-194Q0-204 58-194Q88-190 90-158Q98-104 90-46Q86-16 56-14H-56Q-86-16-90-46Q-98-104-90-158Q-88-190-58-194Z',top:-198,eye:-134,w:93,arm:-86,ear:[66,-184,30]},
   fluffy:{d:arcs(0,-104,76,74,13,20),top:-196,eye:-126,w:92,arm:-84,ear:[60,-170,32]},
  };
  const EYES={ // always two or more: the word is eyes
   two:(m)=>eye(-27,0,19,m)+eye(27,0,19,m),
   three:(m)=>eye(-38,6,16,m)+eye(0,-10,19,m)+eye(38,6,16,m),
   stalk:(m,f)=>P('M-34 8C-34-20-38-36-40-52M34 8C34-20 38-36 40-52','none',`stroke="${INK}" stroke-width="18" stroke-linecap="round"`)+P('M-34 8C-34-20-38-36-40-52M34 8C34-20 38-36 40-52','none',`stroke="${f}" stroke-width="10.500" stroke-linecap="round"`)+eye(-41,-64,20,m)+eye(41,-64,20,m),
   big:(m)=>eye(-26,0,25,m)+eye(26,0,25,m),
   uneven:(m)=>eye(-26,0,25,m)+eye(30,4,16,m)};
  function eye(x,y,r,m){return m==='laugh'?E(x,y,r,r,'#fff')+`<path d="M${x-r*.5} ${y+3}q${r*.5}-${r*.7} ${r} 0" fill="none" stroke="#4a342a" stroke-width="5" stroke-linecap="round"/>`:E(x,y,r,r,'#fff')+e(x+1,y+1,r*.56,r*.6,'#4a342a')+e(x-r*.14,y-r*.2,r*.2,r*.2,'#fff')}
  const MOUTH={
   tooth:()=>{const d='M-26-2Q0 6 26-2Q24 24 0 24T-26-2Z';return P(d,'#b8453f')+clip(d,e(0,24,13,8,'#ff9d9d')+P('M-7-4h14v13q-7 4-14 0Z','#fff',''))+P(d,'none')},
   open:()=>{const d='M-28-2H28Q24 32 0 32T-28-2Z';return P(d,'#b8453f')+clip(d,e(0,28,17,13,'#ff9d9d')+`<rect x="-14" y="-4" width="28" height="10" rx="3" fill="#fff"/>`)+P(d,'none')},
   two:()=>{const d='M-34-2Q0 10 34-2Q30 30 0 30T-34-2Z';return P(d,'#b8453f')+clip(d,e(0,30,18,10,'#ff9d9d')+P('M-20-4h13v13q-6 4-13 0ZM7-4h13v13q-6 4-13 0Z','#fff',''))+P(d,'none')}};
  const NOSE={ // always with nostrils
   pig:(f)=>E(0,0,18,12,f)+e(-6,0,3,4.2,INK)+e(6,0,3,4.2,INK),
   big:(f)=>E(0,-3,19,16,f)+e(-7,4,3.4,3.6,INK)+e(7,4,3.4,3.6,INK)+e(-6,-11,5,3.400,'#fff').replace('/>',' opacity=".75"/>')};
  const EAR={ // drawn upright, foot at 0,0
   round:(f,i)=>E(0,-18,24,24,f)+e(0,-16,13,13,i),cat:(f,i)=>P('M-24 6Q-18-44-2-50Q16-42 24 6Z',f)+P('M-12 2Q-8-28-1-32Q8-26 12 2Z',i,''),
   bunny:(f,i)=>E(0,-36,16,42,f)+e(0,-36,8,29,i),fin:(f,i)=>P('M-20 8Q-30-34 4-52Q4-36 18-34Q14-22 26-14Q16-4 20 8Z',f)+P('M-8 2Q-8-22 2-34M6 2Q6-12 12-20','none',`stroke="${i}" stroke-width="5" stroke-linecap="round"`)};
  const HAND={ // arm from 0,0 outwards to the right, hand up; always with fingers
   five:(f)=>arm(f)+P('M42-14C34-18 22-26 20-34C20-43 31-43 38-35C34-48 32-64 41-65C49-66 50-54 52-44C52-58 54-74 62-73C71-72 67-56 65-45C70-56 77-67 84-62C91-56 82-44 77-37C84-42 92-43 93-35C93-26 82-22 76-15C68-4 52-6 42-14Z',f),
   three:(f)=>arm(f)+P('M42-16C24-20 18-38 28-44C38-48 42-40 45-35C39-54 43-72 53-72C63-72 63-56 61-40C67-54 77-62 83-54C89-44 77-28 70-19C62-10 50-10 42-16Z',f)};
  const arm=(f)=>P('M-10 2Q28 14 50-20','none',`stroke="${INK}" stroke-width="27" stroke-linecap="round"`)+P('M-10 2Q28 14 50-20','none',`stroke="${f}" stroke-width="19" stroke-linecap="round"`);
  const FOOT={ // the sole with its five toes, as on the picture the word is learned with; the heel at 0,0, the big toe at the right
   bare:(f,i)=>[[-29,-47,5],[-22,-56,5.8],[-12,-62,6.6],[0,-64,7.4]].map(([x,y,r])=>E(x,y,r,r*1.08,f)).join('')+E(15,-61,9.5,11,f)+P('M0 3C-15 3-19-8-17-20C-16-28-25-34-24-44C-22-58 23-60 24-46C25-34 16-28 17-18C18-6 14 3 0 3Z',f)+e(1,-42,15,8,i)+e(0,-9,9,6.5,i)};
  const HAIR={
   long:(f)=>P('M-4-34C-40-36-60-12-61 20Q-62 44-76 52Q-52 60-43 40Q-40 20-24 8Q-6-4 4-16Q14 4 32 12Q43 22 45 42Q54 60 76 52Q62 44 61 20C60-12 36-36-4-34Z',f)+`<path d="M4-16Q0-26-6-30M-22-10Q-44 2-51 26M28-10Q46 2 52 26" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".55"/>`,spike:(f)=>P('M-40 14Q-52-4-54-24Q-38-20-30-8Q-32-32-24-48Q-10-38-6-18Q0-40 14-54Q22-38 18-16Q30-28 46-32Q48-8 38 14Q0-2-40 14Z',f),sprout:(f)=>P('M0 8V-18','none')+P('M0-16Q-40-16-42-46Q-6-48 0-16Z',f)+P('M0-16Q40-16 42-46Q6-48 0-16Z',f),swirl:(f)=>P('M-30 10Q-40-20-8-26Q-20-50 12-58Q4-44 20-36Q40-18 30 10Q0-2-30 10Z',f)};
  const TAIL={ // from 0,0 outwards to the right
   dragon:(f,i)=>P('M14-22L26-46L38-22ZM34-26L52-50L58-26ZM54-38L76-54L74-32Z',i==='#fff3e2'?'#fff3e2':i)+P('M0-26Q40-18 58-34Q72-48 84-82Q104-44 84-14Q60 14 0 14Z',f),curl:(f)=>P('M-6 0C50 6 74-20 66-46C58-66 34-56 40-42C44-34 54-38 52-42','none',`stroke="${INK}" stroke-width="22" stroke-linecap="round"`)+P('M-6 0C50 6 74-20 66-46C58-66 34-56 40-42C44-34 54-38 52-42','none',`stroke="${f}" stroke-width="14" stroke-linecap="round"`),
   pom:(f,i)=>P('M-6 2Q40 4 58-28','none',`stroke="${INK}" stroke-width="19" stroke-linecap="round"`)+P('M-6 2Q40 4 58-28','none',`stroke="${f}" stroke-width="11" stroke-linecap="round"`)+wool(64,-44,18,17,8,10,i)};
  const WINGS={ // the right one; mirrored for the left
   feather:(f)=>P('M0 0C10-50 46-74 100-70C102-56 96-50 90-46C98-36 90-26 80-24C84-12 72-4 62-6C58 8 20 16 0 0Z',f)+P('M34-30Q56-44 84-46M34-16Q54-26 74-24','none',`stroke="${INK}" stroke-width="3" stroke-linecap="round"`),
   butterfly:(f,i)=>P('M0-4C20-70 80-86 94-56C102-30 70-14 44-10C80-6 84 26 58 32C32 36 8 16 0-4Z',f)+e(66,-50,13,12,i)+e(54,12,8,8,i),
   dragon:(f,i)=>P('M0 0C6-44 40-74 92-76C84-62 86-50 92-40Q76-44 68-28Q54-32 44-12Q28-14 0 0Z',f)+P('M14-18Q44-52 84-68M26-16Q46-38 72-36','none',`stroke="${i}" stroke-width="4" stroke-linecap="round"`)};
  const mir=(g)=>`<g transform="scale(-1 1)">${g}</g>`;const at=(x,y,g,r=0,k=1)=>`<g transform="translate(${x} ${y})${r?` rotate(${r})`:''}${k!==1?` scale(${k})`:''}">${g}</g>`;
  const inner=c=>c==='white'?'#ffd9df':c==='black'?'#b9aeb0':'#fff3e2';
  // one: what js/stack-monster.js state() gives. mood: happy or laugh; dance: arms up and one foot in the air; fresh: what was just put on.
  function monster(one,{mood='happy',dance=false,fresh=''}={}){const s=SH[one.shape],p=one.parts,body=one.body?C[one.body]:'#f4ead9',pr=(q)=>[C[q[1]],inner(q[1])];
   const up=dance?-16:0,put=(name,g)=>`<g class="mon-part${fresh===name?' fresh':''}" data-part="${name}"><g class="stk-layer">${g}</g></g>`;
   let g='';
   if(p.wings){const w=WINGS[p.wings[0]](...pr(p.wings));g+=put('wings',at(s.w*.72,s.arm-26+up,w,dance?-10:0)+at(-s.w*.72,s.arm-26+up,mir(w),dance?10:0))}
   if(p.tail)g+=put('tail',at(s.w*.74,-34+up,TAIL[p.tail[0]](C[p.tail[1]],p.tail[1]==='white'?'#ffd9df':'#fff3e2')));
   const foot=p.foot&&FOOT[p.foot[0]](...pr(p.foot)),fx=s.w*.48;
   g+=`<g transform="translate(0 ${up}) rotate(${dance?-6:0} 0 -60)">`;
   if(p.ear){const q=EAR[p.ear[0]](...pr(p.ear));g+=put('ear',at(s.ear[0],s.ear[1]+14,q,s.ear[2])+at(-s.ear[0],s.ear[1]+14,mir(q),-s.ear[2]))}
   if(p.hand){const h=HAND[p.hand[0]](...pr(p.hand));g+=put('hand',at(s.w-10,s.arm,h,dance?-38:6)+at(-s.w+10,s.arm,mir(h),dance?18:-6))}
   const blank=P(s.d,'#f4ead9','stroke="#b9a48f" stroke-width="4" stroke-linejoin="round" stroke-dasharray="11 10" stroke-linecap="round"');
   if(!one.body||fresh==='body')g+=blank;
   if(one.body)g+=put('body',P(s.d,body)+clip(s.d,`<path d="M${-s.w*.72} ${s.top*.62}Q${-s.w*.66} ${s.top*.86} ${-s.w*.32} ${s.top*.93}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".5"/>`)+P(s.d,'none'));
   if(one.spots)g+=put('spots',clip(s.d,[[-70,-62,15],[72,-60,12],[-58,-172,13],[62,-176,11],[-84,-112,9],[84,-118,13],[-44,-34,10],[50,-32,13]].map(([x,y,r])=>e(x*(s.w/93),y*(s.top/-196),r,r*.9,C[one.spots])).join(''))+P(s.d,'none'));
   if(one.belly)g+=put('belly',clip(s.d,E(0,-24,52,38,C[one.belly],0,`stroke="${INK}" stroke-width="3" stroke-opacity=".35"`))+P(s.d,'none'));
   if(p.hair)g+=put('hair',at(0,s.top+(p.hair[0]==='long'?16:6),HAIR[p.hair[0]](C[p.hair[1]])));
   const ey=s.eye;
   g+=e(-52*(s.w/93),ey+30,11,7,'#ff8f8f')+e(52*(s.w/93),ey+30,11,7,'#ff8f8f');
   if(p.eyes)g+=put('eyes',at(0,ey,EYES[p.eyes[0]](mood,body)));
   if(p.nose)g+=put('nose',at(0,ey+30,NOSE[p.nose[0]](...pr(p.nose)),0,.95));
   if(p.mouth)g+=put('mouth',at(0,ey+(p.nose?48:38),MOUTH[mood==='laugh'&&p.mouth[0]!=='two'?'open':p.mouth[0]](),0,.95));
   if(foot)g+=put('foot',at(-fx,2,foot,-14,.92)+(dance?at(fx+8,-20,mir(foot),34,.92):at(fx,2,mir(foot),14,.92)));
   return g+'</g>'}
  // the cards: one part, big, told apart at a glance. Ear, hair and tail sit on a pale piece of the body.
  const pale=(d)=>P(d,'#f6eee2',`stroke="#cdbba6" stroke-width="3.500" stroke-linejoin="round"`);
  const shy=`<path d="M-22 8q6 6 12 0M10 8q6 6 12 0" fill="none" stroke="#cdbba6" stroke-width="3.500" stroke-linecap="round"/>`;
  const CARD={
   eyes:(k,c)=>['-62 -44 124 88',EYES.big()],
   nose:(k,c)=>['-64 -62 128 124',pale('M0-56C38-56 58-30 58 0S38 56 0 56S-58 30-58 0S-38-56 0-56Z')+at(0,4,NOSE[k](...pr2(c)),0,1.9)],
   mouth:(k)=>['-54 -40 108 88',at(0,-16,MOUTH[k](),0,1.5)],
   ear:(k,c)=>[k==='bunny'?'-90 -122 180 190':'-76 -94 152 164',at(-30,-22,mir(EAR[k]('#f6eee2','#fff').replace(new RegExp(INK,'g'),'#cdbba6')),-28)+at(30,-22,EAR[k](...pr2(c)),28,1.15)+pale('M0-40C36-40 56-18 56 10S36 62 0 62S-56 40-56 10S-36-40 0-40Z')+at(0,8,shy)],
   hand:(k,c)=>['0 -92 108 116',at(0,0,HAND[k](...pr2(c)),0,1.1)],
   foot:(k,c)=>['-42 -78 76 90',FOOT[k](...pr2(c))],
   hair:(k,c)=>[k==='long'?'-80 -50 160 122':'-70 -70 140 136',pale('M0-20C36-20 54 4 54 26S36 62 0 62S-54 48-54 26S-36-20 0-20Z')+at(0,26,shy)+at(0,k==='long'?4:-8,HAIR[k](...pr2(c)),0,k==='long'?.98:1.15)],
   tail:(k,c)=>['-70 -84 184 134',pale('M-40 20v18q8 6 16 0V20M-4 20v18q8 6 16 0V20')+at(18,2,TAIL[k](C[c],'#fff3e2'))+pale('M-64-20C-64-58 30-58 30-8C30 24 12 28-20 28S-64 22-64-20Z')],
   wings:(k,c)=>['-112 -96 224 140',at(8,0,WINGS[k](...pr2(c)))+at(-8,0,mir(WINGS[k](...pr2(c))))]};
  const pr2=c=>[C[c],inner(c)];
  const splat=c=>`<path d="M0-62C12-58 14-40 28-42C46-52 60-40 52-24C46-10 62-6 62 8C62 22 46 20 42 30V56a8 8 0 0 1-16 0V40C22 34 16 36 14 42V70a9 9 0 0 1-18 0V44C-8 36-16 38-20 44V58a8 8 0 0 1-16 0V34C-44 24-62 26-62 10C-62-2-46-4-48-18C-56-34-46-50-30-44C-14-38-14-58 0-62Z" fill="${C[c]}" ${S}/><path d="M-34-22Q-26-34-12-32" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>`+E(66,-38,8,8,C[c])+E(-68,38,6,6,C[c])+E(70,38,6,6,C[c]);

  const svg = (box, inside) => `<svg viewBox="${box}" aria-hidden="true" focusable="false">${inside}</svg>`;
  // id: a colour, a part, or a part in a colour. look: the shapes and colours of the monster that wants it.
  function card(id, look) {
    const part = rules.partOf(id);
    if (!part) return svg("-82 -74 164 158", splat(id));
    return svg(...CARD[part](look ? look.style[part] : rules.STYLES[part][0], rules.colorOf(id) || (look ? look.tint[part] : "purple")));
  }

  // ---------- the scene ----------
  const DISC = (rx, party) => `${E(0, 7, rx, 15, party ? "#ffb3d1" : "#8fd0b5")}${E(0, 0, rx, 15, party ? "#ffd9e8" : "#c9ecdd")}`;
  const TOWER = (inside) => `<svg class="stk-tower" width="1" height="1" viewBox="0 0 1 1" aria-hidden="true" focusable="false"><g class="stk-pile">${inside}</g></svg>`;
  // ready: the monsters made in this round, the last one being made now.
  function making(ready, fresh, leaves) {
    return TOWER(`<g transform="translate(0 -6)">${DISC(108)}</g>${leaves ? `<g class="mon-leaves">${monster(leaves, { mood: "laugh" })}</g>` : ""}<g class="mon-now">${monster(ready[ready.length - 1], { mood: fresh ? "laugh" : "happy", fresh })}</g>`);
  }
  // The end: they dance, and those of the album with them. Each is a picture of its own, which the phone can move without
  // drawing it again.
  function party(ready, dance, album) {
    const two = ready.length > 1;
    const back = two ? [[-62, -216, 0.5], [62, -216, 0.5], [-176, -190, 0.5], [176, -190, 0.5]] : [[-160, -186, 0.56], [160, -186, 0.56], [0, -268, 0.54], [-172, 6, 0.56], [172, 6, 0.56]];
    const front = two ? [[-102, 0, 0.7], [102, 0, 0.7]] : [[0, 0, 1]];
    const all = (dance ? album.slice(0, back.length).map((one, i) => [one, back[i], i + 1]).sort((a, b) => a[1][1] - b[1][1]) : []).concat(front.map((spot, i) => [ready[i], spot, i * 2]));
    return all.map(([one, [x, y, k], i], index) => {
      const disc = y < 0 || index >= all.length - front.length ? TOWER(`<g transform="translate(${x} ${y - 6 * k}) scale(${k})">${DISC(y < 0 ? 96 : 112, true)}</g>`) : "";
      return `${disc}<svg class="mon-one${dance ? ` mon-dance d${i % 4}` : ""}" style="left:${(x - 190 * k).toFixed(1)}px;top:${(y - 290 * k).toFixed(1)}px;width:${(380 * k).toFixed(1)}px;height:${(320 * k).toFixed(1)}px" viewBox="-190 -290 380 320" aria-hidden="true" focusable="false">${monster(one, { mood: dance ? "laugh" : "happy", dance })}</svg>`;
    }).join("");
  }
  const HIGH = { making: 272, alone: 300, party: 500 }; // what they need above the floor

  const flags = `<svg class="stk-awning" viewBox="0 0 480 54" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><path d="M0 10Q120 44 240 14T480 10" fill="none" stroke="${INK}" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => { const x = 20 + i * 40; const t = x / 240; const y = x < 240 ? 10 * (1 - t) ** 2 + 88 * t * (1 - t) + 14 * t * t : 14 * (2 - t) ** 2 - 32 * (t - 1) * (2 - t) + 10 * (t - 1) ** 2; return P(`M${x - 11} ${(y - 1).toFixed(1)}h22l-11 21Z`, ["#ff9db4", "#ffd95f", "#8fd0f5", "#a5d98a"][i % 4], `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`); }).join("")}</svg>`;

  return { PAINT: C, STYLES: { eyes: EYES, mouth: MOUTH, nose: NOSE, ear: EAR, hand: HAND, foot: FOOT, hair: HAIR, tail: TAIL, wings: WINGS }, SHAPES: SH, monster, card, making, party, HIGH, flags };
});
