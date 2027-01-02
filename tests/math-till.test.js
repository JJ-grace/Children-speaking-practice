// 寵物開店 of 學數學 (js/math-till.js, js/math-till-art.js, js/math-till-play.js): TY, 2027-01-02, 「數學可以新增買東西的遊戲嗎」,
// 「先畫示意圖」, then all five kinds.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const game = require("../js/math-till.js");
const art = require("../js/math-till-art.js");
const play = require("../js/math-till-play.js");
const show = require("../js/math-show.js");
const chimes = require("../js/chimes.js");

const S = game.SHOP;
const { RULES } = S;
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const make = (level, seed, times) => game.make("till", math.maker(seeded(seed * 77 + level), times || {}), math.levelOf(level));
const sold = (step, crate) => Object.assign({}, step, { crate: crate || step.crates[0] });
const every = (fn, seeds = 40) => [1, 2, 3].forEach((level) => { for (let seed = 1; seed <= seeds; seed += 1) fn(make(level, seed), level); });

test("five customers a question: the plain kind first, all five kinds at 困難, and nobody is the child's own pet", () => {
  const first = { 1: new Set(), 2: new Set(), 3: new Set() };
  every((step, level) => {
    const kinds = step.customers.map((one) => one.kind);
    assert.equal(kinds.length, 5);
    assert.equal(kinds[0], "pay");
    assert.deepEqual(kinds.slice().sort(), RULES.PLAN[level].slice().sort());
    first[level].add(kinds.join());
    S.PETS.concat("fox").forEach((own) => {
      const all = [0, 1, 2, 3, 4].map((at) => S.petOf(step, at, own));
      assert.equal(new Set(all.concat(own)).size, 6, all.join());
    });
    // Not the same sum twice in a game.
    const asked = step.customers.map((one) => `${one.kind}${one.price || one.prices.slice().sort().join()}${one.money || ""}`);
    assert.equal(new Set(asked).size, 5, asked.join(" "));
  });
  assert.ok(first[3].size > 10, "in any order");
});

test("every customer can be served: what is wanted lies there, and there are as many right ways as meant", () => {
  every((step, level) => step.crates.forEach((crate) => {
    const mine = sold(step, crate);
    mine.customers.forEach((one, at) => {
      const on = S.solutionOf(mine, at);
      if (one.kind !== "total") {
        assert.equal(S.valueOf(mine, at, on), one.want, JSON.stringify(one));
        assert.ok(S.isReady(mine, at, on) && on.length <= S.roomOf(one));
      }
      if (one.kind === "pay") assert.ok(level === 1 ? one.price <= 5 : level === 2 ? one.price >= 5 && one.price <= 10 : one.price > 10 && one.price < 20);
      if (one.kind === "pay") assert.ok(S.sum(one.coins) > one.want, "one can also take too much");
      if (one.kind === "change") assert.equal(one.price + one.want, 10);
      if (one.kind === "total") {
        assert.equal(one.want, S.sum(one.prices));
        assert.ok(one.keys.length === 3 && new Set(one.keys).size === 3 && one.keys.includes(one.want) && one.keys.every((n) => n > 0));
      }
      if (one.kind === "many") {
        assert.ok(one.want >= 2 && one.want <= 4 && one.want < RULES.STOCK, "one more than can be paid is there");
        assert.ok(one.money >= one.want * one.price && one.money < (one.want + 1) * one.price);
      }
      if (one.kind === "ten") {
        const ways = S.waysOf(one.prices, one.n, 10);
        assert.equal(ways.length, 2);
        assert.ok(new Set(one.prices).size === one.prices.length);
        ways.forEach((way) => assert.ok(S.fits(way.map((i) => one.goods[crate][i])), "what is bought together can be worn together"));
      }
      const goods = S.goodsOf(mine, at);
      goods.forEach((id) => assert.ok(S.crateOf(crate).goods.some((good) => good.id === id)));
      assert.ok(one.kind === "ten" || S.fits(goods));
    });
  }));
  // The right key stands at every place.
  const places = new Set();
  every((step) => step.customers.filter((one) => one.kind === "total").forEach((one) => places.add(one.keys.indexOf(one.want))));
  assert.equal(places.size, 3);
});

test("three crates to choose from, the ones that were never sold first", () => {
  const ids = S.CRATES.map((crate) => crate.id);
  for (let seed = 1; seed < 30; seed += 1) {
    const step = make(2, seed, { "till:dress": 9, "till:toys": 8 });
    assert.equal(new Set(step.crates).size, S.OFFER);
    assert.ok(!step.crates.includes("dress") && !step.crates.includes("toys"));
    assert.ok(make(2, seed, Object.fromEntries(ids.map((id, i) => [S.noteOf(id), i + 1]))).crates.includes(ids[0]), "then the one that waits longest");
  }
});

test("everything that can be said is recorded, and what is on the screen fits one line and has digits", () => {
  const clips = JSON.parse(read("audio/manifest.json")).byText;
  const known = new Set(game.lines());
  const said = new Set(Object.values(S.LINES).concat(S.CRATES.map((crate) => S.openLine(crate.id)), RULES.PURSE[1].map((_, i) => S.ZH[i + 1])));
  const shown = new Set();
  const note = (step, at) => {
    const one = S.customerOf(step, at);
    S.askLines(step, at).concat(S.tellLines(step, at)).forEach((line) => said.add(line));
    const ways = one.kind === "ten" ? S.waysOf(one.prices, one.n, 10) : [S.solutionOf(step, at)];
    ways.forEach((on) => { said.add(S.rightLine(step, at, on)); ["play", "tell", "paid", "use"].forEach((stage) => shown.add(S.text(step, { at, stage, on, value: one.want }))); });
    const values = one.kind === "total" ? [one.want - 2, one.want - 1, one.want, one.want + 1, one.want + 2] : one.kind === "many" ? [1, 2, 3, 4, 5] : one.kind === "ten" ? Array.from({ length: 25 }, (_, n) => n).filter((n) => S.waysOf(one.prices, one.n, n).length) : Array.from({ length: S.sum(one.coins) }, (_, n) => n + 1);
    values.filter((value) => value !== one.want).forEach((value) => { said.add(S.missLine(step, at, value)); shown.add(S.text(step, { at, stage: "no", on: [], value })); });
  };
  S.everybody().forEach((step) => note(step, 0));
  every((step) => step.customers.forEach((_, at) => note(sold(step), at)));
  said.forEach((line) => assert.ok(known.has(line) && clips[line] && fs.existsSync(path.join(root, clips[line])), line));
  shown.forEach((line) => {
    assert.ok(line.replace(/ /g, "").length <= 15, line);
    assert.ok(!/undefined|NaN/.test(line) && !/[零兩二四五六七八九十](?=塊)/.test(line), line);
  });
});

test("the words agree with the numbers, and with money left nothing is 剛剛好", () => {
  const many = (price, money) => S.everybody().find((step) => step.customers[0].kind === "many" && step.customers[0].price === price && step.customers[0].money === money);
  assert.deepEqual(S.askLines(many(2, 7), 0), ["一個兩塊錢，客人有七塊錢，最多可以買幾個？"]);
  assert.equal(S.rightLine(many(2, 7), 0, [0, 1, 2]), "可以買三個，還剩一塊錢。");
  assert.equal(S.rightLine(many(2, 6), 0, [0, 1, 2]), "買三個，剛剛好。");
  assert.equal(S.missLine(many(2, 7), 0, 4), "錢不夠，不能買四個。");
  assert.equal(S.missLine(many(2, 7), 0, 1), "還剩五塊錢，還可以再買。");
  const pay = S.everybody().find((step) => step.customers[0].kind === "pay" && step.level === 3 && step.customers[0].want === 17);
  assert.deepEqual(S.askLines(pay, 0), ["這個十七塊錢，幫客人拿十七塊錢。"]);
  assert.deepEqual(S.tellLines(pay, 0), ["一個十塊，一個五塊，兩個一塊，剛好十七塊錢。"]);
  assert.equal(S.missLine(pay, 0, 16), "還少一塊錢。");
  assert.equal(S.missLine(pay, 0, 20), "多拿了三塊錢。");
  assert.equal(S.missLine(pay, 0, 5), S.LINES.far);
  const ten = S.everybody().find((step) => step.customers[0].kind === "ten" && step.level === 3 && step.customers[0].prices.join() === "1,3,4,5,6");
  assert.ok(S.isShort(ten, 0, [2, 4]) && !S.isReady(ten, 0, [2, 4]), "4 and 6 are 10, but three things are wanted");
  assert.ok(!S.isShort(ten, 0, [0, 1]));
  assert.ok(game.lines().every((line) => !/[一二兩三四五六七八九十]元/.test(line) || require("../js/math-lift.js").lines().includes(line)), "塊錢, as in 數錢");
});

test("what is drawn: every stage of every customer is whole, without words, and only the child's turn has buttons that count", () => {
  every((base) => base.crates.forEach((crate) => {
    const step = sold(base, crate);
    const pets = step.customers.map((_, at) => S.petOf(step, at, "cat"));
    step.customers.forEach((one, at) => {
      const on = S.solutionOf(step, at);
      [["play", []], ["play", one.kind === "total" ? [] : on], ["no", one.kind === "total" ? [] : on], ["paid", on], ["tell", on], ["use", on]].forEach(([stage, list]) => {
        const html = art.tillBoard(step, { at, stage, on: list, value: stage === "play" ? null : one.want, pets });
        assert.ok(!/NaN|undefined/.test(html), `${one.kind} ${stage}: ${(html.match(/.{60}(NaN|undefined).{20}/) || [])[0]}`);
        assert.ok(!/[一-龥]/.test(html.replace(/aria-label="[^"]*"/g, "")), "no words in the picture");
        if (one.kind !== "total") assert.equal((html.match(/data-act="tl-take"/g) || []).length, (one.coins || one.prices || { length: RULES.STOCK }).length);
        else assert.equal((html.match(/data-act="tl-key"/g) || []).length, stage === "tell" ? 0 : 3);
      });
      // What the customer pays with is there to be seen.
      const html = art.tillBoard(step, { at, stage: "play", on: [], value: null, pets }).split('class="tl-pet')[0];
      const texts = [...html.matchAll(/<text[^>]*>(\d+)</g)].map((m) => Number(m[1]));
      if (one.kind === "change") assert.deepEqual(texts, [one.price, 10]);
      if (one.kind === "ten") assert.deepEqual(texts, [10]);
      if (one.kind === "many") assert.equal(S.sum(texts.slice(1)), one.money);
      if (one.kind === "total") assert.deepEqual(texts, one.prices);
    });
    ["party", "shelves"].forEach((what) => assert.ok(!/NaN|undefined/.test(what === "party" ? art.scene(step) : art.scene(Object.assign({ shelves: [crate] }, step), { shelf: true }))));
  }), 8);
  assert.match(art.idea("till"), /^<svg/);
});

test("all pictures are there, and every customer uses what it bought in its own way", () => {
  S.PETS.forEach((pet) => ["happy", "jump", "sleepy"].forEach((mood) => assert.ok(fs.existsSync(path.join(root, "img/pets", `${pet}-${mood}.webp`)), `${pet} ${mood}`)));
  Object.values(S.GOODS).filter((good) => good.src).forEach((good) => assert.ok(fs.existsSync(path.join(root, "img", `${good.src}.webp`)), good.src));
  const src = read("js/math-till-art.js");
  (src.match(/"(?:furniture|zhuyin|toys)\/[\w-]+"/g) || []).concat('"zhuyin/shop"', '"toys/note0"', '"toys/note1"', '"toys/note2"').forEach((name) => assert.ok(fs.existsSync(path.join(root, "img", `${name.replace(/"/g, "")}.webp`)), name));
  const looks = new Set(Object.keys(S.GOODS).map((id) => art.tillUse("bear", [id], 170, 300, 170)));
  assert.equal(looks.size, S.CRATES.reduce((n, crate) => n + crate.goods.length, 0));
  looks.forEach((html) => assert.ok(!/NaN|undefined/.test(html)));
});

// The game itself on a clock of its own. child(one, tries, at): what it does, [["take", i], ["key", n], ["go"]].
async function run(step, child, { met = [], crate } = {}) {
  const real = global.setTimeout;
  let t = 0;
  let nr = 0;
  const due = [];
  global.setTimeout = (fn, ms) => { nr += 1; due.push({ at: t + Math.max(0, ms || 0), nr, fn }); return nr; };
  try {
    const mt = { at: 0, phase: "prompt" };
    const log = [];
    const notes = new Set(met);
    let end = null;
    const app = play.create({
      S: { mt }, shop: S,
      speech: { speakSeq: (lines) => { lines.forEach((line) => log.push(["say", line, mt.shop.at])); return Promise.resolve(); }, cancel() {}, unlock() {} },
      chime: (kind) => log.push(["chime", kind]), missed: (first, lines) => (first ? [chimes.MISSED] : []).concat(lines),
      current: () => ({ mt, step: end ? null : step }), pet: () => "cat", met: (key) => notes.has(key), note: (_, key) => notes.add(key),
      render() {}, draw: () => log.push([mt.shop.stage, mt.shop.at, mt.shop.on.slice()]),
      reveal: (_mt, _step, value, own, coin) => { end = { value, own, coin }; },
    });
    app.start(mt, step);
    app.tap("tl-go");
    app.tap("tl-crate", crate || step.crates[1]);
    let asked = "";
    for (let n = 0; n < 4000 && !end; n += 1) {
      for (let k = 0; k < 12; k += 1) await Promise.resolve();
      const { stage, at, tries } = mt.shop;
      if (stage === "play" && asked !== `${at} ${tries}`) {
        asked = `${at} ${tries}`;
        child(step.customers[at], tries, at, mt.shop).forEach(([what, value]) => app.tap(`tl-${what}`, value));
        // A tap while something else goes on does nothing.
        if (mt.shop.stage !== "play") { const before = JSON.stringify(mt.shop); app.tap("tl-take", 0); app.tap("tl-go"); app.tap("tl-key", 5); app.tap("tl-crate", step.crates[0]); assert.equal(JSON.stringify(mt.shop), before); }
        continue;
      }
      due.sort((a, b) => a.at - b.at || a.nr - b.nr);
      const next = due.shift();
      if (!next) break;
      t = Math.max(t, next.at);
      next.fn();
    }
    assert.ok(end, `stuck at ${JSON.stringify(mt.shop)}`);
    return { mt, log, end, notes, t, said: log.filter(([kind]) => kind === "say").map(([, line]) => line) };
  } finally { global.setTimeout = real; }
}
const right = (step) => (one, tries, at, shop) => (one.kind === "total" ? [["key", one.want]] : shop.on.map((i) => ["take", i]).concat(S.solutionOf(step, at).map((i) => ["take", i]), [["go"]]));
const wrong = (step) => (one, tries, at, shop) => {
  if (one.kind === "total") return [["key", one.keys.find((n) => n !== one.want)]];
  const bad = one.kind === "ten" ? (() => { for (let i = 0; ; i += 1) { const list = Array.from({ length: one.n }, (_, k) => (i + k) % one.prices.length); if (S.valueOf(step, at, list) !== 10) return list; } })() : S.valueOf(step, at, [0]) === one.want ? [0, 1] : [0];
  return shop.on.map((i) => ["take", i]).concat(bad.map((i) => ["take", i]), [["go"]]);
};

test("five right ones: asked, paid, used, thanked, and a coin; how it is played only the first time such a customer comes", async () => {
  for (const level of [1, 2, 3]) {
    const step = make(level, 3);
    const { end, said, notes, log, t } = await run(step, right(step));
    assert.deepEqual(end, { value: "yes", own: true, coin: true });
    assert.equal(said[0], S.LINES.open);
    assert.equal(said[1], S.openLine(step.crate));
    step.customers.forEach((one, at) => {
      assert.ok(said.includes(S.rightLine(step, at, step.sold[at])));
      assert.ok(log.some(([stage, n]) => stage === "use" && n === at), "it is used at once");
      if (S.HOW[one.kind]) assert.equal(said.filter((line) => line === S.HOW[one.kind]).length, 1);
    });
    assert.ok(said.indexOf(S.HOW.pay) > said.indexOf(S.askLines(step, 0)[0]), "after the question");
    assert.equal(said.filter((line) => S.THANKS.includes(line)).length, 5);
    assert.ok(!said.includes(chimes.MISSED) && !log.some(([kind, name]) => kind === "chime" && name === "wrong"));
    assert.equal(said.filter((line) => S.ZH.includes(line)).length, level === 1 ? step.customers.reduce((n, one) => n + one.want, 0) : 0, "the coins are counted aloud only at 簡單");
    assert.ok(notes.has(S.noteOf(step.crate)) && step.fresh, "its shelf stays from now on");
    assert.ok(t < 30000, `${t} ms without the voice and the child`);
    const again = make(level, 4);
    const second = await run(again, right(again), { met: [...notes], crate: again.crates[0] });
    assert.ok(!second.said.some((line) => Object.values(S.HOW).includes(line)));
  }
});

test("one miss: 答錯囉 once and a hint, once more, still the coin; the second miss at the same customer is shown, and it goes on", async () => {
  for (const level of [1, 2, 3]) for (let who = 0; who < 5; who += 1) {
    const step = make(level, 5);
    const { kind } = step.customers[who];
    const one = await run(step, (c, tries, at, shop) => (at === who && !tries ? wrong(step) : right(step))(c, tries, at, shop));
    assert.deepEqual(one.end, { value: "yes", own: false, coin: true }, `${level} ${kind}`);
    assert.equal(one.said.filter((line) => line === chimes.MISSED).length, 1);
    const back = one.log.slice(one.log.findIndex(([stage, at]) => stage === "no" && at === who)).find(([stage]) => stage === "play");
    assert.equal(back[2].length > 0, kind === "pay" || kind === "change", "coins stay to be put right, the others start over");

    const two = await run(make(level, 5), (c, tries, at, shop) => (at === who ? wrong(step) : right(step))(c, tries, at, shop));
    assert.deepEqual(two.end, { value: "yes", own: false, coin: false });
    assert.equal(two.said.filter((line) => line === chimes.MISSED).length, 1);
    S.tellLines(Object.assign(step, { crate: step.crates[1] }), who).forEach((line) => assert.ok(two.said.includes(line), line));
    assert.ok(two.log.some(([stage, at]) => stage === "tell" && at === who) && two.log.some(([stage, at]) => stage === "use" && at === who), "the customer gets it all the same");
    assert.ok(one.log.concat(two.log).filter(([name]) => name === "chime").some(([, name]) => name === "wrong"));
  }
});

test("tapping along gives no coin", async () => {
  for (const level of [1, 2, 3]) {
    const step = make(level, 9);
    assert.equal((await run(step, wrong(step))).end.coin, false);
  }
});

test("taken and put back: nothing counts before the green button, and a third thing takes the place of the second", async () => {
  const step = make(2, 2);
  const at = step.customers.findIndex((one) => one.kind === "ten");
  let seen = null;
  await run(step, (one, tries, now, shop) => {
    if (now !== at) return right(step)(one, tries, now, shop);
    seen = shop;
    return [["take", 0], ["go"], ["take", 1], ["take", 2], ["take", 2], ["take", 0], ["take", 3], ["take", 3]].concat(S.solutionOf(step, at).map((i) => ["take", i]), [["go"]]);
  }).then(({ end, log }) => {
    assert.deepEqual(end, { value: "yes", own: true, coin: true });
    assert.deepEqual(log.filter(([stage, n]) => stage === "play" && n === at).map(([, , on]) => on.join()).slice(1, 7), ["0", "0,1", "0,2", "0", "", "3"]);
  });
  assert.ok(seen);
});

test("two things that make 10 when three are wanted: it says so, and it is no miss", async () => {
  const step = make(3, 2);
  const at = step.customers.findIndex((one) => one.kind === "ten");
  Object.assign(step.customers[at], { prices: [1, 3, 4, 5, 6] });
  const { end, said } = await run(step, (one, tries, now, shop) => (now === at ? [["take", 2], ["take", 4], ["go"], ["take", 2], ["take", 4]] : []).concat(right(step)(one, tries, now, { on: now === at ? [] : shop.on })));
  assert.ok(said.includes(S.LINES.only3));
  assert.deepEqual(end, { value: "yes", own: true, coin: true });
});

test("the end: the party, and a shelf only for what was never sold; its parts are loaded in order", () => {
  const step = sold(make(2, 1));
  const says = { ask: math.stepPrompt(step), answer: math.answerLines(step) };
  const scenes = show.movie(Object.assign({}, step, { fresh: true }), says, false);
  assert.deepEqual(scenes.map((scene) => scene.say), [[S.LINES.done], [S.LINES.shelf]]);
  assert.equal(show.movie(Object.assign({}, step, { fresh: false }), says, false).length, 1);
  assert.ok(math.look("till").step.customers.length === 5);
  assert.ok(!/NaN|undefined/.test(art.board(math.look("till").step)));
  const html = read("index.html");
  const at = (name) => html.indexOf(`js/${name}.js`);
  assert.ok(at("math-lift") < at("math-till") && at("math-till") < at("math-show") && at("math-lift-art") < at("math-till-art") && at("wear-art") < at("math-till-art") && at("math-till-play") > 0 && at("math-till-play") < at("app"));
  const app = read("js/app.js");
  assert.match(app, /tillPlay\.away\(document\.visibilityState === "hidden"\)/);
  assert.match(app, /act\.startsWith\("tl-"\)\) \{ tillPlay\.tap\(act, el\.dataset\.value\)/);
  // Every number that sets how hard or how fast it is stands in js/math-till.js.
  assert.ok(!/await wait\(\d/.test(read("js/math-till-play.js")));
});

test("put away in the middle: it goes on from there, and nothing of before talks into it", async () => {
  const real = global.setTimeout;
  const due = [];
  global.setTimeout = (fn) => { due.push(fn); return 0; };
  try {
    const step = make(1, 7);
    const mt = { at: 0, phase: "prompt" };
    const said = [];
    const app = play.create({ S: { mt }, shop: S, speech: { speakSeq: (lines) => { said.push(...lines); return new Promise(() => {}); }, cancel() {}, unlock() {} }, chime() {}, missed: (_, lines) => lines, current: () => ({ mt, step }), pet: () => "cat", met: () => true, note() {}, render() {}, draw() {}, reveal() { mt.done = true; } });
    const flush = async () => { while (due.length) due.shift()(); for (let k = 0; k < 20; k += 1) await Promise.resolve(); };
    const sleep = async () => { app.away(true); await flush(); app.away(false); };
    app.start(mt, step);
    await sleep();
    assert.equal(said.filter((line) => line === S.LINES.open).length, 2, "asked again");
    app.tap("tl-crate", step.crates[0]);
    await sleep();
    assert.deepEqual([mt.shop.stage, mt.shop.at], ["play", 0]);
    app.tap("tl-take", 5);
    await sleep();
    assert.deepEqual([mt.shop.stage, mt.shop.on], ["play", [5]], "the coin still lies there");
    app.tap("tl-take", 5);
    const bad = step.customers[0].want === 6 ? [0] : [0, 1, 2, 3, 4, 5];
    bad.forEach((i) => app.tap("tl-take", i));
    app.tap("tl-go");
    assert.equal(mt.shop.stage, "no");
    await sleep();
    assert.equal(mt.shop.stage, "play");
    app.tap("tl-go");
    await sleep();
    assert.equal(mt.shop.stage, "tell");
    await sleep();
    assert.equal(mt.shop.stage, "use");
    await sleep();
    assert.deepEqual([mt.shop.stage, mt.shop.at], ["play", 1]);
  } finally { global.setTimeout = real; }
});
