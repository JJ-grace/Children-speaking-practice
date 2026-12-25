(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.logic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The logic questions of 學數學 (TY, 2026-12-24: 「數學除了數字外 也想有邏輯題目 例如空間概念的 看堆疊起來
  // 的積木有幾塊 或是推理題目」「方向有點像是智力測驗」). Six kinds, all made here at random, none
  // taken from a published test, and the child sees no score:
  //   blocks   數積木: how many blocks are in the pile (at 困難 some are under others)
  //   gap      缺一塊: the piece that is missing from a table
  //   turn     轉一轉: the same shape, turned
  //   pattern  找規律: what comes next, or what is missing in the row
  //   odd      不一樣: the one that is not like the others
  //   who      猜是誰: the animal the clues fit
  // Every question has one answer that can be defended; tests/logic.test.js checks each rule.
  const IDEAS = [
    { key: "blocks", name: "積木", deck: "shape" },
    { key: "gap", name: "缺一塊", deck: "shape" },
    { key: "turn", name: "轉一轉", deck: "shape" },
    { key: "pattern", name: "規律", deck: "reason" },
    { key: "odd", name: "不一樣", deck: "reason" },
    { key: "who", name: "猜是誰", deck: "reason" },
  ];
  const ZH = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
  const zhOf = (n) => (n === 2 ? "兩" : ZH[n]);

  const LINES = {
    stack: "點一點積木，一起數！",
    howManyBlocks: "有幾塊積木？",
    hiddenMiss: "下面還藏著積木喔。",
    takeApart: "我們拿開來看。",
    countAgain: "再數一數。",
    lookAgain: "再看一看。",
    glow: "點一點亮亮的那個。",
    gapShow: "你看，這裡少了一塊。",
    gapAsk: "看看旁邊，問號要放哪一個？",
    turnShow: "你看，轉一轉，還是一樣的形狀。",
    turnAsk: "轉一轉，會變成哪一個？",
    turnRight: "轉一轉就一樣了！",
    patternShow: "你看，它們一直重複。",
    patternNext: "接下來是哪一個？",
    patternGap: "問號那裡是哪一個？",
    patternRight: "它們一直重複！",
    oddShow: "你看，這一個跟別人不一樣。",
    oddAsk: "哪一個跟別人不一樣？",
    oddSame: "別的都一樣。",
    oddTurn: "別的轉一轉都一樣。",
    oddTurnAsk: "有三個轉一轉會一樣，哪一個不一樣？",
    oddOver: "別的轉一轉都一樣，它是翻過來的。",
    whoAsk: "猜猜是誰？",
    whoRight: "就是牠！",
  };
  const haveBlocks = (n) => `有${zhOf(n)}塊。`;
  const hiddenLine = (n) => `下面還藏了${zhOf(n)}塊。`;
  const groupLine = (group) => `別的都是${group}。`;

  // ---------- 數積木 ----------
  // A pile stands in a corner (two walls), so nothing can hide behind it, and it never gets
  // higher away from the corner, so every column's top shows: the picture fits one pile only. A
  // pile is its heights, heights[x][y]; x runs to the right and y to the left of the corner.
  const MATS = [[2, 2], [3, 2], [2, 3], [3, 1], [1, 3]];
  const HIGH = 3;
  let pileList = null;
  function piles() {
    if (pileList) return pileList;
    pileList = [];
    MATS.forEach(([nx, ny]) => {
      const cells = nx * ny;
      for (let code = 1; code < (HIGH + 1) ** cells; code += 1) {
        const heights = Array.from({ length: nx }, (_, x) => Array.from({ length: ny }, (__, y) => Math.floor(code / (HIGH + 1) ** (x * ny + y)) % (HIGH + 1)));
        const steps = heights.every((row, x) => row.every((h, y) => (x === 0 || heights[x - 1][y] >= h) && (y === 0 || row[y - 1] >= h)));
        if (!steps) continue;
        const n = heights.reduce((sum, row) => sum + row.reduce((a, b) => a + b, 0), 0);
        if (n >= 2 && n <= 10) pileList.push({ heights, n, hidden: n - seenBlocks(heights).size });
      }
    });
    return pileList;
  }

  // The blocks from the back to the front, the bottom up: the order they are drawn in.
  function blocksOf(heights) {
    const out = [];
    const nx = heights.length;
    const ny = heights[0].length;
    for (let z = 0; z < HIGH; z += 1) {
      for (let s = 0; s < nx + ny; s += 1) {
        for (let x = 0; x < nx; x += 1) {
          const y = s - x;
          if (y >= 0 && y < ny && heights[x][y] > z) out.push({ x, y, z });
        }
      }
    }
    return out;
  }

  // Which block, floor square or wall shows in each small triangle of the picture. A block seen
  // from the corner's front is a hexagon of six triangles, and a nearer one covers them.
  function picture(heights) {
    const shows = {};
    const paint = (x, y, z, faces) => {
      const X = x - y;
      const Y = 3 * (x + y - 2 * z);
      faces.forEach(([side, at, name]) => { shows[`${X + side}:${Y + at}`] = name; });
    };
    const nx = heights.length;
    const ny = heights[0].length;
    for (let x = 0; x < nx; x += 1) for (let y = 0; y < ny; y += 1) paint(x, y, 0, [[-1, 9, "floor"], [0, 9, "floor"]].map(([a, b, c]) => [a, b - 6, c]));
    blocksOf(heights).forEach(({ x, y, z }) => {
      const id = `${x},${y},${z}`;
      paint(x, y, z + 1, [[-1, 3, `top ${id}`], [0, 3, `top ${id}`], [-1, 6, `left ${id}`], [-1, 9, `left ${id}`], [0, 6, `right ${id}`], [0, 9, `right ${id}`]]);
    });
    return shows;
  }
  function seenBlocks(heights) {
    return new Set(Object.values(picture(heights)).filter((name) => name !== "floor").map((name) => name.split(" ")[1]));
  }

  function makeBlocks(m, level, teach) {
    const fits = (pile) => {
      if (teach) return pile.n <= 4 && pile.n >= 3 && !pile.hidden;
      if (level.id === 1) return pile.n >= 2 && pile.n <= 5 && !pile.hidden;
      if (level.id === 2) return pile.n >= 4 && pile.n <= 7 && pile.hidden <= 1;
      return pile.n >= 7 && pile.hidden >= 2;
    };
    const list = piles().filter(fits);
    // Every count comes up as often, though there are more piles of some counts.
    const counts = m.shuffle(Array.from(new Set(list.map((pile) => pile.n))));
    const pile = m.shuffle(list.filter((row) => row.n === counts[0]))[0];
    const step = { type: teach ? "stack" : "blocks", key: "blocks", n: pile.n, heights: pile.heights, hidden: pile.hidden };
    if (teach) step.teach = true;
    return step;
  }

  // ---------- pieces drawn as shapes ----------
  const SHAPES = ["circle", "square", "triangle", "star"];
  const COLORS = ["red", "blue", "yellow", "green"];
  const shape = (name, color) => ({ k: "shape", shape: name, color });
  const pic = (name, n) => ({ k: "pic", pic: name, n: n || 1 });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const PATTERN_PICS = ["apple", "strawberry", "candy", "ball", "donut", "peach", "duck", "cat", "rabbit", "dog", "frog", "bee"];

  // 缺一塊: what every piece is called, for the reason said on the page that explains it.
  const COLOR_NAMES = { red: "紅色", blue: "藍色", yellow: "黃色", green: "綠色" };
  const SHAPE_NAMES = { circle: "圓形", square: "正方形", triangle: "三角形", star: "星星" };
  const PIC_NAMES = { apple: "蘋果", strawberry: "草莓", candy: "糖果", ball: "球", donut: "甜甜圈", peach: "桃子", duck: "小鴨", cat: "小貓", rabbit: "兔子", dog: "小狗", frog: "青蛙", bee: "蜜蜂" };
  const ANIMAL_PICS = ["duck", "cat", "rabbit", "dog", "frog", "bee"]; // counted with 隻
  const pieceLine = (spec) => (spec.k === "shape" ? `所以是${COLOR_NAMES[spec.color]}的${SHAPE_NAMES[spec.shape]}。`
    : `所以是${zhOf(spec.n)}${ANIMAL_PICS.includes(spec.pic) ? "隻" : "個"}${PIC_NAMES[spec.pic]}。`);
  const rowLine = (spec) => (spec.k === "shape" ? `橫的都是${COLOR_NAMES[spec.color]}。` : "橫的都一樣多。");
  const colLine = (spec) => `直的都是${spec.k === "shape" ? SHAPE_NAMES[spec.shape] : PIC_NAMES[spec.pic]}。`;
  const gapPieces = () => SHAPES.flatMap((name) => COLORS.map((color) => shape(name, color))).concat(PATTERN_PICS.flatMap((name) => [1, 2, 3].map((n) => pic(name, n))));

  // The answer and the others in any order; right is its place.
  function choose(m, step, right, others) {
    const options = m.shuffle([right].concat(others));
    return Object.assign(step, { options, right: String(options.findIndex((option) => same(option, right))) });
  }

  // ---------- 找規律 ----------
  // units: the part that repeats (0, 1, 2 are different things); at: which place is asked.
  const PATTERNS = {
    1: [{ unit: [0, 1], length: 5, at: [4] }],
    2: [{ unit: [0, 1, 2], length: 6, at: [5] }, { unit: [0, 0, 1], length: 6, at: [5] }, { unit: [0, 1, 1], length: 6, at: [5] }],
    3: [{ unit: [0, 1, 2, 1], length: 8, at: [3, 4, 5, 6, 7] }, { unit: [0, 0, 1, 2], length: 8, at: [4, 5, 6, 7] }, { unit: [0, 1, 0, 2], length: 8, at: [3, 4, 5, 6, 7] }, { unit: [0, 0, 1, 1], length: 8, at: [2, 4, 5, 6] }],
  };
  function makePattern(m, level, teach) {
    const rule = m.shuffle(PATTERNS[teach ? 1 : level.id])[0];
    const colors = m.shuffle(COLORS);
    const shapes = m.shuffle(SHAPES);
    const things = m.rand() < 0.5 || teach
      ? [0, 1, 2, 3].map((i) => shape(shapes[i], colors[i]))
      : m.shuffle(PATTERN_PICS).slice(0, 4).map((name) => pic(name));
    const row = Array.from({ length: rule.length }, (_, i) => things[rule.unit[i % rule.unit.length]]);
    const at = m.shuffle(rule.at)[0];
    const right = row[at];
    const used = Array.from(new Set(rule.unit)).map((i) => things[i]).filter((thing) => !same(thing, right));
    const more = things.filter((thing) => !same(thing, right) && !used.some((one) => same(one, thing)));
    // At 困難 one wrong card has the answer's shape in another colour.
    if (level.id === 3 && right.k === "shape") more.unshift(shape(right.shape, colors.find((color) => color !== right.color)));
    const step = { type: "pattern", key: "pattern", row, at };
    return choose(m, step, right, used.concat(more).slice(0, (teach ? 2 : level.cards) - 1));
  }

  // ---------- 缺哪一塊 ----------
  // A table: each column is one shape (or thing), each row one colour (or number of things).
  function makeGap(m, level, teach) {
    const size = level.id === 3 && !teach ? 3 : 2;
    const counting = !teach && level.id > 1 && m.rand() < 0.4;
    const columns = counting ? m.shuffle(PATTERN_PICS).slice(0, size + 1) : m.shuffle(SHAPES).slice(0, size + 1);
    const rows = counting ? m.shuffle([1, 2, 3]).slice(0, size) : m.shuffle(COLORS).slice(0, size + 1);
    const cell = (r, c) => (counting ? pic(columns[c], rows[r]) : shape(columns[c], rows[r]));
    const cells = Array.from({ length: size * size }, (_, i) => cell(Math.floor(i / size), i % size));
    const at = m.int(0, cells.length - 1);
    const right = cells[at];
    const r = Math.floor(at / size);
    const c = at % size;
    const r2 = (r + 1) % size;
    const c2 = (c + 1) % size;
    // Half right first: the right shape in the wrong colour, the right colour on the wrong shape.
    const near = m.shuffle([cell(r2, c), cell(r, c2)]);
    return choose(m, { type: "gap", key: "gap", cells, size, at }, right, near.concat([cell(r2, c2)]).slice(0, (teach ? 2 : level.cards) - 1));
  }

  // ---------- 轉一轉 ----------
  // Pieces made of squares, as [x, y]. Pieces of one question have as many squares, and none is
  // another one turned or flipped.
  const PIECES = {
    4: {
      line: [[0, 0], [0, 1], [0, 2], [0, 3]], corner: [[0, 0], [0, 1], [0, 2], [1, 2]], tee: [[0, 0], [1, 0], [2, 0], [1, 1]],
      steps: [[0, 0], [1, 0], [1, 1], [2, 1]], square: [[0, 0], [1, 0], [0, 1], [1, 1]],
    },
    5: {
      cup: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 0]], corner: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], stairs: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]],
      flag: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], tee: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]], long: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
    },
  };
  function settle(cells) {
    const minX = Math.min(...cells.map(([x]) => x));
    const minY = Math.min(...cells.map(([, y]) => y));
    return cells.map(([x, y]) => [x - minX, y - minY]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  }
  // A quarter turn to the right, times over.
  function turned(cells, quarters) {
    let out = cells;
    for (let i = 0; i < quarters; i += 1) out = out.map(([x, y]) => [-y, x]);
    return settle(out);
  }
  const flipped = (cells) => settle(cells.map(([x, y]) => [-x, y]));
  const piece = (cells, color) => ({ k: "piece", cells: settle(cells), color });
  // The turns that make a piece look different.
  const turnsOf = (cells) => [1, 2, 3].filter((q) => !same(turned(cells, q), settle(cells)));

  function makeTurn(m, level, teach) {
    const set = PIECES[level.id === 3 && !teach ? 5 : 4];
    const names = m.shuffle(Object.keys(set));
    const name = names.find((one) => turnsOf(set[one]).length);
    const start = turned(set[name], m.int(0, 3));
    const quarters = teach ? turnsOf(start)[0] : m.shuffle(turnsOf(start))[0];
    const color = m.shuffle(COLORS)[0];
    const others = names.filter((one) => one !== name).slice(0, (teach ? 2 : level.cards) - 1).map((one) => piece(turned(set[one], m.int(0, 3)), color));
    return choose(m, { type: "turn", key: "turn", piece: piece(start, color), quarters }, piece(turned(start, quarters), color), others);
  }

  // ---------- 哪個不一樣 ----------
  // Things by group, with the colour that is seen first, so that colour never points at another
  // answer (three red things and one that is not).
  const GROUPS = {
    水果: { apple: "red", strawberry: "red", peach: "pink", pineapple: "yellow", pear: "green" },
    車子: { bus: "green", car: "red", taxi: "yellow", "race-car": "blue", ambulance: "white" },
    動物: { cat: "gray", dog: "cream", rabbit: "white", pig: "pink", frog: "green", bear: "brown", elephant: "blue" },
    穿的: { shirt: "yellow", sweater: "purple", coat: "orange", skirt: "pink", pants: "blue" },
  };
  const groupOf = (name) => Object.keys(GROUPS).find((group) => GROUPS[group][name]);
  const colorOf = (name) => GROUPS[groupOf(name)][name];
  // True when three of the four share a colour and the one left out is not the answer.
  function colorMisleads(names, odd) {
    return names.some((name) => name !== odd && colorOf(name) !== colorOf(odd)
      && names.filter((other) => other !== name).every((other) => colorOf(other) === colorOf(odd)));
  }
  function makeOdd(m, level, teach) {
    const step = { type: "odd", key: "odd" };
    if (level.id === 1 || teach) {
      // Three of one picture and one other of its group.
      const names = m.shuffle(Object.keys(GROUPS[m.shuffle(Object.keys(GROUPS))[0]]));
      const options = m.shuffle([0, 1, 2, 3]).map((i) => pic(names[i === 3 ? 1 : 0]));
      return Object.assign(step, { options, right: String(options.findIndex((option) => option.pic === names[1])), why: LINES.oddSame });
    }
    if (level.id === 3) {
      // Three times one piece, each turned another way, and one other piece.
      const set = PIECES[m.rand() < 0.5 ? 4 : 5];
      const names = m.shuffle(Object.keys(set));
      const main = names.find((one) => turnsOf(set[one]).length === 3);
      // Half of the time the other one is the same piece turned over: no turning makes it like them.
      const over = names.filter((one) => turnsOf(set[one]).length === 3 && [0, 1, 2, 3].every((q) => !same(turned(flipped(set[one]), q), settle(set[one]))))[0];
      if (m.rand() < 0.5 && over) {
        const color = m.shuffle(COLORS)[0];
        const three = m.shuffle([0, 1, 2, 3]).slice(0, 3).map((q) => piece(turned(set[over], q), color));
        return Object.assign(choose(m, step, piece(turned(flipped(set[over]), m.int(0, 3)), color), three), { why: LINES.oddOver });
      }
      const other = names.find((one) => one !== main);
      const color = m.shuffle(COLORS)[0];
      const three = m.shuffle([0, 1, 2, 3]).slice(0, 3).map((q) => piece(turned(set[main], q), color));
      return Object.assign(choose(m, step, piece(turned(set[other], m.int(0, 3)), color), three), { why: LINES.oddTurn });
    }
    for (;;) {
      const [group, away] = m.shuffle(Object.keys(GROUPS));
      const names = m.shuffle(Object.keys(GROUPS[group])).slice(0, 3);
      const odd = m.shuffle(Object.keys(GROUPS[away]))[0];
      if (!colorMisleads(names.concat(odd), odd)) return Object.assign(choose(m, step, pic(odd), names.map((name) => pic(name))), { why: groupLine(group) });
    }
  }

  // ---------- 猜猜是誰 ----------
  // What each picture shows and what every child knows about it (it flies, it is bigger than
  // a rabbit; not than 「你」, TY, 2026-12-25: 「問題用他比你大 搞不懂你是誰 應該要用他比兔子大隻」).
  // main: the colour anyone would name; maybe: colours a child could also name. A clue that could be argued about for one of
  // the pictures (unsure, or a colour in maybe) is never used in that question.
  const ANIMALS = {
    duck: { main: "yellow", maybe: ["blue"], has: ["wings"], unsure: ["neck", "fly", "feet", "big"] },
    bird: { main: "blue", maybe: ["white"], has: ["wings", "fly", "feet"], unsure: ["big"] },
    bee: { maybe: ["yellow", "brown", "white"], has: ["wings", "stripes", "fly"], unsure: ["feet"] },
    butterfly: { maybe: ["pink", "blue", "yellow", "brown"], has: ["wings", "fly"], unsure: ["spots", "stripes", "feet"] },
    frog: { main: "green", maybe: [], has: ["feet"] },
    turtle: { main: "green", maybe: [], has: ["shell", "feet"], unsure: ["spots", "neck", "stripes", "big"] },
    snail: { maybe: ["brown", "green", "yellow"], has: ["shell"], unsure: ["neck", "ears", "stripes", "feet"] },
    snake: { main: "green", maybe: [], has: [], unsure: ["stripes", "spots", "neck", "big"] },
    rabbit: { main: "white", maybe: [], has: ["ears", "feet"], unsure: ["big"] },
    sheep: { main: "white", maybe: ["pink", "yellow"], has: ["big", "feet"], unsure: ["ears"] },
    pig: { main: "pink", maybe: [], has: ["big", "feet"], unsure: ["nose"] },
    bear: { main: "brown", maybe: [], has: ["big", "feet"] },
    monkey: { main: "brown", maybe: ["yellow"], has: ["feet"], unsure: ["ears", "big"] },
    elephant: { maybe: ["blue", "white"], has: ["nose", "big", "feet"], unsure: ["ears"] },
    giraffe: { maybe: ["yellow", "brown"], has: ["neck", "spots", "big", "feet"], unsure: ["ears", "nose"] },
    zebra: { maybe: ["white"], has: ["stripes", "big", "feet"], unsure: ["ears", "neck", "nose"] },
    tiger: { maybe: ["yellow", "brown", "white"], has: ["stripes", "big", "feet"] },
    ladybug: { maybe: ["green"], has: ["spots", "fly"], unsure: ["wings", "shell", "feet"] },
  };
  const TRAITS = {
    wings: ["牠有翅膀。", "牠沒有翅膀。"],
    ears: ["牠的耳朵長長的。", "牠的耳朵不長。"],
    nose: ["牠的鼻子長長的。", "牠的鼻子不長。"],
    neck: ["牠的脖子長長的。", "牠的脖子不長。"],
    shell: ["牠有殼。", "牠沒有殼。"],
    stripes: ["牠身上有條紋。", "牠身上沒有條紋。"],
    spots: ["牠身上有點點。", "牠身上沒有點點。"],
    fly: ["牠會飛。", "牠不會飛。"],
    big: ["牠比兔子大隻。", "牠比兔子小隻。"],
    feet: ["牠有腳。", "牠沒有腳。"],
  };
  const CLUE_COLORS = { yellow: "黃色", green: "綠色", blue: "藍色", white: "白色", pink: "粉紅色", brown: "咖啡色" };
  const CLUES = Object.keys(TRAITS).map((key) => ({ key, kind: "trait" })).concat(Object.keys(CLUE_COLORS).map((key) => ({ key, kind: "color" })));
  // true, false, or null when it could be argued about.
  function fact(name, key) {
    const animal = ANIMALS[name];
    if (TRAITS[key]) return (animal.unsure || []).includes(key) ? null : animal.has.includes(key);
    if (animal.main === key) return true;
    return animal.maybe.includes(key) ? null : false;
  }
  function clueLine({ key, yes }) {
    if (TRAITS[key]) return TRAITS[key][yes ? 0 : 1];
    return yes ? `牠是${CLUE_COLORS[key]}的。` : `牠不是${CLUE_COLORS[key]}的。`;
  }
  const fits = (name, clue) => fact(name, clue.key) === clue.yes;

  // Surely not this one. A clue that could be argued about for an animal never rules it out.
  const outBy = (name, clue) => fact(name, clue.key) === !clue.yes;

  // Clue sets for one of these animals: together they leave only it, and none can be spared.
  // loose (困難, six animals): a clue may be unsure for one or two of the others, if another clue
  // surely rules them out.
  function clueSets(names, who, count, needNo, loose) {
    // 「牠比兔子大隻」 is never said with the rabbit itself among the cards.
    const clues = CLUES.filter(({ key }) => !(key === "big" && names.includes("rabbit")) && fact(who, key) !== null && names.filter((name) => fact(name, key) === null).length <= (loose ? 2 : 0))
      .map(({ key }) => ({ key, yes: fact(who, key) }))
      .filter((clue) => names.some((name) => outBy(name, clue)));
    const left = (set) => names.filter((name) => !set.some((clue) => outBy(name, clue)));
    const out = [];
    const grow = (set, from) => {
      if (set.length === count) {
        if (left(set).length !== 1) return;
        if (count > 1 && set.some((clue) => left(set.filter((other) => other !== clue)).length === 1)) return;
        const no = set.filter((clue) => !clue.yes).length;
        if (needNo ? no >= 1 && no < count : no === 0 || count > 1) out.push(set);
        return;
      }
      for (let i = from; i < clues.length; i += 1) grow(set.concat(clues[i]), i + 1);
    };
    grow([], 0);
    // The clue that fits most animals comes first, so the next one still has work to do.
    return out.map((set) => set.slice().sort((a, b) => left([b]).length - left([a]).length || (a.yes ? 0 : 1) - (b.yes ? 0 : 1)));
  }
  function makeWho(m, level, teach) {
    const easy = teach || level.id === 1;
    const all = Object.keys(ANIMALS);
    for (;;) {
      // The animal first, so that each comes up about as often, then others that make a good question.
      const who = m.shuffle(all)[0];
      const count = easy ? 1 : level.id === 2 ? 2 : 3;
      for (let tries = 0; tries < 60; tries += 1) {
        const names = [who].concat(m.shuffle(all.filter((name) => name !== who)).slice(0, (teach ? 2 : level.id === 3 ? 6 : level.cards) - 1));
        const sets = clueSets(names, who, count, !easy, level.id === 3);
        if (sets.length) return choose(m, { type: "who", key: "who", clues: m.shuffle(sets)[0] }, pic(who), names.slice(1).map((name) => pic(name)));
      }
    }
  }

  // ---------- all kinds ----------
  const MAKERS = { blocks: makeBlocks, gap: makeGap, turn: makeTurn, pattern: makePattern, odd: makeOdd, who: makeWho };
  function make(key, m, level, teach) {
    const step = MAKERS[key](m, level, teach);
    if (teach) step.teach = true;
    return step;
  }

  function ask(step) {
    if (step.type === "blocks") return [LINES.howManyBlocks];
    if (step.type === "gap") return [LINES.gapAsk];
    if (step.type === "turn") return [LINES.turnAsk];
    if (step.type === "pattern") return [step.at === step.row.length - 1 ? LINES.patternNext : LINES.patternGap];
    if (step.type === "odd") return [step.options[0].k === "piece" ? LINES.oddTurnAsk : LINES.oddAsk];
    return step.clues.map(clueLine).concat(LINES.whoAsk);
  }
  function prompt(step) {
    if (step.type === "stack") return [LINES.stack];
    if (!step.teach) return ask(step);
    if (step.type === "who") return ask(step).concat(LINES.glow);
    return [{ gap: LINES.gapShow, turn: LINES.turnShow, pattern: LINES.patternShow, odd: LINES.oddShow }[step.type], LINES.glow];
  }
  function answer(step) {
    if (step.type === "blocks") return (step.hidden ? [hiddenLine(step.hidden)] : []).concat(haveBlocks(step.n));
    if (step.type === "gap") return [pieceLine(step.options[Number(step.right)])];
    if (step.type === "turn") return [LINES.turnRight];
    if (step.type === "pattern") return [LINES.patternRight];
    if (step.type === "odd") return [step.why];
    return [LINES.whoRight];
  }
  // After a wrong tap: something that helps, then the question again.
  function miss(step, value) {
    if (step.type === "blocks") return [Number(value) === step.n - step.hidden && step.hidden ? LINES.hiddenMiss : LINES.countAgain, LINES.howManyBlocks];
    if (step.type === "who") {
      const tapped = step.options[Number(value)].pic;
      return [clueLine(step.clues.find((clue) => outBy(tapped, clue))), LINES.whoAsk];
    }
    return [LINES.lookAgain].concat(ask(step));
  }
  // The answer is shown: a pile is taken apart and counted.
  function show(step) {
    if (step.type === "blocks") return [LINES.takeApart].concat(ZH.slice(1, step.n + 1), haveBlocks(step.n));
    return null;
  }

  function lines() {
    const out = Object.values(LINES);
    for (let n = 1; n <= 10; n += 1) out.push(haveBlocks(n));
    for (let n = 1; n <= 4; n += 1) out.push(hiddenLine(n));
    Object.keys(GROUPS).forEach((group) => out.push(groupLine(group)));
    CLUES.forEach(({ key }) => out.push(clueLine({ key, yes: true }), clueLine({ key, yes: false })));
    gapPieces().forEach((spec) => out.push(rowLine(spec), colLine(spec), pieceLine(spec)));
    return Array.from(new Set(out));
  }
  function pics() {
    return Array.from(new Set(PATTERN_PICS.concat(Object.keys(ANIMALS), ...Object.keys(GROUPS).map((group) => Object.keys(GROUPS[group])))));
  }

  return {
    IDEAS, KEYS: IDEAS.map((idea) => idea.key), LINES, lines, pics, make, ask, prompt, answer, miss, show, haveBlocks, clueLine, fact, fits, outBy,
    piles, blocksOf, picture, seenBlocks, turned, flipped, settle, PIECES, GROUPS, groupOf, colorOf, ANIMALS, CLUES, HIGH,
    choose, same, shape, pic, piece, rowLine, colLine, pieceLine, PATTERN_PICS, PIC_NAMES, SHAPES, COLORS,
  };
});
