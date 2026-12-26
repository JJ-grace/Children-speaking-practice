// 每一科的正確率 (js/score.js) and how it goes between a family's phones (js/sync.js).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const score = require("../js/score.js");
const syncApi = require("../js/sync.js");
const { createStore } = require("../js/store.js");
const stamps = require("../js/day-stamps.js");
const app = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");

const at = (day, hour = 12) => Date.parse(`${day}T00:00:00Z`) + (hour - 8) * 3600000; // Taipei
const many = (box, day, unit, level, n, right, what) => {
  for (let i = 0; i < n; i += 1) box = score.answered(box, day, unit, level, i < right, what || "q");
  return box;
};

test("the week goes from Monday to Sunday, also over a new year", () => {
  assert.equal(score.monday("2026-12-26"), "2026-12-21");
  assert.equal(score.monday("2026-12-27"), "2026-12-21", "Sunday is the last day");
  assert.equal(score.monday("2026-12-28"), "2026-12-28");
  assert.equal(score.monday("2027-01-01"), "2026-12-28");
});

test("this week's rate for each subject and level, beside last week's", () => {
  let box = many({}, "2026-12-20", "math", 1, 10, 8); // Sunday of last week
  box = many(box, "2026-12-21", "math", 1, 4, 3);
  box = many(box, "2026-12-26", "math", 2, 6, 3, "fold");
  ["say", "find", "tell", "story", "game"].forEach((unit) => { box = score.answered(box, "2026-12-26", unit, 2, true, ""); });
  box = score.answered(box, "2026-12-26", "house", 3, false, "狗");
  const week = score.week(box, {}, "2026-12-26");
  const math = week.now.subjects.math;
  assert.equal(`${math.n} ${math.r} ${score.percent(math)}`, "10 6 60");
  assert.deepEqual(math.levels, { 1: { n: 4, r: 3 }, 2: { n: 6, r: 3 }, 3: { n: 0, r: 0 } });
  assert.deepEqual(math.missed, [{ id: "fold", count: 3 }, { id: "q", count: 1 }]);
  assert.equal(score.percent(week.last.subjects.math), 80);
  assert.equal(week.now.subjects.say.n, 5, "everything of 說話練習 is one subject");
  assert.deepEqual(week.now.subjects.zhuyin.missed, [{ id: "狗", count: 1 }], "蓋房子 belongs to 認識注音");
  assert.equal(week.now.subjects.taigi.n, 0);
  assert.equal(week.compare, true);
  const monday = score.week(box, {}, "2026-12-28");
  assert.equal(monday.now.subjects.math.n, 0, "a new week starts empty");
  assert.equal(monday.last.subjects.math.n, 10);
});

test("the first week compares with nothing, and its minutes begin on the day the counting began", () => {
  const box = score.spoke(many({}, "2026-12-26", "explore", 1, 3, 2), "2026-12-26");
  const time = { "2026-12-18": 1200, "2026-12-22": 1800, "2026-12-26": 600, "2026-12-27": 5 };
  const week = score.week(box, time, "2026-12-27");
  assert.equal(week.compare, false);
  assert.deepEqual([week.now.spoke, week.now.days, week.now.minutes, week.last.days], [1, 1, 10, 0]);
  const next = score.week(box, Object.assign({ "2026-12-28": 90 }, time), "2026-12-28");
  assert.equal(next.compare, true);
  assert.deepEqual([next.last.spoke, next.last.days, next.last.minutes, next.now.days], [1, 1, 10, 1]);
  const none = score.week({}, time, "2026-12-27");
  assert.deepEqual([none.began, none.compare, none.now.days], ["", false, 0]);
});

test("known for the first time: named once a week; a level outside 1–3 is brought inside", () => {
  let box = score.learned({}, "2026-12-26", "math", ["fold", "7"]);
  box = score.learned(box, "2026-12-27", "math", ["fold"]);
  assert.deepEqual(score.week(box, {}, "2026-12-27").now.subjects.math.fresh.sort(), ["7", "fold"]);
  box = score.answered(score.answered({}, "2026-12-26", "find", 4, true), "2026-12-26", "say", undefined, true);
  const { levels } = score.week(box, {}, "2026-12-26").now.subjects.say;
  assert.deepEqual([levels[3].n, levels[1].n], [1, 1]);
});

test("days gone by leave: last week is always whole, and the box stays small", () => {
  let box = {};
  // Three weeks of 130 questions a day in all six subjects, a fourth of them missed.
  const units = ["say", "math", "explore", "zhuyin", "english", "taigi"];
  for (let d = 0; d < 21; d += 1) {
    const day = score.plus("2026-12-07", d);
    for (let i = 0; i < 130; i += 1) box = score.answered(box, day, units[i % 6], 1 + (i % 2), i % 4 !== 0, i % 6 ? `question-${i}` : "");
    box = score.learned(box, day, "explore", Array.from({ length: 15 }, (_, i) => `d${d}-${i}`));
  }
  const today = "2026-12-27"; // Sunday
  const days = Object.keys(box).filter((key) => /\|n$/.test(key)).map((key) => key.slice(0, 10));
  assert.ok(days.includes("2026-12-14"), "Monday of last week is there on Sunday");
  assert.ok(!days.includes("2026-12-12"));
  assert.equal(score.week(box, {}, today).last.subjects.math.n, score.week(box, {}, "2026-12-20").now.subjects.math.n);
  const doc = syncApi.absorb("rewards", null, { score: box }, "phone-a", at(today), 0);
  const kb = JSON.stringify(doc.c).length / 1024;
  assert.ok(kb < 40, `${Math.round(kb)} KB of a child's record`);
});

test("two phones of one child add up, and no answer counts twice however often they sync", () => {
  const day = "2026-12-26";
  const now = at(day);
  const rows = (doc) => syncApi.value("rewards", doc).score;
  let a = syncApi.absorb("rewards", null, { score: many({}, day, "math", 1, 6, 4) }, "aaa", now, 0);
  let b = syncApi.absorb("rewards", null, { score: many({}, day, "math", 1, 5, 5) }, "bbb", now, 0);
  let both = syncApi.merge("rewards", a, b, now);
  assert.equal(rows(both)[`${day}|math|1|n`], 11);
  // Each phone takes over the sum, answers more and syncs again, a few times.
  for (let i = 0; i < 4; i += 1) {
    a = syncApi.absorb("rewards", both, { score: score.answered(rows(both), day, "math", 1, true) }, "aaa", now, 0);
    b = syncApi.absorb("rewards", both, { score: score.answered(rows(both), day, "math", 1, false, "fold") }, "bbb", now, 0);
    both = syncApi.merge("rewards", syncApi.merge("rewards", b, a, now), syncApi.merge("rewards", a, both, now), now);
  }
  const { math } = score.week(rows(both), {}, day).now.subjects;
  assert.deepEqual([math.n, math.r, math.missed.find((row) => row.id === "fold").count], [19, 13, 4 + 2 - 2]);
});

test("a phone with the older version loses nothing, also at the moment it gets the new one", () => {
  const day = "2026-12-26";
  const now = at(day);
  const fresh = syncApi.absorb("rewards", null, { coins: 5, score: many({}, day, "math", 1, 6, 4) }, "new", now, 0);
  // The older version keeps the parts of the doc it does not know, and saves rewards without score.
  const old = syncApi.absorb("rewards", syncApi.merge("rewards", null, fresh, now), { coins: 9 }, "old", now, 0);
  const back = syncApi.merge("rewards", fresh, old, now);
  assert.equal(syncApi.value("rewards", back).score[`${day}|math|1|n`], 6);
  assert.equal(syncApi.value("rewards", back).coins, 9);
  // It is updated: its own first answers are there, the other phone's are not in its record yet.
  const updated = syncApi.absorb("rewards", old, { coins: 9, score: many({}, day, "say", 1, 2, 1) }, "old", now, 0);
  const box = syncApi.value("rewards", updated).score;
  assert.deepEqual([box[`${day}|math|1|n`], box[`${day}|say|1|n`]], [6, 2]);
});

test("the old days also leave the family's record", () => {
  const before = syncApi.absorb("rewards", null, { score: many({}, "2026-12-10", "math", 1, 3, 3) }, "aaa", at("2026-12-10"), 0);
  const later = syncApi.merge("rewards", before, null, at("2026-12-28"));
  assert.deepEqual(syncApi.value("rewards", later).score, {});
});

test("kept for each child, and gone when a parent clears the child's record", () => {
  const bag = {};
  const store = createStore({ getItem: (k) => (k in bag ? bag[k] : null), setItem: (k, v) => { bag[k] = String(v); }, removeItem: (k) => { delete bag[k]; } });
  const one = store.addProfile("安安");
  const two = store.addProfile("樂樂");
  store.setActive(one.id);
  store.saveRewards(Object.assign(store.loadRewards(), { score: { "2026-12-26|math|1|n": 3, "2026-12-26|math|1|r": "x" } }));
  assert.deepEqual(store.loadRewards().score, { "2026-12-26|math|1|n": 3 }, "a broken number is left out");
  store.setActive(two.id);
  assert.deepEqual(store.loadRewards().score, {});
  store.setActive(one.id);
  store.clearAll();
  assert.deepEqual(store.loadRewards().score, {});
});

// TY, 2026-12-26: 「順序和首頁一樣順序」.
test("one order for the home buttons, 孩子的表現 and 題目難度", () => {
  assert.deepEqual(score.SUBJECTS, ["say", "math", "explore", "zhuyin", "english", "taigi"]);
  assert.deepEqual(score.SUBJECTS, stamps.UNITS, "the stamps too");
  assert.equal((app.match(/scoreApi\.SUBJECTS\.map/g) || []).length, 3);
});
