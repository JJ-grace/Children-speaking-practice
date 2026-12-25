(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-more.js") : root.BOBO.mathMore, inNode ? require("./logic.js") : root.BOBO.logic);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathSpace = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, logic) {
  // js/math-more.js with thirteen kinds more, for looking and for thinking in space (the sketches 17 to
  // 32 without 25, 28 and 32; TY, 2026-12-25: 「數學題型再想一些 邏輯 空間 都可以」「28 32 25不要」):
  //   same    一模一樣: every part has to be the same          簡單 too
  //   shadow  找影子: whose shadow it is                      簡單 too
  //   top     誰在最上面: sheets on each other                 簡單 too
  //   mirror  照鏡子: the one in the mirror looks back
  //   string  線連到誰: along a string that crosses others
  //   maze    走迷宮: the one door that leads home
  //   front   從前面看: a pile of blocks from the side the bear stands on
  //   cup     杯子歪了: water stays level
  //   change  變變機器: what it did to the first it does to the next
  //   pair    什麼配什麼: as this goes with that, so what goes with this
  //   net     摺盒子: which sheet folds into a box             困難
  //   gear    齒輪: three wheels, which way the others turn    困難
  //   swap    換一換: as many for each of them                 困難
  // js/math-space-art.js draws them.
  const { choose } = logic;
  const { zh, pickOne, cardsOf, COLOR_NAMES } = base;
  const zhOf = (n) => (n === 2 ? "兩" : zh(n));
  const IDEAS = [
    { key: "same", name: "一樣的", deck: "look" },
    { key: "shadow", name: "影子", deck: "look" },
    { key: "top", name: "最上面", deck: "look" },
    { key: "mirror", name: "照鏡子", deck: "space", from: 2 },
    { key: "string", name: "拉線", deck: "space", from: 2 },
    { key: "maze", name: "迷宮", deck: "space", from: 2 },
    { key: "front", name: "前面看", deck: "space", from: 2 },
    { key: "cup", name: "歪杯子", deck: "space", from: 2 },
    { key: "change", name: "機器", deck: "space", from: 2 },
    { key: "pair", name: "配對", deck: "space", from: 2 },
    { key: "net", name: "摺盒子", deck: "space", from: 3 },
    { key: "gear", name: "齒輪", deck: "space", from: 3 },
    { key: "swap", name: "換一換", deck: "space", from: 3 },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);
  const { glow, lookAgain, countAgain } = base.LINES;
  const LINES = {
    doneLook: "你好棒，看一看的題目做完了！",
    sameShow: "你看，每個地方都要一樣。",
    sameAsk: "哪一個和上面的一模一樣？",
    sameRight: "這個，每個地方都一樣。",
    ear: "耳朵不一樣。",
    bow: "蝴蝶結不一樣。",
    belly: "肚子不一樣。",
    shadowAsk: "這是誰的影子？",
    topShow: "你看，上面的紙會蓋住下面的紙。",
    topAsk: "紙疊在一起，哪一張在最上面？",
    lowAsk: "紙疊在一起，哪一張在最下面？",
    stringShow: "你看，跟著線慢慢找。",
    mazeShow: "你看，跟著路走，不可以穿過牆。",
    mazeAsk: "小狗要回家，從哪一個門進去？",
    frontShow: "你看，小熊站在這裡看。",
    frontAsk: "小熊從前面看積木，會看到哪一個？",
    frontRight: "小熊看到的，就是這樣。",
    cupAsk: "杯子歪了，裡面的水會變成哪一個？",
    cupRight: "杯子歪了，水面還是平平的。",
    changeShow: "你看，東西放進機器，會變得不一樣。",
    netShow: "你看，沿著線摺起來。",
    netAsk: "哪一張紙可以摺成這個盒子？",
    netRight: "這張摺起來，就是一個盒子。",
    gearShow: "你看，齒輪靠在一起，會推著對方轉。",
    gearAsk: "紅色往這邊轉，藍色會往哪邊轉？",
    gearAsk3: "紅色往這邊轉，藍色和黃色會怎麼轉？",
    gearBlue: "藍色和紅色，轉的方向不一樣。",
    gearYellow: "黃色和藍色，方向也不一樣。",
    swapShow: "你看，每個蘋果都換一樣多。",
  };
  const COLORS = Object.keys(COLOR_NAMES);

  // ---------- 一模一樣 ----------
  // A rabbit that can differ in three places, each to be seen at a glance.
  const PARTS = { ear: ["up", "down"], bow: ["none", "red", "blue"], belly: ["plain", "dots", "heart"] };
  function makeSame(m, level, teach) {
    const it = { k: "bunny", color: m.shuffle(["yellow", "green", "pink"])[0] };
    Object.keys(PARTS).forEach((part) => { it[part] = m.shuffle(PARTS[part])[0]; });
    // Every wrong one is another in one place only, each in a place of its own.
    const parts = teach ? ["ear"] : m.shuffle(Object.keys(PARTS)).slice(0, level.cards - 1);
    const others = parts.map((part) => Object.assign({}, it, { [part]: m.shuffle(PARTS[part].filter((one) => one !== it[part]))[0] }));
    return choose(m, { type: "same", key: "same", it, note: `same:${it.color}` }, it, others);
  }
  // Where a card is not as the one above.
  const partOf = (step, i) => Object.keys(PARTS).find((part) => step.options[i][part] !== step.it[part]);

  // ---------- 找影子 ----------
  // Their outlines are img/shadow/<name>.webp, made out of the same pictures (scripts/make_shadows.py).
  // In groups that look a little alike, for 困難.
  const SHADOWS = {
    giraffe: ["長頸鹿", "tall"], camel: ["駱駝", "tall"], horse: ["小馬", "tall"], zebra: ["斑馬", "tall"], crocodile: ["鱷魚", "low"],
    turtle: ["烏龜", "low"], snail: ["蝸牛", "low"], duck: ["小鴨", "low"], rabbit: ["小兔子", "sits"], kangaroo: ["袋鼠", "sits"],
    squirrel: ["松鼠", "sits"], elephant: ["大象", "sits"], butterfly: ["蝴蝶", ""],
  };
  const SHADOW_NAMES = Object.keys(SHADOWS);
  // A zebra is a horse in the dark.
  const twins = (a, b) => ["horse", "zebra"].includes(a) && ["horse", "zebra"].includes(b);
  function makeShadow(m, level, teach) {
    const { row: it, name } = teach ? { row: "rabbit", name: "shadow:rabbit" } : pickOne(m, SHADOW_NAMES, (row) => `shadow:${row}`);
    const group = SHADOWS[it][1];
    const others = m.shuffle(SHADOW_NAMES.filter((one) => one !== it && !twins(one, it)));
    const near = others.filter((one) => SHADOWS[one][1] === group);
    const far = others.filter((one) => SHADOWS[one][1] !== group);
    const list = teach ? ["turtle"] : level.id === 1 ? far : level.id === 2 ? others : near.concat(far);
    const out = [];
    list.forEach((one) => { if (out.length < (teach ? 2 : level.cards) - 1 && !out.some((other) => twins(one, other))) out.push(one); });
    return choose(m, { type: "shadow", key: "shadow", it, note: name }, logic.pic(it), out.map((one) => logic.pic(one)));
  }

  // ---------- 誰在最上面 ----------
  // Sheets round (0, 0), 92 by 68, turned a little. All of them overlap, so there is one top and one bottom.
  const SHEET = [92, 68];
  const inSheet = ([x, y, turn], px, py) => {
    const a = (-turn * Math.PI) / 180;
    const [dx, dy] = [px - x, py - y];
    return Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) <= SHEET[0] / 2 && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) <= SHEET[1] / 2;
  };
  // How much of each sheet is to be seen, the first one is the lowest.
  function seenShare(sheets) {
    const all = sheets.map(() => 0);
    const seen = sheets.map(() => 0);
    for (let x = -120; x <= 120; x += 6) {
      for (let y = -80; y <= 80; y += 6) {
        const over = sheets.map((sheet, i) => (inSheet(sheet.at, x, y) ? i : -1)).filter((i) => i >= 0);
        over.forEach((i) => { all[i] += 1; });
        if (over.length) seen[over[over.length - 1]] += 1;
      }
    }
    return all.map((n, i) => seen[i] / n);
  }
  function makeTop(m, level, teach) {
    const n = teach ? 2 : level.cards;
    const colors = m.shuffle(COLORS).slice(0, n);
    const low = level.id === 3 && !teach && m.rand() < 0.5;
    let sheets;
    for (let tries = 0; tries < 200; tries += 1) {
      // Where a sheet lies on the page says nothing about which is on top.
      const spots = m.shuffle(n === 2 ? [[-26, 0], [26, 0]] : n === 3 ? [[-36, 4], [36, 4], [0, -10]] : [[-40, -9], [40, -9], [-24, 13], [26, 13]]);
      sheets = colors.map((color, i) => ({ color, at: [spots[i][0], spots[i][1], m.int(-14, 14)] }));
      if (Math.min(...seenShare(sheets)) >= 0.22) break;
    }
    const it = sheets[low ? 0 : n - 1].color;
    const card = (color) => ({ k: "leaf", color });
    return choose(m, { type: "top", key: "top", sheets, low, it, note: `top:${it}${low ? "-low" : ""}` }, card(it), colors.filter((color) => color !== it).map(card));
  }

  // ---------- 照鏡子 ----------
  // Seen from the side; faces: where its picture looks to. The mirror stands there.
  const LOOKERS = { duck: ["小鴨", "left"], turtle: ["烏龜", "right"], giraffe: ["長頸鹿", "right"], horse: ["小馬", "left"], rooster: ["公雞", "left"], camel: ["駱駝", "left"] };
  const mirrorLine = (name) => `${name}照鏡子，鏡子裡是哪一個？`;
  function makeMirror(m, level, teach) {
    const { row: who, name } = teach ? { row: "duck", name: "mirror:duck" } : pickOne(m, Object.keys(LOOKERS), (row) => `mirror:${row}`);
    const card = (flip, down) => ({ k: "looker", who, flip, down });
    return choose(m, { type: "mirror", key: "mirror", who, note: name }, card(true, false), [card(false, false), card(true, true), card(false, true)].slice(0, (teach ? 2 : level.cards) - 1));
  }

  // ---------- 線連到誰 ----------
  const HOLDERS = { cat: "小貓", dog: "小狗", rabbit: "小兔子", bear: "小熊" };
  const stringLine = (color) => `${COLOR_NAMES[color]}的氣球，是誰拉著的？`;
  const holdLine = (color, who) => `${COLOR_NAMES[color]}的氣球，是${HOLDERS[who]}拉著的。`;
  const crossings = (to) => to.reduce((sum, a, i) => sum + to.slice(i + 1).filter((b) => b < a).length, 0);
  // The strings in a field 320 wide, from 44 down to 150: a bit straight down, across, straight down.
  // bend: how much earlier (or later) one goes across, so that they do not all cross in one spot.
  const stringX = (i, n) => 160 + (i - (n - 1) / 2) * (300 / n);
  function stringOf(x1, x2, bend) {
    const [top, low] = [44, 150];
    return Array.from({ length: 41 }, (_, i) => {
      const t = i / 40;
      const k = 1 - t;
      return [k ** 3 * x1 + 3 * k * k * t * x1 + 3 * k * t * t * x2 + t ** 3 * x2, k ** 3 * top + 3 * k * k * t * (82 + bend) + 3 * k * t * t * (112 + bend) + t ** 3 * low];
    });
  }
  // Where two of them cross, and at what angle (in degrees).
  function crossOf(a, b) {
    for (let i = 1; i < a.length; i += 1) {
      for (let k = 1; k < b.length; k += 1) {
        const [p, q, r, s] = [a[i - 1], a[i], b[k - 1], b[k]];
        const [u, v] = [[q[0] - p[0], q[1] - p[1]], [s[0] - r[0], s[1] - r[1]]];
        const turn = u[0] * v[1] - u[1] * v[0];
        if (!turn) continue;
        const t = ((r[0] - p[0]) * v[1] - (r[1] - p[1]) * v[0]) / turn;
        const w = ((r[0] - p[0]) * u[1] - (r[1] - p[1]) * u[0]) / turn;
        if (t >= 0 && t <= 1 && w >= 0 && w <= 1) return { at: [p[0] + u[0] * t, p[1] + u[1] * t], angle: (Math.asin(Math.min(1, Math.abs(turn) / (Math.hypot(...u) * Math.hypot(...v)))) * 180) / Math.PI };
      }
    }
    return null;
  }
  // The strings can be told apart: every crossing is a clear one and has a place of its own.
  function clearStrings(to, bends) {
    const all = to.map((end, i) => stringOf(stringX(i, to.length), stringX(end, to.length), bends[i]));
    const spots = all.flatMap((one, i) => all.slice(i + 1).map((other) => crossOf(one, other))).filter(Boolean);
    return spots.every((spot, i) => spot.angle >= 30 && spots.slice(i + 1).every((other) => Math.hypot(spot.at[0] - other.at[0], spot.at[1] - other.at[1]) >= 20));
  }
  function makeString(m, level, teach) {
    const n = teach ? 2 : level.cards;
    const colors = m.shuffle(COLORS).slice(0, n);
    const who = m.shuffle(Object.keys(HOLDERS)).slice(0, n);
    // to[i]: under which place the string of the i-th balloon ends.
    let to;
    let bends;
    do {
      to = m.shuffle(Array.from({ length: n }, (_, i) => i));
      bends = to.map(() => m.int(-4, 4) * 6);
    } while (crossings(to) < (n === 2 ? 1 : n === 3 ? 2 : 3) || !clearStrings(to, bends));
    const moved = to.map((_, i) => i).filter((i) => to[i] !== i);
    const at = m.shuffle(moved)[0];
    const holder = who[to[at]];
    return choose(m, { type: "string", key: "string", colors, who, to, bends, at, note: `string:${colors[at]}` }, logic.pic(holder), who.filter((one) => one !== holder).map((one) => logic.pic(one)));
  }

  // ---------- 走迷宮 ----------
  // Squares [x, y]; from every door grows a tree of ways, the house stands on one of them, so just one
  // door leads there. links: the pairs of squares with no wall between.
  const MAZES = { 1: { cols: 4, rows: 3, doors: [0, 3], least: 3, way: 4 }, 2: { cols: 5, rows: 4, doors: [0, 2, 4], least: 4, way: 5 }, 3: { cols: 7, rows: 5, doors: [0, 2, 4, 6], least: 5, way: 8 } };
  const mazeRight = (color) => `從${COLOR_NAMES[color]}的門進去，就走得到家。`;
  function growMaze(m, plan) {
    const { cols, rows, doors, least, way } = plan;
    const key = ([x, y]) => y * cols + x;
    for (;;) {
      const from = [];
      const own = [];
      const links = [];
      const front = doors.map((x, i) => { const cell = [x, rows - 1]; own[key(cell)] = i; return cell; });
      while (front.length) {
        const cell = front[m.int(0, front.length - 1)];
        const free = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [cell[0] + dx, cell[1] + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < cols && y < rows && own[key([x, y])] === undefined);
        if (!free.length) { front.splice(front.indexOf(cell), 1); continue; }
        const next = free[m.int(0, free.length - 1)];
        own[key(next)] = own[key(cell)];
        from[key(next)] = cell;
        links.push([cell, next]);
        front.push(next);
      }
      if (doors.some((_, i) => own.filter((one) => one === i).length < least)) continue;
      // The house stands where the way is long enough.
      const ways = Array.from({ length: cols }, (_, x) => { const path = [[x, 0]]; while (from[key(path[0])]) path.unshift(from[key(path[0])]); return path; }).filter((path) => path.length >= way);
      if (!ways.length) continue;
      const path = ways[m.int(0, ways.length - 1)];
      const home = path[path.length - 1];
      return { cols, rows, doors, links, home, path, right: own[key(home)] };
    }
  }
  function makeMaze(m, level, teach) {
    const maze = growMaze(m, MAZES[teach ? 1 : level.id]);
    const colors = m.shuffle(COLORS).slice(0, maze.doors.length);
    const options = colors.map((color) => ({ k: "door", color }));
    // The cards stand in the order of the doors.
    return { type: "maze", key: "maze", maze, colors, options, right: String(maze.right), note: `maze:${colors[maze.right]}` };
  }

  // ---------- 從前面看 ----------
  // The bear stands before one of the two sides that are seen (left: the side of y, right: that of x).
  // The columns as the bear sees them, from its left to its right.
  function columns(heights, side) {
    const nx = heights.length;
    const ny = heights[0].length;
    if (side === "left") return heights.map((row) => Math.max(...row));
    return Array.from({ length: ny }, (_, i) => Math.max(...Array.from({ length: nx }, (__, x) => heights[x][ny - 1 - i])));
  }
  const frontPiles = {};
  function pilesFor(side, id, teach) {
    const name = `${side}${id}${teach}`;
    const flat = (cols) => cols.every((n) => n === cols[0]);
    if (!frontPiles[name]) frontPiles[name] = logic.piles().filter(({ heights, n }) => {
      const cols = columns(heights, side);
      if (heights.some((row) => row.some((h) => !h)) || cols.length < 2 || flat(cols)) return false;
      if (heights.length * heights[0].length < 4) return false;
      return teach ? n === 5 && cols.length === 2 : id === 3 ? cols.length === 3 && n >= 7 : n <= 8;
    });
    return frontPiles[name];
  }
  function makeFront(m, level, teach) {
    const side = teach || m.rand() < 0.5 ? "left" : "right";
    const piles = pilesFor(side, level.id, Boolean(teach));
    const { heights } = piles[m.int(0, piles.length - 1)];
    const cols = columns(heights, side);
    const near = cols.flatMap((h, i) => [1, -1].map((by) => cols.map((one, k) => (k === i ? one + by : one)))).filter((one) => Math.min(...one) >= 1 && Math.max(...one) <= logic.HIGH);
    const pool = teach ? near : (level.id === 3 ? [cols.slice().reverse()] : []).concat(m.shuffle(near.concat([cols.map(() => Math.max(...cols))])));
    const out = [];
    pool.forEach((one) => { if (out.length < (teach ? 2 : level.cards) - 1 && ![cols].concat(out).some((other) => String(other) === String(one))) out.push(one); });
    const card = (list) => ({ k: "front", cols: list });
    return choose(m, { type: "front", key: "front", heights, side, note: `front:${cols.join("")}` }, card(cols), out.map(card));
  }

  // ---------- 杯子歪了 ----------
  function makeCup(m, level, teach) {
    const lean = teach ? 28 : m.shuffle([-34, -28, 28, 34])[0];
    const glass = m.shuffle(["cup", "tall"])[0];
    // slope: how the water lies. As the cup, against it, or up its side: none of them is water.
    const card = (slope) => ({ k: "cup", glass, lean, slope });
    return choose(m, { type: "cup", key: "cup", glass, lean, note: `cup:${lean}` }, card(0), [card(lean), card(-lean), card(lean > 0 ? 80 : -80)].slice(0, (teach ? 2 : level.cards) - 1));
  }

  // ---------- 變變機器 ----------
  const THINGS = { circle: "圓形", square: "正方形", triangle: "三角形", star: "星星", heart: "愛心" };
  const SIZES = { small: "變小", big: "變大", two: "變成兩個" };
  const changeLine = (shape) => `${THINGS[shape]}放進機器，會變成哪一個？`;
  const didLine = (size, color) => `${size && color ? "" : "放進去，"}都會${[size ? SIZES[size] : "", color ? `變成${COLOR_NAMES[color]}` : ""].filter(Boolean).join("，也會")}。`;
  // What the machine makes of a thing.
  const changed = (thing, size, color) => Object.assign({}, thing, size === "small" ? { size: 0 } : size === "big" ? { size: 2 } : size === "two" ? { twice: true } : {}, color ? { color } : {});
  function makeChange(m, level, teach) {
    const both = level.id === 3 && !teach;
    const size = teach ? "small" : both || m.rand() < 0.65 ? m.shuffle(Object.keys(SIZES))[0] : "";
    const [target, one, two] = m.shuffle(COLORS);
    const color = both || !size ? target : "";
    const [shape1, shape2] = m.shuffle(Object.keys(THINGS));
    const thing = (shape, tint) => ({ k: "thing", shape, color: tint, size: 1 });
    const [first, next] = [thing(shape1, one), thing(shape2, two)];
    const right = changed(next, size, color);
    // Not changed, the first one again, or only half of what the machine does.
    const others = both ? [changed(next, size, ""), changed(next, "", color), changed(first, size, color)] : [next, changed(first, size, color)];
    return choose(m, { type: "change", key: "change", first, next, size, color, note: `change:${size}${color ? "-color" : ""}` }, right, others.slice(0, (teach ? 2 : level.cards) - 1));
  }

  // ---------- 什麼配什麼 ----------
  // [this, goes with that, and this, with …, never with …, the question, the answer]
  const MATCHES = [
    ["bird", "bird-nest", "dog", "kennel", ["fish-tank", "beehive", "bookshelf"], "小鳥住鳥巢，小狗住哪裡？", "小狗住狗屋。"],
    ["hand", "gloves", "foot", "socks", ["umbrella", "glasses", "hat"], "手戴手套，腳穿什麼？", "腳穿襪子。"],
    ["noodles", "chopsticks", "miso-soup", "spoon", ["scissors", "comb", "toothbrush"], "吃麵用筷子，喝湯用什麼？", "喝湯用湯匙。"],
    ["tooth", "toothbrush", "hair", "comb", ["key", "spoon", "pencil"], "刷牙用牙刷，梳頭髮用什麼？", "梳頭髮用梳子。"],
    ["caterpillar", "butterfly", "tadpole", "frog", ["fish", "turtle", "duck"], "毛毛蟲長大變蝴蝶，蝌蚪長大變什麼？", "蝌蚪長大變青蛙。"],
    ["cow", "milk", "chicken", "one-egg", ["carrot", "candy", "honey"], "乳牛給我們牛奶，母雞給我們什麼？", "母雞給我們雞蛋。"],
    ["rabbit", "carrot", "dog", "bone", ["flower", "pencil", "umbrella"], "小兔子愛吃紅蘿蔔，小狗愛啃什麼？", "小狗愛啃骨頭。"],
    ["police-officer", "police-car", "firefighter", "fire-truck", ["bus", "ship", "train"], "警察開警車，消防員開什麼車？", "消防員開消防車。"],
    ["rain", "umbrella", "sun", "hat", ["gloves", "scarf", "boots"], "下雨撐雨傘，出太陽戴什麼？", "出太陽戴帽子。"],
    ["plane", "cloud", "ship", "sea", ["tree", "house", "bed"], "飛機在天上飛，船在哪裡走？", "船在海上走。"],
  ];
  const drawn = (name) => (name === "kennel" ? { k: "kennel" } : logic.pic(name));
  function makePair(m, level, teach) {
    const { row, name } = teach ? { row: MATCHES[1], name: `pair:${MATCHES[1][3]}` } : pickOne(m, MATCHES, (one) => `pair:${one[3]}`);
    return choose(m, { type: "pair", key: "pair", at: MATCHES.indexOf(row), note: name }, drawn(row[3]), m.shuffle(row[4]).slice(0, (teach ? 2 : level.cards) - 1).map(drawn));
  }

  // ---------- 摺盒子 ----------
  const row4 = [[0, 1], [1, 1], [2, 1], [3, 1]];
  // Every net of a cube.
  const NETS = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 1], [1, 2]].map(([a, b]) => row4.concat([[a, 0], [b, 2]]))
    .concat([1, 2, 3].map((k) => [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [k, 2]]))
    .concat([[[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]]]);
  // Six squares too, but two of them would lie on each other.
  const FALSE_NETS = [
    [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
    [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]],
    row4.concat([[0, 0], [2, 0]]), row4.concat([[0, 0], [1, 0]]), row4.concat([[0, 0], [3, 0]]),
    [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [2, 1]],
    [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [2, 2]],
  ];
  // A box is rolled over the sheet: which of its sides lies on each square.
  function sides(cells) {
    const has = new Set(cells.map(String));
    // [below, above, left, right, back, front]
    const roll = { right: ([b, a, l, r, k, f]) => [r, l, b, a, k, f], left: ([b, a, l, r, k, f]) => [l, r, a, b, k, f], down: ([b, a, l, r, k, f]) => [f, k, l, r, b, a], up: ([b, a, l, r, k, f]) => [k, f, l, r, a, b] };
    const step = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] };
    const at = { [String(cells[0])]: [0, 1, 2, 3, 4, 5] };
    const todo = [cells[0]];
    while (todo.length) {
      const cell = todo.pop();
      Object.keys(step).forEach((way) => {
        const next = [cell[0] + step[way][0], cell[1] + step[way][1]];
        if (!has.has(String(next)) || at[String(next)]) return;
        at[String(next)] = roll[way](at[String(cell)]);
        todo.push(next);
      });
    }
    return cells.map((cell) => at[String(cell)] && at[String(cell)][0]);
  }
  const folds = (cells) => new Set(sides(cells)).size === 6;
  const turnNet = (m, cells) => {
    let out = cells;
    if (m.rand() < 0.5) out = out.map(([x, y]) => [y, x]);
    if (m.rand() < 0.5) out = out.map(([x, y]) => [-x, y]);
    if (m.rand() < 0.5) out = out.map(([x, y]) => [x, -y]);
    const [left, top] = [0, 1].map((k) => Math.min(...out.map((cell) => cell[k])));
    return out.map(([x, y]) => [x - left, y - top]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  };
  function makeNet(m, level, teach) {
    const net = teach ? NETS[4] : m.shuffle(NETS)[0];
    const card = (cells) => ({ k: "net", cells: teach ? cells : turnNet(m, cells) });
    const wrong = teach ? [FALSE_NETS[0]] : m.shuffle(FALSE_NETS).slice(0, level.cards - 1);
    return choose(m, { type: "net", key: "net", note: `net:${NETS.indexOf(net)}` }, card(net), wrong.map(card));
  }

  // ---------- 齒輪 ----------
  // way: 1 as a clock, -1 the other way. Two that touch always turn against each other.
  function makeGear(m, level, teach) {
    const way = m.rand() < 0.5 ? 1 : -1;
    if (teach) return choose(m, { type: "gear", key: "gear", way, note: `gear:${way}` }, { k: "turns", ways: [-way] }, [{ k: "turns", ways: [way] }]);
    const all = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([blue, yellow]) => ({ k: "turns", ways: [blue * way, yellow * way] }));
    return choose(m, { type: "gear", key: "gear", way, three: true, note: `gear:${way}` }, all[0], all.slice(1));
  }

  // ---------- 換一換 ----------
  // So many sweets for one apple, and so many apples.
  const SWAPS = [[2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3]];
  const swapLine = (by, apples) => `一個蘋果換${zhOf(by)}顆糖果，${zhOf(apples)}個蘋果換幾顆？`;
  const gotLine = (n) => `一共換${zhOf(n)}顆。`;
  function makeSwap(m, level, teach) {
    const { row: [by, apples], name } = teach ? { row: [2, 2], name: "swap:2-2" } : pickOne(m, SWAPS, (row) => `swap:${row.join("-")}`);
    const n = by * apples;
    return { type: "swap", key: "swap", by, apples, n, note: name, right: String(n), cards: cardsOf(m, n, teach ? [n + 1] : [by + apples].concat(m.shuffle([n + by, n - by]), n + 1), teach ? 2 : level.cards) };
  }

  // ---------- all kinds ----------
  const MAKERS = { same: makeSame, shadow: makeShadow, top: makeTop, mirror: makeMirror, string: makeString, maze: makeMaze, front: makeFront, cup: makeCup, change: makeChange, pair: makePair, net: makeNet, gear: makeGear, swap: makeSwap };
  function make(key, m, level, teach, which) {
    if (!MAKERS[key]) return base.make(key, m, level, teach, which);
    const step = MAKERS[key](m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  const shadowLine = (who) => `這是${SHADOWS[who][0]}的影子。`;
  const topLine = (color, low) => `${COLOR_NAMES[color]}的紙在${low ? "最下面" : "最上面"}。`;
  const backLine = (who) => `鏡子裡的${LOOKERS[who][0]}，也看著牠。`;
  function ask(step) {
    switch (step.key) {
      case "same": return [LINES.sameAsk];
      case "shadow": return [LINES.shadowAsk];
      case "top": return [step.low ? LINES.lowAsk : LINES.topAsk];
      case "mirror": return [mirrorLine(LOOKERS[step.who][0])];
      case "string": return [stringLine(step.colors[step.at])];
      case "maze": return [LINES.mazeAsk];
      case "front": return [LINES.frontAsk];
      case "cup": return [LINES.cupAsk];
      case "change": return [changeLine(step.next.shape)];
      case "pair": return [MATCHES[step.at][5]];
      case "net": return [LINES.netAsk];
      case "gear": return [step.three ? LINES.gearAsk3 : LINES.gearAsk];
      case "swap": return [swapLine(step.by, step.apples)];
      default: return base.ask(step);
    }
  }
  // On the screen only the question itself, on one line; what comes before it is in the picture.
  function askText(step) {
    switch (step.key) {
      case "mirror": return "鏡子裡是哪一個？";
      case "front": return "小熊會看到哪一個？";
      case "cup": return "水會變成哪一個？";
      case "change": return `${THINGS[step.next.shape]}會變成哪一個？`;
      case "gear": return step.three ? "藍色和黃色會怎麼轉？" : "藍色會往哪邊轉？";
      case "pair": return MATCHES[step.at][5].split("，")[1];
      case "swap": return `${zhOf(step.apples)}個蘋果換幾顆糖果？`;
      default: return MAKERS[step.key] ? ask(step)[0] : base.askText(step);
    }
  }
  const SHOW = { same: LINES.sameShow, top: LINES.topShow, string: LINES.stringShow, maze: LINES.mazeShow, front: LINES.frontShow, change: LINES.changeShow, net: LINES.netShow, gear: LINES.gearShow, swap: LINES.swapShow };
  function prompt(step) {
    if (!MAKERS[step.key]) return base.prompt(step);
    return step.teach ? (SHOW[step.key] ? [SHOW[step.key]] : []).concat(answer(step), glow) : ask(step);
  }
  function answer(step) {
    switch (step.key) {
      case "same": return [LINES.sameRight];
      case "shadow": return [shadowLine(step.it)];
      case "top": return [topLine(step.it, step.low)];
      case "mirror": return [backLine(step.who)];
      case "string": return [holdLine(step.colors[step.at], step.who[step.to[step.at]])];
      case "maze": return [mazeRight(step.colors[Number(step.right)])];
      case "front": return [LINES.frontRight];
      case "cup": return [LINES.cupRight];
      case "change": return [didLine(step.size, step.color)];
      case "pair": return [MATCHES[step.at][6]];
      case "net": return [LINES.netRight];
      case "gear": return [LINES.gearBlue].concat(step.three ? LINES.gearYellow : []);
      case "swap": return [gotLine(step.n)];
      default: return base.answer(step);
    }
  }
  const miss = (step) => (MAKERS[step.key] ? [step.cards ? countAgain : lookAgain].concat(ask(step)) : base.miss(step));
  function show(step) {
    switch (step.key) {
      case "same": return step.options.map((_, i) => i).filter((i) => String(i) !== step.right).map((i) => LINES[partOf(step, i)]);
      case "swap": return Array.from({ length: step.apples }, (_, i) => zh((i + 1) * step.by));
      default: return MAKERS[step.key] ? [] : base.show(step);
    }
  }

  function lines() {
    const out = base.lines().concat(Object.values(LINES));
    SHADOW_NAMES.forEach((who) => out.push(shadowLine(who)));
    Object.keys(LOOKERS).forEach((who) => out.push(mirrorLine(LOOKERS[who][0]), backLine(who)));
    COLORS.forEach((color) => {
      out.push(topLine(color), topLine(color, true), stringLine(color), mazeRight(color), didLine("", color));
      Object.keys(HOLDERS).forEach((who) => out.push(holdLine(color, who)));
      Object.keys(SIZES).forEach((size) => out.push(didLine(size, color)));
    });
    Object.keys(SIZES).forEach((size) => out.push(didLine(size)));
    Object.keys(THINGS).forEach((shape) => out.push(changeLine(shape)));
    MATCHES.forEach((row) => out.push(row[5], row[6]));
    SWAPS.forEach(([by, apples]) => out.push(swapLine(by, apples), gotLine(by * apples), ...show({ key: "swap", by, apples })));
    return Array.from(new Set(out));
  }
  const pics = () => Array.from(new Set(base.pics().concat(SHADOW_NAMES, Object.keys(LOOKERS), Object.keys(HOLDERS), MATCHES.flatMap((row) => row.slice(0, 4).concat(row[4])).filter((name) => name !== "kennel"), ["house", "dog", "bear", "apple", "candy"])));

  return Object.assign({}, base, {
    SPACE: IDEAS, IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), SPACE_KEYS: KEYS, SPACE_LINES: LINES,
    PARTS, partOf, SHADOWS, SHADOW_NAMES, SHEET, seenShare, LOOKERS, HOLDERS, crossings, stringX, stringOf, clearStrings, MAZES, columns, CHANGE_THINGS: THINGS, SIZES, changed, MATCHES, drawn, NETS, FALSE_NETS, sides, folds, SWAPS,
    make, ask, askText, prompt, answer, miss, show, lines, pics,
  });
});
