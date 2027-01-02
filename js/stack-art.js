(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = factory(inNode ? require("./stack.js") : root.BOBO.stack, inNode ? require("./stack-zoo.js") : root.BOBO.stackZoo, inNode ? require("./stack-monster-art.js") : root.BOBO.stackMonsterArt);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.stackArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (stack, zoo, monster) {
  // The drawings of 疊漢堡 and 疊冰淇淋 (js/stack.js), as in the sketches TY said yes to on 2027-01-01. The tower is
  // one svg whose 0,0 is where it stands on the counter, up is minus; css/stack.css moves and shrinks it. 動物疊羅漢 and
  // 做小怪獸 have files of their own, js/stack-zoo.js and js/stack-monster-art.js.
  //
  // L: what goes on a burger, each 300 wide with y 0 as its upper side; h is how much higher it makes the burger.
  const INK='#7a5a48';
  const S=`stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const face=(x,y,k=1,c='#5b4034')=>`<g transform="translate(${x} ${y}) scale(${k})"><circle cx="-11" cy="0" r="3.2" fill="${c}"/><circle cx="11" cy="0" r="3.2" fill="${c}"/><path d="M-5 4q5 5 10 0" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="-19" cy="6" rx="5" ry="3.2" fill="#ff9d8f" opacity=".75"/><ellipse cx="19" cy="6" rx="5" ry="3.2" fill="#ff9d8f" opacity=".75"/></g>`;
  const round=(xs,cy,f)=>xs.map((x,i)=>`<g transform="translate(${x} ${cy}) rotate(${i*37})">${f(i)}</g>`).join('');
  const L={
   bottom:{h:44,d:`<path d="M32 0H268q12 0 12 12 0 34-44 34H64Q20 46 20 12 20 0 32 0Z" fill="#e7a557" ${S}/><path d="M30 6H270" stroke="#ffe3b3" stroke-width="7" stroke-linecap="round"/><path d="M48 34q20 6 50 6" stroke="#f6c98a" stroke-width="5" fill="none" stroke-linecap="round"/>`},
   top:{h:92,d:`<path d="M20 78C20 22 78-8 150-8S280 22 280 78q0 14-14 14H34Q20 92 20 78Z" fill="#eeb061" ${S}/><path d="M44 56Q58 20 106 8" stroke="#ffd79a" stroke-width="9" fill="none" stroke-linecap="round"/>${[[96,30,-20],[128,12,10],[166,10,-10],[204,24,25],[236,48,40],[140,34,0],[182,36,15]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="7" ry="4.4" transform="rotate(${r} ${x} ${y})" fill="#fff6dc" stroke="${INK}" stroke-width="2"/>`).join('')}${face(150,62,1.25)}`},
   cheese:{h:20,d:`<path d="M22 0H278q8 0 8 9t-8 11H262l-22 24q-7 7-14 0L204 20H168l-16 17q-6 6-12 0L124 20H86L62 46q-7 7-14 0L26 20q-12-1-12-11T22 0Z" fill="#ffd04d" ${S}/><g fill="#eeb02f"><ellipse cx="58" cy="22" rx="8" ry="6"/><ellipse cx="146" cy="18" rx="7" ry="5"/><ellipse cx="232" cy="20" rx="8" ry="6"/><circle cx="102" cy="11" r="4"/><circle cx="190" cy="10" r="4.5"/></g>`},
   lettuce:{h:30,d:(()=>{const fr=(n,x0,x1,y,d)=>{const w=(x1-x0)/n;return `M${x0} 2H${x1}`+rep(n,i=>{const x=x1-i*w;return `Q${x+5} ${y+d+(i%2?6:0)} ${x-w/2} ${y+d-2+(i%2?6:0)}Q${x-w-5} ${y+d+(i%2?6:0)} ${x-w} ${i===n-1?2:y}`})+'Z'};return `<path d="${fr(7,8,292,18,22)}" fill="#67b048" ${S}/><path d="${fr(8,18,282,12,16)}" fill="#a8de78" ${S}/><path d="${rep(8,i=>`M${35+i*33} 7v10`)}" stroke="#d9f5b8" stroke-width="4" stroke-linecap="round"/>`})()},
   tomato:{h:44,d:round([56,119,181,244],23,()=>`<circle r="31" fill="#ea5344" ${S}/><circle r="23" fill="#ff9282"/>${rep(5,i=>`<g transform="rotate(${i*72})"><path d="M0-5Q-8-13 0-20 8-13 0-5Z" fill="#e7513f"/><circle cx="0" cy="-13" r="2.2" fill="#ffe7a8"/></g>`)}`)},
   cucumber:{h:38,d:round([46,98,150,202,254],20,()=>`<circle r="27" fill="#57a652" ${S}/><circle r="20.5" fill="#def3bd"/>${rep(6,i=>`<ellipse transform="rotate(${i*60}) translate(0 -10)" rx="2.4" ry="4.4" fill="#a6cf79"/>`)}`)},
   onion:{h:40,d:round([56,119,181,244],21,()=>`<circle r="30" fill="#b784cf" ${S}/><circle r="24.5" fill="#fdf7ff"/><circle r="17" fill="none" stroke="#d6b3e6" stroke-width="4"/><circle r="9" fill="#f4e6fa" stroke="#d6b3e6" stroke-width="3.5"/>`)},
   ham:{h:28,d:`<g transform="translate(30 0) scale(.895 1)"><path d="M26 2H274q16 4 12 16-6 14-24 12-12 10-32 2-16 12-40 2-20 12-40 0-22 12-42 0-20 10-38-2-20 12-42 0-20 8-32-2-16 0-18-14Q8 4 26 2Z" fill="#f79aa4" ${S}/><path d="M28 9H272" stroke="#fff0ee" stroke-width="6" stroke-linecap="round"/><path d="M58 21q14 6 26 0M134 21q14 6 26 0M210 20q14 6 26 0" stroke="#e8707f" stroke-width="4" fill="none" stroke-linecap="round"/></g>`},
   bacon:{h:34,d:[[0,'#c8473f'],[17,'#d9564a']].map(([y,c])=>{const p=`M20 ${y+8}${rep(6,i=>`q22 ${i%2?-16:16} 43.3 0`)}`;return `<path d="${p}" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${c}" stroke-width="17" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#ffd9c0" stroke-width="5" stroke-linecap="round"/>`}).join('')},
   mushroom:{h:46,d:[54,118,182,246].map((x)=>`<g transform="translate(${x} 24)"><path d="M-9-2Q-12 22-11 24 0 30 11 24 10 12 9-2Z" fill="#fff3dd" ${S}/><path d="M-30 2Q-28-25 0-25T30 2Q0 9-30 2Z" fill="#96603c" ${S}/><path d="M-20-6l6-6M-4-10l5-7M12-5l8-4M-6-1l7-3" stroke="#f3dcbd" stroke-width="3.5" stroke-linecap="round"/></g>`).join('')},
   egg:{h:34,d:`<path d="M24 0H276q16 8 8 22-10 14-34 10-18 16-44 8-14 14-40 8-26 10-50-4-26 10-44-6-30 8-46-4Q8 24 14 10 18 2 24 0Z" transform="translate(0 2) scale(1 .86)" fill="#fffdf5" ${S}/><path d="M114 20Q114 0 150 0T186 20Q186 36 150 36T114 20Z" fill="#ffb52e" ${S}/><path d="M128 10q8-5 16-5" stroke="#ffe19a" stroke-width="5" stroke-linecap="round"/>${face(150,18,1)}`},
   corn:{h:44,d:`<path d="M84 2Q40 2 12 22 42 44 84 42Z" fill="#7cc35c" ${S}/><path d="M216 2Q260 2 288 22 258 44 216 42Z" fill="#7cc35c" ${S}/><rect x="58" y="0" width="184" height="45" rx="22" fill="#ffcf45" ${S}/><g fill="#f0ab2a">${rep(3,r=>rep(9,i=>`<rect x="${74+i*17.3}" y="${7+r*12}" width="12" height="8.5" rx="4"/>`))}</g>`},
   shrimp:{h:44,d:[58,120,182,244].map(x=>`<g transform="translate(${x} 22)"><path d="M20 14Q24-16-2-16T-20 8" fill="none" stroke="${INK}" stroke-width="25" stroke-linecap="round"/><path d="M20 14l10 8M20 14l-3 12" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M20 14l10 8M20 14l-3 12" stroke="#f06c50" stroke-width="5.5" stroke-linecap="round"/><path d="M20 14Q24-16-2-16T-20 8" fill="none" stroke="#ff9d80" stroke-width="17" stroke-linecap="round"/><path d="M13-3l13-3M4-10l5-11M-9-9l-7-10" stroke="#f06c50" stroke-width="3.5" stroke-linecap="round"/><circle cx="-21" cy="7" r="2.8" fill="#5b4034"/></g>`).join('')},
   fish:{h:48,d:`<path d="M222 24L274 0q8 24 0 48Z" fill="#f08a3c" ${S}/><path d="M112 4q20-18 52-4" fill="#f08a3c" ${S}/><path d="M26 25Q66-4 132 0T236 24Q190 50 132 50T26 25Z" fill="#ffab5a" ${S}/><path d="M88 8q14 17 0 34" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M116 14q7 10 0 20M140 14q7 10 0 20M164 14q7 10 0 20M188 16q6 8 0 16" stroke="#e8823a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="62" cy="20" r="4.5" fill="#5b4034"/><path d="M44 31q7 5 13 1" stroke="#5b4034" stroke-width="3" fill="none" stroke-linecap="round"/>`},
   meat:{h:42,d:`<rect x="14" y="0" width="272" height="44" rx="21" fill="#96603f" ${S}/><path d="M36 11H200" stroke="#b98058" stroke-width="7" stroke-linecap="round"/><g fill="#7a4a30"><circle cx="60" cy="28" r="4"/><circle cx="96" cy="31" r="3"/><circle cx="210" cy="30" r="4"/><circle cx="246" cy="22" r="4"/><circle cx="190" cy="20" r="3"/></g>${face(150,24,1.05)}`},
   carrot:{h:40,d:[[0,1],[1,-1]].map(([i,f])=>`<g transform="translate(${i?300:0} 0) scale(${f} 1)"><path d="M34 20q-22-18-24-4M34 20Q6 18 8 32" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M34 20q-22-18-24-4M34 20Q6 18 8 32" stroke="#7cc35c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M34 2Q28 20 34 40 86 40 146 22 90 0 34 2Z" fill="#ff9440" ${S}/><path d="M56 8v9M80 27v9M100 9v8" stroke="#e57525" stroke-width="4" stroke-linecap="round"/></g>`).join('')},
   potato:{h:40,d:round([60,121,181,241],21,()=>`<ellipse rx="33" ry="25" transform="rotate(0)" fill="#c6935a" ${S}/><ellipse rx="25" ry="18" fill="#ffe59a"/><path d="M-10-5h8M4 5h8" stroke="#efc968" stroke-width="3.5" stroke-linecap="round"/>`).replace(/rotate\(\d+\)">/g,'rotate(0)">')},
   pineapple:{h:44,d:round([56,119,181,244],23,()=>`<path d="${rep(10,i=>{const a=i*Math.PI/5,b=a+Math.PI/5;const p=t=>`${(Math.cos(t)*28).toFixed(1)} ${(Math.sin(t)*28).toFixed(1)}`;const m=(a+b)/2;return `${i?'':'M'+p(a)}Q${(Math.cos(m)*38).toFixed(1)} ${(Math.sin(m)*38).toFixed(1)} ${p(b)}`})}Z" fill="#ffcb3d" ${S}/>${rep(10,i=>`<path transform="rotate(${i*36+18})" d="M0-22v6" stroke="#eea522" stroke-width="3.5" stroke-linecap="round"/>`)}<circle r="9" fill="#fff6dd" ${S}/>`)},
   avocado:{h:42,d:[62,150,238].map(x=>`<g transform="translate(${x} 21)"><path d="M-41 0Q-40-24-8-24 18-22 41-8 46 0 41 8 18 22-8 24-40 24-41 0Z" fill="#4c8a3f" ${S}/><path d="M-33 0Q-32-17-8-17 16-15 33-5 36 0 33 5 16 15-8 17-32 17-33 0Z" fill="#dff09a"/><circle cx="-12" r="11.5" fill="#9c6239" stroke="${INK}" stroke-width="3"/><circle cx="-15" cy="-4" r="3" fill="#c58d60"/></g>`).join('')},
   ketchup:{h:18,d:`<path d="M24 0H276q12 4 8 14-4 8-16 8-2 20-14 20t-14-18q-10-2-14 4-4 10-12 8t-12-12H148q-4 24-16 24T116 24q-16-4-20 4-4 8-12 6T72 22H56q-4 14-14 12T30 20Q14 18 14 10 16 0 24 0Z" fill="#e4392f" ${S}/><path d="M34 8H190" stroke="#ff8b7b" stroke-width="5" stroke-linecap="round"/>`},
  };
  // Scoops: centre 0,0. One adds 80.
  const COL=monster.PAINT;
  const FLA={apple:'#ffcfc6',banana:'#fff2b0',grapes:'#dcc6f5',watermelon:'#bfe8b5',strawberry:'#ffc4d3',mango:'#ffdf9a',lemon:'#fff7ad',milk:'#eef8ff',candy:'#ffd9ec',peach:'#ffe0d3',chocolate:'#c79a78',cookie:'#f3e2c4',honey:'#ffdd88',kiwi:'#d3ec9f',pear:'#eaf2a6'};
  const scoop=(id,href)=>{const c=COL[id]||FLA[id],dark=id==='black';
   const ruff=`M-64 20Q-84 22-80 36-74 48-58 42-50 56-32 48-20 59-2 50 16 59 30 48 48 56 58 42 76 46 80 34 82 22 64 20Z`;
   return `<path d="M-64 30A65 65 0 1 1 64 30Z" fill="${c}" ${S}/><path d="${ruff}" fill="${c}" ${S}/><path d="M-61 24H61" stroke="${c}" stroke-width="14"/><path d="M-46-6Q-42-34-16-46" stroke="#fff" opacity="${dark?.35:.7}" stroke-width="9" fill="none" stroke-linecap="round"/>${COL[id]?face(4,4,1.35,dark?'#fff':'#5b4034'):`<image href="${href(id)}" x="-41" y="-34" width="82" height="82"/>`}`};
  const cone=`<path d="M-62 0H62L10 150Q0 166-10 150Z" fill="#eeb36a" ${S}/><g stroke="#c98a45" stroke-width="4" stroke-linecap="round"><path d="M-44 8L18 124M-10 8L36 76M-50 36L-4 148M50 8L-20 116M14 8L-38 76M54 30L0 146"/></g><path d="M-62 0H62L10 150Q0 166-10 150Z" fill="none" ${S}/><rect x="-70" y="-10" width="140" height="22" rx="11" fill="#f7c98a" ${S}/>`;
  const cup=`<path d="M-62 0H62L50 52Q48 60 40 60H-40Q-48 60-50 52Z" fill="#fff" ${S}/><path d="M-56 24H56L53 38H-53Z" fill="#9fdccf"/><path d="M-62 0H62L50 52Q48 60 40 60H-40Q-48 60-50 52Z" fill="none" ${S}/>`;

  const src = (name) => `img/zhuyin/${name}.webp`;
  const picture = (id) => src(stack.picOf(id));
  const ball = (id) => scoop(id, picture);

  // ---------- the tower ----------
  const SIDE = { burger: [0, 3, -3, 2, -2], ice: [0, 7, -6, 5, -7] }; // none stands quite straight
  const CONE = 122; // from the counter to the rim
  const BALL = 76; // one ball adds this
  const at = (game, index) => SIDE[game][index % 5];

  // How high it is, in its own units. closed: with the lid or the cherry.
  function height(game, layers, closed) {
    if (game === "zoo") return zoo.height(layers) + 46;
    if (game === "ice") return CONE + (layers.length ? 34 + (layers.length - 1) * BALL + 66 : 12) + (closed && layers.length ? 50 : 0);
    return L.bottom.h + layers.reduce((sum, id) => sum + L[id].h, 0) + (closed ? 98 : 0);
  }

  function layer(game, layers, index) {
    const id = layers[index];
    const y = game === "ice" ? -CONE - 34 - index * BALL : -height(game, layers.slice(0, index + 1));
    return `<g data-layer="${id}" transform="translate(${at(game, index) - (game === "ice" ? 0 : 150)} ${y})"><g class="stk-layer">${game === "ice" ? ball(id) : L[id].d}</g></g>`;
  }

  // What it stands in or on. The cup of the cone is in front of everything.
  const foot = (game) => (game === "ice" ? `<g transform="translate(0 ${-CONE})">${cone}</g>` : `<ellipse cx="0" cy="2" rx="164" ry="12" fill="#fff" ${S}/><g transform="translate(-150 ${-L.bottom.h})">${L.bottom.d}</g>`);
  const front = (game) => (game === "ice" ? `<path d="M-52-66H52L42 0H-42Z" fill="#9fdccf" ${S}/><path d="M-48-44H48" stroke="#fff" stroke-width="9"/>` : "");
  function lid(game, layers) {
    const top = height(game, layers);
    if (game !== "ice") return `<g transform="translate(-150 ${-top - L.top.h})"><g class="stk-layer">${L.top.d}</g></g>`;
    if (!layers.length) return "";
    return `<g transform="translate(${at(game, layers.length - 1)} ${-top - 14})"><g class="stk-layer"><path d="M0-6Q4-34 24-44" fill="none" ${S}/><circle r="17" fill="#e8384a" ${S}/><path d="M-8-5q3-6 8-6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g></g>`;
  }

  // Where the customer bites: [x, y, radius], from the side it stands on.
  function bites(game, layers) {
    const n = layers.length;
    if (game === "ice") return [Math.ceil(n / 2), n - 1, 0].filter((i, k, all) => i >= 0 && i < n && all.indexOf(i) === k).map((i) => [at(game, i) - 74, -CONE - 34 - i * BALL - 8, 32]);
    const all = height(game, layers, true);
    return [[-150, -all * 0.5, 44], [-142, -all * 0.5 - 50, 36], [-150, -all * 0.5 + 46, 34]].slice(0, n > 1 ? 3 : 2);
  }

  // The whole tower. bite: it may be bitten (css cannot cut a hole, so the holes are circles in a mask that grow).
  function tower(game, layers, closed, bite) {
    const inner = foot(game) + layers.map((_, index) => layer(game, layers, index)).join("") + (closed ? lid(game, layers) : "");
    const mask = bite ? `<mask id="stk-bites" maskUnits="userSpaceOnUse" x="-420" y="-1300" width="840" height="1500"><rect x="-420" y="-1300" width="840" height="1500" fill="#fff"/>${bites(game, layers).map(([x, y, r]) => `<circle cx="${x}" cy="${y.toFixed(1)}" r="0" data-r="${r}" fill="#000"/>`).join("")}</mask>` : "";
    return `<svg class="stk-tower" width="1" height="1" viewBox="0 0 1 1" aria-hidden="true" focusable="false">${mask}<g class="stk-pile"${bite ? ` mask="url(#stk-bites)"` : ""}>${inner}</g>${front(game)}</svg>`;
  }

  // ---------- the choices ----------
  // Something for a burger is its picture; a ball stands in a paper cup.
  const PAPER = `<g transform="translate(0 32)"><path d="M-60 20H60L50 52Q48 60 40 60H-40Q-48 60-50 52Z" fill="#fff" ${S}/><path d="M-57 32H57L54 44H-54Z" fill="#9fdccf"/></g>`;
  const card = (game, id, look) => (game === "monster" ? monster.card(id, look) : game === "ice"
    ? `<svg viewBox="-84 -72 168 168" aria-hidden="true" focusable="false"><g transform="scale(.9) translate(0 -2)">${ball(id)}</g>${PAPER}</svg>`
    : `<img src="${picture(id)}" alt="" draggable="false">`);
  const big = (game, id, look) => (game === "ice" ? `<svg viewBox="-90 -76 180 156" aria-hidden="true" focusable="false">${ball(id)}</svg>` : card(game, id, look));

  // ---------- the stall ----------
  const box = (inner, w, h, cls, more) => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"${more || ""}>${inner}</svg>`;
  const awning = (game) => (game === "zoo" ? "" : game === "monster" ? monster.flags : box(rep(10, (i) => `<path d="M${i * 48} 0h48v36a24 15 0 0 1-48 0Z" fill="${i % 2 ? "#fffaf0" : game === "ice" ? "#ffa9c4" : "#f2766a"}" stroke="${INK}" stroke-width="3"/>`), 480, 54, "stk-awning", ` preserveAspectRatio="xMidYMin slice"`));
  const cloud = (cls) => box(`<g fill="currentColor"><ellipse cx="55" cy="44" rx="50" ry="17"/><circle cx="38" cy="32" r="19"/><circle cx="68" cy="27" r="24"/></g>`, 110, 62, `stk-cloud ${cls}`);
  const RAINBOW = ["#ff8f8f", "#ffc46b", "#ffe98a", "#9fe0a0", "#8fcdf5", "#c3a5ec"];
  const rainbow = () => box(`<g fill="none" stroke-width="13">${RAINBOW.map((c, i) => `<path d="M${6 + i * 13} 420V${190}A${174 - i * 13} ${184 - i * 13} 0 0 1 ${354 - i * 13} 190V420" stroke="${c}"/>`).join("")}</g>`, 360, 420, "stk-rainbow", ` preserveAspectRatio="none"`);
  const SPEAKER = box(`<path d="M6 18h9l12-10v32L15 30H6Z" fill="#8fd0b5" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path class="stk-wave" d="M33 16q6 8 0 16M38 10q11 14 0 28" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`, 48, 48, "stk-speaker");

  return { zoo, monster, L, COL, FLA, CONE, BALL, height, layer, lid, bites, tower, card, big, awning, cloud, rainbow, SPEAKER };
});
