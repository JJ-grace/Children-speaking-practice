const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const { makePractice, weekKey, formatTaipei, practiceLevel, nextRound } = require("../js/daily.js");

test("a day is five short tasks: eight items and one story", () => {
  const plan = makePractice("2026-12-16", data);
  assert.equal(plan.tasks.length, 5);
  assert.deepEqual(plan.tasks.map((task) => task.kind), [
    "articulation",
    "comprehension",
    "expression",
    "story",
    "articulation",
  ]);
  const items = plan.tasks.filter((task) => task.kind !== "story");
  const count = items.reduce((sum, task) => sum + task.itemIds.length, 0);
  assert.equal(count, 8);
  items.forEach((task) => assert.equal(task.itemIds.length, 2));
  const story = plan.tasks[3];
  assert.equal(story.itemIds.length, 1);
  assert.ok(data.pictureStoriesById[story.itemIds[0]] || data.listenStoriesById[story.itemIds[0]]);
  assert.match(story.title, /^(看圖說故事|聽故事再說)$/);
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

test("a day never asks the same answer twice, across 4 rounds (TY: 題目會一直重複)", () => {
  const D = require("../js/data.js");
  const d = require("../js/daily.js");
  const key = (id) => {
    if (D.wordsById[id]) return D.wordsById[id].text;
    const c = D.comprehensionById[id];
    if (c) return (c.choices.find((x) => x.ok) || {}).name;
    return D.expressionById[id].keyword;
  };
  for (let day = 1; day <= 14; day += 1) {
    for (const opts of [{ level: 1 }, { level: 2 }, { level: 3 }, { level: 1, speakLevel: 3, listenLevel: 1 }]) {
      let plan = d.makePractice(`2027-03-${String(day).padStart(2, "0")}`, D, Object.assign({ profileId: "k" }, opts));
      plan.usedIds = plan.tasks.flatMap((t) => t.itemIds);
      const seen = new Map();
      for (let r = 0; r < 4; r += 1) {
        plan.tasks.filter((t) => t.kind !== "story").flatMap((t) => t.itemIds).forEach((id) => {
          const k = key(id);
          assert.ok(!seen.has(k) || seen.get(k) === id, `${k} twice on day ${day} (${seen.get(k)}, ${id})`);
          seen.set(k, id);
        });
        plan = d.nextRound(plan, D, opts);
      }
    }
  }
});

test("items never asked come before ones asked lately, and a missed one comes back", () => {
  const D = require("../js/data.js");
  const d = require("../js/daily.js");
  const first = d.makePractice("2027-04-01", D, { profileId: "k", level: 1 });
  const asked = first.tasks.flatMap((t) => t.itemIds);
  const history = asked.map((itemId, i) => ({ itemId, level: i === 0 ? "try" : "got-it" }));
  const next = d.makePractice("2027-04-02", D, Object.assign({ profileId: "k", level: 1, recentIds: d.recentIds(history) }, d.historyInfo(history)));
  const ids = next.tasks.flatMap((t) => t.itemIds);
  assert.ok(ids.includes(asked[0]), "the item answered with a try comes back the next day");
  assert.equal(ids.filter((id) => asked.includes(id) && id !== asked[0]).length, 0, "nothing else from yesterday");
});

test("困難 says one or two whole sentences, 中等 words and short sentences, 簡單 single words", () => {
  const D = require("../js/data.js");
  const d = require("../js/daily.js");
  const say = (speakLevel) => {
    const plan = d.makePractice("2027-06-01", D, { profileId: "k", level: 1, speakLevel });
    return plan.tasks.filter((t) => t.kind === "articulation").flatMap((t) => t.itemIds).map((id) => D.wordsById[id]);
  };
  say(3).forEach((word) => {
    assert.ok(word.sentence, word.text);
    assert.ok(word.syllables.length >= 7, word.text);
  });
  say(2).forEach((word) => assert.ok(!word.sentence && word.difficulty === 2, word.text));
  say(1).forEach((word) => assert.equal(word.difficulty, 1, word.text));
  const hard = d.makePractice("2027-06-01", D, { profileId: "k", level: 1, speakLevel: 3 });
  assert.match(hard.tasks[0].speak, /說兩句/);
  // No short sentence about the heat is left among the whole sentences (TY: 天氣好熱 我就聽了好幾次).
  assert.ok(!D.words.some((word) => word.sentence && /好熱/.test(word.text)));
});

test("two rounds a day for a week never repeat an item, at every level (TY: 是不是題目不夠多)", () => {
  const D = require("../js/data.js");
  const d = require("../js/daily.js");
  const settings = [{ level: 1 }, { level: 2 }, { level: 3 }, { level: 1, speakLevel: 1 }, { level: 1, speakLevel: 2 },
    { level: 1, speakLevel: 3 }, { level: 1, listenLevel: 1 }, { level: 1, listenLevel: 2 }, { level: 1, listenLevel: 3 },
    { level: 1, listenLevel: 4 }];
  settings.forEach((base) => {
    const history = [];
    const seen = new Set();
    for (let day = 1; day <= 7; day += 1) {
      const date = `2027-07-${String(day).padStart(2, "0")}`;
      const opts = () => Object.assign({ profileId: "w", recentIds: d.recentIds(history) }, d.historyInfo(history), base);
      let plan = d.makePractice(date, D, opts());
      for (let round = 0; round < 2; round += 1) {
        // Stories take turns on their own (see the story test below).
        plan.tasks.filter((task) => task.kind !== "story").forEach((task) => task.itemIds.forEach((id) => {
          const key = `${task.kind}|${id}`;
          assert.ok(!seen.has(key), `${JSON.stringify(base)}: ${key} again on day ${day}`);
          seen.add(key);
          history.unshift({ itemId: id, level: "got-it" });
        }));
        plan.usedIds = (plan.usedIds || []).concat(plan.tasks.flatMap((task) => task.itemIds));
        plan = d.nextRound(plan, D, opts());
      }
    }
  });
});

test("one story a day: none comes back within a week at any level, and a second round gets another", () => {
  const D = require("../js/data.js");
  const d = require("../js/daily.js");
  [{}, { speakLevel: 1 }, { speakLevel: 2 }, { speakLevel: 3 }, { level: 2 }, { level: 3 }].forEach((base) => {
    ["a", "b", ""].forEach((profileId) => {
      const seen = [];
      for (let day = 1; day <= 7; day += 1) {
        const date = `2027-08-${String(day).padStart(2, "0")}`;
        const plan = d.makePractice(date, D, Object.assign({ profileId }, base));
        const story = plan.tasks.find((task) => task.kind === "story").itemIds[0];
        assert.ok(!seen.includes(story), `${JSON.stringify(base)} ${profileId}: ${story} again on day ${day}`);
        seen.push(story);
        plan.usedIds = plan.tasks.flatMap((task) => task.itemIds);
        const again = d.nextRound(plan, D, base);
        const second = again.tasks.find((task) => task.kind === "story").itemIds[0];
        assert.notEqual(second, story, `${date}: the second round tells another story`);
      }
    });
  });
});

test("the story pool matches the speaking level: picture and listen stories of that difficulty", () => {
  const D = require("../js/data.js");
  const d = require("../js/daily.js");
  [1, 2, 3].forEach((level) => {
    const pool = d.storyPool(D, level);
    const pics = pool.filter((story) => story.kind === "picture");
    assert.ok(pics.length >= 6);
    pool.forEach((story) => assert.equal(story.difficulty, level, story.id));
    assert.ok(pool.filter((story) => story.kind === "listen").length >= 6);
    assert.ok(pool.length >= 8, "more stories than days in a week");
  });
});
