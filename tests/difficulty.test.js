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

test("the challenge level has picture questions with four close choices", () => {
  const challenge = data.comprehension.filter((item) => item.difficulty === 4);
  assert.ok(challenge.length >= 30, `only ${challenge.length} challenge questions`);
  challenge.forEach((item) => {
    assert.equal(item.choices.length, 4, item.id);
    assert.equal(item.choices.filter((choice) => choice.ok).length, 1, item.id);
    const names = item.choices.map((choice) => choice.name);
    assert.equal(new Set(names).size, 4, item.id);
    const pics = item.choices.map((choice) => choice.emoji);
    assert.equal(new Set(pics).size, 4, item.id);
  });
});

test("a parent-picked listening level gives questions at that level", () => {
  [1, 2, 3, 4].forEach((level) => {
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
    const hard = daily.makePractice(date, data, { profileId: "an", listenLevel: 4 });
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

test("auto keeps the old plan and never reaches the challenge level", () => {
  const before = daily.makePractice("2026-12-16", data, { profileId: "an", level: 3 });
  const zero = daily.makePractice("2026-12-16", data, { profileId: "an", level: 3, listenLevel: 0, speakLevel: 0 });
  assert.deepEqual(before.tasks, zero.tasks);
  plansFor({ level: 3 }).forEach((plan) => {
    plan.tasks.find((task) => task.kind === "comprehension").itemIds
      .forEach((id) => assert.ok(diffOf(data.comprehension, id) <= 3, id));
  });
});

test("extra rounds keep the picked level and do not repeat today's questions", () => {
  const first = daily.makePractice("2026-12-16", data, { profileId: "an", listenLevel: 4 });
  first.usedIds = first.tasks.flatMap((task) => task.itemIds);
  const second = daily.nextRound(first, data, {});
  const ids = second.tasks.find((task) => task.kind === "comprehension").itemIds;
  ids.forEach((id) => {
    assert.equal(diffOf(data.comprehension, id), 4);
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
  box.saveMeta(Object.assign(box.loadMeta(), { listenLevel: 4, speakLevel: 2 }));
  assert.equal(box.loadMeta().listenLevel, 4);
  assert.equal(box.loadMeta().speakLevel, 2);
  box.setActive(bo.id);
  assert.equal(box.loadMeta().listenLevel, 0);
  box.saveMeta(Object.assign(box.loadMeta(), { listenLevel: 9 }));
  assert.equal(box.loadMeta().listenLevel, 0);

  box.setActive(an.id);
  const now = new Date("2026-12-16T02:00:00Z");
  const auto = daily.loadToday(data, box, now, {});
  const picked = daily.loadToday(data, box, now, { listenLevel: 4 });
  assert.notEqual(auto.levelKey, picked.levelKey);
  // The small game can be the second task, so find the picture task by its id.
  const find = (plan) => plan.tasks.find((task) => task.id === "find");
  find(picked).itemIds.forEach((id) => assert.equal(diffOf(data.comprehension, id), 4));
  picked.tasks[0].cursor = 1;
  box.saveDaily(picked);
  const later = daily.loadToday(data, box, now, {});
  assert.deepEqual(find(later).itemIds, find(picked).itemIds, "a started day stays the same");
});
