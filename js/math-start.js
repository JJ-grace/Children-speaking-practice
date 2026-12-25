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
  //   basket  可以放一起: which one is also a fruit; 困難: among other things to eat
  //   water   哪一杯最多: 困難: as high in all, but the glasses are not as wide
  //   hop     青蛙跳: along the numbers, also back; 困難: two at a time
  //   boxes   球在哪裡: not in this one, not in that one; 困難: a big one, not the red one
  //   topple  哪一疊會倒: a pile whose upper part hangs over       from 中等
  //   ten     裝滿十顆: how many are missing to ten                from 中等
  //   code    密碼: numbers for pictures                           from 中等
  //   spin    轉過來的積木: the same pile from another side        困難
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
    { key: "water", name: "水最多", deck: "row" },
    { key: "basket", name: "放一起", deck: "think" },
    { key: "hop", name: "青蛙跳", deck: "think" },
    { key: "boxes", name: "球在哪", deck: "think" },
    { key: "topple", name: "會倒嗎", deck: "start", from: 2 },
    { key: "ten", name: "裝滿十", deck: "start", from: 2 },
    { key: "code", name: "密碼", deck: "start", from: 2 },
    { key: "spin", name: "轉積木", deck: "start", from: 3 },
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
    moreAsk: "哪一杯的水比較多？",
    moreRight: "倒出來比一比，這杯比較多。",
    mostAsk: "哪一杯的水最多？",
    leastAsk: "哪一杯的水最少？",
    mostRight: "倒出來比一比，這杯最多。",
    leastRight: "倒出來比一比，這杯最少。",
    hopShow: "從旗子出發，跳一下，就到下一號。",
    boxesShow: "你看，沒有球的，先打叉。",
    toppleShow: "你看，上面歪出去太多，就會倒下來。",
    toppleAsk: "哪一疊積木會倒下來？",
    standAsk: "哪一疊積木不會倒下來？",
    toppleRight: "上面歪出去太多，會倒下來。",
    standRight: "這一疊站得很穩。",
    tenShow: "你看，一盒可以裝十顆。",
    tenAsk: "一盒裝十顆蛋，還要放幾顆才會滿？",
    tenLooseAsk: "把這些蛋放進盒子裡，還少幾顆才會滿？",
    codeShow: "你看，每個圖都有一個數字。",
    codeAsk: "把下面的三個圖換成數字，是哪一個？",
    codeRight: "換成數字，就是這個。",
    spinShow: "你看，積木慢慢轉過來。",
    spinAsk: "把積木轉一轉，會變成哪一個？",
    spinRight: "轉過來，就是這個樣子。",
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

  // ---------- 可以放一起 ----------
  // What they are, those that are, and others to eat (to ride in …) that are not, for 困難.
  const KINDS = {
    fruit: ["水果", { apple: "蘋果", banana: "香蕉", grapes: "葡萄", watermelon: "西瓜", strawberry: "草莓", pineapple: "鳳梨", peach: "桃子" }, ["bread", "milk", "cake", "carrot", "cabbage"]],
    green: ["蔬菜", { carrot: "紅蘿蔔", eggplant: "茄子", cabbage: "高麗菜", cucumber: "小黃瓜", spinach: "菠菜", onion: "洋蔥" }, ["bread", "milk", "cake", "apple", "strawberry"]],
    car: ["車子", { car: "汽車", bus: "公車", taxi: "計程車", truck: "卡車", "fire-truck": "消防車", ambulance: "救護車" }, ["plane", "ship", "helicopter"]],
    wings: ["會飛的動物", { bird: "小鳥", butterfly: "蝴蝶", bee: "蜜蜂", dragonfly: "蜻蜓", swallow: "燕子" }, ["octopus", "crab", "cat", "elephant"]],
    sea: ["海裡的動物", { octopus: "章魚", whale: "鯨魚", shark: "鯊魚", shrimp: "蝦子", jellyfish: "水母", dolphin: "海豚" }, ["butterfly", "cat", "elephant", "bee"]],
    wear: ["衣服", { coat: "外套", pants: "褲子", skirt: "裙子", shirt: "上衣", sweater: "毛衣", dress: "洋裝" }, ["umbrella", "bed", "book", "cup"]],
    music: ["樂器", { drum: "鼓", guitar: "吉他", piano: "鋼琴", flute: "笛子", violin: "小提琴", trumpet: "喇叭" }, ["ball", "book", "umbrella", "chair"]],
  };
  const KIND_NAMES = Object.keys(KINDS);
  const kindAsk = (kind) => `這些都是${KINDS[kind][0]}，還有哪一個也是${KINDS[kind][0]}？`;
  const kindLine = (kind, name) => `${KINDS[kind][1][name]}也是${KINDS[kind][0]}。`;
  // Far from each other: never a carrot beside the fruit at 簡單.
  const FAR = { fruit: ["car", "music", "wear"], green: ["car", "music", "wear"], car: ["fruit", "wear", "sea"], wings: ["fruit", "car", "wear"], sea: ["fruit", "car", "music"], wear: ["fruit", "car", "sea"], music: ["fruit", "wear", "wings"] };
  function makeBasket(m, level, teach) {
    const { row: kind, name } = teach ? { row: "fruit", name: "basket:fruit" } : pickOne(m, KIND_NAMES, (one) => `basket:${one}`);
    const all = teach ? ["apple", "banana", "grapes", "watermelon"] : m.shuffle(Object.keys(KINDS[kind][1])).slice(0, 4);
    const far = teach ? ["shoes"] : m.shuffle(FAR[kind]).map((other) => m.shuffle(Object.keys(KINDS[other][1]))[0]);
    const near = m.shuffle(KINDS[kind][2]);
    const others = (teach ? far : level.id === 3 ? near.concat(far) : level.id === 2 ? [near[0]].concat(far) : far).slice(0, (teach ? 2 : level.cards) - 1);
    return choose(m, { type: "basket", key: "basket", kind, inside: all.slice(0, 3), it: all[3], note: name }, logic.pic(all[3]), others.map((one) => logic.pic(one)));
  }

  // ---------- 哪一杯最多 ----------
  // wide: of the glass, high: of the water (both 0 to 1), so there is wide × high in it.
  const muchOf = ({ wide, high }) => wide * high;
  function makeWater(m, level, teach) {
    const n = teach ? 2 : level.cards;
    const least = !teach && level.id > 1 && m.rand() < 0.5;
    // 困難: as high in all of them, the glasses differ.
    const same = level.id === 3 && !teach;
    const high = m.int(55, 75) / 100;
    const levels = n === 2 ? [0.32, 0.8] : [0.25, 0.53, 0.84];
    const all = same ? [0.4, 0.6, 0.8, 1].map((wide) => ({ k: "jar", wide, high })) : levels.map((one) => ({ k: "jar", wide: 0.7, high: one - m.int(0, 5) / 100 }));
    const it = all[least ? 0 : n - 1];
    return choose(m, { type: "water", key: "water", least, same, note: `water:${same ? "wide" : "high"}${least ? "-least" : ""}` }, it, all.filter((one) => one !== it));
  }

  // ---------- 青蛙跳 ----------
  const PADS = { 1: 5, 2: 10, 3: 10 };
  const hopAsk = (by, size) => (size > 1 ? `青蛙從旗子出發，一次跳兩格，跳${zhOf(by)}下，會跳到幾號？` : `青蛙從旗子出發，往${by > 0 ? "前" : "後"}跳${zhOf(Math.abs(by))}下，會跳到幾號？`);
  const landLine = (n) => `跳到${zh(n)}號。`;
  // [from, jumps (back: less than 0), how far each]
  const HOPS = { 1: [], 2: [], 3: [] };
  [1, 2].forEach((id) => { for (let from = 1; from <= PADS[id]; from += 1) (id === 1 ? [1, 2, 3] : [2, 3, 4, -2, -3, -4]).forEach((by) => { if (from + by >= 1 && from + by <= PADS[id]) HOPS[id].push([from, by, 1]); }); });
  for (let from = 1; from <= 6; from += 1) [2, 3, 4].forEach((by) => { if (from + 2 * by <= PADS[3]) HOPS[3].push([from, by, 2]); });
  function makeHop(m, level, teach) {
    const { row: [from, by, size], name } = teach ? { row: [2, 2, 1], name: "hop:2-2-1" } : pickOne(m, HOPS[level.id], (one) => `hop:${one.join("-")}`);
    const n = from + by * size;
    const pads = PADS[teach ? 1 : level.id];
    // Who counts the pad it sits on lands one too early; who jumps one by one, or takes the number that was said.
    const near = (size > 1 ? [from + by, n - 1, n + 1, n - 2] : [n - Math.sign(by), Math.abs(by), n + Math.sign(by)]).filter((one) => one >= 1 && one <= pads && one !== n && one !== from);
    const rest = m.shuffle(Array.from({ length: pads }, (_, i) => i + 1).filter((one) => one !== from && one !== n));
    return { type: "hop", key: "hop", from, by, size, pads, n, note: name, right: String(n), cards: cardsOf(m, n, teach ? [5] : near.concat(rest), teach ? 2 : level.cards) };
  }

  // ---------- 球在哪裡 ----------
  const TINTS = Object.keys(base.COLOR_NAMES);
  const tint = (color) => base.COLOR_NAMES[color];
  const notAsk = (list) => `球不在${tint(list[0])}盒子裡，${list[1] ? `也不在${tint(list[1])}盒子裡，` : ""}球在哪裡？`;
  const sizeAsk = (size, color) => `球在${size ? "大" : "小"}盒子裡，不是${tint(color)}的，是哪一個？`;
  const ballLine = (color, size) => `球在${tint(color)}的${size === undefined ? "" : size ? "大" : "小"}盒子裡。`;
  function makeBoxes(m, level, teach) {
    const colors = m.shuffle(TINTS);
    const card = (color, size) => (size === undefined ? { k: "gift", color } : { k: "gift", color, size });
    if (level.id === 3 && !teach) {
      const size = m.int(0, 1);
      const [it, not] = colors;
      return choose(m, { type: "boxes", key: "boxes", it, not: [not], size, note: `boxes:${it}-${size}` }, card(it, size), [card(not, size), card(it, 1 - size), card(not, 1 - size)]);
    }
    const n = teach ? 2 : level.cards;
    const it = colors[0];
    // In the order in which they are said everywhere.
    const not = TINTS.filter((color) => colors.slice(1, n).includes(color));
    return choose(m, { type: "boxes", key: "boxes", it, not, note: `boxes:${it}` }, card(it), not.map((color) => card(color)));
  }

  // ---------- 哪一疊會倒 ----------
  // A pile of blocks as wide as 1, x: how far the middle of each is to the right, from the lowest up.
  // How far the middle of all that lies on a block is beyond its edge: more than 0, and it falls there.
  const overhang = (x) => x.slice(0, -1).map((one, i) => { const above = x.slice(i + 1); return Math.abs(above.reduce((sum, v) => sum + v, 0) / above.length - one) - 0.5; });
  const falls = (x) => Math.max(...overhang(x)) > 0;
  function growPile(m, n, fall) {
    for (;;) {
      const x = [0];
      while (x.length < n) x.push(Math.round((x[x.length - 1] + m.int(-8, 8) / 10) * 100) / 100);
      const most = Math.max(...overhang(x));
      const wide = Math.max(...x) - Math.min(...x);
      // To be seen at a glance: far beyond the edge, or well on it.
      if (fall ? most >= 0.14 && most <= 0.3 && wide <= 1 : most <= -0.25 && wide <= 0.35) return x;
    }
  }
  function makeTopple(m, level, teach) {
    const stand = level.id === 3 && !teach && m.rand() < 0.5;
    const n = teach ? 3 : level.id + 1;
    const wanted = teach ? [0, -0.1, 0.6] : growPile(m, n, !stand);
    const others = [];
    while (others.length < (teach ? 2 : level.cards) - 1) {
      const x = teach ? [0, 0.1, 0] : growPile(m, n, stand);
      if (!others.some((one) => one.every((v, i) => Math.abs(v - x[i]) < 0.15))) others.push(x);
    }
    const card = (x) => ({ k: "pile", x });
    return choose(m, { type: "topple", key: "topple", stand, note: `topple:${stand ? "stand" : "fall"}` }, card(wanted), others.map(card));
  }

  // ---------- 裝滿十顆 ----------
  const fillLine = (n) => `再放${zhOf(n)}顆，剛好十顆。`;
  function makeTen(m, level, teach) {
    const { row: n, name } = teach ? { row: 2, name: "ten:2" } : pickOne(m, level.id === 3 ? [2, 3, 4, 5, 6, 7] : [1, 2, 3, 4, 5, 6], (one) => `ten:${one}`);
    // 困難: the eggs are not in the box yet.
    const step = { type: "ten", key: "ten", n, have: 10 - n, loose: level.id === 3 && !teach, note: name, right: String(n) };
    return Object.assign(step, { cards: cardsOf(m, n, teach ? [5] : [10 - n].concat(m.shuffle([n + 1, n - 1])), teach ? 2 : level.cards) });
  }

  // ---------- 密碼 ----------
  const SIGNS = ["star", "moon", "heart", "drop"];
  function makeCode(m, level, teach) {
    const signs = m.shuffle(SIGNS).slice(0, level.id === 3 && !teach ? 4 : 3);
    const digits = m.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, signs.length);
    // The signs of the lock, by their place in the table; never just as in the table.
    let lock;
    do lock = m.shuffle(signs.map((_, i) => i)).slice(0, 3); while (lock.every((one, i) => !i || one > lock[i - 1]));
    const code = lock.map((i) => digits[i]);
    const [a, b, c] = code;
    // The same numbers in another order; 困難 also with the one that is not there.
    const spare = digits.find((_, i) => !lock.includes(i));
    const others = (spare ? [[a, b, spare], [a, spare, c], [spare, b, c]] : []).concat([[a, c, b], [b, a, c], [c, b, a]]);
    const card = (list) => ({ k: "code", list });
    return choose(m, { type: "code", key: "code", signs, digits, lock, note: `code:${signs[lock[0]]}` }, card(code), m.shuffle(others).slice(0, (teach ? 2 : level.cards) - 1).map(card));
  }

  // ---------- 轉過來的積木 ----------
  // Piles of 4 or 5 blocks on 3 by 2 squares, 0 to 3 high, in one piece. views: the sides from which every block is seen.
  const turnPile = (cells) => { const out = cells.map(([x, y, z]) => [-y, x, z]); const [left, top] = [0, 1].map((k) => Math.min(...out.map((cell) => cell[k]))); return out.map(([x, y, z]) => [x - left, y - top, z]).sort((a, b) => a[2] - b[2] || a[0] - b[0] || a[1] - b[1]); };
  const pileName = (cells) => cells.map((cell) => cell.join("")).join(" ");
  // The same however it is turned, laid down or mirrored.
  function anyWay(cells) {
    let best = "";
    [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].forEach((axes) => {
      for (let flip = 0; flip < 8; flip += 1) {
        const out = cells.map((cell) => axes.map((axis, k) => (flip & (1 << k) ? -cell[axis] : cell[axis])));
        const low = [0, 1, 2].map((k) => Math.min(...out.map((cell) => cell[k])));
        const name = out.map((cell) => cell.map((v, k) => v - low[k]).join("")).sort().join(" ");
        if (!best || name < best) best = name;
      }
    });
    return best;
  }
  // Easy to see from the corner: no block stands right before another one or half before it, and each shows a side.
  const seenAll = (cells) => { const has = new Set(cells.map(String)); return cells.every(([x, y, z]) => ![[1, 1, 0], [1, 1, 1], [2, 2, 2]].some(([a, b, c]) => has.has(String([x + a, y + b, z + c]))) && [[1, 0, 0], [0, 1, 0], [0, 0, 1]].some(([a, b, c]) => !has.has(String([x + a, y + b, z + c])))); };
  let spins = null;
  function spinPiles() {
    if (spins) return spins;
    const seen = new Set();
    spins = [];
    for (let code = 0; code < 4 ** 6; code += 1) {
      const heights = Array.from({ length: 6 }, (_, i) => Math.floor(code / 4 ** i) % 4);
      const cells = heights.flatMap((h, i) => Array.from({ length: h }, (_, z) => [i % 3, Math.floor(i / 3), z]));
      if (cells.length < 4 || cells.length > 5 || Math.max(...heights) < 2 || !cells.some((cell) => cell[0] === 0) || !cells.some((cell) => cell[1] === 0)) continue;
      const has = new Set(cells.map(String));
      const todo = [cells[0]];
      const met = new Set([String(cells[0])]);
      while (todo.length) { const [x, y, z] = todo.pop(); [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([a, b, c]) => { const next = String([x + a, y + b, z + c]); if (has.has(next) && !met.has(next)) { met.add(next); todo.push([x + a, y + b, z + c]); } }); }
      if (met.size < cells.length) continue;
      const turns = [turnPile(turnPile(turnPile(turnPile(cells))))];
      while (turns.length < 4) turns.push(turnPile(turns[turns.length - 1]));
      const views = [0, 1, 2, 3].filter((k) => seenAll(turns[k]));
      // Another picture from every side, and not there yet.
      if (new Set(turns.map(pileName)).size < 4 || views.length < 2 || turns.some((one) => seen.has(pileName(one)))) continue;
      seen.add(pileName(turns[0]));
      spins.push({ turns, views, n: cells.length, way: anyWay(cells) });
    }
    return spins;
  }
  function makeSpin(m, level, teach) {
    // Of 4 blocks there are only two such piles that differ however they are turned.
    const all = spinPiles().filter((one) => teach || one.n === 5);
    const it = all[m.int(0, all.length - 1)];
    const [from, to] = m.shuffle(it.views);
    const card = (cells) => ({ k: "spun", cells });
    const others = [];
    m.shuffle(all.filter((one) => one.n === it.n)).forEach((one) => { if (others.length < (teach ? 2 : level.cards) - 1 && one.way !== it.way && !others.some((other) => other.way === one.way)) others.push(one); });
    return choose(m, { type: "spin", key: "spin", cells: it.turns[from], by: (to - from + 4) % 4, note: "spin" }, card(it.turns[to]), others.map((one) => card(one.turns[m.shuffle(one.views)[0]])));
  }

  // ---------- all kinds ----------
  const MAKERS = { hole: makeHole, rest: makeRest, hide: makeHide, fence: makeFence, floor: makeFloor, lack: makeLack, sizes: makeSizes, stage: makeStage, basket: makeBasket, water: makeWater, hop: makeHop, boxes: makeBoxes, topple: makeTopple, ten: makeTen, code: makeCode, spin: makeSpin };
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
      case "basket": return [kindAsk(step.kind)];
      case "water": return [step.options.length < 3 ? LINES.moreAsk : step.least ? LINES.leastAsk : LINES.mostAsk];
      case "hop": return [hopAsk(step.by, step.size)];
      case "boxes": return [step.size === undefined ? notAsk(step.not) : sizeAsk(step.size, step.not[0])];
      case "topple": return [step.stand ? LINES.standAsk : LINES.toppleAsk];
      case "ten": return [step.loose ? LINES.tenLooseAsk : LINES.tenAsk];
      case "code": return [LINES.codeAsk];
      case "spin": return [LINES.spinAsk];
      default: return base.ask(step);
    }
  }
  // On the screen on one line; what comes before it is in the picture.
  function askText(step) {
    if (step.key === "hole") return "剛好放得進哪一個洞？";
    if (step.key === "lack") { const [who, , cl] = MEALS[step.at]; return `每${EATERS[who][1]}${zhOf(step.each)}${cl}，還少幾${cl}？`; }
    if (step.key === "stage") return stageAsk(step.story, step.ask, true);
    if (step.key === "basket") return `哪一個也是${KINDS[step.kind][0]}？`;
    if (step.key === "hop") return step.size > 1 ? `一次兩格，跳${zhOf(step.by)}下到幾號？` : `從旗子往${step.by > 0 ? "前" : "後"}跳${zhOf(Math.abs(step.by))}下，到幾號？`;
    if (step.key === "boxes") return step.size !== undefined ? `${step.size ? "大" : "小"}的，不是${tint(step.not[0])}，是哪一個？` : step.not.length > 1 ? `不在${step.not.map(tint).join("和")}裡，在哪裡？` : `不在${tint(step.not[0])}裡，球在哪裡？`;
    if (step.key === "ten") return step.loose ? "放進去，還少幾顆才會滿？" : "還要放幾顆才會滿？";
    if (step.key === "code") return "把圖換成數字，是哪一個？";
    if (step.key === "spin") return "轉一轉，會變成哪一個？";
    return MAKERS[step.key] ? ask(step)[0] : base.askText(step);
  }
  const SHOW = { hole: LINES.holeShow, rest: LINES.restShow, hide: LINES.hideShow, fence: LINES.fenceShow, floor: LINES.floorShow, lack: LINES.lackShow, stage: LINES.stageShow, hop: LINES.hopShow, boxes: LINES.boxesShow, topple: LINES.toppleShow, ten: LINES.tenShow, code: LINES.codeShow, spin: LINES.spinShow };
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
      case "basket": return [kindLine(step.kind, step.it)];
      case "water": return [step.options.length < 3 ? LINES.moreRight : step.least ? LINES.leastRight : LINES.mostRight];
      case "hop": return [landLine(step.n)];
      case "boxes": return [ballLine(step.it, step.size)];
      case "topple": return [step.stand ? LINES.standRight : LINES.toppleRight];
      case "ten": return [fillLine(step.n)];
      case "code": return [LINES.codeRight];
      case "spin": return [LINES.spinRight];
      default: return base.answer(step);
    }
  }
  const miss = (step) => (MAKERS[step.key] ? [step.cards ? countAgain : lookAgain].concat(ask(step)) : base.miss(step));
  // What is counted aloud in the explanation.
  function show(step) {
    if (step.key === "floor") return Array.from({ length: step.from ? Math.abs(step.by) + 1 : step.n }, (_, i) => floorName(step.from ? step.from + i * Math.sign(step.by) : i + 1));
    if (["lack", "ten"].includes(step.key)) return Array.from({ length: step.n }, (_, i) => zh(i + 1));
    if (step.key === "hop") return Array.from({ length: Math.abs(step.by) }, (_, i) => zh(i + 1));
    if (step.key === "code") return step.lock.map((i) => zh(step.digits[i]));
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
    KIND_NAMES.forEach((kind) => { out.push(kindAsk(kind)); Object.keys(KINDS[kind][1]).forEach((name) => out.push(kindLine(kind, name))); });
    Object.values(HOPS).flat().forEach(([from, by, size]) => out.push(hopAsk(by, size), landLine(from + by * size)));
    TINTS.forEach((color) => {
      out.push(notAsk([color]), ballLine(color), ballLine(color, 0), ballLine(color, 1), sizeAsk(0, color), sizeAsk(1, color));
      TINTS.forEach((other) => { if (TINTS.indexOf(other) > TINTS.indexOf(color)) out.push(notAsk([color, other])); });
    });
    for (let n = 1; n <= 9; n += 1) out.push(zh(n));
    for (let n = 1; n <= 7; n += 1) out.push(fillLine(n));
    return Array.from(new Set(out.filter((line) => line !== floorAsk(1))));
  }
  const pics = () => Array.from(new Set(base.pics().concat(WHOLE_NAMES, HIDER_NAMES, PET_NAMES, MEALS.flatMap((row) => row.slice(0, 2)), ROW_PICS, KIND_NAMES.flatMap((kind) => Object.keys(KINDS[kind][1]).concat(KINDS[kind][2])), ["frog", "shoes", "ball"])));

  return Object.assign({}, base, {
    START: IDEAS, IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), START_KEYS: KEYS, START_LINES: LINES,
    BLOCKS, BLOCK_NAMES, WHOLES, HIDERS, PETS, YARDS, beside, FLOOR_WAYS: WAYS, HIGHEST, MEALS, ROW_PICS, ROW_SIZES: SIZES, STORIES, STORY_PLACES: PLACES,
    THINGS_OF: KINDS, muchOf, HOPS, overhang, falls, turnPile, anyWay, seenAll, spinPiles,
    make, ask, askText, prompt, answer, miss, show, lines, pics,
  });
});
