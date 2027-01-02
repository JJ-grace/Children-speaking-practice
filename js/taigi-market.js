(function (root, factory) {
  const inNode = typeof require === "function" && typeof module === "object";
  const api = inNode ? factory(require("./taigi.js"), require("./zhuyin.js"), require("./played.js")) : factory(root.BOBO.taigi, root.BOBO.zhuyin, root.BOBO.played);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.taigiMarket = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (taigi, zhuyin, played) {
  // 夜市小老闆, a game in a round of 學台語 (TY, 2027-01-02, 「123」 to the sketches): the child keeps a stall at the night
  // market. Five customers come one after another and say in 台語 what they want; the child puts it on the plate and rings the
  // bell. Each one served lights a lantern, and when all five are lit everybody eats under the fireworks.
  // The words are the recordings of 學台語 as they are; one word after another, no counting (台語 二 and 兩 are not the same).
  // Here: what is sold, and who wants what. When it comes: js/taigi-games.js. js/taigi-market-play.js runs it, js/taigi-market-art.js draws it.

  // What is sold, by what a customer does with it when it is the wrong thing:
  //   tune  plays it like a mouth organ    hat  wears it    ball  bounces it on the nose    fizz  shakes it until it foams
  const GAGS = {
    tune: ["番麥", "煙腸", "甘蔗", "弓蕉", "枝仔冰", "油炸粿"],
    hat: ["西瓜", "王梨", "葡萄", "蓮霧", "櫻桃", "麭", "雞卵糕", "糖仔", "麵", "豆花", "粉圓", "肉粽", "肉圓", "水餃", "饅頭", "發粿", "碗粿", "魚丸", "臭豆腐", "麥芽膏"],
    ball: ["蘋果", "檨仔", "柑仔", "木瓜", "檸檬", "梨仔", "桃仔", "柚仔", "楊桃", "椰子", "榴槤"],
    fizz: ["汽水", "豆奶"],
  };
  const GAG_OF = {};
  Object.keys(GAGS).forEach((gag) => GAGS[gag].forEach((key) => { GAG_OF[key] = gag; }));
  const GOODS = Object.keys(GAG_OF);
  const gagOf = (key) => GAG_OF[key];

  // Pictures that are hard to tell apart when they are small.
  const ALIKE = [["豆花", "粉圓", "碗粿"], ["魚丸", "饅頭", "水餃"], ["梨仔", "柚仔"], ["檸檬", "檨仔"], ["蘋果", "桃仔"], ["麭", "油炸粿"]];
  const pic = (key) => taigi.word(key).pic;
  // Never beside each other. At 簡單 and 中等 also not two words that begin alike (肉粽, 肉圓).
  function clash(a, b, level) {
    return a === b || taigi.clash(a, b) || ALIKE.some((list) => list.includes(a) && list.includes(b)) || zhuyin.lookAlike(pic(a), pic(b))
      || (level < 3 && a[0] === b[0]);
  }

  // wants: how many things each of the five wants. shelf: how many lie there to choose from. says: a thing taken says its name,
  // so the child can compare it with what was asked; at 困難 it has to be remembered.
  const RULES = {
    1: { wants: [1, 1, 1, 1, 1], shelf: 3, says: true },
    2: { wants: [1, 2, 1, 2, 2], shelf: 4, says: true },
    3: { wants: [2, 3, 2, 3, 3], shelf: 6, says: false },
  };
  const ruleOf = (level) => RULES[level] || RULES[1];
  const FIVE = 5;
  const OWN = 1; // as many customers may first get something wrong, for the coin and for the level

  // Nobody here is a kind of food themselves (no pig beside a sausage, no fish beside fish balls).
  const CUSTOMERS = ["giraffe", "panda", "fox", "hippo", "raccoon", "rabbit", "monkey", "koala", "lion", "elephant", "dog", "cat", "penguin", "squirrel", "otter", "capybara", "hamster", "bobo"];

  const LINES = {
    how: "客人要什麼，就拿到盤子上，再按綠色的鈴。",
    more: "盤子還有空位，再聽一次。",
    full: "燈籠都亮了，大家一起吃！",
  };

  function shuffled(list, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i -= 1) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  // progress: meta.taigi. round: the cards of this round, seen just before.
  function known(progress, keys) {
    const met = taigi.cleanProgress(progress);
    const all = new Set(taigi.DECK_ORDER.flatMap((deck) => met[deck]).concat(keys || []));
    return GOODS.filter((key) => all.has(key));
  }
  // Nobody is asked for what they never heard: so many things to sell must have been met.
  const NEED = 5;
  const ready = (progress, keys) => known(progress, keys).length >= NEED;

  // have: what the child has met and can sell. first: of these, the cards of this round. times: when each word was last asked
  // (played.js). pet: the child's own, which comes as the last customer.
  function make(level, have, first, times, pet, rng) {
    const rule = ruleOf(level);
    const own = (first || []).filter((key) => have.includes(key));
    let line = own.concat(played.order(have.filter((key) => !own.includes(key)), times, rng));
    let last = [];
    const orders = rule.wants.map((count) => {
      const keys = [];
      const take = (list, ok) => list.forEach((key) => { if (keys.length < count && !keys.includes(key) && ok(key)) keys.push(key); });
      take(line, (key) => !last.includes(key) && !keys.some((one) => clash(one, key, level)));
      take(line, (key) => !keys.some((one) => clash(one, key, level)));
      take(line, (key) => !keys.some((one) => clash(one, key, 3)));
      take(shuffled(GOODS, rng), (key) => !keys.some((one) => clash(one, key, level)));
      line = line.filter((key) => !keys.includes(key)).concat(keys);
      last = keys;
      const shelf = keys.slice();
      const fill = (list, strict) => list.forEach((key) => { if (shelf.length < rule.shelf && !shelf.some((one) => clash(one, key, strict))) shelf.push(key); });
      fill(shuffled(have, rng), level);
      fill(shuffled(GOODS, rng), level);
      return { keys, shelf: shuffled(shelf, rng) };
    });
    const pets = shuffled(CUSTOMERS.filter((id) => id !== pet), rng).slice(0, FIVE);
    if (CUSTOMERS.includes(pet)) pets[FIVE - 1] = pet;
    return { type: "market", deck: "market", key: orders[0].keys[0], orders, pets };
  }

  // What came of ringing: full, ok, good (of what lies there, what is wanted) and bad.
  function judge(order, plate) {
    const good = plate.filter((key) => order.keys.includes(key));
    return { full: plate.length >= order.keys.length, ok: good.length === order.keys.length, good, bad: plate.filter((key) => !order.keys.includes(key)) };
  }

  const words = (order) => order.keys.map(taigi.tw);
  // One thing is said twice, more things once after another.
  const askLines = (order, first) => (order.keys.length > 1 ? words(order) : words(order).concat(words(order))).concat(first ? [LINES.how].concat(words(order)) : []);
  // The second time: where the things are, with the Chinese for those whose picture can be taken for something else.
  const hintLines = (keys) => [taigi.LINES.here].concat(keys.flatMap((key) => (taigi.word(key).say ? [taigi.word(key).say, taigi.tw(key)] : [taigi.tw(key)])));
  // Right: told as in every other unit, then what was wanted once more. The customer said 多謝 before, which did not sound
  // like a right answer (TY, 2027-01-02: 「夜市老闆中間 說 多謝 很奇怪 語調很不像答對」).
  const RIGHT = "你答對了！";
  const rightLines = (order) => [RIGHT].concat(words(order));

  const asks = (step) => step.orders.flatMap((order) => order.keys);

  const lines = () => Object.values(LINES);

  return { GAGS, GOODS, ALIKE, RULES, FIVE, OWN, NEED, CUSTOMERS, LINES, RIGHT, gagOf, pic, clash, ruleOf, known, ready, make, judge, askLines, hintLines, rightLines, words, asks, lines };
});
