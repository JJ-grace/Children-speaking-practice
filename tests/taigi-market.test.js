const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const M = require("../js/taigi-market.js");
const G = require("../js/taigi-games.js");
const taigi = require("../js/taigi.js");
const art = require("../js/taigi-market-art.js");
const pets = require("../js/pets.js");

const ROOT = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "audio/manifest.json"), "utf8"));
const seeded = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const some = (list, count, rng) => list.map((key) => [rng(), key]).sort((a, b) => a[0] - b[0]).slice(0, count).map(([, key]) => key);

test("everything sold is a card of 學台語 with its picture and its own recording", () => {
  assert.equal(new Set(M.GOODS).size, M.GOODS.length);
  M.GOODS.forEach((key) => {
    const word = taigi.word(key);
    assert.ok(word, key);
    assert.ok(["fruits", "fruit2", "fruit3", "food", "snack", "snack2"].includes(word.deck), `${key}: something to eat or drink`);
    assert.ok(fs.existsSync(path.join(ROOT, `img/zhuyin/${word.pic}.webp`)), word.pic);
    assert.equal(manifest.byText[taigi.tw(key)], `audio/taigi/${word.audio}.mp3`);
  });
  M.ALIKE.flat().forEach((key) => assert.ok(M.GOODS.includes(key), key));
});

test("the new lines and 多謝 are recorded, 多謝 as the dictionary gives it", () => {
  M.lines().forEach((line) => assert.ok(fs.existsSync(path.join(ROOT, manifest.byText[line] || "-")), line));
  assert.equal(manifest.byText["tw:多謝"], "audio/taigi/2415.mp3");
  assert.ok(manifest.gain["audio/taigi/2415.mp3"] > 0);
  assert.equal(taigi.word("多謝"), null, "it is not a card");
  assert.ok(!M.lines().some((line) => /拍|打|敲/.test(line)), "nothing that leads a child to hit the phone");
});

test("the customers are pets with both poses, and none is a kind of food", () => {
  M.CUSTOMERS.forEach((id) => {
    ["happy", "jump"].forEach((pose) => assert.ok(fs.existsSync(path.join(ROOT, `img/pets/${id}-${pose}.webp`)), `${id}-${pose}`));
    assert.ok(!["pig", "hog", "cow", "chick", "duck", "fish", "shrimp", "crab", "octopus"].includes(id), id);
  });
  assert.ok(pets, "pets");
});

test("every order has one answer, in every level, with few and with many words known", () => {
  const rng = seeded(7);
  for (let round = 0; round < 3000; round += 1) {
    const level = (round % 3) + 1;
    const have = some(M.GOODS, M.NEED + (round % 30), rng);
    const first = have.slice(0, round % 4);
    const step = M.make(level, have, first, {}, round % 2 ? "cat" : "pig", rng);
    const rule = M.RULES[level];
    assert.equal(step.orders.length, M.FIVE);
    assert.equal(new Set(step.pets).size, M.FIVE);
    assert.equal(step.pets[4] === "cat", round % 2 === 1 || step.pets[4] === "cat");
    assert.ok(!step.pets.includes("pig"));
    step.orders.forEach((order, i) => {
      assert.equal(order.keys.length, rule.wants[i]);
      assert.equal(order.shelf.length, rule.shelf);
      assert.equal(new Set(order.shelf).size, rule.shelf);
      order.keys.forEach((key) => assert.ok(order.shelf.includes(key)));
      order.shelf.forEach((a) => order.shelf.forEach((b) => { if (a !== b && !(order.keys.includes(a) && order.keys.includes(b))) assert.ok(!M.clash(a, b, level), `${level}: ${a} ${b}`); }));
      const pics = order.shelf.map(M.pic);
      assert.equal(new Set(pics).size, pics.length);
      if (level < 3) order.keys.forEach((key) => assert.ok(have.includes(key), `${key} was never heard`));
    });
    if (first.length && level === 1) assert.ok(M.asks(step).includes(first[0]), "a card of this round is asked");
  }
});

test("with enough words known nobody wants the same twice running, and the longest not asked come first", () => {
  const have = M.GOODS.slice(0, 20);
  const times = Object.fromEntries(have.map((key, i) => [key, 1000 + i * 100]));
  const step = M.make(1, have, [], times, "", seeded(3));
  assert.equal(new Set(M.asks(step)).size, 5);
  assert.ok(M.asks(step).every((key) => have.indexOf(key) < 10), M.asks(step).join(" "));
});

test("ringing", () => {
  const order = { keys: ["番麥", "汽水"] };
  assert.deepEqual(M.judge(order, ["番麥"]), { full: false, ok: false, good: ["番麥"], bad: [] });
  assert.deepEqual(M.judge(order, ["汽水", "番麥"]), { full: true, ok: true, good: ["汽水", "番麥"], bad: [] });
  assert.deepEqual(M.judge(order, ["西瓜", "番麥"]), { full: true, ok: false, good: ["番麥"], bad: ["西瓜"] });
});

test("what is said: the order alone, the rule only the first time and after it, the Chinese only as a hint", () => {
  assert.deepEqual(M.askLines({ keys: ["番麥"] }), ["tw:番麥", "tw:番麥"]);
  assert.deepEqual(M.askLines({ keys: ["番麥", "汽水"] }), ["tw:番麥", "tw:汽水"]);
  assert.deepEqual(M.askLines({ keys: ["番麥"] }, true), ["tw:番麥", "tw:番麥", M.LINES.how, "tw:番麥"]);
  assert.deepEqual(M.hintLines(["豆花"]), ["在這裡。", "豆花", "tw:豆花"]);
  assert.deepEqual(M.thankLines({ keys: ["番麥"] }), ["tw:番麥", "tw:多謝"]);
});

test("tapping at random does not pay out", () => {
  const rng = seeded(11);
  const chance = [1, 2, 3].map((level) => {
    let paid = 0;
    for (let i = 0; i < 4000; i += 1) {
      const step = M.make(level, M.GOODS, [], {}, "", rng);
      const slips = step.orders.filter((order) => !M.judge(order, some(order.shelf, order.keys.length, rng)).ok).length;
      if (slips <= M.OWN) paid += 1;
    }
    return paid / 4000;
  });
  assert.ok(Math.max(...chance) < 0.07, chance.join(" "));
});

test("it waits until five things to sell were heard", () => {
  assert.ok(!M.ready({}, ["弓蕉", "蘋果", "西瓜"]));
  assert.ok(M.ready({ fruits: ["弓蕉", "蘋果", "西瓜"] }, ["王梨", "葡萄", "檨仔"]));
  assert.ok(!M.ready({ animals: taigi.ANIMALS.map((one) => one.key) }, []), "animals are not sold");
});

test("the games of a round take turns", () => {
  const none = () => false;
  const all = () => true;
  assert.equal(G.pick({}, [], none), "");
  assert.equal(G.pick({ n: 1, market: 1 }, ["market"], none), "market", "left before the end: it comes again at once");
  let box = {};
  const came = [];
  for (let i = 0; i < 8; i += 1) { const id = G.pick(box, ["market", "zoo"], all); came.push(id); box = G.after(box, id); }
  assert.deepEqual(came, ["market", "", "zoo", "", "market", "", "zoo", ""]);
  box = {};
  const one = [];
  for (let i = 0; i < 5; i += 1) { const id = G.pick(box, ["market"], all); one.push(id); box = G.after(box, id); }
  assert.deepEqual(one, ["market", "", "market", "", "market"]);
  assert.equal(G.pick({ n: 1, market: 1 }, ["market", "zoo"], (id) => id === "market"), "zoo", "a new one comes in the very next round");
  assert.equal(G.pick("x", ["market"], all), "market");
});

test("a round with a game is not longer in questions, and every card is still asked", () => {
  const rng = seeded(5);
  const keys = ["西瓜", "狗", "門"];
  for (let i = 0; i < 300; i += 1) {
    const plain = taigi.steps({ deck: "mixed", keys }, {}, rng, 2);
    const game = { type: "market" };
    const fresh = i % 2 === 0;
    const steps = G.into(plain, game, ["西瓜"], fresh, rng);
    assert.equal(steps.length, plain.length - 1);
    const rest = steps.filter((one) => one !== game);
    keys.forEach((key) => assert.ok(rest.some((one) => one.type !== "meet" && one.key === key), key));
    assert.ok(!rest.some((one) => one.type === "find" && one.key === "西瓜"), "the card that is sold is found at the market");
    const at = steps.indexOf(game);
    assert.ok(steps.slice(0, at).filter((one) => one.type === "meet").length === 3, "after the cards were shown");
    if (fresh) assert.equal(at, 3);
  }
});

test("the drawings", () => {
  assert.equal((art.lamps(3).match(/mk-lamp on/g) || []).length, 3);
  [1, 2, 3].forEach((n) => {
    const [at, look] = art.bubble(n);
    assert.equal((look.match(/mk-speak/g) || []).length, n);
    const left = parseFloat(at.match(/left:([\d.]+)/)[1]);
    const wide = parseFloat(at.match(/width:([\d.]+)/)[1]);
    assert.ok(left + wide < 99.5 && left > 35, `${n}: ${left} ${wide}`);
  });
  assert.ok(!art.tags([]).includes("<svg"));
});
