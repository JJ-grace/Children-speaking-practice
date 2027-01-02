(function (root, factory) {
  const inNode = typeof require === "function";
  const api = factory(inNode ? require("./math-lift.js") : root.BOBO.mathLift, inNode ? require("./played.js") : root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mathTill = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (base, played) {
  // js/math-lift.js with one more game, 寵物開店 (TY, 2027-01-02: 「數學可以新增買東西的遊戲嗎 買不同東西 加起來多少錢 或是
  // 找錢 或是 可以買幾個」, 「先畫示意圖」, then all five kinds): the child keeps a shop and five customers come.
  //   pay     收錢: take the price out of the customer's purse
  //   total   一共多少: two things, press the sum on the till
  //   ten     剛好 10 元: choose things for the customer that cost 10 together; there are always two ways
  //   change  找錢: the customer pays with a 10, give back what is left
  //   many    能買幾個: how many at this price for this money
  // First the child says what is sold today. Whoever bought something uses it at once, so every sale ends differently.
  // Nothing is judged before the green button. First miss: a hint, and once more. Second miss: it is shown.
  // js/math-till-art.js draws it, js/math-till-play.js plays it.
  const IDEAS = [{ key: "till", name: "開店", deck: "row", once: true }];
  const KEYS = IDEAS.map((idea) => idea.key);

  // ---------- every number that sets how hard it is ----------
  const RULES = {
    SLIPS: 1, // so many wrong ones in the five still give the coin
    TRIES: 2, // the second miss at the same customer is shown
    // Who comes, by level. 簡單 knows only coins of 1; at 困難 all five kinds come.
    PLAN: { 1: ["pay", "pay", "pay", "pay", "pay"], 2: ["pay", "total", "ten", "pay", "ten"], 3: ["pay", "change", "ten", "many", "total"] },
    PAY: { 1: [1, 2, 3, 4, 5], 2: [5, 6, 7, 8, 9, 10], 3: [11, 12, 13, 14, 15, 16, 17, 18, 19] },
    PURSE: { 1: [1, 1, 1, 1, 1, 1], 2: [5, 5, 1, 1, 1, 1, 1], 3: [10, 5, 5, 1, 1, 1, 1] },
    TOTAL: { 2: [4, 10], 3: [11, 18] }, // the sum, from and to; one thing costs 2 to 9
    TEN: { 2: 2, 3: 3 }, // how many things are chosen
    CHANGE: [3, 4, 5, 6, 7, 8, 9], // what the thing costs when a 10 is given
    DRAWER: [5, 1, 1, 1, 1, 1, 1, 1, 1, 1], // what can be taken out of it
    MANY: [[2, 6], [2, 7], [2, 9], [3, 8], [3, 9], [3, 10], [4, 8], [4, 9], [4, 10]], // price, money: two to four of them
    STOCK: 5,
  };
  // How long things take (ms): a coin flies, the sale is done, the customer uses it, a hint stays, what is shown stays.
  const MS = { fly: 380, paid: 700, use: 2600, hint: 2400, tell: 2600, open: 900 };
  // A turn of its own, by turns with the three others: still two rounds of five have one of them, so that the memory
  // games do not get rarer.
  const TURN = { KEYS: ["till"].concat(base.TURN.KEYS), CHANCE: base.TURN.CHANCE.concat(2 / 5) };

  // ---------- what is sold ----------
  // Clothes are those of 打扮 (js/wear-art.js); the others stand under the pet, over it or beside it. Things that are
  // bought together need places that go together (fits).
  const wear = (id, place, name) => ({ id, wear: true, place, name });
  const thing = (id, place, name, src) => ({ id, place, name, src });
  const CRATES = [
    { id: "dress", name: "打扮的東西", goods: [wear("crown", "head", "皇冠"), wear("knit", "head", "毛球帽"), wear("round", "face", "紅眼鏡"), wear("star", "face", "星星眼鏡"), wear("scarf", "neck", "紅圍巾"), wear("bow", "neck", "大蝴蝶結"), wear("cape", "back", "星星披風"), wear("wings", "back", "蝴蝶翅膀")] },
    { id: "brave", name: "冒險的裝備", goods: [wear("pirate", "head", "海盜帽"), wear("fire", "head", "消防帽"), wear("dive", "face", "潛水鏡"), wear("hero", "face", "英雄眼罩"), wear("medal", "neck", "金牌"), wear("camera", "neck", "小相機"), wear("rocket", "back", "火箭背包"), wear("chute", "back", "降落傘")] },
    { id: "funny", name: "好笑的東西", goods: [wear("dino", "head", "恐龍帽"), wear("chef", "head", "廚師帽"), wear("nose", "face", "紅鼻子"), wear("stache", "face", "翹鬍子"), wear("lei", "neck", "大花環"), wear("bell", "neck", "小鈴鐺"), wear("turtle", "back", "烏龜殼"), wear("tail", "back", "彩虹尾巴")] },
    { id: "toys", name: "玩具", goods: [thing("tramp", "under", "彈跳床", "toys/tramp"), thing("pool", "under", "球池", "toys/pool-all"), thing("moto", "under", "雪地車", "toys/moto"), thing("balloon", "over", "氣球", "furniture/balloon"), thing("bubble", "side", "泡泡機", "toys/bubble"), thing("chick", "side", "發條小雞", "toys/chick-all"), thing("robot", "side", "機器人", "furniture/robot"), thing("pinwheel", "side", "風車", "furniture/pinwheel")] },
    { id: "party", name: "派對的東西", goods: [thing("throne", "under", "國王椅", "furniture/throne"), thing("swing", "under", "鞦韆", "furniture/swing"), thing("disco", "over", "亮亮球", "toys/disco-all"), thing("cake", "side", "大蛋糕", "furniture/cake"), thing("popcorn", "side", "爆米花", "furniture/popcorn"), thing("cotton", "side", "棉花糖", "furniture/cottoncandy"), thing("piano", "side", "鋼琴", "furniture/piano"), thing("drum", "side", "小鼓", "zhuyin/drum")] },
  ];
  const OFFER = 3; // crates to choose from
  const crateOf = (id) => CRATES.find((crate) => crate.id === id);
  const GOODS = Object.fromEntries(CRATES.flatMap((crate) => crate.goods.map((good) => [good.id, good])));
  // Worn at the same time, or standing around the same pet.
  function fits(ids) {
    const places = ids.map((id) => GOODS[id].place);
    return places.every((place, i) => places.filter((one) => one === place).length <= (place === "side" ? 2 : 1) && places.indexOf(place) <= i);
  }
  // Pets on whom all of it can be seen.
  const PETS = ["bear", "koala", "raccoon", "deer", "cow", "penguin", "panda", "monkey", "dog", "cat", "rabbit", "dino"];
  // What 能買幾個 sells: balloons lift the pet up, hats stand on one another.
  const PILES = ["balloon", "hat"];
  const HATS = ["crown", "chef", "fire", "knit"];

  // ---------- customers ----------
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  // All ways to take n of the prices that make `want`, as lists of places.
  function waysOf(prices, n, want) {
    const out = [];
    const go = (from, taken) => {
      if (taken.length === n) { if (sum(taken.map((i) => prices[i])) === want) out.push(taken); return; }
      for (let i = from; i < prices.length; i += 1) go(i + 1, taken.concat(i));
    };
    go(0, []);
    return out;
  }
  const TENS = {
    2: [[1, 9], [2, 8], [3, 7], [4, 6]].flatMap((one, i, all) => all.slice(i + 1).map((two) => one.concat(two))),
    // Five prices, all different, with exactly two ways to take three of them.
    3: waysOf([1, 2, 3, 4, 5, 6, 7], 5, 0).concat((() => {
      const out = [];
      for (let bits = 0; bits < 128; bits += 1) {
        const set = [1, 2, 3, 4, 5, 6, 7].filter((_, i) => bits & (1 << i));
        if (set.length === 5 && waysOf(set, 3, 10).length === 2) out.push(set);
      }
      return out;
    })()),
  };
  // Goods of this crate for the prices, so that every right way can be worn or used together.
  function stock(m, crate, prices, n) {
    const ways = waysOf(prices, n, 10);
    const pool = m.shuffle(crate.goods.map((good) => good.id));
    const ok = (ids) => ways.every((way) => { const have = way.filter((i) => i < ids.length).map((i) => ids[i]); return fits(have); });
    const go = (ids) => {
      if (ids.length === prices.length) return ids;
      for (const id of pool) {
        if (ids.includes(id) || !ok(ids.concat(id))) continue;
        const all = go(ids.concat(id));
        if (all) return all;
      }
      return null;
    };
    return go([]);
  }
  // crates: what may be sold; each customer has things from every one of them, since the child chooses only later.
  function makeCustomer(m, kind, level, crates, used) {
    // Not the same numbers twice in a game.
    const fresh = (list, nameOf) => {
      const free = list.filter((one) => !used.includes(`${kind}:${nameOf(one)}`));
      const pool = free.length ? free : list;
      const one = pool[m.int(0, pool.length - 1)];
      used.push(`${kind}:${nameOf(one)}`);
      return one;
    };
    const same = (n) => Object.fromEntries(crates.map((crate) => {
      const all = m.shuffle(crate.goods.map((good) => good.id));
      const first = all.find((id) => !used.includes(`good:${id}`)) || all[0];
      const second = all.filter((id) => id !== first && fits([first, id])).sort((a, b) => used.includes(`good:${a}`) - used.includes(`good:${b}`))[0];
      const out = [first, second].slice(0, n);
      out.forEach((id) => used.push(`good:${id}`));
      return [crate.id, out];
    }));
    if (kind === "pay") {
      const price = fresh(RULES.PAY[level], String);
      return { kind, price, coins: RULES.PURSE[level].slice(), want: price, goods: same(1) };
    }
    if (kind === "change") {
      const price = fresh(RULES.CHANGE, String);
      return { kind, price, paid: 10, coins: RULES.DRAWER.slice(), want: 10 - price, goods: same(1) };
    }
    if (kind === "total") {
      const [low, high] = RULES.TOTAL[level];
      const pairs = [];
      for (let a = 2; a <= 9; a += 1) for (let b = 2; b <= 9; b += 1) if (a !== b && a + b >= low && a + b <= high) pairs.push([a, b]);
      const prices = fresh(pairs, (one) => one.join("+"));
      const want = sum(prices);
      // One near it, and one of what a child gets who forgets a thing or counts one too many.
      const near = m.shuffle([want - 1, want + 1]);
      const keys = [want, near[0], m.shuffle([want - 2, want + 2, near[1]])[0]].sort((a, b) => a - b);
      return { kind, prices, want, keys, goods: same(2) };
    }
    if (kind === "ten") {
      const n = RULES.TEN[level];
      const prices = m.shuffle(fresh(TENS[n], (one) => one.join()));
      return { kind, prices, n, want: 10, goods: Object.fromEntries(crates.map((crate) => [crate.id, stock(m, crate, prices, n)])) };
    }
    const [price, money] = fresh(RULES.MANY, (one) => one.join("/"));
    return { kind, price, money, want: Math.floor(money / price), pile: PILES[m.int(0, PILES.length - 1)], hat: HATS[m.int(0, HATS.length - 1)], goods: {} };
  }
  const noteOf = (id) => `till:${id}`;
  function makeTill(m, level, teach) {
    const id = teach ? 1 : level.id;
    // Crates that were never sold come first, then the ones that wait longest.
    const crates = m.shuffle(CRATES).sort((a, b) => played.when(m.times, noteOf(a.id)) - played.when(m.times, noteOf(b.id))).slice(0, OFFER);
    const used = [];
    // The first one is always the plain one; then they come in any order, but not the same kind twice running if it can be helped.
    const plan = RULES.PLAN[id];
    let kinds = plan;
    for (let i = 0; i < 20; i += 1) {
      kinds = [plan[0]].concat(m.shuffle(plan.slice(1)));
      if (new Set(plan).size < 2 || kinds.every((kind, at) => !at || kind !== kinds[at - 1])) break;
    }
    const customers = kinds.map((kind) => makeCustomer(m, kind, id, crates, used));
    return { type: "till", key: "till", level: id, crates: crates.map((crate) => crate.id), crate: null, customers, pets: m.shuffle(PETS).slice(0, customers.length + 1), right: "yes" };
  }

  // ---------- while it is played ----------
  const customerOf = (step, at) => step.customers[at];
  const petOf = (step, at, own) => step.pets.filter((pet) => pet !== own)[at];
  const goodsOf = (step, at) => customerOf(step, at).goods[step.crate] || [];
  // on: what was taken, in that order (coins, things or balloons by their place).
  function valueOf(step, at, on) {
    const one = customerOf(step, at);
    if (one.kind === "many") return on.length;
    return sum(on.map((i) => (one.coins || one.prices)[i]));
  }
  // How many may lie there; of 剛好 10 元 just as many as are asked for.
  const roomOf = (one) => (one.kind === "ten" ? one.n : one.kind === "many" ? RULES.STOCK : one.coins ? one.coins.length : 0);
  // The green button answers once this is true.
  const isReady = (step, at, on) => { const one = customerOf(step, at); return one.kind === "total" ? false : one.kind === "ten" ? on.length === one.n : on.length > 0; };
  // At 困難 two things can make 10 already, and then it is said that three are wanted.
  const isShort = (step, at, on) => { const one = customerOf(step, at); return one.kind === "ten" && one.n === 3 && on.length === 2 && valueOf(step, at, on) === 10; };
  const hitOf = (step, at, value) => { const { want } = customerOf(step, at); return value === want ? "right" : value < want ? "few" : "much"; };
  // One right way, with as few coins as can be.
  function solutionOf(step, at) {
    const one = customerOf(step, at);
    if (one.kind === "ten") return waysOf(one.prices, one.n, 10)[0];
    if (one.kind === "many") return Array.from({ length: one.want }, (_, i) => i);
    let left = one.want;
    const out = [];
    (one.coins || []).forEach((coin, i) => { if (coin <= left) { out.push(i); left -= coin; } });
    return out;
  }
  // What the customer goes home with.
  function boughtOf(step, at, on) {
    const one = customerOf(step, at);
    const goods = goodsOf(step, at);
    return one.kind === "many" ? [] : one.kind === "ten" ? on.map((i) => goods[i]) : goods;
  }

  // ---------- what HsiaoChen says ----------
  const ZH = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九"];
  // Said as in 數錢 (js/math-life.js): 塊錢, and short inside a row of amounts.
  const kuai = (n) => `${n === 2 ? "兩" : ZH[n]}塊`;
  const yuan = (n) => `${kuai(n)}錢`;
  const pieces = (n) => `${n === 2 ? "兩" : ZH[n]}個`;
  const LINES = {
    open: "今天要賣什麼？",
    // Each only the first time such a customer comes.
    howPay: "點錢包裡的硬幣，就會拿出來，再點一下放回去。拿好了，按綠色的收銀機。",
    howTen: "點一樣東西，就會拿到桌上，再點一下放回去。挑好了，按綠色的收銀機。",
    howChange: "點抽屜裡的硬幣，就會找給客人，再點一下放回去。好了，按綠色的收銀機。",
    howMany: "點一個，就會拿給客人，再點一下放回去。好了，按綠色的收銀機。",
    sum: "一共幾塊錢？",
    ten2: "幫客人挑兩樣，加起來剛好十塊錢。",
    ten3: "幫客人挑三樣，加起來剛好十塊錢。",
    only3: "剛好十塊錢了，可是要挑三樣。", // two of them can make 10 as well
    low: "太少了，再算一次。",
    high: "太多了，再算一次。",
    lots: "拿太多了。",
    far: "還少很多。",
    thanks1: "謝謝老闆！",
    thanks2: "我好喜歡！",
    thanks3: "好好玩喔！",
    done: "客人都買到了，大家一起玩！",
    shelf: "店裡多了一層架子！",
  };
  const THANKS = [LINES.thanks1, LINES.thanks2, LINES.thanks3];
  const HOW = { pay: LINES.howPay, ten: LINES.howTen, change: LINES.howChange, many: LINES.howMany };
  const openLine = (crate) => `今天賣${crateOf(crate).name}，開店囉！`;
  const payLine = (n) => `這個${yuan(n)}，幫客人拿${yuan(n)}。`;
  const costLine = (n) => `一個${yuan(n)}，`;
  const changeLine = (n) => `這個${yuan(n)}，客人付十塊錢，要找幾塊錢？`;
  const manyLine = (price, money) => `一個${yuan(price)}，客人有${yuan(money)}，最多可以買幾個？`;
  function askLines(step, at) {
    const one = customerOf(step, at);
    if (one.kind === "pay") return [payLine(one.price)];
    if (one.kind === "total") return one.prices.map(costLine).concat(LINES.sum);
    if (one.kind === "ten") return [one.n === 2 ? LINES.ten2 : LINES.ten3];
    if (one.kind === "change") return [changeLine(one.price)];
    return [manyLine(one.price, one.money)];
  }
  const rightOf = {
    pay: (one) => `剛好${yuan(one.want)}。`,
    total: (one) => `一共${yuan(one.want)}。`,
    ten: (one, on) => `${on.map((i) => ZH[one.prices[i]]).join("加")}，剛好是十。`,
    change: (one) => `找${yuan(one.want)}，剛剛好。`,
    many: (one) => `${one.money > one.price * one.want ? "可以" : ""}買${pieces(one.want)}${one.money > one.price * one.want ? `，還剩${yuan(one.money - one.price * one.want)}` : "，剛剛好"}。`,
  };
  const sorted = (one, on) => on.slice().sort((a, b) => one.prices[a] - one.prices[b]);
  const rightLine = (step, at, on) => { const one = customerOf(step, at); return rightOf[one.kind](one, one.kind === "ten" ? sorted(one, on) : on); };
  const FAR = 5; // by more than this no number is said
  const shortLine = (d) => (d > FAR ? LINES.far : `還少${yuan(d)}。`);
  function missLine(step, at, value) {
    const one = customerOf(step, at);
    const d = Math.abs(value - one.want);
    const few = value < one.want;
    if (one.kind === "total") return few ? LINES.low : LINES.high;
    if (one.kind === "ten") return few ? `還剩${yuan(d)}，要剛好十塊錢。` : `多了${yuan(d)}，要剛好十塊錢。`;
    if (one.kind === "many") return few ? `還剩${yuan(one.money - value * one.price)}，還可以再買。` : `錢不夠，不能買${pieces(value)}。`;
    if (few) return shortLine(d);
    return d > FAR ? LINES.lots : one.kind === "pay" ? `多拿了${yuan(d)}。` : `多找了${yuan(d)}。`;
  }
  // The second miss: why it is so much.
  const manySum = (price, n, money) => `${Array.from({ length: n }, () => kuai(price)).join("，")}，可以買${pieces(n)}${money > price * n ? `，還剩${yuan(money - price * n)}` : ""}。`;
  const coinWords = (coins) => [10, 5, 1].map((coin) => [coin, coins.filter((one) => one === coin).length]).filter(([, n]) => n).map(([coin, n]) => `${pieces(n)}${kuai(coin)}`).join("，");
  function tellLines(step, at) {
    const one = customerOf(step, at);
    if (one.kind === "pay") return [`${coinWords(solutionOf(step, at).map((i) => one.coins[i]))}，剛好${yuan(one.want)}。`];
    if (one.kind === "total") return one.prices.map(costLine).concat(`一共${yuan(one.want)}。`);
    if (one.kind === "ten") return [rightLine(step, at, solutionOf(step, at))];
    if (one.kind === "change") return [`十塊錢，拿走${yuan(one.price)}，還剩${yuan(one.want)}。`];
    return [manySum(one.price, one.want, one.money)];
  }
  // On the screen, with digits.
  const digits = (line) => line.replace(/十[一二三四五六七八九]|[零一二三四五六七八九十兩](?=塊|個，|個。|個$|加|，剛好是|。$)/g, (zh, i, all) => (/一$/.test(zh) && all.slice(i, i + 2) === "一個" ? "一" : ` ${zh === "兩" ? 2 : ZH.indexOf(zh)} `)).replace(/^ /, "").replace(/ (?=[，。])/g, "").replace(/([，。]) /g, "$1");
  // One line, so that the board stays where it is: what the picture shows already is only said.
  const SHOWN = {
    pay: (one) => `幫客人拿${yuan(one.price)}。`,
    total: () => LINES.sum,
    ten: (one) => (one.n === 2 ? "挑兩樣，加起來剛好十塊錢。" : "挑三樣，加起來剛好十塊錢。"),
    change: (one) => `這個${yuan(one.price)}，要找幾塊錢？`,
    many: (one) => `${yuan(one.money)}最多可以買幾個？`,
  };
  const TOLD = {
    pay: (one) => rightOf.pay(one),
    total: (one) => rightOf.total(one),
    ten: (one, step, at) => tellLines(step, at)[0],
    change: (one) => `拿走${yuan(one.price)}，還剩${yuan(one.want)}。`,
    many: (one) => rightOf.many(one),
  };
  // state: { at, stage, on, value }
  function text(step, { at, stage, on, value }) {
    if (stage === "open") return LINES.open;
    if (stage === "shut") return openLine(step.crate);
    const one = customerOf(step, at);
    if (stage === "no") return digits(missLine(step, at, value));
    if (stage === "tell") return digits(TOLD[one.kind](one, step, at));
    if (stage === "paid" || stage === "use") return digits(rightLine(step, at, on));
    return digits(SHOWN[one.kind](one));
  }

  const mine = (step) => Boolean(step && step.type === "till");
  const isGame = (step) => mine(step) || base.isGame(step);
  function make(key, m, level, teach, which) {
    if (key !== "till") return base.make(key, m, level, teach, which);
    const step = makeTill(m, level, teach);
    if (teach) step.teach = true;
    return step;
  }
  const ask = (step) => (mine(step) ? [LINES.open] : base.ask(step));
  const askText = (step) => (mine(step) ? LINES.open : base.askText(step));
  const answer = (step) => (mine(step) ? [LINES.done] : base.answer(step));
  const miss = (step) => (mine(step) ? ask(step) : base.miss(step));
  const show = (step) => (mine(step) ? [] : base.show(step));

  // Every customer there can be, so that nothing is said without a recording.
  function everybody() {
    const out = [];
    const add = (one, level) => out.push({ level, crate: "dress", customers: [Object.assign({ goods: {} }, one)] });
    [1, 2, 3].forEach((level) => {
      RULES.PAY[level].forEach((n) => add({ kind: "pay", price: n, want: n, coins: RULES.PURSE[level] }, level));
      if (!RULES.TOTAL[level]) return;
      for (let a = 2; a <= 9; a += 1) for (let b = 2; b <= 9; b += 1) if (a !== b && a + b >= RULES.TOTAL[level][0] && a + b <= RULES.TOTAL[level][1]) add({ kind: "total", prices: [a, b], want: a + b }, level);
      TENS[RULES.TEN[level]].forEach((prices) => add({ kind: "ten", prices, n: RULES.TEN[level], want: 10 }, level));
    });
    RULES.CHANGE.forEach((price) => add({ kind: "change", price, paid: 10, want: 10 - price, coins: RULES.DRAWER }, 3));
    RULES.MANY.forEach(([price, money]) => add({ kind: "many", price, money, want: Math.floor(money / price) }, 3));
    return out;
  }
  // All values that can be given before the green button.
  function valuesOf(step) {
    const one = step.customers[0];
    if (one.kind === "total") return [one.want - 1, one.want + 1];
    if (one.kind === "many") return Array.from({ length: RULES.STOCK }, (_, i) => i + 1);
    if (one.kind === "ten") return Array.from(new Set(Array.from({ length: 24 }, (_, want) => want).filter((want) => waysOf(one.prices, one.n, want).length)));
    return Array.from({ length: sum(one.coins) }, (_, i) => i + 1);
  }
  function lines() {
    const out = base.lines().concat(Object.values(LINES), CRATES.map((crate) => openLine(crate.id)));
    everybody().forEach((step) => {
      out.push(...askLines(step, 0), ...tellLines(step, 0));
      const one = step.customers[0];
      (one.kind === "ten" ? waysOf(one.prices, one.n, 10) : [[]]).forEach((on) => out.push(rightLine(step, 0, on)));
      valuesOf(step).filter((value) => value !== one.want).forEach((value) => out.push(missLine(step, 0, value)));
    });
    // At 簡單 the coins are counted aloud.
    out.push(...RULES.PURSE[1].map((_, i) => ZH[i + 1]));
    return Array.from(new Set(out));
  }

  return Object.assign({}, base, {
    IDEAS: base.IDEAS.concat(IDEAS), KEYS: base.KEYS.concat(KEYS), GAME_KEYS: base.GAME_KEYS.concat(KEYS), ONCE: base.ONCE.concat(KEYS), WIDE_KEYS: base.WIDE_KEYS.concat(KEYS),
    TURN, SHOP: { RULES, MS, CRATES, GOODS, OFFER, PETS, PILES, HATS, LINES, THANKS, HOW, ZH, TENS, sum, waysOf, fits, crateOf, noteOf, customerOf, petOf, goodsOf, valueOf, roomOf, isReady, isShort, hitOf, solutionOf, boughtOf, openLine, askLines, rightLine, missLine, tellLines, text, everybody, valuesOf },
    isGame, make, ask, prompt: (step) => (mine(step) ? ask(step) : base.prompt(step)), askText, answer, miss, show, lines,
  });
});
