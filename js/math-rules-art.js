(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-bridge-art.js") : root.BOBO.mathBridgeArt, inNode ? require("./math-rules.js") : root.BOBO.mathRules, inNode ? require("./wear-art.js") : root.BOBO.wearArt);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathRulesArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, math, wear) {
  // The board of 規則變變變 (js/math-rules.js): above the belt with the cookie and the sign with the rule, below the two
  // pets, each one large button. Everything stands in parts of the board, WIDE by HIGH; css moves it.
  // No pet is drawn again: its colour lies over its own picture, its glasses sit where js/wear-art.js knows its eyes.
  const G = math.SORTING;
  const WIDE = 340;
  const HIGH = 372;
  const VIEW = 176; // the kitchen ends here, the pets begin
  const BELT = 148;
  const INK = "#7a5a48";
  const pen = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const { part } = base.gameTools;
  const r1 = (v) => Math.round(v * 10) / 10;
  const spot = (x, y, w, h) => `left:${part(x, WIDE)};top:${part(y, HIGH)};width:${part(w, WIDE)};height:${part(h, HIGH)}`;

  // ---------- a cookie ----------
  // Around 0, 0, about 84 wide with its edge.
  const COLOR = { blue: ["#62b3ea", "#3c86bd", "#8accff"], purple: ["#a684e0", "#7a58b8", "#ccb0ff"], yellow: ["#ffd04f", "#d79a1a", "#ffe27d"], orange: ["#ff8c3a", "#d26c1c", "#ffb47c"] };
  const SHAPE = {
    heart: "M0 30C-14 18-34 4-34-13C-34-32-10-36 0-18C10-36 34-32 34-13C34 4 14 18 0 30Z",
    star: "M0-36L10.5-13.5L35-10.5L17 6.5L21.5 31L0 19L-21.5 31L-17 6.5L-35-10.5L-10.5-13.5Z",
    circle: "M0-31A31 31 0 1 1 0 31A31 31 0 1 1 0-31Z",
    triangle: "M0-34L36 27H-36Z",
  };
  const SWEETS = { 0: [], 1: [[0, 0]], 2: [[-9.5, 0], [9.5, 0]], 3: [[0, -9], [-10, 7.5], [10, 7.5]], 4: [[-9, -8], [9, -8], [-9, 9], [9, 9]] };
  const MIDDLE = { heart: -6, star: -1, circle: 0, triangle: 9 }; // where there is most room for the sweets
  function cookie({ color, shape, many }) {
    const [fill, edge] = COLOR[color];
    const d = SHAPE[shape];
    return `<path d="${d}" fill="#e3b273" stroke="${INK}" stroke-width="17" stroke-linejoin="round"/><path d="${d}" fill="#e3b273" stroke="#e3b273" stroke-width="10.5" stroke-linejoin="round"/><path d="${d}" transform="scale(.94)" fill="${fill}" stroke="${edge}" stroke-width="2.6" stroke-linejoin="round"/>`
      + (SWEETS[many] || []).map(([x, y]) => `<circle cx="${x}" cy="${y + MIDDLE[shape]}" r="6.8" fill="#fff" stroke="${INK}" stroke-width="2.8"/>`).join("");
  }
  const put = (one, x, y, size) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1((size / 84) * 100) / 100})">${cookie(one)}</g>`;

  // ---------- the sign with the rule ----------
  // Two drops of the two colours, two white shapes, or 1 2 3: what is looked at, and nothing else.
  const drop = (x, color) => `<path transform="translate(${x} 2) scale(1.16)" d="M0-20C10-6 15 1 15 9A15 15 0 0 1-15 9C-15 1-10-6 0-20Z" fill="${COLOR[color][0]}" ${pen(3.4)}/>`;
  const plain = (x, shape) => `<path transform="translate(${x} 1) scale(.62)" d="${SHAPE[shape]}" fill="#fff" ${pen(6.4)}/>`;
  const LOOK = {
    color: (wants) => drop(-25, wants[0].color) + drop(25, wants[1].color),
    shape: (wants) => plain(-27, wants[0].shape) + plain(27, wants[1].shape),
    many: () => [1, 2, 3].map((n, i) => `<text x="${-35 + i * 35}" y="15" text-anchor="middle" font-size="42">${n}</text>`).join(""),
  };
  const sign = (by, wants) => `<svg viewBox="-72 -53 144 99" aria-hidden="true"><path d="M-34-51L-30-38M34-51L30-38" fill="none" ${pen(4)}/><rect class="ck-plate" x="-66" y="-40" width="132" height="82" rx="18" ${pen(4.4)}/>${LOOK[by](wants)}</svg>`;

  // ---------- the kitchen ----------
  const wall = `<rect width="${WIDE}" height="${VIEW}" fill="#fdeedd"/>${Array.from({ length: 24 }, (_, i) => `<rect x="${(i % 6) * 57 + 2}" y="${Math.floor(i / 6) * 38 + 2}" width="53" height="34" rx="6" fill="#fff" opacity="${(i + Math.floor(i / 6)) % 2 ? 0.55 : 0.28}"/>`).join("")}`;
  const belt = `<rect y="${BELT}" width="${WIDE}" height="${VIEW - BELT + 4}" fill="#8fa3b5"/><path d="M0 ${BELT}H${WIDE}" ${pen(4.6)}/>${Array.from({ length: 7 }, (_, i) => `<circle cx="${20 + i * 50}" cy="${BELT + 14}" r="7.6" fill="#d5dfe8" ${pen(3)}/>`).join("")}`;
  const face = (pet, cls) => `<img class="${cls || ""}" src="img/pets/${pet}-happy.webp" alt="" draggable="false">`;
  const jump = (pet, cls) => `<img class="${cls || ""}" src="img/pets/${pet}-jump.webp" alt="" draggable="false">`;

  // ---------- a pet with what it got ----------
  function glasses(pet, shape) {
    const fit = wear.FIT[pet] || wear.FIT.cat;
    const [x1, y1, x2, y2] = fit.eyes;
    const apart = Math.max(44, Math.abs(x2 - x1));
    const k = r1((apart / 76) * 100) / 100;
    const mid = (x1 + x2) / 2;
    const one = (x, y) => `<path transform="translate(${r1(x)} ${r1(y)}) scale(${k})" d="${SHAPE[shape]}" fill="#ff8fb0" fill-opacity=".74" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
    return `<svg class="ck-glasses" viewBox="0 0 256 256" aria-hidden="true"><path d="M${r1(mid - apart * 0.14)} ${r1((y1 + y2) / 2 - 2)}H${r1(mid + apart * 0.14)}" ${pen(5)}/>${one(mid - apart / 2, y1)}${one(mid + apart / 2, y2)}</svg>`;
  }
  // A pet in another colour is painted once (dye), so that nothing has to be mixed again at every frame. Until it is
  // there, or where it cannot be painted, css lays the colour over the picture, and only where the pet is.
  const DYED = new Map();
  async function dye(doc, pet, color) {
    const key = `${pet} ${color}`;
    if (DYED.has(key)) return;
    const img = doc.createElement("img");
    await new Promise((done, fail) => { img.onload = done; img.onerror = fail; img.src = `img/pets/${pet}-happy.webp`; });
    const canvas = doc.createElement("canvas");
    canvas.width = 384;
    canvas.height = 384;
    const ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return;
    // Grey, a little lighter, then the colour over it, and at last only what the pet covers.
    ctx.drawImage(img, 0, 0, 384, 384);
    [["saturation", "#808080"], ["screen", "#383838"], ["multiply", COLOR[color][2]]].forEach(([mix, fill]) => {
      ctx.globalCompositeOperation = mix;
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, 384, 384);
    });
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(img, 0, 0, 384, 384);
    const blob = await new Promise((done) => { canvas.toBlob(done); });
    if (blob && !DYED.has(key)) DYED.set(key, URL.createObjectURL(blob));
  }
  function figure(pet, look) {
    const painted = look.color && DYED.get(`${pet} ${look.color}`);
    if (painted) return `<span class="ck-look"><img src="${painted}" alt="" draggable="false">${look.shape ? glasses(pet, look.shape) : ""}</span>`;
    const src = `img/pets/${pet}-happy.webp`;
    const tint = look.color ? `<span class="ck-tint" style="background:${COLOR[look.color][2]};-webkit-mask-image:url('${src}');mask-image:url('${src}')"></span>` : "";
    return `<span class="ck-look${look.color ? " dyed" : ""}">${face(pet)}${tint}${look.shape ? glasses(pet, look.shape) : ""}</span>`;
  }

  // ---------- the board ----------
  // Where the middle of the cookie is, and how large it is there.
  const HERE = { x: 150, y: 114, size: 70 };
  const CARD = { w: 163, h: 186, top: 182 };
  const cardX = (side) => (side ? 173 : 4);
  const MOUTH = (side) => ({ x: cardX(side) + CARD.w / 2, y: CARD.top + 124 });
  // state: { at: which cookie, stage, to: the pet that was tapped, missed, count: jumps so far, pet: the child's own }
  //   roll   the cookie comes          ask   the child taps a pet        fly  it goes there
  //   got    the pet shows it          no    the pet does not want it    swap  the whistle: another rule
  function rulesBoard(step, state) {
    const { at, stage, to, missed } = state;
    const one = step.cookies[at];
    const pets = G.petsOf(step, state.pet);
    const guard = G.guardOf(pets[0]);
    const old = stage === "swap" && !state.turned ? step.cookies[at - 1].by : one.by;
    const looks = G.looksOf(step, at + (stage === "got" ? 1 : 0));
    const waiting = step.cookies.slice(at + 1, at + 2).map((next) => put(next, 42, BELT - 23, 40)).join("");
    const back = `<svg class="ck-view" viewBox="0 0 ${WIDE} ${VIEW}" aria-hidden="true">${wall}${belt}${stage === "swap" ? "" : waiting}</svg>`;
    const rule = `<button type="button" class="ck-sign${stage === "swap" ? " swap" : ""}${missed ? " lit" : ""}" data-act="ck-sign" aria-label="再聽一次規則" style="${spot(94, -1, 112, 77)}">${sign(old, step.wants)}</button>`;
    const whistle = `<span class="ck-guard" style="${spot(246, 66, 86, 86 * 1)}">${face(guard, "ck-calm")}${jump(guard, "ck-glad")}<img class="ck-whistle" src="img/zhuyin/whistle.webp" alt="" draggable="false"></span>`;
    const cards = pets.map((pet, side) => {
      const mine = stage !== "roll" && to === side;
      const cls = [mine && stage === "got" ? "got" : "", mine && stage === "got" && one.by === "many" ? "hop" : "", mine && stage === "got" && one.by !== "many" ? "glad" : "", mine && stage === "fly" ? "on" : "", mine && stage === "no" ? "no" : "", missed && side === one.to && stage !== "got" ? "hinted" : ""].filter(Boolean).join(" ");
      // What it wants hangs on a board of its own, so that nobody takes it for a cookie to give away.
      const wish = `<svg class="ck-wish" viewBox="-46 -52 92 92" aria-hidden="true"><path d="M-24-52V-36M24-52V-36" fill="none" ${pen(3.4)}/><rect x="-42" y="-38" width="84" height="76" rx="14" fill="#e8c79a" ${pen(3.6)}/><rect x="-34.5" y="-30.5" width="69" height="61" rx="9" fill="#fffaf0"/>${put(step.wants[side], 0, 0, 52)}</svg>`;
      const count = mine && state.count ? `<b class="ck-count">${state.count}</b>` : "";
      return `<button type="button" class="ck-card ${cls}" data-act="ck-pet" data-value="${side}" aria-label="給第 ${side + 1} 隻寵物" style="${spot(cardX(side), CARD.top, CARD.w, CARD.h)}">${wish}<span class="ck-pet">${figure(pet, looks[side])}</span>${count}</button>`;
    }).join("");
    const spotOf = stage === "fly" ? MOUTH(to) : HERE;
    const gone = stage === "got" || stage === "swap";
    const moving = `<svg class="ck-now ${stage} n${at % 2}" viewBox="-44 -44 88 88" aria-hidden="true" style="left:${part(spotOf.x, WIDE)};top:${part(spotOf.y, HIGH)};width:${part(HERE.size, WIDE)};--ms:${G.MS.fly}ms">${gone ? "" : cookie(one)}</svg>`;
    const done = at + (stage === "got" ? 1 : 0);
    const pips = `<span class="ck-pips" aria-hidden="true" style="--n:${Math.ceil(step.cookies.length / 2)}">${step.cookies.map((_, i) => `<i class="${i < done ? "on" : ""}"></i>`).join("")}</span>`;
    return `<div class="mt-rules ${stage}" data-at="${at}">${back}${pips}${whistle}${rule}${cards}${moving}</div>`;
  }

  // ---------- what the cookies become ----------
  const cloud = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><ellipse cx="55" cy="44" rx="50" ry="17"/><circle cx="38" cy="32" r="19"/><circle cx="68" cy="27" r="24"/></g>`;
  const GROUND = 312;
  const field = `<rect width="${WIDE}" height="${HIGH}" fill="#d5ecf9"/>${cloud(18, 6, 0.8)}${cloud(224, 0, 1)}<path d="M0 ${GROUND - 62}Q85 ${GROUND - 112} 170 ${GROUND - 70}T${WIDE} ${GROUND - 84}V${HIGH}H0Z" fill="#c3e3a8"/><rect y="${GROUND}" width="${WIDE}" height="${HIGH - GROUND}" fill="#a3cf87"/>`;
  const SPARKS = ["#ff9db4", "#ffd95f", "#8fd0f5", "#a684e0"];
  const confetti = Array.from({ length: 20 }, (_, i) => `<rect width="7" height="11" rx="2" transform="translate(${r1(((i * 0.618) % 1) * WIDE)} ${i * 7}) rotate(${i * 41})" fill="${SPARKS[i % 4]}"/>`).join("");
  const dough = (d, fill = "#e3b273") => `<path d="${d}" fill="${fill}" ${pen(4)}/>`;
  const box = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill || "#e3b273"}" ${pen(4)}/>`;
  // Each gives { back, front: svg, pets: [[x, y of the feet, size], ...] }; all the cookies of the game are there.
  const MAKE = {
    train(list) {
      const wheels = [38, 84, 146, 196, 254, 304];
      const load = list.slice(wheels.length);
      return {
        back: `<path d="M0 ${GROUND + 4}H${WIDE}" stroke="#a87b52" stroke-width="9"/>${box(12, 176, 24, 60, "#c98a4b")}${[[26, 156, 11], [38, 132, 15], [56, 106, 19]].map(([x, y, r]) => `<circle class="ck-puff" cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join("")}<path d="M106 272H126M222 272H238" ${pen(7)}/>`,
        front: `${load.map((one, i) => put(one, 145 + (i % 3) * 29 + (i > 2 && i < 6 ? 14 : 0), 222 - Math.floor(i / 3) * 27, 40)).join("")}${box(8, 226, 104, 58)}${box(122, 238, 102, 46, "#f3c98b")}${box(234, 238, 98, 46, "#f3c98b")}${wheels.map((x, i) => put(list[i], x, 292, 46)).join("")}`,
        pets: [[72, 254, 112], [284, 260, 108]],
      };
    },
    house(list) {
      const roof = [[88, 168], [116, 139], [144, 110], [172, 84], [200, 110], [228, 139], [256, 168]];
      const rest = list.slice(roof.length);
      return {
        back: `${box(226, 76, 24, 60, "#c98a4b")}${box(98, 168, 148, 136)}${dough("M70 186L172 84L274 186Z", "#c98a4b")}<path d="M70 186q12 14 25 0t25 0 25 0 25 0 25 0 25 0 25 0 29 0" fill="#fff" ${pen(3)}/><path d="M138 304V252Q138 222 172 222T206 252V304Z" fill="#8a5a36" ${pen(4)}/><circle cx="194" cy="266" r="5" fill="#ffd95f" ${pen(2.4)}/>`,
        front: roof.map(([x, y], i) => put(list[i], x, y, 40)).join("") + rest.map((one, i) => put(one, [120, 224, 120, 224, 172, 120, 224][i], [212, 212, 248, 248, 142, 284, 284][i], 32)).join(""),
        pets: [[56, 336, 104], [288, 336, 104]],
      };
    },
    dino(list) {
      const spine = [[86, 206, -50], [112, 168, -34], [152, 142, -18], [196, 132, 0], [236, 112, 18], [262, 74, 10]];
      const rest = list.slice(spine.length);
      return {
        back: spine.map(([x, y, turn], i) => `<g transform="rotate(${turn} ${x} ${y})">${put(list[i], x, y, 44)}</g>`).join(""),
        front: `${dough("M112 262L114 308Q114 318 124 318H146Q156 318 156 308V270ZM204 268V308Q204 318 214 318H236Q246 318 245 308L244 250Z", "#c98a4b")}${dough("M20 262C60 258 74 214 108 186C140 158 200 158 226 150C238 142 236 120 240 102C246 70 322 66 326 100C328 122 296 126 284 130C276 150 282 178 270 210C258 256 196 284 140 276C92 270 60 284 20 262Z")}<circle cx="282" cy="92" r="6" fill="#4a342a"/><circle cx="280" cy="90" r="2" fill="#fff"/><path d="M298 112Q310 116 320 106" fill="none" ${pen(3.6)}/><ellipse cx="270" cy="110" rx="8" ry="5" fill="#ff9d8f"/>${dough("M262 176Q288 172 288 190Q280 200 262 192Z")}${rest.map((one, i) => put(one, [128, 168, 208, 148, 190, 232, 104, 244][i], [206, 192, 190, 240, 234, 226, 240, 180][i], 34)).join("")}`,
        pets: [[46, 362, 92], [298, 356, 96]],
      };
    },
  };
  function party(step, pet) {
    const pets = G.petsOf(step, pet);
    const looks = G.looksOf(step, step.cookies.length);
    const one = MAKE[step.make](step.cookies);
    const layer = (inner, cls) => `<svg class="ck-whole ${cls}" viewBox="0 0 ${WIDE} ${HIGH}" aria-hidden="true">${inner}</svg>`;
    const guests = pets.map((name, i) => { const [x, y, size] = one.pets[i]; return `<span class="ck-guest${i ? " late" : ""}" style="left:${part(x, WIDE)};top:${part(y, HIGH)};width:${part(size, WIDE)}">${figure(name, looks[i])}</span>`; }).join("");
    return `<div class="mt-rules party ${step.make}">${layer(field + confetti, "")}<img class="ck-bow" src="img/zhuyin/rainbow.webp" alt="" draggable="false">${layer(one.back, "ck-made")}${guests}${layer(one.front, "ck-made")}</div>`;
  }

  const mine = (step) => step.key === "rules";
  const scene = (step, show) => (mine(step) ? party(step, show && show.pet) : base.scene(step, show));
  const board = (step) => (mine(step) ? rulesBoard(step, { at: 0, stage: "ask" }) : base.board(step));
  function idea(key) {
    if (key !== "rules") return base.idea(key);
    return `<svg viewBox="0 0 100 100">${put({ color: "blue", shape: "heart", many: 0 }, 50, 28, 46)}<path d="M34 56L20 70M20 58V70H32M66 56L80 70M80 58V70H68" fill="none" stroke="#e0602f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(20 86) scale(.34)" d="M0-20C10-6 15 1 15 9A15 15 0 0 1-15 9C-15 1-10-6 0-20Z" fill="${COLOR.blue[0]}" ${pen(8)}/><path transform="translate(80 86) scale(.3)" d="${SHAPE.heart}" fill="#fff" ${pen(10)}/></svg>`;
  }
  return Object.assign({}, base, { rulesBoard, rulesParty: party, cookieArt: cookie, dye, scene, board, idea, RULES_HIGH: HIGH });
});
