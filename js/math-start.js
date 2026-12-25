(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-space.js") : root.BOBO.mathSpace, inNode ? require("./logic.js") : root.BOBO.logic);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathStart = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, logic) {
  // js/math-space.js with more kinds that begin at 簡單 (the sketches from 33 on; TY, 2026-12-25:
  // 「數學題型再新增一些」「16 種都做」). Children had met nearly all the easy ones by then. Each
  // gets harder with the level:
  //   hole    放進哪個洞: the hole a block goes into; 困難: the block is turned
  //   rest    另外一半: the other half of a picture; 困難: also the lower half, among things of one colour
  //   hide    躲著的是誰: whose ears look out behind the crate
  //   fence   圍牆裡面: who is inside; 困難: also who is outside
  //   floor   住在幾樓: counted from the ground; 困難: so many floors up or down from one
  //   lack    一人一個: how many are missing; 困難: two for each
  //   sizes   從小排到大: 困難 also from big to small, four of them
  //   stage   一開始和最後: the pictures of something that goes on; 困難: the second or third one
  // js/math-start-art.js draws them.
  const { choose } = logic;
  const { zh, pickOne, cardsOf } = base;
  const zhOf = (n) => (n === 2 ? "兩" : zh(n));
  // Three kinds make a round of 簡單.
  const IDEAS = [
    { key: "hole", name: "放進洞", deck: "fit" },
    { key: "rest", name: "另一半", deck: "fit" },
    { key: "hide", name: "躲著誰", deck: "fit" },
    { key: "fence", name: "圍牆", deck: "place" },
    { key: "floor", name: "幾樓", deck: "place" },
    { key: "lack", name: "少幾個", deck: "place" },
    { key: "sizes", name: "排大小", deck: "row" },
    { key: "stage", name: "一開始", deck: "row" },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);
  const { glow, lookAgain, countAgain } = base.LINES;
  const LINES = {
    holeShow: "你看，積木和洞的形狀要一樣。",
    holeAsk: "這塊積木，剛好放得進哪一個洞？",
    holeRight: "形狀一樣，剛好放進去。",
    restShow: "你看，兩個一半合起來。",
    restAsk: "哪一個是另外一半？",
    hideShow: "你看，箱子後面躲著一隻動物。",
    hideAsk: "躲在箱子後面的是誰？",
    fenceShow: "你看，圍牆繞了一圈。",
    fenceAsk: "哪一隻在圍牆裡面？",
    outAsk: "哪一隻在圍牆外面？",
    floorShow: "你看，最下面是一樓。",
    lackShow: "你看，每一個都要有。",
    sizesAsk: "哪一排是從小排到大？",
    sizesDownAsk: "哪一排是從大排到小？",
    sizesRight: "一個比一個大。",
    sizesDownRight: "一個比一個小。",
    stageShow: "你看，一張一張看。",
  };

  // ---------- 放進哪個洞 ----------
  // In groups that look a little alike, for 困難. None goes into the hole of another.
  const BLOCKS = { circle: "round", half: "round", moon: "round", drop: "round", square: "flat", bar: "flat", house: "flat", arrow: "flat", triangle: "sharp", star: "sharp", cross: "sharp", heart: "sharp" };
  const BLOCK_NAMES = Object.keys(BLOCKS);
  // Those that look different when they are turned.
  const TURNS = ["half", "moon", "drop", "house", "arrow", "triangle", "heart"];
  function makeHole(m, level, teach) {
    const hard = level.id === 3 && !teach;
    const { row: it, name } = teach ? { row: "star", name: "hole:star" } : pickOne(m, hard ? TURNS : BLOCK_NAMES, (row) => `hole:${row}`);
    const others = m.shuffle(BLOCK_NAMES.filter((one) => one !== it));
    const near = others.filter((one) => BLOCKS[one] === BLOCKS[it]);
    const far = others.filter((one) => BLOCKS[one] !== BLOCKS[it]);
    const list = teach ? ["circle"] : (level.id === 1 ? far : hard ? near.concat(far) : others).slice(0, level.cards - 1);
    const card = (shape) => ({ k: "hole", shape });
    return choose(m, { type: "hole", key: "hole", it, turn: hard ? m.shuffle([90, 180, -90])[0] : 0, note: name }, card(it), list.map(card));
  }

  // ---------- 另外一半 ----------
  // [what is said of the whole picture, its main colour]
  const WHOLES = {
    butterfly: ["一隻蝴蝶", "pink"], pig: ["一隻小豬", "pink"], flower: ["一朵花", "pink"], donut: ["一個甜甜圈", "pink"],
    apple: ["一顆蘋果", "red"], strawberry: ["一顆草莓", "red"], crab: ["一隻螃蟹", "red"], car: ["一台車", "red"],
    turtle: ["一隻烏龜", "green"], tree: ["一棵樹", "green"], bus: ["一台公車", "green"], teapot: ["一個茶壺", "green"],
    duck: ["一隻小鴨", "yellow"], pineapple: ["一顆鳳梨", "yellow"], corn: ["一根玉米", "yellow"], fish: ["一條魚", "yellow"],
  };
  const WHOLE_NAMES = Object.keys(WHOLES);
  const wholeLine = (name) => `合起來，是${WHOLES[name][0]}。`;
  function makeRest(m, level, teach) {
    const { row: it, name } = teach ? { row: "butterfly", name: "rest:butterfly" } : pickOne(m, WHOLE_NAMES, (row) => `rest:${row}`);
    const others = m.shuffle(WHOLE_NAMES.filter((one) => one !== it));
    const near = others.filter((one) => WHOLES[one][1] === WHOLES[it][1]);
    const far = others.filter((one) => WHOLES[one][1] !== WHOLES[it][1]);
    const list = teach ? ["fish"] : (level.id === 3 ? near.concat(far) : level.id === 2 ? others : far).slice(0, level.cards - 1);
    // side: the half that is asked for.
    // The lower half of a teapot is a cup.
    const side = level.id === 3 && !teach && it !== "teapot" && m.rand() < 0.5 ? "low" : "right";
    const card = (pic) => ({ k: "half", pic, side });
    return choose(m, { type: "rest", key: "rest", it, side, note: name }, card(it), list.map(card));
  }

  // ---------- 躲著的是誰 ----------
  // [name, down to where its picture is seen above the crate (of 100), the colour of its head]
  const HIDERS = {
    rabbit: ["小兔子", 45, "light"], cat: ["小貓", 40, "light"], mouse: ["小老鼠", 40, "light"], panda: ["貓熊", 45, "light"], cow: ["乳牛", 32, "light"],
    giraffe: ["長頸鹿", 34, "warm"], bear: ["小熊", 31, "warm"], deer: ["小鹿", 29, "warm"], fox: ["狐狸", 32, "warm"], monkey: ["猴子", 33, "warm"], owl: ["貓頭鷹", 34, "warm"], lion: ["獅子", 36, "warm"],
    pig: ["小豬", 40, "bright"], frog: ["青蛙", 38, "bright"], duck: ["小鴨", 36, "bright"], rooster: ["公雞", 33, "bright"], elephant: ["大象", 42, "bright"],
  };
  const HIDER_NAMES = Object.keys(HIDERS);
  const hiderLine = (who) => `躲在後面的是${HIDERS[who][0]}。`;
  function makeHide(m, level, teach) {
    const { row: it, name } = teach ? { row: "rabbit", name: "hide:rabbit" } : pickOne(m, HIDER_NAMES, (row) => `hide:${row}`);
    const others = m.shuffle(HIDER_NAMES.filter((one) => one !== it));
    const near = others.filter((one) => HIDERS[one][2] === HIDERS[it][2]);
    const far = others.filter((one) => HIDERS[one][2] !== HIDERS[it][2]);
    const list = teach ? ["bear"] : (level.id === 3 ? near.concat(far) : level.id === 2 ? others : far).slice(0, level.cards - 1);
    return choose(m, { type: "hide", key: "hide", it, note: name }, logic.pic(it), list.map((one) => logic.pic(one)));
  }

  // ---------- 圍牆裡面 ----------
  const PETS = { cat: "小貓", dog: "小狗", rabbit: "小兔子", bear: "小熊", pig: "小豬", frog: "青蛙" };
  const PET_NAMES = Object.keys(PETS);
  const insideLine = (who, out) => `${PETS[who]}在圍牆${out ? "外面" : "裡面"}。`;
  // cols, rows: the squares of the field; size: how many of them the wall goes round.
  const YARDS = { 1: { cols: 5, rows: 3, size: 8 }, 2: { cols: 6, rows: 4, size: 13, winding: true }, 3: { cols: 7, rows: 4, size: 17, winding: true } };
  const beside = ([x, y]) => [[x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]];
  // A yard in one piece, with no hole and no two corners that touch: a square may join when the ring of
  // eight round it changes just twice between yard and not. So its wall is one line that never meets itself.
  function growYard(m, { cols, rows, size, winding }) {
    const has = new Set([String([m.int(1, cols - 2), m.int(0, rows - 1)])]);
    const ring = ([x, y]) => [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([a, b]) => has.has(String([x + a, y + b])));
    while (has.size < size) {
      const free = [];
      for (let x = 0; x < cols; x += 1) for (let y = 0; y < rows; y += 1) {
        const cell = [x, y];
        if (has.has(String(cell)) || !beside(cell).some((one) => has.has(String(one)))) continue;
        const round = ring(cell);
        if (round.filter((one, i) => one !== round[(i + 1) % 8]).length === 2) free.push(cell);
      }
      if (!free.length) return null;
      // Mostly into narrow lanes, which make a wall that winds.
      const lanes = free.filter((cell) => beside(cell).filter((one) => has.has(String(one))).length === 1);
      const list = winding && lanes.length ? lanes : free;
      has.add(String(list[m.int(0, list.length - 1)]));
    }
    return Array.from(has).map((cell) => cell.split(",").map(Number));
  }
  function makeFence(m, level, teach) {
    const plan = YARDS[teach ? 1 : level.id];
    const n = teach ? 2 : level.cards;
    const out = level.id === 3 && !teach && m.rand() < 0.5;
    let yard;
    let spots;
    do {
      yard = growYard(m, plan);
      if (!yard) continue;
      const has = new Set(yard.map(String));
      const walls = (cell) => beside(cell).filter((one) => has.has(String(one))).length;
      const field = Array.from({ length: plan.cols * plan.rows }, (_, i) => [i % plan.cols, Math.floor(i / plan.cols)]);
      // Those outside stand in the bends of the wall, so one has to look closely.
      const bays = m.shuffle(field.filter((cell) => !has.has(String(cell)) && walls(cell) >= 2)).sort((a, b) => walls(b) - walls(a));
      const rooms = m.shuffle(yard.filter((cell) => walls(cell) <= 2));
      const [inside, outside] = out ? [n - 1, 1] : [1, n - 1];
      spots = rooms.length >= inside && bays.length >= outside && (teach || walls(bays[Math.min(level.id - 2, outside - 1)] || []) === 3 || level.id === 1) ? rooms.slice(0, inside).map((cell) => ({ cell, in: true })).concat(bays.slice(0, outside).map((cell) => ({ cell, in: false }))) : null;
    } while (!spots);
    const who = m.shuffle(PET_NAMES).slice(0, n);
    spots.forEach((spot, i) => { spot.who = who[i]; });
    const it = spots.find((spot) => spot.in !== out).who;
    return choose(m, { type: "fence", key: "fence", field: [plan.cols, plan.rows], yard, spots: m.shuffle(spots), out, it, note: `fence:${it}` }, logic.pic(it), who.filter((one) => one !== it).map((one) => logic.pic(one)));
  }

  // ---------- 住在幾樓 ----------
  const floorName = (n) => `${zh(n)}樓`;
  const floorAsk = (n) => `誰住在${floorName(n)}？`;
  const wayAsk = (from, by) => `從${floorName(from)}往${by > 0 ? "上" : "下"}走${zhOf(Math.abs(by))}層，是誰的家？`;
  const homeLine = (who, n) => `${PETS[who]}住在${floorName(n)}。`;
  const HIGHEST = 5;
  // From where, and how many floors up (or down).
  const WAYS = Array.from({ length: HIGHEST }, (_, i) => i + 1).flatMap((from) => [2, 3, -2, -3].map((by) => [from, by])).filter(([from, by]) => from + by >= 1 && from + by <= HIGHEST);
  function makeFloor(m, level, teach) {
    const high = teach || level.id === 1 ? 3 : level.id === 2 ? 4 : HIGHEST;
    const who = m.shuffle(PET_NAMES).slice(0, high);
    const step = { type: "floor", key: "floor", who };
    if (level.id === 3 && !teach) {
      const { row, name } = pickOne(m, WAYS, (one) => `floor:${one.join("-")}`);
      Object.assign(step, { from: row[0], by: row[1], n: row[0] + row[1], note: name });
    } else {
      // Not the ground floor: there is nothing to count.
      const { row, name } = teach ? { row: 2, name: "floor:2" } : pickOne(m, Array.from({ length: high - 1 }, (_, i) => i + 2), (one) => `floor:${one}`);
      Object.assign(step, { n: row, note: name });
    }
    const it = who[step.n - 1];
    // Counted from the top, one floor too few or too many, or the other way round.
    const wrong = (step.from ? [step.from, step.from - step.by, step.n + 1, step.n - 1] : [high + 1 - step.n, step.n - 1, step.n + 1]).concat(m.shuffle(who.map((_, i) => i + 1)));
    const others = Array.from(new Set(wrong)).filter((n) => n >= 1 && n <= high && n !== step.n).slice(0, (teach ? 2 : level.cards) - 1);
    return choose(m, step, logic.pic(it), others.map((n) => logic.pic(who[n - 1])));
  }

  // ---------- 一人一個 ----------
  // [who, what for, the word it is counted by, its name]. Nobody who holds one already in the picture.
  const MEALS = [["rabbit", "carrot", "根", "紅蘿蔔"], ["dog", "bone", "根", "骨頭"], ["cat", "fish", "條", "魚"], ["bear", "honey", "罐", "蜂蜜"], ["boy", "ball", "顆", "球"], ["girl", "candy", "顆", "糖果"]];
  const EATERS = { rabbit: "一隻小兔子", dog: "一隻小狗", cat: "一隻小貓", bear: "一隻小熊", boy: "一個小朋友", girl: "一個小朋友" };
  const mealAsk = ([who, , cl, name], each) => `${EATERS[who]}要${zhOf(each)}${cl}${name}，還少幾${cl}？`;
  const lackLine = (cl, n) => `還少${zhOf(n)}${cl}。`;
  function makeLack(m, level, teach) {
    const { row, name } = teach ? { row: MEALS[0], name: "lack:rabbit" } : pickOne(m, MEALS, (one) => `lack:${one[0]}`);
    const each = level.id === 3 && !teach ? 2 : 1;
    const animals = teach ? 3 : level.id === 1 ? m.int(3, 5) : level.id === 2 ? m.int(5, 7) : m.int(3, 4);
    const n = teach ? 1 : m.int(1, Math.min(each * animals - 1, level.id === 1 ? 3 : 4));
    const have = animals * each - n;
    // Who counts what is there, or the animals, finds that among the cards too.
    const near = m.shuffle([have, animals].concat(each === 2 ? Math.abs(animals - have) : [])).concat(m.shuffle([n + 1, n - 1])).filter((k) => k !== n && k >= 1);
    return { type: "lack", key: "lack", at: MEALS.indexOf(row), each, animals, have, n, note: name, right: String(n), cards: cardsOf(m, n, teach ? [3] : near, teach ? 2 : level.cards) };
  }

  // ---------- 從小排到大 ----------
  const ROW_PICS = ["bear", "fish", "duck", "car", "tree", "strawberry", "turtle", "ball"];
  const SIZES = { 3: [0.42, 0.7, 1], 4: [0.28, 0.5, 0.75, 1] };
  const orders = (n) => (n ? orders(n - 1).flatMap((row) => Array.from({ length: n }, (_, i) => row.slice(0, i).concat(n - 1, row.slice(i)))) : [[]]);
  function makeSizes(m, level, teach) {
    const { row: pic, name } = teach ? { row: "bear", name: "sizes:bear" } : pickOne(m, ROW_PICS, (one) => `sizes:${one}`);
    const n = level.id === 3 && !teach ? 4 : 3;
    const down = level.id > 1 && !teach && m.rand() < 0.5;
    const right = Array.from({ length: n }, (_, i) => (down ? n - 1 - i : i));
    // Never the same row from the other end: who begins there would find it right.
    const back = String(right.slice().reverse());
    const ends = (row) => (row[0] === right[0]) + (row[n - 1] === right[n - 1]);
    const others = m.shuffle(orders(n).filter((row) => String(row) !== String(right) && String(row) !== back));
    if (level.id === 3) others.sort((a, b) => ends(b) - ends(a));
    const card = (row) => ({ k: "sizes", pic, row });
    return choose(m, { type: "sizes", key: "sizes", pic, down, note: name }, card(right), (teach ? [[1, 0, 2]] : others.slice(0, level.cards - 1)).map(card));
  }

  // ---------- 一開始和最後 ----------
  // Four pictures each, drawn in js/math-start-art.js.
  const STORIES = { apple: "吃蘋果", candle: "蠟燭一直燒", plant: "種花", balloon: "吹氣球", blocks: "堆積木", snowman: "雪人融化了" };
  const PLACES = { first: "一開始是哪一張", last: "最後是哪一張", second: "哪一張排第二", third: "哪一張排第三" };
  // Said with the rule; short: as on the screen.
  const stageAsk = (story, ask, short) => `${STORIES[story]}，${!short && ["second", "third"].includes(ask) ? "從一開始排起，" : ""}${PLACES[ask]}？`;
  const STAGE_RIGHT = { first: "一開始是這樣。", last: "最後變成這樣。", second: "這張排第二。", third: "這張排第三。" };
  function makeStage(m, level, teach) {
    const { row: story, name } = teach ? { row: "apple", name: "stage:apple" } : pickOne(m, Object.keys(STORIES), (one) => `stage:${one}`);
    const ask = teach ? "first" : m.shuffle(level.id === 3 ? ["second", "third"] : ["first", "last"])[0];
    const it = { first: 0, second: 1, third: 2, last: 3 }[ask];
    const all = level.id === 3 && !teach ? [0, 1, 2, 3] : level.id === 2 && !teach ? [0, m.int(1, 2), 3] : [0, 3];
    const card = (at) => ({ k: "stage", story, at });
    return choose(m, { type: "stage", key: "stage", story, ask, all, note: name }, card(it), all.filter((n) => n !== it).map(card));
  }

  // ---------- all kinds ----------
  const MAKERS = { hole: makeHole, rest: makeRest, hide: makeHide, fence: makeFence, floor: makeFloor, lack: makeLack, sizes: makeSizes, stage: makeStage };
  function make(key, m, level, teach, which) {
    if (!MAKERS[key]) return base.make(key, m, level, teach, which);
    const step = MAKERS[key](m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  function ask(step) {
    switch (step.key) {
      case "hole": return [LINES.holeAsk];
      case "rest": return [LINES.restAsk];
      case "hide": return [LINES.hideAsk];
      case "fence": return [step.out ? LINES.outAsk : LINES.fenceAsk];
      case "floor": return [step.from ? wayAsk(step.from, step.by) : floorAsk(step.n)];
      case "lack": return [mealAsk(MEALS[step.at], step.each)];
      case "sizes": return [step.down ? LINES.sizesDownAsk : LINES.sizesAsk];
      case "stage": return [stageAsk(step.story, step.ask)];
      default: return base.ask(step);
    }
  }
  // On the screen on one line; what comes before it is in the picture.
  function askText(step) {
    if (step.key === "hole") return "剛好放得進哪一個洞？";
    if (step.key === "lack") { const [who, , cl] = MEALS[step.at]; return `每${EATERS[who][1]}${zhOf(step.each)}${cl}，還少幾${cl}？`; }
    if (step.key === "stage") return stageAsk(step.story, step.ask, true);
    return MAKERS[step.key] ? ask(step)[0] : base.askText(step);
  }
  const SHOW = { hole: LINES.holeShow, rest: LINES.restShow, hide: LINES.hideShow, fence: LINES.fenceShow, floor: LINES.floorShow, lack: LINES.lackShow, stage: LINES.stageShow };
  function prompt(step) {
    if (!MAKERS[step.key]) return base.prompt(step);
    return step.teach ? (SHOW[step.key] ? [SHOW[step.key]] : []).concat(answer(step), glow) : ask(step);
  }
  function answer(step) {
    switch (step.key) {
      case "hole": return [LINES.holeRight];
      case "rest": return [wholeLine(step.it)];
      case "hide": return [hiderLine(step.it)];
      case "fence": return [insideLine(step.it, step.out)];
      case "floor": return [homeLine(step.who[step.n - 1], step.n)];
      case "lack": return [lackLine(MEALS[step.at][2], step.n)];
      case "sizes": return [step.down ? LINES.sizesDownRight : LINES.sizesRight];
      case "stage": return [STAGE_RIGHT[step.ask]];
      default: return base.answer(step);
    }
  }
  const miss = (step) => (MAKERS[step.key] ? [step.cards ? countAgain : lookAgain].concat(ask(step)) : base.miss(step));
  // What is counted aloud in the explanation.
  function show(step) {
    if (step.key === "floor") return Array.from({ length: step.from ? Math.abs(step.by) + 1 : step.n }, (_, i) => floorName(step.from ? step.from + i * Math.sign(step.by) : i + 1));
    if (step.key === "lack") return Array.from({ length: step.n }, (_, i) => zh(i + 1));
    return MAKERS[step.key] ? [] : base.show(step);
  }

  function lines() {
    const out = base.lines().concat(Object.values(LINES), Object.values(STAGE_RIGHT));
    WHOLE_NAMES.forEach((name) => out.push(wholeLine(name)));
    HIDER_NAMES.forEach((who) => out.push(hiderLine(who)));
    PET_NAMES.forEach((who) => { out.push(insideLine(who), insideLine(who, true)); for (let n = 1; n <= HIGHEST; n += 1) out.push(homeLine(who, n)); });
    for (let n = 1; n <= HIGHEST; n += 1) out.push(floorName(n), floorAsk(n));
    WAYS.forEach(([from, by]) => out.push(wayAsk(from, by)));
    MEALS.forEach((row) => { out.push(mealAsk(row, 1), mealAsk(row, 2)); [1, 2, 3, 4].forEach((n) => out.push(lackLine(row[2], n), zh(n))); });
    Object.keys(STORIES).forEach((story) => Object.keys(PLACES).forEach((place) => out.push(stageAsk(story, place))));
    return Array.from(new Set(out.filter((line) => line !== floorAsk(1))));
  }
  const pics = () => Array.from(new Set(base.pics().concat(WHOLE_NAMES, HIDER_NAMES, PET_NAMES, MEALS.flatMap((row) => row.slice(0, 2)), ROW_PICS)));

  return Object.assign({}, base, {
    START: IDEAS, IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), START_KEYS: KEYS, START_LINES: LINES,
    BLOCKS, BLOCK_NAMES, WHOLES, HIDERS, PETS, YARDS, beside, FLOOR_WAYS: WAYS, HIGHEST, MEALS, ROW_PICS, ROW_SIZES: SIZES, STORIES, STORY_PLACES: PLACES,
    make, ask, askText, prompt, answer, miss, show, lines, pics,
  });
});
