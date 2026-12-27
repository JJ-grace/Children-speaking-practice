(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-wide-art.js") : root.BOBO.mathWideArt, inNode ? require("./math-hands.js") : root.BOBO.mathHands);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathHandsArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, hands) {
  // The pictures of js/math-hands.js, made like those of js/math-wide-art.js: spec, board, scene and idea.
  const { START, LINE, INK, pen, r1, svg, pic, text, badge, cross, at } = base.kit;
  const { FILL, mix, shade, path } = base.tools;
  const { WOOD, OK } = base.startTools;
  const ORANGE = "#e0862a";
  const PINK = "#b94570";
  const BLUE = "#5b9bd5";
  const tick = (x, y, s) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s || 1})"><circle r="13" fill="${OK}" stroke="#fff" stroke-width="2.4"/><path d="M-6 0 L-1.5 5 L7 -5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const no = (x, y) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="13" fill="#fff" stroke="#c9566f" stroke-width="2.4"/>${cross(r1(x), r1(y), 6)}`;
  const frame = (x, y, w, h, on) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="13" fill="${on ? "#eef8f0" : "#fffdf8"}" stroke="${on ? OK : "#eadbc6"}" stroke-width="${on ? 4 : 2}"/>`;
  const isIt = (step, i) => String(i) === step.right;
  // The cards of a question side by side in the explanation: two or three in a row, four in two rows.
  function places(n, w, h) {
    const cols = n === 4 ? 2 : n;
    return Array.from({ length: n }, (_, i) => [(w / cols) * ((i % cols) + 0.5), (h / Math.ceil(n / cols)) * (Math.floor(i / cols) + 0.5)]);
  }

  // ---------- 連連看 ----------
  const outline = (points, s, x, y) => `<path d="${path(points.map(([px, py]) => [r1(x + px * s), r1(y + py * s)]))} Z" fill="#e3f0fb" fill-rule="evenodd" stroke="${BLUE}" stroke-width="5" stroke-linejoin="round"/>`;
  const FIELD = { s: 1.62, x: 79, y: 27, high: 214 };
  const dotAt = ([x, y]) => [FIELD.x + x * FIELD.s, FIELD.y + y * FIELD.s];
  // Each number stands beside its dot, where the others are far from it.
  function labels(points) {
    const dots = points.map(dotAt);
    const mid = [0, 1].map((k) => dots.reduce((sum, one) => sum + one[k], 0) / dots.length);
    const out = [];
    dots.forEach((dot, i) => {
      const far = Array.from({ length: 16 }, (_, k) => [dot[0] + 20 * Math.cos((k * Math.PI) / 8), dot[1] + 20 * Math.sin((k * Math.PI) / 8)]).map((spot) => {
        const near = Math.min(...dots.map((other, k) => (k === i ? 99 : Math.hypot(other[0] - spot[0], other[1] - spot[1]))), ...out.map((other) => Math.hypot(other[0] - spot[0], other[1] - spot[1])));
        return { spot, good: Math.min(near, 34) + 0.5 * (Math.hypot(spot[0] - mid[0], spot[1] - mid[1]) - Math.hypot(dot[0] - mid[0], dot[1] - mid[1])) };
      }).sort((a, b) => b.good - a.good)[0];
      out.push(far.spot);
    });
    return out;
  }
  // go: how many lines are drawn (2.5: half of the third one); the last one goes back to 1.
  function linkBoard(step, now) {
    const { points } = step;
    const dots = points.map(dotAt);
    const go = now ? now.go || 0 : 0;
    const whole = Math.min(points.length, Math.floor(go + 0.001));
    const trace = dots.concat([dots[0]]).slice(0, whole + 1);
    if (go > whole && whole < points.length) {
      const [a, b] = [dots[whole], dots[(whole + 1) % points.length]];
      trace.push([mix(a[0], b[0], go - whole), mix(a[1], b[1], go - whole)]);
    }
    const line = trace.length > 1 ? `<path d="${path(trace.map((p) => p.map(r1)))}${whole >= points.length ? " Z" : ""}" fill="${now.ok ? "#e3f0fb" : "none"}" fill-rule="evenodd" stroke="${BLUE}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>` : "";
    const names = labels(points);
    return svg(320, FIELD.high, line + dots.map(([x, y], i) => (i ? "" : `<circle cx="${r1(x)}" cy="${r1(y)}" r="12" fill="${START}" ${pen(2)}/>`) + `<circle cx="${r1(x)}" cy="${r1(y)}" r="5.4" fill="${INK}"/>`).join("") + names.map(([x, y], i) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="11" fill="#fffdf8" fill-opacity=".85"/>${text(i + 1, x, y, 21, PINK)}`).join(""));
  }

  // ---------- 過山洞 ----------
  // Every ride from the front, standing on (0, 0), exactly as wide and high as js/math-hands.js says.
  const tyre = (x, w) => `<rect x="${x}" y="-7" width="${w}" height="7" rx="2" fill="#55504b" ${pen(1.4)}/>`;
  const lamp = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f" ${pen(1.5)}/>`;
  const PANE = "#e3f2fc";
  const block = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${pen(2)}/>`;
  const RIDE = {
    bus: () => tyre(-14, 7) + tyre(7, 7) + block(-16, -51, 32, 47, 5, FILL.blue) + block(-12, -44, 24, 19, 3, PANE) + lamp(-10, -14, 3) + lamp(10, -14, 3) + `<path d="M-4 -14 H4" ${pen(2)}/>`,
    car: () => tyre(-19, 8) + tyre(11, 8) + `<path d="M-14 -18 L-9 -33 H9 L14 -18 Z" fill="${PANE}" ${pen(2)}/>` + block(-21, -20, 42, 16, 6, FILL.red) + lamp(-14, -12, 3.6) + lamp(14, -12, 3.6) + `<path d="M-5 -12 H5" ${pen(2)}/>`,
    truck: () => tyre(-19, 9) + tyre(10, 9) + block(-22, -49, 44, 42, 3, "#fffdf8") + block(-16, -34, 32, 30, 5, FILL.green) + block(-11, -30, 22, 12, 2, PANE) + lamp(-10, -11, 3) + lamp(10, -11, 3),
    train: () => `<path d="M-19 -1 H19" ${pen(3)}/>` + `<path d="M-18 -4 V-28 Q-18 -45 0 -45 Q18 -45 18 -28 V-4 Z" fill="${FILL.yellow}" ${pen(2)}/>` + block(-11, -38, 22, 14, 4, PANE) + lamp(-10, -12, 3) + lamp(10, -12, 3) + `<path d="M-18 -19 H18" ${pen(2)}/>`,
  };
  const HILL = [90, 92];
  // Round (0, 0) at the middle of its ground.
  const hole = (w, h) => `M${r1(-w / 2)} 0 V${-h + 9} Q${r1(-w / 2)} ${-h} ${r1(-w / 2 + 9)} ${-h} H${r1(w / 2 - 9)} Q${r1(w / 2)} ${-h} ${r1(w / 2)} ${-h + 9} V0 Z`;
  const cave = ({ w, h }) => `<path d="M-44 0 V-50 Q-40 -88 -12 -88 H16 Q42 -86 44 -48 V0 Z" fill="#a9cf8d" ${pen(2.4)}/><path d="${hole(w, h)}" fill="#5b4a3f" ${pen(2.2)}/>`;
  const caveBoard = (step) => svg(320, 66, `<path d="M96 60 H224" stroke="#d8c6ae" stroke-width="5" stroke-linecap="round"/>${at(160, 58, RIDE[step.ride]())}`);
  // go: how many caves it has tried; between two it drives on.
  function caveScene(step, now) {
    const n = step.options.length;
    const s = n > 3 ? 0.84 : 1;
    const x = (i) => (320 / n) * (i + 0.5);
    const go = now.go || 0;
    const floor = 150;
    const rides = go > 0 && go <= n ? Math.min(n - 1, go < 1 ? go - 1 : go - 1) : -1;
    const caves = step.options.map((one, i) => {
      const fits = hands.caveFits(step.ride, one);
      const done = go >= i + 1;
      const on = now.ok && isIt(step, i);
      return (on ? frame(x(i) - 160 / n + 2, floor - 92 * s - 28, 320 / n - 4, 92 * s + 42, true) : "") + at(x(i), floor, cave(one), `scale(${s})`)
        + (done && fits ? at(x(i), floor, RIDE[step.ride](), `scale(${s})`) : "") + (done ? (fits ? tick(x(i), floor - 92 * s - 8) : no(x(i), floor - 92 * s - 8)) : "");
    }).join("");
    // Before a cave it stands lower down, in front of the way in.
    const drive = go < n || !now.ok ? at(x(Math.max(0, Math.min(n - 1, rides))), floor + 48 * s + 6, RIDE[step.ride](), `scale(${s})`) : "";
    return svg(320, 214, `<path d="M6 ${floor + 1} H314" stroke="#d8c6ae" stroke-width="5" stroke-linecap="round"/>${caves}${drive}`);
  }

  // ---------- 兩個一組 ----------
  // Where the things lie on a plate round (0, 0): in rows, to and fro, so that two that follow each other are neighbours.
  function lying(n, seed) {
    const cols = n <= 4 ? 2 : n <= 9 ? 3 : 4;
    const rows = Math.ceil(n / cols);
    const [gx, gy] = [n > 9 ? 24 : n > 4 ? 29 : 34, rows > 3 ? 21 : rows > 2 ? 27 : 32];
    return Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / cols);
      const col = row % 2 ? cols - 1 - (i % cols) : i % cols;
      const some = (k) => ((Math.sin((seed + i * 7 + k) * 12.9) * 43758.5) % 1) * 2;
      return [(col - (cols - 1) / 2) * gx + some(1), (row - (rows - 1) / 2) * gy + some(2)];
    });
  }
  // pairs: how many twos have a ring; left: the one that is left has one of its own.
  function plate({ food, many: n, seed }, now) {
    const spots = lying(n, seed);
    const size = n > 9 ? 21 : n > 4 ? 25 : 30;
    const pairs = Math.min(now.pairs || 0, Math.floor(n / 2));
    return `<ellipse cx="0" cy="0" rx="58" ry="51" fill="#fff" ${pen(3)}/><ellipse cx="0" cy="0" rx="49" ry="42" fill="none" stroke="#eadbc6" stroke-width="2"/>`
      + Array.from({ length: pairs }, (_, i) => { const [[x1, y1], [x2, y2]] = [spots[2 * i], spots[2 * i + 1]]; const d = `M${r1(x1)} ${r1(y1)} L${r1(x2)} ${r1(y2)}`; return `<path d="${d}" stroke="${OK}" stroke-width="${size + 2}" stroke-linecap="round"/><path d="${d}" stroke="#e2f4e6" stroke-width="${size - 3}" stroke-linecap="round"/>`; }).join("")
      + (now.left && n % 2 ? `<circle cx="${r1(spots[n - 1][0])}" cy="${r1(spots[n - 1][1])}" r="${size / 2 + 2}" fill="#fff0cf" stroke="${ORANGE}" stroke-width="3.4"/>` : "")
      + spots.map(([x, y]) => pic(food, x - size / 2, y - size / 2, size)).join("");
  }
  function twosScene(step, now) {
    const n = step.options.length;
    const s = n > 3 ? 0.92 : n > 2 ? 0.82 : 1.05;
    const [w, h] = [320, n > 3 ? 206 : 150];
    return svg(w, h, places(n, w, h).map(([x, y], i) => (now.ok && isIt(step, i) ? frame(x - 62 * s, y - 54 * s, 124 * s, 108 * s, true) : "") + at(x, y, plate(step.options[i], now), `scale(${s})`)).join(""));
  }

  // ---------- 摸球 ----------
  const ball = (x, y, color, r) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r || 9}" fill="${FILL[color]}" ${pen(2)}/>`;
  // An open jar standing on (0, 0), 88 wide and 92 high.
  function jar({ balls }) {
    const cols = balls.length > 6 ? 4 : 3;
    const gap = balls.length > 6 ? 18.6 : 22;
    return `<path d="M-30 -86 V-78 Q-42 -74 -42 -62 V-12 Q-42 0 -30 0 H30 Q42 0 42 -12 V-62 Q42 -74 30 -78 V-86 Z" fill="#eaf5fd" ${pen(2.8)}/>`
      + balls.map((color, i) => ball((i % cols - (cols - 1) / 2) * gap, -13 - Math.floor(i / cols) * 21, color, balls.length > 6 ? 8.6 : 9.6)).join("")
      + `<ellipse cx="0" cy="-86" rx="31" ry="6.5" fill="#d5e8f4" ${pen(2.6)}/>`;
  }
  // seen: how many jars have been counted; out: 0 to 1, a ball comes out of the right one.
  function grabScene(step, now) {
    const n = step.options.length;
    const s = n > 3 ? 0.86 : 1;
    const x = (i) => (320 / n) * (i + 0.5);
    const floor = 146;
    return svg(320, 190, step.options.map((one, i) => {
      const many = hands.ballsOf(one, step.color);
      const on = now.ok && isIt(step, i);
      const shown = on && step.want !== "never" && now.out > 0;
      return (on ? frame(x(i) - 160 / n + 2, 30, 320 / n - 4, 158, true) : "") + at(x(i), floor, jar(one), `scale(${s})`)
        + (shown ? ball(x(i), mix(floor - 60, floor - 86 * s - 22, now.out), step.color, 10) : "")
        + (i < (now.seen || 0) ? ball(x(i) - 12, 168, step.color, 9) + text(many, x(i) + 12, 168, 24, on ? OK : INK) : "");
    }).join(""));
  }

  // ---------- 量一量 ----------
  // Lies from (0, 0) to the right, w long and about 26 high round its middle line.
  const LONG = {
    pencil: (w) => `<path d="M0 -10 H9 V10 H0 Q0 0 0 -10 Z" fill="${FILL.red}" ${pen(2.2)}/><rect x="9" y="-10" width="7" height="20" fill="#d9dfe6" ${pen(2.2)}/><rect x="16" y="-10" width="${w - 38}" height="20" fill="${FILL.yellow}" ${pen(2.2)}/><path d="M${w - 22} -10 L${w} 0 L${w - 22} 10 Z" fill="#f7e2c1" ${pen(2.2)}/><path d="M${w - 8} -3.6 L${w} 0 L${w - 8} 3.6 Z" fill="${INK}"/>`,
    brush: (w) => `<path d="M7 -6 H${w - 34} L${w - 30} -5 H${w - 4} Q${w} -5 ${w} -1 V3 Q${w} 7 ${w - 4} 7 H7 Q0 7 0 0 Q0 -6 7 -6 Z" fill="${FILL.green}" ${pen(2.2)}/>` + Array.from({ length: 5 }, (_, i) => `<rect x="${r1(w - 29 + i * 5.2)}" y="-16" width="5.2" height="11" fill="${i % 2 ? "#cfe6f7" : "#fff"}" ${pen(1.6)}/>`).join(""),
    worm: (w) => { const n = Math.max(3, Math.round(w / 19)); const r = 11; const gap = (w - 2 * r) / n; return Array.from({ length: n }, (_, i) => `<circle cx="${r1(r + i * gap)}" cy="${i % 2 ? 2 : 0}" r="${r - 1}" fill="${i % 2 ? FILL.green : shade(FILL.green, 0.88)}" ${pen(2.2)}/>`).join("") + `<circle cx="${r1(w - r)}" cy="-1" r="${r}" fill="${FILL.green}" ${pen(2.2)}/><circle cx="${r1(w - r + 3)}" cy="-4" r="2" fill="${INK}"/><path d="M${r1(w - r - 1)} 3 Q${r1(w - r + 3)} 6 ${r1(w - r + 6)} 2 M${r1(w - r - 3)} -11 L${r1(w - r - 6)} -17 M${r1(w - r + 3)} -11 L${r1(w - r + 5)} -17" fill="none" ${pen(2)}/>`; },
    snake: (w) => { const n = Math.max(2, Math.round((w - 26) / 34)); const g = (w - 26) / n; const d = `M4 3 ${Array.from({ length: n }, (_, i) => `Q${r1(4 + g * (i + 0.5))} ${i % 2 ? 14 : -14} ${r1(4 + g * (i + 1))} ${i === n - 1 ? 0 : 3}`).join(" ")}`; return `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="12" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c9a6e0" stroke-width="7.6" stroke-linecap="round"/><ellipse cx="${w - 14}" cy="0" rx="13" ry="9" fill="#c9a6e0" ${pen(2.2)}/><circle cx="${w - 9}" cy="-3" r="2" fill="${INK}"/>`; },
  };
  // marks: the lines down from both its ends; count: how many blocks have been counted.
  function measureBoard(step, now) {
    const g = step.all > 8 ? 30 : 36;
    const left = 160 - (step.all * g) / 2;
    const [from, to] = [left + step.start * g, left + (step.start + step.n) * g];
    const count = now ? now.count || 0 : 0;
    const y = 62;
    const blocks = Array.from({ length: step.all }, (_, i) => {
      const nth = i - step.start + 1;
      const on = nth >= 1 && nth <= count;
      return `<rect x="${r1(left + i * g)}" y="${y}" width="${g}" height="${g}" rx="4" fill="${i % 2 ? FILL.green : FILL.blue}"${now && now.marks && !(nth >= 1 && nth <= step.n) ? ' opacity=".35"' : ""} ${pen(2.4)}/>${on ? badge(nth, left + (i + 0.5) * g, y + g / 2, 11) : ""}`;
    }).join("");
    const marks = now && now.marks ? [from, to].map((x) => `<path d="M${r1(x)} 10 V${y + g + 8}" stroke="${ORANGE}" stroke-width="3.4" stroke-dasharray="5 5" stroke-linecap="round"/>`).join("") : "";
    return svg(320, 110, blocks + at(from, 38, LONG[step.thing](step.n * g)) + marks);
  }

  // ---------- 哪一組拼得成 ----------
  // A piece in its box of w by h with the left upper corner at (0, 0).
  const FORM = {
    box: (w, h) => `M0 0 H${w} V${h} H0 Z`, tri: (w, h) => `M${w / 2} 0 L${w} ${h} H0 Z`, hang: (w, h) => `M0 0 H${w} L${w / 2} ${h} Z`,
    left: (w, h) => `M0 0 L${w} ${h} H0 Z`, right: (w, h) => `M${w} 0 V${h} H0 Z`, hull: (w, h) => `M0 0 H${w} L${w - hands.SLANT} ${h} H${hands.SLANT} Z`, dome: (w, h) => `M0 ${h} A${w / 2} ${h} 0 0 1 ${w} ${h} Z`,
  };
  const piece = ([form, w, h, color]) => `<path d="${FORM[form](w, h)}" fill="${FILL[color]}" ${pen(2)}/>`;
  const GAP = 8;
  // Side by side, all on one ground, in a card of 140 by 62.
  function piecesRow(pieces) {
    const wide = pieces.reduce((sum, one) => sum + one[1] + GAP, -GAP);
    let x = -wide / 2;
    return pieces.map((one) => { const spot = [x, -one[2]]; x += one[1] + GAP; return spot; });
  }
  const PIECES = [140, 62];
  const sizeOf = (it) => { const all = hands.BUILDS[it][1]; return [Math.max(...all.map((one) => one[3] + one[1])), Math.max(...all.map((one) => one[4] + one[2]))]; };
  const whole = (it, fill, line) => hands.BUILDS[it][1].map(([form, w, h, x, y]) => at(x, y, `<path d="${FORM[form](w, h)}" fill="${fill}" stroke="${line || fill}" stroke-width="${line ? 5 : 1}" stroke-linejoin="round"/>`)).join("");
  function buildBoard(step) {
    const [w, h] = sizeOf(step.it);
    // The edge only round the whole: first all of them with a line, then without.
    return svg(240, h + 10, at(120 - w / 2, 5, whole(step.it, "#c9b7a6", LINE) + whole(step.it, "#c9b7a6")));
  }
  // go: how many pieces are in their places (1.5: the second one is on its way).
  function buildScene(step, now) {
    const [w, h] = sizeOf(step.it);
    const s = 1.55;
    const all = hands.BUILDS[step.it][1];
    const pieces = step.options[Number(step.right)].pieces;
    const row = piecesRow(pieces);
    const go = now.go || 0;
    const [left, top] = [160 - (w * s) / 2, 6];
    const ground = 206;
    return svg(320, 212, at(left, top, whole(step.it, now.ok ? "#cdeccd" : "#e6dbcd", now.ok ? OK : "#c9b7a6"), `scale(${s})`)
      + pieces.map((one, i) => {
        const p = Math.max(0, Math.min(1, go - i));
        const [, , , x, y] = all[i];
        return at(mix(160 + row[i][0] * 1.2, left + x * s, p), mix(ground + row[i][1] * 1.2, top + y * s, p), piece(one), `scale(${r1(mix(1.2, s, p) * 100) / 100})`);
      }).join(""));
  }

  // ---------- 剪繩子 ----------
  // The rope as many short steps, its corners rounded off.
  function ropeWay(name) {
    const { points, ring } = hands.ROPES[name];
    const n = points.length;
    const out = [];
    const bend = 34;
    const toward = (a, b, far) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const t = Math.min(far, d / 2) / d; return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; };
    const line = (a, b) => { const d = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (let i = 0; i < d; i += 1) out.push([mix(a[0], b[0], i / d), mix(a[1], b[1], i / d)]); };
    const corners = points.map((p, i) => (ring || (i && i < n - 1) ? [toward(p, points[(i - 1 + n) % n], bend), p, toward(p, points[(i + 1) % n], bend)] : [p, p, p]));
    corners.forEach(([a, p, b], i) => {
      if (a !== b) for (let t = 0; t < 1; t += 0.04) out.push([(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * p[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * p[1] + t * t * b[1]]);
      if (ring || i < n - 1) line(b, corners[(i + 1) % n][0]);
    });
    return ring ? out.concat([out[0]]) : out.concat([points[n - 1]]);
  }
  // Cut at every place where a cut meets it; near one, `gap` of it is left out.
  function ropeParts(step, gap) {
    const way = ropeWay(step.rope);
    const { ring, across } = hands.ROPES[step.rope];
    const k = across ? 1 : 0;
    const cuts = hands.cutsOf(step);
    const parts = [[]];
    way.forEach((p, i) => {
      if (i && cuts.some((cut) => (way[i - 1][k] - cut) * (p[k] - cut) < 0 || way[i - 1][k] === cut)) parts.push([]);
      parts[parts.length - 1].push(p);
    });
    if (ring) parts[0] = parts.pop().concat(parts[0]);
    // Each end of a cut goes back a little.
    return parts.map((one) => one.filter((p) => cuts.every((cut) => Math.abs(p[k] - cut) >= gap)));
  }
  const ropeLine = (points, color) => { const d = path(points.map((p) => p.map(r1))); return `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color || WOOD}" stroke-width="10.4" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${LINE}" stroke-opacity=".45" stroke-width="10" stroke-dasharray="1.6 6"/>`; };
  const RED = "#d8344a";
  const scissors = `<circle cx="-15" cy="-7" r="6" fill="none" stroke="${RED}" stroke-width="4"/><circle cx="-15" cy="7" r="6" fill="none" stroke="${RED}" stroke-width="4"/><path d="M-10 -4 L14 7 L4 -1 Z M-10 4 L14 -7 L4 1 Z" fill="#aeb8c4" ${pen(1.6)}/>`;
  const PARTS = [FILL.blue, FILL.yellow, FILL.green, FILL.red, "#c9a6e0", "#f3b27a", "#b9d7d2"];
  const midOf = (points) => points[Math.floor(points.length / 2)];
  // cut: 0 to 1, the scissors go along the red lines; count: how many pieces have their number.
  function snipBoard(step, now) {
    const { across } = hands.ROPES[step.rope];
    const cuts = hands.cutsOf(step);
    const cut = now ? now.cut || 0 : 0;
    const count = now ? now.count || 0 : 0;
    const turn = (inner) => (step.flip ? `<g transform="translate(320 0) scale(-1 1)">${inner}</g>` : inner);
    const parts = ropeParts(step, cut >= 1 ? 9 : 0);
    const ropes = cut >= 1 ? parts.map((one, i) => ropeLine(one, i < count || now.ok ? PARTS[i % PARTS.length] : WOOD)).join("") : ropeLine(ropeWay(step.rope));
    const lines = cuts.map((v) => {
      const [from, to] = across ? [[46, v], [290, v]] : [[v, 46], [v, 184]];
      const [x, y] = [mix(from[0], to[0], cut), mix(from[1], to[1], cut)];
      return `<path d="M${from} L${to}" stroke="${RED}" stroke-width="3.6" stroke-dasharray="7 6"/>${cut < 1 ? at(across ? x - 14 : x, across ? y : y - 14, scissors, across ? "" : "rotate(90)") : ""}`;
    }).join("");
    const nth = parts.slice(0, count).map((one, i) => { const [x, y] = midOf(one); return badge(i + 1, step.flip ? 320 - x : x, y, 12); }).join("");
    return svg(320, 190, turn(ropes + lines) + nth);
  }

  // ---------- all kinds ----------
  const CARDS = {
    outline: [108, 108, 0, ({ points }) => `<g transform="translate(-54 0)">${outline(points, 0.98, 5, 5)}</g>`],
    cave: [HILL[0], HILL[1], 90, cave], twos: [122, 106, 53, (o) => plate(o, {})], balls: [92, 98, 95, jar],
    pieces: [PIECES[0], PIECES[1], 59, ({ pieces }) => { const row = piecesRow(pieces); return pieces.map((one, i) => at(row[i][0], row[i][1], piece(one))).join(""); }],
  };
  const KINDS = base.KINDS.concat(Object.keys(CARDS));
  function spec(option) {
    if (!CARDS[option.k]) return base.spec(option);
    const [w, h, y, draw] = CARDS[option.k];
    return svg(w, h, at(w / 2, y, draw(option)));
  }
  const BOARD = { link: linkBoard, cave: caveBoard, measure: measureBoard, build: buildBoard, snip: snipBoard };
  const SCENE = { link: linkBoard, cave: caveScene, twos: twosScene, grab: grabScene, measure: measureBoard, build: buildScene, snip: snipBoard };
  const board = (step) => (SCENE[step.key] ? (BOARD[step.key] ? BOARD[step.key](step) : "") : base.board(step));
  const scene = (step, show) => (SCENE[step.key] ? SCENE[step.key](step, show || {}) : base.scene(step, show));
  function idea(key) {
    if (key === "link") return svg(100, 100, `<path d="M20 80 L50 18 L80 80" fill="none" stroke="${BLUE}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${[[20, 80], [50, 18], [80, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${INK}"/>`).join("")}`);
    if (key === "cave") return svg(92, 92, at(46, 90, cave({ w: 46, h: 62 }) + RIDE.bus()));
    if (key === "twos") return svg(122, 106, at(61, 53, plate({ food: "strawberry", many: 5, seed: 3 }, { pairs: 2, left: true })));
    if (key === "grab") return svg(92, 98, at(46, 95, jar({ balls: ["red", "blue", "red", "red", "blue", "red"] })));
    if (key === "measure") return svg(120, 76, Array.from({ length: 3 }, (_, i) => `<rect x="${6 + i * 36}" y="38" width="36" height="32" rx="4" fill="${i % 2 ? FILL.green : FILL.blue}" ${pen(2.4)}/>`).join("") + at(6, 20, LONG.pencil(108)));
    if (key === "build") return svg(PIECES[0], PIECES[1], at(70, 59, CARDS.pieces[3]({ pieces: [["box", 48, 46, "blue"], ["tri", 48, 30, "red"]] })));
    if (key === "snip") return svg(120, 80, ropeLine([[10, 40], [44, 40]]) + ropeLine([[76, 40], [110, 40]]) + `<path d="M60 6 V74" stroke="${RED}" stroke-width="4" stroke-dasharray="7 6"/>`);
    return base.idea(key);
  }
  return Object.assign({}, base, { KINDS, spec, board, scene, idea, ropeParts, ropeWay, sizeOf, PIECES, HILL });
});
