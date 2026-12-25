(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-life.js") : root.BOBO.mathLife);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathLifeArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (life) {
  // The pictures of js/math-life.js, in the look of js/math-art.js. Each question and each explanation is
  // one SVG, so everything in it keeps its place on every screen.
  //   spec(option)       a card
  //   board(step)        what the question is about ("" when the cards say it all)
  //   scene(step, show)  the explanation at one moment (js/math-show.js), done at its end
  const LINE = "#7b5a45";
  const INK = "#4a3a2e";
  const FILL = { red: "#f47a7a", blue: "#8fc3ea", yellow: "#f6c453", green: "#a0d58c" };
  const GOLD = "#f0b429";
  const pen = (width) => `stroke="${LINE}" stroke-width="${width || 2.4}" stroke-linejoin="round" stroke-linecap="round"`;
  const r1 = (n) => Math.round(n * 10) / 10;
  const svg = (w, h, inner, cls) => `<svg class="mt-art mt-life${cls ? ` ${cls}` : ""}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${inner}</svg>`;
  const pic = (name, x, y, size) => `<image href="img/zhuyin/${name}.webp" x="${r1(x)}" y="${r1(y)}" width="${r1(size)}" height="${r1(size)}"/>`;
  const text = (said, x, y, size, fill) => `<text x="${r1(x)}" y="${r1(y + size * 0.36)}" text-anchor="middle" font-size="${size}" font-weight="900" fill="${fill || INK}">${said}</text>`;
  // The green number of js/app.js mtNumber.
  const badge = (n, x, y, r) => `<g><circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="#2f9c84" stroke="#fff" stroke-width="2"/>${text(n, x, y, r1(r * (String(n).length > 1 ? 1.05 : 1.3)), "#fff")}</g>`;
  const cross = (x, y, r) => `<path d="M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}" fill="none" stroke="#c9566f" stroke-width="${r1(r * 0.3)}" stroke-linecap="round"/>`;
  const at = (x, y, inner, more) => `<g transform="translate(${r1(x)} ${r1(y)})${more ? ` ${more}` : ""}">${inner}</g>`;

  // ---------- 認形狀 ----------
  // Corners round (0, 0), the longest reach is about 42; the ones without corners are paths.
  const CORNERS = {
    triangle: [[0, -40], [35, 20], [-35, 20]], "triangle-right": [[-30, -34], [34, 26], [-30, 26]], "triangle-tall": [[0, -42], [20, 30], [-20, 30]],
    square: [[-29, -29], [29, -29], [29, 29], [-29, 29]], rect: [[-38, -22], [38, -22], [38, 22], [-38, 22]], "rect-long": [[-41, -14], [41, -14], [41, 14], [-41, 14]],
    trapezoid: [[-18, -24], [18, -24], [39, 24], [-39, 24]], kite: [[0, -38], [26, -8], [0, 38], [-26, -8]], rhombus: [[0, -23], [41, 0], [0, 23], [-41, 0]], parallelogram: [[-20, -21], [41, -21], [20, 21], [-41, 21]],
  };
  const CURVES = {
    circle: "M-34 0 A34 34 0 1 1 34 0 A34 34 0 1 1 -34 0 Z", oval: "M-41 0 A41 22 0 1 1 41 0 A41 22 0 1 1 -41 0 Z",
    semicircle: "M-38 18 A38 38 0 0 1 38 18 Z", sector: "M0 34 L-30 -20 Q0 -46 30 -20 Z",
    squircle: "M-8 -31 H8 Q31 -31 31 -8 V8 Q31 31 8 31 H-8 Q-31 31 -31 8 V-8 Q-31 -31 -8 -31 Z",
  };
  const outline = (look) => (CORNERS[look] ? `M${CORNERS[look].map((p) => p.join(" ")).join(" L")} Z` : CURVES[look]);
  const figure = (spec, width) => `<path d="${outline(spec.look)}" fill="${FILL[spec.color]}" ${pen(width || 3)}/>`;
  // The sides are counted one after another; at the end the square corners are marked.
  function figureScene(step, show) {
    const spec = step.options[Number(step.right)];
    const corners = CORNERS[spec.look];
    const count = show.count || 0;
    let inner = figure(spec, 2.2);
    if (!corners) {
      const round = 2 * Math.PI * 34;
      inner += `<circle r="34" fill="none" stroke="#e0862a" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="${r1(round * (show.trace || 0))} 400" transform="rotate(-90)"/>`;
      return svg(320, 205, at(160, 102, `<g transform="rotate(${spec.turn}) scale(2.5)">${inner}</g>`));
    }
    const turn = (spec.turn * Math.PI) / 180;
    const tags = [];
    corners.forEach(([x, y], i) => {
      const [x2, y2] = corners[(i + 1) % corners.length];
      if (i < count) inner += `<path d="M${x} ${y} L${x2} ${y2}" stroke="#e0862a" stroke-width="4" stroke-linecap="round" fill="none"/>`;
      const mid = [(x + x2) / 2, (y + y2) / 2];
      const far = Math.hypot(...mid) || 1;
      const out = mid.map((v) => v * (1 + 7 / far) * 2.1);
      if (i < count) tags.push(badge(i + 1, 160 + out[0] * Math.cos(turn) - out[1] * Math.sin(turn), 102 + out[0] * Math.sin(turn) + out[1] * Math.cos(turn), 13));
      if (show.corners && step.sides === 4) {
        const before = corners[(i + corners.length - 1) % corners.length];
        const toward = (to) => { const d = Math.hypot(to[0] - x, to[1] - y); return [((to[0] - x) / d) * 8, ((to[1] - y) / d) * 8]; };
        const [a, b] = [toward(before), toward([x2, y2])];
        inner += `<path d="M${r1(x + a[0])} ${r1(y + a[1])} l${r1(b[0])} ${r1(b[1])} L${r1(x + b[0])} ${r1(y + b[1])}" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
      }
    });
    return svg(320, 205, at(160, 102, `<g transform="rotate(${spec.turn}) scale(2.1)">${inner}</g>`) + tags.join(""));
  }

  // ---------- 幾點鐘 ----------
  // Round (0, 0). The short hand is red and thick and ends well inside the numbers; the long one is blue.
  // show: long, short: the hand that is talked about, with what it points at.
  function clockFace(r, h, min, show) {
    const now = show || {};
    const spot = (n, far) => { const a = ((n * 30 - 90) * Math.PI) / 180; return [r1(r * far * Math.cos(a)), r1(r * far * Math.sin(a))]; };
    const hour = h + min / 60;
    const glow = (n) => { const [x, y] = spot(n, 0.8); return `<circle cx="${x}" cy="${y}" r="${r1(r * 0.17)}" fill="#ffe08a" stroke="${GOLD}" stroke-width="${r1(r * 0.03)}"/>`; };
    let inner = `<circle r="${r}" fill="#fff" stroke="${LINE}" stroke-width="${r1(r * 0.07)}"/>`;
    if (now.long) inner += glow(min / 5 || 12);
    if (now.short && !min) inner += glow(h);
    if (now.short && min) {
      const [[x1, y1], [x2, y2]] = [spot(h, 0.93), spot(h + 1, 0.93)];
      inner += `<path d="M0 0 L${x1} ${y1} A${r1(r * 0.93)} ${r1(r * 0.93)} 0 0 1 ${x2} ${y2} Z" fill="#ffe08a"/>`;
    }
    for (let n = 1; n <= 12; n += 1) { const [x, y] = spot(n, 0.8); inner += text(n, x, y, r1(r * 0.27)); }
    const hand = (turn, long, width, color, lit) => {
      const [x, y] = spot(turn, long);
      return `${lit ? `<path d="M0 0 L${x} ${y}" stroke="${GOLD}" stroke-width="${r1(r * (width + 0.09))}" stroke-linecap="round" opacity=".6"/>` : ""}<path d="M0 0 L${x} ${y}" stroke="${color}" stroke-width="${r1(r * width)}" stroke-linecap="round"/>`;
    };
    return `${inner}${hand(min / 5, 0.64, 0.055, "#3f7fb0", now.long)}${hand(hour, 0.36, 0.11, "#c9364f", now.short)}<circle r="${r1(r * 0.075)}" fill="${LINE}"/>`;
  }
  // back: how much of the last hour is still to go, so that both hands come round to their place.
  function clockScene(step, show) {
    const min = step.half ? 30 : 0;
    const when = step.h * 60 + min - Math.round(60 * (1 - (show.turn === undefined ? 1 : show.turn)));
    return svg(320, 205, at(160, 102, clockFace(97, Math.floor(when / 60), when % 60, show)));
  }

  // ---------- 數錢 ----------
  // Copper for 1, silver for 5 and 10, larger as it is worth more, as in a purse; the numbers are big.
  const COIN = { 1: { r: 18, fill: "#e3ab78", rim: "#b97f4d" }, 5: { r: 21, fill: "#e3e7ec", rim: "#a9b1ba" }, 10: { r: 26, fill: "#e3e7ec", rim: "#a9b1ba" } };
  function coin(n, lit) {
    const { r, fill, rim } = COIN[n];
    return `${lit ? `<circle r="${r + 4}" fill="${GOLD}" opacity=".7"/>` : ""}<circle r="${r}" fill="${fill}" ${pen()}/><circle r="${r - 4.5}" fill="none" stroke="${rim}" stroke-width="1.6"/>${text(n, 0, 0, r1(r * 1.02))}`;
  }
  function purse(coins, w, h, y, show) {
    const now = show || {};
    const gap = 9;
    const wide = coins.reduce((sum, n) => sum + COIN[n].r * 2 + gap, -gap);
    const scale = Math.min(1.55, (w - 12) / wide);
    let x = (w - wide * scale) / 2;
    const sums = life.running({ coins });
    return svg(w, h, coins.map((n, i) => {
      const cx = x + COIN[n].r * scale;
      x += (COIN[n].r * 2 + gap) * scale;
      const passed = i < (now.count || 0);
      return at(cx, y, coin(n, passed && i === now.count - 1 && !now.in), `scale(${r1(scale * 100) / 100})`) + (passed ? badge(sums[i], cx, y + 26 * scale + 20, 15) : "");
    }).join(""));
  }

  // ---------- 十幾和幾十 ----------
  const STICKS = ["#f6c453", "#8fc3ea", "#f7a8c0", "#a0d58c"];
  const stick = (x, y, w, h, i, lit) => `${lit ? `<rect x="${r1(x - 3)}" y="${y - 3}" width="${r1(w + 6)}" height="${h + 6}" rx="4" fill="${GOLD}" opacity=".75"/>` : ""}<rect x="${r1(x)}" y="${y}" width="${w}" height="${h}" rx="${r1(w / 3)}" fill="${STICKS[i % 4]}" stroke="${LINE}" stroke-width="${w < 5 ? 1 : 1.6}"/>`;
  // Ten sticks with a band; w is one stick's width.
  const bundle = (x, y, w, h, lit) => `${lit ? `<rect x="${r1(x - 5)}" y="${y - 5}" width="${r1(w * 10 + 10)}" height="${h + 10}" rx="6" fill="${GOLD}" opacity=".75"/>` : ""}${Array.from({ length: 10 }, (_, i) => stick(x + i * w, y, w, h, i)).join("")}<rect x="${r1(x - 2)}" y="${r1(y + h * 0.42)}" width="${r1(w * 10 + 4)}" height="${r1(h * 0.16)}" rx="3" fill="#d9584f" ${pen(1.5)}/>`;
  function sticks(step, show) {
    const now = show || {};
    const { tens, ones } = step;
    const w = 5.4;
    const [big, small] = [w * 10 + 12, 13];
    const wide = tens * big + 8 + ones * small;
    const left = (320 - Math.min(wide, 312)) / 2;
    const scale = Math.min(1, 312 / wide);
    const place = (i) => (i < tens ? left + (i * big + 27) * scale : left + (tens * big + 8 + (i - tens) * small + 4) * scale);
    const count = now.count || 0;
    let inner = "";
    for (let i = 0; i < tens; i += 1) inner += bundle(left + i * big * scale, 22, w * scale, 92, i === count - 1 && !now.in);
    for (let i = 0; i < ones; i += 1) inner += stick(left + (tens * big + 8 + i * small) * scale, 22, 7, 92, i, i + tens === count - 1 && !now.in);
    if (count && !now.in) inner += badge(count <= tens ? count * 10 : tens * 10 + count - tens, Math.min(300, Math.max(20, place(count - 1))), 136, 17);
    if (now.in) {
      const mid = (a, b) => (place(a) + place(b)) / 2;
      inner += badge(tens * 10, mid(0, tens - 1), 138, 19) + badge(ones, Math.max(mid(tens, tens + ones - 1), mid(0, tens - 1) + 46), 138, 19);
    }
    return inner;
  }

  // ---------- 比數字 ----------
  // Every number with its bundles and its single sticks, one under the other.
  function rowsOf(step, show) {
    const now = show || {};
    const n = step.cards.length;
    const high = Math.min(66, 205 / n);
    return svg(320, r1(high * n), step.cards.map((card, i) => {
      const y = i * high;
      const [tens, ones] = [Math.floor(Number(card) / 10), Number(card) % 10];
      const h = r1(high - 20);
      const out = (now.out || []).includes(i);
      const it = now.in && card === step.right;
      const lit = (x, w) => `<rect x="${x}" y="${r1(y + 5)}" width="${w}" height="${r1(high - 10)}" rx="8" fill="#ffe9b3" stroke="${GOLD}" stroke-width="2"/>`;
      let inner = `<rect x="2" y="${r1(y + 2)}" width="316" height="${r1(high - 4)}" rx="12" fill="${it ? "#eef8f0" : "#fffdf8"}" stroke="${it ? "#5fb584" : "#eadbc6"}" stroke-width="${it ? 3.4 : 2}"/>`;
      const x = 66;
      // Without a bundle its place stays empty.
      const rest = x + Math.max(1, tens) * 21;
      if (now.tens && !out) inner += lit(x - 4, Math.max(1, tens) * 21 + 4);
      if (now.ones && !out) inner += lit(rest + 2, Math.max(16, 8 * ones + 6));
      for (let k = 0; k < tens; k += 1) inner += bundle(x + k * 21, r1(y + 10), 1.7, h);
      for (let k = 0; k < ones; k += 1) inner += stick(rest + 6 + k * 8, r1(y + 10), 4, h, k);
      inner += text(card, 34, y + high / 2, r1(Math.min(34, high * 0.62)), "#b94570");
      return out ? `<g opacity=".32">${inner}</g>${cross(296, r1(y + high / 2), 9)}` : inner;
    }).join(""));
  }

  // ---------- 分一樣多 ----------
  const COOKIE = `<circle r="15" fill="#e6b577" ${pen(2.2)}/>${[[-5, -5], [5, -6], [0, 2], [-7, 5], [7, 5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#7b3a2e"/>`).join("")}`;
  const food = (party, x, y, size) => (party.food === "cookie" ? at(x, y, COOKIE, `scale(${r1((size / 32) * 100) / 100})`) : pic(party.food, x - size * (party.food === "candy" ? 0.62 : 0.5), y - size * (party.food === "candy" ? 0.62 : 0.5), size * (party.food === "candy" ? 1.24 : 1)));
  // given: how many were dealt out, with a part for the one on its way.
  function party(step, show) {
    const now = show || {};
    const who = life.PARTIES[step.party];
    const given = now.given || 0;
    const two = step.all > 8; // two rows of eight at most
    const cols = two ? Math.ceil(step.all / 2) : step.all;
    const size = 40;
    const each = Math.min(43, 316 / cols);
    const heap = (i) => {
      const row = Math.floor(i / cols);
      return [160 + ((i % cols) - (Math.min(cols, step.all - row * cols) - 1) / 2) * each, 22 + row * 36];
    };
    const wide = 320 / step.by;
    const per = step.n > 4 ? 3 : Math.min(step.n, wide > 90 ? 4 : 3);
    const rows = Math.ceil(step.n / per);
    const small = Math.min(32, (wide - 8) / per - 1);
    const face = Math.min(76, wide - 6);
    const top = two ? 74 : 42; // where the friends start
    const low = top + face + (rows - 1) * small * 1.05 + small * 0.62;
    const plate = (i) => {
      const nth = Math.floor(i / step.by);
      const row = Math.floor(nth / per);
      const inRow = Math.min(per, step.n - row * per);
      return [wide * ((i % step.by) + 0.5) + ((nth % per) - (inRow - 1) / 2) * (small + 1), low - (rows - 1 - row) * small * 1.05];
    };
    let inner = "";
    for (let k = 0; k < step.by; k += 1) {
      const cx = wide * (k + 0.5);
      inner += `<ellipse cx="${r1(cx)}" cy="${r1(low + small * 0.3)}" rx="${r1(Math.min(68, wide / 2 - 3))}" ry="${r1(small * 0.42)}" fill="#fff" ${pen(2)}/>${pic(who.friend, cx - face / 2, top, face)}`;
    }
    for (let i = 0; i < step.all; i += 1) {
      const p = Math.max(0, Math.min(1, given - i));
      const [a, b] = [heap(i), plate(i)];
      const s = size + (small - size) * p;
      inner += food(who, a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, s);
      if (now.in) inner += badge(Math.floor(i / step.by) + 1, b[0] + small * 0.3, b[1] - small * 0.3, 8);
    }
    return svg(320, r1(low + small * 0.8), inner);
  }

  // ---------- 切一樣大 ----------
  // The pieces of a cake of reach 40 round (0, 0), each a path with its middle. Cuts straight across are the
  // ones down turned by a quarter, slanting ones by an eighth.
  const TURN = { across: 90, slant: 45, slants: 45 };
  function pieces(shape, cut) {
    const R = shape === "circle" ? 40 : 34;
    const strip = (x1, x2) => {
      const h = (x) => (shape === "circle" ? Math.sqrt(Math.max(0, R * R - x * x)) : R);
      const [a, b] = [h(x1), h(x2)].map(r1);
      const top = shape === "circle" ? `A${R} ${R} 0 0 1 ${x2} ${-b}` : `L${x2} ${-b}`;
      const low = shape === "circle" ? `A${R} ${R} 0 0 1 ${x1} ${a}` : `L${x1} ${a}`;
      return { x1, x2, d: `M${x1} ${-a} ${top} L${x2} ${b} ${low} Z`, at: [(x1 + x2) / 2, 0] };
    };
    const slice = (from, to) => {
      const p = (deg) => [r1(R * Math.cos((deg * Math.PI) / 180)), r1(R * Math.sin((deg * Math.PI) / 180))];
      const [a, b, mid] = [p(from), p(to), p((from + to) / 2)];
      return { d: `M0 0 L${a.join(" ")} A${R} ${R} 0 0 1 ${b.join(" ")} Z`, at: mid.map((v) => v * 0.6) };
    };
    const block = (x1, y1, x2, y2) => ({ d: `M${x1} ${y1} H${x2} V${y2} H${x1} Z`, at: [(x1 + x2) / 2, (y1 + y2) / 2] });
    const poly = (...points) => ({ d: `M${points.map((p) => p.join(" ")).join(" L")} Z`, at: [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length) });
    const diag = r1(R * Math.SQRT2);
    if (cut === "uneven") return [strip(-R, 14), strip(14, R)];
    if (cut === "three") return shape === "circle" ? [slice(-90, 30), slice(30, 150), slice(150, 270)] : [strip(-R, r1(-R / 3)), strip(r1(-R / 3), r1(R / 3)), strip(r1(R / 3), R)];
    if (cut === "unevenFour") return shape === "circle" ? [strip(-R, -24), strip(-24, 0), strip(0, 24), strip(24, R)] : [block(-R, -R, 12, 10), block(12, -R, R, 10), block(-R, 10, 12, R), block(12, 10, R, R)];
    if (cut === "cross") return shape === "circle" ? [slice(180, 270), slice(270, 360), slice(90, 180), slice(0, 90)] : [block(-R, -R, 0, 0), block(0, -R, R, 0), block(-R, 0, 0, R), block(0, 0, R, R)];
    if (cut === "slants") return [poly([0, 0], [-diag, 0], [0, -diag]), poly([0, 0], [0, -diag], [diag, 0]), poly([0, 0], [0, diag], [-diag, 0]), poly([0, 0], [diag, 0], [0, diag])];
    if (cut === "slant" && shape === "square") return [poly([-diag, 0], [0, -diag], [0, diag]), poly([0, -diag], [diag, 0], [0, diag])];
    return [strip(-R, 0), strip(0, R)];
  }
  // apart: how far the pieces stand from each other. fold: 0 to 1, the right part is laid over the left one,
  // then (in four) the lower part over the upper one, so that they are seen to be of one size.
  function cake(spec, apart, fold) {
    const list = pieces(spec.shape, spec.cut);
    const p = fold || 0;
    const four = list.length > 2;
    const [sx, sy] = four ? [Math.min(1, p * 2), Math.max(0, p * 2 - 1)] : [p, 0];
    const flip = (v) => Math.round(Math.cos(Math.PI * v) * 100) / 100 || 0.01;
    const draw = ({ d, at: [x, y], x1, x2 }) => {
      const far = Math.hypot(x, y) || 1;
      // The outer ones of four slices go further, so that there is a gap between any two.
      const outer = list.length === 4 && x1 !== undefined && Math.min(x1, x2) !== 0 && Math.max(x1, x2) !== 0;
      const gap = (apart === undefined ? 2.6 : apart) * (1 - p) * (outer ? 2.6 : 1);
      const scale = `scale(${x > 0 ? flip(sx) : 1} ${y > 0 ? flip(sy) : 1})`;
      const inside = `<g transform="${scale}"><g transform="translate(${r1((x / far) * gap)} ${r1((y / far) * gap)})"><path d="${d}" fill="#fbe0a0" stroke="#b9773f" stroke-width="2.6" stroke-linejoin="round"/><circle cx="${r1(x * 1.04)}" cy="${r1(y * 1.04)}" r="4.4" fill="#e8636b" stroke="#b9444d" stroke-width="1"/></g></g>`;
      return inside;
    };
    // What is folded over lies on top.
    return `<g transform="rotate(${TURN[spec.cut] || 0})">${list.slice().sort((a, b) => (a.at[0] > 0 ? 1 : 0) + (a.at[1] > 0 ? 2 : 0) - (b.at[0] > 0 ? 1 : 0) - (b.at[1] > 0 ? 2 : 0)).map(draw).join("")}</g>`;
  }
  // The cards in a row, the ones that are not it crossed out one after another; below, the right one.
  function halfScene(step, show) {
    const n = step.options.length;
    const wide = Math.min(92, 316 / n);
    const row = step.options.map((spec, i) => {
      const x = 160 + (i - (n - 1) / 2) * wide;
      const out = (show.out || []).includes(i);
      const it = show.ok && String(i) === step.right;
      const frame = `<rect x="${r1(x - wide / 2 + 4)}" y="3" width="${r1(wide - 8)}" height="76" rx="14" fill="${show.look === i ? "#ffe9b3" : it ? "#eef8f0" : "#fffdf8"}" stroke="${show.look === i ? GOLD : it ? "#5fb584" : "#eadbc6"}" stroke-width="${show.look === i || it ? 3.4 : 2}"/>`;
      return `<g${out && show.look !== i ? " opacity=\".45\"" : ""}>${frame}${at(x, 41, cake(spec), "scale(.78)")}</g>${out ? cross(r1(x + wide / 2 - 16), 14, 7) : ""}`;
    }).join("");
    const right = step.options[Number(step.right)];
    return svg(320, 205, row + (show.ok ? at(160, 143, cake(right, 4, show.fit), "scale(1.36)") : ""));
  }

  // Where a way begins (TY, 2026-12-26: 「圖沒有標示起點 語音也沒說」): a flag, its foot at (0, 0), and the place is yellow.
  const START = "#ffd966";
  const flag = (size, pole) => `<g transform="translate(0 ${r1(-(pole || 0))}) scale(${size || 1})"><path d="M0 ${r1((pole || 0) / (size || 1))} V-34" stroke="${LINE}" stroke-width="3.6" stroke-linecap="round"/><path d="M1 -34 L24 -26 L1 -17 Z" fill="#e5484d" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/></g>`;

  // ---------- 照箭頭走 ----------
  const ANGLE = { right: 0, down: 90, left: 180, up: 270 };
  const arrow = (way, color, size) => `<path d="M-11 0 H9 M0 -9 L10 0 L0 9" transform="rotate(${ANGLE[way]}) scale(${size || 1})" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  // walked: how many arrows were followed, with a part for the step under way.
  function route(step, show) {
    const now = show || {};
    const walked = now.at || 0;
    const cell = step.rows > 3 ? 38 : 49;
    const left = 160 - (step.cols * cell) / 2;
    const middle = ([x, y]) => [left + (x + 0.5) * cell, 2 + (y + 0.5) * cell];
    const cells = life.squares(step);
    let inner = "";
    for (let y = 0; y < step.rows; y += 1) for (let x = 0; x < step.cols; x += 1) inner += `<rect x="${r1(left + x * cell)}" y="${2 + y * cell}" width="${cell}" height="${cell}" fill="${(x + y) % 2 ? "#f7ecd9" : "#fffdf8"}" stroke="#e3d3bd" stroke-width="1.8"/>`;
    const [sx, sy] = middle(cells[0]);
    inner += `<rect x="${r1(sx - cell / 2)}" y="${r1(sy - cell / 2)}" width="${cell}" height="${cell}" fill="${START}" stroke="#e0862a" stroke-width="4" stroke-linejoin="round"/>`;
    const trail = cells.slice(0, Math.floor(walked) + 1).map(middle);
    if (walked > 0) {
      const i = Math.min(Math.floor(walked), cells.length - 2);
      const [a, b] = [middle(cells[i]), middle(cells[i + 1])];
      const p = Math.min(1, walked - i);
      trail.push([a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p]);
      inner += `<path d="M${trail.map((spot) => spot.map(r1).join(" ")).join(" L")}" fill="none" stroke="#ffd06a" stroke-width="${r1(cell * 0.42)}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`;
    }
    if (now.in) { const [x, y] = middle(cells[cells.length - 1]); inner += `<rect x="${r1(x - cell / 2)}" y="${r1(y - cell / 2)}" width="${cell}" height="${cell}" rx="6" fill="#dff2e6" stroke="#5fb584" stroke-width="3.6"/>`; }
    step.things.forEach((thing) => { const [x, y] = middle(thing.at); inner += pic(thing.pic, x - cell * 0.42, y - cell * 0.42, cell * 0.84); });
    const [x, y] = walked > 0 ? trail[trail.length - 1] : trail[0];
    // Beside what it came to, not over it.
    const there = walked >= step.ways.length;
    inner += there ? pic(step.walker, x - cell * 0.62, y - cell * 0.02, cell * 0.6) : pic(step.walker, x - cell * 0.42, y - cell * 0.42, cell * 0.84);
    inner += at(sx + cell * 0.12, sy + cell * 0.02, flag(cell / 70));
    const n = step.ways.length;
    // Below: who begins, at the flag again, and its arrows on a line from there, so that it is plain at which
    // end they begin (TY, 2026-12-26: 「箭頭的順序不知道是右到左 還是 左到右」). No numbers: the choices have them.
    const low = step.rows * cell + 32;
    const gap = Math.min(47, 308 / (n + 1));
    const spot = (i) => r1(160 + (i - n / 2) * gap);
    inner += `<path d="M${spot(0)} ${low} H${spot(n)}" stroke="#f0b96b" stroke-width="7"/><rect x="${spot(0) - 21}" y="${low - 21}" width="42" height="42" rx="11" fill="${START}" stroke="#e0862a" stroke-width="4"/>${pic(step.walker, spot(0) - 17, low - 17, 34)}${at(spot(0) - 15, low - 9, flag(0.6))}`;
    step.ways.forEach((way, i) => {
      const cx = spot(i + 1);
      const on = walked > i && walked <= i + 1 && !now.in;
      // The one that is followed; those behind it stay marked.
      const done = walked > i + 0.999 && !on;
      inner += `<g class="mt-nth"><rect x="${cx - 20}" y="${low - 20}" width="40" height="40" rx="11" fill="${on ? "#ffe9b3" : done ? "#fff6df" : "#fff"}" stroke="${on ? GOLD : done ? "#f0b96b" : "#eadbc6"}" stroke-width="${on ? 4 : 2}"/>${at(cx, low, arrow(way, "#e0862a", 1.05))}</g>`;
    });
    return svg(320, low + 24, inner);
  }

  // ---------- all kinds ----------
  function spec(option) {
    if (option.k === "fig") return svg(100, 100, at(50, 50, `<g transform="rotate(${option.turn})">${figure(option)}</g>`));
    if (option.k === "clock") return svg(100, 100, at(50, 50, clockFace(47, option.h, option.min)));
    return svg(100, 100, at(50, 50, cake(option)));
  }
  const KINDS = ["fig", "clock", "cake"];
  function board(step) {
    switch (step.type) {
      case "clock": return step.read ? svg(200, 200, at(100, 100, clockFace(96, step.h, 0))) : "";
      // The first time a five lies above the five ones it is worth.
      case "money": return step.teach
        ? svg(320, 150, `${at(44, 38, coin(5), "scale(1.3)")}${text("=", 92, 38, 34, "#d9921a")}${[0, 1, 2, 3, 4].map((i) => at(130 + i * 40, 38, coin(1), "scale(1.02)")).join("")}<path d="M20 76 H300" stroke="#eadbc6" stroke-width="2"/>${at(136, 114, coin(5), "scale(1.3)")}${at(194, 114, coin(1), "scale(1.3)")}`)
        : purse(step.coins, 320, 110, 55);
      case "tens": return svg(320, 128, sticks(step));
      case "bignum": return step.teach ? rowsOf(step, { tens: true }) : "";
      case "share": return party(step, step.teach ? { given: step.all, in: true } : null);
      case "route": return route(step);
      default: return "";
    }
  }
  function scene(step, show) {
    const now = show || {};
    switch (step.type) {
      case "figure": return figureScene(step, now);
      case "clock": return clockScene(step, now);
      case "money": return purse(step.coins, 320, 150, 56, now);
      case "tens": return svg(320, 162, sticks(step, now));
      case "bignum": return rowsOf(step, now);
      case "share": return party(step, now);
      case "half": return halfScene(step, now);
      default: return route(step, now);
    }
  }
  // The small picture on the 學數學 page.
  function idea(key) {
    if (key === "figure") return svg(120, 50, `${at(20, 26, figure({ look: "circle", color: "red" }, 5), "scale(.5)")}${at(60, 28, figure({ look: "triangle", color: "yellow" }, 5), "scale(.52)")}${at(100, 26, figure({ look: "square", color: "blue" }, 5), "scale(.56)")}`);
    if (key === "clock") return spec({ k: "clock", h: 3, min: 0 });
    if (key === "money") return svg(100, 56, at(30, 28, coin(10)) + at(77, 28, coin(5)));
    if (key === "tens") return svg(90, 60, bundle(8, 4, 4.6, 52) + stick(64, 4, 8, 52, 0) + stick(77, 4, 8, 52, 1));
    if (key === "share") return svg(100, 60, at(28, 30, COOKIE, "scale(1.35)") + at(73, 30, COOKIE, "scale(1.35)"));
    if (key === "half") return spec({ k: "cake", shape: "circle", cut: "down" });
    if (key === "route") return svg(100, 50, at(26, 25, arrow("right", "#e0862a", 1.3)) + at(72, 25, arrow("up", "#e0862a", 1.3)));
    return "";
  }
  // What js/math-more-art.js draws with too.
  const kit = { START, flag, LINE, INK, FILL, GOLD, pen, r1, svg, pic, text, badge, cross, at };
  return { kit, KINDS, spec, board, scene, idea, pieces, COIN, CORNERS };
});
