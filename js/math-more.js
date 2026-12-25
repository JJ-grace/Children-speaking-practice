(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-life.js") : root.BOBO.mathLife, inNode ? require("./logic.js") : root.BOBO.logic);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathMore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, logic) {
  // js/math-life.js with eight kinds more (the sketches 9 to 16; TY, 2026-12-25: 「16 種都做」):
  //   where  在哪裡: on, under, beside the table; in, on, beside the box (簡單 has it too)
  //   solid  立體形狀: the thing of the same form; at 困難 among plain drawn ones
  //   both   顏色和形狀: two things to look for at once, at 困難 three
  //   chart  看圖表: how many, the most, the fewest; at 困難 how many more
  //   land   哪一塊大: counted in squares, the longest is not the largest
  //   patch  拼成形狀: the piece that makes it whole
  //   times  一盤有幾個: as many on every plate
  //   bus    上車下車: some get off, then others get on
  // The same functions, more keys (like js/logic-hard.js); js/math-more-art.js draws them.
  const { choose, same } = logic;
  const { zh, pickOne, cardsOf } = base;
  const zhOf = (n) => (n === 2 ? "兩" : zh(n));
  const IDEAS = [
    { key: "where", name: "在哪裡", deck: "figure" },
    { key: "solid", name: "立體", deck: "life", from: 2 },
    { key: "both", name: "找圖形", deck: "life", from: 2 },
    { key: "chart", name: "看圖表", deck: "life", from: 2 },
    { key: "land", name: "哪塊大", deck: "life", from: 2 },
    { key: "patch", name: "拼形狀", deck: "life", from: 3 },
    { key: "times", name: "幾盤", deck: "life", from: 3 },
    { key: "bus", name: "上下車", deck: "life", from: 3 },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);
  const { glow, lookAgain, countAgain } = base.LINES;
  const LINES = {
    landAsk: "數一數格子，哪一塊最大？",
    landShow: "你看，數一數格子，格子最多的最大。",
    landCount: "數一數有幾格。",
    chartShow: "一個笑臉，就是一個人。",
    mostAsk: "最多人喜歡的是哪一個？",
    fewAsk: "最少人喜歡的是哪一個？",
    timesShow: "你看，每一盤都一樣多。",
  };

  // ---------- 在哪裡 ----------
  const WHO = { cat: "小貓", dog: "小狗", rabbit: "小兔子", bear: "小熊" };
  const PLACES = {
    table: { name: "桌子", on: "上面", under: "下面", beside: "旁邊" },
    box: { name: "箱子", in: "裡面", on: "上面", beside: "旁邊" },
  };
  const placesOf = (thing) => Object.keys(PLACES[thing]).filter((place) => place !== "name");
  const at = (who, thing, place) => `${WHO[who]}在${PLACES[thing].name}${PLACES[thing][place]}`;
  const PAIRS = [["cat", "dog"], ["rabbit", "bear"]];
  const whereLine = (thing, who) => `哪一張是${who.map(([name, place]) => at(name, thing, place)).join("，")}？`;
  const card = (thing, who) => ({ k: "where", thing, who });
  function makeWhere(m, level, teach) {
    if (level.id === 3 && !teach) {
      // Two of them: each wrong card has one, or both, somewhere else.
      const [one, two] = m.shuffle(PAIRS)[0];
      const [p, q, r] = m.shuffle(placesOf("table"));
      const make = (x, y) => card("table", [[one, x], [two, y]]);
      return choose(m, { type: "where", key: "where", note: `where:${one}-${p}-${q}` }, make(p, q), [make(q, p), make(p, r), make(r, q)]);
    }
    const { row: [thing, place], name } = teach ? { row: ["table", "under"], name: "where:table-under" } : pickOne(m, ["table", "box"].flatMap((one) => placesOf(one).map((spot) => [one, spot])), (row) => `where:${row.join("-")}`);
    const who = m.shuffle(Object.keys(WHO))[0];
    const others = m.shuffle(placesOf(thing).filter((spot) => spot !== place)).slice(0, (teach ? 2 : level.cards) - 1);
    return choose(m, { type: "where", key: "where", note: name }, card(thing, [[who, place]]), others.map((spot) => card(thing, [[who, spot]])));
  }

  // ---------- 立體形狀 ----------
  const SOLIDS = {
    cylinder: { things: { can: "罐子", drum: "鼓" }, why: "它們像柱子，上面和下面是圓的。" },
    ball: { things: { basketball: "籃球", earth: "地球" }, why: "它們圓圓的，往哪邊都會滾。" },
    box: { things: { "cardboard-box": "紙箱", gift: "禮物", "rubiks-cube": "魔術方塊" }, why: "它們方方的，像盒子一樣。" },
    cone: { things: { "traffic-cone": "三角錐", "bamboo-hat": "斗笠" }, why: "它們上面尖尖的，越下面越大。" },
  };
  const FORMS = Object.keys(SOLIDS);
  const THINGS = FORMS.flatMap((form) => Object.keys(SOLIDS[form].things).map((thing) => ({ form, thing, name: SOLIDS[form].things[thing] })));
  const solidLine = (name) => `哪一個和${name}的形狀一樣？`;
  function makeSolid(m, level, teach) {
    const { row: { form, thing }, name } = teach ? { row: THINGS[0], name: "solid:can" } : pickOne(m, THINGS, (row) => `solid:${row.thing}`);
    const plain = level.id === 3 && !teach;
    const color = m.shuffle(logic.COLORS)[0];
    const show = (one, not) => (plain ? { k: "solid", form: one, color } : logic.pic(m.shuffle(Object.keys(SOLIDS[one].things).filter((other) => other !== not))[0]));
    const others = m.shuffle(FORMS.filter((one) => one !== form)).slice(0, (teach ? 2 : level.cards) - 1);
    return choose(m, { type: "solid", key: "solid", form, thing, note: name }, show(form, thing), others.map((one) => show(one)));
  }

  // ---------- 顏色和形狀 ----------
  const COLOR_NAMES = { red: "紅色", blue: "藍色", yellow: "黃色", green: "綠色" };
  const SHAPE_NAMES = { circle: "圓形", square: "正方形", triangle: "三角形", star: "星星" };
  const nameOf = (spec, sized) => `${sized ? `${spec.big ? "大" : "小"}的` : ""}${COLOR_NAMES[spec.color]}${sized ? "" : "的"}${SHAPE_NAMES[spec.shape]}`;
  const bothLine = (spec, sized) => `哪一個是${nameOf(spec, sized)}？`;
  const thisLine = (spec, sized) => `這個是${nameOf(spec, sized)}。`;
  const FIRST = { color: (spec) => `先找${COLOR_NAMES[spec.color]}的。`, shape: (spec) => `再找${SHAPE_NAMES[spec.shape]}。`, big: (spec) => `再找${spec.big ? "大" : "小"}的。` };
  function makeBoth(m, level, teach) {
    const [shape, shape2] = m.shuffle(Object.keys(SHAPE_NAMES));
    const [color, color2] = m.shuffle(Object.keys(COLOR_NAMES));
    const sized = level.id === 3 && !teach;
    const big = !sized || m.rand() < 0.5;
    const right = { k: "both", shape, color, big };
    // Every wrong card has only one thing that is not as asked for.
    const others = m.shuffle([Object.assign({}, right, { color: color2 }), Object.assign({}, right, { shape: shape2 })]).concat(sized ? Object.assign({}, right, { big: !big }) : []);
    return choose(m, { type: "both", key: "both", sized, note: `both:${color}-${shape}` }, right, others.slice(0, (teach ? 2 : level.cards) - 1));
  }
  const sortsOf = (step) => ["color", "shape"].concat(step.sized ? "big" : []);

  // ---------- 看圖表 ----------
  const LIKED = { apple: "蘋果", banana: "香蕉", grapes: "葡萄", donut: "甜甜圈" };
  const likeLine = (food) => `喜歡${LIKED[food]}的有幾個人？`;
  const peopleLine = (n) => `有${zhOf(n)}個人。`;
  const mostLine = (food) => `最多人喜歡${LIKED[food]}。`;
  const fewLine = (food) => `最少人喜歡${LIKED[food]}。`;
  const moreLine = (a, b) => `喜歡${LIKED[a]}的，比喜歡${LIKED[b]}的多幾個人？`;
  const moreIsLine = (n) => `多${zhOf(n)}個人。`;
  function makeChart(m, level, teach) {
    const foods = m.shuffle(Object.keys(LIKED)).slice(0, level.id === 3 && !teach ? 4 : 3);
    const counts = teach ? [3, 1, 2] : m.shuffle([1, 2, 3, 4, 5, 6]).slice(0, foods.length);
    const rows = foods.map((food, i) => ({ food, n: counts[i] }));
    const step = { type: "chart", key: "chart", rows };
    const by = rows.slice().sort((a, b) => b.n - a.n);
    const way = teach ? "how" : level.id === 3 ? m.shuffle(["more", "more", "most", "few"])[0] : m.shuffle(["how", "how", "most", "few"])[0];
    step.note = `chart:${way}`;
    if (way === "most" || way === "few") {
      const it = by[way === "most" ? 0 : by.length - 1];
      return choose(m, Object.assign(step, { way, n: it.n, it: it.food }), logic.pic(it.food), rows.filter((row) => row !== it).map((row) => logic.pic(row.food)));
    }
    if (way === "how") {
      const it = teach ? rows[0] : m.shuffle(rows)[0];
      const others = rows.filter((row) => row !== it).map((row) => row.n);
      return Object.assign(step, { way, n: it.n, it: it.food, right: String(it.n), cards: cardsOf(m, it.n, others, teach ? 2 : level.cards) });
    }
    // Never a difference that is one of the two numbers itself.
    const pairs = by.flatMap((a) => by.map((b) => [a, b])).filter(([a, b]) => a.n > b.n && a.n - b.n !== b.n);
    const [a, b] = m.shuffle(pairs)[0];
    const n = a.n - b.n;
    return Object.assign(step, { way, n, it: a.food, than: b.food, a: a.n, b: b.n, right: String(n), cards: cardsOf(m, n, [a.n, b.n, a.n + b.n], level.cards) });
  }

  // ---------- 哪一塊大 ----------
  // Pieces of land out of squares, [x, y], every one drawn to one scale. bar: one long row.
  const bar = (n) => Array.from({ length: n }, (_, i) => [i, 0]);
  // wide squares in a row, n of them all in all; the last row can be shorter.
  const plot = (n, wide) => Array.from({ length: n }, (_, i) => [i % wide, Math.floor(i / wide)]);
  const landLine = (n) => `這塊有${zhOf(n)}格，最大。`;
  function makeLand(m, level, teach) {
    const hard = level.id === 3 && !teach;
    const n = teach ? 6 : hard ? m.int(9, 12) : m.int(7, 9);
    // The longest one is not the largest; at 困難 the others come closer.
    const long = teach ? 4 : hard ? 6 : 5;
    const rest = hard ? [plot(n - 2, m.int(3, 4)), plot(n - 3, 2 + m.int(0, 1)), bar(long)] : [bar(long), plot(n - m.int(2, 3), 2)];
    const turn = (cells) => { const flip = m.rand() < 0.5; const high = Math.max(...cells.map((cell) => cell[1])); return cells.map(([x, y]) => [x, flip ? high - y : y]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
    const colors = m.shuffle(logic.COLORS);
    const all = [plot(n, hard && n > 9 ? 4 : 3)].concat(rest.slice(0, (teach ? 2 : level.cards) - 1)).map((cells, i) => ({ k: "land", cells: turn(cells), color: colors[i], wide: long }));
    return choose(m, { type: "land", key: "land", n, note: `land:${n}` }, all[0], all.slice(1));
  }

  // ---------- 拼成形狀 ----------
  // In a square of 60: target, what lies there (base), the piece that is missing, and others that are too
  // small, too large or of another form (none has its area, so none fits however it is turned, and
  // none makes another shape of that name with it).
  const arc = (r, from, to, cx, cy) => Array.from({ length: 25 }, (_, i) => { const a = ((from + ((to - from) * i) / 24) * Math.PI) / 180; return [Math.round((cx + r * Math.cos(a)) * 100) / 100, Math.round((cy + r * Math.sin(a)) * 100) / 100]; });
  const box = (w, h) => [[0, 0], [w, 0], [w, h], [0, h]];
  const tri = (w, h) => [[0, 0], [w, 0], [w, h]];
  const TARGETS = { square: "正方形", rect: "長方形", circle: "圓形", triangle: "三角形" };
  const PUZZLES = [
    { id: "square-slant", target: "square", base: [[0, 0], [60, 60], [0, 60]], piece: [[0, 0], [60, 0], [60, 60]], wrong: [box(30, 45), tri(38, 38), box(52, 52)] },
    { id: "square-half", target: "square", base: [[0, 30], [60, 30], [60, 60], [0, 60]], piece: [[0, 0], [60, 0], [60, 30], [0, 30]], wrong: [box(60, 15), tri(60, 34), box(30, 30)] },
    { id: "square-corner", target: "square", base: [[0, 0], [30, 0], [30, 30], [60, 30], [60, 60], [0, 60]], piece: [[30, 0], [60, 0], [60, 30], [30, 30]], wrong: [tri(32, 32), box(30, 56), box(46, 46)] },
    { id: "square-cut", target: "square", base: [[0, 0], [18, 0], [42, 60], [0, 60]], piece: [[18, 0], [60, 0], [60, 60], [42, 60]], wrong: [box(20, 60), tri(42, 60), box(42, 60)] },
    { id: "rect-half", target: "rect", base: [[0, 10], [30, 10], [30, 50], [0, 50]], piece: [[30, 10], [60, 10], [60, 50], [30, 50]], wrong: [box(20, 24), tri(30, 40), [[0, 0], [56, 0], [40, 40], [0, 40]]] },
    { id: "rect-slant", target: "rect", base: [[0, 12], [60, 48], [0, 48]], piece: [[0, 12], [60, 12], [60, 48]], wrong: [box(60, 36), tri(34, 36), box(20, 36)] },
    { id: "circle-half", target: "circle", base: arc(30, 0, 180, 30, 30), piece: arc(30, 180, 360, 30, 30), wrong: [box(60, 30), arc(20, 180, 360, 30, 30), [[0, 0]].concat(arc(30, 0, 90, 0, 0))] },
    { id: "circle-corner", target: "circle", base: [[30, 30]].concat(arc(30, 0, 270, 30, 30)), piece: [[30, 30]].concat(arc(30, 270, 360, 30, 30)), wrong: [arc(30, 180, 360, 30, 30), tri(30, 30), box(30, 30)] },
    { id: "triangle-half", target: "triangle", base: [[30, 4], [30, 56], [0, 56]], piece: [[30, 4], [60, 56], [30, 56]], wrong: [box(30, 52), tri(20, 34), [[0, 0], [30, 0], [30, 52], [14, 52]]] },
    { id: "triangle-top", target: "triangle", base: [[15, 30], [45, 30], [60, 56], [0, 56]], piece: [[30, 4], [45, 30], [15, 30]], wrong: [box(30, 26), [[24, 0], [48, 42], [0, 42]], arc(12, 180, 360, 12, 12)] },
  ];
  const joinLine = (target) => `哪一塊拼上去，會變成${TARGETS[target]}？`;
  const joinedLine = (target) => `拼起來，就是${TARGETS[target]}。`;
  function makePatch(m, level, teach) {
    const { row: puzzle, name } = teach ? { row: PUZZLES[0], name: "patch:square-slant" } : pickOne(m, PUZZLES, (row) => `patch:${row.id}`);
    const [one, two] = m.shuffle(logic.COLORS);
    const tile = (points) => ({ k: "tile", points, color: two });
    return choose(m, { type: "patch", key: "patch", puzzle: puzzle.id, target: puzzle.target, base: puzzle.base, color: one, note: name }, tile(puzzle.piece), puzzle.wrong.slice(0, (teach ? 2 : level.cards) - 1).map(tile));
  }

  // ---------- 一盤有幾個 ----------
  const TIMES = [[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3], [5, 4]];
  const FOODS = ["peach", "strawberry", "donut"];
  const timesLine = (per, plates) => `一盤有${zhOf(per)}個，${zhOf(plates)}盤一共有幾個？`;
  const allLine = (n) => `一共有${zhOf(n)}個。`;
  function makeTimes(m, level, teach) {
    const { row: [per, plates], name } = teach ? { row: [2, 3], name: "times:2-3" } : pickOne(m, TIMES, (row) => `times:${row.join("-")}`);
    const n = per * plates;
    const food = m.shuffle(FOODS)[0];
    // Added instead, or a plate too many or too few.
    return { type: "times", key: "times", per, plates, n, food, note: name, right: String(n), cards: cardsOf(m, n, [per + plates].concat(m.shuffle([n + per, n - per])), teach ? 2 : level.cards) };
  }

  // ---------- 上車下車 ----------
  // on the bus, get off, get on.
  const RIDES = [[5, 2, 3], [4, 1, 3], [6, 3, 2], [5, 3, 1], [3, 1, 4], [6, 2, 3], [4, 2, 4], [5, 1, 2], [6, 4, 3], [3, 2, 4], [5, 4, 2], [6, 1, 3], [4, 3, 2], [5, 2, 4]];
  const busLine = ([on, off, more]) => `車上有${zhOf(on)}隻小熊，下去${zhOf(off)}隻，又上來${zhOf(more)}隻。現在車上有幾隻？`;
  const offLine = (off, left) => `下去${zhOf(off)}隻，剩${zhOf(left)}隻。`;
  const onLine = (more, n) => `上來${zhOf(more)}隻，變成${zhOf(n)}隻。`;
  const nowLine = (n) => `現在有${zhOf(n)}隻。`;
  function makeBus(m, level, teach) {
    const { row, name } = teach ? { row: [4, 1, 3], name: "bus:4-1-3" } : pickOne(m, RIDES, (one) => `bus:${one.join("-")}`);
    const [on, off, more] = row;
    const n = on - off + more;
    // Only the first half done, or everything added.
    return { type: "bus", key: "bus", on, off, more, n, note: name, right: String(n), cards: cardsOf(m, n, [on - off, on + off + more, on], teach ? 2 : level.cards) };
  }

  // ---------- all kinds ----------
  const MAKERS = { where: makeWhere, solid: makeSolid, both: makeBoth, chart: makeChart, land: makeLand, patch: makePatch, times: makeTimes, bus: makeBus };
  function make(key, m, level, teach, which) {
    if (!MAKERS[key]) return base.make(key, m, level, teach, which);
    const step = MAKERS[key](m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  const right = (step) => step.options[Number(step.right)];
  function ask(step) {
    switch (step.key) {
      case "where": return [whereLine(right(step).thing, right(step).who)];
      case "solid": return [solidLine(SOLIDS[step.form].things[step.thing])];
      case "both": return [bothLine(right(step), step.sized)];
      case "chart": return [step.way === "how" ? likeLine(step.it) : step.way === "more" ? moreLine(step.it, step.than) : step.way === "most" ? LINES.mostAsk : LINES.fewAsk];
      case "land": return [LINES.landAsk];
      case "patch": return [joinLine(step.target)];
      case "times": return [timesLine(step.per, step.plates)];
      case "bus": return [busLine([step.on, step.off, step.more])];
      default: return base.ask(step);
    }
  }
  function askText(step) {
    if (step.key === "bus") return "現在車上有幾隻？";
    return MAKERS[step.key] ? ask(step)[0] : base.askText(step);
  }
  const SHOW = { chart: LINES.chartShow, land: LINES.landShow, times: LINES.timesShow };
  function prompt(step) {
    if (!MAKERS[step.key]) return base.prompt(step);
    if (!step.teach) return ask(step);
    // The bus is told as it goes.
    return (SHOW[step.key] ? [SHOW[step.key]] : step.key === "bus" ? show(step) : []).concat(step.key === "bus" ? [] : answer(step), glow);
  }
  function answer(step) {
    switch (step.key) {
      case "where": return right(step).who.map(([who, place]) => `${at(who, right(step).thing, place)}。`);
      case "solid": return [SOLIDS[step.form].why];
      case "both": return [thisLine(right(step), step.sized)];
      case "chart": return [step.way === "how" ? peopleLine(step.n) : step.way === "more" ? moreIsLine(step.n) : (step.way === "most" ? mostLine : fewLine)(step.it)];
      case "land": return [landLine(step.n)];
      case "patch": return [joinedLine(step.target)];
      case "times": return [allLine(step.n)];
      case "bus": return [nowLine(step.n)];
      default: return base.answer(step);
    }
  }
  const miss = (step) => (MAKERS[step.key] ? [step.cards ? countAgain : lookAgain].concat(ask(step)) : base.miss(step));
  function show(step) {
    switch (step.key) {
      case "both": return sortsOf(step).map((sort) => FIRST[sort](right(step)));
      case "chart": return step.cards ? Array.from({ length: step.n }, (_, i) => zh(i + 1)) : [];
      case "land": return [LINES.landCount];
      case "times": return Array.from({ length: step.plates }, (_, i) => zh((i + 1) * step.per));
      case "bus": return [offLine(step.off, step.on - step.off), onLine(step.more, step.n)];
      default: return MAKERS[step.key] ? [] : base.show(step);
    }
  }

  function lines() {
    const out = base.lines().concat(Object.values(LINES));
    const names = Object.keys(WHO);
    names.forEach((who) => Object.keys(PLACES).forEach((thing) => placesOf(thing).forEach((place) => out.push(whereLine(thing, [[who, place]]), `${at(who, thing, place)}。`))));
    PAIRS.forEach(([one, two]) => placesOf("table").forEach((p) => placesOf("table").forEach((q) => { if (p !== q) out.push(whereLine("table", [[one, p], [two, q]])); })));
    THINGS.forEach((row) => out.push(solidLine(row.name)));
    FORMS.forEach((form) => out.push(SOLIDS[form].why));
    Object.keys(COLOR_NAMES).forEach((color) => Object.keys(SHAPE_NAMES).forEach((shape) => {
      [true, false].forEach((big) => {
        const spec = { color, shape, big };
        out.push(bothLine(spec, true), thisLine(spec, true), FIRST.color(spec), FIRST.shape(spec), FIRST.big(spec));
        if (big) out.push(bothLine(spec), thisLine(spec));
      });
    }));
    Object.keys(LIKED).forEach((a) => {
      out.push(likeLine(a), mostLine(a), fewLine(a));
      Object.keys(LIKED).forEach((b) => { if (a !== b) out.push(moreLine(a, b)); });
    });
    for (let n = 1; n <= 6; n += 1) out.push(peopleLine(n));
    for (let n = 1; n <= 5; n += 1) out.push(moreIsLine(n));
    for (let n = 6; n <= 12; n += 1) out.push(landLine(n));
    Object.keys(TARGETS).forEach((target) => out.push(joinLine(target), joinedLine(target)));
    TIMES.forEach(([per, plates]) => out.push(timesLine(per, plates), allLine(per * plates), ...show({ key: "times", per, plates })));
    RIDES.forEach(([on, off, more]) => out.push(busLine([on, off, more]), nowLine(on - off + more), offLine(off, on - off), onLine(more, on - off + more)));
    return Array.from(new Set(out));
  }
  const pics = () => Array.from(new Set(base.pics().concat(Object.keys(WHO), THINGS.map((row) => row.thing), Object.keys(LIKED), FOODS, ["bear"])));
  // Which cards fall out at each step of 顏色和形狀.
  const outBy = (step, upto) => step.options.map((spec, i) => (sortsOf(step).slice(0, upto).some((sort) => spec[sort] !== right(step)[sort]) ? i : -1)).filter((i) => i >= 0);

  return Object.assign({}, base, {
    MORE: IDEAS, IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), MORE_LINES: LINES,
    WHO, PLACES, SOLIDS, THINGS, COLOR_NAMES, SHAPE_NAMES, LIKED, PUZZLES, TARGETS, TIMES, RIDES,
    make, ask, askText, prompt, answer, miss, show, lines, pics, outBy, sortsOf, same,
  });
});
