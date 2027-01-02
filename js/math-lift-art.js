(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-rules-art.js") : root.BOBO.mathRulesArt, inNode ? require("./math-lift.js") : root.BOBO.mathLift);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathLiftArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, math) {
  // The board of 停在 7 (js/math-lift.js): what counts, and under it one large button with a sign and no words.
  // Everything stands in parts of the board, WIDE by HIGH. While it counts only one thing moves (the house behind the
  // lift, one pearl, or the rocket), and css moves it.
  const W = math.WAITING;
  const { CLOCK, TOP } = W;
  const WIDE = 340;
  const HIGH = 372;
  const VIEW = 288; // the picture ends here, the button begins
  const INK = "#7a5a48";
  const pen = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const { part } = base.gameTools;
  const r1 = (v) => Math.round(v * 10) / 10;
  const spot = (x, y, w, h) => `left:${part(x, WIDE)};top:${part(y, VIEW)};width:${part(w, WIDE)};height:${part(h, VIEW)}`;
  const layer = (inner, cls) => `<svg class="lf-layer ${cls || ""}" viewBox="0 0 ${WIDE} ${VIEW}" aria-hidden="true">${inner}</svg>`;
  const thing = (src, x, y, w, h) => `<image href="img/${src}.webp" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h || w)}"/>`;
  const petImg = (pet, mood) => `<img src="img/pets/${pet}-${mood}.webp" alt="" draggable="false">`;
  // A pet on the picture: x is its middle, y its feet.
  const figure = (pet, mood, x, y, size, cls) => `<span class="lf-pet ${cls || ""}" style="${spot(x - size / 2, y - size * 0.95, size, size)}">${petImg(pet, mood)}</span>`;
  const cloud = (x, y, k, fill) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k})" fill="${fill || "#fff"}"><ellipse cx="55" cy="44" rx="50" ry="17"/><circle cx="38" cy="32" r="19"/><circle cx="68" cy="27" r="24"/></g>`;
  const SPARKS = ["#ff9db4", "#ffd95f", "#8fd0f5", "#a5d98a"];
  const confetti = Array.from({ length: 22 }, (_, i) => `<rect width="7" height="11" rx="2" transform="translate(${r1(((i * 0.618) % 1) * WIDE)} ${r1(i * 7.4)}) rotate(${i * 41})" fill="${SPARKS[i % 4]}"/>`).join("");
  const number = (x, y, n, size, fill) => `<text x="${r1(x)}" y="${r1(y + size * 0.355)}" text-anchor="middle" font-size="${size}" fill="${fill || "#4a3a2e"}">${n}</text>`;
  const plate = (x, y, r, n, on) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${on ? "#ffd95f" : "#fffdf6"}" stroke="${on ? "#e08a1c" : INK}" stroke-width="${on ? 5 : 3.6}"/>${n === "" ? "" : number(x, y, n, r * (n > 9 ? 1.05 : 1.25))}`;
  // Whom it is for and how many, in sight all the time.
  const tag = (inner, n, x, y, w) => `<span class="lf-tag" style="${spot(x, y, w, 50)}">${inner}<b>${n}</b></span>`;

  // ---------- the house with the lift ----------
  const FLOOR = 96;
  const HERE = 118; // the top of the floor where the lift is
  const SHAFT = [88, 206];
  const SOIL = 130;
  const TALL = TOP * FLOOR + SOIL;
  // What is on each floor: the wall, and [picture, middle, size, how far down its feet are in the picture].
  const ROOMS = {
    1: ["#f6e3c5", ["zhuyin/potted-plant", 0.5, 70, 1]], 2: ["#d5ecf7", ["zhuyin/bathtub", 0.5, 84, 0.98]], 3: ["#dfe9fb", ["furniture/snowman", 0.5, 82, 1]], 4: ["#fde3d2", ["furniture/popcorn", 0.5, 78, 1]],
    5: ["#d3eef0", ["furniture/fishpool", 0.5, 96, 0.84]], 6: ["#fbe0ea", ["furniture/balloons", 0.5, 86, 1]], 7: ["#fff0c2", ["furniture/cake", 0.5, 78, 0.98]], 8: ["#e3f1d3", ["toys/tramp", 0.5, 104, 0.78]],
    9: ["#d9d3f3", ["furniture/alien", 0.5, 78, 1]], 10: ["#c5d3f2", ["furniture/moon", 0.5, 74, 0.95]],
  };
  const FLOATS = [6, 10];
  const floorTop = (f) => (TOP - f) * FLOOR;
  function house(goal, friend, covered) {
    const [x1, x2] = SHAFT;
    const room = (f) => {
      const y = floorTop(f);
      const dark = covered && f > CLOCK.SEEN;
      const [wall, [src, mid, size, feet]] = ROOMS[f];
      const here = f === goal;
      const wide = WIDE - x2;
      const back = `<rect y="${y}" width="${x1}" height="${FLOOR}" fill="#f2cfa6"/><rect x="${x2}" y="${y}" width="${wide}" height="${FLOOR}" fill="${dark ? "#6f6a8c" : wall}"/><rect x="${x2}" y="${y + FLOOR - 11}" width="${wide}" height="11" fill="${dark ? "#5d5878" : "#e0c39a"}"/>`;
      const small = here ? size * 0.72 : size;
      const inside = dark ? "" : thing(src, x2 + wide * (here ? 0.74 : mid) - small / 2, y + FLOOR - 7 - small * feet, small) + (here ? thing(`pets/${friend}-happy`, x2 + 2, y + FLOOR - 6 - 62, 64) : "");
      return `${back}${inside}<path d="M0 ${y}H${x1}M${x2} ${y}H${WIDE}" ${pen(4)}/>${dark ? cloud(0, y + 16, 0.8) : plate(x1 / 2, y + FLOOR / 2, 27, f)}`;
    };
    const ground = TOP * FLOOR;
    const rails = Array.from({ length: TOP * 2 }, (_, i) => `M${x1 + 9} ${i * (FLOOR / 2) + 24}h9M${x2 - 18} ${i * (FLOOR / 2) + 24}h9`).join("");
    return `<svg viewBox="0 0 ${WIDE} ${TALL}" aria-hidden="true">${Array.from({ length: TOP }, (_, i) => room(i + 1)).join("")}<rect x="${x1}" width="${x2 - x1}" height="${ground}" fill="#8d8299"/><path d="${rails}" stroke="#b5abc0" stroke-width="4.500" stroke-linecap="round"/><path d="M${x1} 0V${ground}M${x2} 0V${ground}" ${pen(4)}/><rect y="${ground}" width="${WIDE}" height="${SOIL}" fill="#a9d491"/><path d="M0 ${ground}H${WIDE}" ${pen(4)}/></svg>`;
  }
  function liftView(step, state, pet, friend) {
    const { at, stage, pos } = state;
    const goal = step.goals[at];
    const mid = (SHAFT[0] + SHAFT[1]) / 2;
    const wide = SHAFT[1] - SHAFT[0] - 12;
    const covered = step.level === 3 && !state.shown && stage !== "stop";
    // The house moves, the lift stays in the middle of the picture.
    const home = HERE - (TOP - 1) * FLOOR;
    return `<span class="lf-house" style="top:${part(home, VIEW)};height:${part(TALL, VIEW)};--ms:${stage === "stop" ? 260 : Math.round(state.pace * CLOCK.MOVE)}ms;transform:translateY(${r1((pos * FLOOR * 1000) / TALL) / 10}%)">${house(goal, friend, covered)}</span>`
      + layer(`<path d="M${mid} 0V${HERE + 6}" ${pen(5)}/><rect x="${mid - wide / 2}" y="${HERE + 4}" width="${wide}" height="${FLOOR - 8}" rx="9" fill="#fff6dd" ${pen(4)}/><rect x="${mid - wide / 2}" y="${HERE + 4}" width="${wide}" height="14" rx="7" fill="#f0785c" ${pen(4)}/><circle cx="${SHAFT[0] / 2}" cy="${HERE + FLOOR / 2}" r="31" fill="none" stroke="#f0a92e" stroke-width="7"/>`)
      + figure(pet, stage === "stop" && state.hit === "right" ? "jump" : "happy", mid, HERE + FLOOR - 7, 76)
      + tag(petImg(friend, "happy"), goal, mid - 54, 8, 108);
  }
  const stripes = (wall) => `<rect width="${WIDE}" height="${VIEW}" fill="${wall}"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${r1((WIDE * (i + 0.25)) / 6)}" width="${r1(WIDE / 12)}" height="236" fill="#fff" opacity=".28"/>`).join("")}<rect y="236" width="${WIDE}" height="52" fill="#e6c89c"/><path d="M0 236H${WIDE}" ${pen(3.6)}/>`;
  const bunting = thing("furniture/bunting", 10, -92, 320);
  function roomView(step, state, pet, friend) {
    const f = W.valueAt(step, state.at, state.i);
    const [wall, [src, , , feet]] = ROOMS[f];
    const right = state.hit === "right";
    const size = right ? 150 : 128;
    const floats = FLOATS.includes(f);
    const what = (x, y) => `<span class="lf-thing ${floats ? "floats" : "sways"}" style="${spot(x - size / 2, y - size * feet, size, size)}"><img src="img/${src}.webp" alt="" draggable="false"></span>`;
    if (!right) return layer(stripes(wall) + plate(44, 62, 29, f, true)) + what(218, floats ? 190 : 256) + figure(pet, "happy", 108, 270, 126);
    return layer(stripes(wall) + bunting + plate(44, 92, 29, f, true)) + what(170, floats ? 196 : 250) + figure(pet, "jump", 68, 276, 128, "joy") + figure(friend, "jump", 272, 276, 128, "joy late") + layer(confetti);
  }

  // ---------- pearls for a cup of tea ----------
  const CUP = { x: 138, top: 128, foot: 268, wide: 78, narrow: 56 }; // half its width above and below
  const PEARL = 15;
  // Where they come to lie: four rows of three, the later ones above.
  const LIES = (() => {
    const out = [];
    [3, 3, 3, 3].forEach((n, row) => { for (let i = 0; i < n; i += 1) out.push([CUP.x + (i - (n - 1) / 2) * 31, CUP.foot - 19 - row * 27]); });
    return out;
  })();
  // It falls out of the spout and rolls to its place.
  const pearl = (x, y, cls) => `<i class="lf-pearl ${cls || ""}" style="--x:${r1(((CUP.x - x) / PEARL) * 50)}%;--y:${r1(((74 - y) / PEARL) * 50)}%;left:${part(x - PEARL, WIDE)};top:${part(y - PEARL, VIEW)};width:${part(PEARL * 2, WIDE)}"></i>`;
  const stall = `<rect width="${WIDE}" height="${VIEW}" fill="#fdeedd"/><rect y="236" width="${WIDE}" height="52" fill="#d9a874"/><path d="M0 236H${WIDE}" ${pen(4)}/>${Array.from({ length: 6 }, (_, i) => `<path d="M${r1((WIDE * i) / 6)} 0h${r1(WIDE / 6)}v16a${r1(WIDE / 12)} 22 0 0 1-${r1(WIDE / 6)} 0Z" fill="${i % 2 ? "#fff" : "#f7b6c4"}" ${pen(3)}/>`).join("")}<path d="M${CUP.x - 34} 44H${CUP.x + 34}L${CUP.x + 20} 84H${CUP.x - 20}Z" fill="#c9d3dc" ${pen(4)}/>`;
  const cupForm = `M${CUP.x - CUP.wide} ${CUP.top}L${CUP.x - CUP.narrow} ${CUP.foot}H${CUP.x + CUP.narrow}L${CUP.x + CUP.wide} ${CUP.top}`;
  function teaView(step, state, pet, friend) {
    const { at, stage, i, pos, hit } = state;
    const goal = step.goals[at];
    const over = stage === "stop" || stage === "scene";
    const done = stage === "scene";
    const covered = !over && !state.shown && W.isCovered(step, i);
    // Too many: the ones that were too much roll over the table.
    const spill = done && hit === "late" ? i - goal : 0;
    const dots = Array.from({ length: over ? i : pos }, (_, k) => {
      const out = k - (i - spill);
      return spill && out >= 0 ? pearl(226 + out * 40, 272, "out") : pearl(LIES[k][0], LIES[k][1]);
    }).join("");
    const drinks = done && hit === "right";
    const straw = drinks ? `<path d="M${CUP.x + 16} ${CUP.foot - 30}L${CUP.x + 52} 70L${CUP.x + 84} 62" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M${CUP.x + 16} ${CUP.foot - 30}L${CUP.x + 52} 70L${CUP.x + 84} 62" fill="none" stroke="#ff9db4" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` : "";
    const milk = drinks ? `<path d="M${CUP.x - CUP.wide + 5} ${CUP.top + 30}L${CUP.x - CUP.narrow} ${CUP.foot}H${CUP.x + CUP.narrow}L${CUP.x + CUP.wide - 5} ${CUP.top + 30}Z" fill="#e9c49a"/>` : "";
    const sleeve = covered ? `<path d="${cupForm}Z" fill="#8fc4b4" ${pen(4)}/><path d="M${CUP.x} 196m-22-3c0-13 44-13 44 0c0 15-22 27-22 27s-22-12-22-27Z" fill="#fff" opacity=".9"/>` : "";
    const waits = figure(friend, drinks ? "eat" : "happy", 276, 268, 118, drinks ? "joy" : hit && hit !== "right" && done ? "no" : "");
    return layer(stall + `<path d="${cupForm}Z" fill="#fff" opacity=".6"/>` + milk + straw) + waits + `<span class="lf-pearls" style="--ms:${Math.round(state.pace * CLOCK.MOVE)}ms">${dots}</span>`
      + layer(`<path d="${cupForm}" fill="none" ${pen(4)}/><path d="M${CUP.x - CUP.wide + 15} ${CUP.top + 14}l5 26" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>${sleeve}${covered ? plate(31, 196, 25, "", true) + [21, 31, 41].map((x) => `<circle cx="${x}" cy="196" r="3.4" fill="#4a3a2e"/>`).join("") : plate(31, 196, 25, over ? i : Math.min(i, pos), true)}`)
      + tag(petImg(friend, "happy"), goal, 222, 62, 108) + (drinks ? layer(confetti) : "");
  }

  // ---------- the rocket ----------
  const PAD = 238;
  const night = `<rect width="${WIDE}" height="${VIEW}" fill="#4d5a95"/><rect y="150" width="${WIDE}" height="${VIEW - 150}" fill="#6672ac"/>${Array.from({ length: 16 }, (_, i) => `<path transform="translate(${r1(((i * 0.618 + 0.1) % 1) * WIDE)} ${r1((i * 37) % 176 + 8)}) scale(${3 + (i % 3) * 1.6})" d="M0-1L.3-.3 1 0 .3.3 0 1-.3.3-1 0-.3-.3Z" fill="#ffe89a"/>`).join("")}`;
  const moonland = `<path d="M-4 ${PAD + 8}Q90 ${PAD - 18} 170 ${PAD + 4}T${WIDE + 4} ${PAD - 2}V${VIEW + 4}H-4Z" fill="#b9b3d6" ${pen(4)}/><ellipse cx="42" cy="268" rx="20" ry="7" fill="#9d96c0"/><ellipse cx="300" cy="262" rx="16" ry="6" fill="#9d96c0"/>`;
  const padArt = `<path d="M112 ${PAD + 8}h116l12 30H100Z" fill="#f3c98b" ${pen(4)}/>${[0, 1, 2, 3].map((i) => `<path d="M${122 + i * 27} ${PAD + 15}l10 15" stroke="#f0785c" stroke-width="7" stroke-linecap="round"/>`).join("")}`;
  const smoke = (k) => `<span class="lf-smoke" style="${spot(170 - 86 * k, PAD - 34 * k, 172 * k, 64 * k)}"><svg viewBox="0 0 172 64" aria-hidden="true">${[[30, 42, 20], [62, 30, 26], [100, 34, 28], [140, 42, 21]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f2f0fa"/>`).join("")}</svg></span>`;
  const WHERE = { moon: ["furniture/moon", 190, 84], planet: ["furniture/planet", 210, 92], star: ["furniture/star", 176, 84] };
  function rocketView(step, state, pet, friend) {
    const { at, stage, i, hit } = state;
    const n = Math.max(0, W.valueAt(step, at, i));
    const over = stage === "stop" || stage === "scene";
    const covered = !over && !state.shown && W.isCovered(step, i);
    if (stage === "scene" && hit === "right") {
      const [src, size, y] = WHERE[step.places[at]];
      return layer(night) + `<span class="lf-thing floats" style="${spot(192 - size / 2, y - size / 2 + 6, size, size)}"><img src="img/${src}.webp" alt="" draggable="false"></span><span class="lf-rocket there" style="${spot(16, 20, 92, 144)}"><img src="img/furniture/rocket.webp" alt="" draggable="false"></span>${layer(moonland)}${figure(pet, "jump", 96, 278, 112, "joy")}${figure(friend, "jump", 244, 278, 112, "joy late")}${layer(confetti)}`;
    }
    const mood = stage === "scene" && hit === "late" ? "sleepy" : "happy";
    const cls = over ? (hit === "right" ? "up" : hit === "late" ? "sleeps" : "puffs") : stage === "go" ? "ready" : "";
    // What stands on the board: a number, or nothing but stars once it is covered.
    const shown = covered ? [-22, 0, 22].map((x) => `<circle cx="${x}" cy="0" r="6" fill="#ffd95f"/>`).join("") : number(0, 0, n, 50, "#ffd95f");
    const zzz = mood === "sleepy" ? `<g fill="#fff" class="lf-zzz">${number(228, 166, "z", 28, "#fff")}${number(250, 148, "z", 36, "#fff")}${number(278, 126, "Z", 42, "#fff")}</g>` : "";
    return layer(night + `<g transform="translate(54 62)"><rect x="-45" y="-34" width="90" height="68" rx="14" fill="#35406f" ${pen(4)}/>${shown}</g>` + moonland + padArt)
      + (over && hit !== "right" ? smoke(hit === "early" ? 1 : 0.6) : "")
      + `<span class="lf-rocket ${cls}" style="${spot(120, 74, 100, 168)}"><img src="img/furniture/rocket.webp" alt="" draggable="false"></span>`
      + (over && hit === "right" ? smoke(1.25) : "") + (zzz ? layer(zzz) : "")
      + figure(pet, mood, 56, 280, 96) + figure(friend, mood, 286, 280, 96) + `<span class="lf-tag rocket" style="${spot(238, 36, 86, 52)}"><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M20 2C29 9 30 20 29 31H11C10 20 11 9 20 2Z" fill="#fff" ${pen(3.4)}/><path d="M20 2C25 6 27 10 28 15H12C13 10 15 6 20 2Z" fill="#f0785c" ${pen(3)}/><path d="M11 22L4 32L11 33M29 22L36 32L29 33" fill="#f0785c" ${pen(3)}/><path d="M15 33Q20 48 25 33Z" fill="#ffb347"/></svg><b>0</b></span>`;
  }

  // ---------- the board ----------
  // The sign lifts have for 「open the doors」, the lid for the cup, and a rocket that goes up.
  const SIGN = {
    lift: `<path d="M44 12L14 32L44 52ZM76 12L106 32L76 52Z" fill="#fff"/><path d="M60 6V58" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`,
    tea: `<path d="M38 32H82L77 60H43Z" fill="#f3d6b0" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M30 24H90" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M64 20L70 3" stroke="#ffd0dd" stroke-width="8" stroke-linecap="round"/>`,
    rocket: `<path d="M60 3C73 13 74 30 72 44H48C46 30 47 13 60 3Z" fill="#fff"/><path d="M48 30L37 46L48 47ZM72 30L83 46L72 47Z" fill="#fff"/><circle cx="60" cy="25" r="6" fill="#8a6fc9"/><path d="M52 50Q60 70 68 50Z" fill="#ffd95f"/>`,
  };
  const VIEWS = { lift: liftView, tea: teaView, rocket: rocketView };
  // state: { at: which of the three, stage, i: how far it counted, pos: where it moves to, pace, hit, shown, pet }
  //   ask  it is asked    go  it counts    stop  it was pressed    scene  what came of it
  function liftBoard(step, state) {
    const pet = state.pet || "cat";
    const friend = W.friendOf(step, state.at, pet);
    const view = step.dress === "lift" && state.stage === "scene" ? roomView : VIEWS[step.dress];
    const live = state.stage === "go" && !state.shown;
    const cls = live ? "" : state.stage === "stop" ? " down" : " off";
    const pips = `<span class="lf-pips" aria-hidden="true">${step.goals.map((_, k) => `<i class="${k < state.at ? "on" : ""}"></i>`).join("")}</span>`;
    return `<div class="mt-lift ${state.stage} ${step.dress}${state.hit ? ` ${state.hit}` : ""}" data-at="${state.at}" data-i="${state.i}"><div class="lf-view">${view(step, state, pet, friend)}${pips}</div><button type="button" class="lf-stop ${step.dress}${cls}" data-act="lf-stop" aria-label="按一下">`
      + `<svg viewBox="0 0 120 64" aria-hidden="true">${SIGN[step.dress]}</svg></button></div>`;
  }

  // ---------- all three are done ----------
  function party(step, own) {
    const pet = own || "cat";
    const guests = step.goals.map((_, at) => W.friendOf(step, at, pet));
    const all = (y, size) => [pet].concat(guests).map((one, i) => figure(one, step.dress === "tea" ? "eat" : "jump", 48 + i * 81, y, size, i % 2 ? "joy late" : "joy")).join("");
    const big = (src, x, y, w, h) => `<span class="lf-thing sways" style="${spot(x, y, w, h || w)}"><img src="img/${src}.webp" alt="" draggable="false"></span>`;
    const body = step.dress === "lift" ? layer(stripes("#fff0c2") + bunting) + big("furniture/cake", 98, 64, 144) + all(280, 104)
      : step.dress === "tea" ? layer(`<rect width="${WIDE}" height="${VIEW}" fill="#d5ecf9"/>${cloud(6, 10, 0.8)}${cloud(236, 2, 0.9)}<rect y="220" width="${WIDE}" height="68" fill="#a3cf87"/>`) + big("furniture/teastall", 80, 8, 180) + all(280, 104)
        : layer(night) + big("furniture/moon", 8, 10, 96) + big("furniture/planet", 232, 6, 104) + big("furniture/rocket", 124, 2, 96, 150) + layer(moonland) + all(280, 100);
    return `<div class="mt-lift party ${step.dress}"><div class="lf-view">${body}${layer(confetti)}</div></div>`;
  }

  const mine = (step) => step.key === "lift";
  const scene = (step, show) => (mine(step) ? party(step, show && show.pet) : base.scene(step, show));
  const board = (step) => (mine(step) ? liftBoard(step, { at: 0, stage: "ask", i: 0, pos: 0, pace: W.paceOf(step) }) : base.board(step));
  function idea(key) {
    if (key !== "lift") return base.idea(key);
    return `<svg viewBox="0 0 100 100"><rect x="8" y="6" width="46" height="88" rx="8" fill="#8d8299" ${pen(5)}/><path d="M31 6V34" ${pen(4)}/><rect x="14" y="34" width="34" height="34" rx="5" fill="#fff6dd" ${pen(4)}/><path d="M28 43L20 51L28 59ZM34 43L42 51L34 59Z" fill="#3f9fd0"/><circle cx="76" cy="51" r="19" fill="#ffd95f" stroke="#e08a1c" stroke-width="5"/><text x="76" y="61" text-anchor="middle" font-size="28" font-weight="800" fill="#4a3a2e">7</text></svg>`;
  }
  return Object.assign({}, base, { liftBoard, liftParty: party, scene, board, idea, LIFT_HIGH: HIGH });
});
