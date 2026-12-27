(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-space-art.js") : root.BOBO.mathSpaceArt, inNode ? require("./math-start.js") : root.BOBO.mathStart);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathStartArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, start) {
  // The pictures of js/math-start.js, made like those of js/math-space-art.js: spec, board, scene and idea.
  const { START, flag, LINE, INK, pen, r1, svg, pic, text, badge, cross, at } = base.kit;
  const { FILL, rightOf, mix, shade, path, area, ARROW, HEART, STAR } = base.tools;
  const WOOD = "#e2b27c";
  const OK = "#5fb584";
  // Part of a picture: from (x, y), w by h of its 100 by 100, drawn at (left, top) at a scale.
  const cut = (name, [x, y, w, h], left, top, scale) => `<svg x="${r1(left)}" y="${r1(top)}" width="${r1(w * scale)}" height="${r1(h * scale)}" viewBox="${x} ${y} ${w} ${h}">${pic(name, 0, 0, 100)}</svg>`;

  // ---------- 放進哪個洞 ----------
  // Every shape round (0, 0), about 46 across.
  const round = (points) => path(points) + " Z";
  const FORMS = {
    circle: "M-22 0 A22 22 0 1 0 22 0 A22 22 0 1 0 -22 0 Z",
    half: "M-25 11 A25 25 0 0 1 25 11 Z",
    moon: "M7 -24 A25 25 0 1 0 24 9 A19 19 0 0 1 7 -24 Z",
    drop: "M0 -26 C6 -14 18 -4 18 7 A18 18 0 0 1 -18 7 C-18 -4 -6 -14 0 -26 Z",
    square: "M-19 -19 H19 V19 H-19 Z",
    bar: "M-29 -11 H29 V11 H-29 Z",
    house: "M0 -25 L22 -5 V21 H-22 V-5 Z",
    arrow: "M27 0 L4 -23 V-10 H-25 V10 H4 V23 Z",
    triangle: "M0 -24 L26 19 H-26 Z",
    star: round(STAR.map(([x, y]) => [x * 1.35, y * 1.35 + 2])),
    cross: "M-9 -24 H9 V-9 H24 V9 H9 V24 H-9 V9 H-24 V-9 H-9 Z",
    heart: "M0 22 C-44 -6 -15 -35 0 -12 C15 -35 44 -6 0 22 Z",
  };
  const TINTS = { circle: "blue", half: "green", moon: "yellow", drop: "blue", square: "red", bar: "green", house: "blue", arrow: "red", triangle: "green", star: "yellow", cross: "blue", heart: "red" };
  const shape = (name, fill, more) => `<path d="${FORMS[name]}" fill="${fill}" ${more || pen(2.6)}/>`;
  // A thick piece of wood in its colour.
  const block = (name, turn) => `<g transform="translate(0 5) rotate(${turn || 0})">${shape(name, shade(FILL[TINTS[name]], 0.72))}</g><g transform="rotate(${turn || 0})">${shape(name, FILL[TINTS[name]])}</g>`;
  const holeCard = ({ shape: name }) => `<rect x="-46" y="-36" width="92" height="76" rx="11" fill="${shade(WOOD, 0.82)}" ${pen(2.6)}/><rect x="-46" y="-40" width="92" height="74" rx="11" fill="${WOOD}" ${pen(2.6)}/>${at(0, -3, shape(name, "#5b4a3f", `stroke="#4a3b31" stroke-width="2"`))}`;
  // go: 0 to 1, the block turns and goes into its hole.
  function holeScene(step, now) {
    const go = now.go || 0;
    return svg(320, 205, at(210, 106, holeCard({ shape: step.it }), "scale(2)") + `<g transform="translate(${r1(mix(56, 210, go))} ${r1(mix(100, 100, go) - 40 * Math.sin(Math.PI * go))}) scale(${r1(mix(1.6, 1.96, go) * 100) / 100})">${go >= 1 ? shape(step.it, FILL[TINTS[step.it]]) : block(step.it, r1(step.turn * (1 - go)))}</g>`);
  }

  // ---------- 另外一半 ----------
  const HALVES = { left: [0, 0, 50, 100], right: [50, 0, 50, 100], up: [0, 0, 100, 50], low: [0, 50, 100, 50] };
  const FIRST = { right: "left", low: "up" };
  // Round (0, 0); the half that is asked for on a card of its own.
  const halfCard = ({ pic: name, side }) => (side === "low" ? cut(name, HALVES.low, -50, -25, 1) : cut(name, HALVES.right, -25, -50, 1));
  const dashes = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="${LINE}" stroke-width="2.6" stroke-dasharray="6 6"/>`;
  function restBoard(step) {
    const low = step.side === "low";
    const first = cut(step.it, HALVES[FIRST[step.side]], 0, 0, 1);
    return low ? svg(130, 110, at(15, 4, first) + dashes(15, 55, 100, 50) + text("？", 65, 80, 30, "#d9921a")) : svg(130, 108, at(15, 4, first) + dashes(66, 4, 50, 100) + text("？", 91, 54, 30, "#d9921a"));
  }
  // go: 0 to 1, the other half comes to the first one.
  function restScene(step, now) {
    const far = 1 - (now.go || 0);
    const [first, second] = [HALVES[FIRST[step.side]], HALVES[step.side]];
    const s = 1.8;
    return svg(320, 205, (step.side === "low"
      ? cut(step.it, first, 70, 8, s) + cut(step.it, second, 70 + far * 70, 8 + 50 * s + far * 8, s)
      : cut(step.it, first, 70, 12, s) + cut(step.it, second, 70 + 50 * s + far * 62, 12, s))
      + (now.ok ? `<rect x="58" y="4" width="204" height="197" rx="20" fill="none" stroke="${OK}" stroke-width="4"/>` : ""));
  }

  // ---------- 躲著的是誰 ----------
  const crate = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${WOOD}" ${pen(3)}/><path d="M${x} ${r1(y + h / 3)} h${w} M${x} ${r1(y + (h * 2) / 3)} h${w}" ${pen(2)}/>${[y + h / 6, y + h / 2, y + (h * 5) / 6].map((line) => `<circle cx="${x + 11}" cy="${r1(line)}" r="2.6" fill="${LINE}"/><circle cx="${x + w - 11}" cy="${r1(line)}" r="2.6" fill="${LINE}"/>`).join("")}`;
  // The animal is 1.5 times its picture; only what is above the crate is drawn. go: 0 to 1, it comes up.
  function hidden(step, high, now) {
    const s = high > 170 ? 1.5 : 1.75;
    const [, seen] = start.HIDERS[step.it];
    const down = mix(seen, 100, now.go || 0);
    const edge = high - (high > 170 ? 58 : 66);
    const wide = 216;
    return svg(320, high, cut(step.it, [0, 0, 100, down], 160 - 50 * s, edge - down * s + 1, s) + crate(160 - wide / 2, edge, wide, high - edge - 3));
  }

  // ---------- 圍牆裡面 ----------
  // The line round the yard, its corners rounded.
  function wallOf(yard) {
    const has = new Set(yard.map(String));
    const next = {};
    yard.forEach(([x, y]) => {
      if (!has.has(String([x, y - 1]))) next[`${x},${y}`] = [x + 1, y];
      if (!has.has(String([x + 1, y]))) next[`${x + 1},${y}`] = [x + 1, y + 1];
      if (!has.has(String([x, y + 1]))) next[`${x + 1},${y + 1}`] = [x, y + 1];
      if (!has.has(String([x - 1, y]))) next[`${x},${y + 1}`] = [x, y];
    });
    const from = Object.keys(next)[0].split(",").map(Number);
    const line = [from];
    for (let p = next[String(from)]; String(p) !== String(from); p = next[String(p)]) line.push(p);
    return line;
  }
  function fence(step, now) {
    const [cols, rows] = step.field;
    const g = Math.min(306 / cols, 191 / rows);
    const [left, top] = [160 - (cols * g) / 2, 102 - (rows * g) / 2];
    const P = ([x, y]) => [left + x * g, top + y * g];
    const line = wallOf(step.yard);
    const n = line.length;
    // Halfway along each side, round each corner.
    const d = line.map((p, i) => {
      const [before, after] = [line[(i + n - 1) % n], line[(i + 1) % n]].map((q) => P([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]));
      const straight = before[0] === after[0] || before[1] === after[1];
      const corner = P(p);
      const near = (q) => [corner[0] + (q[0] - corner[0]) * 0.72, corner[1] + (q[1] - corner[1]) * 0.72];
      const [a, b] = [near(before), near(after)];
      return `${i ? "L" : "M"}${r1(before[0])} ${r1(before[1])} ${straight ? "" : `L${r1(a[0])} ${r1(a[1])} Q${r1(corner[0])} ${r1(corner[1])} ${r1(b[0])} ${r1(b[1])}`} L${r1(after[0])} ${r1(after[1])}`;
    }).join(" ");
    const size = g * 0.72;
    const fill = now ? now.fill || 0 : 0;
    return svg(320, 205, `<path d="${d} Z" fill="${fill ? "#cfe9b8" : "none"}" fill-opacity="${r1(fill * 100) / 100}" stroke="${LINE}" stroke-width="6" stroke-linejoin="round"/>`
      + step.spots.map(({ cell, who }) => {
        const [x, y] = P([cell[0] + 0.5, cell[1] + 0.5]);
        return (now && now.ok && who === step.it ? `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(g * 0.42)}" fill="#fff" stroke="${OK}" stroke-width="4"/>` : "") + pic(who, x - size / 2, y - size / 2, size);
      }).join(""));
  }

  // ---------- 住在幾樓 ----------
  const WALLS = ["#fbe3c0", "#dcecf8"];
  // lit: how many floors have been counted; the last of them is where it is now.
  function tower(step, high, now) {
    const n = step.who.length;
    const roof = 24;
    const h = Math.min(50, (high - roof - 8) / n);
    const [left, wide] = [92, 136];
    const ground = high - 4;
    const top = ground - n * h;
    const counted = now ? now.lit || 0 : 0;
    // The floors in the order they are counted.
    const way = step.from ? Array.from({ length: Math.abs(step.by) + 1 }, (_, i) => step.from + i * Math.sign(step.by)) : Array.from({ length: step.n }, (_, i) => i + 1);
    const lit = way.slice(0, counted);
    const here = lit[lit.length - 1];
    const size = h * 0.86;
    return svg(320, high, `<path d="M${left - 14} ${r1(top)} L160 ${r1(top - roof + 2)} L${left + wide + 14} ${r1(top)} Z" fill="${FILL.red}" ${pen(3)}/>`
      + step.who.map((who, i) => {
        const y = ground - (i + 1) * h;
        const it = i + 1 === here;
        const done = now && now.ok && i + 1 === step.n;
        return `<rect x="${left}" y="${r1(y)}" width="${wide}" height="${r1(h)}" fill="${lit.includes(i + 1) ? "#ffe9a6" : WALLS[i % 2]}" ${pen(2.6)}/><rect x="${r1(160 - h * 0.62)}" y="${r1(y + h * 0.07)}" width="${r1(h * 1.24)}" height="${r1(h * 0.86)}" rx="5" fill="#fffdf8" stroke="${done ? OK : LINE}" stroke-width="${done ? 4 : 1.8}"/>${pic(who, 160 - size / 2, y + h * 0.07, size)}`
          + (i ? `<rect x="${left + 10}" y="${r1(y + h * 0.24)}" width="${r1(h * 0.4)}" height="${r1(h * 0.46)}" rx="2" fill="#fffdf8" ${pen(1.6)}/><rect x="${r1(left + wide - 10 - h * 0.4)}" y="${r1(y + h * 0.24)}" width="${r1(h * 0.4)}" height="${r1(h * 0.46)}" rx="2" fill="#fffdf8" ${pen(1.6)}/>` : `<path d="M${left + 9} ${r1(ground)} V${r1(ground - h * 0.7)} h${r1(h * 0.46)} V${r1(ground)}" fill="#b98055" ${pen(1.8)}/>`)
          + (lit.includes(i + 1) ? badge(i + 1, left + wide + 32, y + h / 2, Math.min(14, h * 0.44)) : "") + (it ? at(left - 34, y + h / 2, ARROW(26)) : "");
      }).join("") + `<path d="M60 ${ground} H260" ${pen(4)}/>`);
  }

  // ---------- 一人一個 ----------
  // fed: how many of the things have come to an animal; miss: how many of the empty places are counted.
  function lack(step, now, high) {
    const [who, food] = start.MEALS[step.at];
    const { animals, each, have } = step;
    const w = 312 / animals;
    const size = Math.min(76, w * 0.94, high * 0.44);
    const x = (i) => 160 + (i - (animals - 1) / 2) * w;
    const [upper, lower] = [2, high * 0.54];
    const small = Math.min(each === 2 ? w * 0.42 : w * 0.86, high * 0.4);
    // The place of the i-th thing under its animal: one each, all round, then the next.
    const place = (i) => [x(Math.floor(i / each)) + (each === 2 ? (i % 2 ? 0.5 : -0.5) * small : 0), lower + high * 0.21];
    // At first they lie in the middle, closer than the animals stand.
    const tight = Math.min(small, 300 / have);
    const lying = (i) => [160 + (i - (have - 1) / 2) * tight, lower + high * 0.21];
    const fed = now ? now.fed || 0 : 0;
    const things = Array.from({ length: have }, (_, i) => {
      const go = Math.max(0, Math.min(1, fed - i));
      const [a, b] = [lying(i), place(i)];
      return pic(food, mix(a[0], b[0], go) - small / 2, mix(a[1], b[1], go) - small / 2, small);
    }).join("");
    const gaps = Array.from({ length: now && now.gaps ? step.n : 0 }, (_, i) => {
      const [a, b] = place(have + i);
      return `<circle cx="${r1(a)}" cy="${r1(b)}" r="${r1(small * 0.42)}" fill="#fff6e2" stroke="#e0862a" stroke-width="3" stroke-dasharray="5 5"/>${i < (now.miss || 0) ? badge(i + 1, a, b, Math.min(15, small * 0.36)) : ""}`;
    }).join("");
    return svg(320, high, Array.from({ length: animals }, (_, i) => pic(who, x(i) - size / 2, upper, size)).join("") + gaps + things);
  }

  // ---------- 從小排到大 ----------
  // Round (0, 0), 280 by 64, all on one ground.
  function sizesRow({ pic: name, row }) {
    const n = row.length;
    const all = start.ROW_SIZES[n];
    const wide = 280 / n;
    return row.map((one, i) => {
      const size = 62 * all[one];
      const x = (i - (n - 1) / 2) * wide;
      return `${pic(name, x - size / 2, 32 - size, size)}`;
    }).join("");
  }
  // up: 0 to n, a line grows along their heads, step by step.
  function sizesScene(step, now) {
    const { row } = rightOf(step);
    const n = row.length;
    const all = start.ROW_SIZES[n];
    const wide = 308 / n;
    const big = Math.min(116, wide * 1.04);
    const up = now.up || 0;
    const heads = row.map((one, i) => [160 + (i - (n - 1) / 2) * wide, 186 - big * all[one] - 9]);
    return svg(320, 205, `<path d="M6 188 H314" ${pen(3)}/>` + row.map((one, i) => `<g opacity="${i < up ? 1 : 0.35}">${pic(step.pic, heads[i][0] - (big * all[one]) / 2, 190 - big * all[one], big * all[one])}</g>`).join("")
      + (up > 1 ? `<path d="${path(heads.slice(0, up))}" fill="none" stroke="#e0862a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : "")
      + heads.slice(0, up).map(([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="7" fill="#e0862a" stroke="#fff" stroke-width="2.4"/>`).join(""));
  }

  // ---------- 一開始和最後 ----------
  // Each round (0, 0), 100 by 100, its ground at 44.
  const APPLE = "M0 -22 C-13 -36 -41 -30 -38 4 C-36 34 -15 44 0 36 C15 44 36 34 38 4 C41 -30 13 -36 0 -22 Z";
  const STALK = `<path d="M0 -22 C0 -32 3 -38 8 -42" fill="none" ${pen(4)}/><path d="M5 -32 C14 -47 29 -42 30 -39 C25 -27 12 -26 5 -32 Z" fill="${FILL.green}" ${pen(2.4)}/>`;
  // What is left of an apple: its sides are bitten in, the flesh shows along them.
  function apple(n) {
    if (n === 3) return `<path d="M-17 -20 C-5 -14 5 -14 17 -20 C7 -4 7 14 17 32 C7 39 -7 39 -17 32 C-7 14 -7 -4 -17 -20 Z" fill="#fff3cf" ${pen(3)}/><ellipse cx="0" cy="7" rx="2.6" ry="4.4" fill="${LINE}"/>${STALK}`;
    const shine = `<path d="M-24 -4 C-25 -13 -20 -19 -14 -20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
    if (n === 0) return `<path d="${APPLE}" fill="${FILL.red}" ${pen(3)}/>${STALK}${shine}`;
    // How far from the middle the bitten side is.
    const x = n === 1 ? 32 : 22;
    const bites = `A13 13 0 0 1 ${x} 5 A14 14 0 0 1 ${x - 1} -19`;
    const flesh = `<path d="M${x - 3} 27 ${bites} L${x - 9} -21 A14 14 0 0 0 ${x - 8} 5 A13 13 0 0 0 ${x - 11} 29 Z" fill="#fff3cf"/><path d="M${x - 3} 27 ${bites}" fill="none" ${pen(3)}/>`;
    // From the middle below round the right side to the middle above.
    const side = `C6 40 ${x - 9} 38 ${x - 3} 27 ${bites} C${x - 7} -32 9 -31 0 -22`;
    if (n === 1) return `<path d="M0 -22 C-13 -36 -41 -30 -38 4 C-36 34 -15 44 0 36 ${side} Z" fill="${FILL.red}" ${pen(3)}/>${flesh}${STALK}${shine}`;
    const outline = `M0 36 ${side}`;
    const both = (inner) => inner + `<g transform="scale(-1 1)">${inner}</g>`;
    return both(`<path d="${outline} Z" fill="${FILL.red}"/><path d="${outline}" fill="none" ${pen(3)}/>${flesh}`) + STALK;
  }
  const flame = (y) => `<path d="M0 ${y - 5} V${y}" ${pen(3)}/><path d="M0 ${y - 26} C9 ${y - 15} 9 ${y - 5} 0 ${y - 4} C-9 ${y - 5} -9 ${y - 15} 0 ${y - 26} Z" fill="#ffb648" stroke="#e0862a" stroke-width="2"/>`;
  function candle(n) {
    const high = [58, 41, 25, 9][n];
    return `<ellipse cx="0" cy="37" rx="34" ry="8" fill="#cfd8de" ${pen(2.6)}/><path d="M-13 ${35 - high} h26 V35 a13 4 0 0 1 -26 0 Z" fill="#f7a8b8" ${pen(2.8)}/>${n ? `<path d="M-13 ${35 - high} v6 q3 5 6 0 v-6 Z" fill="#fbd0d9" ${pen(1.8)}/>` : ""}${flame(35 - high)}`;
  }
  const POT = `<path d="M-22 14 H22 L17 44 H-17 Z" fill="#d98a5b" ${pen(2.8)}/><rect x="-26" y="8" width="52" height="10" rx="3" fill="#e59c6d" ${pen(2.8)}/>`;
  const leaf = (x, y, way, s) => `<path d="M${x} ${y} c${6 * way * s} ${-13 * s} ${20 * way * s} ${-12 * s} ${22 * way * s} ${-8 * s} c${-4 * way * s} ${10 * s} ${-15 * way * s} ${13 * s} ${-22 * way * s} ${8 * s} Z" fill="${FILL.green}" ${pen(2.2)}/>`;
  function plant(n) {
    const stem = (top) => `<path d="M0 8 V${top}" fill="none" stroke="#5fa04e" stroke-width="5" stroke-linecap="round"/>`;
    const seed = `<path d="M-19 9 Q0 -4 19 9 Z" fill="#8a6248" ${pen(2.4)}/>${n === 0 ? `<ellipse cx="0" cy="-22" rx="6" ry="9" transform="rotate(20 0 -22)" fill="#c98a4e" ${pen(2.2)}/><path d="M-9 -8 L0 -1 L9 -8" fill="none" stroke="#e0862a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>` : ""}`;
    const flower = `${Array.from({ length: 6 }, (_, i) => `<circle cx="${r1(12 * Math.cos((i * Math.PI) / 3))}" cy="${r1(-34 + 12 * Math.sin((i * Math.PI) / 3))}" r="8" fill="${FILL.pink}" ${pen(2)}/>`).join("")}<circle cx="0" cy="-34" r="7.5" fill="${FILL.yellow}" ${pen(2)}/>`;
    return `${n === 1 ? stem(-10) + leaf(0, -8, 1, 0.8) + leaf(0, -8, -1, 0.8) : n === 2 ? `${stem(-28)}${leaf(0, -2, 1, 1)}${leaf(0, -8, -1, 1)}<path d="M0 -44 C9 -38 8 -27 0 -25 C-8 -27 -9 -38 0 -44 Z" fill="${FILL.pink}" ${pen(2.2)}/>` : n === 3 ? stem(-24) + leaf(0, -1, 1, 1) + leaf(0, -7, -1, 1) + flower : ""}${seed}${POT}`;
  }
  function balloon(n) {
    // Not blown up yet: limp, bent over.
    if (n === 0) return `<path d="M-3 30 C-7 18 -11 8 -8 -4 C-5 -15 9 -19 18 -13 C27 -7 24 6 17 8 C10 9 9 3 6 6 C2 11 5 20 3 30 Z M-6 35 L0 30 L6 35 Z" fill="${FILL.blue}" ${pen(2.8)}/><path d="M-1 0 C0 -7 6 -10 11 -9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
    const s = [0, 0.46, 0.76, 1.06][n];
    const y = 24;
    return `<path d="M0 ${y + 4} C5 ${y + 10} -5 ${y + 14} 0 ${y + 20}" fill="none" ${pen(2.4)}/>${at(0, y, `<path d="M0 0 C-26 -10 -33 -30 -27 -46 C-20 -62 20 -62 27 -46 C33 -30 26 -10 0 0 Z M-5 5 L0 -1 L5 5 Z" fill="${FILL.blue}" stroke="${LINE}" stroke-width="${r1(2.8 / s)}" stroke-linejoin="round"/><path d="M-17 -36 C-17 -45 -11 -51 -5 -52" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`, `scale(${s})`)}`;
  }
  const PILE = ["red", "yellow", "blue", "green"];
  const pile = (n) => Array.from({ length: n + 1 }, (_, i) => `<rect x="-21" y="${22 - i * 22}" width="42" height="22" rx="3" fill="${FILL[PILE[i]]}" ${pen(2.8)}/>`).join("") + `<path d="M-40 44 H40" ${pen(3)}/>`;
  function snowman(n) {
    const water = n ? `<ellipse cx="0" cy="40" rx="${[0, 34, 41, 46][n]}" ry="${[0, 5, 7, 8][n]}" fill="#bfe0f5" stroke="#5d9dcc" stroke-width="2.4"/>` : "";
    const hat = (y, turn, x) => `<g transform="translate(${x || 0} ${y}) rotate(${turn || 0})"><rect x="-10" y="-14" width="20" height="13" fill="#5b4a3f" ${pen(2)}/><path d="M-16 0 H16" ${pen(5)}/></g>`;
    const carrot = (x, y, turn) => `<path transform="translate(${x} ${y}) rotate(${turn || 0})" d="M0 -3 L13 1 L0 4 Z" fill="#f08a3c" ${pen(1.6)}/>`;
    const snow = (y, rx, ry) => `<ellipse cx="0" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" ${pen(2.8)}/>`;
    const face = (y) => `<circle cx="-6" cy="${y - 4}" r="2.4" fill="${INK}"/><circle cx="6" cy="${y - 4}" r="2.4" fill="${INK}"/>${carrot(0, y, 0)}`;
    if (n === 0) return `${snow(22, 24, 21)}${snow(-12, 17, 16)}${face(-12)}${hat(-25)}<circle cx="0" cy="16" r="2.4" fill="${INK}"/><circle cx="0" cy="26" r="2.4" fill="${INK}"/>`;
    if (n === 1) return `${water}${snow(27, 24, 14)}${snow(3, 16, 13)}${face(3)}${hat(-7, -6)}`;
    if (n === 2) return `${water}${snow(33, 24, 9)}${snow(20, 14, 9)}${face(20)}${hat(13, 9)}`;
    return `${water}${hat(35, -8, -15)}${carrot(10, 38, 12)}`;
  }
  const STAGES = { apple, candle, plant, balloon, blocks: pile, snowman };
  const stage = ({ story, at: n }) => STAGES[story](n);
  // up: how many of the pictures are there, in their order.
  function stageScene(step, now) {
    const w = 320 / step.all.length;
    const size = Math.min(96, w * 0.92);
    return svg(320, 205, step.all.map((n, i) => {
      if (i >= (now.up || 0)) return "";
      const x = i * w + w / 2;
      const it = now.ok && n === rightOf(step).at;
      return `<rect x="${r1(x - w / 2 + 3)}" y="46" width="${r1(w - 6)}" height="112" rx="12" fill="${it ? "#eef8f0" : "#fffdf8"}" stroke="${it ? OK : "#eadbc6"}" stroke-width="${it ? 5 : 2}"/>${at(x, 102, stage({ story: step.story, at: n }), `scale(${r1(size) / 100})`)}${badge(i + 1, x, 178, 13)}`;
    }).join(""));
  }

  // ---------- 可以放一起 ----------
  const wicker = `<path d="M-92 0 H92 L76 58 H-76 Z" fill="${WOOD}" ${pen(3)}/><path d="M-87 19 H87 M-82 38 H82" ${pen(1.8)}/><rect x="-98" y="-6" width="196" height="13" rx="6" fill="${shade(WOOD, 1.08)}" ${pen(2.6)}/>`;
  // go: 0 to 1, the one that belongs there comes in too.
  function basket(step, high, now) {
    const y = high - 64;
    const all = step.inside.concat(now ? step.it : []);
    const size = now ? 62 : 70;
    const x = (i) => 160 + (i - (all.length - 1) / 2) * (now ? 48 : 60);
    const go = now ? now.go || 0 : 0;
    return svg(320, high, all.map((name, i) => (now && i === all.length - 1
      ? pic(name, mix(250, x(i), go) - size / 2, mix(6, y - size + 14, go) - (1 - go) * 0 - 26 * Math.sin(Math.PI * go), size)
      : pic(name, x(i) - size / 2, y - size + 14, size))).join("") + at(160, y, wicker, now ? "scale(1.12 1)" : ""));
  }

  // ---------- 哪一杯最多 ----------
  // Round (0, 0), 100 high.
  function jar({ wide, high }) {
    const w = 43 * wide;
    const y = 44 - 88 * high;
    return `<path d="M${r1(-w)} ${r1(y)} H${r1(w)} V38 a6 6 0 0 1 -6 6 H${r1(6 - w)} a6 6 0 0 1 -6 -6 Z" fill="#8fc3ea"/><path d="M${r1(-w)} ${r1(y)} H${r1(w)}" stroke="#5d9dcc" stroke-width="2.4"/><path d="M${r1(-w)} -44 V38 a6 6 0 0 0 6 6 H${r1(w - 6)} a6 6 0 0 0 6 -6 V-44" fill="none" ${pen(3.6)}/>`;
  }
  // What was in each is poured into tubes of one kind. go: 0 to 1; ok: the one that is meant is framed.
  function waterScene(step, now) {
    const n = step.options.length;
    const w = 312 / n;
    const most = Math.max(...step.options.map(start.muchOf));
    const go = now.go || 0;
    return svg(320, 205, step.options.map((one, i) => {
      const x = 160 + (i - (n - 1) / 2) * w;
      const high = 84 * (start.muchOf(one) / most) * go;
      const it = now.ok && String(i) === step.right;
      return (it ? `<rect x="${r1(x - w / 2 + 3)}" y="3" width="${r1(w - 6)}" height="199" rx="14" fill="#eef8f0" stroke="${OK}" stroke-width="4"/>` : "")
        + at(x, 45, jar({ wide: one.wide, high: one.high * (1 - go) }), "scale(.76)") + at(x, 97, ARROW(18), "rotate(90)")
        + `<rect x="${r1(x - 15)}" y="${r1(196 - high)}" width="30" height="${r1(high)}" fill="#8fc3ea"/><path d="M${r1(x - 15)} 110 V196 H${r1(x + 15)} V110" fill="none" ${pen(3.2)}/>`;
    }).join(""));
  }

  // ---------- 青蛙跳 ----------
  // go: how many jumps were made (1.5: halfway through the second one).
  function hop(step, high, now) {
    const n = step.pads;
    const w = 316 / n;
    const x = (k) => 160 + (k - (n + 1) / 2) * w;
    const y = high - 24;
    const go = now ? now.go || 0 : 0;
    const whole = Math.min(Math.abs(step.by), Math.floor(go + 0.0001));
    const way = Math.sign(step.by) * step.size;
    const at1 = step.from + whole * way;
    const part = Math.max(0, go - whole);
    const size = Math.min(62, w * 1.35);
    const tall = Math.min(46, 20 + w * step.size * 0.4);
    const arcs = Array.from({ length: whole }, (_, i) => {
      const [a, b] = [x(step.from + i * way), x(step.from + (i + 1) * way)];
      return `<path d="M${r1(a)} ${y - 15} Q${r1((a + b) / 2)} ${r1(y - 15 - tall * 1.9)} ${r1(b)} ${y - 15}" fill="none" stroke="#e0862a" stroke-width="3.6" stroke-dasharray="1 7" stroke-linecap="round"/>${badge(i + 1, (a + b) / 2, y - 24 - tall, 11)}`;
    }).join("");
    const pads = Array.from({ length: n }, (_, i) => {
      const it = now && now.ok && i + 1 === step.n;
      return `<ellipse cx="${r1(x(i + 1))}" cy="${y}" rx="${r1(w * 0.46)}" ry="${r1(Math.min(17, w * 0.42))}" fill="${it ? "#d9f2c8" : i + 1 === step.from ? START : FILL.green}" stroke="${it ? OK : i + 1 === step.from ? "#e0862a" : LINE}" stroke-width="${it || i + 1 === step.from ? 4 : 2.2}"/>${text(i + 1, x(i + 1), y, r1(Math.min(21, w * 0.56)), "#33502c")}`;
    }).join("");
    const fx = mix(x(at1), x(at1 + way), part);
    const fy = y - Math.min(10, w * 0.2) - tall * Math.sin(Math.PI * part);
    // Which way it goes, before it jumps.
    const lead = now ? "" : at(x(step.from) + Math.sign(step.by) * (size / 2 + 20), y - 38, ARROW(26), step.by < 0 ? "rotate(180)" : "");
    // The flag of where it begins stands behind it, higher than the frog.
    const mark = at(x(step.from), y - 10, flag(0.8, size * 0.85 - 10), step.by > 0 ? "scale(-1 1)" : "");
    return svg(320, high, pads + mark + arcs + lead + pic("frog", fx - size / 2, fy - size * 0.92, size));
  }

  // ---------- 球在哪裡 ----------
  // Round (0, 0), 100 wide; open: 0 to 1, the lid goes up.
  const BALL = `<circle r="17" fill="#fffdf8" ${pen(2.6)}/><path d="M-15 -8 Q0 3 15 -8 M-15 8 Q0 -3 15 8" fill="none" stroke="#e0626f" stroke-width="3.4"/>`;
  function gift({ color, size }, open, inside) {
    const s = size === 0 ? 0.62 : 1;
    const lid = (open || 0) * 34;
    return `<g transform="translate(0 ${r1((1 - s) * 38)}) scale(${s})">${lid ? `<rect x="-34" y="-12" width="68" height="16" fill="#6b5245"/>` : ""}${inside && lid ? at(0, -16, BALL, "scale(1.15)") : ""}<rect x="-36" y="-10" width="72" height="48" rx="4" fill="${FILL[color]}" ${pen(3)}/>${at(0, 0, `<rect x="-42" y="-26" width="84" height="18" rx="4" fill="${shade(FILL[color], 1.08)}" ${pen(3)}/>`, `translate(0 ${r1(-lid)}) rotate(${r1((open || 0) * 9)})`)}</g>`;
  }
  // out: which are crossed; open: 0 to 1, the right one is opened.
  function boxesScene(step, now) {
    const n = step.options.length;
    const cols = n > 3 ? 2 : n;
    const rows = Math.ceil(n / cols);
    const [w, h] = [312 / cols, 196 / rows];
    return svg(320, 205, step.options.map((one, i) => {
      const [x, y] = [160 + ((i % cols) - (cols - 1) / 2) * w, 5 + (Math.floor(i / cols) + 0.5) * h];
      const out = (now.out || []).includes(i);
      const it = String(i) === step.right;
      const s = rows > 1 ? 0.95 : Math.min(1.3, w / 96);
      return `<g${out ? ` opacity=".5"` : ""}>${at(x, y + (rows > 1 ? 12 : 18), gift(one, it ? now.open || 0 : 0, it), `scale(${r1(s * 100) / 100})`)}</g>${out ? cross(r1(x), r1(y + 14), 22) : ""}`;
    }).join(""));
  }
  const boxesBoard = () => svg(120, 60, at(38, 30, BALL, "scale(1.35)") + text("？", 88, 30, 40, "#d9921a"));

  // ---------- 哪一疊會倒 ----------
  const HEAP = ["red", "yellow", "blue", "green"];
  // Round (0, 0), on the ground at 44. fall: 0 to 1, what lies over the edge goes over it.
  function heap(x, fall, w, h) {
    const mid = (Math.max(...x) + Math.min(...x)) / 2;
    const one = (i) => `<rect x="${r1((x[i] - mid - 0.5) * w)}" y="${r1(44 - (i + 1) * h)}" width="${r1(w)}" height="${r1(h)}" rx="3" fill="${FILL[HEAP[i]]}" ${pen(2.8)}/>`;
    const over = start.overhang(x);
    const from = over.indexOf(Math.max(...over));
    const all = x.map((_, i) => i);
    if (!fall || !start.falls(x)) return all.map(one).join("");
    // It turns about the edge it lies on and comes to rest on the ground beside the others.
    const above = x.slice(from + 1);
    const way = Math.sign(above.reduce((sum, v) => sum + v, 0) / above.length - x[from]);
    const past = (list) => Math.max(0, ...list.map((v) => way * (v - x[from]) * w));
    const [ex, ey] = [(x[from] - mid + way / 2) * w, 44 - (from + 1) * h];
    const turn = Math.min(1, fall * 1.6);
    const drop = Math.max(0, (fall - 0.35) / 0.65);
    const across = way * drop * (past(x.slice(0, from)) + 5);
    // Each of them down to the ground.
    const down = (i) => drop * drop * ((from + 1) * h - way * (x[i] - x[from]) * w);
    return all.map((i) => (i <= from ? one(i) : `<g transform="translate(${r1(across)} ${r1(down(i))}) rotate(${r1(way * turn * 90)} ${r1(ex)} ${r1(ey)})">${one(i)}</g>`)).join("");
  }
  // Which way it goes: 1, -1, or 0 when it stands.
  function leaning(x) {
    if (!start.falls(x)) return 0;
    const over = start.overhang(x);
    const from = over.indexOf(Math.max(...over));
    const above = x.slice(from + 1);
    return Math.sign(above.reduce((sum, v) => sum + v, 0) / above.length - x[from]);
  }
  const ground = (half) => `<path d="M${-half} 45.5 H${half}" ${pen(3)}/>`;
  const pileCard = ({ x }) => heap(x, 0, 40, x.length > 3 ? 21 : 26) + ground(48);
  function toppleScene(step, now) {
    const n = step.options.length;
    const cols = n > 3 ? 2 : n;
    const rows = Math.ceil(n / cols);
    const [w, h] = [312 / cols, 198 / rows];
    return svg(320, 205, step.options.map((one, i) => {
      const it = now.ok && String(i) === step.right;
      const [x, y] = [160 + ((i % cols) - (cols - 1) / 2) * w, 3 + (Math.floor(i / cols) + 0.5) * h];
      const s = Math.min(1.15, (w - 10) / (n > 3 ? 140 : 114), (h - 8) / 96);
      return `${it ? `<rect x="${r1(x - w / 2 + 3)}" y="${r1(y - h / 2 + 2)}" width="${r1(w - 6)}" height="${r1(h - 4)}" rx="14" fill="#eef8f0" stroke="${OK}" stroke-width="4"/>` : ""}${at(x, y, at(-20 * leaning(one.x), 0, heap(one.x, now.fall || 0, 36, one.x.length > 3 ? 20 : 25)) + ground(n > 3 ? 68 : 56), `scale(${r1(s * 100) / 100})`)}`;
    }).join(""));
  }

  // ---------- 裝滿十顆 ----------
  const EGG = `<path d="M0 -19 C10 -19 15 -3 15 5 A15 14 0 0 1 -15 5 C-15 -3 -10 -19 0 -19 Z" fill="#fff6ea" ${pen(2.4)}/>`;
  const NEW_EGG = EGG.replace("#fff6ea", "#ffd9a0");
  // Five by two, 300 by 118 from (10, top). eggs: how many are in it; more: how many came after them.
  function eggBox(top, eggs, more) {
    return `<rect x="10" y="${top}" width="300" height="118" rx="18" fill="#e9d9bd" ${pen(3)}/>` + Array.from({ length: 10 }, (_, i) => {
      const [x, y] = [42 + (i % 5) * 59, top + 33 + Math.floor(i / 5) * 53];
      return `<ellipse cx="${x}" cy="${y + 4}" rx="22" ry="19" fill="#cdb68f"/>${i < eggs ? at(x, y, EGG) : i < eggs + more ? at(x, y, NEW_EGG) + badge(i - eggs + 1, x, y + 2, 11) : ""}`;
    }).join("");
  }
  function tenBoard(step) {
    if (!step.loose) return svg(320, 124, eggBox(3, step.have, 0));
    // The box is still empty, the eggs lie before it.
    const w = Math.min(38, 300 / step.have);
    return svg(320, 150, at(160, 50, eggBox(-59, 0, 0), "scale(.8) translate(-160 0)") + Array.from({ length: step.have }, (_, i) => at(160 + (i - (step.have - 1) / 2) * w, 126, EGG)).join(""));
  }
  const tenScene = (step, now) => svg(320, 205, eggBox(43, Math.min(step.have, now.had === undefined ? step.have : now.had), now.count || 0));

  // ---------- 密碼 ----------
  const SIGN = { star: ["star", "yellow"], moon: ["moon", "blue"], heart: ["heart", "red"], drop: ["drop", "green"] };
  const sign = (name, s) => `<g transform="scale(${s})">${shape(SIGN[name][0], FILL[SIGN[name][1]])}</g>`;
  const digit = (n, x, y, size, fill) => text(n, x, y, size, fill || "#b94570");
  const codeCard = ({ list }) => list.map((n, i) => digit(n, (i - 1) * 25, 0, 38)).join("");
  // lit: which sign is looked up; known: how many numbers of the lock are there.
  function codeTable(step, now) {
    const n = step.signs.length;
    const w = 316 / n;
    const lit = now && now.known ? step.lock[now.known - 1] : -1;
    return step.signs.map((name, i) => at(160 + (i - (n - 1) / 2) * w, 34, `<rect x="${r1(4 - w / 2)}" y="-30" width="${r1(w - 8)}" height="60" rx="13" fill="${i === lit ? "#ffe9a6" : "#fff6e2"}" stroke="${i === lit ? "#e0862a" : "#eadbc6"}" stroke-width="${i === lit ? 4 : 2}"/>${at(-w * 0.21, 0, sign(name, n > 3 ? 0.62 : 0.78))}${digit(step.digits[i], w * 0.23, 0, n > 3 ? 30 : 36)}`)).join("");
  }
  function codeBoard(step, now) {
    const high = now ? 205 : 146;
    return svg(320, high, codeTable(step, now) + `<rect x="40" y="${now ? 82 : 76}" width="240" height="${now ? 118 : 66}" rx="18" fill="#e7eef4" ${pen(3)}/>` + step.lock.map((one, i) => {
      const x = 160 + (i - 1) * 72;
      return `<g class="mt-nth">${at(x, 109 + (now ? 6 : 0), sign(step.signs[one], 0.95))}</g>` + (now ? (i < (now.known || 0) ? digit(step.digits[one], x, 170, 40) : `<rect x="${x - 19}" y="150" width="38" height="40" rx="8" fill="#fffdf8" stroke="#b9c6d0" stroke-width="2.4"/>`) : "");
    }).join(""));
  }

  // ---------- 轉過來的積木 ----------
  // The pile seen from above a corner, turned by so many quarters about its middle. Only the sides that
  // look this way are drawn, the farthest block first.
  // From a little lower than the other piles of the app: there a block may look as if it stood right on one behind it.
  const LOW = 0.38;
  // room: how high it may be; from every side it keeps one size.
  function spun(cells, quarters, room) {
    const a = (quarters * Math.PI) / 2;
    const mid = [0, 1].map((k) => Math.max(...cells.map((cell) => cell[k])) / 2 + 0.5);
    const top = Math.max(...cells.map((cell) => cell[2])) + 1;
    const size = room / (top + (mid[0] + mid[1]) * 2 * LOW);
    const turn = (x, y) => [(x - mid[0]) * Math.cos(a) - (y - mid[1]) * Math.sin(a), (x - mid[0]) * Math.sin(a) + (y - mid[1]) * Math.cos(a)];
    const has = new Set(cells.map(String));
    const flat = (x, y, z) => { const [u, v] = turn(x, y); return [(u - v) * size * 0.87, ((u + v) * LOW - (z - top / 2)) * size]; };
    const faces = [];
    cells.forEach(([x, y, z]) => {
      const [u, v] = turn(x + 0.5, y + 0.5);
      const deep = u + v + z * 1.01;
      const add = (points, bright, more) => faces.push({ deep: deep + more, inner: area(points.map((p) => flat(...p)), shade(FILL.yellow, bright), pen(2.4)) });
      if (!has.has(String([x, y, z + 1]))) add([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], 1.06, 0.3);
      [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([dx, dy]) => {
        if (has.has(String([x + dx, y + dy, z]))) return;
        const [p, q] = [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
        if (p + q <= 0.02) return;
        const e = dx ? [[x + (dx + 1) / 2, y], [x + (dx + 1) / 2, y + 1]] : [[x, y + (dy + 1) / 2], [x + 1, y + (dy + 1) / 2]];
        // The left side is lighter than the right one.
        add([[...e[0], z + 1], [...e[1], z + 1], [...e[1], z], [...e[0], z]], 0.86 - 0.12 * (p - q) * 0.7, 0.2);
      });
    });
    return faces.sort((one, two) => one.deep - two.deep).map((face) => face.inner).join("");
  }
  const spunCard = ({ cells }) => spun(cells, 0, 104);

  // ---------- all kinds ----------
  const CARDS = {
    hole: [100, 88, 46, holeCard], half: [104, 104, 52, halfCard], sizes: [288, 68, 34, (o) => sizesRow(o)], stage: [100, 100, 52, stage],
    jar: [100, 100, 50, jar], gift: [96, 84, 42, (o) => gift(o)], pile: [100, 96, 48, pileCard], code: [92, 46, 23, codeCard], spun: [130, 112, 56, spunCard],
  };
  const KINDS = base.KINDS.concat(Object.keys(CARDS));
  function spec(option) {
    if (!CARDS[option.k]) return base.spec(option);
    const [w, h, y, draw] = CARDS[option.k];
    if (option.k === "half") return option.side === "low" ? svg(108, 58, at(54, 29, draw(option))) : svg(58, 108, at(29, 54, draw(option)));
    return svg(w, h, at(w / 2, y, draw(option)));
  }
  function board(step) {
    switch (step.key) {
      case "hole": return svg(100, 74, at(50, 34, block(step.it, step.turn), "scale(1.15)"));
      case "rest": return restBoard(step);
      case "hide": return hidden(step, 150, {});
      case "fence": return fence(step);
      case "floor": return tower(step, 205);
      case "lack": return lack(step, null, 150);
      case "sizes": case "stage": case "water": case "topple": return "";
      case "basket": return basket(step, 126);
      case "hop": return hop(step, 118);
      case "boxes": return boxesBoard();
      case "ten": return tenBoard(step);
      case "code": return codeBoard(step);
      case "spin": return svg(170, 130, at(85, 65, spun(step.cells, 0, 122)));
      default: return base.board(step);
    }
  }
  function scene(step, show) {
    const now = show || {};
    switch (step.key) {
      case "hole": return holeScene(step, now);
      case "rest": return restScene(step, now);
      case "hide": return hidden(step, 205, now);
      case "fence": return fence(step, now);
      case "floor": return tower(step, 205, now);
      case "lack": return lack(step, now, 205);
      case "sizes": return sizesScene(step, now);
      case "stage": return stageScene(step, now);
      case "basket": return basket(step, 190, now);
      case "water": return waterScene(step, now);
      case "hop": return hop(step, 180, now);
      case "boxes": return boxesScene(step, now);
      case "topple": return toppleScene(step, now);
      case "ten": return tenScene(step, now);
      case "code": return codeBoard(step, now);
      case "spin": return svg(320, 205, at(160, 102, spun(step.cells, now.go || 0, 184)) + (now.ok ? `<rect x="50" y="4" width="220" height="197" rx="20" fill="none" stroke="${OK}" stroke-width="4"/>` : ""));
      default: return base.scene(step, now);
    }
  }
  function idea(key) {
    if (key === "hole") return svg(100, 88, at(50, 46, holeCard({ shape: "star" })));
    if (key === "rest") return svg(116, 104, cut("butterfly", HALVES.left, 2, 2, 1) + cut("butterfly", HALVES.right, 64, 2, 1));
    if (key === "hide") return svg(150, 120, cut("rabbit", [0, 0, 100, 45], 15, 0, 1.2) + crate(8, 53, 134, 62));
    if (key === "fence") return svg(110, 90, `<path d="M20 8 H90 Q102 8 102 20 V70 Q102 82 90 82 H20 Q8 82 8 70 V20 Q8 8 20 8 Z" fill="none" ${pen(6)}/>${pic("cat", 27, 18, 56)}`);
    if (key === "floor") return tower({ who: ["dog", "cat", "rabbit"], n: 1 }, 176);
    if (key === "lack") return svg(120, 110, pic("rabbit", 0, 0, 58) + pic("rabbit", 60, 0, 58) + pic("carrot", 8, 62, 44) + `<circle cx="90" cy="84" r="19" fill="none" stroke="#e0862a" stroke-width="3.4" stroke-dasharray="5 5"/>`);
    if (key === "sizes") return svg(130, 60, pic("bear", 2, 34, 24) + pic("bear", 32, 19, 39) + pic("bear", 74, 2, 56));
    if (key === "stage") return svg(210, 100, at(50, 52, apple(0)) + at(108, 52, ARROW(24)) + at(160, 52, apple(3)));
    if (key === "basket") return svg(210, 130, pic("apple", 22, 2, 62) + pic("banana", 74, 2, 62) + pic("grapes", 126, 2, 62) + at(105, 66, wicker));
    if (key === "water") return svg(150, 100, at(38, 50, jar({ wide: 0.7, high: 0.3 })) + at(112, 50, jar({ wide: 0.7, high: 0.85 })));
    if (key === "hop") return svg(150, 90, [0, 1, 2].map((i) => `<ellipse cx="${26 + i * 49}" cy="74" rx="22" ry="13" fill="${FILL.green}" ${pen(2.4)}/>`).join("") + `<path d="M34 50 Q75 -10 120 52" fill="none" stroke="#e0862a" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round"/>` + pic("frog", 2, 26, 48));
    if (key === "boxes") return svg(100, 120, at(50, 78, gift({ color: "red" }, 1, true)));
    if (key === "topple") return svg(120, 100, at(60, 50, heap([0, -0.1, 0.55], 0, 42, 27) + ground(52)));
    if (key === "ten") return svg(320, 124, eggBox(3, 7, 0));
    if (key === "code") return svg(120, 90, at(32, 26, sign("star", 0.8)) + digit(1, 84, 26, 38) + at(32, 68, sign("heart", 0.8)) + digit(2, 84, 68, 38));
    if (key === "spin") return svg(130, 112, at(65, 56, spun([[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1]], 0, 104)));
    return base.idea(key);
  }
  return Object.assign({}, base, { KINDS, spec, board, scene, idea, wallOf, startTools: { cut, crate, spun, shape, FORMS, WOOD, OK } });
});
