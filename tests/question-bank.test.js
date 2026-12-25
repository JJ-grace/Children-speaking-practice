const test = require("node:test");
const assert = require("node:assert/strict");
const from = (name) => require(`../js/${name}.js`);
const deps = { data: from("data"), zhuyin: from("zhuyin"), house: from("zy-house"), english: from("english"), taigi: from("taigi"), math: from("math"), explore: from("explore"), moles: from("moles") };
const { make, metBefore, UNITS } = from("question-bank");
const daily = from("daily");
const wordGames = from("word-games");
const bank = make(deps);
const some = (n) => Array.from({ length: n }, (_, i) => i);

test("every unit has its questions, each with a level and a group", () => {
  assert.deepEqual(bank.units().sort(), UNITS.slice().sort());
  assert.equal(bank.cards("explore").length, deps.explore.KEYS.length);
  assert.equal(bank.cards("say").length, deps.data.words.length);
  assert.equal(bank.cards("find").length, deps.data.comprehension.length);
  assert.equal(bank.cards("tell").length, deps.data.expression.length);
  assert.equal(bank.cards("story").length, deps.data.pictureStories.length + deps.data.listenStories.length);
  assert.equal(bank.cards("math").length, deps.math.KEYS.length);
  assert.equal(bank.cards("taigi").length, deps.taigi.DECK_ORDER.reduce((sum, deck) => sum + deps.taigi.DECKS[deck].items.length, 0));
  bank.units().forEach((unit) => {
    assert.equal(Object.values(bank.sizes(unit)).reduce((sum, n) => sum + n, 0), bank.cards(unit).length, unit);
    // The server keeps ids of up to 60 characters and parts of this shape (usage_items_report).
    bank.cards(unit).forEach((card) => {
      assert.ok(card.length <= 50 && !card.includes("/"), `${unit} ${card}`);
      assert.match(bank.part(unit, card), /^[0-9]\.[a-z0-9]{1,16}$/, `${unit} ${card}`);
    });
    assert.ok(JSON.stringify(bank.sizes(unit)).length < 1500, unit);
  });
  assert.equal(bank.part("explore", "melon"), "1.nature");
  assert.equal(bank.part("english", "apple/find"), "0.words");
  assert.equal(bank.part("explore", "not-there"), "");
  assert.equal(bank.part("nothing", "melon"), "");
  assert.equal(bank.part("say", "constructor"), "");
});

// What the units really ask, so that no question is left out of the count.
const inBank = (unit, id, what) => assert.ok(bank.part(unit, id), `${unit} ${id} is asked but not in the bank (${what || ""})`);

test("every question the units make is in the bank", () => {
  const { zhuyin, house, english, taigi, math, explore } = deps;
  [1, 2, 3].forEach((level) => {
    some(150).forEach(() => {
      explore.makeRound(level, {}).steps.forEach((step) => inBank("explore", step.id));
      zhuyin.randomSteps(zhuyin.pickRound(level), undefined, level).forEach((step) => {
        inBank("zhuyin", step.sym);
        if (step.key) inBank("zyword", step.key);
      });
      house.steps(level).filter((step) => step.type === "house").forEach((step) => inBank("house", step.word));
    });
    some(200).forEach((i) => {
      math.makeRound(level, { met: i % 2 ? math.KEYS : [], known: math.KEYS, deck: math.DECKS[i % math.DECKS.length] }).steps.forEach((step) => inBank("math", step.key, step.type));
      ["words", "letters", "numbers"].forEach((deck) => english.steps(english.nextRound(level, deck, i % 2 ? english.LETTERS : [], []), level).forEach((step) => inBank("english", step.sym)));
      const progress = taigi.cleanProgress(i % 2 ? { next: taigi.DECK_ORDER[i % taigi.DECK_ORDER.length] } : Object.fromEntries(taigi.DECK_ORDER.map((deck) => [deck, taigi.DECKS[deck].items.map((item) => item.key)])));
      taigi.steps(taigi.nextRound(progress, level), progress, null, level).forEach((step) => inBank("taigi", step.key));
    });
  });
});

test("every item of 說話練習 and its small games is in the bank", () => {
  const { data, moles } = deps;
  const UNIT = { articulation: "say", comprehension: "find", expression: "tell", story: "story" };
  some(60).forEach((i) => {
    const plan = daily.makePractice(`2026-12-${String(1 + (i % 28)).padStart(2, "0")}`, data, { profileId: `k${i}`, level: 1 + (i % 3), listenLevel: i % 5, speakLevel: i % 4 });
    plan.tasks.filter((task) => UNIT[task.kind]).forEach((task) => task.itemIds.forEach((id) => inBank(UNIT[task.kind], id)));
    wordGames.listenRounds(data.gameWords, { level: 1 + (i % 4) }).forEach((round) => inBank("game", `listen:${round.say}`));
    moles.makeRounds(data.words, {}).forEach((round) => inBank("game", `mole:${round.target.text}`));
    inBank("game", `jump:${wordGames.jumpWord(data.words, {})}`);
  });
});

test("metBefore: only what the units kept, by unit, and nothing made up", () => {
  const history = [
    { area: "articulation", itemId: "dad", level: "try" }, { area: "articulation", itemId: "dad", level: "got-it" },
    { area: "comprehension", itemId: "find-cat", skipped: true }, { area: "expression", itemId: "say-dog" }, null,
  ];
  const met = metBefore({ exploreMet: ["melon"], englishMet: ["apple"], englishKnown: ["apple", "A"], mathMet: ["3"], zhuyinKnown: ["ㄅ"], zhuyinWords: ["fridge"], played: { zhuyin: { ㄆ: 5 }, house: { 狗: 5 }, game: { 兔子: 5 } }, taigi: { next: "fruits", fruits: ["蘋果"] } }, history);
  assert.deepEqual(met, { say: ["dad"], find: [], tell: ["say-dog"], zhuyin: ["ㄅ", "ㄆ"], zyword: ["fridge"], house: ["狗"], english: ["apple", "A"], taigi: ["蘋果"], math: ["3"], explore: ["melon"] });
  assert.ok(Object.values(metBefore(null, null)).every((list) => list.length === 0));
});
