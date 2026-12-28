(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-life-art.js") : root.BOBO.mathLifeArt, inNode ? require("./math-turn-art.js") : root.BOBO.mathTurnArt);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathMoreArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, turning) {
  // The pictures of js/math-more.js, made like those of js/math-life-art.js: spec, board, scene and idea.
  const { LINE, INK, FILL, GOLD, pen, r1, svg, pic, text, badge, cross, at } = base.kit;
  const isRight = (step, i) => String(i) === step.right;
  const rightOf = (step) => step.options[Number(step.right)];

  // ---------- 在哪裡 ----------
  // Round (0, 0), 100 wide. The table and the box stand still, the animals are put on, under, in …
  const TABLE = `<path d="M-33 -4 V38 M33 -4 V38" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path d="M-33 -4 V38 M33 -4 V38" stroke="#d3995d" stroke-width="5.5" stroke-linecap="round"/><rect x="-42" y="-10" width="84" height="11" rx="5" fill="#e2ac70" ${pen(2.4)}/>`;
  // Closed, with a lid to stand on; open, with its flaps out, to sit in.
  const boxFront = `<rect x="-26" y="6" width="52" height="34" rx="3" fill="#e2ac70" ${pen(2.4)}/><path d="M-9 20 H9" stroke="#b57d49" stroke-width="4" stroke-linecap="round"/>`;
  const boxLid = `<rect x="-29" y="-3" width="58" height="11" rx="4" fill="#cf9355" ${pen(2.4)}/>`;
  const boxBack = `<path d="M-26 7 L-21 -4 H21 L26 7 Z" fill="#7d5532" ${pen(2)}/>`;
  const boxFlaps = `<path d="M-26 7 L-39 13 L-34 1 L-21 -4 Z M26 7 L39 13 L34 1 L21 -4 Z" fill="#f0c48f" ${pen(2)}/>`;
  function whereArt(option, glow) {
    const size = 40;
    const list = option.who;
    // With somebody beside it the table, or the box, moves over and is narrower.
    const beside = list.some(([, place]) => place === "beside");
    const table = option.thing === "table";
    const shift = beside ? (table ? -15 : -20) : 0;
    const scale = beside ? (table ? 0.7 : 0.8) : 1;
    const low = 41 - size / 2;
    const spot = {
      table: { on: [shift, -8 - size / 2], under: [shift, low], beside: [32, low] },
      box: { in: [0, -8], on: [0, -size / 2], beside: [29, low] },
    }[option.thing];
    const place = ([who, where]) => pic(who, spot[where][0] - size / 2, spot[where][1] - size / 2, size);
    const mark = glow === undefined || !list[glow] ? "" : `<ellipse cx="${spot[list[glow][1]][0]}" cy="${r1(spot[list[glow][1]][1])}" rx="24" ry="23" fill="#ffe08a" opacity=".85"/>`;
    const animals = list.map(place).join("");
    if (table) return `${mark}${at(shift, 0, TABLE, `scale(${scale} 1)`)}${animals}`;
    if (list[0][1] === "in") return `${mark}${boxBack}${animals}${boxFront}${boxFlaps}`;
    return `${mark}${at(shift, 0, boxFront + boxLid, `scale(${scale} 1)`)}${animals}`;
  }
  const whereScene = (step, show) => svg(320, 205, at(160, 111, whereArt(rightOf(step), show.spot), "scale(2.1)"));

  // ---------- 立體形狀 ----------
  const shade = (hex, by) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * by))).toString(16).padStart(2, "0")).join("")}`;
  function solid(form, color) {
    const fill = FILL[color];
    const dark = shade(fill, 0.86);
    if (form === "ball") return `<circle r="34" fill="${fill}" ${pen(3)}/><path d="M-20 -14 Q-14 -24 -2 -26" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M-33 5 Q0 22 33 5" fill="none" stroke="${dark}" stroke-width="3"/>`;
    if (form === "cylinder") return `<path d="M-25 -26 V26 A25 9 0 0 0 25 26 V-26 Z" fill="${fill}" ${pen(3)}/><path d="M8 -17 V34 Q25 32 24 26 V-26 Q22 -19 8 -17 Z" fill="${dark}"/><path d="M-25 -26 V26 A25 9 0 0 0 25 26 V-26" fill="none" ${pen(3)}/><ellipse cy="-26" rx="25" ry="9" fill="${shade(fill, 1.1)}" ${pen(3)}/>`;
    if (form === "cone") return `<path d="M0 -38 L30 24 A30 10 0 0 1 -30 24 Z" fill="${fill}" ${pen(3)}/><path d="M0 -38 L30 24 A30 10 0 0 1 8 33 Z" fill="${dark}"/><path d="M0 -38 L30 24 A30 10 0 0 1 -30 24 Z" fill="none" ${pen(3)}/>`;
    return `<path d="M0 -36 L32 -19 L0 -2 L-32 -19 Z" fill="${shade(fill, 1.1)}" ${pen(3)}/><path d="M-32 -19 L0 -2 V36 L-32 18 Z" fill="${fill}" ${pen(3)}/><path d="M32 -19 L0 -2 V36 L32 18 Z" fill="${dark}" ${pen(3)}/>`;
  }
  // The two things side by side; each turns into the plain form they share. over: 0 to 1, both go head over heels
  // once (js/math-turn-art.js), so that every side of them is seen and is the same in both.
  function solidScene(step, show) {
    const p = show.morph || 0;
    const form = (color) => at(0, 2, turning.form(step.form, color, show.over || 0), "scale(1.5)");
    const mate = rightOf(step);
    const one = (x, name) => at(x, 100, `${name ? `<g opacity="${Math.round((1 - p * 0.86) * Math.max(0, 1 - (show.over || 0) * 8) * 100) / 100}">${pic(name, -64, -64, 128)}</g>` : ""}${name ? `<g opacity="${r1(p * 100) / 100}">${form("blue")}</g>` : form(mate.color)}`);
    return svg(320, 205, one(86, step.thing) + one(234, mate.k === "pic" ? mate.pic : "") + (p >= 1 ? text("=", 160, 100, 46, "#d9921a") : ""));
  }

  // ---------- 顏色和形狀 ----------
  const STAR = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 17 : 38; const a = (Math.PI * i) / 5; return `${r1(r * Math.sin(a))} ${r1(2 - r * Math.cos(a))}`; }).join(" L");
  const PLAIN = { circle: "M-32 0 A32 32 0 1 1 32 0 A32 32 0 1 1 -32 0 Z", square: "M-29 -29 H29 V29 H-29 Z", triangle: "M0 -34 L36 28 H-36 Z", star: `M${STAR} Z` };
  const both = (option) => `<g transform="scale(${option.big ? 1.12 : 0.56})"><path d="${PLAIN[option.shape]}" fill="${FILL[option.color]}" ${pen(option.big ? 3 : 5)}/></g>`;
  function bothScene(step, show) {
    const n = step.options.length;
    const cols = n > 3 ? 2 : n;
    const [w, h] = [316 / cols, n > 3 ? 100 : 150];
    return svg(320, 205, step.options.map((option, i) => {
      const x = 160 + ((i % cols) - (cols - 1) / 2) * w;
      const y = n > 3 ? 52 + Math.floor(i / 2) * 102 : 102;
      const out = (show.out || []).includes(i);
      const it = show.ok && isRight(step, i);
      return `<g${out ? " opacity=\".38\"" : ""}><rect x="${r1(x - w / 2 + 4)}" y="${r1(y - h / 2 + 2)}" width="${r1(w - 8)}" height="${h - 4}" rx="18" fill="${it ? "#eef8f0" : "#fffdf8"}" stroke="${it ? "#5fb584" : "#eadbc6"}" stroke-width="${it ? 4 : 2}"/>${at(x, y, both(option), `scale(${n > 3 ? 1.05 : 1.15})`)}</g>${out ? cross(r1(x + w / 2 - 20), r1(y - h / 2 + 18), 9) : ""}`;
    }).join(""));
  }

  // ---------- 看圖表 ----------
  // A row for each food, a face for everyone who likes it, all in columns so that rows can be compared.
  const smile = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill || "#ffe3c4"}" ${pen(2)}/><circle cx="${r1(x - r * 0.33)}" cy="${r1(y - r * 0.15)}" r="${r1(r * 0.12)}" fill="${INK}"/><circle cx="${r1(x + r * 0.33)}" cy="${r1(y - r * 0.15)}" r="${r1(r * 0.12)}" fill="${INK}"/><path d="M${r1(x - r * 0.36)} ${r1(y + r * 0.26)} q${r1(r * 0.36)} ${r1(r * 0.36)} ${r1(r * 0.72)} 0" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`;
  // row: which one is talked about (all: every row by turns), count: how many of it are counted, extra: from
  // which face on they are the ones more.
  function chart(step, show) {
    const now = show || {};
    const n = step.rows.length;
    const high = n > 3 ? 44 : 52;
    return svg(320, n * high + 4, step.rows.map(({ food, n: many }, i) => {
      const y = 2 + i * high;
      const it = food === step.it;
      const lit = now.lit && (it || (food === step.than && now.pair)) ? true : now.row === i;
      const ok = now.ok && it;
      // Whom the question is about, from the moment it is said (TY, 2026-12-26: 「不知道在說蘋果」).
      const asked = !show && step.cards && (it || food === step.than);
      let inner = `<rect x="2" y="${y + 2}" width="316" height="${high - 4}" rx="12" fill="${ok ? "#eef8f0" : lit ? "#fff3cf" : i % 2 ? "#fbf3e6" : "#fffdf8"}" stroke="${ok ? "#5fb584" : lit ? GOLD : "#eadbc6"}" stroke-width="${ok || lit ? 3.2 : 1.8}"/>${asked ? `<rect class="mt-asked" x="6" y="${y + 4}" width="46" height="${high - 8}" rx="12" fill="#fff3cf" stroke="${GOLD}" stroke-width="3.2"/>` : ""}${pic(food, 9, y + (high - 40) / 2, 40)}<path d="M58 ${y + 9} V${y + high - 9}" stroke="#d9cbb9" stroke-width="2.4"/>`;
      for (let k = 0; k < many; k += 1) {
        const x = 82 + k * 41;
        const from = step.way === "more" ? step.b : 0;
        const extra = step.way === "more" && it && now.pair && k >= step.b;
        inner += smile(x, y + high / 2, 16.5, extra ? "#ffc65c" : "");
        if (it && k >= from && k - from < (now.count || 0)) inner += badge(k - from + 1, x + 12, y + high / 2 - 11, 8.5);
      }
      return inner;
    }).join(""));
  }

  // ---------- 哪一塊大 ----------
  // Round (0, 0), one square as big in every card of the question.
  function land(option, count) {
    const size = 92 / option.wide;
    const wide = Math.max(...option.cells.map((cell) => cell[0])) + 1;
    const high = Math.max(...option.cells.map((cell) => cell[1])) + 1;
    return option.cells.map(([x, y], i) => {
      const [left, top] = [(x - wide / 2) * size, (y - high / 2) * size];
      return `<rect x="${r1(left)}" y="${r1(top)}" width="${r1(size)}" height="${r1(size)}" fill="${FILL[option.color]}" stroke="${LINE}" stroke-width="1.8"/>${i < (count || 0) ? text(i + 1, left + size / 2, top + size / 2, r1(size * 0.62)) : ""}`;
    }).join("");
  }
  function landScene(step, show) {
    const n = step.options.length;
    const cols = n > 3 ? 2 : n;
    const w = 316 / cols;
    const h = n > 3 ? 101 : 150;
    return svg(320, 205, step.options.map((option, i) => {
      const x = 160 + ((i % cols) - (cols - 1) / 2) * w;
      const y = n > 3 ? 51 + Math.floor(i / 2) * 103 : 102;
      const it = show.ok && isRight(step, i);
      const count = Math.min(option.cells.length, show.count || 0);
      return `<rect x="${r1(x - w / 2 + 4)}" y="${r1(y - h / 2 + 2)}" width="${r1(w - 8)}" height="${h - 4}" rx="16" fill="${it ? "#eef8f0" : "#fffdf8"}" stroke="${it ? "#5fb584" : "#eadbc6"}" stroke-width="${it ? 4 : 2}"/>${at(x, y - (n > 3 ? 0 : 10), land(option, count), `scale(${n > 3 ? 1.02 : r1(Math.min(1.5, (w - 14) / 94) * 100) / 100})`)}${show.total ? badge(option.cells.length, x + w / 2 - 22, y + h / 2 - 20, 14) : ""}`;
    }).join(""));
  }

  // ---------- 拼成形狀 ----------
  const outline = (points) => `M${points.map((p) => p.join(" ")).join(" L")} Z`;
  const WHOLE = { circle: "M0 30 A30 30 0 1 1 60 30 A30 30 0 1 1 0 30 Z", triangle: "M30 4 L60 56 L0 56 Z" };
  const middle = (points) => [0, 1].map((k) => (Math.min(...points.map((p) => p[k])) + Math.max(...points.map((p) => p[k]))) / 2);
  // As large as in the picture above it: one that fits is seen to fit (.mt-options-patch, one scale).
  const tile = (option) => { const [x, y] = middle(option.points); return svg(70, 64, at(r1(35 - x), r1(32 - y), `<path d="${outline(option.points)}" fill="${FILL[option.color]}" ${pen(1.6)}/>`)); };
  // Where its weight is: always inside, also of a slanted piece.
  const inside = (points) => {
    const parts = points.map(([x, y], i) => { const [a, b] = points[(i + 1) % points.length]; const cross = x * b - a * y; return [cross, (x + a) * cross, (y + b) * cross]; });
    const [sum, x, y] = [0, 1, 2].map((k) => parts.reduce((all, part) => all + part[k], 0));
    return [x / (3 * sum), y / (3 * sum)];
  };
  // go: 0 to 1, the piece on its way to its place.
  function patch(step, show) {
    const now = show || {};
    const piece = rightOf(step);
    const points = step.base.concat(piece.points);
    const [left, right] = [Math.min(...points.map((p) => p[0])), Math.max(...points.map((p) => p[0]))];
    const [top, low] = [Math.min(...points.map((p) => p[1])), Math.max(...points.map((p) => p[1]))];
    const whole = WHOLE[step.target] || `M${left} ${top} H${right} V${low} H${left} Z`;
    const go = now.go === undefined ? -1 : now.go;
    const away = go < 0 ? 0 : (1 - go) * 78;
    const inner = `<path d="${whole}" fill="#fff8e8" stroke="#e3b25a" stroke-width="1.6" stroke-dasharray="4 3"/><path d="${outline(step.base)}" fill="${FILL[step.color]}" ${pen(1.6)}/>`
      + (go < 0 ? text("？", ...inside(piece.points), 13, "#d9921a") : `<g transform="translate(${r1(away)} ${r1(-away * 0.12)})"><path d="${outline(piece.points)}" fill="${FILL[piece.color]}" ${pen(1.6)}/></g>`)
      + (now.ok ? `<path d="${whole}" fill="none" stroke="#5fb584" stroke-width="2.8" stroke-linejoin="round"/>` : "");
    return show ? svg(320, 205, at(160, 102, `<g transform="translate(-30 -30)">${inner}</g>`, "scale(2.7)")) : svg(70, 64, at(35, 32, `<g transform="translate(-30 -30)">${inner}</g>`));
  }

  // ---------- 一盤有幾個 ----------
  function plates(step, show) {
    const now = show || {};
    const n = step.plates;
    const cols = n > 3 ? Math.ceil(n / 2) : n;
    const rows = Math.ceil(n / cols);
    const w = 320 / cols;
    const h = show ? 205 / rows : rows > 1 ? 84 : 110;
    const per = step.per > 3 ? Math.ceil(step.per / 2) : step.per;
    const lines = Math.ceil(step.per / per);
    const size = Math.min((w - 30) / per, (h - (show ? 34 : 20)) / lines, 48);
    return svg(320, r1(h * rows), Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, n - row * cols);
      const x = 160 + ((i % cols) - (inRow - 1) / 2) * w;
      const y = row * h + h / 2 - (show ? 4 : 0);
      const lit = i < (now.count || 0);
      const things = Array.from({ length: step.per }, (__, k) => {
        const line = Math.floor(k / per);
        const many = Math.min(per, step.per - line * per);
        return pic(step.food, x + ((k % per) - (many - 1) / 2) * size - size / 2, y + (line - (lines - 1) / 2) * size * 0.92 - size / 2 + 2, size);
      }).join("");
      return `<ellipse cx="${r1(x)}" cy="${r1(y + 4)}" rx="${r1(Math.min(w / 2 - 5, (size * per) / 2 + 16))}" ry="${r1(Math.min(h / 2 - 4, (lines * size) / 2 + 9))}" fill="${lit ? "#fff0c2" : "#fff"}" stroke="${lit ? GOLD : "#9fb4c4"}" stroke-width="3"/>${things}${lit ? badge((i + 1) * step.per, x + Math.min(w / 2 - 18, (size * per) / 2 + 8), y + (lines * size) / 2 + 4, 14) : ""}`;
    }).join(""));
  }

  // ---------- 上車下車 ----------
  // Round (0, 0): a bus with nine windows at most, seats: who sits at each (0 to 1 is how much is there).
  function bus(seats, count, ask) {
    const cols = 5;
    const inner = Array.from({ length: 10 }, (_, i) => {
      const [x, y] = [-56 + (i % cols) * 25, -30 + Math.floor(i / cols) * 25];
      const there = seats[i] || 0;
      return `<rect x="${x}" y="${y}" width="23" height="23" rx="5" fill="#eaf6fb" ${pen(1.6)}/>${there ? pic("bear", x + 1, y + 1, 21) : ""}${there && i < (count || 0) ? badge(i + 1, x + 18, y + 4, 6.5) : ""}`;
    }).join("");
    return `<rect x="-64" y="-40" width="140" height="68" rx="14" fill="#a0d58c" ${pen(2.8)}/>${ask ? `<rect x="-56" y="-31" width="124" height="48" rx="8" fill="#eaf6fb" ${pen(1.6)}/>${text("？", 6, -8, 36, "#d9921a")}` : inner}<circle cx="-34" cy="29" r="11" fill="#555" ${pen(2.4)}/><circle cx="44" cy="29" r="11" fill="#555" ${pen(2.4)}/>`;
  }
  const go = (x, y, turn, color) => at(x, y, `<path d="M-13 0 H10 M1 -9 L12 0 L1 9" transform="rotate(${turn})" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`);
  const flock = (n, x, y, size) => Array.from({ length: n }, (_, i) => pic("bear", x + ((i % 2) - (n > 1 ? 1 : 0.5)) * size, y + (Math.floor(i / 2) - Math.ceil(n / 2) / 2) * size * 0.9, size)).join("");
  // Told as it goes, from left to right: how many ride, how many get off, how many get on, and now?
  function ride(step) {
    const small = (x, y, inner) => at(x, y, inner, "scale(.92)");
    const frame = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${fill}" stroke="#eadbc6" stroke-width="2"/>`;
    const next = (x, y) => `<path d="M${x - 4} ${y - 7} L${x + 4} ${y} L${x - 4} ${y + 7}" fill="none" stroke="#c9b08f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    return svg(320, 186, `${frame(2, 2, 152, 86, "#fffdf8")}${small(73, 48, bus(Array.from({ length: step.on }, () => 1)))}${next(161, 45)}`
      + `${frame(168, 2, 150, 86, "#fdeceb")}${at(208, 45, `<rect x="-24" y="-28" width="40" height="56" rx="8" fill="#a0d58c" ${pen(2.6)}/><rect x="-11" y="-18" width="20" height="46" rx="4" fill="#5b4a3f"/>`)}${go(238, 45, 0, "#d9584f")}${flock(step.off, 286, 47, step.off > 2 ? 30 : 34)}`
      + `${frame(2, 98, 152, 86, "#e9f6ec")}${flock(step.more, 38, 143, step.more > 2 ? 30 : 34)}${go(84, 141, 0, "#3fa66b")}${at(124, 141, `<rect x="-20" y="-28" width="40" height="56" rx="8" fill="#a0d58c" ${pen(2.6)}/><rect x="-14" y="-18" width="20" height="46" rx="4" fill="#5b4a3f"/>`)}${next(161, 141)}`
      + `${frame(168, 98, 150, 86, "#fffdf8")}${small(238, 144, bus([], 0, true))}`);
  }
  // off, on: 0 to 1, the ones that go and the ones that come; count: the ones on the bus are counted.
  function busScene(step, show) {
    const stay = step.on - step.off;
    const [off, on] = [show.off || 0, show.on || 0];
    const seats = Array.from({ length: 10 }, (_, i) => (i < stay || (i < step.on && !off) || (on >= 1 && i < step.n) ? 1 : 0));
    const walk = (n, p, from, to, y) => (p > 0 && p < 1 ? Array.from({ length: n }, (_, i) => pic("bear", from + (to - from) * p + (i - n / 2) * 32, y, 40)).join("") : "");
    return svg(320, 205, `<path d="M8 180 H312" stroke="#d9cbb9" stroke-width="5" stroke-linecap="round"/>${at(150, 80, bus(seats, show.count), "scale(1.55)")}${walk(step.off, off, 170, 60, 138)}${walk(step.more, on, 262, 160, 138)}${off > 0 && off < 1 ? go(18, 150, 180, "#d9584f") : ""}${on > 0 && on < 1 ? go(306, 118, 180, "#3fa66b") : ""}`);
  }

  // ---------- all kinds ----------
  const CARDS = { where: (option) => whereArt(option), solid: (option) => solid(option.form, option.color), both, land: (option) => land(option), tile: null };
  const KINDS = base.KINDS.concat(Object.keys(CARDS));
  const SPACE = { where: [94, 50] };
  const spec = (option) => (option.k === "tile" ? tile(option) : CARDS[option.k] ? svg(100, (SPACE[option.k] || [100])[0], at(50, (SPACE[option.k] || [0, 50])[1], CARDS[option.k](option))) : base.spec(option));
  function board(step) {
    switch (step.key) {
      case "solid": return svg(120, 100, pic(step.thing, 10, 0, 100));
      case "chart": return chart(step, step.teach ? { lit: true, count: step.n } : null);
      case "patch": return patch(step);
      case "times": return plates(step);
      case "bus": return ride(step);
      case "where": case "both": case "land": return "";
      default: return base.board(step);
    }
  }
  function scene(step, show) {
    const now = show || {};
    switch (step.key) {
      case "where": return whereScene(step, now);
      case "solid": return solidScene(step, now);
      case "both": return bothScene(step, now);
      case "chart": return chart(step, now);
      case "land": return landScene(step, now);
      case "patch": return patch(step, now);
      case "times": return plates(step, now);
      case "bus": return busScene(step, now);
      default: return base.scene(step, now);
    }
  }
  function idea(key) {
    if (key === "where") return svg(100, 94, at(50, 50, whereArt({ thing: "table", who: [["cat", "under"]] })));
    if (key === "solid") return svg(170, 80, at(44, 41, solid("cylinder", "red")) + at(126, 42, solid("box", "blue")));
    if (key === "both") return svg(170, 80, at(44, 41, both({ shape: "circle", color: "red", big: true })) + at(126, 41, both({ shape: "circle", color: "blue", big: true })));
    if (key === "chart") return svg(90, 62, [3, 5, 2].map((n, i) => Array.from({ length: n }, (_, k) => `<circle cx="${10 + k * 17}" cy="${11 + i * 20}" r="7" fill="${["#f47a7a", "#f6c453", "#8fc3ea"][i]}" ${pen(1.6)}/>`).join("")).join(""));
    if (key === "land") return svg(100, 70, at(50, 35, land({ cells: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2]], color: "green", wide: 4 })));
    if (key === "patch") return svg(70, 66, `<g transform="translate(5 3)"><path d="M0 0 L60 60 H0 Z" fill="${FILL.blue}" ${pen(3)}/><path d="M6 0 H60 V54 Z" fill="${FILL.yellow}" ${pen(3)}/></g>`);
    if (key === "times") return svg(130, 60, [34, 96].map((x) => `<ellipse cx="${x}" cy="34" rx="29" ry="20" fill="#fff" stroke="#9fb4c4" stroke-width="3"/>${pic("peach", x - 24, 14, 25)}${pic("peach", x, 14, 25)}`).join(""));
    if (key === "bus") return svg(150, 90, at(70, 44, bus([1, 1, 1])));
    return base.idea(key);
  }
  return Object.assign({}, base, { KINDS, spec, board, scene, idea });
});
