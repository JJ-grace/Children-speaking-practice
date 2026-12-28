(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-more-art.js") : root.BOBO.mathMoreArt, inNode ? require("./math-space.js") : root.BOBO.mathSpace, inNode ? require("./logic.js") : root.BOBO.logic);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathSpaceArt = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, space, logic) {
  // The pictures of js/math-space.js, made like those of js/math-life-art.js: spec, board, scene and idea.
  const { LINE, INK, GOLD, pen, r1, svg, pic, text, badge, cross, at } = base.kit;
  const FILL = Object.assign({ pink: "#f7a8b8" }, base.kit.FILL);
  const isRight = (step, i) => String(i) === step.right;
  const rightOf = (step) => step.options[Number(step.right)];
  const mix = (from, to, t) => from + (to - from) * t;
  const shade = (hex, by) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * by))).toString(16).padStart(2, "0")).join("")}`;
  const path = (points) => `M${points.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(" L")}`;
  const area = (points, fill, line) => `<path d="${path(points)} Z" fill="${fill}" ${line === undefined ? pen(2.4) : line}/>`;
  // An arrow to the right, round (0, 0).
  const ARROW = (long, color) => `<path d="M${-long / 2} 0 H${long / 2 - 2} M${long / 2 - 10} -9 L${long / 2} 0 L${long / 2 - 10} 9" fill="none" stroke="${color || "#e0862a"}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Two rows of cards at the right of a scene, or all over it: the ones that are out are crossed, the
  // right one is framed at the end.
  function cards(step, now, left, draw, scale) {
    const n = step.options.length;
    const cols = n > 2 ? 2 : n;
    const rows = Math.ceil(n / cols);
    const [w, h] = [(320 - left) / cols, 205 / rows];
    return step.options.map((option, i) => {
      const x = left + (i % cols) * w + w / 2;
      const y = Math.floor(i / cols) * h + h / 2;
      const out = (now.out || []).includes(i);
      const it = now.ok && isRight(step, i);
      return `<g${out ? " opacity=\".6\"" : ""}><rect x="${r1(x - w / 2 + 4)}" y="${r1(y - h / 2 + 3)}" width="${r1(w - 8)}" height="${r1(h - 6)}" rx="14" fill="${it ? "#eef8f0" : "#fffdf8"}" stroke="${it ? "#5fb584" : "#eadbc6"}" stroke-width="${it ? 4 : 2}"/>${at(x, y, draw(option, i), `scale(${scale})`)}</g>${out ? cross(r1(x + w / 2 - 17), r1(y - h / 2 + 17), 8) : ""}`;
    }).join("");
  }

  // ---------- 一模一樣 ----------
  // Round (0, 0), 100 high.
  const HEART = (x, y, r, fill) => `<path d="M${r1(x)} ${r1(y + r)} C${r1(x - r * 2)} ${r1(y - r * 0.4)} ${r1(x - r * 0.7)} ${r1(y - r * 1.5)} ${r1(x)} ${r1(y - r * 0.4)} C${r1(x + r * 0.7)} ${r1(y - r * 1.5)} ${r1(x + r * 2)} ${r1(y - r * 0.4)} ${r1(x)} ${r1(y + r)} Z" fill="${fill}" ${pen(1.8)}/>`;
  function bunny({ color, ear, bow, belly }, mark) {
    const fill = FILL[color];
    const ears = ear === "up"
      ? `<ellipse cx="-11" cy="-33" rx="7" ry="16" fill="${fill}" ${pen()}/><ellipse cx="11" cy="-33" rx="7" ry="16" fill="${fill}" ${pen()}/>`
      : `<ellipse cx="-24" cy="-12" rx="7" ry="16" transform="rotate(16 -24 -12)" fill="${fill}" ${pen()}/><ellipse cx="24" cy="-12" rx="7" ry="16" transform="rotate(-16 24 -12)" fill="${fill}" ${pen()}/>`;
    const face = `<ellipse cx="0" cy="-12" rx="21" ry="18" fill="${fill}" ${pen()}/><circle cx="-8" cy="-14" r="2.6" fill="${INK}"/><circle cx="8" cy="-14" r="2.6" fill="${INK}"/><path d="M-4 -6 Q0 -2 4 -6" fill="none" ${pen(2)}/>`;
    const spots = belly === "dots" ? [[-8, 24], [8, 24], [0, 34], [0, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#7b5a45"/>`).join("") : belly === "heart" ? HEART(0, 25, 8.5, "#e0626f") : "";
    const tie = bow === "none" ? "" : `<path d="M-15 2 L0 8 L-15 15 Z M15 2 L0 8 L15 15 Z" fill="${bow === "red" ? "#e0626f" : "#4f9ad0"}" ${pen(2)}/><circle cx="0" cy="8.4" r="3.6" fill="${bow === "red" ? "#e0626f" : "#4f9ad0"}" ${pen(1.8)}/>`;
    const spot = { ear: [0, ear === "up" ? -33 : -12, ear === "up" ? 24 : 36, 20], bow: [0, 8, 21, 12], belly: [0, 26, 20, 17] }[mark];
    return `<ellipse cx="0" cy="24" rx="20" ry="22" fill="${fill}" ${pen()}/><ellipse cx="0" cy="26" rx="13" ry="15" fill="#fff" opacity=".75"/>${spots}${ears}${face}${tie}${spot ? `<ellipse cx="${spot[0]}" cy="${spot[1]}" rx="${spot[2]}" ry="${spot[3]}" fill="none" stroke="#c9566f" stroke-width="3.4" stroke-dasharray="6 4"/>` : ""}`;
  }
  // out: the ones already looked at, with the place where they are not the same.
  const sameScene = (step, now) => svg(320, 205, at(58, 104, bunny(step.it), "scale(1.25)") + cards(step, now, 116, (option, i) => bunny(option, (now.out || []).includes(i) ? space.partOf(step, i) : ""), step.options.length > 2 ? 0.92 : 0.95));

  // ---------- 找影子 ----------
  const shadow = (name, x, y, size) => `<image href="img/shadow/${name}.webp" x="${r1(x)}" y="${r1(y)}" width="${r1(size)}" height="${r1(size)}"/>`;
  // go: 0 to 1, the animal comes to its shadow.
  const shadowScene = (step, now) => svg(320, 205, shadow(step.it, 130, 18, 170) + pic(step.it, mix(6, 130, now.go || 0), 18, 170));

  // ---------- 誰在最上面 ----------
  const paper = (color, more) => `<rect x="${-space.SHEET[0] / 2}" y="${-space.SHEET[1] / 2}" width="${space.SHEET[0]}" height="${space.SHEET[1]}" rx="5" fill="${FILL[color]}" ${pen(more ? 4 : 2.6)}/>`;
  // off: how many are taken away, from the top one down; up: how far the top one is lifted (0 to 1).
  function papers(step, now) {
    const n = step.sheets.length;
    return step.sheets.map(({ color, at: [x, y, turn] }, i) => {
      const gone = Math.max(0, Math.min(1, (now.off || 0) - (n - 1 - i)));
      const lift = i === n - 1 && !step.low ? now.up || 0 : 0;
      if (gone >= 1) return "";
      const it = now.ok && color === step.it;
      return `<g transform="translate(${r1(x + gone * 150)} ${r1(y - lift * 16 - gone * 30)}) rotate(${turn}) scale(${1 + lift * 0.08})"${gone ? ` opacity="${r1(1 - gone)}"` : ""}>${paper(color)}${it ? `<rect x="-51" y="-39" width="102" height="78" rx="9" fill="none" stroke="#5fb584" stroke-width="5"/>` : ""}</g>`;
    }).join("");
  }

  // ---------- 照鏡子 ----------
  const looker = ({ who, flip, down }) => `<g transform="scale(${flip ? -1 : 1} ${down ? -1 : 1})">${pic(who, -46, -46, 92)}</g>`;
  // The mirror stands where the animal looks, turned towards it. go: 0 to 1, its picture folds over into the glass.
  function mirror(step, now, w, h) {
    const side = space.LOOKERS[step.who][1] === "right" ? 1 : -1;
    const [mid, y] = [w / 2, h / 2];
    const [far, near] = [h * 0.36, h * 0.47];
    // The edge at the animal's side is farther away from the child, so it is shorter; the frame shows its side.
    const frame = (inset) => [[-46 + inset, -far + inset], [46 - inset, -near + inset], [46 - inset, near - inset], [-46 + inset, far - inset]];
    const face = area(frame(0), "#c98a5e", pen(2.6)) + area([[46, -near], [56, -near + 6], [56, near - 6], [46, near]], "#a86f47", pen(2.6)) + area(frame(8), "#dceefa", pen(1.6)) + `<path d="M-26 ${r1(-far + 34)} l18 -17 M-28 ${r1(-far + 52)} l36 -32" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
    const glass = at(mid + side * 74, y, face, `scale(${side} 1)`);
    const go = now ? now.go || 0 : -1;
    const wide = 1 - 2 * Math.max(0, go);
    return svg(w, h, `${glass}${at(mid - side * 62, y, pic(step.who, -52, -52, 104))}${go < 0 ? at(mid + side * 74, y, text("？", 0, 0, 46, "#d9921a")) : go > 0.02 ? `<g opacity="${go < 1 ? 0.75 : 1}">${at(mid + side * mix(-62, 74, go), y, pic(step.who, -39, -39, 78), `scale(${r1(wide * 100) / 100 || 0.01} 1)`)}</g>` : ""}`);
  }

  // ---------- 線連到誰 ----------
  const TIE = { red: "#d9584f", blue: "#4f9ad0", yellow: "#d9982a", green: "#5fa04e" };
  // go: 0 to 1, how far along the string that is asked about.
  function strings(step, now) {
    const n = step.colors.length;
    const x = (i) => space.stringX(i, n);
    const all = step.colors.map((color, i) => {
      const points = space.stringOf(x(i), x(step.to[i]), step.bends[i]);
      const it = i === step.at;
      const go = now && it ? now.go || 0 : 0;
      const far = points.slice(0, Math.max(2, Math.round(go * 40) + 1));
      return { it, line: `<path d="${path(points)}" fill="none" stroke="${LINE}" stroke-width="3" stroke-linecap="round"/>`,
        lit: go ? `<path d="${path(far)}" fill="none" stroke="${TIE[color]}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${at(far[far.length - 1][0], far[far.length - 1][1], `<circle r="7" fill="${GOLD}" ${pen(2)}/>`)}` : "" };
    });
    return svg(320, 205, all.map((one) => one.line).join("") + all.map((one) => one.lit).join("")
      + step.colors.map((color, i) => at(x(i), 22, `<path d="M0 19 L-4 25 H4 Z" fill="${FILL[color]}" ${pen(2)}/><ellipse rx="17" ry="20" fill="${FILL[color]}" ${pen(i === step.at && now ? 3.6 : 2.4)}/><path d="M-8 -6 Q-6 -12 0 -13" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".8"/>`)).join("")
      + step.who.map((who, i) => (now && now.ok && i === step.to[step.at] ? `<circle cx="${r1(x(i))}" cy="176" r="29" fill="#dff3e6" stroke="#5fb584" stroke-width="3.6"/>` : "") + pic(who, x(i) - 26, 150, 52)).join(""));
  }

  // ---------- 走迷宮 ----------
  const door = (color) => `<path d="M-13 17 V-6 A13 13 0 0 1 13 -6 V17 Z" fill="${FILL[color]}" ${pen(2.6)}/><circle cx="7" cy="4" r="2.4" fill="${INK}"/>`;
  // go: 0 to 1, how far the dog has come.
  function maze(step, now) {
    const { cols, rows, doors, links, home, path: way } = step.maze;
    const g = Math.min(300 / cols, 132 / rows);
    const [left, top] = [160 - (cols * g) / 2, 34];
    const linked = new Set(links.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]));
    let walls = "";
    for (let x = 0; x < cols; x += 1) {
      for (let y = 0; y < rows; y += 1) {
        const [X, Y] = [r1(left + x * g), r1(top + y * g)];
        if (x < cols - 1 && !linked.has(`${x},${y}|${x + 1},${y}`)) walls += `M${r1(left + (x + 1) * g)} ${Y} V${r1(top + (y + 1) * g)}`;
        if (y < rows - 1 && !linked.has(`${x},${y}|${x},${y + 1}`)) walls += `M${X} ${r1(top + (y + 1) * g)} H${r1(left + (x + 1) * g)}`;
        if (y === rows - 1 && !doors.includes(x)) walls += `M${X} ${r1(top + rows * g)} H${r1(left + (x + 1) * g)}`;
        if (y === 0 && x !== home[0]) walls += `M${X} ${top} H${r1(left + (x + 1) * g)}`;
      }
    }
    walls += `M${r1(left)} ${top} V${r1(top + rows * g)} M${r1(left + cols * g)} ${top} V${r1(top + rows * g)}`;
    const spot = ([x, y]) => [left + (x + 0.5) * g, top + (y + 0.5) * g];
    const points = [[spot(way[0])[0], top + rows * g + 16]].concat(way.map(spot), [[spot(home)[0], top - 4]]);
    const go = now ? now.go || 0 : 0;
    const far = go * (points.length - 1);
    const whole = Math.min(points.length - 2, Math.floor(far));
    const tip = [0, 1].map((k) => mix(points[whole][k], points[whole + 1][k], far - whole));
    const trail = points.slice(0, whole + 1).concat([tip]);
    const size = Math.min(g * 0.92, 32);
    const right = Number(step.right);
    return svg(320, 205, `<rect x="${r1(left)}" y="${top}" width="${r1(cols * g)}" height="${r1(rows * g)}" fill="#fff"/>${go ? `<path d="${path(trail)}" fill="none" stroke="#ffd978" stroke-width="${r1(g * 0.42)}" stroke-linecap="round" stroke-linejoin="round"/>` : ""}<path d="${walls}" fill="none" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>${pic("house", spot(home)[0] - 19, top - 36, 38)}`
      + doors.map((x, i) => at(spot([x, 0])[0], top + rows * g + 19, (now && now.ok && i === right ? `<circle r="22" cy="2" fill="#dff3e6" stroke="#5fb584" stroke-width="3.4"/>` : "") + door(step.colors[i]))).join("")
      + (go ? pic("dog", tip[0] - size / 2, tip[1] - size / 2, size) : now ? pic("dog", points[0][0] - 16, points[0][1] - 8, 32) : pic("dog", 2, 170, 36)));
  }

  // ---------- 從前面看 ----------
  const TOPS = ["#f6c453", "#f7a8a8", "#8fc3ea"];
  const DEG = Math.PI / 180;
  // The sides of the blocks that can be seen, the farthest first, round the middle of the floor of the pile. go: 0, as in
  // 數積木, to 1, turned until the side the bear looks at is seen straight on, each square of it `end` wide (js/math-show.js
  // front; TY, 2026-12-28: 「這種立體題的說明要有動畫」). The side it looks at is lit until it is alone; the others get
  // thinner lines, or these would be a thick edge at the end.
  function turnedFaces({ heights, side }, size, lit, go, end) {
    const t = go || 0;
    const left = side === "left";
    const [round, down] = [mix(45, left ? 0 : 90, t) * DEG, mix(30, 0, t) * DEG];
    const [wide, high] = [mix(size * Math.SQRT2, end || size, t), mix(size, end || size, t)];
    const [c, s, flat] = [Math.cos(round), Math.sin(round), Math.sin(down)];
    const [mx, my] = [heights.length / 2, heights[0].length / 2];
    const p = (x, y, z) => [((x - mx) * c - (y - my) * s) * wide, ((x - mx) * s + (y - my) * c) * flat * wide - z * high];
    const tall = (x, y) => (heights[x] && heights[x][y]) || 0;
    const seen = (mine, by) => shade(by, mine && lit ? mix(1.12, 1, t) : mix(mine ? (left ? 0.9 : 0.78) : left ? 0.78 : 0.9, mine ? 1 : 0.7, t));
    return logic.blocksOf(heights).flatMap(({ x, y, z }) => {
      const fill = TOPS[z % TOPS.length];
      const add = (hidden, name, corners, color, mine) => (hidden ? [] : [{ name, corners, points: corners.map((one) => p(...one)), fill: color, pen: mine && lit ? mix(3, 2.4, t) : mine ? mix(2, 2.4, t) : 2 * (1 - t ** 5) }]);
      return add(tall(x, y) > z + 1, "top", [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], fill)
        .concat(add(tall(x, y + 1) > z, "left", [[x, y + 1, z + 1], [x + 1, y + 1, z + 1], [x + 1, y + 1, z], [x, y + 1, z]], seen(left, fill), left),
          add(tall(x + 1, y) > z, "right", [[x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x + 1, y + 1, z], [x + 1, y, z]], seen(!left, fill), !left));
    });
  }
  // The pile as in 數積木, round the front corner of its floor.
  const blocks = (step, size, lit, go, end) => turnedFaces(step, size, lit, go, end).map((face) => area(face.points, face.fill, pen(face.pen))).join("");
  const cornerOf = ({ heights }, size) => [((heights[0].length - heights.length) / 2) * size, (-(heights.length + heights[0].length) / 4) * size];
  const pileAt = (step, size, lit) => at(...cornerOf(step, size), blocks(step, size, lit));
  // cols: how high each column is.
  function flat(cols, size) {
    const high = Math.max(...cols);
    return cols.map((h, i) => Array.from({ length: h }, (_, z) => `<rect x="${r1((i - cols.length / 2) * size)}" y="${r1((high / 2 - z - 1) * size)}" width="${size}" height="${size}" fill="${TOPS[z % TOPS.length]}" ${pen(2.4)}/>`).join("")).join("");
  }
  // The bear before its side, an arrow from it to the pile.
  function bearAt(side, far) {
    const way = side === "left" ? 1 : -1;
    return at(-way * far, 6, pic("bear", -29, -29, 58)) + at(-way * (far - 41), -13, ARROW(24), `rotate(${way > 0 ? -28 : -152})`);
  }
  function frontBoard(step) {
    const across = step.heights.length + step.heights[0].length;
    const high = Math.max(...step.heights.map((row) => Math.max(...row)));
    const size = Math.min(34, 146 / (across / 2 + high));
    return svg(320, 192, at(step.side === "left" ? 186 : 134, 154, pileAt(step, size) + bearAt(step.side, 108)));
  }
  // A square of what the bear sees, and where the lowest ones stand.
  const SEEN = { size: 31, floor: 130, pile: 88, card: 246 };
  // lit: the side it sees; go: 0 to 1, the pile turns that side to the child, and the bear goes along with it; ok: beside it
  // the card, which is the same.
  function frontScene(step, now) {
    const [nx, ny] = [step.heights.length, step.heights[0].length];
    const size = Math.min(27, 170 / (nx + ny));
    const left = step.side === "left";
    const x = Math.max(4 + ny * size, Math.min(left ? 118 : 88, 184 - nx * size));
    const go = now.go || 0;
    const [cx, cy] = cornerOf(step, size);
    const way = left ? -1 : 1;
    const cols = rightOf(step).cols;
    return svg(320, 205, at(mix(x + cx, SEEN.pile, go), mix(150 + cy, SEEN.floor, go), blocks(step, size, now.lit, go, SEEN.size))
      + at(mix(x + way * 62, SEEN.pile, go), mix(165, 180, go), pic("bear", -23, -23, 46)) + at(mix(x + way * 30, SEEN.pile, go), mix(150, 145, go), ARROW(24), `rotate(${r1(mix(left ? -28 : -152, -90, go))}) scale(.8)`)
      + (now.ok ? `<rect x="${SEEN.card - 62}" y="22" width="124" height="122" rx="14" fill="#eef8f0" stroke="#5fb584" stroke-width="4"/>${at(SEEN.card, SEEN.floor - (Math.max(...cols) * SEEN.size) / 2, flat(cols, SEEN.size))}` : ""));
  }

  // ---------- 杯子歪了 ----------
  const GLASS = { cup: [[-24, -24], [24, -24], [18, 28], [-18, 28]], tall: [[-17, -31], [17, -31], [17, 31], [-17, 31]] };
  const turnBy = (points, deg) => { const a = (deg * Math.PI) / 180; return points.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]); };
  const sizeOf = (points) => Math.abs(points.reduce((sum, [x, y], i) => { const [a, b] = points[(i + 1) % points.length]; return sum + x * b - a * y; }, 0)) / 2;
  // What is below y = level.
  function below(points, level) {
    return points.flatMap((p, i) => {
      const q = points[(i + 1) % points.length];
      const cut = (p[1] - level) * (q[1] - level) < 0 ? [[p[0] + ((q[0] - p[0]) * (level - p[1])) / (q[1] - p[1]), level]] : [];
      return (p[1] >= level ? [p] : []).concat(cut);
    });
  }
  // The glass leaning, the water in it lying at a slope: always as much of it.
  function glass({ glass: kind, lean, slope }) {
    const walls = turnBy(GLASS[kind], lean);
    const inside = turnBy(walls, -slope);
    const much = sizeOf(GLASS[kind]) * 0.52;
    let [lo, hi] = [-60, 60];
    for (let i = 0; i < 30; i += 1) { const mid = (lo + hi) / 2; if (sizeOf(below(inside, mid)) > much) lo = mid; else hi = mid; }
    const water = turnBy(below(inside, lo), slope);
    return `${area(walls, "#fff", "")}${area(water, "#8fc3ea", `stroke="#5d9dcc" stroke-width="1.6"`)}<path d="${path([walls[0], walls[3], walls[2], walls[1]])}" fill="none" ${pen(4)}/>`;
  }
  const cupBoard = (step) => svg(300, 130, at(84, 66, glass({ glass: step.glass, lean: 0, slope: 0 }), "scale(1.5)") + at(148, 66, ARROW(28)) + at(222, 66, area(turnBy(GLASS[step.glass], step.lean), "#fff", "") + `<path d="${path([0, 3, 2, 1].map((i) => turnBy(GLASS[step.glass], step.lean)[i]))}" fill="none" ${pen(4)}/>` + text("？", 0, 0, 24, "#d9921a"), "scale(1.5)"));
  // go: 0 to 1, the glass leans over while its water stays level.
  const cupScene = (step, now) => svg(320, 205, at(160, 100, glass({ glass: step.glass, lean: step.lean * (now.go || 0), slope: 0 }) + (now.ok ? `<path d="M-46 ${0} H-34 M34 0 H46" stroke="#5fb584" stroke-width="3" stroke-linecap="round"/>` : ""), "scale(2.4)"));

  // ---------- 變變機器 ----------
  const STAR = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 9.5 : 20; const a = (Math.PI * i) / 5; return [r * Math.sin(a), -r * Math.cos(a)]; });
  const FORM = {
    circle: (fill) => `<circle r="17" fill="${fill}" ${pen(2.4)}/>`,
    square: (fill) => `<rect x="-16" y="-16" width="32" height="32" rx="2" fill="${fill}" ${pen(2.4)}/>`,
    triangle: (fill) => area([[0, -17], [18, 14], [-18, 14]], fill),
    star: (fill) => area(STAR, fill),
    heart: (fill) => HEART(0, 1, 15, fill),
  };
  const SIZE = [0.6, 1, 1.5];
  const thing = ({ shape, color, size, twice }) => (twice ? at(-18, 0, FORM[shape](FILL[color]), "scale(.86)") + at(18, 0, FORM[shape](FILL[color]), "scale(.86)") : at(0, 0, FORM[shape](FILL[color]), `scale(${SIZE[size]})`));
  const machine = `<rect x="-42" y="-27" width="84" height="54" rx="13" fill="#c9d6de" ${pen(3)}/><rect x="-50" y="-13" width="12" height="26" rx="4" fill="#8ea3b0" ${pen(2.4)}/><rect x="38" y="-13" width="12" height="26" rx="4" fill="#8ea3b0" ${pen(2.4)}/><circle cx="-18" cy="-9" r="6" fill="#f6c453" ${pen(2)}/><circle cx="0" cy="-9" r="6" fill="#f47a7a" ${pen(2)}/><circle cx="18" cy="-9" r="6" fill="#a0d58c" ${pen(2)}/><path d="M-22 11 H22" ${pen(4)}/>`;
  // go, go2: 0 to 1, the first and the next one on their way through.
  function machineRow(step, y, it, go, ask) {
    const after = space.changed(it, step.size, step.color);
    const through = go === undefined ? "" : go <= 0 ? "" : go < 0.5 ? at(mix(48, 160, go * 2), y, thing(it)) : at(mix(160, 268, go * 2 - 1), y, thing(after));
    const done = go === undefined || go >= 1;
    return `${go === undefined || go <= 0 || go >= 1 ? at(44, y, thing(it)) : ""}${at(91, y, ARROW(20))}${go > 0 && go < 1 ? through : ""}${at(160, y, machine)}${at(222, y, ARROW(18))}${ask ? at(274, y, text("？", 0, 0, 44, "#d9921a")) : done ? at(274, y, thing(after)) : ""}`;
  }
  const changeBoard = (step) => svg(320, 150, machineRow(step, 38, step.first) + `<path d="M12 75 H308" stroke="#eadbc6" stroke-width="2.4" stroke-dasharray="2 7" stroke-linecap="round"/>` + machineRow(step, 112, step.next, undefined, true));
  const changeScene = (step, now) => svg(320, 205, machineRow(step, 54, step.first, now.go || 0) + `<path d="M12 102 H308" stroke="#eadbc6" stroke-width="2.4" stroke-dasharray="2 7" stroke-linecap="round"/>` + (now.ok ? `<rect x="230" y="110" width="88" height="86" rx="16" fill="#eef8f0" stroke="#5fb584" stroke-width="4"/>` : "") + machineRow(step, 152, step.next, now.go2 || 0));

  // ---------- 什麼配什麼 ----------
  // An empty house for a dog, round (0, 0), 100 wide.
  const kennel = `<path d="M-32 -6 V38 H32 V-6 Z" fill="#e8b27a" ${pen(3)}/><path d="M-32 8 H32 M-32 23 H32" stroke="#cf9355" stroke-width="2.4"/><path d="M-15 38 V14 A15 15 0 0 1 15 14 V38 Z" fill="#5b4a3f" ${pen(3)}/><path d="M0 -40 L42 -3 L36 5 L0 -26 L-36 5 L-42 -3 Z" fill="#e0626f" ${pen(3)}/><path d="M-7 -13 H7" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="-8" cy="-15" r="3" fill="#fff"/><circle cx="-8" cy="-11" r="3" fill="#fff"/><circle cx="8" cy="-15" r="3" fill="#fff"/><circle cx="8" cy="-11" r="3" fill="#fff"/>`;
  const one = (name, x, y, size) => (name === "kennel" ? at(x, y, kennel, `scale(${size / 100})`) : pic(name, x - size / 2, y - size / 2, size));
  function matchRow(step, y, k, ask, size) {
    const row = space.MATCHES[step.at];
    return `${one(row[k], 74, y, size)}${at(160, y, ARROW(44))}${ask ? at(246, y, text("？", 0, 0, 46, "#d9921a")) : one(row[k + 1], 246, y, size)}`;
  }
  const matchBoard = (step) => svg(320, 156, matchRow(step, 39, 0, false, 74) + `<path d="M12 78 H308" stroke="#eadbc6" stroke-width="2.4" stroke-dasharray="2 7" stroke-linecap="round"/>` + matchRow(step, 117, 2, true, 74));
  // up: how many rows are complete.
  const matchScene = (step, now) => svg(320, 205, (now.ok ? `<rect x="194" y="106" width="106" height="96" rx="16" fill="#eef8f0" stroke="#5fb584" stroke-width="4"/>` : "") + matchRow(step, 52, 0, (now.up || 0) < 1, 88) + matchRow(step, 154, 2, (now.up || 0) < 2, 88));

  // ---------- 摺盒子 ----------
  const cube = (s, fill) => area([[0, -s], [s, -s / 2], [0, 0], [-s, -s / 2]], shade(fill, 1.1), pen(3)) + area([[-s, -s / 2], [0, 0], [0, s * 1.1], [-s, s * 0.6]], fill, pen(3)) + area([[s, -s / 2], [0, 0], [0, s * 1.1], [s, s * 0.6]], shade(fill, 0.84), pen(3));
  const PAPER = "#f6c453";
  function net({ cells }, size) {
    const [w, h] = [0, 1].map((k) => Math.max(...cells.map((cell) => cell[k])) + 1);
    const s = size || Math.min(18, 88 / Math.max(w, h));
    return cells.map(([x, y]) => `<rect x="${r1((x - w / 2) * s)}" y="${r1((y - h / 2) * s)}" width="${r1(s)}" height="${r1(s)}" fill="${PAPER}" ${pen(2)}/>`).join("");
  }
  // t: 0 flat on the table, 1 a box. Every square is a face turned about the edge it hangs on; the one in
  // the middle stays where it is.
  function folded(cells, t) {
    const has = new Set(cells.map(String));
    const near = ([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter((cell) => has.has(String(cell)));
    const [w, h] = [0, 1].map((k) => Math.max(...cells.map((cell) => cell[k])) / 2);
    const start = cells.slice().sort((a, b) => near(b).length - near(a).length || Math.hypot(a[0] - w, a[1] - h) - Math.hypot(b[0] - w, b[1] - h))[0];
    const faces = [];
    const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const add = (...list) => list.reduce((a, b) => a.map((v, k) => v + b[k]));
    const by = (a, k) => a.map((v) => v * k);
    const angle = (t * Math.PI) / 2;
    // A face: its middle, and the ways along its sides (right, down) in space.
    const todo = [{ cell: start, mid: [start[0] - w, start[1] - h, 0], u: [1, 0, 0], v: [0, 1, 0] }];
    const seen = new Set([String(start)]);
    while (todo.length) {
      const face = todo.shift();
      faces.push(face);
      near(face.cell).forEach((cell) => {
        if (seen.has(String(cell))) return;
        seen.add(String(cell));
        const [dx, dy] = [cell[0] - face.cell[0], cell[1] - face.cell[1]];
        const out = add(by(face.u, dx), by(face.v, dy));
        const up = cross3(face.u, face.v);
        const turned = add(by(out, Math.cos(angle)), by(up, Math.sin(angle)));
        todo.push({ cell, mid: add(face.mid, by(out, 0.5), by(turned, 0.5)), u: dx ? by(turned, dx) : face.u, v: dy ? by(turned, dy) : face.v });
      });
    }
    return faces;
  }
  function foldScene(step, now) {
    const { cells } = rightOf(step);
    const t = now.fold || 0;
    const faces = folded(cells, t);
    const s = 34;
    // Seen from above a corner; looking straight down while it is still flat.
    const tip = (Math.PI / 180) * mix(8, 56, t);
    const spin = (Math.PI / 180) * mix(0, 38, t);
    const view = ([x, y, z]) => {
      const [a, b] = [x * Math.cos(spin) - y * Math.sin(spin), x * Math.sin(spin) + y * Math.cos(spin)];
      return [a, b * Math.cos(tip) - z * Math.sin(tip), b * Math.sin(tip) + z * Math.cos(tip)];
    };
    const drawn = faces.map(({ mid, u, v }) => {
      const corner = (a, b) => view(mid.map((m, k) => m + u[k] * a + v[k] * b));
      const points = [corner(-0.5, -0.5), corner(0.5, -0.5), corner(0.5, 0.5), corner(-0.5, 0.5)];
      const [a, b] = [[points[1][0] - points[0][0], points[1][1] - points[0][1]], [points[3][0] - points[0][0], points[3][1] - points[0][1]]];
      return { points, deep: points.reduce((sum, p) => sum + p[2], 0) / 4, bright: Math.abs(a[0] * b[1] - a[1] * b[0]) };
    }).sort((a, b) => a.deep - b.deep);
    const all = drawn.flatMap((face) => face.points);
    const mid = [0, 1].map((k) => (Math.min(...all.map((p) => p[k])) + Math.max(...all.map((p) => p[k]))) / 2);
    const big = mix(1, 2.1, t);
    return svg(320, 205, at(160, 102, drawn.map(({ points, bright }) => area(points.map(([x, y]) => [(x - mid[0]) * s * big, (y - mid[1]) * s * big]), shade(PAPER, 0.74 + 0.32 * Math.min(1, bright)), pen(3))).join("")));
  }

  // ---------- 齒輪 ----------
  function gear(r, teeth, color, turn) {
    const points = [];
    for (let k = 0; k < teeth; k += 1) {
      [[-0.32, 0.8], [-0.2, 1], [0.2, 1], [0.32, 0.8]].forEach(([a, far]) => { const by = ((k + a) / teeth) * Math.PI * 2 + (turn || 0); points.push([r * far * Math.cos(by), r * far * Math.sin(by)]); });
    }
    return `${area(points, FILL[color], pen(2.4))}<circle r="${r1(r * 0.2)}" fill="#fffdf8" ${pen(2.4)}/><circle cx="${r1(r * 0.5 * Math.cos(turn || 0))}" cy="${r1(r * 0.5 * Math.sin(turn || 0))}" r="${r1(r * 0.09)}" fill="${LINE}"/>`;
  }
  // Round a wheel, on its upper side; way: 1 as a clock.
  function curl(r, way, color, wide, span) {
    const points = Array.from({ length: 21 }, (_, i) => { const a = ((-90 + (span || 110) * ((way > 0 ? i / 20 : 1 - i / 20) - 0.5)) * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a)]; });
    const [end, near] = [points[20], points[17]];
    const to = Math.atan2(end[1] - near[1], end[0] - near[0]);
    const tip = [2.5, -2.5].map((by) => [end[0] + r * 0.36 * Math.cos(to + by), end[1] + r * 0.36 * Math.sin(to + by)]);
    return `<path d="${path(points)} M${r1(tip[0][0])} ${r1(tip[0][1])} L${r1(end[0])} ${r1(end[1])} L${r1(tip[1][0])} ${r1(tip[1][1])}" fill="none" stroke="${color || "#e0862a"}" stroke-width="${wide || 5}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const TEETH = 10;
  // turn: how far the first wheel has gone; known: how many of the arrows of the others are shown.
  function wheels(step, now, high) {
    const list = step.three ? ["red", "blue", "yellow"] : ["red", "blue"];
    const r = step.three ? 47 : 52;
    const apart = r * 1.82;
    const turn = now ? now.turn || 0 : 0;
    return svg(320, high, list.map((color, i) => {
      const way = step.way * (i % 2 ? -1 : 1);
      const x = 160 + (i - (list.length - 1) / 2) * apart;
      const known = i === 0 || (now && (now.known || 0) >= i);
      // The teeth of the second one stand in the gaps of the first.
      return at(x, high - r - 8, gear(r, TEETH, color, way * turn + (i % 2 ? Math.PI / TEETH : 0)) + (known ? curl(r + 13, way, i ? "#3f9c74" : "#e0862a", 6, 74) : text("？", 0, -r - 14, 26, "#d9921a")));
    }).join(""));
  }
  // The card: the wheels that are asked about, each with the way it would turn.
  const turns = ({ ways }) => ways.map((way, i) => at((i - (ways.length - 1) / 2) * 56, 12, `${gear(17, 8, i ? "yellow" : "blue", 0.2)}${curl(26, way, "#4a3a2e", 4.6)}`, ways.length > 1 ? "" : "scale(1.3)")).join("");

  // ---------- 換一換 ----------
  const sweets = (n, x, y, size, wide) => Array.from({ length: n }, (_, i) => pic("candy", x + (i - (n - 1) / 2) * wide - size / 2, y - size / 2, size)).join("");
  const both = `<path d="M-18 0 H18 M-10 -8 L-20 0 L-10 8 M10 -8 L20 0 L10 8" fill="none" stroke="#e0862a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const swapBoard = (step) => svg(320, 142, `<rect x="2" y="2" width="316" height="64" rx="14" fill="#fff6e2" stroke="#eadbc6" stroke-width="2"/>${pic("apple", 34, 10, 48)}${at(118, 34, both)}${sweets(step.by, 226, 34, step.by > 3 ? 42 : 48, step.by > 4 ? 33 : step.by > 3 ? 38 : 48)}`
    + `<rect x="2" y="76" width="316" height="64" rx="14" fill="#fffdf8" stroke="#eadbc6" stroke-width="2"/>${Array.from({ length: step.apples }, (_, i) => pic("apple", 10 + i * 41, 86, 44)).join("")}${at(step.apples > 3 ? 204 : 190, 108, both)}${text("？", 266, 108, 40, "#d9921a")}`);
  // count: how many of the apples have been changed.
  function swapScene(step, now) {
    const high = 205 / step.apples;
    const size = Math.min(50, high - 6);
    return svg(320, 205, Array.from({ length: step.apples }, (_, i) => {
      const y = i * high + high / 2;
      const done = i < (now.count || 0);
      return `${pic("apple", 16, y - size / 2, size)}${at(100, y, both, `scale(${size > 40 ? 1 : 0.8})`)}${done ? sweets(step.by, 200, y, Math.min(size, 170 / step.by), Math.min(size, 164 / step.by) * 0.92) + badge((i + 1) * step.by, 300, y, 14) : ""}`;
    }).join(""));
  }

  // ---------- all kinds ----------
  const CARDS = {
    bunny: [104, 104, 54, (o) => bunny(o)], leaf: [124, 92, 48, (o) => paper(o.color)], looker: [100, 100, 50, looker], door: [60, 56, 27, (o) => at(0, 0, door(o.color), "scale(1.35)")],
    front: [104, 104, 52, (o) => flat(o.cols, 32)], cup: [84, 80, 40, glass], thing: [88, 62, 31, thing], kennel: [100, 90, 46, () => kennel], net: [100, 100, 50, (o) => net(o)], turns: [118, 56, 19, turns],
  };
  const KINDS = base.KINDS.concat(Object.keys(CARDS));
  function spec(option) {
    if (!CARDS[option.k]) return base.spec(option);
    const [w, h, y, draw] = CARDS[option.k];
    return svg(w, h, at(w / 2, y, draw(option)));
  }
  function board(step) {
    switch (step.key) {
      case "same": return svg(110, 104, at(55, 54, bunny(step.it)));
      case "shadow": return svg(100, 100, shadow(step.it, 0, 0, 100));
      case "top": return svg(200, 124, at(100, 62, papers(step, {})));
      case "mirror": return mirror(step, null, 280, 130);
      case "string": return strings(step);
      case "maze": return maze(step);
      case "front": return frontBoard(step);
      case "cup": return cupBoard(step);
      case "change": return changeBoard(step);
      case "pair": return matchBoard(step);
      case "net": return svg(100, 90, at(50, 40, cube(36, PAPER)));
      case "gear": return wheels(step, null, 136);
      case "swap": return swapBoard(step);
      default: return base.board(step);
    }
  }
  function scene(step, show) {
    const now = show || {};
    switch (step.key) {
      case "same": return sameScene(step, now);
      case "shadow": return shadowScene(step, now);
      case "top": return svg(320, 205, at(160, 106, papers(step, now), "scale(1.3)"));
      case "mirror": return mirror(step, now, 300, 190);
      case "string": return strings(step, now);
      case "maze": return maze(step, now);
      case "front": return frontScene(step, now);
      case "cup": return cupScene(step, now);
      case "change": return changeScene(step, now);
      case "pair": return matchScene(step, now);
      case "net": return foldScene(step, now);
      case "gear": return wheels(step, now, 205);
      case "swap": return swapScene(step, now);
      default: return base.scene(step, now);
    }
  }
  function idea(key) {
    if (key === "same") return svg(150, 100, at(40, 54, bunny({ color: "yellow", ear: "up", bow: "red", belly: "plain" }), "scale(.9)") + at(110, 54, bunny({ color: "yellow", ear: "up", bow: "red", belly: "plain" }), "scale(.9)"));
    if (key === "shadow") return svg(170, 90, pic("rabbit", 0, 2, 86) + shadow("rabbit", 84, 2, 86));
    if (key === "top") return svg(160, 110, at(66, 48, paper("blue"), "rotate(-8)") + at(98, 62, paper("red"), "rotate(7)"));
    if (key === "mirror") return mirror({ who: "duck" }, { go: 1 }, 280, 130);
    if (key === "string") return svg(110, 100, `<path d="M26 34 C26 72 84 40 84 74 M84 34 C84 72 26 40 26 74" fill="none" ${pen(3)}/>${[["red", 26], ["blue", 84]].map(([color, x]) => `<ellipse cx="${x}" cy="20" rx="14" ry="16" fill="${FILL[color]}" ${pen()}/>`).join("")}${pic("cat", 10, 68, 32)}${pic("dog", 68, 68, 32)}`);
    if (key === "maze") return svg(90, 90, `<path d="M8 8 H36 M54 8 H82 V82 H54 M36 82 H8 V8 M26 26 V64 H46 M64 82 V46 H44 M44 26 H64" fill="none" ${pen(5)}/>`);
    if (key === "front") return svg(150, 110, at(92, 92, pileAt({ heights: [[2, 1], [1, 1]], side: "left" }, 26)) + pic("bear", 2, 56, 46));
    if (key === "cup") return svg(100, 88, at(50, 44, glass({ glass: "cup", lean: 28, slope: 0 })));
    if (key === "change") return svg(108, 66, at(54, 33, machine));
    if (key === "pair") return svg(170, 80, pic("hand", 0, 4, 70) + at(86, 40, ARROW(24)) + pic("gloves", 100, 4, 70));
    if (key === "net") return svg(100, 90, at(50, 40, cube(36, PAPER)));
    if (key === "gear") return svg(130, 76, at(38, 38, gear(34, TEETH, "red")) + at(97, 38, gear(31, TEETH, "blue", Math.PI / TEETH)));
    if (key === "swap") return svg(170, 60, pic("apple", 0, 6, 48) + at(74, 30, both) + pic("candy", 98, 12, 36) + pic("candy", 132, 12, 36));
    return base.idea(key);
  }
  // For js/math-start-art.js.
  const tools = { FILL, isRight, rightOf, mix, shade, path, area, ARROW, HEART, STAR };
  return Object.assign({}, base, { KINDS, spec, board, scene, idea, folded, turnedFaces, SEEN, tools });
});
