(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-wide.js") : root.BOBO.mathWide, inNode ? require("./logic.js") : root.BOBO.logic);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathHands = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, logic) {
  // js/math-wide.js with the kinds of its sketches in which something is done by hand (TY, 2026-12-28: 「不要49」):
  //   link    連連看: from dot to dot, back to 1; 困難: the same dots in another order
  //   cave    過山洞: high enough and wide enough; 困難: also which one it cannot go through
  //   twos    兩個一組: which plate has one left; 困難: up to 13, also which one has none left
  //   grab    摸球: which jar gives a red one for sure, or never; 困難: which one most easily
  //   measure 量一量: as long as how many blocks; 困難: it does not begin at the first one
  //   build   哪一組拼得成: pieces of the size of the finished shape   困難
  //   snip    剪繩子: into how many it is cut                         困難
  // They take their turn together with those of js/math-wide.js (WIDE_KEYS). js/math-hands-art.js draws them.
  const { choose } = logic;
  const { zh, pickOne, cardsOf } = base;
  const zhOf = (n) => (n === 2 ? "兩" : zh(n));
  const IDEAS = [
    { key: "link", name: "連連看", deck: "hands" },
    { key: "cave", name: "過山洞", deck: "hands" },
    { key: "twos", name: "兩個一組", deck: "wide", from: 2 },
    { key: "grab", name: "摸球", deck: "wide", from: 2 },
    { key: "measure", name: "量一量", deck: "wide", from: 2 },
    { key: "build", name: "拼得成", deck: "wide", from: 3 },
    { key: "snip", name: "剪繩子", deck: "wide", from: 3 },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);
  const { lookAgain, countAgain } = base.LINES;
  const LINES = {
    doneHands: "你好棒，連連看和過山洞的題目做完了！",
    linkIs: "照著數字的順序連，才會一樣。",
    fits: "這個山洞夠高，也夠寬。",
    low: "這個山洞太矮了。",
    narrow: "這個山洞太窄了。",
    oneLeft: "這一盤會剩一個。",
    noneLeft: "這一盤剛好分完。",
    alike: "每一罐都是八顆，",
    buildIs: "每一塊都有地方放，剛剛好。",
  };
  const TINTS = Object.keys(base.COLOR_NAMES);
  const tint = (color) => base.COLOR_NAMES[color];

  // ---------- 連連看 ----------
  // In a field of 100 by 100, in the order in which the line goes round.
  const OUTLINES = {
    triangle: [[50, 6], [94, 90], [6, 90]],
    square: [[10, 10], [90, 10], [90, 90], [10, 90]],
    kite: [[50, 2], [88, 36], [50, 98], [12, 36]],
    house: [[50, 4], [92, 40], [92, 94], [8, 94], [8, 40]],
    boat: [[6, 62], [46, 62], [46, 6], [94, 62], [76, 94], [24, 94]],
    fish: [[96, 50], [62, 16], [30, 36], [4, 14], [4, 86], [30, 64], [62, 84]],
    arrow: [[96, 50], [54, 8], [54, 32], [6, 32], [6, 68], [54, 68], [54, 92]],
    crown: [[8, 16], [30, 50], [50, 8], [70, 50], [92, 16], [92, 90], [8, 90]],
    star: [[50, 3], [61, 36], [97, 36], [68, 57], [79, 92], [50, 71], [21, 92], [32, 57], [3, 36], [39, 36]],
  };
  // The same dots, joined in other orders that look nothing alike.
  const DOTS = {
    five: [[[50, 4], [96, 42], [82, 96], [18, 96], [4, 42]], ["01234", "02413", "03214", "01324", "01243"]],
    six: [[[4, 24], [50, 4], [96, 24], [96, 76], [50, 96], [4, 76]], ["012345", "032415", "021354", "012453"]],
    glass: [[[8, 8], [92, 8], [66, 50], [92, 92], [8, 92], [34, 50]], ["012345", "025314", "015342", "013254", "043125"]],
    seven: [[[50, 4], [96, 36], [74, 50], [84, 96], [16, 96], [26, 50], [4, 36]], ["0123456", "0246135", "0134652", "0125346", "0132546"]],
    eight: [[[30, 4], [70, 4], [96, 34], [96, 70], [68, 96], [32, 96], [4, 70], [4, 34]], ["01234567", "01735462", "03214765", "01634527"]],
  };
  const LINK_OF = { 1: ["triangle", "square", "kite", "house"], 2: ["house", "boat", "fish", "arrow", "crown", "star"] };
  const wayOf = (name, order) => Array.from(order).map((i) => DOTS[name][0][Number(i)]);
  const OUTLINE_NAMES = { triangle: "三角形", square: "正方形", kite: "風箏", house: "房子", boat: "小船", fish: "魚", arrow: "箭頭", crown: "皇冠", star: "星星" };
  const linkLine = (name) => `連起來是${OUTLINE_NAMES[name]}。`;
  const linkAsk = (n) => `從一連到${zh(n)}，再連回一，會變成哪一個？`;
  function makeLink(m, level, teach) {
    const hard = level.id === 3 && !teach;
    // Counted from any corner, one way round or the other.
    const from = (points) => {
      const at = teach ? 0 : m.int(0, points.length - 1);
      const round = points.slice(at).concat(points.slice(0, at));
      return !teach && m.rand() < 0.5 ? round.reverse() : round;
    };
    const card = (points) => ({ k: "outline", points });
    const rows = teach ? ["triangle"] : hard ? Object.keys(DOTS) : LINK_OF[level.id];
    const { row, name } = teach ? { row: "triangle", name: "link:triangle" } : pickOne(m, rows, (one) => `link:${one}`);
    if (DOTS[row]) {
      const [it, ...others] = m.shuffle(DOTS[row][1]).map((order) => wayOf(row, order));
      return choose(m, { type: "link", key: "link", points: from(it), note: name }, card(it), others.slice(0, level.cards - 1).map(card));
    }
    const others = m.shuffle(LINK_OF[teach ? 1 : level.id].filter((one) => one !== row)).slice(0, (teach ? 2 : level.cards) - 1);
    return choose(m, { type: "link", key: "link", points: from(OUTLINES[row]), form: row, note: name }, card(OUTLINES[row]), others.map((one) => card(OUTLINES[one])));
  }

  // ---------- 過山洞 ----------
  // From the front, [wide, high]; the caves are drawn to the same scale (css .mt-options-cave).
  const CAVE_RIDES = { bus: ["公車", 34, 52], car: ["車子", 44, 34], truck: ["卡車", 46, 50], train: ["火車", 38, 46] };
  const RIDE_NAMES = Object.keys(CAVE_RIDES);
  const caveAsk = (ride, not) => `哪一個山洞，${CAVE_RIDES[ride][0]}過${not ? "不" : "得"}去？`;
  // What goes through has room all round; what does not is a good deal too low or too narrow.
  const ROOM = [8, 8];
  const TIGHT = { 1: 0.68, 2: 0.68, 3: 0.78 };
  const caveFits = (ride, { w, h }) => w >= CAVE_RIDES[ride][1] + ROOM[0] && h >= CAVE_RIDES[ride][2] + ROOM[1];
  function makeCave(m, level, teach) {
    const { row: ride, name } = teach ? { row: "bus", name: "cave:bus" } : pickOne(m, RIDE_NAMES, (row) => `cave:${row}`);
    const [, w, h] = CAVE_RIDES[ride];
    const count = teach ? 2 : level.cards;
    const tight = TIGHT[level.id];
    const not = level.id === 3 && !teach && m.rand() < 0.4;
    const wide = () => w + ROOM[0] + m.int(0, 12);
    const high = () => h + ROOM[1] + m.int(0, 10);
    const low = () => ({ w: wide() + 8, h: Math.round(h * tight) });
    const narrow = () => ({ w: Math.round(w * tight), h: high() + 4 });
    const both = () => ({ w: Math.round(w * tight), h: Math.round(h * tight) });
    const cave = ({ w: cw, h: ch }) => ({ k: "cave", w: cw, h: ch });
    let right = { w: wide(), h: high() };
    let others = m.shuffle([low(), narrow()]).concat(both());
    if (not) {
      [right] = m.shuffle([low(), narrow()]);
      others = [{ w: w + 8, h: h + 8 }, { w: w + 22, h: h + 10 }, { w: w + 12, h: h + 20 }];
    }
    return choose(m, { type: "cave", key: "cave", ride, not, note: `${name}${not ? "-not" : ""}` }, cave(right), others.slice(0, count - 1).map(cave));
  }

  // ---------- 兩個一組 ----------
  const FOODS = { strawberry: "草莓", apple: "蘋果", bun: "包子", donut: "甜甜圈" };
  const FOOD_NAMES = Object.keys(FOODS);
  const twosAsk = (food, none) => `${FOODS[food]}兩個兩個一組，哪一盤${none ? "剛好分完" : "會剩一個"}？`;
  function makeTwos(m, level, teach) {
    const { row: food, name } = teach ? { row: "strawberry", name: "twos:strawberry" } : pickOne(m, FOOD_NAMES, (row) => `twos:${row}`);
    const hard = level.id === 3 && !teach;
    const none = hard && m.rand() < 0.5;
    const [low, high] = teach ? [3, 4] : hard ? [6, 13] : [3, 8];
    const all = m.shuffle(Array.from({ length: high - low + 1 }, (_, i) => low + i));
    const odd = all.filter((n) => n % 2);
    const even = all.filter((n) => !(n % 2));
    const plate = (many) => ({ k: "twos", food, many, seed: teach ? 1 : m.int(1, 99) });
    const [it, others] = none ? [even[0], odd] : [odd[0], even];
    return choose(m, { type: "twos", key: "twos", food, none, note: name }, plate(it), others.slice(0, (teach ? 2 : level.cards) - 1).map(plate));
  }

  // ---------- 摸球 ----------
  const JAR = { 1: 6, 2: 6, 3: 8 };
  const sureAsk = (color) => `閉著眼睛拿一顆，哪一罐拿到的一定是${tint(color)[0]}球？`;
  const neverAsk = (color) => `閉著眼睛拿一顆，哪一罐不可能拿到${tint(color)[0]}球？`;
  const mostAsk = (color) => `閉著眼睛拿一顆，哪一罐最容易拿到${tint(color)[0]}球？`;
  const allLine = (color) => `這一罐全部都是${tint(color)[0]}球。`;
  const noLine = (color) => `這一罐沒有${tint(color)[0]}球。`;
  const mostLine = (color) => `這一罐的${tint(color)[0]}球最多。`;
  const ballsOf = (jar, color) => jar.balls.filter((one) => one === color).length;
  function makeGrab(m, level, teach) {
    const { row: want, name } = teach ? { row: "sure", name: "grab:sure" } : pickOne(m, level.id === 3 ? ["most", "sure", "never"] : ["sure", "never"], (row) => `grab:${row}`);
    const [color, other, third] = teach ? ["red", "blue"] : m.shuffle(TINTS);
    const all = JAR[teach ? 2 : level.id];
    const count = teach ? 2 : level.cards;
    const jar = (n) => ({ k: "balls", balls: (teach ? (list) => list : m.shuffle)(Array.from({ length: all }, (_, i) => (i < n ? color : level.id === 3 && i % 2 ? third || other : other))) });
    // How many of that colour: just one jar is it.
    let some;
    if (want === "sure") some = [all].concat(m.shuffle(level.id === 3 && !teach ? [all - 1, all - 2, all - 3] : [all - 1, all - 2, 1, 0]).slice(0, count - 1));
    else if (want === "never") some = [0].concat(m.shuffle(level.id === 3 && !teach ? [1, 2, 3] : [1, 2, all - 1, all]).slice(0, count - 1));
    else { const top = m.int(5, 7); some = [top].concat(m.shuffle([1, 2, 3, 4, 5].filter((n) => n <= top - 2)).slice(0, count - 1)); }
    return choose(m, { type: "grab", key: "grab", want, color, all, note: name }, jar(some[0]), some.slice(1).map(jar));
  }

  // ---------- 量一量 ----------
  const LONGS = { pencil: "鉛筆", brush: "牙刷", worm: "毛毛蟲", snake: "蛇" };
  const LONG_NAMES = Object.keys(LONGS);
  const measureAsk = (thing) => `${LONGS[thing]}跟幾塊積木一樣長？`;
  const measureLine = (n) => `跟${zhOf(n)}塊積木一樣長。`;
  function makeMeasure(m, level, teach) {
    const hard = level.id === 3 && !teach;
    const { row: thing, name } = teach ? { row: "pencil", name: "measure:pencil" } : pickOne(m, LONG_NAMES, (row) => `measure:${row}`);
    const n = teach ? 3 : m.int(3, 7);
    const all = hard ? 10 : 8;
    const start = hard ? m.int(1, Math.min(3, all - n)) : 0;
    // Who counts them all, or up to where it ends.
    const near = (hard ? [start + n] : [all]).concat(m.shuffle([n - 1, n + 1, all]));
    return { type: "measure", key: "measure", thing, n, all, start, note: name, right: String(n), cards: cardsOf(m, n, near, teach ? 2 : level.cards) };
  }

  // ---------- 哪一組拼得成 ----------
  // A piece is [form, wide, high, x, y]: its size and where it stands in the finished shape (its left upper corner).
  // box; tri with the point up; hang with the point down; left and right: a right angle below on that side; dome: half
  // a disc, flat below; hull: narrower below.
  const BUILDS = {
    house: ["這間房子", [["box", 48, 46, 0, 30], ["tri", 48, 30, 0, 0]]],
    tree: ["這棵樹", [["box", 16, 26, 20, 52], ["tri", 56, 52, 0, 0]]],
    boat: ["這艘小船", [["hull", 70, 22, 0, 46], ["left", 28, 46, 35, 0], ["right", 22, 34, 13, 12]]],
    rocket: ["這艘火箭", [["box", 26, 48, 14, 28], ["tri", 26, 28, 14, 0], ["right", 14, 28, 0, 48], ["left", 14, 28, 40, 48]]],
    cone: ["這支冰淇淋", [["dome", 44, 22, 0, 0], ["hang", 44, 52, 0, 22]]],
    mushroom: ["這朵香菇", [["dome", 60, 30, 0, 0], ["box", 22, 34, 19, 30]]],
    castle: ["這座城堡", [["box", 60, 34, 0, 26], ["tri", 24, 26, 0, 0], ["tri", 24, 26, 36, 0]]],
  };
  const BUILD_NAMES = Object.keys(BUILDS);
  const buildAsk = (it) => `哪一組積木，可以拼成${BUILDS[it][0]}？`;
  const SLANT = 14; // how much shorter a hull is below, on each side
  const AREA = { box: 1, tri: 0.5, hang: 0.5, left: 0.5, right: 0.5, dome: Math.PI / 4 };
  const areaOf = ([form, w, h]) => (form === "hull" ? (w - SLANT) * h : AREA[form] * w * h);
  // No part of the pieces (nor all of them) is as large as the shape, so they can never just fill it.
  function neverFills(pieces, all) {
    const want = all.reduce((sum, one) => sum + areaOf(one), 0);
    for (let bits = 1; bits < 1 << pieces.length; bits += 1) {
      const sum = pieces.reduce((total, one, i) => total + (bits & (1 << i) ? areaOf(one) : 0), 0);
      if (Math.abs(sum - want) < want * 0.08) return false;
    }
    return true;
  }
  // What a wrong set can be: one piece of another size or another form, or one that is missing.
  function wrongSets(all) {
    const out = [];
    all.forEach((piece, i) => {
      const put = (one) => out.push(all.map((other, k) => (k === i ? one : other)));
      const [form, w, h] = piece;
      put([form, w, Math.round(h * 0.5)]);
      put([form, Math.round(w * 0.5), h]);
      if (form === "box") put(["tri", w, h]);
      if (form === "tri" || form === "hang" || form === "hull") put(["box", w, form === "hull" ? h * 2 : h]);
      if (form === "left" || form === "right") put(["box", w, h]);
      if (form === "dome") put(["box", w, Math.round(h * 1.4)]);
    });
    if (all.length > 2) out.push(all.slice(0, 2));
    return out.filter((set) => neverFills(set, all));
  }
  const pieceOnly = ([form, w, h]) => [form, w, h];
  function makeBuild(m, level, teach) {
    const { row: it, name } = teach ? { row: "house", name: "build:house" } : pickOne(m, BUILD_NAMES, (row) => `build:${row}`);
    const all = BUILDS[it][1];
    const colors = m.shuffle(TINTS);
    // The pieces of a set in the same order and colours everywhere, so that only the forms differ.
    const set = (pieces) => ({ k: "pieces", pieces: pieces.map((piece, i) => pieceOnly(piece).concat(colors[i % colors.length])) });
    return choose(m, { type: "build", key: "build", it, colors, note: name }, set(all), m.shuffle(wrongSets(all)).slice(0, (teach ? 2 : level.cards) - 1).map(set));
  }

  // ---------- 剪繩子 ----------
  // The rope as corners that are rounded off, in a field of 320 by 190; ring: its ends are joined. The cuts go straight
  // across, at these heights (or for the ones that lie down at these places from the left).
  const ROPES = {
    line: { points: [[60, 95], [270, 95]], down: [[165], [120, 210], [110, 165, 220]] },
    u: { points: [[110, 24], [110, 160], [210, 160], [210, 24]], across: [[80], [60, 105]] },
    n: { points: [[80, 164], [80, 30], [160, 30], [160, 160], [240, 160], [240, 26]], across: [[95]] },
    w: { points: [[62, 24], [62, 160], [127, 160], [127, 40], [193, 40], [193, 160], [258, 160], [258, 24]], across: [[98]] },
    ring: { points: [[90, 40], [230, 40], [230, 150], [90, 150]], ring: true, across: [[95], [66, 124]] },
    hook: { points: [[70, 40], [250, 40], [250, 150], [130, 150]], down: [[190], [160, 210]] },
  };
  const CUTS = Object.keys(ROPES).flatMap((rope) => (ROPES[rope].across || ROPES[rope].down).map((cuts, i) => ({ rope, i, cuts: cuts.length })));
  const cutsOf = ({ rope, i }) => (ROPES[rope].across || ROPES[rope].down)[i];
  // How often a cut meets the rope: once for every one of its straight parts that goes from one side to the other.
  function meets({ rope, i }) {
    const { points, ring, across } = ROPES[rope];
    const at = across ? 1 : 0;
    const parts = points.slice(1).map((p, k) => [points[k], p]).concat(ring ? [[points[points.length - 1], points[0]]] : []);
    return cutsOf({ rope, i }).reduce((sum, cut) => sum + parts.filter(([a, b]) => (a[at] - cut) * (b[at] - cut) < 0).length, 0);
  }
  const piecesOf = (one) => meets(one) + (ROPES[one.rope].ring ? 0 : 1);
  const snipAsk = (cuts) => `照著紅線剪${zhOf(cuts)}刀，繩子會變成幾條？`;
  const cutLine = (n) => `紅線剪斷${zhOf(n)}個地方，`;
  const snipLine = (n) => `變成${zhOf(n)}條。`;
  function makeSnip(m, level, teach) {
    const { row, name } = teach ? { row: CUTS[0], name: "snip:line-0" } : pickOne(m, CUTS, (one) => `snip:${one.rope}-${one.i}`);
    const n = piecesOf(row);
    const near = [row.cuts, row.cuts + 1, meets(row)].concat(m.shuffle([n - 1, n + 1])).filter((one) => one >= 1);
    return { type: "snip", key: "snip", rope: row.rope, i: row.i, cuts: row.cuts, flip: !teach && m.rand() < 0.5, n, note: name, right: String(n), cards: cardsOf(m, n, near, teach ? 2 : level.cards) };
  }

  // ---------- all kinds ----------
  const MAKERS = { link: makeLink, cave: makeCave, twos: makeTwos, grab: makeGrab, measure: makeMeasure, build: makeBuild, snip: makeSnip };
  function make(key, m, level, teach, which) {
    if (!MAKERS[key]) return base.make(key, m, level, teach, which);
    const step = MAKERS[key](m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  function ask(step) {
    switch (step.key) {
      case "link": return [linkAsk(step.points.length)];
      case "cave": return [caveAsk(step.ride, step.not)];
      case "twos": return [twosAsk(step.food, step.none)];
      case "grab": return [{ sure: sureAsk, never: neverAsk, most: mostAsk }[step.want](step.color)];
      case "measure": return [measureAsk(step.thing)];
      case "build": return [buildAsk(step.it)];
      case "snip": return [snipAsk(step.cuts)];
      default: return base.ask(step);
    }
  }
  function askText(step) {
    if (step.key === "link") return "連起來會變成哪一個？";
    if (step.key === "twos") return step.none ? "哪一盤剛好分完？" : "哪一盤會剩一個？";
    if (step.key === "grab") return { sure: `哪一罐一定是${tint(step.color)[0]}球？`, never: `哪一罐拿不到${tint(step.color)[0]}球？`, most: `哪一罐最容易拿到${tint(step.color)[0]}球？` }[step.want];
    if (step.key === "build") return `哪一組可以拼成${BUILDS[step.it][0]}？`;
    if (step.key === "snip") return `剪${zhOf(step.cuts)}刀，變成幾條？`;
    return MAKERS[step.key] ? ask(step)[0] : base.askText(step);
  }
  const prompt = ask;
  function answer(step) {
    const right = step.options && step.options[Number(step.right)];
    switch (step.key) {
      case "link": return [step.form ? linkLine(step.form) : LINES.linkIs];
      case "cave": return [step.not ? (right.h < CAVE_RIDES[step.ride][2] ? LINES.low : LINES.narrow) : LINES.fits];
      case "twos": return [step.none ? LINES.noneLeft : LINES.oneLeft];
      case "grab": return step.want === "most" ? [LINES.alike, mostLine(step.color)] : [(step.want === "sure" ? allLine : noLine)(step.color)];
      case "measure": return [measureLine(step.n)];
      case "build": return [LINES.buildIs];
      case "snip": return [cutLine(meets(step)), snipLine(step.n)];
      default: return base.answer(step);
    }
  }
  const miss = (step) => (MAKERS[step.key] ? [step.cards ? countAgain : lookAgain].concat(ask(step)) : base.miss(step));
  const show = (step) => (MAKERS[step.key] ? [] : base.show(step));

  function lines() {
    const out = base.lines().concat(Object.values(LINES));
    [3, 4, 5, 6, 7, 8, 10].forEach((n) => out.push(linkAsk(n)));
    Object.keys(OUTLINES).forEach((name) => out.push(linkLine(name)));
    RIDE_NAMES.forEach((ride) => out.push(caveAsk(ride, false), caveAsk(ride, true)));
    FOOD_NAMES.forEach((food) => out.push(twosAsk(food, false), twosAsk(food, true)));
    TINTS.forEach((color) => [sureAsk, neverAsk, mostAsk, allLine, noLine, mostLine].forEach((line) => out.push(line(color))));
    LONG_NAMES.forEach((thing) => out.push(measureAsk(thing)));
    for (let n = 3; n <= 7; n += 1) out.push(measureLine(n));
    BUILD_NAMES.forEach((it) => out.push(buildAsk(it)));
    CUTS.forEach((one) => out.push(snipAsk(one.cuts), cutLine(meets(one)), snipLine(piecesOf(one))));
    return Array.from(new Set(out));
  }
  const pics = () => Array.from(new Set(base.pics().concat(FOOD_NAMES)));

  return Object.assign({}, base, {
    HANDS: IDEAS, IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), HANDS_KEYS: KEYS, HANDS_LINES: LINES, WIDE_KEYS: base.WIDE_KEYS.concat(KEYS),
    SLANT, OUTLINES, DOTS, CAVE_RIDES, ROOM, caveFits, FOODS, ballsOf, LONGS, BUILDS, areaOf, neverFills, wrongSets, ROPES, CUTS, cutsOf, meets, piecesOf,
    make, ask, askText, prompt, answer, miss, show, lines, pics,
  });
});
