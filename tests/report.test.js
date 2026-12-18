const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const judge = require("../js/judge.js");
const { summarize } = require("../js/report.js");
const { record, setDeliver, clean } = require("../js/events.js");

test("accuracy separates the first try from eventually getting it", () => {
  const today = "2026-12-16";
  const history = [
    { date: today, area: "articulation", itemId: "pig", target: "豬", level: "got-it", attempts: 0, focus: "zh" },
    { date: today, area: "articulation", itemId: "book", target: "書", level: "got-it", attempts: 2, recognized: "蘇", focus: "sh" },
    { date: today, area: "articulation", itemId: "car", target: "車", level: "close", attempts: 1, recognized: "粗", focus: "ch" },
    { date: today, area: "comprehension", itemId: "find-cat", target: "貓", level: "got-it", attempts: 0 },
    { date: "2026-12-01", area: "expression", itemId: "say-dog", target: "狗", level: "try", attempts: 1, recognized: "貓" },
    { date: today, area: "articulation", itemId: "skip", skipped: true, level: null },
  ];
  const todayReport = summarize(history, data, "today", today, judge);
  assert.equal(todayReport.accuracy.overall.n, 4);
  assert.equal(todayReport.accuracy.overall.first, 2);
  assert.equal(todayReport.accuracy.overall.eventual, 3);
  assert.equal(todayReport.accuracy.byArea.articulation.n, 3);
  assert.equal(todayReport.accuracy.byArea.comprehension.eventual, 1);
  assert.equal(todayReport.accuracy.byArea.expression.n, 0);
  const all = summarize(history, data, "all", today, judge);
  assert.equal(all.accuracy.byArea.expression.n, 1);
  const week = summarize(history, data, "week", today, judge);
  assert.equal(week.accuracy.overall.n, 4);
  const zh = todayReport.accuracy.bySound.find((row) => row.id === "zh");
  assert.equal(zh.eventual, 1);
  assert.equal(zh.first, 1);
});

test("misses keep the count, the last date, and the sound change", () => {
  judge.absorbWords(data.words);
  const history = [
    { date: "2026-12-16", area: "articulation", itemId: "pig", target: "豬", level: "close", attempts: 1, recognized: "租" },
    { date: "2026-12-15", area: "articulation", itemId: "pig", target: "豬", level: "try", attempts: 2, recognized: "租" },
    { date: "2026-12-16", area: "articulation", itemId: "apple", target: "蘋果", level: "got-it", attempts: 0 },
  ];
  const report = summarize(history, data, "all", "2026-12-16", judge);
  assert.equal(report.misses.length, 1);
  assert.equal(report.misses[0].itemId, "pig");
  assert.equal(report.misses[0].count, 3);
  assert.equal(report.misses[0].lastDate, "2026-12-16");
  assert.equal(report.misses[0].focus, "zh");
  assert.match(report.misses[0].pattern, /ㄓ→ㄗ/);
  assert.ok(report.coverage.articulation.total >= data.words.length - 1);
  assert.equal(report.coverage.articulation.done, 2);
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
  const report = summarize(history, data, "today", today, judge);
  assert.equal(report.accuracy.overall.n, 1);
  assert.equal(report.accuracy.overall.eventualRate, 1);
  assert.equal(report.misses.length, 0);
});
