const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const { makePractice, weekKey, formatTaipei, practiceLevel, nextRound } = require("../js/daily.js");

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

test("each day and each child gets a different set", () => {
  const wednesday = makePractice("2026-12-16", data, { profileId: "an" });
  const thursday = makePractice("2026-12-17", data, { profileId: "an" });
  const other = makePractice("2026-12-16", data, { profileId: "bo" });
  assert.equal(weekKey("2026-12-16"), weekKey("2026-12-17"));
  assert.notDeepEqual(
    wednesday.tasks.map((task) => task.itemIds),
    thursday.tasks.map((task) => task.itemIds),
  );
  assert.notDeepEqual(
    wednesday.tasks.map((task) => task.itemIds),
    other.tasks.map((task) => task.itemIds),
  );
  const again = makePractice("2026-12-16", data, { profileId: "an" });
  assert.deepEqual(wednesday, again);
});

test("each week includes one Taiwan vocabulary word", () => {
  ["2026-12-16", "2026-12-21", "2026-12-28"].forEach((date) => {
    const plan = makePractice(date, data);
    const ids = plan.tasks.filter((task) => task.kind === "articulation").flatMap((task) => task.itemIds);
    const taiwan = ids.filter((id) => data.wordsById[id].taiwan);
    assert.equal(taiwan.length, 1);
  });
});

test("recent words are left out and another round uses different items", () => {
  // Level 1 only draws difficulty-1 words, so keep the last eight of those fresh.
  const easyIds = data.words.filter((word) => (word.difficulty || 1) === 1).map((word) => word.id);
  const keep = new Set(easyIds.slice(-8));
  const recent = data.words.map((word) => word.id).filter((id) => !keep.has(id));
  const plan = makePractice("2026-12-16", data, { profileId: "an", recentIds: recent, level: 1 });
  plan.tasks.filter((task) => task.kind === "articulation").flatMap((task) => task.itemIds).forEach((id) => {
    assert.ok(keep.has(id), id);
  });
  const extra = nextRound(plan, data, { profileId: "an", level: 1, recentIds: recent });
  assert.equal(extra.round, 1);
  assert.equal(extra.extra, true);
  assert.notDeepEqual(
    plan.tasks.map((task) => task.itemIds),
    extra.tasks.map((task) => task.itemIds),
  );
  const used = new Set(plan.tasks.flatMap((task) => task.itemIds));
  extra.tasks.flatMap((task) => task.itemIds).forEach((id) => assert.equal(used.has(id), false, id));
});

test("enough successes raise the difficulty for the next set", () => {
  const easy = data.words.find((word) => (word.difficulty || 1) === 1);
  const history = Array.from({ length: 6 }, () => ({
    area: "articulation",
    level: "got-it",
    itemId: easy.id,
    difficulty: 1,
  }));
  assert.equal(practiceLevel(history.slice(0, 5), data), 1);
  assert.equal(practiceLevel(history, data), 2);
  const harder = makePractice("2026-12-16", data, { profileId: "lv", level: practiceLevel(history, data) });
  assert.equal(harder.level, 2);
});

test("the same date is stable and Taipei dates format as YYYY-MM-DD", () => {
  const a = makePractice("2026-12-16", data);
  const b = makePractice("2026-12-16", data);
  assert.deepEqual(a, b);
  assert.equal(formatTaipei(new Date("2026-12-16T16:00:00Z")), "2026-12-17");
  assert.equal(formatTaipei(new Date("2026-12-16T15:00:00Z")), "2026-12-16");
});
