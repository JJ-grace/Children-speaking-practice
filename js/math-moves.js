(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-hands.js") : root.BOBO.mathHands, inNode ? require("./logic.js") : root.BOBO.logic);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathMoves = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, logic) {
  // js/math-hands.js with nine kinds more (the sketches 65 to 73; TY, 2026-12-29 and 30: 「數學邏輯題型多想10種」「不要74」).
  // Most of them have many questions each, since the children had met nearly every kind by then.
  //   every  每一隻都有: which picture the words fit: every one, none, all but one         簡單 too
  //   stars  只能踩星星: the one way that has only stars; 困難: a star and a moon by turns   簡單 too
  //   fist   猜拳: who won; then what beats (or loses to) it; 困難: four at once             簡單 too
  //   seats  換位子: two of a row change places; 困難: twice                                 簡單 too
  //   lamps  燈反過來: what is lit goes out, what is dark is lit; 困難: nine windows
  //   ferris 摩天輪: who comes to the lowest place; 困難: eight cabins, up to four steps
  //   park   車子要出去: which car has to go first; 困難: also when that one is shut in too
  //   pipe   接水管: the piece that joins the tap to the bucket; 困難: a longer way
  //   sorted 怎麼分的: what the things on a plate have in common                             困難
  // js/math-moves-art.js draws them.
  const { choose, same } = logic;
  const { zh, pickOne, COLOR_NAMES } = base;
  const zhOf = (n) => (n === 2 ? "兩" : zh(n));
  const IDEAS = [
    { key: "every", name: "都有嗎", deck: "party" },
    { key: "fist", name: "猜拳", deck: "party" },
    { key: "stars", name: "踩星星", deck: "walk" },
    { key: "seats", name: "換位子", deck: "walk" },
    { key: "lamps", name: "開關燈", deck: "moves", from: 2 },
    { key: "ferris", name: "摩天輪", deck: "moves", from: 2 },
    { key: "park", name: "車子出去", deck: "moves", from: 2 },
    { key: "pipe", name: "接水管", deck: "moves", from: 2 },
    { key: "sorted", name: "怎麼分", deck: "moves", from: 3 },
  ];
  const KEYS = IDEAS.map((idea) => idea.key);
  const { lookAgain } = base.LINES;
  const LINES = {
    doneParty: "你好棒，都有嗎和猜拳的題目做完了！",
    doneWalk: "你好棒，踩星星和換位子的題目做完了！",
    everyAll: "這一張，每一隻都有。",
    everyNone: "這一張，每一隻都沒有。",
    everyBut: "這一張，只有一隻沒有。",
    everyOne: "這一張，只有一隻有。",
    starsAsk: "小熊從旗子出發，只能踩星星，會走到誰的家？",
    turnsAsk: "小熊從旗子出發，星星和月亮輪流踩，會走到誰的家？",
    wonAsk: "牠們在猜拳，誰贏了？",
    winAsk: "大家一起猜拳，只有一隻贏，是誰？",
    loseAsk: "大家一起猜拳，只有一隻輸，是誰？",
    seatsAsk: "換好以後，是哪一張？",
    seatsOnce: "只有牠們兩個交換，別的不動。",
    seatsTwice: "一次一次慢慢換，就不會弄錯。",
    lampsAsk: "亮的關掉，暗的打開，會變成哪一個？",
    lampsIs: "亮的變暗了，暗的變亮了。",
    parkAsk: "紅色車子要開出去，哪一台車要先開走？",
    parkFirst: "紅色車子要開出去，哪一台車要第一個開走？", // 困難: two cars may have to go before the red one
    pipeAsk: "水管不能換方向，放哪一塊，水才會流到水桶？",
    pipeIs: "接好了，水流到水桶裡了。",
    sortedAsk: "同一盤裡面，都有一樣的地方。",
    sortedAsk2: "上面這一個，要放哪一盤？",
  };
  // Animals known by sight (img/zhuyin).
  const NAMES = { cat: "小貓", dog: "小狗", rabbit: "小兔子", bear: "小熊", pig: "小豬", frog: "青蛙", panda: "熊貓", monkey: "猴子", elephant: "大象", penguin: "企鵝" };
  const ANIMALS = Object.keys(NAMES);

  // A generator of its own, so that a board can be tried again and again also where m.rand always gives the same (js/math.js look).
  function own(m) {
    let a = m.int(1, 2147483000);
    const rand = () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; };
    rand();
    const int = (low, high) => low + Math.floor(rand() * (high - low + 1));
    const shuffle = (list) => { const out = list.slice(); for (let i = out.length - 1; i > 0; i -= 1) { const j = int(0, i); [out[i], out[j]] = [out[j], out[i]]; } return out; };
    return { rand, int, shuffle };
  }
  const TRIES = 600;
  // The first that is good; a board that is known to be when none was.
  function tried(make, known) {
    for (let i = 0; i < TRIES; i += 1) { const it = make(); if (it) return it; }
    return known;
  }
  const lower = (level, teach) => (teach ? 1 : level.id);

  // ---------- 每一隻都有 ----------
  const CROWD = ["rabbit", "cat", "dog", "bear"];
  const GIFTS = { balloon: "氣球", apple: "蘋果", flower: "花", "ice-cream": "冰淇淋" };
  const GIFT_NAMES = Object.keys(GIFTS);
  const WANTS = {
    all: (who, what) => `哪一張圖，每一隻${who}都有${what}？`,
    none: (who, what) => `哪一張圖，每一隻${who}都沒有${what}？`,
    but: (who, what) => `哪一張圖，只有一隻${who}沒有${what}？`,
    one: (who, what) => `哪一張圖，只有一隻${who}有${what}？`,
  };
  const WANT_ANSWERS = { all: LINES.everyAll, none: LINES.everyNone, but: LINES.everyBut, one: LINES.everyOne };
  const WANTS_OF = { 1: ["all", "none"], 2: ["all", "none", "but"], 3: ["all", "none", "but", "one"] };
  const CROWDS = { 1: 3, 2: 4, 3: 5 };
  const everyAsk = ({ want, who, what }) => WANTS[want](NAMES[who], GIFTS[what]);
  const wantedOf = (want, n) => ({ all: n, none: 0, but: n - 1, one: 1 }[want]);
  function makeEvery(m, level, teach) {
    const n = CROWDS[lower(level, teach)];
    const wants = WANTS_OF[lower(level, teach)];
    const { row, name } = teach ? { row: ["all", "rabbit"], name: "every:all-rabbit" } : pickOne(m, wants.flatMap((want) => CROWD.map((who) => [want, who])), (one) => `every:${one.join("-")}`);
    const [want, who] = row;
    const what = teach ? "balloon" : m.shuffle(GIFT_NAMES)[0];
    const it = wantedOf(want, n);
    // The nearest wrong one is always there: one more, or one fewer.
    const near = m.shuffle([it - 1, it + 1].filter((k) => k >= 0 && k <= n));
    const others = near.concat(m.shuffle(Array.from({ length: n + 1 }, (_, k) => k).filter((k) => k !== it && !near.includes(k)))).slice(0, (teach ? 2 : level.cards) - 1);
    const card = (k) => { const have = m.shuffle(Array.from({ length: n }, (_, i) => i)).slice(0, k); return { k: "crowd", who, what, has: Array.from({ length: n }, (_, i) => (have.includes(i) ? 1 : 0)) }; };
    return choose(m, { type: "every", key: "every", want, who, what, note: name }, card(it), others.map(card));
  }

  // ---------- 只能踩星星 ----------
  // cells[row][column] is the form on it; the walk begins at the flag beside [start, 0] and ends at the one home that it can
  // get to. Homes stand beside the field: { who, row, side }, side 1 on the right, 0 on the left.
  const FIELDS = { 1: { rows: 4, cols: 4, homes: 2, least: 4 }, 2: { rows: 4, cols: 5, homes: 3, least: 6 }, 3: { rows: 5, cols: 5, homes: 4, least: 7 } };
  const HOSTS = ["cat", "dog", "rabbit", "frog", "pig", "panda"];
  const OTHERS = ["heart", "circle", "triangle"];
  const STEPS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const nextForm = (form, turns) => (turns ? (form === "star" ? "moon" : "star") : "star");
  // Every square that can be got to from the flag, each with the one it is stepped on from.
  function reach({ cells, start, turns }) {
    if (cells[start][0] !== "star") return new Map();
    const seen = new Map([[`${start},0`, null]]);
    const wait = [[start, 0]];
    while (wait.length) {
      const [r, c] = wait.shift();
      STEPS.forEach(([dr, dc]) => {
        const [y, x] = [r + dr, c + dc];
        if (!cells[y] || cells[y][x] !== nextForm(cells[r][c], turns) || seen.has(`${y},${x}`)) return;
        seen.set(`${y},${x}`, `${r},${c}`);
        wait.push([y, x]);
      });
    }
    return seen;
  }
  const doorOf = (home, cols) => `${home.row},${home.side ? cols - 1 : 0}`;
  function starsField({ rows, cols, homes: many, least }, g, turns) {
    const start = g.rand() < 0.5 ? rows - 1 : 0;
    const far = rows - 1 - start;
    // Two rows apart at least, and the one on the left far from the flag.
    const right = rows > 4 ? [0, 2, 4] : [0, g.rand() < 0.5 ? 2 : 3];
    const places = right.map((row) => ({ row, side: 1 })).concat({ row: far, side: 0 });
    const homes = g.shuffle(places).slice(0, many);
    const [goal] = homes;
    const doors = homes.slice(1).map((home) => doorOf(home, cols));
    const way = [[start, 0]];
    const on = new Set([`${start},0`]);
    while (`${way[way.length - 1]}` !== doorOf(goal, cols)) {
      const [r, c] = way[way.length - 1];
      const free = g.shuffle(STEPS).map(([dr, dc]) => [r + dr, c + dc]).filter(([y, x]) => y >= 0 && y < rows && x >= 0 && x < cols && !on.has(`${y},${x}`) && !doors.includes(`${y},${x}`)
        // It never comes beside itself again, so there is no short cut.
        && STEPS.filter(([dy, dx]) => on.has(`${y + dy},${x + dx}`)).length === 1);
      if (!free.length || way.length > 11) return null;
      way.push(free[0]);
      on.add(`${free[0]}`);
    }
    if (way.length < least) return null;
    const cells = Array.from({ length: rows }, () => Array(cols).fill(""));
    way.forEach(([r, c], i) => { cells[r][c] = turns && i % 2 ? "moon" : "star"; });
    // On the other squares more stars (and moons), but none that could be stepped on from the way, not even across a corner.
    g.shuffle(Array.from({ length: rows * cols }, (_, i) => [Math.floor(i / cols), i % cols])).filter(([r, c]) => !cells[r][c]).forEach(([r, c]) => {
      const beside = way.filter(([y, x]) => Math.abs(y - r) <= 1 && Math.abs(x - c) <= 1).map(([y, x]) => nextForm(cells[y][x], turns));
      const free = (turns ? g.shuffle(["star", "moon"]) : ["star"]).find((form) => !beside.includes(form) && !(r === start && c === 0));
      cells[r][c] = free && g.rand() < 0.8 ? free : OTHERS[g.int(0, 2)];
    });
    return { cells, start, turns, homes, goal, way };
  }
  const homeLine = (who) => `走到${NAMES[who]}的家。`;
  function makeStars(m, level, teach) {
    const g = own(m);
    const size = FIELDS[lower(level, teach)];
    const turns = level.id === 3 && !teach && m.rand() < 0.6;
    const field = tried(() => starsField(size, g, turns), null) || tried(() => starsField(FIELDS[1], g, false), null);
    const hosts = m.shuffle(HOSTS);
    const homes = field.homes.map((home, i) => Object.assign({ who: hosts[i] }, home));
    const step = { type: "stars", key: "stars", cells: field.cells, start: field.start, turns, homes, way: field.way, note: `stars:${turns ? "turns" : field.way.length}` };
    return choose(m, step, { k: "pic", pic: homes[0].who, n: 1 }, homes.slice(1).map((home) => ({ k: "pic", pic: home.who, n: 1 })));
  }

  // ---------- 猜拳 ----------
  const HANDS_NAMES = { rock: "石頭", scissors: "剪刀", paper: "布" };
  const SHOWN = Object.keys(HANDS_NAMES);
  const BEATS = { rock: "scissors", scissors: "paper", paper: "rock" };
  const beaterOf = (hand) => SHOWN.find((one) => BEATS[one] === hand);
  const ruleOf = (hand) => `${HANDS_NAMES[hand]}贏${HANDS_NAMES[BEATS[hand]]}。`;
  const PLAYERS = ["cat", "dog", "rabbit", "bear", "pig", "panda"];
  const ASKERS = PLAYERS.slice(0, 4);
  const beatAsk = (who, hand, lose) => `${NAMES[who]}出${HANDS_NAMES[hand]}，出哪一個會${lose ? "輸" : "贏"}？`;
  const wonLine = (who, lose) => `${NAMES[who]}${lose ? "輸" : "贏"}了。`;
  function makeFist(m, level, teach) {
    const { row, name } = teach ? { row: ["won", "rock"], name: "fist:won-rock" }
      : pickOne(m, ({ 1: ["won"], 2: ["beat", "lose", "win"], 3: ["win", "last"] }[level.id]).flatMap((want) => SHOWN.map((hand) => [want, hand])), (one) => `fist:${one.join("-")}`);
    const [want, hand] = row; // the hand that wins
    if (want === "beat" || want === "lose") {
      // hand: the right card. What the animal shows loses to it, or beats it.
      const who = m.shuffle(ASKERS)[0];
      const lose = want === "lose";
      const shown = lose ? beaterOf(hand) : BEATS[hand];
      return choose(m, { type: "fist", key: "fist", want, who, shown, wins: lose ? shown : hand, note: name }, { k: "hand", hand }, SHOWN.filter((one) => one !== hand).map((one) => ({ k: "hand", hand: one })));
    }
    // One wins against all the others, or loses against them.
    const lose = want === "last";
    const count = teach ? 2 : level.cards;
    const who = m.shuffle(teach ? ["cat", "dog"] : PLAYERS).slice(0, count);
    const card = (one, i) => ({ k: "player", who: one, hand: lose === (i === 0) ? BEATS[hand] : hand });
    return choose(m, { type: "fist", key: "fist", want, wins: hand, note: name }, card(who[0], 0), who.slice(1).map((one, i) => card(one, i + 1)));
  }

  // ---------- 換位子 ----------
  const SITTERS = ["cat", "dog", "rabbit", "bear", "pig", "frog"];
  // Always named in the order of SITTERS, so that two animals have one recording.
  const inOrder = (pair) => pair.slice().sort((a, b) => SITTERS.indexOf(a) - SITTERS.indexOf(b));
  const pairOf = (pair) => inOrder(pair).map((who) => NAMES[who]).join("和");
  const swapLine = (pair, at) => `${pairOf(pair)}${["換位子，", "先換位子，", "再換位子，"][at]}`;
  const swapped = (row, [a, b]) => row.map((who) => (who === a ? b : who === b ? a : who));
  function makeSeats(m, level, teach) {
    const n = teach || level.id === 1 ? 3 : 4;
    const row = m.shuffle(SITTERS).slice(0, n);
    const pairs = row.flatMap((a, i) => row.slice(i + 1).map((b) => [a, b]));
    const twice = level.id === 3 && !teach;
    // The second time one of the two goes on, and the other stays where it is now.
    const [first] = m.shuffle(pairs);
    const [second] = m.shuffle(pairs.filter((pair) => pair.filter((who) => first.includes(who)).length === 1));
    const swaps = (twice ? [first, second] : [first]).map(inOrder);
    const card = (list) => ({ k: "seats", row: list });
    const end = swaps.reduce(swapped, row);
    // Nobody moved, only the first (or only the second) time, or two others changed.
    const near = twice ? [swapped(row, first), swapped(row, second), swapped(swapped(row, second), first)] : [];
    const wrong = [];
    near.concat([row], m.shuffle(pairs.map((pair) => swapped(row, pair)))).forEach((list) => { if (!same(list, end) && !wrong.some((one) => same(one, list))) wrong.push(list); });
    return choose(m, { type: "seats", key: "seats", row, swaps, note: `seats:${swaps.map((pair) => pair.join("-")).join("-")}` }, card(end), wrong.slice(0, (teach ? 2 : level.cards) - 1).map(card));
  }

  // ---------- 燈反過來 ----------
  const flippedAll = (on) => on.map((one) => 1 - one);
  function makeLamps(m, level, teach) {
    const cols = level.id === 3 && !teach ? 3 : 2;
    const n = cols * 3;
    const all = Array.from({ length: n }, (_, i) => i);
    const lit = teach ? [0, 3] : m.shuffle(all).slice(0, m.int(2, n - 2));
    const on = all.map((i) => (lit.includes(i) ? 1 : 0));
    const end = flippedAll(on);
    const but = (list) => end.map((one, i) => (list.includes(i) ? 1 - one : one));
    // As it was; right but for one or two windows.
    const wrong = [on];
    const some = cols === 3 ? 1 : 2;
    const spots = m.shuffle(all);
    for (let i = 0; i + some <= n; i += 1) { const one = but(spots.slice(i, i + some)); if (!wrong.some((other) => same(other, one)) && !same(one, end)) wrong.push(one); }
    const card = (list) => ({ k: "lamps", cols, on: list });
    return choose(m, { type: "lamps", key: "lamps", cols, on, note: `lamps:${on.join("")}` }, card(end), wrong.slice(0, (teach ? 2 : level.cards) - 1).map(card));
  }

  // ---------- 摩天輪 ----------
  // riders[i] sits i places from the lowest one, the way the wheel turns. way 1: like a clock.
  const RIDERS = ANIMALS;
  const ferrisAsk = (by) => `摩天輪照箭頭轉${zhOf(by)}格，誰會轉到最下面？`;
  const lowLine = (who) => `${NAMES[who]}轉到最下面了。`;
  function makeFerris(m, level, teach) {
    const n = level.id === 3 && !teach ? 8 : 6;
    const { row: by, name } = teach ? { row: 1, name: "ferris:1" } : pickOne(m, n === 8 ? [2, 3, 4] : [1, 2, 3], (one) => `ferris:${one}`);
    const way = teach || m.rand() < 0.5 ? 1 : -1;
    const riders = m.shuffle(RIDERS).slice(0, n);
    // The one that would come if it turned the other way or one step more or less, and the one that is there now.
    const near = [n - by].concat(m.shuffle([by - 1, by + 1])).map((i) => (i + n) % n).filter((i, at, list) => i !== by && list.indexOf(i) === at);
    const card = (i) => ({ k: "pic", pic: riders[i], n: 1 });
    return choose(m, { type: "ferris", key: "ferris", riders, by, way, note: name }, card(by), near.concat([0, by + 2].filter((i) => !near.includes(i % n) && i % n !== by).map((i) => i % n)).slice(0, (teach ? 2 : level.cards) - 1).map(card));
  }

  // ---------- 車子要出去 ----------
  // cars: { color, x, y, down }, each two squares long, [x, y] its left or upper one; the red one stands in EXIT and leaves to the right.
  const LOT = [6, 5];
  const EXIT = 2;
  const CAR_NAMES = Object.assign({}, COLOR_NAMES, { purple: "紫色" });
  const CAR_COLORS = ["blue", "yellow", "green", "purple"];
  const LONG = 2;
  const squaresOf = ({ x, y, down }) => Array.from({ length: LONG }, (_, i) => (down ? `${x},${y + i}` : `${x + i},${y}`));
  // How far a car can go one way and the other, along the way it stands: every place it can get to.
  function slides(cars, car) {
    const taken = new Set(cars.filter((one) => one !== car).flatMap(squaresOf));
    const out = [];
    [-1, 1].forEach((way) => {
      for (let i = way; ; i += way) {
        const to = car.down ? Object.assign({}, car, { y: car.y + i }) : Object.assign({}, car, { x: car.x + i });
        const inside = squaresOf(to).every((one) => { const [x, y] = one.split(",").map(Number); return x >= 0 && y >= 0 && x < LOT[0] && y < LOT[1]; });
        if (!inside || squaresOf(to).some((one) => taken.has(one))) return;
        out.push(to);
      }
    });
    return out;
  }
  const redOf = (cars) => cars.find((car) => car.color === "red");
  // The cars that stand between the red one and the way out.
  const inTheWay = (cars) => { const red = redOf(cars); return cars.filter((car) => car !== red && squaresOf(car).some((one) => { const [x, y] = one.split(",").map(Number); return y === EXIT && x > red.x; })); };
  const moved = (cars, car, to) => cars.map((one) => (one === car ? to : one));
  // The nearest places first.
  const nearFirst = (car, list) => list.slice().sort((a, b) => Math.abs(a.x - car.x) + Math.abs(a.y - car.y) - Math.abs(b.x - car.x) - Math.abs(b.y - car.y));
  // The moves until the red one can leave, one or two: every way to begin with, [color, to, then color, then to].
  function waysOut(cars) {
    const free = (list) => !inTheWay(list).length;
    const one = [];
    const two = [];
    cars.filter((car) => car.color !== "red").forEach((car) => nearFirst(car, slides(cars, car)).forEach((to) => {
      const now = moved(cars, car, to);
      if (free(now)) { one.push([{ color: car.color, to }]); return; }
      now.filter((next) => next.color !== "red" && next.color !== car.color).forEach((next) => nearFirst(next, slides(now, next)).forEach((there) => { if (free(moved(now, next, there))) two.push([{ color: car.color, to }, { color: next.color, to: there }]); }));
    }));
    return one.length ? one : two;
  }
  function parkLot(g, others, twice) {
    const cars = [{ color: "red", x: 0, y: EXIT, down: false }];
    const taken = new Set(squaresOf(cars[0]));
    const colors = g.shuffle(CAR_COLORS).slice(0, others);
    for (let i = 0; i < others; i += 1) {
      const down = i === 0 || g.rand() < 0.5;
      const car = { color: colors[i], x: i === 0 ? g.int(3, 5) : g.int(0, down ? 5 : 4), y: i === 0 ? g.int(1, 2) : g.int(0, down ? 3 : 4), down };
      if (squaresOf(car).some((one) => taken.has(one))) return null;
      squaresOf(car).forEach((one) => taken.add(one));
      cars.push(car);
    }
    const shut = inTheWay(cars);
    if (shut.length !== 1 || slides(cars, shut[0]).some((to) => !inTheWay(moved(cars, shut[0], to)).length) === twice) return null;
    const ways = waysOut(cars);
    if (!ways.length || ways[0].length !== (twice ? 2 : 1) || new Set(ways.map((way) => way[0].color)).size !== 1) return null;
    return { cars, moves: ways[0] };
  }
  const KNOWN_LOT = { cars: [{ color: "red", x: 0, y: 2, down: false }, { color: "blue", x: 3, y: 1, down: true }, { color: "yellow", x: 1, y: 0, down: false }, { color: "green", x: 2, y: 3, down: true }, { color: "purple", x: 4, y: 4, down: false }] };
  const blockLine = (color) => `${CAR_NAMES[color]}車子擋住了，要先開走。`;
  const firstLine = (color) => `${CAR_NAMES[color]}車子先開，`;
  const thenLine = (color) => `${CAR_NAMES[color]}車子才能走。`;
  function makePark(m, level, teach) {
    const g = own(m);
    const count = teach ? 2 : level.cards;
    const twice = level.id === 3 && !teach && m.rand() < 0.6;
    const known = () => { const cars = KNOWN_LOT.cars.slice(0, count + 1); return { cars, moves: waysOut(cars)[0] }; };
    const { cars, moves } = teach ? known() : tried(() => parkLot(g, count, twice), null) || known();
    const card = (color) => ({ k: "auto", color });
    const it = moves[0].color;
    return choose(m, { type: "park", key: "park", cars, moves, hard: level.id === 3 && !teach, flip: !teach && m.rand() < 0.5, note: `park:${moves.length}-${it}` }, card(it), cars.map((car) => car.color).filter((color) => color !== it && color !== "red").map(card));
  }

  // ---------- 接水管 ----------
  // The water comes in from the left at [0, in] and never has to go up. way: the squares it goes through; the bucket stands
  // under the last one. A piece is the two sides it is open at, in the order l, r, u, d.
  const PIPES = { 1: [3, 3], 2: [4, 3], 3: [4, 4] };
  const PIECE_KINDS = ["lr", "ud", "lu", "ld", "ru", "rd"];
  const SIDES_OF = { "1,0": "r", "-1,0": "l", "0,1": "d" };
  const BACK = { r: "l", l: "r", d: "u" };
  const joined = (a, b) => Array.from("lrud").filter((side) => side === a || side === b).join("");
  // What each square of the way needs, from the side the water comes in to the side it leaves by.
  function piecesNeeded(way) {
    return way.map(([x, y], i) => {
      const next = way[i + 1] || [x, y + 1];
      const out = SIDES_OF[`${next[0] - x},${next[1] - y}`];
      const from = i ? BACK[SIDES_OF[`${x - way[i - 1][0]},${y - way[i - 1][1]}`]] : "l";
      return joined(from, out);
    });
  }
  function pipeWay(g, [cols, rows], least) {
    const way = [[0, 0]];
    const on = new Set(["0,0"]);
    for (;;) {
      const [x, y] = way[way.length - 1];
      if (way.length >= least && y < rows - 1 && g.rand() < 0.35) break;
      const free = g.shuffle([[1, 0], [-1, 0], [0, 1], [1, 0]]).map(([dx, dy]) => [x + dx, y + dy]).filter(([nx, ny]) => nx >= 0 && nx < cols && ny < rows - 1 && !on.has(`${nx},${ny}`));
      if (!free.length) break;
      way.push(free[0]);
      on.add(`${free[0]}`);
    }
    return way.length >= least ? way : null;
  }
  function makePipe(m, level, teach) {
    const g = own(m);
    const size = PIPES[lower(level, teach)];
    const way = teach ? [[0, 0], [1, 0], [1, 1]] : tried(() => pipeWay(g, size, level.id === 3 ? 6 : 3), level.id === 3 ? [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [1, 2]] : [[0, 0], [1, 0], [1, 1]]);
    const need = piecesNeeded(way);
    // Mostly a bend: a straight one is seen at once.
    const spots = way.map((_, i) => i).filter((i) => i > 0 || way.length < 3);
    const bends = spots.filter((i) => !["lr", "ud"].includes(need[i]));
    const gap = teach ? 1 : m.shuffle(bends.length && m.rand() < 0.75 ? bends : spots)[0];
    const it = need[gap];
    // A wrong one that is open at least where the water comes from is there too.
    const from = it.length && Array.from(it);
    const near = m.shuffle(PIECE_KINDS.filter((one) => one !== it && from.some((side) => one.includes(side))));
    const others = near.concat(m.shuffle(PIECE_KINDS.filter((one) => one !== it && !near.includes(one)))).slice(0, (teach ? 2 : level.cards) - 1);
    const card = (open) => ({ k: "tube", open });
    return choose(m, { type: "pipe", key: "pipe", size, way, gap, note: `pipe:${it}` }, card(it), others.map(card));
  }

  // ---------- 怎麼分的 ----------
  // A thing has a colour, a form and dots. On a plate one of the three is the same everywhere, on each plate another one;
  // the two others are mixed on every plate.
  const PARTS_OF = {
    color: ["red", "blue", "yellow", "green"], shape: ["star", "heart", "circle", "square"], dots: [1, 2, 3, 4],
  };
  const PART_NAMES = Object.keys(PARTS_OF);
  const FORM_NAMES = { star: "星星", heart: "愛心", circle: "圓形", square: "正方形" };
  const plateLine = (part, value) => `這一盤，都${part === "dots" ? `有${zhOf(value)}個點` : `是${part === "color" ? `${COLOR_NAMES[value]}的` : FORM_NAMES[value]}`}。`;
  function makeSorted(m, level, teach) {
    const { row: part, name } = teach ? { row: "color", name: "sorted:color" } : pickOne(m, PART_NAMES, (one) => `sorted:${one}`);
    const [a, b] = PART_NAMES.filter((one) => one !== part);
    const count = teach ? 2 : 3;
    const values = m.shuffle(PARTS_OF[part]).slice(0, count);
    const thing = (value, one, two) => ({ k: "token", [part]: value, [a]: one, [b]: two });
    const mix = (list) => m.shuffle(list).slice(0, 3);
    const itsOwn = [m.shuffle(PARTS_OF[a])[0], m.shuffle(PARTS_OF[b])[0]];
    // What is asked about is like nothing on its own plate but for the one thing, and like something on every other one.
    const plates = values.map((value, i) => {
      const [ones, twos] = [a, b].map((other, k) => (i ? [itsOwn[k]].concat(m.shuffle(PARTS_OF[other].filter((one) => one !== itsOwn[k])).slice(0, 2)) : mix(PARTS_OF[other].filter((one) => one !== itsOwn[k]))));
      const turn = m.int(1, 2);
      return { k: "dish", things: m.shuffle(ones.map((one, j) => thing(value, one, twos[(j + turn) % 3]))) };
    });
    return choose(m, { type: "sorted", key: "sorted", part, value: values[0], it: thing(values[0], ...itsOwn), note: name }, plates[0], plates.slice(1));
  }

  // ---------- all kinds ----------
  const MAKERS = { every: makeEvery, stars: makeStars, fist: makeFist, seats: makeSeats, lamps: makeLamps, ferris: makeFerris, park: makePark, pipe: makePipe, sorted: makeSorted };
  function make(key, m, level, teach, which) {
    if (!MAKERS[key]) return base.make(key, m, level, teach, which);
    const step = MAKERS[key](m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  const swapLines = (step) => step.swaps.map((pair, i) => swapLine(pair, step.swaps.length > 1 ? i + 1 : 0));
  function ask(step) {
    switch (step.key) {
      case "every": return [everyAsk(step)];
      case "stars": return [step.turns ? LINES.turnsAsk : LINES.starsAsk];
      case "fist": return [{ won: LINES.wonAsk, win: LINES.winAsk, last: LINES.loseAsk }[step.want] || beatAsk(step.who, step.shown, step.want === "lose")];
      case "seats": return swapLines(step).concat(LINES.seatsAsk);
      case "lamps": return [LINES.lampsAsk];
      case "ferris": return [ferrisAsk(step.by)];
      case "park": return [step.hard ? LINES.parkFirst : LINES.parkAsk];
      case "pipe": return [LINES.pipeAsk];
      case "sorted": return [LINES.sortedAsk, LINES.sortedAsk2];
      default: return base.ask(step);
    }
  }
  function askText(step) {
    switch (step.key) {
      case "every": return `哪一張，${{ all: "每一隻都有", none: "每一隻都沒有", but: "只有一隻沒有", one: "只有一隻有" }[step.want]}${GIFTS[step.what]}？`;
      case "stars": return step.turns ? "星星、月亮輪流踩，到誰的家？" : "只能踩星星，會走到誰的家？";
      case "fist": return { won: "誰贏了？", win: "只有一隻贏，是誰？", last: "只有一隻輸，是誰？" }[step.want] || ask(step)[0];
      case "seats": return LINES.seatsAsk;
      case "lamps": return "亮的關掉，暗的打開，是哪個？";
      case "ferris": return `轉${zhOf(step.by)}格，誰會到最下面？`;
      case "park": return step.hard ? "哪一台車要第一個開走？" : "哪一台車要先開走？";
      case "pipe": return "放哪一塊，水才會流到水桶？";
      case "sorted": return "這一個，要放哪一盤？";
      default: return base.askText(step);
    }
  }
  const prompt = ask;
  function answer(step) {
    const right = step.options && step.options[Number(step.right)];
    switch (step.key) {
      case "every": return [WANT_ANSWERS[step.want]];
      case "stars": return [homeLine(right.pic)];
      case "fist": return [ruleOf(step.wins)].concat(right.k === "player" ? wonLine(right.who, step.want === "last") : []);
      case "seats": return [step.swaps.length > 1 ? LINES.seatsTwice : LINES.seatsOnce];
      case "lamps": return [LINES.lampsIs];
      case "ferris": return [lowLine(right.pic)];
      case "park": return step.moves.length > 1 ? [firstLine(step.moves[0].color), thenLine(step.moves[1].color)] : [blockLine(step.moves[0].color)];
      case "pipe": return [LINES.pipeIs];
      case "sorted": return [plateLine(step.part, step.value)];
      default: return base.answer(step);
    }
  }
  const miss = (step) => (MAKERS[step.key] ? [lookAgain].concat(ask(step)) : base.miss(step));
  // Said in the explanation after a miss: which two change now.
  const show = (step) => (step.key === "seats" ? swapLines(step) : MAKERS[step.key] ? [] : base.show(step));
  // js/math-wide.js sayParts: which two animals are named.
  const sayParts = (step) => (step.key === "seats" ? step.swaps.map((_, i) => `swap${i}`).concat("ask") : base.sayParts(step));

  function lines() {
    const out = base.lines().concat(Object.values(LINES));
    CROWD.forEach((who) => GIFT_NAMES.forEach((what) => Object.keys(WANTS).forEach((want) => out.push(everyAsk({ want, who, what })))));
    HOSTS.forEach((who) => out.push(homeLine(who)));
    SHOWN.forEach((hand) => { out.push(ruleOf(hand)); ASKERS.forEach((who) => out.push(beatAsk(who, hand, false), beatAsk(who, hand, true))); });
    PLAYERS.forEach((who) => out.push(wonLine(who, false), wonLine(who, true)));
    SITTERS.forEach((a, i) => SITTERS.slice(i + 1).forEach((b) => [0, 1, 2].forEach((at) => out.push(swapLine([a, b], at)))));
    [1, 2, 3, 4].forEach((by) => out.push(ferrisAsk(by)));
    RIDERS.forEach((who) => out.push(lowLine(who)));
    CAR_COLORS.forEach((color) => out.push(blockLine(color), firstLine(color), thenLine(color)));
    PART_NAMES.forEach((part) => PARTS_OF[part].forEach((value) => out.push(plateLine(part, value))));
    return Array.from(new Set(out));
  }
  const pics = () => Array.from(new Set(base.pics().concat(ANIMALS, GIFT_NAMES.filter((one) => one !== "balloon"), "bucket")));

  return Object.assign({}, base, {
    MOVES: IDEAS, IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), MOVE_KEYS: KEYS, MOVE_LINES: LINES,
    ANIMAL_NAMES: NAMES, GIFTS, wantedOf, reach, doorOf, BEATS, HANDS_NAMES, swapped, flippedAll, LOT, EXIT, CAR_NAMES, slides, inTheWay, waysOut, moved, piecesNeeded, PARTS_OF, FORM_NAMES,
    make, ask, askText, prompt, answer, miss, show, sayParts, lines, pics,
  });
});
