(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-hands-art.js") : root.BOBO.mathHandsArt, inNode ? require("./math-moves.js") : root.BOBO.mathMoves);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathMovesArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, moves) {
  // The pictures of js/math-moves.js, made like those of js/math-hands-art.js: spec, board, scene and idea.
  const { START, flag, LINE, INK, pen, r1, svg, pic, text, badge, cross, at } = base.kit;
  const { FILL: PAINT, mix, path, ARROW } = base.tools;
  const { shape, WOOD, OK } = base.startTools;
  const FILL = Object.assign({ purple: "#c9a6e0" }, PAINT);
  const ORANGE = "#e0862a";
  const tick = (x, y, s) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s || 1})"><circle r="13" fill="${OK}" stroke="#fff" stroke-width="2.4"/><path d="M-6 0 L-1.5 5 L7 -5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const no = (x, y) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="11" fill="#fff" stroke="#c9566f" stroke-width="2.4"/>${cross(r1(x), r1(y), 5)}`;
  const frame = (x, y, w, h, on) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="13" fill="${on ? "#eef8f0" : "#fffdf8"}" stroke="${on ? OK : "#eadbc6"}" stroke-width="${on ? 4 : 2}"/>`;
  // An animal round (x, y).
  const face = (name, x, y, size) => pic(name, x - size / 2, y - size / 2, size);
  const isIt = (step, i) => String(i) === step.right;

  // ---------- 每一隻都有 ----------
  const SEAT = 58;
  const balloon = (x, y) => `<path d="M${x} ${y + 13} Q${x - 1} ${y + 25} ${x - 7} ${y + 33}" fill="none" ${pen(1.8)}/><path d="M${x - 3} ${y + 15} L${x} ${y + 11} L${x + 3} ${y + 15} Z" fill="${FILL.red}" ${pen(1.4)}/><ellipse cx="${x}" cy="${y}" rx="10" ry="12" fill="${FILL.red}" ${pen(2)}/><path d="M${x - 5} ${y - 4} Q${x - 4} ${y - 8} ${x} ${y - 8}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
  // One row of them from (0, 0): SEAT wide each and 60 high. ring: which ones have a ring.
  const crowd = ({ who, what, has }, ring) => has.map((have, i) => {
    const x = i * SEAT;
    return (ring && ring(have) ? `<rect x="${x + 2}" y="2" width="${SEAT - 4}" height="56" rx="12" fill="#ffe9b3" stroke="${ORANGE}" stroke-width="2.6" stroke-dasharray="5 4"/>` : "") + face(who, x + 23, 33, 53) + (have ? (what === "balloon" ? balloon(x + 47, 15) : face(what, x + 44, 42, 29)) : "");
  }).join("");
  // seen: how many rows have been looked at; those that are not it are crossed out.
  function everyScene(step, now) {
    const n = step.options.length;
    const many = step.options[0].has.length;
    const high = 208 / n;
    const s = Math.min((high - 10) / 60, 262 / (many * SEAT));
    // Looked for: who has none, or (每一隻都沒有, 只有一隻有) who has one.
    const ring = (have) => (["all", "but"].includes(step.want) ? !have : have);
    return svg(320, 212, step.options.map((one, i) => {
      const y = 2 + i * high;
      const seen = i < (now.seen || 0);
      const on = now.ok && isIt(step, i);
      return `<g${now.ok && !on ? ' opacity=".45"' : ""}>${frame(3, y + 1, 314, high - 5, on)}${at(144 - (many * SEAT * s) / 2, y + (high - 3 - 60 * s) / 2, crowd(one, seen && ring), `scale(${r1(s * 100) / 100})`)}${seen ? (isIt(step, i) ? tick(294, y + high / 2 - 1) : no(294, y + high / 2 - 1)) : ""}</g>`;
    }).join(""));
  }

  // ---------- 只能踩星星 ----------
  const FORMS = { star: "yellow", moon: "blue", heart: "pink", circle: "red", triangle: "green" };
  const form = (name, x, y, s) => at(x, y, shape(name, FILL[FORMS[name]]), `scale(${s})`);
  const house = (who, x, y, on) => `${on ? `<rect x="${x - 28}" y="${y - 29}" width="56" height="56" rx="12" fill="#eef8f0" stroke="${OK}" stroke-width="4"/>` : ""}<rect x="${x - 19}" y="${y - 7}" width="38" height="29" rx="3" fill="#fffdf8" ${pen(2.4)}/><path d="M${x - 24} ${y - 6} L${x} ${y - 25} L${x + 24} ${y - 6} Z" fill="${FILL.red}" ${pen(2.4)}/>${face(who, x, y + 7, 33)}`;
  // go: how many squares the bear has gone on from the first one; one more, and it is at the house.
  function starsBoard(step, now) {
    const [rows, cols] = [step.cells.length, step.cells[0].length];
    const g = cols > 4 ? 40 : 44;
    const left = 160 - (cols * g) / 2;
    const top = 7;
    const mid = ([r, c]) => [left + (c + 0.5) * g, top + (r + 0.5) * g];
    const doorstep = (home) => [home.side ? left + cols * g + 30 : left - 30, top + (home.row + 0.5) * g];
    const goal = step.homes[0];
    const begin = [left - 17, mid([step.start, 0])[1]];
    const stops = [begin].concat(step.way.map(mid), [doorstep(goal)]);
    const go = now ? now.go || 0 : 0;
    const been = now ? step.way.slice(0, Math.floor(go + 0.001)).map(String) : [];
    const cells = step.cells.flatMap((row, r) => row.map((name, c) => {
      const [x, y] = mid([r, c]);
      const first = r === step.start && c === 0;
      const on = been.includes(`${r},${c}`);
      return `<rect x="${x - g / 2}" y="${y - g / 2}" width="${g}" height="${g}" fill="${on ? "#d8f0d3" : first ? START : "#fffdf8"}" ${pen(2)}/><g${now && now.ok && !on ? ' opacity=".4"' : ""}>${form(name, x, y, 0.62)}</g>`;
    })).join("");
    const i = Math.min(stops.length - 2, Math.floor(go));
    const [x, y] = [0, 1].map((k) => mix(stops[i][k], stops[i + 1][k], Math.min(1, go - i)));
    const trail = go > 0 ? `<path d="${path(stops.slice(0, i + 1).concat([[x, y]]))}" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round"/>` : "";
    return svg(320, rows * g + 13, cells + step.homes.map((home, k) => house(home.who, ...doorstep(home), now && now.ok && k === 0)).join("") + at(left - 50, begin[1] + 19, flag(1)) + trail + (now && now.ok ? "" : face("bear", x, y, 37)));
  }

  // ---------- 猜拳 ----------
  const SKIN = "#fde0c5";
  const round = (x, y, w, h, r, fill, width) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill || SKIN}" ${pen(width || 2.4)}/>`;
  // A finger from (x, y) up, turned.
  const finger = (x, y, turn, long, wide) => `<g transform="translate(${x} ${y}) rotate(${turn})">${round(-wide / 2, -long, wide, long + 6, wide / 2)}</g>`;
  const sleeve = (y) => round(-15, y, 30, 18, 4, FILL.blue);
  // Round (0, 0), 76 wide and 96 high.
  const HAND = {
    rock: sleeve(20) + round(-27, -20, 54, 44, 14) + [0, 1, 2, 3].map((i) => round(-27 + i * 13.5, -26, 13.5, 25, 6.5)).join("") + round(-29, 1, 39, 14, 7),
    scissors: sleeve(26) + finger(-8, -4, -17, 38, 12.5) + finger(9, -4, 17, 38, 12.5) + round(-23, -9, 46, 38, 13) + round(-3, -5, 13, 21, 6.5) + round(9, -5, 13, 21, 6.5) + round(-21, 8, 31, 13, 6.5),
    paper: sleeve(26) + finger(-16, 12, -62, 27, 12) + finger(-16, -2, -13, 30, 11.4) + finger(-5.4, -4, -4, 36, 11.4) + finger(5.4, -4, 4, 35, 11.4) + finger(16, -2, 14, 28, 11) + `<path d="M-22 -4 V17 Q-22 30 -9 30 H9 Q22 30 22 17 V-4 Z" fill="${SKIN}" ${pen(2.4)}/><path d="M-20.4 -7 H20.4 V0 H-20.4 Z" fill="${SKIN}"/>`,
  };
  const HANDSIZE = [84, 98];
  const hand = (name, x, y, s) => at(x, y, HAND[name], `scale(${s || 1})`);
  const player = ({ who, hand: name }, x, y, s) => at(x, y, face(who, -20, 14, 62) + `<circle cx="27" cy="-12" r="30" fill="#fff" stroke="#eadbc6" stroke-width="2.4"/>` + hand(name, 27, -8, 0.56), `scale(${s || 1})`);
  const PLAYERSIZE = [120, 100];
  const fistBoard = (step) => (step.shown ? svg(240, 120, face(step.who, 74, 66, 96) + `<path d="M112 72 L132 58 V84 Z" fill="#fff" stroke="#eadbc6" stroke-width="2.4"/><rect x="128" y="8" width="92" height="104" rx="20" fill="#fff" stroke="#eadbc6" stroke-width="2.4"/><path d="M129.5 62 V80" stroke="#fff" stroke-width="4"/>${hand(step.shown, 174, 62, 0.94)}` ) : "");
  // hit: 0 to 1, the hand that wins comes to the other one and pushes it over; ok: who won, or which hand it is.
  function fistScene(step, now) {
    const hit = now.hit || 0;
    const [won, lost] = [step.wins, moves.BEATS[step.wins]];
    const group = !step.shown;
    const y = group ? 58 : 100;
    const s = group ? 0.92 : 1.3;
    const push = Math.max(0, (hit - 0.5) * 2);
    const it = step.options[Number(step.right)];
    // The hand that is the answer has a frame; the other one is what the animal showed.
    const ring = (x) => `<rect x="${x - 48 * s}" y="${y - 52 * s}" width="${96 * s}" height="${106 * s}" rx="16" fill="#eef8f0" stroke="${OK}" stroke-width="4"/>`;
    const [a, b] = [mix(74, 116, Math.min(1, hit * 2)), 232];
    const rule = (now.ok && !group ? ring(it.hand === won ? 74 : 246) : "") + hand(won, now.ok ? 74 : a, y, s)
      + `<g transform="translate(${r1(b + push * 14)} ${r1(y + push * 5)}) rotate(${r1(push * 24)}) scale(${s})"${push ? ` opacity="${r1((1 - push * 0.45) * 100) / 100}"` : ""}>${HAND[lost]}</g>`
      + (now.ok ? tick(74 + 34 * s, y - 40 * s) : "");
    if (!group) return svg(320, 206, rule);
    const n = step.options.length;
    const wide = 320 / n;
    const small = Math.min(0.8, (wide - 6) / PLAYERSIZE[0]);
    return svg(320, 212, rule + step.options.map((one, i) => {
      const on = now.ok && isIt(step, i);
      return (on ? frame(wide * i + 2, 120, wide - 4, 88, true) : "") + `<g${now.ok && !on ? ' opacity=".5"' : ""}>${player(one, wide * (i + 0.5), 164, small)}</g>`;
    }).join(""));
  }

  // ---------- 換位子 ----------
  const chair = (x, y, w, on) => `<rect x="${r1(x - w / 2)}" y="${y}" width="${w}" height="11" rx="5.5" fill="${on ? START : WOOD}" ${pen(2)}/>`;
  const CHAIR = 58;
  // One row from (0, 0), CHAIR wide each and 62 high.
  const seatRow = ({ row }) => row.map((who, i) => chair((i + 0.5) * CHAIR, 50, 46) + face(who, (i + 0.5) * CHAIR, 29, 50)).join("");
  const twoWay = (x1, x2, y, up) => {
    const mid = (x1 + x2) / 2;
    const d = `M${r1(x1)} ${y} Q${r1(mid)} ${r1(y - up)} ${r1(x2)} ${y}`;
    const head = (x, way) => `M${r1(x + way * 11)} ${y - 9} L${r1(x)} ${y} L${r1(x + way * 1)} ${y - 12}`;
    return `<path d="${d} ${head(x1, 1)} ${head(x2, -1)}" fill="none" stroke="${ORANGE}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  function seatsBoard(step) {
    const n = step.row.length;
    const w = 300 / n;
    const x = (who) => 10 + (step.row.indexOf(who) + 0.5) * w;
    // While two are named they light up, with an arrow from one to the other.
    const said = step.swaps.map((pair, i) => { const [a, b] = pair.map(x).sort((p, q) => p - q); return `<g class="mt-say" opacity="0" data-say="swap${i}">${[a, b].map((one) => `<rect x="${r1(one - 33)}" y="28" width="66" height="78" rx="14" fill="#ffe9a6"/>`).join("")}${twoWay(a, b, 25, 30)}</g>`; }).join("");
    return svg(320, 112, said + step.row.map((who) => chair(x(who), 92, 56) + face(who, x(who), 64, 66)).join(""));
  }
  // go: 1.5 is halfway through the second change.
  function seatsScene(step, now) {
    const n = step.row.length;
    const w = 312 / n;
    const go = now.go || 0;
    const turn = Math.min(step.swaps.length - 1, Math.floor(go));
    const t = Math.min(1, go - turn);
    const row = step.swaps.slice(0, turn).reduce(moves.swapped, step.row);
    const next = moves.swapped(row, step.swaps[turn]);
    const x = (i) => 4 + (i + 0.5) * w;
    const y = 128;
    const active = (who) => step.swaps[turn].includes(who) && t < 1;
    const size = Math.min(80, w - 2);
    return svg(320, 206, (now.ok ? frame(3, y - size / 2 - 16, 314, size + 46, true) : "") + row.map((_, i) => chair(x(i), y + size / 2 - 6, size - 12, active(row[i]))).join("")
      + row.slice().sort((a, b) => active(a) - active(b)).map((who) => {
        const [from, to] = [row.indexOf(who), next.indexOf(who)];
        // One goes over the top, the other low in front.
        const lift = from === to ? 0 : Math.sin(Math.PI * t) * (from < to ? -72 : 34);
        return face(who, mix(x(from), x(to), t), y + lift, size);
      }).join("") + (now.ok ? tick(302, y - size / 2 - 14) : ""));
  }

  // ---------- 燈反過來 ----------
  const [LIT, DARK] = ["#ffd84d", "#5d6b88"];
  const LAMPS = { 2: [96, 122], 3: [126, 122] };
  // A house standing on (0, 0); mark: a window with a ring.
  function lampHouse(cols, on, mark) {
    const w = cols * 32 + 14;
    const h = 100;
    return `<path d="M${-w / 2 - 7} ${-h + 4} L0 ${-h - 18} L${w / 2 + 7} ${-h + 4} Z" fill="${FILL.red}" ${pen(2.6)}/><rect x="${-w / 2}" y="${-h + 3}" width="${w}" height="${h - 4}" rx="4" fill="#e9dcf3" ${pen(2.6)}/>`
      + on.map((lit, i) => { const [x, y] = [-w / 2 + 10 + (i % cols) * 32, -h + 10 + Math.floor(i / cols) * 30]; return `<rect x="${x}" y="${y}" width="26" height="24" rx="4" fill="${lit ? LIT : DARK}" ${pen(2)}/>${lit ? `<path d="M${x + 6} ${y + 9} L${x + 11} ${y + 5}" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` : ""}${i === mark ? `<rect x="${x - 4}" y="${y - 4}" width="34" height="32" rx="7" fill="none" stroke="${ORANGE}" stroke-width="4"/>` : ""}`; }).join("");
  }
  const NIGHT = (w, h) => `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="16" fill="#dfe6f3"/>`;
  const lampsBoard = (step) => svg(220, 134, NIGHT(220, 134) + at(110, 128, lampHouse(step.cols, step.on)));
  // count: how many windows have changed; beside it stands how it was.
  function lampsScene(step, now) {
    const count = now.count || 0;
    const wide = step.cols === 3;
    const list = step.on.map((one, i) => (i < count ? 1 - one : one));
    return svg(320, 206, `<rect x="2" y="2" width="316" height="202" rx="16" fill="#dfe6f3"/>` + at(wide ? 66 : 60, 178, lampHouse(step.cols, step.on), "scale(.9)") + at(wide ? 134 : 124, 120, ARROW(24))
      + (now.ok ? `<rect x="${wide ? 152 : 148}" y="6" width="${wide ? 162 : 142}" height="194" rx="16" fill="#eef8f0" stroke="${OK}" stroke-width="4"/>` : "") + at(wide ? 233 : 219, 194, lampHouse(step.cols, list, count > 0 && count < step.on.length ? count - 1 : -1), `scale(${wide ? 1.2 : 1.4})`));
  }

  // ---------- 摩天輪 ----------
  const CABINS = ["yellow", "blue", "pink", "green", "purple", "red"];
  const WHEEL = { x: 160, y: 104, r: 74 };
  // go: how many places it has turned.
  function ferrisBoard(step, now) {
    const n = step.riders.length;
    const { x, y, r } = WHEEL;
    const go = now ? now.go || 0 : 0;
    const big = n > 6 ? 24 : 27;
    const spot = (i) => { const a = Math.PI / 2 - step.way * ((i - go) * 2 * Math.PI) / n; return [x + r * Math.cos(a), y + r * Math.sin(a)]; };
    const spokes = step.riders.map((_, i) => { const [px, py] = spot(i); return `<path d="M${x} ${y} L${r1(px)} ${r1(py)}" stroke="${WOOD}" stroke-width="4"/>`; }).join("");
    // Two arrows round the wheel, the way it turns.
    const bow = (from, to) => { const p = (deg, far) => [x + far * Math.cos((deg * Math.PI) / 180), y + far * Math.sin((deg * Math.PI) / 180)]; const R = r + big + 16; const [a, b] = step.way > 0 ? [from, to] : [to, from]; const end = p(b, R); const dir = ((b + step.way * 90) * Math.PI) / 180; const tip = (turn) => [end[0] - 15 * Math.cos(dir + turn), end[1] - 15 * Math.sin(dir + turn)]; return `<path d="M${p(a, R).map(r1)} A${R} ${R} 0 0 ${step.way > 0 ? 1 : 0} ${end.map(r1)} M${tip(0.6).map(r1)} L${end.map(r1)} L${tip(-0.6).map(r1)}" fill="none" stroke="${ORANGE}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`; };
    const cabins = step.riders.map((who, i) => { const [px, py] = spot(i); const on = now && now.ok && i === step.by; return `<circle cx="${r1(px)}" cy="${r1(py)}" r="${big}" fill="${on ? "#eef8f0" : FILL[CABINS[i % CABINS.length]]}" stroke="${on ? OK : LINE}" stroke-width="${on ? 4.5 : 2.4}"/>${face(who, px, py, big * 1.5)}`; }).join("");
    // The lowest place.
    const stage = `<path d="M${x - 40} ${y + r + big + 5} H${x + 40}" stroke="${LINE}" stroke-width="13" stroke-linecap="round"/><path d="M${x - 40} ${y + r + big + 5} H${x + 40}" stroke="${START}" stroke-width="8" stroke-linecap="round"/>`;
    return svg(320, 214, `<path d="M${x - 48} ${y + r + big} L${x} ${y} L${x + 48} ${y + r + big}" fill="none" ${pen(5)}/>${stage}${spokes}<circle cx="${x}" cy="${y}" r="${r}" fill="none" ${pen(4)}/><circle cx="${x}" cy="${y}" r="8" fill="${FILL.yellow}" ${pen(2.4)}/>${bow(-38, 8)}${bow(142, 188)}${cabins}${now && go >= 1 ? badge(Math.floor(go + 0.001), 292, 186, 18) : ""}`);
  }

  // ---------- 車子要出去 ----------
  // From above, its front to the right, round (0, 0): 68 by 32.
  const auto = (color) => `${[-22, 13].map((x) => `<rect x="${x}" y="-19" width="12" height="38" rx="3" fill="#55504b"/>`).join("")}<rect x="-34" y="-16" width="68" height="32" rx="10" fill="${FILL[color]}" ${pen(2.4)}/><rect x="9" y="-12" width="9" height="24" rx="3" fill="#e3f2fc" ${pen(1.8)}/><rect x="-24" y="-11" width="7" height="22" rx="3" fill="#e3f2fc" ${pen(1.8)}/><circle cx="30" cy="-10" r="2.8" fill="#ffd23f" ${pen(1.2)}/><circle cx="30" cy="10" r="2.8" fill="#ffd23f" ${pen(1.2)}/>`;
  const PLOT = { g: 39, x: 24, y: 8 };
  // go: how many of the moves are done (the last one is the red car leaving).
  function parkBoard(step, now) {
    const { g, x: left, y: top } = PLOT;
    const [w, h] = moves.LOT;
    const go = now ? now.go || 0 : 0;
    const spot = (car) => [left + (car.x + (car.down ? 0.5 : 1)) * g, top + (car.y + (car.down ? 1 : 0.5)) * g];
    const lines = Array.from({ length: w - 1 }, (_, i) => `M${left + (i + 1) * g} ${top} V${top + h * g}`).concat(Array.from({ length: h - 1 }, (_, i) => `M${left} ${top + (i + 1) * g} H${left + w * g}`)).join(" ");
    const gate = [top + moves.EXIT * g, top + (moves.EXIT + 1) * g];
    const cars = step.cars.map((car) => {
      const i = step.moves.findIndex((move) => move.color === car.color);
      let [x, y] = spot(car);
      if (i >= 0) { const to = spot(step.moves[i].to); const t = Math.max(0, Math.min(1, go - i)); [x, y] = [mix(x, to[0], t), mix(y, to[1], t)]; }
      if (car.color === "red") x += Math.max(0, go - step.moves.length) * g * 5.6;
      const now1 = now && i >= 0 && go >= i && go < i + 1;
      return at(x, y, (now1 ? `<rect x="-40" y="-23" width="80" height="46" rx="13" fill="${START}"/>` : "") + auto(car.color), car.down ? "rotate(90)" : "");
    });
    // The red one last, so that it is never under another one.
    const art = `<rect x="${left - 4}" y="${top - 4}" width="${w * g + 8}" height="${h * g + 8}" rx="8" fill="#ece8e1" ${pen(4.4)}/><path d="${lines}" stroke="#d9d2c8" stroke-width="2"/><path d="M${left + w * g + 4} ${gate[0] + 3} V${gate[1] - 3}" stroke="#ece8e1" stroke-width="8"/><path d="M${left + w * g - 2} ${gate[0]} h12 M${left + w * g - 2} ${gate[1]} h12" ${pen(4.4)}/>${cars.slice(1).join("")}${go > step.moves.length ? "" : at(left + w * g + 27, (gate[0] + gate[1]) / 2, ARROW(30))}${cars[0]}`;
    return svg(320, h * g + 16, step.flip ? `<g transform="translate(320 0) scale(-1 1)">${art}</g>` : art);
  }

  // ---------- 接水管 ----------
  const SIDE = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
  const WATER = "#4aa3df";
  // A piece in its square round (0, 0), g wide.
  const pipeLine = (open, g) => { const [a, b] = Array.from(open).map((side) => SIDE[side].map((v) => (v * g) / 2)); return `M${a} L0 0 L${b}`; };
  const pipePiece = (open, long, wide) => { const g = wide || long; const d = pipeLine(open, long); return `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="${r1(g * 0.46)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#b9c8dc" stroke-width="${r1(g * 0.36)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#e4ecf6" stroke-width="${r1(g * 0.13)}" stroke-linejoin="round"/>`; };
  const square = (x, y, g, fill, line, width) => `<rect x="${r1(x - g / 2)}" y="${r1(y - g / 2)}" width="${g}" height="${g}" fill="${fill}" stroke="${line || "#eadbc6"}" stroke-width="${width || 1.6}"/>`;
  const PIPE_HIGH = 212;
  // put: 0 to 1, the piece comes into its place; flow: 0 to 1, how far the water is.
  function pipeBoard(step, now) {
    const [cols, rows] = step.size;
    const g = Math.floor((PIPE_HIGH - 24) / rows);
    const [left, top] = [178 - (cols * g) / 2, 18];
    const mid = ([x, y]) => [left + (x + 0.5) * g, top + (y + 0.5) * g];
    const need = moves.piecesNeeded(step.way);
    const [gx, gy] = mid(step.way[step.gap]);
    const [ex, ey] = step.way[step.way.length - 1];
    const [bx, by] = mid([ex, ey + 1]);
    const [tx, ty] = [left - g * 0.36, top + g / 2];
    const put = now ? now.put || 0 : 0;
    const flow = now ? now.flow || 0 : 0;
    const grid = Array.from({ length: cols * rows }, (_, i) => square(...mid([i % cols, Math.floor(i / cols)]), g, "#fffdf8")).join("");
    const pieces = step.way.map((one, i) => (i === step.gap ? "" : at(...mid(one), pipePiece(need[i], g)))).join("");
    const tap = at(tx, ty, `${pipePiece("lr", g * 0.74, g)}<rect x="-5" y="${r1(-g * 0.23 - 11)}" width="10" height="12" fill="#b9c8dc" ${pen(2)}/><rect x="-17" y="${r1(-g * 0.23 - 19)}" width="34" height="9" rx="4.5" fill="${FILL.red}" ${pen(2)}/><rect x="${r1(-g * 0.37 - 3)}" y="${r1(-g * 0.34)}" width="8" height="${r1(g * 0.68)}" rx="3" fill="#8fa0b8" ${pen(2)}/>`);
    const gap = !now ? square(gx, gy, g, "#fff0cf", ORANGE, 4) + text("？", gx, gy, r1(g * 0.6), "#d9921a")
      : square(gx, gy, g, now.ok ? "#d8f0d3" : "#fff0cf", now.ok ? OK : ORANGE, 4) + (put > 0 ? at(gx, mix(gy - 40, gy, put), pipePiece(need[step.gap], g), "") : "");
    // The way of the water, from the tap down into the bucket.
    const way = [[left - g * 0.6, ty]].concat(step.way.map(mid), [[bx, by - g * 0.18]]);
    const lengths = way.slice(1).map((p, i) => Math.hypot(p[0] - way[i][0], p[1] - way[i][1]));
    let rest = flow * lengths.reduce((sum, one) => sum + one, 0);
    const wet = [way[0]];
    lengths.forEach((long, i) => { if (rest <= 0) return; const t = Math.min(1, rest / long); wet.push([mix(way[i][0], way[i + 1][0], t), mix(way[i][1], way[i + 1][1], t)]); rest -= long; });
    const water = flow > 0 ? `<path d="${path(wet)}" fill="none" stroke="${WATER}" stroke-width="${r1(g * 0.24)}" stroke-linejoin="round" stroke-linecap="round"/>` : "";
    return svg(320, PIPE_HIGH, grid + gap + pieces + tap + water + face("bucket", bx, by + 2, g * 0.92) + (now && now.ok ? tick(bx + g * 0.4, by + g * 0.3, 0.85) : ""));
  }

  // ---------- 怎麼分的 ----------
  const DOTS = { 1: [[0, 0]], 2: [[-6, 0], [6, 0]], 3: [[-6, 4], [6, 4], [0, -6]], 4: [[-5.6, -5], [5.6, -5], [-5.6, 6], [5.6, 6]] };
  const MIDDLE = { star: 2, heart: -3, circle: 0, square: 0 };
  const spots = (n, y) => DOTS[n].map(([dx, dy]) => `<circle cx="${dx}" cy="${dy + (y || 0)}" r="3.6" fill="${INK}"/>`).join("");
  const token = (one, x, y, s) => at(x, y, shape(one.shape, FILL[one.color], pen(2.2)) + spots(one.dots, MIDDLE[one.shape]), `scale(${s})`);
  const PLACES3 = [[-21, -17], [21, -17], [0, 21]];
  // Round (0, 0), 112 wide.
  // room: 0 to 1, they make room for a fourth one.
  const PLACES4 = [[-20, -19], [20, -19], [-20, 20], [20, 20]];
  const dish = ({ things }, room) => `<circle r="54" fill="#fff" ${pen(2.6)}/><circle r="47" fill="none" stroke="#eadbc6" stroke-width="2"/>${things.map((one, i) => token(one, ...PLACES3[i].map((v, k) => mix(v, PLACES4[i][k], room || 0)), 0.74)).join("")}`;
  const sortedBoard = (step) => svg(200, 104, `<rect x="58" y="3" width="84" height="72" rx="16" fill="#fff0cf" stroke="${ORANGE}" stroke-width="3.4"/>${token(step.it, 100, 39, 1.2)}${at(100, 90, ARROW(18), "rotate(90)")}`);
  // What a plate has in common, by itself: a colour, a form without colour, dots.
  function sign(part, one) {
    if (part === "color") return `<path d="M-13 3 C-15 -9 -3 -14 4 -11 C15 -12 17 0 12 8 C5 14 -11 13 -13 3 Z" fill="${FILL[one.color]}" ${pen(2)}/>`;
    if (part === "shape") return `<g transform="scale(.62)">${shape(one.shape, "#fff", pen(4))}</g>`;
    return spots(one.dots);
  }
  // seen: how many plates have been looked at; go: 0 to 1, the thing goes to its plate.
  function sortedScene(step, now) {
    const n = step.options.length;
    const x = (i) => (320 / n) * (i + 0.5);
    const s = n > 2 ? 0.9 : 1.05;
    const y = 146;
    const it = Number(step.right);
    const go = now.go || 0;
    const [ex, ey] = [x(it) + PLACES4[3][0] * s, y + 4 + PLACES4[3][1] * s];
    return svg(320, 212, step.options.map((one, i) => {
      const on = now.ok && i === it;
      return (on ? frame(x(i) - 160 / n + 2, 60, 320 / n - 4, 150, true) : "") + at(x(i), y + 4, dish(one, i === it ? go : 0), `scale(${s})`) + (i < (now.seen || 0) ? `<circle cx="${r1(x(i))}" cy="78" r="17" fill="#fff" stroke="${i === it ? OK : "#c9b7a6"}" stroke-width="3"/>${at(x(i), 78, sign(step.part, one.things[0]))}` : "");
    }).join("") + (go < 1 ? `<circle cx="${r1(mix(160, ex, go))}" cy="${r1(mix(29, ey, go))}" r="27" fill="#fff0cf" stroke="${ORANGE}" stroke-width="3"/>` : "") + token(step.it, mix(160, ex, go), mix(29, ey, go), mix(0.86, 0.74 * s, go)));
  }

  // ---------- all kinds ----------
  const CARDS = {
    crowd: [0, 62, 0, (o) => crowd(o)], hand: [HANDSIZE[0], HANDSIZE[1], 52, ({ hand: name }) => HAND[name]], player: [PLAYERSIZE[0], PLAYERSIZE[1], 50, (o) => player(o, 0, 0, 0.98)],
    seats: [0, 64, 0, seatRow], lamps: [0, 124, 121, ({ cols, on }) => lampHouse(cols, on)], auto: [84, 48, 24, ({ color }) => auto(color)],
    tube: [64, 64, 32, ({ open }) => square(0, 0, 62, "#fffdf8") + pipePiece(open, 62)], dish: [112, 112, 56, dish],
  };
  const KINDS = base.KINDS.concat(Object.keys(CARDS));
  function spec(option) {
    if (!CARDS[option.k]) return base.spec(option);
    const [w, h, y, draw] = CARDS[option.k];
    if (option.k === "crowd") return svg(option.has.length * SEAT, h, draw(option));
    if (option.k === "seats") return svg(option.row.length * CHAIR, h, draw(option));
    const wide = option.k === "lamps" ? LAMPS[option.cols][0] : w;
    return svg(wide, h, at(wide / 2, y, draw(option)));
  }
  const BOARD = { stars: starsBoard, fist: fistBoard, seats: seatsBoard, lamps: lampsBoard, ferris: ferrisBoard, park: parkBoard, pipe: pipeBoard, sorted: sortedBoard };
  const SCENE = { every: everyScene, stars: starsBoard, fist: fistScene, seats: seatsScene, lamps: lampsScene, ferris: ferrisBoard, park: parkBoard, pipe: pipeBoard, sorted: sortedScene };
  const board = (step) => (SCENE[step.key] ? (BOARD[step.key] ? BOARD[step.key](step) : "") : base.board(step));
  const scene = (step, show) => (SCENE[step.key] ? SCENE[step.key](step, show || {}) : base.scene(step, show));
  function idea(key) {
    if (key === "every") return svg(SEAT * 2, 62, crowd({ who: "rabbit", what: "balloon", has: [1, 1] }));
    if (key === "stars") return svg(110, 56, [["star", 28], ["star", 80]].map(([name, x]) => square(x, 28, 50, "#fffdf8", LINE, 2.4) + form(name, x, 28, 0.78)).join(""));
    if (key === "fist") return svg(150, 98, hand("scissors", 40, 52, 0.9) + hand("rock", 112, 50, 0.9));
    if (key === "seats") return svg(128, 84, face("cat", 32, 56, 50) + face("rabbit", 96, 56, 50) + twoWay(32, 96, 27, 26));
    if (key === "lamps") return svg(96, 124, at(48, 121, lampHouse(2, [1, 0, 0, 1, 1, 0])));
    if (key === "ferris") return svg(112, 104, `<circle cx="56" cy="50" r="34" fill="none" ${pen(4)}/>${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${r1(56 + 34 * Math.sin((i * Math.PI) / 3))}" cy="${r1(50 - 34 * Math.cos((i * Math.PI) / 3))}" r="12" fill="${FILL[CABINS[i]]}" ${pen(2.4)}/>`).join("")}<circle cx="56" cy="50" r="6" fill="${FILL.yellow}" ${pen(2.4)}/>`);
    if (key === "park") return svg(128, 52, at(40, 26, auto("red")) + at(102, 26, ARROW(32)));
    if (key === "pipe") return svg(64, 64, at(32, 32, pipePiece("ld", 62)));
    if (key === "sorted") return svg(112, 112, at(56, 56, dish({ things: [{ shape: "star", color: "blue", dots: 1 }, { shape: "heart", color: "blue", dots: 3 }, { shape: "circle", color: "blue", dots: 2 }] })));
    return base.idea(key);
  }
  return Object.assign({}, base, { KINDS, spec, board, scene, idea, SEAT });
});
