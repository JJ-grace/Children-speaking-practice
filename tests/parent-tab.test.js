const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { parentTab } = require("../js/flow.js");
const storeApi = require("../js/store.js");

test("the parent area remembers which tab was open", () => {
  assert.equal(parentTab("settings"), "settings");
  assert.equal(parentTab("report"), "report");
  assert.equal(parentTab("other"), "report");
  const src = fs.readFileSync(require("node:path").join(__dirname, "../js/app.js"), "utf8");
  assert.match(src, /孩子的表現/);
  assert.match(src, /data-act="parent-tab"/);
  assert.match(src, /想加強的發音/);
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

// 辨識測試 was taken out (TY 2026-12-25: 「辨識測試拿掉」). A phone, or another phone of the same
// family with the old version, may still have that tab saved as the open one, and old tries.
test("a phone that had 辨識測試 open gets 孩子的表現, and its old tries go with the child's record", () => {
  assert.equal(parentTab("check"), "report");
  const memory = {};
  const box = storeApi.createStore({
    getItem(key) { return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null; },
    setItem(key, value) { memory[key] = String(value); },
    removeItem(key) { delete memory[key]; },
  });
  const child = box.addProfile("安安");
  box.setActive(child.id);
  box.saveMeta({ parentTab: "check", helloSeen: true, petChosen: true });
  assert.equal(box.loadMeta().parentTab, "report");
  const key = box.slotKey("asrcheck", child.id);
  memory[key] = JSON.stringify([{ truth: "right", app: "got-it" }]);
  assert.equal(box.loadHistory().length, 0);
  box.clearAll();
  assert.equal(key in memory, false);
});

test("the parent's 沒答對的題目 list shows sentences without a zhuyin line", () => {
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "../js/app.js"), "utf8");
  const start = src.indexOf("function missCards(");
  const body = src.slice(start, src.indexOf("function renderParent(", start));
  assert.ok(start > 0);
  assert.doesNotMatch(body, /targetZhuyin/);
  assert.doesNotMatch(body, /class="zhuyin"/);
  assert.match(body, /missButtons\(item\)/);
  assert.match(src, /const missButtons = [\s\S]{0,200}data-act="replay-item"[\s\S]{0,200}data-act="focus-miss"/);
});
