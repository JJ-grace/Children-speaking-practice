const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const { makePractice, weekKey, formatTaipei } = require("../js/daily.js");

test("a day is four short tasks and eight items", () => {
  const plan = makePractice("2026-12-16", data);
  assert.equal(plan.tasks.length, 4);
  assert.deepEqual(plan.tasks.map((task) => task.kind), [
    "articulation",
    "comprehension",
    "expression",
    "articulation",
  ]);
  const count = plan.tasks.reduce((sum, task) => sum + task.itemIds.length, 0);
  assert.equal(count, 8);
  plan.tasks.forEach((task) => assert.equal(task.itemIds.length, 2));
  const ids = plan.tasks.flatMap((task) => task.itemIds);
  assert.equal(new Set(ids).size, ids.length);
});

test("the same week repeats the same practice set", () => {
  const wednesday = makePractice("2026-12-16", data);
  const thursday = makePractice("2026-12-17", data);
  assert.equal(weekKey("2026-12-16"), weekKey("2026-12-17"));
  assert.deepEqual(
    wednesday.tasks.map((task) => task.itemIds),
    thursday.tasks.map((task) => task.itemIds),
  );
  assert.notEqual(weekKey("2026-12-16"), weekKey("2026-12-21"));
  const nextWeek = makePractice("2026-12-21", data);
  assert.notDeepEqual(
    wednesday.tasks.map((task) => task.itemIds),
    nextWeek.tasks.map((task) => task.itemIds),
  );
});

test("each week includes one Taiwan vocabulary word", () => {
  ["2026-12-16", "2026-12-21", "2026-12-28"].forEach((date) => {
    const plan = makePractice(date, data);
    const ids = plan.tasks.filter((task) => task.kind === "articulation").flatMap((task) => task.itemIds);
    const taiwan = ids.filter((id) => data.wordsById[id].taiwan);
    assert.equal(taiwan.length, 1);
  });
});

test("the same date is stable and Taipei dates format as YYYY-MM-DD", () => {
  const a = makePractice("2026-12-16", data);
  const b = makePractice("2026-12-16", data);
  assert.deepEqual(a, b);
  assert.equal(formatTaipei(new Date("2026-12-16T16:00:00Z")), "2026-12-17");
  assert.equal(formatTaipei(new Date("2026-12-16T15:00:00Z")), "2026-12-16");
});
