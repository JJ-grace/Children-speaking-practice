const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { parentTab } = require("../js/flow.js");
const { practiceTime } = require("../js/report.js");
const storeApi = require("../js/store.js");

test("the parent area remembers which tab was open", () => {
  assert.equal(parentTab("settings"), "settings");
  assert.equal(parentTab("report"), "report");
  assert.equal(parentTab("other"), "report");
  const src = fs.readFileSync(require("node:path").join(__dirname, "../js/app.js"), "utf8");
  assert.match(src, /孩子的表現/);
  assert.match(src, /data-act="parent-tab"/);
  assert.match(src, /遊戲與扭蛋每日次數/);
  const memory = {};
  const box = storeApi.createStore({
    getItem(key) { return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null; },
    setItem(key, value) { memory[key] = String(value); },
    removeItem(key) { delete memory[key]; },
  });
  const child = box.addProfile("安安");
  box.setActive(child.id);
  box.saveMeta({ parentTab: "settings", helloSeen: true, petChosen: true });
  assert.equal(box.loadMeta().parentTab, "settings");
});

test("a week summary counts practice days and the time between tries", () => {
  const today = "2026-12-17";
  const time = practiceTime([
    { date: "2026-12-16", at: "2026-12-16T01:00:00Z", level: "got-it" },
    { date: "2026-12-16", at: "2026-12-16T01:08:00Z", level: "try" },
    { date: today, at: "2026-12-17T02:00:00Z", level: "got-it" },
    { date: "2026-11-01", at: "2026-11-01T02:00:00Z", level: "got-it" },
  ], today);
  assert.equal(time.days, 2);
  assert.equal(time.minutes, 9);
});
