const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const privacy = require("../js/privacy.js");
const history = require("../js/history.js");
const analytics = require("../js/analytics.js");
const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

test("the parents' page says what the code keeps", () => {
  assert.equal(privacy.DAYS, history.DAYS);
  assert.equal(privacy.LEAST, history.LEAST);
  assert.match(privacy.page("", esc), new RegExp(`最近 ${history.DAYS} 天，至少 ${history.LEAST} 筆`));
});

test("the summary sends only what the page lists", () => {
  // A new field here is a new thing sent about children: put it on the page (js/privacy.js) too.
  const sent = Object.keys(analytics.toReport({ deviceId: "d", profileId: "p", date: "2026-12-25" })).sort();
  assert.deepEqual(sent, ["p_date", "p_device", "p_english", "p_explore", "p_math", "p_minigame", "p_profile", "p_speech", "p_story", "p_taigi", "p_version", "p_zhuyin"]);
  assert.match(privacy.page("", esc), /日期、版本、各單元做了幾題，和看不出是誰的編號/);
});

test("the app itself never records sound", () => {
  fs.readdirSync(path.join(__dirname, "../js")).forEach((file) => assert.doesNotMatch(read(`js/${file}`), /MediaRecorder|getUserMedia/, file));
});

test("the 台語 recordings are credited with their source and licence", () => {
  const page = privacy.page("", esc);
  assert.match(page, /教育部<a href="https:\/\/sutian\.moe\.edu\.tw\/"[^>]*>《臺灣台語常用詞辭典》/);
  assert.match(page, /creativecommons\.org\/licenses\/by-nd\/3\.0\/tw\//);
});

test("a contact shows only once there is one", () => {
  assert.doesNotMatch(privacy.page("", esc), /請寫信到/);
  assert.match(privacy.page("a<b", esc), /請寫信到 a&lt;b/);
});

test("設定 has the short card: the switch and the way to the page", () => {
  assert.match(privacy.card(true), /data-act="analytics-toggle">已打開/);
  assert.match(privacy.card(false), /data-act="analytics-toggle">已關掉/);
  assert.match(privacy.card(true), /data-act="privacy"/);
  assert.match(read("js/app.js"), /act === "privacy"/);
});
