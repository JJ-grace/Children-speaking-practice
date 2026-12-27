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

test("this week, last week and everything so far, for each subject and level", () => {
  let box = many({}, "2026-12-20", "math", 1, 10, 8); // Sunday of last week
  box = many(box, "2026-12-21", "math", 1, 4, 3);
  box = many(box, "2026-12-26", "math", 2, 6, 3, "fold");
  ["say", "find", "tell", "story", "game"].forEach((unit) => { box = score.answered(box, "2026-12-26", unit, 2, true, ""); });
  box = score.answered(box, "2026-12-26", "house", 3, false, "狗");
  const week = score.report(box, {}, "2026-12-26");
  const math = week.now.subjects.math;
  assert.equal(`${math.n} ${math.r} ${score.percent(math)}`, "10 6 60");
  assert.deepEqual(math.levels, { 1: { n: 4, r: 3 }, 2: { n: 6, r: 3 }, 3: { n: 0, r: 0 } });
  assert.deepEqual(week.missed.math.map(({ id, count }) => [id, count]), [["fold", 3], ["q", 3]]);
  assert.equal(score.percent(week.last.subjects.math), 80);
  assert.deepEqual([week.all.subjects.math.n, week.all.subjects.math.r], [20, 14]);
  assert.equal(week.now.subjects.say.n, 5, "everything of 說話練習 is one subject");
  assert.deepEqual(week.missed.zhuyin.map((row) => row.id), ["狗"], "蓋房子 belongs to 認識注音");
  assert.equal(week.now.subjects.taigi.n, 0);
  const monday = score.report(box, {}, "2026-12-28");
  assert.equal(monday.now.subjects.math.n, 0, "a new week starts empty");
  assert.equal(monday.last.subjects.math.n, 10);
  assert.equal(monday.all.subjects.math.n, 20, "what was answered before is still there on a Monday");
});

test("the questions missed in the last 7 days, today included", () => {
  let box = {};
  for (let d = 0; d < 9; d += 1) box = score.answered(box, score.plus("2026-12-20", d), "math", 1, false, `d${20 + d}`);
  const { missed } = score.report(box, {}, "2026-12-28");
  assert.deepEqual(missed.math.map((row) => row.id).sort(), ["d22", "d23", "d24", "d25", "d26", "d27", "d28"]);
});

test("the minutes begin on the day the counting began", () => {
  const box = score.spoke(many({}, "2026-12-26", "explore", 1, 3, 2), "2026-12-26");
  const time = { "2026-12-18": 1200, "2026-12-22": 1800, "2026-12-26": 600, "2026-12-27": 5 };
  const week = score.report(box, time, "2026-12-27");
  assert.equal(week.since, "2026-12-26");
  assert.deepEqual([week.now.spoke, week.now.days, week.now.minutes, week.last.days], [1, 1, 10, 0]);
  const next = score.report(box, Object.assign({ "2026-12-28": 90 }, time), "2026-12-28");
  assert.deepEqual([next.last.spoke, next.last.days, next.last.minutes, next.now.days, next.all.spoke], [1, 1, 10, 1, 1]);
  const none = score.report({}, time, "2026-12-27");
  assert.deepEqual([none.since, none.now.days], ["", 0]);
});

test("known for the first time: named once a week; a level outside 1–3 is brought inside", () => {
  let box = score.learned({}, "2026-12-26", "math", ["fold", "7"]);
  box = score.learned(box, "2026-12-27", "math", ["fold"]);
  assert.deepEqual(score.report(box, {}, "2026-12-27").now.subjects.math.fresh.sort(), ["7", "fold"]);
  box = score.answered(score.answered({}, "2026-12-26", "find", 4, true), "2026-12-26", "say", undefined, true);
  const { levels } = score.report(box, {}, "2026-12-26").now.subjects.say;
  assert.deepEqual([levels[3].n, levels[1].n], [1, 1]);
});

// TY, 2026-12-28: 「我想知道這週和累積」.
test("half a year: the total holds every answer, last week is whole, and the box stays small", () => {
  let box = {};
  // 130 questions a day in all six subjects, a fourth of them missed.
  const units = ["say", "math", "explore", "zhuyin", "english", "taigi"];
  let today = "";
  for (let d = 0; d < 180; d += 1) {
    today = score.plus("2026-12-26", d);
    for (let i = 0; i < 130; i += 1) box = score.answered(box, today, units[i % 6], 1 + (i % 2), i % 4 !== 0, i % 6 ? `question-${i}` : "");
    box = score.spoke(score.learned(box, today, "explore", Array.from({ length: 15 }, (_, i) => `d${d}-${i}`)), today);
    if (d % 7 !== 1) continue; // Sunday
    const { all, last, since } = score.report(box, {}, today);
    assert.equal(Object.values(all.subjects).reduce((sum, row) => sum + row.n, 0), 130 * (d + 1));
    assert.equal(all.spoke, d + 1);
    assert.equal(since, "2026-12-26");
    if (d > 13) assert.equal(last.spoke, 7);
  }
  const doc = syncApi.absorb("rewards", null, { score: box }, "phone-a", at(today), 0);
  const kb = JSON.stringify(doc.c).length / 1024;
  assert.ok(kb < 40, `${Math.round(kb)} KB of a child's record`);
});

test("the box of the first version, which had no total, becomes one, and only once", () => {
  let box = { "2026-12-26|math|1|n": 6, "2026-12-26|math|1|r": 4, "2026-12-26|spoke": 9 };
  box = score.answered(box, "2026-12-28", "math", 1, true);
  assert.equal(score.report(box, {}, "2026-12-28").since, "2026-12-26");
  for (const day of ["2027-01-10", "2027-01-11", "2027-01-11", "2027-03-01"]) {
    box = score.spoke(box, day);
    const { math } = score.report(box, {}, day).all.subjects;
    assert.deepEqual([math.n, math.r], [7, 5], day);
  }
  assert.ok(!Object.keys(box).some((key) => key.startsWith("2026-")), "the days themselves have left");
  assert.equal(score.report(box, {}, "2027-03-01").all.spoke, 9 + 4);
});

// Two or three phones of one child for 12 weeks: some days a phone is not opened, some syncs do not come
// through, one phone is away for weeks. In the end the total is what was answered, neither more nor less.
test("the total of a family's phones, however they sync", () => {
  let seed = 7;
  const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let run = 0; run < 25; run += 1) {
    let server = null;
    const phones = ["a", "b", "c"].map((dev) => ({ dev, doc: null, score: {} }));
    const real = { n: 0, r: 0, spoke: 0 };
    let first = "";
    const sync = (one, now) => {
      one.doc = syncApi.merge("rewards", syncApi.absorb("rewards", one.doc, { score: one.score }, one.dev, now, 0), server, now);
      if (chance() < 0.8) server = JSON.parse(JSON.stringify(one.doc)); // else it could read and not write
      one.score = syncApi.value("rewards", one.doc).score;
    };
    let today = "";
    for (let d = 0; d < 84; d += 1) {
      today = score.plus("2026-12-26", d);
      phones.forEach((one, k) => {
        if (chance() < 0.4 || (k === 2 && d > 9 && d < 50)) return;
        for (let i = 0; i < 1 + Math.floor(chance() * 4); i += 1) {
          const right = chance() < 0.7;
          one.score = score.spoke(score.answered(one.score, today, "math", 2, right, "fold"), today);
          first = first || today; real.n += 1; real.r += right ? 1 : 0; real.spoke += 1;
          if (chance() < 0.5) sync(one, at(today));
        }
      });
      const seen = score.report(phones[0].score, {}, today).all;
      assert.ok(seen.subjects.math.n <= real.n, `never more than was answered (day ${d})`);
    }
    for (let i = 0; i < 12; i += 1) phones.forEach((one) => sync(one, at(today)));
    phones.forEach((one) => {
      const { all, since } = score.report(one.score, {}, today);
      assert.deepEqual({ n: all.subjects.math.n, r: all.subjects.math.r, spoke: all.spoke }, real);
      assert.equal(since, first);
    });
  }
});

test("a phone whose clock was weeks ahead makes nothing count twice", () => {
  const day = "2027-01-20";
  let box = {};
  for (let d = 0; d < 26; d += 1) box = score.answered(box, score.plus("2026-12-26", d), "math", 1, true);
  const good = syncApi.absorb("rewards", null, { score: box }, "aaa", at(day), 0);
  const total = (doc, now) => score.report(syncApi.value("rewards", doc).score, {}, now).all.subjects.math.n;
  const later = "2027-03-20";
  let wrong = syncApi.merge("rewards", syncApi.absorb("rewards", null, { score: {} }, "bbb", at(later), 0), good, at(later));
  assert.equal(total(wrong, later), 26);
  // Its clock is right again, and it is alone for a while: nothing is lost and new answers still count.
  const alone = score.answered(syncApi.value("rewards", wrong).score, day, "math", 1, true);
  assert.equal(score.report(alone, {}, day).all.subjects.math.n, 27);
  wrong = syncApi.absorb("rewards", wrong, { score: alone }, "bbb", at(day), 0);
  // It meets the family's record, or the family's record meets what it had sent.
  assert.equal(total(syncApi.merge("rewards", wrong, good, at(day)), day), 27);
  assert.equal(total(syncApi.merge("rewards", good, wrong, at(day)), day), 27);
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
  const { now: week, missed } = score.report(rows(both), {}, day);
  assert.deepEqual([week.subjects.math.n, week.subjects.math.r, missed.math.find((row) => row.id === "fold").count], [19, 13, 4]);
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

test("the old days also leave the family's record, into its total", () => {
  const before = syncApi.absorb("rewards", null, { score: many({}, "2026-12-10", "math", 1, 3, 3) }, "aaa", at("2026-12-10"), 0);
  const later = syncApi.merge("rewards", before, null, at("2026-12-28"));
  assert.deepEqual(syncApi.value("rewards", later).score, { "all|2026-12-20|math|1|n": 3, "all|2026-12-20|math|1|r": 3, "since|2026-12-10": 1 });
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
  assert.equal((app.match(/scoreApi\.SUBJECTS\.map/g) || []).length, 4);
});
