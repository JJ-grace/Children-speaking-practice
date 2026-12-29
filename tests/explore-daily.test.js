const test = require("node:test");
const assert = require("node:assert");
const explore = require("../js/explore.js");
const { QUESTIONS } = require("../js/explore-parts/daily.js");
const text = (id) => { const row = explore.byId(id); return row.say + row.now + row.why; };

// TY, 2026-12-30: 「探險家加100題」. The second half.
test("玩具、日用品、台灣走走: every level has some, and each theme mixes into the rounds", () => {
  assert.equal(QUESTIONS.length, 50);
  assert.deepEqual([1, 2, 3].map((level) => QUESTIONS.filter((row) => row.level === level).length), [8, 19, 23]);
  assert.deepEqual([...new Set(QUESTIONS.map((row) => row.theme))], ["玩具", "日用品", "台灣走走"]);
  assert.ok(explore.isSteam("spintop") && !explore.isSteam("umbrella") && !explore.isNature("yushan"));
});

// TY: 「答案要驗證」. What the sources only say of some is said of some.
test("what is only sometimes true is not told as a rule", () => {
  assert.match(text("remote"), /很多遙控車/);
  assert.match(text("glueclear"), /常常變怎樣/);
  assert.match(text("elevator"), /大部分/);
  assert.match(text("rubbertree"), /很多橡皮筋/);
  assert.match(text("nightmarket"), /大部分是晚上開/);
  assert.match(text("yushan"), /有時候/);
  assert.match(text("sunmoon"), /大家常說/);
  assert.match(text("boba"), /大多用樹薯/);
  assert.match(text("tungflower"), /有的山路/);
  assert.match(text("oyster"), /常常在養/);
});

test("what could hurt a child says so", () => {
  assert.match(text("kiterun"), /別靠近電線/);
  assert.match(text("microwave"), /很危險，加熱要請大人來/);
  assert.match(text("fever"), /發燒了，要告訴大人/);
});
