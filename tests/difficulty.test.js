const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const daily = require("../js/daily.js");
const storeApi = require("../js/store.js");

const DATES = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"];
const diffOf = (list, id) => (list.find((item) => item.id === id) || {}).difficulty || 1;

function plansFor(options) {
  return DATES.flatMap((date) => ["an", "bo"].map((profileId) => daily.makePractice(date, data, Object.assign({ profileId }, options))));
}

// TY, 2026-12-26: 「聽懂題難度選項和其他依樣」. 挑戰 (4) went into 困難, with nothing taken out.
test("the listening level has the same choices as the others, and 困難 holds the former 挑戰 questions", () => {
  assert.equal(daily.MAX_LISTEN, daily.MAX_SPEAK);
  const at = (level) => data.comprehension.filter((item) => (item.difficulty || 1) === level);
  assert.deepEqual([1, 2, 3].map((level) => at(level).length), [41, 51, 77]);
  assert.equal(data.comprehension.length, 41 + 51 + 77, "every question has one of the three levels");
  const four = at(3).filter((item) => item.choices.length === 4);
  assert.equal(four.length, 41);
  four.forEach((item) => {
    assert.equal(item.choices.length, 4, item.id);
    assert.equal(item.choices.filter((choice) => choice.ok).length, 1, item.id);
    const names = item.choices.map((choice) => choice.name);
    assert.equal(new Set(names).size, 4, item.id);
    const pics = item.choices.map((choice) => choice.emoji);
    assert.equal(new Set(pics).size, 4, item.id);
  });
});

test("a parent-picked listening level gives questions at that level", () => {
  [1, 2, 3].forEach((level) => {
    plansFor({ listenLevel: level }).forEach((plan) => {
      const find = plan.tasks.find((task) => task.kind === "comprehension");
      assert.equal(find.itemIds.length, 2);
      find.itemIds.forEach((id) => assert.equal(diffOf(data.comprehension, id), level, `level ${level}: ${id}`));
    });
  });
});

test("the listening setting leaves the speaking items alone", () => {
  DATES.forEach((date) => {
    const auto = daily.makePractice(date, data, { profileId: "an" });
    const hard = daily.makePractice(date, data, { profileId: "an", listenLevel: 3 });
    const speak = (plan) => plan.tasks.filter((task) => task.kind !== "comprehension").map((task) => task.itemIds);
    hard.tasks.filter((task) => task.kind !== "comprehension").forEach((task) => {
      const list = task.kind === "expression" ? data.expression : data.words;
      task.itemIds.forEach((id) => assert.ok(diffOf(list, id) <= 1, `${id} got harder`));
    });
    assert.equal(speak(auto).flat().length, speak(hard).flat().length);
  });
});

test("a parent-picked speaking level changes the words and the describe questions", () => {
  plansFor({ speakLevel: 3 }).forEach((plan) => {
    const words = plan.tasks.filter((task) => task.kind === "articulation").flatMap((task) => task.itemIds);
    const hard = words.filter((id) => diffOf(data.words, id) === 3);
    assert.ok(hard.length >= 3, `only ${hard.length} sentence items`);
    const tell = plan.tasks.find((task) => task.kind === "expression");
    tell.itemIds.forEach((id) => assert.equal(diffOf(data.expression, id), 3, id));
  });
  plansFor({ speakLevel: 1 }).forEach((plan) => {
    plan.tasks.filter((task) => task.kind === "articulation").flatMap((task) => task.itemIds)
      .forEach((id) => assert.equal(diffOf(data.words, id), 1, id));
  });
});

test("auto keeps the old plan", () => {
  const before = daily.makePractice("2026-12-16", data, { profileId: "an", level: 3 });
  const zero = daily.makePractice("2026-12-16", data, { profileId: "an", level: 3, listenLevel: 0, speakLevel: 0 });
  assert.deepEqual(before.tasks, zero.tasks);
  [1, 2].forEach((level) => plansFor({ level }).forEach((plan) => {
    plan.tasks.find((task) => task.kind === "comprehension").itemIds
      .forEach((id) => assert.ok(diffOf(data.comprehension, id) <= level, `level ${level}: ${id}`));
  }));
});

test("困難 mixes the three-picture and the four-picture questions", () => {
  const seen = { 3: 0, 4: 0 };
  let both = 0;
  const rounds = 200;
  for (let i = 0; i < rounds; i += 1) {
    const plan = daily.makePractice("2026-12-26", data, { profileId: `k${i}`, listenLevel: 3 });
    const sizes = plan.tasks.find((task) => task.kind === "comprehension").itemIds
      .map((id) => data.comprehensionById[id].choices.length);
    sizes.forEach((size) => { seen[size] += 1; });
    if (new Set(sizes).size === 2) both += 1;
  }
  assert.ok(seen[4] > rounds * 0.8 && seen[4] < rounds * 1.3, JSON.stringify(seen));
  assert.ok(both > rounds * 0.35, `${both} rounds of ${rounds} had both`);
});

test("extra rounds keep the picked level and do not repeat today's questions", () => {
  const first = daily.makePractice("2026-12-16", data, { profileId: "an", listenLevel: 3 });
  first.usedIds = first.tasks.flatMap((task) => task.itemIds);
  const second = daily.nextRound(first, data, {});
  const ids = second.tasks.find((task) => task.kind === "comprehension").itemIds;
  ids.forEach((id) => {
    assert.equal(diffOf(data.comprehension, id), 3);
    assert.ok(!first.tasks.find((task) => task.kind === "comprehension").itemIds.includes(id));
  });
});

test("picture order is mixed and stays the same for one question", () => {
  let firstIsRight = 0;
  data.comprehension.forEach((item) => {
    const order = daily.choiceOrder(item, "an|2026-12-16|r0");
    assert.deepEqual(order, daily.choiceOrder(item, "an|2026-12-16|r0"));
    assert.equal(order.length, item.choices.length);
    assert.deepEqual(new Set(order), new Set(item.choices));
    if (order[0].ok) firstIsRight += 1;
  });
  assert.ok(firstIsRight < data.comprehension.length * 0.5, `${firstIsRight} answers still first`);
});

test("each child remembers their own difficulty settings and today's plan follows a change", () => {
  const memory = {};
  const box = storeApi.createStore({
    getItem(key) { return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null; },
    setItem(key, value) { memory[key] = String(value); },
    removeItem(key) { delete memory[key]; },
  });
  const an = box.addProfile("安安");
  const bo = box.addProfile("寶寶");
  box.setActive(an.id);
  assert.equal(box.loadMeta().listenLevel, 0);
  assert.equal(box.loadMeta().speakLevel, 0);
  box.saveMeta(Object.assign(box.loadMeta(), { listenLevel: 3, speakLevel: 2 }));
  assert.equal(box.loadMeta().listenLevel, 3);
  assert.equal(box.loadMeta().speakLevel, 2);
  box.setActive(bo.id);
  assert.equal(box.loadMeta().listenLevel, 0);
  box.saveMeta(Object.assign(box.loadMeta(), { listenLevel: 9 }));
  assert.equal(box.loadMeta().listenLevel, 0);

  box.setActive(an.id);
  const now = new Date("2026-12-16T02:00:00Z");
  const auto = daily.loadToday(data, box, now, {});
  const picked = daily.loadToday(data, box, now, { listenLevel: 3 });
  assert.notEqual(auto.levelKey, picked.levelKey);
  // The small game can be the second task, so find the picture task by its id.
  const find = (plan) => plan.tasks.find((task) => task.id === "find");
  find(picked).itemIds.forEach((id) => assert.equal(diffOf(data.comprehension, id), 3));
  picked.tasks[0].cursor = 1;
  box.saveDaily(picked);
  const later = daily.loadToday(data, box, now, {});
  assert.deepEqual(find(later).itemIds, find(picked).itemIds, "a started day stays the same");
});

test("a phone set to 挑戰 becomes 困難 and keeps its record and a day already started", () => {
  const memory = {};
  const box = storeApi.createStore({
    getItem(key) { return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null; },
    setItem(key, value) { memory[key] = String(value); },
    removeItem(key) { delete memory[key]; },
  });
  box.setActive(box.addProfile("安安").id);
  box.saveMeta(Object.assign(box.loadMeta(), { listenLevel: 4, speakLevel: 3 }));
  assert.equal(box.loadMeta().listenLevel, 3);
  assert.equal(box.loadMeta().speakLevel, 3);

  const now = new Date("2026-12-26T02:00:00Z");
  const old = daily.makePractice("2026-12-26", data, { profileId: "an", listenLevel: 3, speakLevel: 3 });
  Object.assign(old, { listenLevel: 4, levelKey: "L4S3" });
  // Not started: made again at 困難. Started: it goes on as it is, and so does the round after it.
  box.saveDaily(JSON.parse(JSON.stringify(old)));
  assert.equal(daily.loadToday(data, box, now, { listenLevel: 3, speakLevel: 3 }).levelKey, "L3S3");
  old.tasks[0].cursor = 1;
  box.saveDaily(JSON.parse(JSON.stringify(old)));
  const kept = daily.loadToday(data, box, now, { listenLevel: 3, speakLevel: 3 });
  assert.deepEqual(kept.tasks, old.tasks);
  const next = daily.nextRound(kept, data, {});
  assert.equal(next.listenLevel, 3);
  next.tasks.find((task) => task.kind === "comprehension").itemIds
    .forEach((id) => assert.equal(diffOf(data.comprehension, id), 3, id));

  // An answer written down at the old level 4 does not move 自動, which goes by levels 1 and 2.
  const rows = data.comprehension.filter((item) => item.choices.length === 4)
    .map((item) => ({ itemId: item.id, area: "comprehension", level: "got-it", difficulty: 4 }));
  assert.equal(daily.practiceLevel(rows, data), 1);
});
