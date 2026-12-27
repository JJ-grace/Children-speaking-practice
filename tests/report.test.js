const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const judge = require("../js/judge.js");
const { misses, firstTime } = require("../js/report.js");
const { record, setDeliver, clean } = require("../js/events.js");

test("the words said right at the first try this week, the newest first, once each", () => {
  const today = "2026-12-16";
  const row = (date, itemId, target, more) => Object.assign({ date, area: "articulation", itemId, target, level: "got-it", attempts: 0 }, more);
  const history = [
    row(today, "pig", "豬"),
    row(today, "book", "書", { attempts: 2 }),
    row(today, "car", "車", { level: "close" }),
    row(today, "cat", "貓咪在哪裡", { area: "comprehension" }),
    row("2026-12-14", "dog", "狗"),
    row("2026-12-14", "pig", "豬"),
    row("2026-12-13", "sheep", "羊"),
    row(today, "skip", "跳", { skipped: true }),
  ];
  assert.deepEqual(firstTime(history, "2026-12-14"), ["豬", "狗"]);
});

test("misses keep the count, the last date, and the sound change", () => {
  judge.absorbWords(data.words);
  const history = [
    { date: "2026-12-16", area: "articulation", itemId: "pig", target: "豬", level: "close", attempts: 1, recognized: "租" },
    { date: "2026-12-15", area: "articulation", itemId: "pig", target: "豬", level: "try", attempts: 2, recognized: "租" },
    { date: "2026-12-16", area: "articulation", itemId: "apple", target: "蘋果", level: "got-it", attempts: 0 },
  ];
  const report = misses(history, data, "2026-12-15", judge);
  assert.equal(misses(history, data, "2026-12-16", judge)[0].count, 1, "only since that day");
  assert.equal(report.length, 1);
  assert.equal(report[0].itemId, "pig");
  assert.equal(report[0].count, 2, "a question counts once each time it was asked");
  assert.equal(report[0].lastDate, "2026-12-16");
  assert.equal(report[0].focus, "zh");
  assert.match(report[0].pattern, /ㄓ→ㄗ/);
});

test("practice events stay on the device unless a sender is attached", () => {
  const sent = [];
  const row = record({
    itemId: "pig",
    category: "articulation",
    focus: "zh",
    attempt: 2,
    level: "close",
    date: "2026-12-16",
    round: 1,
  });
  assert.equal(row.source, "extra");
  assert.equal(row.attempt, 2);
  assert.equal(sent.length, 0);
  setDeliver((event) => sent.push(event));
  record({ itemId: "book", category: "articulation", focus: "sh", attempt: 1, level: "got-it", date: "2026-12-16", round: 0 });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].source, "plan");
  assert.equal(clean({ round: 0, source: "extra" }).source, "plan");
  setDeliver(null);
});

test("nothing heard (microphone could not be used) is not counted as a wrong answer", () => {
  const today = "2026-12-18";
  const history = [
    { date: today, area: "articulation", itemId: "b1-ch-022", target: "長頸鹿", level: "none", attempts: 1, focus: "ch" },
    { date: today, area: "articulation", itemId: "b1-sh-039", target: "書本", level: "got-it", attempts: 0, focus: "sh" },
  ];
  const report = misses(history, data, today, judge);
  assert.equal(report.length, 0);
});
