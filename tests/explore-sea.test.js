// 小小探險家: 大海, 台灣動物, 廚房 and 世界 (TY, 2026-12-25: 「6 個都做」, 「答案要驗證」, 「開多個支線出題」).
const test = require("node:test");
const assert = require("node:assert/strict");
const explore = require("../js/explore.js");
const sea = require("../js/explore-parts/sea.js");

const text = (id) => { const row = explore.byId(id); return row.say + row.now + row.why; };

test("45 questions, twenty of animals, fifteen of the kitchen and ten of the world, with some on every level", () => {
  const count = (test) => sea.QUESTIONS.filter(test).length;
  assert.deepEqual(["大海", "台灣動物", "廚房", "世界"].map((theme) => count((row) => row.theme === theme)), [10, 10, 15, 10]);
  assert.deepEqual([1, 2, 3].map((level) => count((row) => row.level === level)), [19, 13, 13]);
  sea.QUESTIONS.forEach((row) => assert.equal(explore.isNature(row.id), row.theme !== "世界", row.id));
});

test("an explanation is short enough for two lines", () => {
  sea.QUESTIONS.forEach((row) => assert.ok(row.why.length <= 24, `${row.why} (${row.why.length})`));
});

test("what is only mostly true says so", () => {
  assert.match(text("crabwalk"), /大部分的螃蟹，.*大部分的螃蟹橫著走/); // 和尚蟹 walk forwards
  assert.match(text("ink"), /很多章魚/);
  assert.match(text("bluewhale"), /有的比兩輛公車/);
  assert.match(text("coral"), /有的長得像一棵樹/);
  assert.match(text("soysauce"), /常常是用黃豆/); // 蔭油 is made of black beans
  assert.match(text("yurt"), /有些養羊的人/);
});

test("fire and hot machines in the kitchen are for a grown-up", () => {
  assert.match(text("noodles"), /請大人煮/);
  assert.match(text("toast"), /很燙，請大人幫忙/);
});

test("New York: at nine in the morning in Taiwan it is evening there all year", () => {
  assert.match(explore.byId("farnight").say, /早上九點/);
});
